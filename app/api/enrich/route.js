import { NextResponse } from "next/server";

/**
 * POST /api/enrich
 * Body: { domains: ["figma.com", "nike.com", ...] }
 *
 * Enriches each domain using FREE APIs (no keys required):
 *  1. Clearbit Autocomplete API (free) — name, logo, domain
 *  2. Clearbit Logo API (free) — company logo
 *  3. Website meta scraping — description, title, og tags
 *  4. Optional: Apollo.io API (free tier, needs key) — employees, industry, funding
 */

// ---------- Clearbit Autocomplete (FREE, no key) ----------
async function clearbitAutocomplete(domain) {
  try {
    // Strip TLD variations to get company name for search
    const query = domain.replace(/\.(com|io|co|org|net|so|ai|dev|app)$/i, "");
    const res = await fetch(
      `https://autocomplete.clearbit.com/v1/companies/suggest?query=${encodeURIComponent(query)}`,
      { signal: AbortSignal.timeout(5000) }
    );
    if (!res.ok) return null;
    const results = await res.json();
    // Find exact domain match or best match
    const exact = results.find(r => r.domain === domain);
    return exact || results[0] || null;
  } catch {
    return null;
  }
}

// ---------- Apollo.io enrichment (FREE tier, needs key) ----------
async function enrichWithApollo(domain) {
  const apiKey = process.env.APOLLO_API_KEY;
  if (!apiKey) return null;

  try {
    const res = await fetch("https://api.apollo.io/v1/organizations/enrich", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Cache-Control": "no-cache",
        "X-Api-Key": apiKey,
      },
      body: JSON.stringify({ domain }),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return null;
    const data = await res.json();
    const org = data.organization;
    if (!org) return null;

    return {
      name: org.name || null,
      industry: org.industry || null,
      subIndustry: org.sub_industry || null,
      employees: org.estimated_num_employees || null,
      funding: org.total_funding
        ? `$${(org.total_funding / 1_000_000).toFixed(0)}M raised`
        : org.latest_funding_stage
        ? org.latest_funding_stage
        : null,
      fundingStage: org.total_funding
        ? org.total_funding > 200_000_000 ? "late"
        : org.total_funding > 50_000_000 ? "mid"
        : "early"
        : org.latest_funding_stage?.toLowerCase().includes("series c") ||
          org.latest_funding_stage?.toLowerCase().includes("series d") ||
          org.latest_funding_stage?.toLowerCase().includes("series e") ||
          org.latest_funding_stage?.toLowerCase().includes("ipo")
        ? "late"
        : org.latest_funding_stage?.toLowerCase().includes("series b")
        ? "mid"
        : "early",
      description: org.short_description || null,
      location: org.city
        ? `${org.city}, ${org.state || ""} ${org.country || ""}`
        : null,
      linkedin: org.linkedin_url || null,
      twitter: org.twitter_url || null,
      keywords: org.keywords || [],
      languages: org.languages || [],
      techStack: org.current_technologies?.map(t => t.name || t) || [],
      logo: org.logo_url || null,
      founded: org.founded_year || null,
      phone: org.phone || null,
      annualRevenue: org.annual_revenue_printed || null,
    };
  } catch {
    return null;
  }
}

// ---------- Website meta scrape (FREE, no key) ----------
async function scrapeWebsite(domain) {
  try {
    const res = await fetch(`https://${domain}`, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
        "Accept": "text/html,application/xhtml+xml",
        "Accept-Language": "en-US,en;q=0.9",
      },
      redirect: "follow",
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return null;
    const html = await res.text();

    const getMetaContent = (name) => {
      const patterns = [
        new RegExp(
          `<meta[^>]*(?:name|property)=["'](?:og:)?${name}["'][^>]*content=["']([^"']*)["']`,
          "i"
        ),
        new RegExp(
          `<meta[^>]*content=["']([^"']*)["'][^>]*(?:name|property)=["'](?:og:)?${name}["']`,
          "i"
        ),
      ];
      for (const p of patterns) {
        const m = html.match(p);
        if (m) return m[1].trim();
      }
      return null;
    };

    const titleMatch = html.match(/<title[^>]*>([^<]*)<\/title>/i);

    // Try to detect tech stack from HTML
    const detectedTech = [];
    if (html.includes("react") || html.includes("React") || html.includes("__next")) detectedTech.push("React");
    if (html.includes("__next") || html.includes("_next/static")) detectedTech.push("Next.js");
    if (html.includes("vue") || html.includes("Vue")) detectedTech.push("Vue.js");
    if (html.includes("angular") || html.includes("ng-")) detectedTech.push("Angular");
    if (html.includes("shopify") || html.includes("Shopify")) detectedTech.push("Shopify");
    if (html.includes("wordpress") || html.includes("wp-content")) detectedTech.push("WordPress");
    if (html.includes("webflow")) detectedTech.push("Webflow");
    if (html.includes("squarespace")) detectedTech.push("Squarespace");
    if (html.includes("gatsby")) detectedTech.push("Gatsby");
    if (html.includes("contentful")) detectedTech.push("Contentful");
    if (html.includes("sanity")) detectedTech.push("Sanity");
    if (html.includes("stripe")) detectedTech.push("Stripe");
    if (html.includes("segment") || html.includes("analytics.js")) detectedTech.push("Segment");
    if (html.includes("google-analytics") || html.includes("gtag")) detectedTech.push("Google Analytics");
    if (html.includes("hotjar")) detectedTech.push("Hotjar");
    if (html.includes("intercom")) detectedTech.push("Intercom");
    if (html.includes("hubspot")) detectedTech.push("HubSpot");
    if (html.includes("cloudflare")) detectedTech.push("Cloudflare");
    if (html.includes("cloudinary")) detectedTech.push("Cloudinary");
    if (html.includes("tailwind")) detectedTech.push("Tailwind CSS");

    return {
      title: titleMatch?.[1]?.trim() || null,
      description:
        getMetaContent("description") || getMetaContent("Description") || null,
      ogTitle: getMetaContent("title") || null,
      ogImage: getMetaContent("image") || null,
      siteName: getMetaContent("site_name") || null,
      detectedTech: [...new Set(detectedTech)],
    };
  } catch {
    return null;
  }
}

// ---------- Estimate fields we can't scrape ----------
function estimateFields(enrichData, domain, industry) {
  const emp = enrichData?.employees || null;
  const ind = enrichData?.industry || industry || null;

  let mktgTeam = null;
  if (emp) {
    if (emp > 10000) mktgTeam = Math.round(emp * 0.03);
    else if (emp > 1000) mktgTeam = Math.round(emp * 0.05);
    else if (emp > 100) mktgTeam = Math.round(emp * 0.08);
    else mktgTeam = Math.round(emp * 0.1);
  }

  let contentVol = null;
  if (emp) {
    if (emp > 50000) contentVol = Math.round(emp * 0.15);
    else if (emp > 5000) contentVol = Math.round(emp * 0.4);
    else if (emp > 500) contentVol = Math.round(emp * 0.5);
    else contentVol = Math.round(emp * 0.3);
  }

  const baseChannels = ["Web", "Social", "Email"];
  if (emp > 500) baseChannels.push("Paid", "Blog");
  if (emp > 5000) baseChannels.push("Events");
  if (ind?.toLowerCase().includes("retail") || ind?.toLowerCase().includes("commerce"))
    baseChannels.push("Retail");
  if (ind?.toLowerCase().includes("consumer") || ind?.toLowerCase().includes("dtc"))
    baseChannels.push("Influencer", "UGC");

  const dtcIndustries = [
    "beauty", "fashion", "footwear", "apparel", "consumer", "food",
    "beverage", "retail", "jewelry", "wellness",
  ];
  const isDTC = dtcIndustries.some(d => ind?.toLowerCase().includes(d));
  const isBrand = emp ? emp > 50 : false;

  const pains = generatePainPoints(ind, emp, isDTC);

  return { mktgTeam, contentVol, channels: [...new Set(baseChannels)], isDTC, isBrand, pains };
}

function generatePainPoints(industry, employees, isDTC) {
  const pains = [];
  if (isDTC) {
    pains.push("Managing creator/UGC content at scale");
    pains.push("Omnichannel asset resizing and adaptation");
  }
  if (employees > 5000) {
    pains.push("Global asset localization across regions");
    pains.push("Brand consistency across decentralized teams");
    pains.push("Campaign sprawl across multiple agencies");
  } else if (employees > 500) {
    pains.push("Cross-team collaboration on visual assets");
    pains.push("Approval bottlenecks slowing campaign launches");
    pains.push("Tracking which creative assets perform best");
  } else if (employees > 50) {
    pains.push("Asset versioning and organization");
    pains.push("Feedback loops on visual content");
    pains.push("Creative workflow bottlenecks");
  } else {
    pains.push("Managing growing volume of creative assets");
    pains.push("Keeping brand consistency as team scales");
    pains.push("Time spent searching for the right asset");
  }
  return pains.slice(0, 3);
}

// ---------- Main handler ----------
export async function POST(request) {
  try {
    const { domains } = await request.json();

    if (!domains || !Array.isArray(domains) || domains.length === 0) {
      return NextResponse.json(
        { error: "Please provide an array of domains" },
        { status: 400 }
      );
    }

    const toProcess = domains.slice(0, 20);

    const results = await Promise.allSettled(
      toProcess.map(async (domain) => {
        const cleanDomain = domain
          .replace(/^https?:\/\//, "")
          .replace(/^www\./, "")
          .replace(/\/.*$/, "")
          .trim()
          .toLowerCase();

        // Run all enrichment sources in parallel
        const [autocompleteData, apolloData, scrapeData] = await Promise.all([
          clearbitAutocomplete(cleanDomain),
          enrichWithApollo(cleanDomain),
          scrapeWebsite(cleanDomain),
        ]);

        const estimates = estimateFields(apolloData, cleanDomain, null);

        // Logo: Apollo > Clearbit autocomplete > Clearbit logo URL fallback
        const logo =
          apolloData?.logo ||
          autocompleteData?.logo ||
          `https://logo.clearbit.com/${cleanDomain}`;

        // Merge tech stacks from Apollo + web scraping detection
        const techStack = [
          ...(apolloData?.techStack || []),
          ...(scrapeData?.detectedTech || []),
        ];
        const uniqueTech = [...new Set(techStack)];

        return {
          // Core identity
          name:
            apolloData?.name ||
            autocompleteData?.name ||
            scrapeData?.siteName ||
            scrapeData?.ogTitle ||
            scrapeData?.title ||
            cleanDomain,
          domain: cleanDomain,
          description:
            apolloData?.description || scrapeData?.description || null,
          logo,

          // Firmographic (from Apollo if available)
          industry: apolloData?.industry || null,
          subIndustry: apolloData?.subIndustry || null,
          employees: apolloData?.employees || null,
          funding: apolloData?.funding || null,
          fundingStage: apolloData?.fundingStage || "unknown",
          location: apolloData?.location || null,
          founded: apolloData?.founded || null,
          annualRevenue: apolloData?.annualRevenue || null,

          // Social
          linkedin: apolloData?.linkedin || null,
          twitter: apolloData?.twitter || null,

          // Estimated / inferred
          mktgTeam: estimates.mktgTeam,
          contentVol: estimates.contentVol,
          channels: estimates.channels,
          isDTC: estimates.isDTC,
          isBrand: estimates.isBrand,
          pains: estimates.pains,
          techStack: uniqueTech,
          tags: apolloData?.keywords || [],

          // Source tracking
          _sources: {
            apollo: !!apolloData,
            clearbit: !!autocompleteData,
            scrape: !!scrapeData,
          },
        };
      })
    );

    const enriched = results
      .filter((r) => r.status === "fulfilled")
      .map((r) => r.value);

    const failed = results
      .filter((r) => r.status === "rejected")
      .map((_, i) => toProcess[i]);

    return NextResponse.json({ leads: enriched, failed });
  } catch (err) {
    return NextResponse.json(
      { error: "Enrichment failed: " + err.message },
      { status: 500 }
    );
  }
}
