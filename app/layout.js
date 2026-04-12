import "./globals.css";

export const metadata = {
  title: "Air GTM Pipeline",
  description: "Lead Enrichment, Scoring & Outreach Pipeline for Air",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
