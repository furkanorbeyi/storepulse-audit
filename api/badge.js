import fs from 'node:fs';
import path from 'node:path';

export default function handler(req, res) {
  const domain = String(req.query.domain || 'shopify').toLowerCase().replace(/^https?:\/\/(www\.)?/, '').split('/')[0];
  let score = 85;
  let grade = 'A';

  try {
    const p = path.join(process.cwd(), 'public', 'benchmark-index.json');
    const idx = JSON.parse(fs.readFileSync(p, 'utf8'));
    const hit = (idx.leaderboard || []).find((r) => r.domain.toLowerCase() === domain);
    if (hit) {
      score = hit.score;
      grade = hit.grade;
    }
  } catch {}

  const color = score >= 80 ? '#10b981' : score >= 65 ? '#38bdf8' : '#f59e0b';
  const rightText = `${score}/100 (${grade})`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="196" height="20" role="img" aria-label="StorePulse: ${rightText}">
  <linearGradient id="s" x2="0" y2="100%"><stop offset="0" stop-color="#bbb" stop-opacity=".1"/><stop offset="1" stop-opacity=".1"/></linearGradient>
  <clipPath id="r"><rect width="196" height="20" rx="3" fill="#fff"/></clipPath>
  <g clip-path="url(#r)">
    <rect width="104" height="20" fill="#111827"/>
    <rect x="104" width="92" height="20" fill="${color}"/>
    <rect width="196" height="20" fill="url(#s)"/>
  </g>
  <g fill="#fff" text-anchor="middle" font-family="Verdana,Geneva,DejaVu Sans,sans-serif" text-rendering="geometricPrecision" font-size="11">
    <text x="52" y="14">⚡ StorePulse</text>
    <text x="150" y="14" fill="#041b15" font-weight="bold">${rightText}</text>
  </g>
</svg>`;

  res.setHeader('Content-Type', 'image/svg+xml; charset=utf-8');
  res.setHeader('Cache-Control', 'public, s-maxage=3600, stale-while-revalidate=86400');
  res.status(200).send(svg);
}
