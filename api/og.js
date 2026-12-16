import fs from 'node:fs';
import path from 'node:path';

function esc(s) {
  return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

export default function handler(req, res) {
  const domain = String(req.query.domain || '').toLowerCase().replace(/^https?:\/\/(www\.)?/, '').split('/')[0];
  let idx = { brandsTracked: 280, leaderboard: [] };
  try {
    const p = path.join(process.cwd(), 'public', 'benchmark-index.json');
    idx = JSON.parse(fs.readFileSync(p, 'utf8'));
  } catch {}

  const hit = domain ? (idx.leaderboard || []).find((r) => r.domain.toLowerCase() === domain) : null;
  const headline = hit ? `${hit.domain} — Shopify Tech Stack Audit` : 'StorePulse — 3-Second Shopify Tech-Stack Auditor';
  const subline = hit
    ? `Score: ${hit.score}/100 (Grade ${hit.grade}) · Theme: ${hit.themeName || 'Custom OS 2.0'} · Est. App Spend: $${hit.estMinUsd}–$${hit.estMaxUsd}/mo`
    : `Detect 48+ Shopify Apps, Active Theme, Monthly App Spend & Script Bloat Across ${idx.brandsTracked || 280}+ DTC Brands`;
  const appsLine = hit
    ? `Detected Stack: ${(hit.apps || []).slice(0, 6).join(' · ') || 'Minimal / Custom Storefront'}`
    : 'Free Single & 5-Store Batch Audits · Printable PDF Reports · Searchable DTC Benchmark Directory';

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#090d16"/>
      <stop offset="55%" stop-color="#111827"/>
      <stop offset="100%" stop-color="#0f2922"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="630" fill="url(#bg)"/>
  <rect x="48" y="48" width="1104" height="534" rx="24" fill="#0c1220" stroke="#1f2937" stroke-width="2"/>
  <text x="96" y="135" fill="#10b981" font-family="Inter,Segoe UI,Arial,sans-serif" font-size="28" font-weight="800">⚡ STOREPULSE PRO · SHOPIFY ANALYTICS</text>
  <text x="96" y="245" fill="#ffffff" font-family="Inter,Segoe UI,Arial,sans-serif" font-size="52" font-weight="800">${esc(headline.slice(0, 44))}</text>
  <text x="96" y="330" fill="#38bdf8" font-family="Inter,Segoe UI,Arial,sans-serif" font-size="30" font-weight="700">${esc(subline.slice(0, 76))}</text>
  <text x="96" y="410" fill="#cbd5e1" font-family="Inter,Segoe UI,Arial,sans-serif" font-size="24">${esc(appsLine.slice(0, 92))}</text>
  <rect x="96" y="470" width="380" height="60" rx="12" fill="#10b981"/>
  <text x="286" y="509" text-anchor="middle" fill="#042f2e" font-family="Inter,Segoe UI,Arial,sans-serif" font-size="24" font-weight="800">storepulse-audit.vercel.app</text>
</svg>`;

  res.setHeader('Content-Type', 'image/svg+xml; charset=utf-8');
  res.setHeader('Cache-Control', 'public, s-maxage=3600, stale-while-revalidate=86400');
  res.status(200).send(svg);
}
