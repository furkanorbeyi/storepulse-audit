import fs from 'node:fs';
import path from 'node:path';

const SITE_URL = 'https://storepulse-audit.vercel.app';

function loadIndex() {
  try {
    const p = path.join(process.cwd(), 'public', 'benchmark-index.json');
    return JSON.parse(fs.readFileSync(p, 'utf8'));
  } catch {
    return { updatedAt: new Date().toISOString(), brandsTracked: 0, topApps: [], recentChanges: [], leaderboard: [] };
  }
}

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function slugify(s) {
  return String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

const LEAK_SEGMENTS = {
  'missing-email-marketing': {
    title: 'Shopify Stores Without Lifecycle Email/SMS Automation',
    desc: 'Benchmark of active Shopify DTC storefronts with no detected Klaviyo, Omnisend, or SMS retention script — highlighting retention architecture gaps.',
    filter: (r) => (r.leaks || []).some((l) => /Email \/ SMS/i.test(l.title)),
  },
  'missing-reviews': {
    title: 'Shopify Stores Without Product Review / UGC Widgets',
    desc: 'Benchmark of Shopify storefronts running without Judge.me, Loox, Yotpo, or Okendo social-proof widgets on storefront templates.',
    filter: (r) => (r.leaks || []).some((l) => /Review App/i.test(l.title)),
  },
  'high-out-of-stock': {
    title: 'Shopify Stores with High Out-of-Stock Catalog Ratios (15%+)',
    desc: 'Catalog inventory benchmark tracking Shopify brands with 15%+ sold-out SKUs across sampled product feeds.',
    filter: (r) => (r.oosPct || 0) >= 15,
  },
  'overlapping-apps': {
    title: 'Shopify Stores Running Overlapping Third-Party App Scripts',
    desc: 'Performance benchmark of Shopify storefronts loading duplicate review, chat, heatmap, or analytics bundles.',
    filter: (r) => (r.conflictsCount || 0) > 0,
  },
  'heavy-script-bloat': {
    title: 'Shopify Storefronts with Heavy External Script Bloat (35+ JS Files)',
    desc: 'Core Web Vitals & frontend performance benchmark of Shopify storefronts loading 35+ external JavaScript files.',
    filter: (r) => (r.externalScripts || 0) >= 35,
  },
  'high-app-spend': {
    title: 'Enterprise Shopify DTC Tech Stacks ($300+/mo Est. App Spend)',
    desc: 'Software stack benchmark of scaling Shopify DTC brands investing an estimated $300+/month in storefront SaaS tools.',
    filter: (r) => (r.estMaxUsd || 0) >= 300,
  },
};

function layout({ title, description, canonical, body, jsonLd }) {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}" />
  <link rel="canonical" href="${esc(canonical)}" />
  <meta property="og:title" content="${esc(title)}" />
  <meta property="og:description" content="${esc(description)}" />
  <meta property="og:url" content="${esc(canonical)}" />
  <meta property="og:type" content="website" />
  <meta property="og:image" content="${SITE_URL}/api/og${canonical.includes('/store/') ? '?domain=' + encodeURIComponent(canonical.split('/store/')[1]) : ''}" />
  <meta name="twitter:card" content="summary_large_image" />
  ${jsonLd ? `<script type="application/ld+json">${JSON.stringify(jsonLd)}</script>` : ''}
  <style>
    :root { --bg:#090d16; --card:#111827; --border:#1f2937; --text:#f3f4f6; --muted:#9ca3af; --accent:#10b981; --accent2:#38bdf8; --warn:#f59e0b; --danger:#ef4444; }
    * { box-sizing:border-box; }
    body { margin:0; font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif; background:var(--bg); color:var(--text); line-height:1.6; }
    a { color:var(--accent2); text-decoration:none; }
    a:hover { text-decoration:underline; }
    .nav { display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:12px; padding:16px 24px; border-bottom:1px solid var(--border); background:#0c1220; }
    .nav-brand { font-weight:800; font-size:1.1rem; color:#fff; letter-spacing:-0.02em; }
    .nav-links { display:flex; flex-wrap:wrap; gap:16px; font-size:0.9rem; }
    .wrap { max-width:1040px; margin:0 auto; padding:28px 20px 60px; }
    .card { background:var(--card); border:1px solid var(--border); border-radius:12px; padding:20px; margin-bottom:20px; }
    .grid { display:grid; grid-template-columns:repeat(auto-fit,minmax(200px,1fr)); gap:14px; margin:18px 0; }
    .stat { background:#0c1220; border:1px solid var(--border); border-radius:10px; padding:14px; }
    .stat-label { font-size:0.78rem; color:var(--muted); text-transform:uppercase; letter-spacing:0.04em; }
    .stat-val { font-size:1.45rem; font-weight:800; margin-top:4px; }
    .badge { display:inline-block; padding:3px 9px; border-radius:999px; font-size:0.78rem; font-weight:600; background:#1e293b; color:#e2e8f0; margin:3px 4px 3px 0; }
    .badge-green { background:rgba(16,185,129,0.16); color:#34d399; }
    .badge-warn { background:rgba(245,158,11,0.16); color:#fbbf24; }
    .badge-red { background:rgba(239,68,68,0.16); color:#f87171; }
    .cta-box { background:linear-gradient(135deg,rgba(16,185,129,0.12),rgba(56,189,248,0.12)); border:1px solid rgba(16,185,129,0.4); border-radius:12px; padding:22px; margin:24px 0; display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:16px; }
    .btn { display:inline-block; padding:11px 18px; border-radius:8px; font-weight:700; font-size:0.92rem; cursor:pointer; border:none; }
    .btn-primary { background:var(--accent); color:#042f2e; }
    .btn-secondary { background:#1e293b; color:#fff; border:1px solid #334155; }
    table { width:100%; border-collapse:collapse; font-size:0.9rem; }
    th, td { text-align:left; padding:11px 10px; border-bottom:1px solid var(--border); }
    th { color:var(--muted); font-size:0.78rem; text-transform:uppercase; }
    footer { border-top:1px solid var(--border); padding:24px 20px; text-align:center; color:var(--muted); font-size:0.85rem; }
    footer a { color:var(--muted); margin:0 10px; }
  </style>
</head>
<body>
  <nav class="nav">
    <a class="nav-brand" href="/">⚡ StorePulse <span style="font-weight:500;color:#10b981;font-size:0.8rem;">PRO</span></a>
    <div class="nav-links">
      <a href="/">Free Auditor</a>
      <a href="/directory">Shopify Directory</a>
      <a href="/vs/store-leads-alternative">vs Store Leads</a>
      <a href="/pricing" style="color:#34d399;font-weight:700;">Pricing ($29)</a>
    </div>
  </nav>
  <main class="wrap">${body}</main>
  <footer>
    <div>© ${new Date().getFullYear()} StorePulse — Live Shopify Tech Stack & Revenue Leak Intelligence</div>
    <div style="margin-top:8px;">
      <a href="/pricing">Pricing</a>
      <a href="/directory">Directory</a>
      <a href="/vs/store-leads-alternative">Store Leads Alternative</a>
      <a href="/terms">Terms of Service</a>
      <a href="/privacy">Privacy Policy</a>
      <a href="/refund">Refund Policy</a>
    </div>
  </footer>
</body>
</html>`;
}

function renderTable(rows) {
  if (!rows.length) return `<p style="color:#9ca3af;">No stores matched this filter yet — our StoreCrawler agent indexes new brands daily.</p>`;
  return `
  <div style="overflow-x:auto;">
    <table id="dirTable">
      <thead>
        <tr>
          <th>Store</th>
          <th>Score</th>
          <th>Theme</th>
          <th>Est. App Spend</th>
          <th>Apps Detected</th>
          <th>Bottlenecks</th>
          <th>Avg Price</th>
        </tr>
      </thead>
      <tbody>
        ${rows.map((r) => `
          <tr class="dir-row"
              data-search="${esc((r.domain + ' ' + (r.title || '') + ' ' + (r.themeName || '') + ' ' + (r.apps || []).join(' ')).toLowerCase())}"
              data-grade="${esc(r.grade)}"
              data-spend="${r.estMaxUsd || 0}"
              data-oos="${r.oosPct || 0}">
            <td><a href="/store/${encodeURIComponent(r.domain)}" style="font-weight:700;">${esc(r.domain)}</a></td>
            <td><span class="badge ${r.score >= 80 ? 'badge-green' : r.score >= 65 ? 'badge-warn' : 'badge-red'}">${r.score}/100 (${esc(r.grade)})</span></td>
            <td style="font-size:0.82rem;color:#cbd5e1;">${esc(r.themeName || 'Custom OS 2.0')}</td>
            <td>$${r.estMinUsd}–$${r.estMaxUsd}/mo</td>
            <td>${(r.apps || []).slice(0, 4).map((a) => `<span class="badge">${esc(a)}</span>`).join('')}${(r.apps || []).length > 4 ? ` +${r.apps.length - 4}` : ''}</td>
            <td>${r.leaksCount} gaps</td>
            <td>${r.avgPrice ? '$' + r.avgPrice : '—'}</td>
          </tr>
        `).join('')}
      </tbody>
    </table>
  </div>`;
}

export default function handler(req, res) {
  const index = loadIndex();
  const rows = index.leaderboard || [];
  const type = String(req.query.type || 'directory');
  const slug = String(req.query.slug || '').trim().toLowerCase();

  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'public, s-maxage=3600, stale-while-revalidate=86400');

  // 1. Individual Store pSEO Page: /store/:domain
  if (type === 'store' && slug) {
    const store = rows.find((r) => r.domain.toLowerCase() === slug);
    if (!store) {
      res.status(404).send(layout({
        title: `${slug} Shopify Audit | StorePulse`,
        description: `Run a live 3-second Shopify tech stack and revenue leak audit for ${slug} on StorePulse.`,
        canonical: `${SITE_URL}/store/${encodeURIComponent(slug)}`,
        body: `
          <div class="card">
            <h1>${esc(slug)} is not in the cached index yet</h1>
            <p style="color:#9ca3af;">Run a free live 3-second audit right now to detect installed Shopify apps, monthly spend, and conversion leaks.</p>
            <a class="btn btn-primary" href="/?domain=${encodeURIComponent(slug)}">Run Live Audit for ${esc(slug)} →</a>
          </div>`,
      }));
      return;
    }

    const related = rows.filter((r) => r.domain !== store.domain).slice(0, 8);
    const title = `${store.domain} Shopify Tech Stack, Apps & Spend (${new Date().getFullYear()}) | StorePulse`;
    const description = `${store.domain} uses ${store.appsCount} detected Shopify apps (est. $${store.estMinUsd}–$${store.estMaxUsd}/mo), StorePulse score ${store.score}/100, and ${store.leaksCount} revenue leaks.`;

    const body = `
      <div style="font-size:0.85rem;color:#9ca3af;margin-bottom:8px;">
        <a href="/directory">Shopify Directory</a> / ${esc(store.domain)}
      </div>
      <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;">
        <h1 style="margin:0 0 8px;">${esc(store.domain)} — Shopify Tech Stack &amp; Performance Audit</h1>
        <img src="/api/badge?domain=${encodeURIComponent(store.domain)}" alt="StorePulse Score Badge" height="20" />
      </div>
      <p style="color:#9ca3af;margin-top:0;">${esc(store.title)} · Last verified by StoreCrawler: ${esc((store.updatedAt || index.updatedAt || '').slice(0, 10))}</p>

      <div class="grid">
        <div class="stat"><div class="stat-label">StorePulse Score</div><div class="stat-val" style="color:#34d399;">${store.score}/100 (${esc(store.grade)})</div></div>
        <div class="stat"><div class="stat-label">Est. App Spend</div><div class="stat-val">$${store.estMinUsd}–$${store.estMaxUsd}/mo</div></div>
        <div class="stat"><div class="stat-label">Installed Apps</div><div class="stat-val">${store.appsCount}</div></div>
        <div class="stat"><div class="stat-label">Shopify Theme</div><div class="stat-val" style="font-size:1.05rem;">${esc(store.themeName || 'Custom / OS 2.0')}</div></div>
        <div class="stat"><div class="stat-label">Avg Product Price</div><div class="stat-val">${store.avgPrice ? '$' + store.avgPrice : 'N/A'}</div></div>
        <div class="stat"><div class="stat-label">Out-of-Stock Rate</div><div class="stat-val">${store.oosPct}%</div></div>
        <div class="stat"><div class="stat-label">External JS Files</div><div class="stat-val">${store.externalScripts || '—'}</div></div>
      </div>

      <div class="card">
        <h2 style="margin-top:0;">Detected Shopify Apps & Pixels (${store.appsCount})</h2>
        <div>
          ${(store.apps || []).length
            ? store.apps.map((a) => `<a href="/apps/${slugify(a)}" class="badge badge-green">${esc(a)}</a>`).join('')
            : '<span style="color:#9ca3af;">No public storefront scripts detected.</span>'}
        </div>
      </div>

      <div class="card">
        <h2 style="margin-top:0;">Detected Revenue & Conversion Leaks (${store.leaksCount})</h2>
        ${(store.leaks || []).length
          ? `<ul style="padding-left:18px;margin:0;">${store.leaks.map((l) => `<li style="margin-bottom:8px;"><span class="badge ${l.severity === 'high' ? 'badge-red' : 'badge-warn'}">${esc(l.severity)}</span> <strong>${esc(l.title)}</strong></li>`).join('')}</ul>`
          : '<p style="color:#34d399;margin:0;">No critical leaks detected in the latest automated sweep.</p>'}
      </div>

      <div class="card">
        <h2 style="margin-top:0;">Public Storefront Social Channels</h2>
        <p style="margin:6px 0;"><strong>Social Links Detected:</strong>
          ${Object.entries(store.socials || {}).filter(([, v]) => v).map(([k, v]) => `<a href="${esc(v)}" target="_blank" rel="noopener" class="badge">${esc(k)}</a>`).join('') || '<span style="color:#9ca3af;">None detected on homepage</span>'}
        </p>
      </div>

      <div class="cta-box">
        <div>
          <h3 style="margin:0 0 6px;">🤖 Monitor ${esc(store.domain)} Automatically in n8n + Get All ${index.brandsTracked}+ Brand Benchmarks ($29)</h3>
          <p style="margin:0;color:#cbd5e1;font-size:0.92rem;">Track price drops, new Shopify apps, and stockouts weekly with <strong>5 Native n8n AI Agent Workflows (130 nodes, zero scraping APIs)</strong> + full ${index.brandsTracked}+ DTC CSV — one-time $29.</p>
        </div>
        <div style="display:flex;gap:10px;flex-wrap:wrap;">
          <a class="btn btn-primary" href="https://forbeyi.gumroad.com/l/bcrvfi/earlybird" target="_blank" rel="noopener">Get 5-Agent Vault + CSV ($29) →</a>
          <a class="btn btn-secondary" href="/vault">Preview 5 Agents</a>
          <a class="btn btn-secondary" href="/?domain=${encodeURIComponent(store.domain)}">Re-Run Live Audit</a>
        </div>
      </div>

      <div class="card">
        <h3 style="margin-top:0;">Compare Similar Shopify DTC Brands</h3>
        <div>${related.map((r) => `<a href="/store/${encodeURIComponent(r.domain)}" class="badge">${esc(r.domain)} ($${r.estMaxUsd}/mo)</a>`).join('')}</div>
      </div>
    `;

    res.status(200).send(layout({
      title,
      description,
      canonical: `${SITE_URL}/store/${encodeURIComponent(store.domain)}`,
      body,
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'WebPage',
        name: title,
        description,
        url: `${SITE_URL}/store/${encodeURIComponent(store.domain)}`,
      },
    }));
    return;
  }

  // 2. Performance Segment pSEO Page: /leaks/:slug
  if (type === 'leak' && LEAK_SEGMENTS[slug]) {
    const seg = LEAK_SEGMENTS[slug];
    const matched = rows.filter(seg.filter);
    const title = `${seg.title} (${matched.length} Audited Stores) | StorePulse`;
    const body = `
      <div style="font-size:0.85rem;color:#9ca3af;margin-bottom:8px;"><a href="/directory">Shopify Directory</a> / Performance Benchmarks</div>
      <h1 style="margin:0 0 8px;">${esc(seg.title)}</h1>
      <p style="color:#9ca3af;margin-top:0;">${esc(seg.desc)}</p>
      <div class="cta-box">
        <div>
          <h3 style="margin:0 0 6px;">Export All ${matched.length} Storefront Benchmarks + Automate Monitoring with 5 Native n8n AI Agents ($29)</h3>
          <p style="margin:0;color:#cbd5e1;font-size:0.92rem;">Get the full verified Shopify DTC benchmark CSV plus 5 plug-and-play native n8n workflows (zero paid scraping APIs) for a one-time $29 payment.</p>
        </div>
        <div style="display:flex;gap:10px;flex-wrap:wrap;">
          <a class="btn btn-primary" href="https://forbeyi.gumroad.com/l/bcrvfi/earlybird" target="_blank" rel="noopener">Get 5-Agent Vault + CSV ($29) →</a>
          <a class="btn btn-secondary" href="/vault">Preview 5 Agents</a>
          <a class="btn btn-secondary" href="/api/sample-csv?segment=${encodeURIComponent(slug)}">10-Row Free Sample CSV</a>
        </div>
      </div>
      <div class="card">${renderTable(matched)}</div>
    `;
    res.status(200).send(layout({ title, description: seg.desc, canonical: `${SITE_URL}/leaks/${slug}`, body }));
    return;
  }

  // 3. App Adoption pSEO Page: /apps/:slug
  if (type === 'app' && slug) {
    const matched = rows.filter((r) => (r.apps || []).some((a) => slugify(a) === slug));
    const displayName = matched[0]?.apps?.find((a) => slugify(a) === slug) || slug.replace(/-/g, ' ');
    const title = `Shopify Stores Using ${displayName} (${matched.length} Audited Brands) | StorePulse`;
    const desc = `Live technical directory of ${matched.length} Shopify DTC brands using ${displayName}, including estimated monthly app spend, average product price, and storefront health scores.`;
    const body = `
      <div style="font-size:0.85rem;color:#9ca3af;margin-bottom:8px;"><a href="/directory">Shopify Directory</a> / Apps / ${esc(displayName)}</div>
      <h1 style="margin:0 0 8px;">Shopify Stores Using ${esc(displayName)}</h1>
      <p style="color:#9ca3af;margin-top:0;">${esc(desc)}</p>
      <div class="cta-box">
        <div>
          <h3 style="margin:0 0 6px;">Benchmark ${esc(displayName)} Adoption Across DTC Brands</h3>
          <p style="margin:0;color:#cbd5e1;font-size:0.92rem;">Export the full technical benchmark CSV with app stacks, catalog economics & performance scores for $29.</p>
        </div>
        <a class="btn btn-primary" href="/pricing">Export Benchmark CSV ($29)</a>
      </div>
      <div class="card">${renderTable(matched)}</div>
    `;
    res.status(200).send(layout({ title, description: desc, canonical: `${SITE_URL}/apps/${slug}`, body }));
    return;
  }

  // 4. High-Intent Comparison Page: /vs/store-leads-alternative
  if (type === 'vs') {
    const title = 'StorePulse vs Store Leads ($250/mo) & BuiltWith ($295/mo) — Shopify Tech-Stack Analytics';
    const desc = 'Compare StorePulse ($29) vs Store Leads ($250/mo) and BuiltWith ($295/mo) for Shopify technology benchmarking, app spend estimation, and storefront speed auditing.';
    const body = `
      <h1>The Lightweight Store Leads & BuiltWith Alternative for Shopify Tech Analytics</h1>
      <p style="color:#9ca3af;">Why pay $250–$295/month just to benchmark Shopify technology stacks? StorePulse combines 3-second live app detection, software cost estimation, and white-label PDF performance audits starting at $29.</p>
      <div class="card" style="overflow-x:auto;">
        <table>
          <thead>
            <tr><th>Feature</th><th style="color:#34d399;">StorePulse Pro</th><th>Store Leads</th><th>BuiltWith</th></tr>
          </thead>
          <tbody>
            <tr><td><strong>Benchmark CSV Entry Price</strong></td><td style="color:#34d399;font-weight:800;">$29 one-time or $29/mo</td><td>$250/mo</td><td>$295/mo</td></tr>
            <tr><td><strong>3-Second Live Store Audit</strong></td><td>Included (Free)</td><td>No</td><td>Basic</td></tr>
            <tr><td><strong>Script Bloat & App Conflict Audit</strong></td><td>Yes (App Overlap, OOS %, TTFB)</td><td>No</td><td>No</td></tr>
            <tr><td><strong>White-Label PDF Audit Report</strong></td><td>Yes (1-Click)</td><td>No</td><td>No</td></tr>
            <tr><td><strong>Weekly Tech-Stack Change Radar</strong></td><td>Yes (App Added/Removed Alerts)</td><td>Enterprise</td><td>Yes</td></tr>
            <tr><td><strong>REST API (RapidAPI)</strong></td><td>Included ($0–$29/mo)</td><td>$250+/mo</td><td>$495+/mo</td></tr>
          </tbody>
        </table>
      </div>
      <div class="cta-box">
        <div>
          <h3 style="margin:0 0 6px;">Start Auditing Free or Export the Benchmark Dataset for $29</h3>
          <p style="margin:0;color:#cbd5e1;">No annual lock-in. 14-day refund guarantee.</p>
        </div>
        <div style="display:flex;gap:10px;">
          <a class="btn btn-primary" href="/pricing">View Pricing ($29)</a>
          <a class="btn btn-secondary" href="/">Try Free Auditor</a>
        </div>
      </div>
    `;
    res.status(200).send(layout({ title, description: desc, canonical: `${SITE_URL}/vs/store-leads-alternative`, body }));
    return;
  }

  // 5. Default: Full Shopify Directory Hub (/directory)
  const title = `Live Shopify DTC Tech Stack & Performance Benchmark Directory (${rows.length} Brands) | StorePulse`;
  const desc = `Browse ${rows.length}+ continuously audited Shopify stores with installed apps, monthly software spend estimates, and storefront health scores.`;
  const body = `
    <h1>Live Shopify DTC Tech Stack & Performance Directory</h1>
    <p style="color:#9ca3af;">Continuously audited by StorePulse automated analytics agents. Last sweep: ${esc((index.updatedAt || '').slice(0, 16).replace('T', ' '))} UTC.</p>

    <div class="card">
      <h2 style="margin-top:0;">📊 Storefront Performance & Architecture Segments</h2>
      <div class="grid">
        ${Object.entries(LEAK_SEGMENTS).map(([k, v]) => `
          <a href="/leaks/${k}" class="stat" style="display:block;">
            <div class="stat-label">Benchmark Segment</div>
            <div style="font-weight:700;color:#fff;margin:6px 0;">${esc(v.title)}</div>
            <div style="color:#34d399;font-size:0.85rem;">View benchmarked stores →</div>
          </a>
        `).join('')}
      </div>
    </div>

    <div class="card">
      <h2 style="margin-top:0;">📦 Browse Stores by Installed Shopify App</h2>
      <div>
        ${(index.topApps || []).map((a) => `<a href="/apps/${esc(a.slug || slugify(a.name))}" class="badge badge-green">${esc(a.name)} (${a.count} · ${a.adoptionPct}%)</a>`).join('')}
      </div>
    </div>

    <div class="card">
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;margin-bottom:14px;">
        <h2 style="margin:0;">🏆 All Benchmarked Shopify Brands (<span id="visibleCount">${rows.length}</span>)</h2>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <a class="btn btn-secondary" style="padding:8px 14px;font-size:0.84rem;" href="/api/sample-csv?segment=all">⬇ Free 10-Row Sample CSV</a>
          <a class="btn btn-primary" style="padding:8px 14px;font-size:0.84rem;" href="/pricing">⚡ Export Full ${rows.length}-Brand CSV ($29)</a>
        </div>
      </div>
      <div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:14px;">
        <input id="dirSearch" type="search" placeholder="Search ${rows.length}+ brands, apps (e.g. klaviyo, yotpo, gorgias), or themes..." style="flex:1;min-width:240px;background:#0c1220;border:1px solid #334155;color:#fff;padding:10px 14px;border-radius:8px;font-size:0.92rem;outline:none;" />
        <button type="button" class="badge badge-green" style="border:none;cursor:pointer;padding:8px 12px;" onclick="setQuickFilter('all')">All (${rows.length})</button>
        <button type="button" class="badge" style="border:none;cursor:pointer;padding:8px 12px;" onclick="setQuickFilter('highspend')">$300+/mo Spend</button>
        <button type="button" class="badge" style="border:none;cursor:pointer;padding:8px 12px;" onclick="setQuickFilter('gradea')">Grade A</button>
        <button type="button" class="badge" style="border:none;cursor:pointer;padding:8px 12px;" onclick="setQuickFilter('klaviyo')">Uses Klaviyo</button>
        <button type="button" class="badge" style="border:none;cursor:pointer;padding:8px 12px;" onclick="setQuickFilter('highoos')">15%+ Out-of-Stock</button>
      </div>
      ${renderTable(rows)}
    </div>
    <script>
      let activeMode = 'all';
      const searchEl = document.getElementById('dirSearch');
      const countEl = document.getElementById('visibleCount');
      const allRows = [...document.querySelectorAll('.dir-row')];
      function applyDirFilter() {
        const q = (searchEl.value || '').trim().toLowerCase();
        let shown = 0;
        for (const tr of allRows) {
          const hay = tr.dataset.search || '';
          const spend = Number(tr.dataset.spend || 0);
          const oos = Number(tr.dataset.oos || 0);
          const grade = tr.dataset.grade || '';
          let ok = !q || hay.includes(q);
          if (ok && activeMode === 'highspend') ok = spend >= 300;
          if (ok && activeMode === 'gradea') ok = grade === 'A';
          if (ok && activeMode === 'klaviyo') ok = hay.includes('klaviyo');
          if (ok && activeMode === 'highoos') ok = oos >= 15;
          tr.style.display = ok ? '' : 'none';
          if (ok) shown++;
        }
        if (countEl) countEl.textContent = shown;
      }
      function setQuickFilter(mode) {
        activeMode = mode;
        applyDirFilter();
      }
      if (searchEl) searchEl.addEventListener('input', applyDirFilter);
    </script>
  `;

  res.status(200).send(layout({ title, description: desc, canonical: `${SITE_URL}/directory`, body }));
}
