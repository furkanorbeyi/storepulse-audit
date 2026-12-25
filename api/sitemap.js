import fs from 'node:fs';
import path from 'node:path';

const SITE_URL = 'https://storepulse-audit.vercel.app';

const LEAK_SLUGS = [
  'missing-email-marketing',
  'missing-reviews',
  'high-out-of-stock',
  'overlapping-apps',
  'heavy-script-bloat',
  'high-app-spend',
];

function slugify(s) {
  return String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

export default function handler(req, res) {
  let index = { updatedAt: new Date().toISOString(), topApps: [], leaderboard: [] };
  try {
    const p = path.join(process.cwd(), 'public', 'benchmark-index.json');
    index = JSON.parse(fs.readFileSync(p, 'utf8'));
  } catch {}

  const lastmod = (index.updatedAt || new Date().toISOString()).slice(0, 10);
  const urls = [
    { loc: `${SITE_URL}/`, prio: '1.0' },
    { loc: `${SITE_URL}/directory`, prio: '0.9' },
    { loc: `${SITE_URL}/pricing`, prio: '0.9' },
    { loc: `${SITE_URL}/vault`, prio: '0.95' },
    { loc: `${SITE_URL}/vs/store-leads-alternative`, prio: '0.9' },
    { loc: `${SITE_URL}/tools/shopify-theme-detector`, prio: '0.95' },
    { loc: `${SITE_URL}/tools/shopify-app-detector`, prio: '0.95' },
    { loc: `${SITE_URL}/tools/shopify-profit-calculator`, prio: '0.95' },
    ...LEAK_SLUGS.map((s) => ({ loc: `${SITE_URL}/leaks/${s}`, prio: '0.85' })),
    ...(index.topApps || []).map((a) => ({
      loc: `${SITE_URL}/apps/${a.slug || slugify(a.name)}`,
      prio: '0.8',
    })),
    ...(index.leaderboard || []).map((r) => ({
      loc: `${SITE_URL}/store/${encodeURIComponent(r.domain)}`,
      prio: '0.75',
    })),
  ];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (u) => `  <url>
    <loc>${u.loc}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>daily</changefreq>
    <priority>${u.prio}</priority>
  </url>`
  )
  .join('\n')}
</urlset>`;

  res.setHeader('Content-Type', 'application/xml; charset=utf-8');
  res.setHeader('Cache-Control', 'public, s-maxage=3600, stale-while-revalidate=86400');
  res.status(200).send(xml);
}
