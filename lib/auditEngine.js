import * as cheerio from 'cheerio';

// 25+ Shopify apps & pixels with realistic market monthly pricing (USD) and conflict category
const APP_CATALOG = [
  { name: 'Klaviyo', category: 'email_sms', minUsd: 45, maxUsd: 250, rx: /klaviyo\.com|static\.klaviyo/i },
  { name: 'Omnisend', category: 'email_sms', minUsd: 16, maxUsd: 150, rx: /omnisend\.com|omnisnippet/i },
  { name: 'Mailchimp', category: 'email_sms', minUsd: 20, maxUsd: 100, rx: /chimpstatic\.com|mailchimp\.com/i },
  { name: 'Privy', category: 'popup_email', minUsd: 30, maxUsd: 90, rx: /privy\.com/i },
  { name: 'Attentive SMS', category: 'sms', minUsd: 150, maxUsd: 500, rx: /attn\.tv|attentivemobile/i },
  { name: 'Postscript SMS', category: 'sms', minUsd: 100, maxUsd: 350, rx: /postscript\.io/i },
  { name: 'Judge.me Reviews', category: 'reviews', minUsd: 15, maxUsd: 15, rx: /judge\.me|jdgm/i },
  { name: 'Loox Reviews', category: 'reviews', minUsd: 10, maxUsd: 120, rx: /loox\.io/i },
  { name: 'Yotpo', category: 'reviews', minUsd: 79, maxUsd: 299, rx: /yotpo\.com|staticw2\.yotpo/i },
  { name: 'Okendo Reviews', category: 'reviews', minUsd: 19, maxUsd: 299, rx: /okendo\.io/i },
  { name: 'Stamped.io', category: 'reviews', minUsd: 23, maxUsd: 149, rx: /stamped\.io/i },
  { name: 'ReCharge Subscriptions', category: 'subscriptions', minUsd: 99, maxUsd: 499, rx: /rechargepayments\.com|rechargeapps/i },
  { name: 'Skio Subscriptions', category: 'subscriptions', minUsd: 299, maxUsd: 599, rx: /skio\.com/i },
  { name: 'Gorgias Helpdesk', category: 'support', minUsd: 60, maxUsd: 360, rx: /gorgias\.chat|gorgias\.io/i },
  { name: 'Zendesk', category: 'support', minUsd: 55, maxUsd: 250, rx: /static\.zdassets\.com|zendesk\.com/i },
  { name: 'Tidio Chat', category: 'support', minUsd: 29, maxUsd: 120, rx: /code\.tidio\.co/i },
  { name: 'Intercom', category: 'support', minUsd: 74, maxUsd: 300, rx: /widget\.intercom\.io/i },
  { name: 'Smile.io Loyalty', category: 'loyalty', minUsd: 49, maxUsd: 199, rx: /smile\.io/i },
  { name: 'LoyaltyLion', category: 'loyalty', minUsd: 159, maxUsd: 399, rx: /loyaltylion\.net/i },
  { name: 'Triple Whale', category: 'attribution', minUsd: 129, maxUsd: 300, rx: /triplewhale\.com/i },
  { name: 'PageFly', category: 'pagebuilder', minUsd: 24, maxUsd: 99, rx: /pagefly\.io/i },
  { name: 'Shogun', category: 'pagebuilder', minUsd: 39, maxUsd: 249, rx: /getshogun\.com/i },
  { name: 'GemPages', category: 'pagebuilder', minUsd: 29, maxUsd: 199, rx: /gempages\.net/i },
  { name: 'Hotjar', category: 'heatmap', minUsd: 39, maxUsd: 99, rx: /static\.hotjar\.com/i },
  { name: 'Microsoft Clarity', category: 'heatmap', minUsd: 0, maxUsd: 0, rx: /clarity\.ms/i },
  { name: 'Lucky Orange', category: 'heatmap', minUsd: 32, maxUsd: 149, rx: /luckyorange\.com/i },
  { name: 'Meta Pixel', category: 'ads_pixel', minUsd: 0, maxUsd: 0, rx: /connect\.facebook\.net.*fbevents|fbq\(/i },
  { name: 'TikTok Pixel', category: 'ads_pixel', minUsd: 0, maxUsd: 0, rx: /analytics\.tiktok\.com|ttq\.load/i },
  { name: 'Google Analytics / GTM', category: 'analytics', minUsd: 0, maxUsd: 0, rx: /googletagmanager\.com|gtag\(/i },
  { name: 'Pinterest Tag', category: 'ads_pixel', minUsd: 0, maxUsd: 0, rx: /s\.pinimg\.com\/ct\/core\.js|pintrk/i },
  { name: 'Elevar Tracking', category: 'attribution', minUsd: 150, maxUsd: 550, rx: /getelevar\.com|elevar-data-layer/i },
  { name: 'Northbeam Attribution', category: 'attribution', minUsd: 500, maxUsd: 1000, rx: /northbeam\.io/i },
  { name: 'Rebuy Personalization', category: 'upsell', minUsd: 99, maxUsd: 499, rx: /rebuyengine\.com/i },
  { name: 'Nosto Personalization', category: 'upsell', minUsd: 299, maxUsd: 999, rx: /connect\.nosto\.com|nostojs/i },
  { name: 'Loop Returns', category: 'returns', minUsd: 155, maxUsd: 500, rx: /loopreturns\.com/i },
  { name: 'ReturnGO', category: 'returns', minUsd: 120, maxUsd: 297, rx: /returngo\.ai/i },
  { name: 'Klarna BNPL', category: 'bnpl', minUsd: 0, maxUsd: 0, rx: /klarna\.com|klarnaservices/i },
  { name: 'Afterpay BNPL', category: 'bnpl', minUsd: 0, maxUsd: 0, rx: /afterpay\.com|squarecdn\.com.*afterpay/i },
  { name: 'Affirm BNPL', category: 'bnpl', minUsd: 0, maxUsd: 0, rx: /affirm\.com\/js/i },
  { name: 'Shop Pay / Shop App', category: 'checkout', minUsd: 0, maxUsd: 0, rx: /shop\.app\/checkouts|shopify-payment-button|shop_pay/i },
  { name: 'Shopify Inbox Chat', category: 'support', minUsd: 0, maxUsd: 0, rx: /shopify-chat|shopifyChatV1/i },
  { name: 'Tapcart Mobile App', category: 'mobile_app', minUsd: 250, maxUsd: 1000, rx: /tapcart\.com/i },
  { name: 'Algolia Search', category: 'search', minUsd: 50, maxUsd: 400, rx: /algoliasearch|algolia\.net/i },
  { name: 'Searchspring', category: 'search', minUsd: 599, maxUsd: 999, rx: /searchspring\.net/i },
  { name: 'PushOwl Web Push', category: 'push', minUsd: 19, maxUsd: 99, rx: /pushowl\.com/i },
  { name: 'Trustpilot Reviews', category: 'reviews', minUsd: 250, maxUsd: 599, rx: /widget\.trustpilot\.com/i },
];

function normalizeStoreUrl(raw) {
  let u = String(raw || '').trim();
  if (!u) return null;
  if (!/^https?:\/\//i.test(u)) u = 'https://' + u;
  try {
    const parsed = new URL(u);
    return `${parsed.protocol}//${parsed.host}`;
  } catch {
    return null;
  }
}

export async function runShopifyAudit(rawUrl) {
  const baseUrl = normalizeStoreUrl(rawUrl);
  if (!baseUrl) throw new Error('Please enter a valid Shopify store domain (e.g. allbirds.com).');

  const started = Date.now();
  let homeHtml = '';
  let isShopify = false;
  let ttfbMs = 0;

  const t0 = Date.now();
  try {
    const homeRes = await fetch(baseUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Safari/537.36',
        Accept: 'text/html,application/xhtml+xml',
      },
      signal: AbortSignal.timeout(12000),
    });
    ttfbMs = Date.now() - t0;
    if (homeRes.ok) {
      if (homeRes.headers.get('x-shopify-stage') || homeRes.headers.get('x-shopid')) isShopify = true;
      homeHtml = await homeRes.text();
      if (/cdn\.shopify\.com|Shopify\.theme/i.test(homeHtml)) isShopify = true;
    }
  } catch {
    ttfbMs = Date.now() - t0;
  }

  // Fetch catalog economics via /products.json
  let products = [];
  try {
    const pRes = await fetch(`${baseUrl}/products.json?limit=250`, {
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible; StorePulseAudit/1.0)', Accept: 'application/json' },
      signal: AbortSignal.timeout(12000),
    });
    if (pRes.ok) {
      const pJson = await pRes.json();
      if (Array.isArray(pJson?.products)) {
        products = pJson.products;
        isShopify = true;
      }
    }
  } catch {}

  const $ = cheerio.load(homeHtml);
  const storeTitle = $('title').first().text().trim() || baseUrl;
  const metaDescription = $('meta[name="description"]').attr('content')?.trim() || '';
  const scriptCount = $('script').length;
  const externalScripts = $('script[src]').length;

  // Detect Shopify Theme Name & Active Currency (high-value merchant intelligence)
  const themeMatch = homeHtml.match(/Shopify\.theme\s*=\s*\{[^}]*?"name"\s*:\s*"([^"]+)"/i);
  const themeName = themeMatch ? themeMatch[1].trim() : null;
  const currencyMatch = homeHtml.match(/Shopify\.currency\s*=\s*\{[^}]*?"active"\s*:\s*"([A-Z]{3})"/i);
  const activeCurrency = currencyMatch ? currencyMatch[1] : 'USD';

  // Detect installed apps & estimate monthly app spend
  const detectedApps = [];
  for (const app of APP_CATALOG) {
    if (app.rx.test(homeHtml)) {
      detectedApps.push({
        name: app.name,
        category: app.category,
        minUsd: app.minUsd,
        maxUsd: app.maxUsd,
      });
    }
  }

  const estMinMonthlyUsd = detectedApps.reduce((s, a) => s + a.minUsd, 0);
  const estMaxMonthlyUsd = detectedApps.reduce((s, a) => s + a.maxUsd, 0);

  // Detect overlapping/conflicting apps (direct waste + speed drag)
  const byCategory = {};
  for (const a of detectedApps) {
    byCategory[a.category] = byCategory[a.category] || [];
    byCategory[a.category].push(a);
  }

  const conflicts = [];
  let estSavingsMonthlyUsd = 0;

  const conflictChecks = [
    ['reviews', 'Overlapping Review Apps', 'Running multiple review widgets slows product pages and duplicates monthly fees.'],
    ['email_sms', 'Multiple Email Marketing Platforms', 'Consolidating email/SMS into one platform cuts duplicate subscriber billing.'],
    ['sms', 'Overlapping SMS Marketing Tools', 'Two SMS platforms compete for popups and double SMS overhead.'],
    ['support', 'Multiple Live Chat / Helpdesk Widgets', 'Extra chat scripts add heavy JS bundles and confuse shoppers.'],
    ['heatmap', 'Redundant Heatmap / Session Recorders', 'Multiple session recorders degrade Core Web Vitals (INP/LCP). Keep Microsoft Clarity (free) or one paid tool.'],
    ['pagebuilder', 'Multiple Page Builders Loaded', 'Extra page builder CSS/JS bloats storefront rendering time.'],
  ];

  for (const [cat, title, reason] of conflictChecks) {
    const list = byCategory[cat] || [];
    if (list.length >= 2) {
      const wastedMin = list.slice(1).reduce((s, a) => s + a.minUsd, 0);
      estSavingsMonthlyUsd += wastedMin;
      conflicts.push({
        severity: 'high',
        title,
        apps: list.map((a) => a.name),
        estMonthlyWasteUsd: wastedMin,
        recommendation: reason,
      });
    }
  }

  // Catalog economics & stockout/discount leak analysis
  const prices = [];
  let discountedCount = 0;
  let outOfStockCount = 0;
  const vendorSet = new Set();
  const typeSet = new Set();
  const topProducts = [];

  for (const p of products) {
    const vars = Array.isArray(p.variants) ? p.variants : [];
    const v0 = vars[0] || {};
    const pr = Number(v0.price);
    const cmp = Number(v0.compare_at_price);
    const inStock = vars.length === 0 ? true : vars.some((v) => v.available === true);
    if (p.vendor) vendorSet.add(String(p.vendor).trim());
    if (p.product_type) typeSet.add(String(p.product_type).trim());
    if (Number.isFinite(pr) && pr > 0) prices.push(pr);
    if (Number.isFinite(cmp) && cmp > pr) discountedCount++;
    if (!inStock) outOfStockCount++;

    if (topProducts.length < 8 && p.title) {
      topProducts.push({
        title: String(p.title).slice(0, 90),
        handle: p.handle || '',
        url: p.handle ? `${baseUrl}/products/${p.handle}` : baseUrl,
        vendor: p.vendor || '',
        productType: p.product_type || '',
        price: Number.isFinite(pr) ? pr : null,
        compareAtPrice: Number.isFinite(cmp) && cmp > pr ? cmp : null,
        inStock,
        image: p.images?.[0]?.src || '',
      });
    }
  }

  const avgPrice = prices.length ? Number((prices.reduce((a, b) => a + b, 0) / prices.length).toFixed(2)) : null;
  const minPrice = prices.length ? Math.min(...prices) : null;
  const maxPrice = prices.length ? Math.max(...prices) : null;
  const outOfStockPct = products.length ? Math.round((outOfStockCount / products.length) * 100) : 0;
  const discountedPct = products.length ? Math.round((discountedCount / products.length) * 100) : 0;

  // Revenue & conversion leaks
  const leaks = [];
  const appNames = new Set(detectedApps.map((a) => a.name));
  if (!byCategory.email_sms && !byCategory.sms) {
    leaks.push({
      severity: 'high',
      title: 'No Lifecycle Email / SMS Retention Platform Detected',
      impact: 'Stores without Klaviyo/Omnisend typically leave 20–30% of repeat revenue on the table (abandoned cart & welcome flows).',
    });
  }
  if (!appNames.has('Meta Pixel')) {
    leaks.push({
      severity: 'medium',
      title: 'Meta Pixel Not Detected',
      impact: 'Retargeting visitors on Instagram & Facebook requires an active Meta Pixel.',
    });
  }
  if (!appNames.has('TikTok Pixel')) {
    leaks.push({
      severity: 'low',
      title: 'TikTok Pixel Not Detected',
      impact: 'Missing TikTok attribution prevents scaling short-form video ads efficiently.',
    });
  }
  if (!byCategory.reviews) {
    leaks.push({
      severity: 'medium',
      title: 'No Dedicated Social Proof / Review App Detected',
      impact: 'Verified photo reviews (Judge.me, Loox, Okendo) lift product page conversion by 10–18%.',
    });
  }
  if (outOfStockPct >= 15) {
    leaks.push({
      severity: 'high',
      title: `High Out-of-Stock Rate (${outOfStockPct}% of sampled catalog)`,
      impact: 'Sold-out SKUs burn paid ad spend unless back-in-stock alerts or smart merchandising hide them.',
    });
  }
  if (externalScripts >= 35) {
    leaks.push({
      severity: 'medium',
      title: `Heavy Script Bloat (${externalScripts} external JS files on homepage)`,
      impact: 'Excess third-party scripts slow mobile load times; every 1s delay cuts conversion ~7%.',
    });
  }
  if (!metaDescription || metaDescription.length < 50) {
    leaks.push({
      severity: 'low',
      title: 'Weak or Missing Homepage Meta Description',
      impact: 'Lower click-through rate in Google organic search results.',
    });
  }

  // Contacts & Socials
  const rawEmails = (homeHtml.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g) || []).map((e) => e.toLowerCase());
  const emails = [...new Set(rawEmails)]
    .filter((e) => !/\.(png|jpg|jpeg|gif|svg|webp|css|js)$/i.test(e) && !e.includes('example.com') && !e.includes('sentry') && !e.includes('shopify'))
    .slice(0, 6);

  const socials = {
    instagram: homeHtml.match(/https?:\/\/(?:www\.)?instagram\.com\/[a-zA-Z0-9_.-]+/i)?.[0] || '',
    tiktok: homeHtml.match(/https?:\/\/(?:www\.)?tiktok\.com\/@[a-zA-Z0-9_.-]+/i)?.[0] || '',
    facebook: homeHtml.match(/https?:\/\/(?:www\.)?facebook\.com\/[a-zA-Z0-9_.-]+/i)?.[0] || '',
    twitter: homeHtml.match(/https?:\/\/(?:www\.)?(?:twitter|x)\.com\/[a-zA-Z0-9_.-]+/i)?.[0] || '',
    youtube: homeHtml.match(/https?:\/\/(?:www\.)?youtube\.com\/(?:@|channel\/|c\/)[a-zA-Z0-9_.-]+/i)?.[0] || '',
  };

  // Compute StorePulse Score (0-100)
  let score = 92;
  score -= conflicts.length * 12;
  score -= leaks.filter((l) => l.severity === 'high').length * 10;
  score -= leaks.filter((l) => l.severity === 'medium').length * 6;
  score -= leaks.filter((l) => l.severity === 'low').length * 3;
  if (ttfbMs > 1800) score -= 6;
  score = Math.max(25, Math.min(98, score));

  return {
    ok: true,
    domain: baseUrl,
    isShopify,
    storeTitle,
    themeName,
    activeCurrency,
    metaDescription,
    score,
    grade: score >= 85 ? 'A' : score >= 70 ? 'B' : score >= 55 ? 'C' : 'D',
    performance: {
      ttfbMs,
      scriptCount,
      externalScripts,
      auditDurationMs: Date.now() - started,
    },
    appStack: {
      count: detectedApps.length,
      estMinMonthlyUsd,
      estMaxMonthlyUsd,
      estSavingsMonthlyUsd,
      apps: detectedApps,
    },
    conflicts,
    leaks,
    catalog: {
      sampledProducts: products.length,
      avgPrice,
      minPrice,
      maxPrice,
      discountedPct,
      outOfStockPct,
      topVendors: [...vendorSet].filter(Boolean).slice(0, 6),
      productTypes: [...typeSet].filter(Boolean).slice(0, 8),
      topProducts,
    },
    contacts: {
      emails,
      socials,
    },
    auditedAt: new Date().toISOString(),
  };
}
