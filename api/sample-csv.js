import fs from 'node:fs';
import path from 'node:path';

function csvEsc(v) {
  return `"${String(v ?? '').replace(/"/g, '""')}"`;
}

export default function handler(req, res) {
  let index = { leaderboard: [] };
  try {
    const p = path.join(process.cwd(), 'public', 'benchmark-index.json');
    index = JSON.parse(fs.readFileSync(p, 'utf8'));
  } catch {}

  let rows = index.leaderboard || [];
  const segment = String(req.query.segment || 'all').toLowerCase();

  if (segment === 'missing-email-marketing') {
    rows = rows.filter((r) => (r.leaks || []).some((l) => /Email \/ SMS/i.test(l.title)));
  } else if (segment === 'missing-reviews') {
    rows = rows.filter((r) => (r.leaks || []).some((l) => /Review App/i.test(l.title)));
  } else if (segment === 'high-out-of-stock') {
    rows = rows.filter((r) => (r.oosPct || 0) >= 15);
  } else if (segment === 'overlapping-apps') {
    rows = rows.filter((r) => (r.conflictsCount || 0) > 0);
  } else if (segment === 'heavy-script-bloat') {
    rows = rows.filter((r) => (r.externalScripts || 0) >= 35);
  } else if (segment === 'high-app-spend') {
    rows = rows.filter((r) => (r.estMaxUsd || 0) >= 300);
  }

  // Free sample capped at 10 rows; unlocked Pro checkout delivers the entire live index
  const isPro = String(req.query.unlocked || '') === 'pro';
  const sample = isPro ? rows : rows.slice(0, 10);
  const header = [
    'domain',
    'title',
    'storepulse_score',
    'grade',
    'est_min_app_spend_usd',
    'est_max_app_spend_usd',
    'apps_count',
    'detected_apps',
    'bottlenecks_count',
    'performance_bottlenecks',
    'avg_price_usd',
    'out_of_stock_pct',
    'external_scripts',
    'instagram',
    'benchmark_url',
  ].join(',');

  const lines = sample.map((r) =>
    [
      r.domain,
      r.title,
      r.score,
      r.grade,
      r.estMinUsd,
      r.estMaxUsd,
      r.appsCount,
      (r.apps || []).join(' | '),
      r.leaksCount,
      (r.leaks || []).map((l) => l.title).join(' | '),
      r.avgPrice ?? '',
      r.oosPct,
      r.externalScripts ?? '',
      r.socials?.instagram || '',
      `https://storepulse-audit.vercel.app/store/${r.domain}`,
    ]
      .map(csvEsc)
      .join(',')
  );

  const csv = [header, ...lines].join('\n');
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', `attachment; filename="storepulse-${isPro ? 'full-pro' : 'sample'}-${segment}.csv"`);
  res.setHeader('Cache-Control', 'public, s-maxage=1800');
  res.status(200).send(csv);
}
