import fs from 'node:fs';
import path from 'node:path';
import { runShopifyAudit } from '../lib/auditEngine.js';

const SERVER_INFO = {
  name: 'storepulse-shopify-intelligence-mcp',
  version: '1.1.0',
  description:
    'Live zero-browser Shopify Storefront Auditor & 345+ DTC Brand Benchmark MCP Server. Detects 48+ Shopify apps, active OS 2.0 theme, monthly software spend, catalog pricing, and out-of-stock rates in ~3 seconds.',
  homepage: 'https://storepulse-audit.vercel.app',
  vaultUrl: 'https://storepulse-audit.vercel.app/vault',
};

const TOOLS = [
  {
    name: 'audit_shopify_store',
    description:
      'Audit any live Shopify storefront in ~3 seconds (zero headless browser). Detects active Shopify theme, currency, 48+ installed apps & web pixels, estimated monthly software spend (USD), overlapping app conflicts, catalog pricing, and out-of-stock %.',
    inputSchema: {
      type: 'object',
      properties: {
        url: {
          type: 'string',
          description: 'Shopify store domain or URL (e.g. "allbirds.com" or "gymshark.com")',
        },
      },
      required: ['url'],
    },
  },
  {
    name: 'compare_shopify_competitors',
    description:
      'Run a live parallel 1v1 competitive benchmark between two Shopify storefronts (scores, installed apps, monthly SaaS spend, theme, avg SKU price, and out-of-stock rate).',
    inputSchema: {
      type: 'object',
      properties: {
        primary_url: { type: 'string', description: 'Primary Shopify domain (e.g. "allbirds.com")' },
        competitor_url: { type: 'string', description: 'Competitor Shopify domain (e.g. "gymshark.com")' },
      },
      required: ['primary_url', 'competitor_url'],
    },
  },
  {
    name: 'search_shopify_benchmarks',
    description:
      'Search our continuously updated benchmark directory of 345+ verified Shopify DTC brands by brand domain, installed app (e.g. "Klaviyo", "Yotpo", "Gorgias"), or Shopify theme.',
    inputSchema: {
      type: 'object',
      properties: {
        query: {
          type: 'string',
          description: 'Optional search keyword: brand name, app name ("Klaviyo"), or theme ("Dawn"). Leave empty for top brands.',
        },
        limit: {
          type: 'number',
          description: 'Maximum results to return (1-25, default 10).',
        },
      },
    },
  },
];

function loadIndex() {
  try {
    const p = path.join(process.cwd(), 'public', 'benchmark-index.json');
    return JSON.parse(fs.readFileSync(p, 'utf8'));
  } catch {
    return { brandsTracked: 0, leaderboard: [] };
  }
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Accept, Mcp-Session-Id');
  if (req.method === 'OPTIONS') return res.status(200).end();

  // Human / Directory Discovery GET endpoint
  if (req.method === 'GET') {
    return res.status(200).json({
      ok: true,
      protocol: 'mcp-streamable-http',
      protocolVersion: '2024-11-05',
      serverInfo: SERVER_INFO,
      endpoint: 'https://storepulse-audit.vercel.app/api/mcp',
      authentication: 'none (free public MCP server)',
      tools: TOOLS,
      claudeDesktopConfig: {
        mcpServers: {
          storepulse: {
            url: 'https://storepulse-audit.vercel.app/api/mcp',
          },
        },
      },
      companionAutomationVault: 'https://storepulse-audit.vercel.app/vault',
    });
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const msg = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {};
  const { jsonrpc = '2.0', id = null, method, params = {} } = msg;

  try {
    if (method === 'initialize') {
      return res.status(200).json({
        jsonrpc,
        id,
        result: {
          protocolVersion: params?.protocolVersion || '2024-11-05',
          capabilities: { tools: {} },
          serverInfo: { name: SERVER_INFO.name, version: SERVER_INFO.version },
          instructions:
            'Use audit_shopify_store, compare_shopify_competitors, or search_shopify_benchmarks to inspect live Shopify tech stacks, themes, and catalog economics.',
        },
      });
    }

    if (method === 'notifications/initialized') {
      return res.status(202).end();
    }

    if (method === 'ping') {
      return res.status(200).json({ jsonrpc, id, result: {} });
    }

    if (method === 'tools/list') {
      return res.status(200).json({ jsonrpc, id, result: { tools: TOOLS } });
    }

    if (method === 'tools/call') {
      const toolName = params?.name;
      const args = params?.arguments || {};

      if (toolName === 'audit_shopify_store') {
        const report = await runShopifyAudit(String(args.url || ''));
        return res.status(200).json({
          jsonrpc,
          id,
          result: {
            content: [
              {
                type: 'text',
                text: JSON.stringify(
                  {
                    ...report,
                    liveReportUrl: `https://storepulse-audit.vercel.app/?domain=${encodeURIComponent(report.domain || args.url)}`,
                    automateInN8nUrl: 'https://storepulse-audit.vercel.app/vault',
                  },
                  null,
                  2
                ),
              },
            ],
          },
        });
      }

      if (toolName === 'compare_shopify_competitors') {
        const [a, b] = await Promise.all([
          runShopifyAudit(String(args.primary_url || '')),
          runShopifyAudit(String(args.competitor_url || '')),
        ]);
        return res.status(200).json({
          jsonrpc,
          id,
          result: {
            content: [
              {
                type: 'text',
                text: JSON.stringify(
                  {
                    primary: {
                      domain: a.domain,
                      score: a.score,
                      grade: a.grade,
                      theme: a.themeName,
                      estMonthlyAppSpendUsd: `${a.appStack?.estMinMonthlyUsd}-${a.appStack?.estMaxMonthlyUsd}`,
                      apps: (a.appStack?.apps || []).map((x) => x.name),
                      avgPrice: a.catalog?.avgPrice,
                      outOfStockPct: a.catalog?.outOfStockPct,
                    },
                    competitor: {
                      domain: b.domain,
                      score: b.score,
                      grade: b.grade,
                      theme: b.themeName,
                      estMonthlyAppSpendUsd: `${b.appStack?.estMinMonthlyUsd}-${b.appStack?.estMaxMonthlyUsd}`,
                      apps: (b.appStack?.apps || []).map((x) => x.name),
                      avgPrice: b.catalog?.avgPrice,
                      outOfStockPct: b.catalog?.outOfStockPct,
                    },
                    automateWeeklyDiffInN8n: 'https://storepulse-audit.vercel.app/vault',
                  },
                  null,
                  2
                ),
              },
            ],
          },
        });
      }

      if (toolName === 'search_shopify_benchmarks') {
        const idx = loadIndex();
        const q = String(args.query || '').trim().toLowerCase();
        const lim = Math.min(25, Math.max(1, Number(args.limit || 10)));
        const rows = (idx.leaderboard || []).filter((r) => {
          if (!q) return true;
          const hay = `${r.domain} ${r.title || ''} ${r.themeName || ''} ${(r.apps || []).join(' ')}`.toLowerCase();
          return hay.includes(q);
        });
        return res.status(200).json({
          jsonrpc,
          id,
          result: {
            content: [
              {
                type: 'text',
                text: JSON.stringify(
                  {
                    totalIndexedBrands: idx.brandsTracked || (idx.leaderboard || []).length,
                    matchedCount: rows.length,
                    results: rows.slice(0, lim),
                    fullCsvAndN8nVault: 'https://forbeyi.gumroad.com/l/bcrvfi',
                  },
                  null,
                  2
                ),
              },
            ],
          },
        });
      }

      return res.status(200).json({
        jsonrpc,
        id,
        error: { code: -32601, message: `Unknown tool: ${toolName}` },
      });
    }

    return res.status(200).json({
      jsonrpc,
      id,
      error: { code: -32601, message: `Method not found: ${method}` },
    });
  } catch (err) {
    return res.status(200).json({
      jsonrpc,
      id,
      error: { code: -32000, message: err?.message || 'MCP execution error' },
    });
  }
}
