"use client";
import { useState } from "react";

/* ════════════════════ STYLE TOKENS ════════════════════ */
const C = {
  bg: "#FAFAF7", surface: "#FFFFFF", surfaceAlt: "#F5F4F0",
  border: "#E8E6DF", borderLight: "#F0EEE8",
  text: "#1A1A18", textMd: "#5C5B56", textLt: "#9C9A93",
  accent: "#2D5A3D", accentLight: "#E8F0EB", accentMd: "#4A8B62",
  warm: "#C4713B", warmLight: "#FFF3EB",
  hot: "#2D5A3D", hotBg: "#E8F0EB",
  mid: "#B8860B", midBg: "#FFF8E7",
  cool: "#8B7355", coolBg: "#F5F0EA",
  low: "#A0522D", lowBg: "#FBF0EB",
};
const F = {
  display: "'Inter', -apple-system, sans-serif",
  body: "'Inter', -apple-system, sans-serif",
  mono: "'DM Mono', 'Menlo', monospace",
};

/* ════════════════════ SCORING ════════════════════ */
const DEF_W = {
  mktgTeam:   { label: "Marketing Team 30+",     w: 25 },
  contentVol: { label: "Content Volume 200+/mo",  w: 25 },
  dtc:        { label: "DTC / Brand-Forward",      w: 20 },
  channels:   { label: "Multi-Channel (4+)",       w: 15 },
  funding:    { label: "Growth / Well-Funded",     w: 15 },
};

function score(l, W) {
  let s = 0;
  const b = {};

  const m = W.mktgTeam.w;
  if (l.mktgTeam >= 100) { s += m; b.mktgTeam = m; }
  else if (l.mktgTeam >= 50) { s += m * .8; b.mktgTeam = Math.round(m * .8); }
  else if (l.mktgTeam >= 30) { s += m * .6; b.mktgTeam = Math.round(m * .6); }
  else { s += m * .2; b.mktgTeam = Math.round(m * .2); }

  const c = W.contentVol.w;
  if (l.contentVol >= 500) { s += c; b.contentVol = c; }
  else if (l.contentVol >= 200) { s += c * .7; b.contentVol = Math.round(c * .7); }
  else if (l.contentVol >= 100) { s += c * .4; b.contentVol = Math.round(c * .4); }
  else { s += c * .15; b.contentVol = Math.round(c * .15); }

  const d = W.dtc.w;
  if (l.isDTC && l.isBrand) { s += d; b.dtc = d; }
  else if (l.isBrand) { s += d * .6; b.dtc = Math.round(d * .6); }
  else { s += d * .15; b.dtc = Math.round(d * .15); }

  const h = W.channels.w;
  if (l.channels.length >= 6) { s += h; b.channels = h; }
  else if (l.channels.length >= 4) { s += h * .7; b.channels = Math.round(h * .7); }
  else { s += h * .3; b.channels = Math.round(h * .3); }

  const f = W.funding.w;
  if (l.fundingStage === "late" || l.fundingStage === "public") { s += f; b.funding = f; }
  else if (l.fundingStage === "mid") { s += f * .7; b.funding = Math.round(f * .7); }
  else { s += f * .3; b.funding = Math.round(f * .3); }

  return { s: Math.round(s), b };
}

/* ════════════════════ EMAIL GENERATION ════════════════════ */
function genEmails(l) {
  const teamStr = l.mktgTeam ? l.mktgTeam.toLocaleString() : "your";
  const volStr = l.contentVol ? l.contentVol.toLocaleString() + "+" : "hundreds of";
  const pain = l.pains?.[0] || "managing creative assets at scale";
  const news = l.news || l.description || "growing and scaling operations";
  const industry = l.industry || "your industry";

  return [
    {
      tag: "Pain-Point",
      subj: `${pain} — a solve for ${l.name}`,
      body: `Hi team,\n\n${l.name} is producing ${volStr} assets/month across your marketing org — that's a lot of creative work flowing through what I'd guess is a patchwork of Google Drive, Dropbox, and Slack threads.\n\nI'm reaching out because teams at your scale typically run into a specific wall: ${pain.toLowerCase()}. When you're shipping that much content with ${teamStr} people touching assets, things get lost, approvals stall, and your best creative gets buried.\n\nAir is a creative ops platform built to fix exactly this. We give your team one place to organize, approve, and scale every visual asset — with AI-powered search, version stacking, and real-time collaboration.\n\nWorth a 15-minute look?\n\nBest,\n[Your Name]`,
    },
    {
      tag: "Trigger Event",
      subj: `Congrats on the momentum, ${l.name}`,
      body: `Hi team,\n\nSaw that ${typeof news === "string" ? news.toLowerCase() : news} — that's exciting, and if it's anything like what we've seen with similar teams, your creative ops are about to feel the pressure.\n\nMore launches, more channels, more stakeholders asking "where's that asset?" — it compounds fast when you're scaling.\n\nAir helps ${industry.toLowerCase()} teams like yours manage that growth without adding headcount to your creative ops. ${teamStr} people can move like a team twice the size when the systems are right.\n\nWould love to show you how teams at your stage use Air. Open to a quick chat this week?\n\nBest,\n[Your Name]`,
    },
    {
      tag: "ROI / Efficiency",
      subj: `${l.name}'s creative team is probably rebuilding assets that already exist`,
      body: `Hi team,\n\nQuick question: how much time does your ${teamStr}-person marketing team spend searching for assets, re-creating work that already exists, or waiting on approvals?\n\nFor teams producing ${volStr} assets/month, we typically see 8-12 hours per person per week lost to creative operations friction. At ${l.name}'s scale, that's real money.\n\nAir is a creative ops platform that gives your team instant search across every asset (by color, object, or keyword), automated version tracking, and approval workflows that actually move. Our customers cut asset retrieval time by 80%.\n\nWorth exploring?\n\nBest,\n[Your Name]`,
    },
  ];
}

/* ════════════════════ ATOMS ════════════════════ */
function Pill({ children, color = C.textMd, bg = C.surfaceAlt, style: sx }) {
  return (
    <span style={{ fontSize: 11, fontFamily: F.body, fontWeight: 500, color, background: bg, padding: "4px 11px", borderRadius: 100, whiteSpace: "nowrap", border: `1px solid ${C.borderLight}`, ...sx }}>
      {children}
    </span>
  );
}

function Btn({ children, onClick, v = "ghost", disabled, style: sx }) {
  const map = {
    ghost:   { color: C.textMd, background: "transparent", border: `1px solid ${C.border}` },
    primary: { color: "#fff", background: disabled ? C.textLt : C.accent, border: "none", fontWeight: 700 },
    soft:    { color: C.accent, background: C.accentLight, border: "1px solid transparent" },
  };
  return (
    <button onClick={onClick} disabled={disabled} style={{ fontSize: 12, fontFamily: F.body, fontWeight: 600, borderRadius: 8, padding: "8px 16px", cursor: disabled ? "not-allowed" : "pointer", transition: "all .2s", letterSpacing: ".01em", ...map[v], ...sx }}>
      {children}
    </button>
  );
}

function Label({ children }) {
  return (
    <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: ".1em", textTransform: "uppercase", color: C.textLt, fontFamily: F.mono, marginBottom: 10 }}>
      {children}
    </div>
  );
}

function ScoreRing({ val, size = 44 }) {
  const r = size / 2 - 4, circ = 2 * Math.PI * r;
  const color = val >= 85 ? C.hot : val >= 70 ? C.mid : val >= 55 ? C.cool : C.low;
  return (
    <div style={{ position: "relative", width: size, height: size }}>
      <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={C.borderLight} strokeWidth={3} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={3}
          strokeDasharray={circ} strokeDashoffset={circ * (1 - val / 100)} strokeLinecap="round"
          style={{ transition: "stroke-dashoffset .8s cubic-bezier(.16,1,.3,1)" }} />
      </svg>
      <span style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, fontWeight: 800, fontFamily: F.mono, color }}>
        {val}
      </span>
    </div>
  );
}

function DataField({ label, value }) {
  return (
    <div>
      <div style={{ fontSize: 10, color: C.textLt, fontFamily: F.mono, letterSpacing: ".06em", marginBottom: 3 }}>{label.toUpperCase()}</div>
      {value ? (
        <div style={{ fontSize: 13, color: C.text, fontFamily: F.body, lineHeight: 1.5 }}>{value}</div>
      ) : (
        <div style={{ fontSize: 12, color: C.textLt, fontFamily: F.mono, fontStyle: "italic" }}>Data not found</div>
      )}
    </div>
  );
}

/* ════════════════════ COMPONENTS ════════════════════ */
function StatCard({ label, value, sub, i }) {
  return (
    <div style={{ padding: "20px 22px", background: C.surface, border: `1px solid ${C.border}`, borderRadius: 14, animation: `slideUp .4s ease ${i * .06}s both` }}>
      <div style={{ fontSize: 30, fontWeight: 300, fontFamily: F.display, color: C.text, lineHeight: 1 }}>{value}</div>
      <div style={{ fontSize: 12, color: C.textMd, fontFamily: F.body, marginTop: 6, fontWeight: 500 }}>{label}</div>
      {sub && <div style={{ fontSize: 11, color: C.textLt, fontFamily: F.mono, marginTop: 2 }}>{sub}</div>}
    </div>
  );
}

function LeadRow({ lead, sc, i, onClick }) {
  const tier = sc.s >= 85 ? "HOT" : sc.s >= 70 ? "WARM" : sc.s >= 55 ? "COOL" : "LOW";
  const tc = sc.s >= 85 ? C.hot : sc.s >= 70 ? C.mid : sc.s >= 55 ? C.cool : C.low;
  const tbg = sc.s >= 85 ? C.hotBg : sc.s >= 70 ? C.midBg : sc.s >= 55 ? C.coolBg : C.lowBg;

  return (
    <div onClick={onClick} style={{
      display: "grid", gridTemplateColumns: "1fr auto", gap: 16, alignItems: "center",
      padding: "20px 24px", background: C.surface, border: `1px solid ${C.border}`, borderRadius: 14,
      cursor: "pointer", transition: "all .2s", animation: `slideUp .35s ease ${i * .04}s both`,
    }}
      onMouseEnter={e => { e.currentTarget.style.borderColor = C.accent; e.currentTarget.style.boxShadow = "0 2px 16px rgba(45,90,61,.06)"; }}
      onMouseLeave={e => { e.currentTarget.style.borderColor = C.border; e.currentTarget.style.boxShadow = "none"; }}
    >
      <div>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
          {lead.logo && <img src={lead.logo} alt="" style={{ width: 22, height: 22, borderRadius: 4, objectFit: "contain" }} />}
          <span style={{ fontSize: 17, fontWeight: 700, fontFamily: F.display, color: C.text }}>{lead.name}</span>
          <Pill color={tc} bg={tbg} style={{ fontSize: 9, fontWeight: 800, letterSpacing: ".06em" }}>{tier}</Pill>
          {lead.industry && <span style={{ fontSize: 12, color: C.textLt }}>{lead.industry}</span>}
        </div>
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 8 }}>
          {lead.employees && <Pill>{lead.employees.toLocaleString()} emp</Pill>}
          {lead.mktgTeam && <Pill>{lead.mktgTeam.toLocaleString()} mktg (est.)</Pill>}
          {lead.contentVol && <Pill>{lead.contentVol.toLocaleString()}+ assets/mo (est.)</Pill>}
          <Pill>{lead.channels?.length || 0} ch</Pill>
          {lead.funding && <Pill>{lead.funding}</Pill>}
        </div>
        <div style={{ fontSize: 12, color: C.warm, fontFamily: F.body, fontWeight: 500, display: "flex", gap: 6, alignItems: "center" }}>
          <span style={{ fontSize: 14 }}>!</span>{lead.pains?.[0] || "No pain points identified"}
        </div>
        {/* Source badges */}
        <div style={{ display: "flex", gap: 4, marginTop: 8 }}>
          {lead._sources?.apollo && <Pill color={C.accent} bg={C.accentLight} style={{ fontSize: 9 }}>Apollo</Pill>}
          {lead._sources?.clearbit && <Pill color="#2563eb" bg="#eff6ff" style={{ fontSize: 9 }}>Clearbit</Pill>}
          {lead._sources?.scrape && <Pill color="#6366f1" bg="#eef2ff" style={{ fontSize: 9 }}>Web Scraped</Pill>}
          {!lead._sources?.apollo && !lead._sources?.clearbit && !lead._sources?.scrape && <Pill color={C.warm} bg={C.warmLight} style={{ fontSize: 9 }}>Partial Data</Pill>}
        </div>
      </div>
      <ScoreRing val={sc.s} />
    </div>
  );
}

function DetailPanel({ lead, sc, W }) {
  const info = [
    ["Domain", lead.domain],
    ["Industry", lead.industry],
    ["Sub-Industry", lead.subIndustry],
    ["Employees", lead.employees?.toLocaleString()],
    ["Funding", lead.funding],
    ["Location", lead.location],
    ["Mktg Team", lead.mktgTeam ? `~${lead.mktgTeam.toLocaleString()} people (est.)` : null],
    ["Content Vol", lead.contentVol ? `~${lead.contentVol.toLocaleString()}+ assets/mo (est.)` : null],
    ["Description", lead.description],
  ];

  return (
    <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 16, padding: 28, animation: "slideUp .4s ease both" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 24 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          {lead.logo && <img src={lead.logo} alt="" style={{ width: 40, height: 40, borderRadius: 8, objectFit: "contain" }} />}
          <div>
            <div style={{ fontSize: 28, fontWeight: 400, fontFamily: F.display, color: C.text, marginBottom: 4 }}>{lead.name}</div>
            <div style={{ fontSize: 13, color: C.textLt, fontFamily: F.mono }}>{lead.domain}</div>
          </div>
        </div>
        <ScoreRing val={sc.s} size={60} />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 16, marginBottom: 28 }}>
        {info.map(([k, v]) => <DataField key={k} label={k} value={v} />)}
      </div>

      {/* Links */}
      {(lead.linkedin || lead.twitter) && (
        <div style={{ display: "flex", gap: 12, marginBottom: 24 }}>
          {lead.linkedin && (
            <a href={lead.linkedin} target="_blank" rel="noopener noreferrer"
              style={{ fontSize: 12, color: C.accent, fontFamily: F.body, fontWeight: 600, textDecoration: "underline" }}>
              LinkedIn
            </a>
          )}
          {lead.twitter && (
            <a href={`https://twitter.com/${lead.twitter}`} target="_blank" rel="noopener noreferrer"
              style={{ fontSize: 12, color: C.accent, fontFamily: F.body, fontWeight: 600, textDecoration: "underline" }}>
              @{lead.twitter}
            </a>
          )}
        </div>
      )}

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 28 }}>
        <div>
          <Label>ICP Score Breakdown</Label>
          {Object.entries(W).map(([k, cfg]) => {
            const earned = sc.b[k] || 0, max = cfg.w, pct = max > 0 ? (earned / max) * 100 : 0;
            const barCol = pct >= 80 ? C.accent : pct >= 50 ? C.mid : C.low;
            return (
              <div key={k} style={{ marginBottom: 10 }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 3 }}>
                  <span style={{ fontSize: 11, color: C.textMd, fontFamily: F.body }}>{cfg.label}</span>
                  <span style={{ fontSize: 11, fontFamily: F.mono, color: C.text, fontWeight: 600 }}>{earned}/{max}</span>
                </div>
                <div style={{ width: "100%", height: 5, background: C.surfaceAlt, borderRadius: 3, overflow: "hidden" }}>
                  <div style={{ width: `${pct}%`, height: "100%", borderRadius: 3, background: barCol, transition: "width .6s ease" }} />
                </div>
              </div>
            );
          })}
        </div>
        <div>
          <Label>Pain Points</Label>
          <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 20 }}>
            {lead.pains?.length > 0 ? lead.pains.map((p, i) => (
              <div key={p} style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
                <span style={{ fontSize: 10, color: C.warm, fontFamily: F.mono, fontWeight: 700, marginTop: 2 }}>{String(i + 1).padStart(2, "0")}</span>
                <span style={{ fontSize: 12, color: C.text, fontFamily: F.body, lineHeight: 1.5 }}>{p}</span>
              </div>
            )) : <div style={{ fontSize: 12, color: C.textLt, fontStyle: "italic" }}>No pain points identified</div>}
          </div>
          <Label>Tech Stack</Label>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 16 }}>
            {lead.techStack?.length > 0 ? lead.techStack.map(t => <Pill key={t}>{t}</Pill>) : <span style={{ fontSize: 12, color: C.textLt, fontStyle: "italic" }}>Data not found</span>}
          </div>
          <Label>Channels</Label>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
            {lead.channels?.map(c => <Pill key={c} color={C.accent} bg={C.accentLight}>{c}</Pill>)}
          </div>
        </div>
      </div>
    </div>
  );
}

function EmailCard({ em, i }) {
  const [copied, setCopied] = useState(false);
  const lines = em.body.split("\n");

  return (
    <div style={{
      background: C.surface, border: `1px solid ${C.border}`, borderRadius: 10,
      overflow: "hidden", animation: `slideUp .4s ease ${i * .08}s both`,
      maxWidth: 680,
    }}>
      {/* Email toolbar */}
      <div style={{
        padding: "10px 20px", borderBottom: `1px solid ${C.borderLight}`,
        display: "flex", justifyContent: "space-between", alignItems: "center",
        background: C.surfaceAlt,
      }}>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <div style={{ width: 10, height: 10, borderRadius: "50%", background: "#FF5F57" }} />
          <div style={{ width: 10, height: 10, borderRadius: "50%", background: "#FEBC2E" }} />
          <div style={{ width: 10, height: 10, borderRadius: "50%", background: "#28C840" }} />
          <span style={{ fontSize: 12, color: C.textMd, fontFamily: F.body, fontWeight: 600, marginLeft: 8 }}>New Message</span>
        </div>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <Pill color={C.accent} bg={C.accentLight} style={{ fontWeight: 700, fontSize: 10 }}>{em.tag}</Pill>
          <Btn v="ghost" onClick={() => { navigator.clipboard.writeText(`Subject: ${em.subj}\n\n${em.body}`); setCopied(true); setTimeout(() => setCopied(false), 2000); }}
            style={{ fontSize: 11, padding: "4px 10px", color: copied ? C.accent : C.textLt }}>
            {copied ? "Copied!" : "Copy"}
          </Btn>
        </div>
      </div>

      {/* Email header fields */}
      <div style={{ padding: "16px 24px 0", borderBottom: `1px solid ${C.borderLight}` }}>
        <div style={{ display: "flex", gap: 8, alignItems: "center", paddingBottom: 8, borderBottom: `1px solid ${C.borderLight}` }}>
          <span style={{ fontSize: 12, color: C.textLt, fontFamily: F.body, fontWeight: 600, minWidth: 48 }}>To:</span>
          <span style={{ fontSize: 12, color: C.textMd, fontFamily: F.mono }}>team@{em._domain || "company.com"}</span>
        </div>
        <div style={{ display: "flex", gap: 8, alignItems: "center", paddingTop: 8, paddingBottom: 8, borderBottom: `1px solid ${C.borderLight}` }}>
          <span style={{ fontSize: 12, color: C.textLt, fontFamily: F.body, fontWeight: 600, minWidth: 48 }}>From:</span>
          <span style={{ fontSize: 12, color: C.textMd, fontFamily: F.mono }}>you@air.inc</span>
        </div>
        <div style={{ display: "flex", gap: 8, alignItems: "baseline", paddingTop: 8, paddingBottom: 14 }}>
          <span style={{ fontSize: 12, color: C.textLt, fontFamily: F.body, fontWeight: 600, minWidth: 48 }}>Subject:</span>
          <span style={{ fontSize: 14, fontWeight: 600, fontFamily: F.body, color: C.text, lineHeight: 1.4 }}>{em.subj}</span>
        </div>
      </div>

      {/* Email body */}
      <div style={{ padding: "20px 24px 24px" }}>
        <div style={{ fontSize: 13.5, color: C.text, lineHeight: 1.85, whiteSpace: "pre-wrap", fontFamily: F.body }}>
          {em.body}
        </div>
      </div>
    </div>
  );
}

function Slider({ label, value, onChange }) {
  return (
    <div style={{ marginBottom: 16 }}>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5 }}>
        <span style={{ fontSize: 12, color: C.text, fontFamily: F.body, fontWeight: 500 }}>{label}</span>
        <span style={{ fontSize: 12, fontFamily: F.mono, color: C.accent, fontWeight: 600 }}>{value}%</span>
      </div>
      <input type="range" min={0} max={50} value={value} onChange={e => onChange(Number(e.target.value))}
        style={{ width: "100%", height: 4, accentColor: C.accent, cursor: "pointer" }} />
    </div>
  );
}

/* ════════════════════ APP ════════════════════ */
export default function App() {
  const [input, setInput] = useState("");
  const [leads, setLeads] = useState([]);
  const [W, setW] = useState(DEF_W);
  const [sel, setSel] = useState(null);
  const [emails, setEmails] = useState([]);
  const [busy, setBusy] = useState(false);
  const [stage, setStage] = useState("input");
  const [prog, setProg] = useState(0);
  const [showW, setShowW] = useState(false);
  const [sort, setSort] = useState("score");
  const [filter, setFilter] = useState("all");
  const [error, setError] = useState(null);

  const scored = leads.map(l => ({ l, sc: score(l, W) }));
  const filtered = scored
    .filter(x => filter === "all" ? true : filter === "hot" ? x.sc.s >= 85 : filter === "warm" ? (x.sc.s >= 70 && x.sc.s < 85) : x.sc.s < 70)
    .sort((a, b) => sort === "score" ? b.sc.s - a.sc.s : sort === "name" ? a.l.name.localeCompare(b.l.name) : sort === "volume" ? (b.l.contentVol || 0) - (a.l.contentVol || 0) : (b.l.mktgTeam || 0) - (a.l.mktgTeam || 0));

  async function enrich() {
    const doms = input.split(/[\n,]+/).map(d => d.trim().toLowerCase().replace(/^https?:\/\//, "").replace(/^www\./, "").replace(/\/.*$/, "")).filter(Boolean);
    if (!doms.length) return;

    setBusy(true);
    setProg(0);
    setLeads([]);
    setError(null);
    setStage("enriching");

    try {
      // Show progress animation
      const progInterval = setInterval(() => {
        setProg(p => Math.min(p + Math.random() * 15, 90));
      }, 400);

      const res = await fetch("/api/enrich", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ domains: doms }),
      });

      clearInterval(progInterval);
      setProg(100);

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Enrichment failed");
      }

      const data = await res.json();
      setLeads(data.leads || []);

      if (data.failed?.length > 0) {
        setError(`Could not enrich: ${data.failed.join(", ")}`);
      }

      setBusy(false);
      setStage("enriched");
    } catch (err) {
      setBusy(false);
      setError(err.message);
      setStage("input");
    }
  }

  function reset() {
    setInput(""); setLeads([]); setSel(null); setEmails([]);
    setStage("input"); setProg(0); setShowW(false); setError(null);
  }

  function updW(k, v) { setW(p => ({ ...p, [k]: { ...p[k], w: v } })); }

  const steps = ["Input", "Enrich & Score", "Deep Dive", "Outreach"];
  const stageMap = ["input", "enriched", "detail", "outreach"];
  const ci = stage === "enriching" ? 0 : stageMap.indexOf(stage);

  return (
    <div style={{ minHeight: "100vh", background: C.bg, color: C.text, fontFamily: F.body }}>
      {/* ── TOPBAR ── */}
      <div style={{ borderBottom: `1px solid ${C.border}`, background: "rgba(250,250,247,.85)", backdropFilter: "blur(12px)", position: "sticky", top: 0, zIndex: 10 }}>
        <div style={{ maxWidth: 1080, margin: "0 auto", padding: "14px 32px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <div style={{ width: 30, height: 30, borderRadius: 8, background: C.accent, display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontSize: 14, fontFamily: F.display, fontWeight: 700 }}>A</div>
            <div>
              <div style={{ fontSize: 14, fontWeight: 700, fontFamily: F.body, color: C.text, letterSpacing: ".01em" }}>Air GTM Pipeline</div>
              <div style={{ fontSize: 10, color: C.textLt, fontFamily: F.mono, letterSpacing: ".04em" }}>LIVE ENRICHMENT</div>
            </div>
          </div>
          <div style={{ display: "flex", gap: 2 }}>
            {steps.map((s, i) => (
              <div key={s} style={{
                padding: "7px 16px", fontSize: 11, fontWeight: 600, fontFamily: F.body,
                color: i === ci ? C.accent : i < ci ? C.accentMd : C.textLt,
                background: i === ci ? C.accentLight : "transparent",
                borderRadius: 6, display: "flex", alignItems: "center", gap: 7, transition: "all .25s",
              }}>
                <span style={{
                  width: 18, height: 18, borderRadius: "50%", display: "inline-flex", alignItems: "center", justifyContent: "center",
                  fontSize: 9, fontWeight: 800, fontFamily: F.mono,
                  background: i < ci ? C.accent : i === ci ? C.accent : "transparent",
                  color: i <= ci ? "#fff" : C.textLt,
                  border: i > ci ? `1.5px solid ${C.border}` : "none",
                }}>{i < ci ? "\u2713" : i + 1}</span>
                {s}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div style={{ maxWidth: 1080, margin: "0 auto", padding: "40px 32px 100px" }}>
        {/* ── HEADER ── */}
        <div style={{ marginBottom: 44, animation: "slideUp .5s ease both" }}>
          <h1 style={{ fontSize: 38, fontWeight: 700, fontFamily: F.display, color: C.text, lineHeight: 1.2, letterSpacing: "-.02em", marginBottom: 10 }}>
            Lead Enrichment, Scoring<br /><span style={{ color: C.accent }}>&amp; Outreach Pipeline</span>
          </h1>
          <p style={{ fontSize: 15, color: C.textMd, maxWidth: 640, lineHeight: 1.65, fontWeight: 400 }}>
            Paste company domains, auto-enrich with live firmographic data via Clearbit, score against Air&apos;s configurable ICP, deep-dive any lead, and generate tailored outreach sequences.
          </p>
        </div>

        {/* ── ERROR ── */}
        {error && (
          <div style={{ padding: "14px 20px", background: C.warmLight, border: `1px solid ${C.warm}`, borderRadius: 10, marginBottom: 20, fontSize: 13, color: C.warm, fontFamily: F.body, animation: "slideUp .3s ease both" }}>
            {error}
            <button onClick={() => setError(null)} style={{ marginLeft: 12, background: "none", border: "none", color: C.warm, fontWeight: 700, cursor: "pointer", fontSize: 14 }}>x</button>
          </div>
        )}

        {/* ── INPUT ── */}
        {stage === "input" && (
          <div style={{ display: "grid", gridTemplateColumns: "1fr 340px", gap: 24, animation: "slideUp .4s ease both" }}>
            <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 16, padding: 28 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
                <label style={{ fontSize: 14, fontWeight: 600, color: C.text }}>Company Domains</label>
                <Btn v="soft" onClick={() => setInput("figma.com\nglossier.com\nnike.com\nspotify.com\nnotion.so\ncanva.com")} style={{ fontSize: 11 }}>Load samples</Btn>
              </div>
              <textarea value={input} onChange={e => setInput(e.target.value)}
                placeholder={"figma.com\nglossier.com\nnike.com\nspotify.com\n...one per line"}
                rows={14}
                style={{
                  width: "100%", background: C.surfaceAlt, border: `1px solid ${C.border}`, borderRadius: 12,
                  padding: 18, fontSize: 13.5, color: C.text, fontFamily: F.mono, resize: "vertical", lineHeight: 2,
                }} />
              <Btn v="primary" disabled={!input.trim()} onClick={enrich}
                style={{ marginTop: 16, width: "100%", padding: "15px", fontSize: 14, borderRadius: 10 }}>
                Enrich &amp; Score Leads
              </Btn>
            </div>
            <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 16, padding: 24 }}>
              <Label>ICP Scoring Weights</Label>
              <p style={{ fontSize: 12, color: C.textMd, marginBottom: 18, lineHeight: 1.6 }}>Configure how each signal contributes to lead scoring. Weights update scores in real-time.</p>
              {Object.entries(W).map(([k, cfg]) => <Slider key={k} label={cfg.label} value={cfg.w} onChange={v => updW(k, v)} />)}
              <div style={{ marginTop: 8, padding: 14, background: C.surfaceAlt, borderRadius: 10, border: `1px solid ${C.borderLight}` }}>
                <div style={{ fontSize: 11, fontFamily: F.mono, color: C.textLt }}>
                  Total: <strong style={{ color: Object.values(W).reduce((a, b) => a + b.w, 0) === 100 ? C.accent : C.warm }}>{Object.values(W).reduce((a, b) => a + b.w, 0)}%</strong>
                  {Object.values(W).reduce((a, b) => a + b.w, 0) === 100 ? " \u2713" : " — adjust to 100%"}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── PROCESSING ── */}
        {busy && (
          <div style={{ display: "flex", flexDirection: "column", gap: 16, padding: 32, animation: "fadeIn .3s ease both" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
              <div style={{ width: 22, height: 22, border: `2.5px solid ${C.border}`, borderTopColor: C.accent, borderRadius: "50%", animation: "spin .7s linear infinite" }} />
              <div>
                <div style={{ fontSize: 14, color: C.text, fontWeight: 500 }}>Enriching leads via free APIs + web scraping...</div>
                <div style={{ fontSize: 12, color: C.textLt, fontFamily: F.mono, marginTop: 3 }}>{Math.round(prog)}% complete</div>
              </div>
            </div>
            <div style={{ width: "100%", height: 4, background: C.surfaceAlt, borderRadius: 3, overflow: "hidden" }}>
              <div style={{ width: `${prog}%`, height: "100%", background: C.accent, borderRadius: 3, transition: "width .3s ease" }} />
            </div>
          </div>
        )}

        {/* ── ENRICHED DASHBOARD ── */}
        {stage === "enriched" && leads.length > 0 && (
          <div style={{ animation: "slideUp .4s ease both" }}>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 14, marginBottom: 28 }}>
              <StatCard i={0} label="Leads Enriched" value={scored.length} />
              <StatCard i={1} label="Avg ICP Score" value={Math.round(scored.reduce((a, x) => a + x.sc.s, 0) / scored.length)} sub={scored.filter(x => x.sc.s >= 85).length + " hot leads"} />
              <StatCard i={2} label="Total Pain Points" value={scored.reduce((a, x) => a + (x.l.pains?.length || 0), 0)} />
              <StatCard i={3} label="Avg Content Vol" value={Math.round(scored.reduce((a, x) => a + (x.l.contentVol || 0), 0) / scored.length).toLocaleString() + "/mo"} sub="estimated" />
            </div>

            {/* Controls */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14, flexWrap: "wrap", gap: 10 }}>
              <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                <span style={{ fontSize: 11, color: C.textLt, fontFamily: F.mono, marginRight: 4 }}>FILTER</span>
                {["all", "hot", "warm", "cool"].map(t => {
                  const n = t === "all" ? scored.length : t === "hot" ? scored.filter(x => x.sc.s >= 85).length : t === "warm" ? scored.filter(x => x.sc.s >= 70 && x.sc.s < 85).length : scored.filter(x => x.sc.s < 70).length;
                  return <Btn key={t} v={filter === t ? "soft" : "ghost"} onClick={() => setFilter(t)} style={{ textTransform: "capitalize", fontSize: 11 }}>{t} ({n})</Btn>;
                })}
              </div>
              <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                <span style={{ fontSize: 11, color: C.textLt, fontFamily: F.mono, marginRight: 4 }}>SORT</span>
                {[{ k: "score", l: "Score" }, { k: "volume", l: "Volume" }, { k: "team", l: "Team" }, { k: "name", l: "Name" }].map(s =>
                  <Btn key={s.k} v={sort === s.k ? "soft" : "ghost"} onClick={() => setSort(s.k)} style={{ fontSize: 11 }}>{s.l}</Btn>
                )}
                <div style={{ width: 1, height: 20, background: C.border, margin: "0 4px" }} />
                <Btn v="ghost" onClick={() => setShowW(!showW)} style={{ fontSize: 11 }}>{showW ? "Hide Weights" : "Weights"}</Btn>
                <Btn v="ghost" onClick={reset} style={{ fontSize: 11 }}>Reset</Btn>
              </div>
            </div>

            {showW && (
              <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 14, padding: 22, marginBottom: 18, animation: "slideUp .3s ease both" }}>
                <Label>Adjust ICP Weights - scores update live</Label>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "4px 32px" }}>
                  {Object.entries(W).map(([k, cfg]) => <Slider key={k} label={cfg.label} value={cfg.w} onChange={v => updW(k, v)} />)}
                </div>
              </div>
            )}

            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {filtered.map(({ l, sc }, i) => <LeadRow key={l.domain} lead={l} sc={sc} i={i} onClick={() => { setSel(l); setEmails([]); setStage("detail"); }} />)}
            </div>
            {filtered.length === 0 && <div style={{ textAlign: "center", padding: 48, color: C.textLt, fontFamily: F.body }}>No leads match this filter.</div>}
          </div>
        )}

        {stage === "enriched" && leads.length === 0 && !busy && (
          <div style={{ textAlign: "center", padding: 48, color: C.textLt, fontFamily: F.body, animation: "slideUp .4s ease both" }}>
            No leads were enriched. Check that the domains are valid and try again.
          </div>
        )}

        {/* ── DETAIL ── */}
        {stage === "detail" && sel && (
          <div style={{ animation: "slideUp .4s ease both" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 22 }}>
              <div style={{ fontSize: 12, color: C.textLt, fontFamily: F.mono }}>LEAD DEEP DIVE</div>
              <div style={{ display: "flex", gap: 8 }}>
                <Btn v="ghost" onClick={() => { setSel(null); setStage("enriched"); }}>All Leads</Btn>
                <Btn v="primary" onClick={() => { setEmails(genEmails(sel).map(e => ({ ...e, _domain: sel.domain }))); setStage("outreach"); }}
                  style={{ borderRadius: 8 }}>Generate Outreach</Btn>
              </div>
            </div>
            <DetailPanel lead={sel} sc={score(sel, W)} W={W} />
          </div>
        )}

        {/* ── OUTREACH ── */}
        {stage === "outreach" && sel && emails.length > 0 && (
          <div style={{ animation: "slideUp .4s ease both" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 22 }}>
              <div>
                <span style={{ fontSize: 15, fontWeight: 600, fontFamily: F.body, color: C.text }}>Outreach for {sel.name}</span>
                <span style={{ fontSize: 12, color: C.textLt, marginLeft: 12, fontFamily: F.mono }}>3 variants</span>
              </div>
              <div style={{ display: "flex", gap: 8 }}>
                <Btn v="ghost" onClick={() => { setEmails([]); setStage("detail"); }}>Detail</Btn>
                <Btn v="ghost" onClick={() => { setSel(null); setEmails([]); setStage("enriched"); }}>All Leads</Btn>
                <Btn v="ghost" onClick={reset}>Restart</Btn>
              </div>
            </div>
            {/* Lead summary bar */}
            <div style={{
              display: "flex", justifyContent: "space-between", alignItems: "center",
              padding: "16px 22px", background: C.surface, border: `1px solid ${C.border}`, borderRadius: 12, marginBottom: 22,
            }}>
              <div style={{ display: "flex", alignItems: "center", gap: 14, flexWrap: "wrap" }}>
                {sel.logo && <img src={sel.logo} alt="" style={{ width: 24, height: 24, borderRadius: 4, objectFit: "contain" }} />}
                <span style={{ fontSize: 17, fontWeight: 700, fontFamily: F.display, color: C.text }}>{sel.name}</span>
                {sel.industry && <span style={{ fontSize: 12, color: C.textLt }}>{sel.industry}</span>}
                {sel.mktgTeam && <Pill>{sel.mktgTeam.toLocaleString()} mktg</Pill>}
                {sel.contentVol && <Pill>{sel.contentVol.toLocaleString()}+ assets/mo</Pill>}
              </div>
              <ScoreRing val={score(sel, W).s} />
            </div>
            <Label>Generated Email Variants</Label>
            <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
              {emails.map((em, i) => <EmailCard key={em.tag} em={em} i={i} />)}
            </div>
          </div>
        )}

        {/* ── FOOTER ── */}
        <div style={{ marginTop: 72, paddingTop: 22, borderTop: `1px solid ${C.border}`, display: "flex", justifyContent: "space-between", alignItems: "center", animation: "slideUp .5s ease .2s both" }}>
          <div style={{ fontSize: 11, color: C.textLt, fontFamily: F.body }}>Built as an MVP for Air&apos;s GTM Engineering Intern role</div>
          <div style={{ fontSize: 10, color: C.textLt, fontFamily: F.mono, letterSpacing: ".04em" }}>DOMAINS &rarr; ENRICH &rarr; SCORE &rarr; OUTREACH</div>
        </div>
      </div>
    </div>
  );
}
