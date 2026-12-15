import { runShopifyAudit } from '../lib/auditEngine.js';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();

  const url = req.query?.url || req.body?.url || '';
  if (!url) {
    return res.status(400).json({ ok: false, error: 'Missing required parameter: url' });
  }

  try {
    const report = await runShopifyAudit(url);
    return res.status(200).json(report);
  } catch (err) {
    return res.status(400).json({ ok: false, error: err?.message || 'Audit failed' });
  }
}
