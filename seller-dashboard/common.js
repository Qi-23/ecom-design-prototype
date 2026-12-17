/* =====================================================================
 * Seller dashboard prototype — shared dummy data + chart helpers
 * All numbers / names are dummy. Field names follow THE9-178 APIs
 * (after the agreed backend fixes).
 * ===================================================================== */

/* ---------- formatting ---------- */
const fmtRM = (v) => 'RM ' + Number(v).toLocaleString('en-MY', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const fmtRMShort = (v) => v >= 1000 ? 'RM ' + (v / 1000).toFixed(1) + 'k' : 'RM ' + Math.round(v);
const fmtInt = (v) => Number(v).toLocaleString('en-MY');
const fmtPct = (v, d = 1) => (v * 100).toFixed(d) + '%';

/* ---------- deterministic pseudo-random ---------- */
function rng(seed) { let s = seed; return () => { s = (s * 9301 + 49297) % 233280; return s / 233280; }; }

/* ---------- ranges ---------- */
const RANGES = {
  today:    { key: 'today',    label: 'Today',        cmp: 'vs yesterday' },
  lately7:  { key: 'lately7',  label: 'Last 7 days',  cmp: 'vs previous 7 days' },
  lately30: { key: 'lately30', label: 'Last 30 days', cmp: 'vs previous 30 days' },
};

/* ---------- trend generator (/trend) ---------- */
function buildTrend(rangeKey) {
  const r = rng(rangeKey === 'today' ? 11 : rangeKey === 'lately7' ? 22 : 33);
  const pts = [];
  if (rangeKey === 'today') {
    // 2-hour buckets up to "now" (14:30) — future buckets omitted
    const shape = [0.2, 0.1, 0.3, 1.0, 1.6, 1.4, 1.1, 0.4];
    shape.forEach((k, i) => {
      const h = i * 2;
      const orders = Math.max(0, Math.round(k * 3 + r() * 1.5));
      const visitors = Math.round(k * 50 + r() * 15) + 5;
      const sales = orders * (45 + r() * 20);
      pts.push({ date: `${String(h).padStart(2, '0')}:00-${String(h + 2).padStart(2, '0')}:00`, sales, orders, visitors });
    });
  } else {
    const n = rangeKey === 'lately7' ? 7 : 30;
    const end = new Date(2026, 11, 3);
    for (let i = n - 1; i >= 0; i--) {
      const d = new Date(end); d.setDate(end.getDate() - i);
      const wk = [0.8, 0.9, 1.0, 1.0, 1.1, 1.4, 1.3][d.getDay()];
      const visitors = Math.round((320 + r() * 140) * wk);
      const orders = Math.round(visitors * (0.045 + r() * 0.025));
      const sales = orders * (48 + r() * 18);
      pts.push({ date: `${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`, sales, orders, visitors });
    }
  }
  pts.forEach((p) => {
    p.conversion = p.visitors ? p.orders / p.visitors : 0;
    const cost = p.sales * (0.55 + r() * 0.12);
    p.roi = cost ? (p.sales - cost) / cost : 0; // fixed formula: (revenue - cost) / cost
  });
  return pts;
}

/* ---------- dummy dataset ---------- */
const DATA = {
  shop: { name: 'Teratai Batik House', owner: 'Aiman', logo: 'TB' },
  now: '3 Dec 2026, 14:30',

  // /index  (sales = GMV, completedSalesAmount = Completed Sales; shipping excluded)
  kpi: {
    today:    { gmv: 1284.5,  gmvPrev: 1102.3,  completed: 860.0,   completedPrev: 910.2,   orders: 23,  ordersPrev: 19,  visitors: 412,   visitorsPrev: 388 },
    lately7:  { gmv: 9420.8,  gmvPrev: 8711.4,  completed: 7105.6,  completedPrev: 6630.0,  orders: 168, ordersPrev: 155, visitors: 2890,  visitorsPrev: 3012 },
    lately30: { gmv: 38215.0, gmvPrev: 35902.7, completed: 31480.4, completedPrev: 30115.9, orders: 702, ordersPrev: 664, visitors: 12480, visitorsPrev: 11870 },
  },
  followers: 1268,

  // /operating/data
  todo: { notShipping: 7, awaitVerification: 2, refunding: 3, onSale: 48, awaitAudit: 1 },

  // /balance/settlement/summary
  balance: { balance: 5320.4, pendingSettlement: 1200.0, settledThisMonth: 8450.0 },

  // /setup/checklist
  checklist: [
    { key: 'shopProfileComplete', label: 'Shop name & logo', done: true },
    { key: 'shippingTemplateComplete', label: 'Shipping template', done: true },
    { key: 'defaultShippingAddressComplete', label: 'Default ship-from address', done: false },
    { key: 'firstProductComplete', label: 'First product on sale', done: true },
  ],

  // /order/status
  status: {
    today:    { completed: 6,   shipping: 9,   pending: 7,  cancelled: 1,  refundOrderNum: 1,  refundRate: 0.043, refundAmount: 59.0 },
    lately7:  { completed: 98,  shipping: 41,  pending: 7,  cancelled: 8,  refundOrderNum: 6,  refundRate: 0.036, refundAmount: 342.5 },
    lately30: { completed: 571, shipping: 52,  pending: 7,  cancelled: 31, refundOrderNum: 25, refundRate: 0.036, refundAmount: 1488.9 },
  },

  // /order/pending/shipment  (amount = product total, excl. shipping, before discounts)
  shipQueue: [
    { orderNo: 'OD20261201093122', createTime: '01 Dec 09:31', amount: 159.0, buyerName: 'Nurul H.', overdue: true },
    { orderNo: 'OD20261202111805', createTime: '02 Dec 11:18', amount: 89.9,  buyerName: 'Jason L.' },
    { orderNo: 'OD20261202201544', createTime: '02 Dec 20:15', amount: 238.0, buyerName: 'Siti A.' },
    { orderNo: 'OD20261203081010', createTime: '03 Dec 08:10', amount: 65.0,  buyerName: 'Kumar R.' },
    { orderNo: 'OD20261203102233', createTime: '03 Dec 10:22', amount: 129.0, buyerName: 'Mei Ling' },
    { orderNo: 'OD20261203124507', createTime: '03 Dec 12:45', amount: 45.5,  buyerName: 'Hafiz Z.' },
    { orderNo: 'OD20261203135950', createTime: '03 Dec 13:59', amount: 312.0, buyerName: 'Aisyah M.' },
  ],

  // /order/pending/refund
  refundQueue: [
    { orderNo: 'OD20261128154420', createTime: '30 Nov 16:02', amount: 89.9, buyerName: 'Daniel T.', overdue: true },
    { orderNo: 'OD20261130090112', createTime: '02 Dec 10:40', amount: 45.5, buyerName: 'Farah N.' },
    { orderNo: 'OD20261201172233', createTime: '03 Dec 09:15', amount: 59.0, buyerName: 'Wei Jie' },
  ],

  // /product/low/stock  (per SKU after fix J)
  lowStock: [
    { productName: 'Batik Kemeja Teratai', sku: 'Blue / L', stock: 0, threshold: 10 },
    { productName: 'Batik Kemeja Teratai', sku: 'Red / M', stock: 3, threshold: 10 },
    { productName: 'Sarung Batik Klasik', sku: 'Default', stock: 5, threshold: 10 },
    { productName: 'Tudung Bawal Bunga', sku: 'Maroon', stock: 8, threshold: 10 },
  ],

  // /product/pay/ranking  (net of refunds, includes today)
  topSelling: [
    { proName: 'Batik Kemeja Teratai', salesNum: 64, salesAmount: 5696.0, swatch: '#3a6ea5' },
    { proName: 'Tudung Bawal Bunga', salesNum: 112, salesAmount: 3920.0, swatch: '#9b2d4f' },
    { proName: 'Sarung Batik Klasik', salesNum: 41, salesAmount: 2665.0, swatch: '#7a5c2e' },
    { proName: 'Kain Pasang Songket', salesNum: 9, salesAmount: 2430.0, swatch: '#b08a1e' },
    { proName: 'Beg Tangan Batik', salesNum: 23, salesAmount: 1495.0, swatch: '#2f7d6d' },
  ],

  // /product/pageview/ranking
  mostViewed: [
    { proName: 'Kain Pasang Songket', pageView: 3120 },
    { proName: 'Batik Kemeja Teratai', pageView: 2875 },
    { proName: 'Tudung Bawal Bunga', pageView: 2210 },
    { proName: 'Selendang Sutera Lukis', pageView: 1460 },
    { proName: 'Sarung Batik Klasik', pageView: 980 },
  ],

  // /product/pay/ranking/category  (after fix N1: real category names)
  categories: [
    { categoryName: "Men's Wear", salesAmount: 8361.0 },
    { categoryName: 'Hijab & Scarves', salesAmount: 5380.0 },
    { categoryName: 'Fabric', salesAmount: 4110.0 },
    { categoryName: 'Bags', salesAmount: 1495.0 },
    { categoryName: 'Home Deco', salesAmount: 640.0 },
  ],

  // /product/top/roi
  topRoi: [
    { productName: 'Tudung Bawal Bunga', revenue: 3920.0, cost: 1680.0, roi: 1.333 },
    { productName: 'Beg Tangan Batik', revenue: 1495.0, cost: 780.0, roi: 0.917 },
    { productName: 'Batik Kemeja Teratai', revenue: 5696.0, cost: 3200.0, roi: 0.78 },
    { productName: 'Sarung Batik Klasik', revenue: 2665.0, cost: 1640.0, roi: 0.625 },
  ],

  // /product/not/earning
  notEarning: [
    { productName: 'Kain Pasang Songket', revenue: 2430.0, cost: 2790.0, profit: -360.0 },
    { productName: 'Lampu Hias Rotan', revenue: 380.0, cost: 515.0, profit: -135.0 },
  ],

  // /coupon/status
  coupons: [
    { couponName: 'RM10 off RM100', totalAssigned: 420, totalUsed: 186, totalUnused: 201, totalLapsed: 33 },
    { couponName: 'Raya 15% off', totalAssigned: 260, totalUsed: 71, totalUnused: 120, totalLapsed: 69 },
    { couponName: 'New follower RM5', totalAssigned: 95, totalUsed: 12, totalUnused: 80, totalLapsed: 3 },
  ],

  // /review/stats
  reviews: { totalReviewCount: 842, newReviewsLast7Days: 17 },
};

/* scale lists a bit per range so the range switch visibly changes things */
const RANGE_SCALE = { today: 0.06, lately7: 0.25, lately30: 1 };
function scaledRows(rows, rangeKey, keys) {
  const k = RANGE_SCALE[rangeKey];
  return rows.map((row) => {
    const o = { ...row };
    keys.forEach((key) => { o[key] = key.toLowerCase().includes('amount') ? +(row[key] * k).toFixed(2) : Math.max(1, Math.round(row[key] * k)); });
    return o;
  });
}

/* ---------- delta chip (comparison %) ---------- */
function deltaHTML(cur, prev, rangeKey) {
  if (prev == null || prev === 0) return '<span class="delta flat">—</span>';
  const d = (cur - prev) / prev;
  const up = d >= 0;
  return `<span class="delta ${up ? 'up' : 'down'}" title="${RANGES[rangeKey].cmp}">${up ? '▲' : '▼'} ${Math.abs(d * 100).toFixed(1)}% <em>${RANGES[rangeKey].cmp}</em></span>`;
}

/* ---------- shared tooltip ---------- */
let _tip;
function tip() {
  if (!_tip) { _tip = document.createElement('div'); _tip.className = 'viz-tip'; document.body.appendChild(_tip); }
  return _tip;
}
function showTip(html, x, y) {
  const t = tip(); t.innerHTML = html; t.style.opacity = 1;
  const w = t.offsetWidth, h = t.offsetHeight;
  let left = x + 14, top = y - h - 10;
  if (left + w > window.innerWidth - 8) left = x - w - 14;
  if (top < 8) top = y + 14;
  t.style.left = left + 'px'; t.style.top = top + 'px';
}
function hideTip() { tip().style.opacity = 0; }

/* ---------- line / area chart with crosshair + tooltip ---------- */
const METRICS = {
  sales:      { label: 'GMV',        fmt: fmtRM,  axis: fmtRMShort },
  orders:     { label: 'Orders',     fmt: fmtInt, axis: fmtInt },
  visitors:   { label: 'Visitors',   fmt: fmtInt, axis: fmtInt },
  conversion: { label: 'Conversion', fmt: (v) => fmtPct(v, 2), axis: (v) => fmtPct(v, 0) },
  roi:        { label: 'ROI',        fmt: (v) => fmtPct(v, 1), axis: (v) => fmtPct(v, 0) },
};

function niceMax(v) {
  if (v <= 0) return 1;
  const p = Math.pow(10, Math.floor(Math.log10(v)));
  const n = v / p;
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10) * p;
}

function lineChart(el, pts, metric, opt = {}) {
  const M = METRICS[metric];
  const W = el.clientWidth || 600, H = opt.height || 240;
  const pad = { l: 56, r: 16, t: 14, b: 28 };
  const iw = W - pad.l - pad.r, ih = H - pad.t - pad.b;
  const vals = pts.map((p) => p[metric]);
  const max = niceMax(Math.max(...vals) * 1.1);
  const x = (i) => pad.l + (pts.length === 1 ? iw / 2 : (i / (pts.length - 1)) * iw);
  const y = (v) => pad.t + ih - (v / max) * ih;
  const color = opt.color || 'var(--series-1)';
  let g = '';
  for (let k = 0; k <= 4; k++) {
    const v = (max / 4) * k, yy = y(v);
    g += `<line x1="${pad.l}" x2="${W - pad.r}" y1="${yy}" y2="${yy}" class="${k === 0 ? 'axis' : 'grid'}"/>`;
    g += `<text x="${pad.l - 8}" y="${yy + 4}" class="tick" text-anchor="end">${M.axis(v)}</text>`;
  }
  const every = Math.ceil(pts.length / 8);
  pts.forEach((p, i) => {
    const last = pts.length - 1;
    // label every Nth point + the last one, but skip a label that would collide with the last
    if (i === last || (i % every === 0 && last - i >= every / 2)) {
      const lab = p.date.length > 5 ? p.date.slice(0, 5) : p.date;
      g += `<text x="${x(i)}" y="${H - 8}" class="tick" text-anchor="middle">${lab}</text>`;
    }
  });
  const line = pts.map((p, i) => `${i ? 'L' : 'M'}${x(i)},${y(p[metric])}`).join('');
  const area = `${line}L${x(pts.length - 1)},${y(0)}L${x(0)},${y(0)}Z`;
  const last = pts.length - 1;
  el.innerHTML = `<svg width="${W}" height="${H}" role="img" aria-label="${M.label} trend">
    ${g}
    <path d="${area}" fill="${color}" opacity="0.10"/>
    <path d="${line}" fill="none" stroke="${color}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>
    <circle cx="${x(last)}" cy="${y(pts[last][metric])}" r="4" fill="${color}" stroke="var(--surface-1)" stroke-width="2"/>
    <line class="xhair" x1="0" x2="0" y1="${pad.t}" y2="${pad.t + ih}" style="opacity:0"/>
    <circle class="xdot" r="4" fill="${color}" stroke="var(--surface-1)" stroke-width="2" style="opacity:0"/>
    <rect x="${pad.l}" y="${pad.t}" width="${iw}" height="${ih}" fill="transparent" class="hit"/>
  </svg>`;
  const svg = el.querySelector('svg'), hit = svg.querySelector('.hit'), xh = svg.querySelector('.xhair'), xd = svg.querySelector('.xdot');
  hit.addEventListener('mousemove', (e) => {
    const rect = svg.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const i = Math.max(0, Math.min(pts.length - 1, Math.round(((mx - pad.l) / iw) * (pts.length - 1))));
    const p = pts[i];
    xh.setAttribute('x1', x(i)); xh.setAttribute('x2', x(i)); xh.style.opacity = 1;
    xd.setAttribute('cx', x(i)); xd.setAttribute('cy', y(p[metric])); xd.style.opacity = 1;
    showTip(`<b>${p.date}</b><div class="row"><i style="background:${color}"></i>${M.label}<span>${M.fmt(p[metric])}</span></div>`, e.clientX, e.clientY);
  });
  hit.addEventListener('mouseleave', () => { xh.style.opacity = 0; xd.style.opacity = 0; hideTip(); });
}

/* ---------- sparkline (no axes, hover shows value) ---------- */
function sparkline(el, pts, metric, color) {
  const W = el.clientWidth || 120, H = el.clientHeight || 36;
  const vals = pts.map((p) => p[metric]);
  const max = Math.max(...vals) || 1, min = Math.min(...vals);
  const x = (i) => 2 + (i / Math.max(1, pts.length - 1)) * (W - 4);
  const y = (v) => H - 3 - ((v - min) / (max - min || 1)) * (H - 6);
  const d = pts.map((p, i) => `${i ? 'L' : 'M'}${x(i)},${y(p[metric])}`).join('');
  el.innerHTML = `<svg width="${W}" height="${H}" aria-hidden="true"><path d="${d}" fill="none" stroke="${color || 'var(--series-1)'}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/></svg>`;
}

/* ---------- horizontal bar list (rankings) ---------- */
function barList(el, rows, opt) {
  const max = opt.max || Math.max(...rows.map((r) => r[opt.value])) || 1; // opt.max: keep bar scale across pages
  el.innerHTML = rows.map((r, i) => `
    <div class="bar-row" data-i="${i}">
      <span class="bar-rank">${(opt.start || 0) + i + 1}</span>
      ${opt.swatch && r.swatch ? `<span class="bar-thumb" style="background:${r.swatch}"></span>` : ''}
      <div class="bar-body">
        <div class="bar-top"><span class="bar-name">${r[opt.label]}</span><span class="bar-val">${opt.fmt(r[opt.value])}</span></div>
        <div class="bar-track"><div class="bar-fill" style="width:${(r[opt.value] / max) * 100}%;background:${opt.color || 'var(--series-1)'}"></div></div>
        ${opt.sub ? `<div class="bar-sub">${opt.sub(r)}</div>` : ''}
      </div>
    </div>`).join('');
  el.querySelectorAll('.bar-row').forEach((row) => {
    const r = rows[+row.dataset.i];
    row.addEventListener('mousemove', (e) => showTip(`<b>${r[opt.label]}</b><div class="row">${opt.tipLabel || ''}<span>${opt.fmt(r[opt.value])}</span></div>${opt.sub ? `<div class="muted">${opt.sub(r)}</div>` : ''}`, e.clientX, e.clientY));
    row.addEventListener('mouseleave', hideTip);
  });
}

/* ---------- 100% stacked bar (order status) ---------- */
const STATUS_SEGMENTS = [
  { key: 'pending',   label: 'To ship',   color: 'var(--series-1)' },
  { key: 'shipping',  label: 'Shipping',  color: 'var(--series-2)' },
  { key: 'completed', label: 'Completed', color: 'var(--series-3)' },
  { key: 'cancelled', label: 'Cancelled', color: 'var(--series-4)' },
];
function stackedBar(el, s) {
  const total = STATUS_SEGMENTS.reduce((a, seg) => a + s[seg.key], 0) || 1;
  el.innerHTML = `<div class="stack">${STATUS_SEGMENTS.map((seg) => s[seg.key] ? `<div class="stack-seg" data-k="${seg.key}" style="flex:${s[seg.key]};background:${seg.color}"></div>` : '').join('')}</div>
    <div class="stack-legend">${STATUS_SEGMENTS.map((seg) => `<div class="lg"><i style="background:${seg.color}"></i><span>${seg.label}</span><b>${fmtInt(s[seg.key])}</b><em>${fmtPct(s[seg.key] / total, 0)}</em></div>`).join('')}</div>`;
  el.querySelectorAll('.stack-seg').forEach((d) => {
    const seg = STATUS_SEGMENTS.find((x) => x.key === d.dataset.k);
    d.addEventListener('mousemove', (e) => showTip(`<b>${seg.label}</b><div class="row"><i style="background:${seg.color}"></i>Orders<span>${fmtInt(s[seg.key])} · ${fmtPct(s[seg.key] / total, 0)}</span></div>`, e.clientX, e.clientY));
    d.addEventListener('mouseleave', hideTip);
  });
}

/* ---------- coupon usage bar (used / unused / expired) ---------- */
function couponBars(el, coupons) {
  const legend = `<div class="cp-legend"><span><i style="background:var(--series-1)"></i>Used</span><span><i style="background:var(--series-1-soft)"></i>Unused</span><span><i style="background:var(--neutral-seg)"></i>Expired</span></div>`;
  el.innerHTML = legend + coupons.map((c, i) => `
    <div class="cp-row" data-i="${i}">
      <div class="cp-top"><span class="cp-name">${c.couponName}</span><span class="cp-rate">${fmtPct(c.totalUsed / c.totalAssigned, 0)} used</span></div>
      <div class="stack thin">
        <div class="stack-seg" style="flex:${c.totalUsed};background:var(--series-1)"></div>
        <div class="stack-seg" style="flex:${c.totalUnused};background:var(--series-1-soft)"></div>
        <div class="stack-seg" style="flex:${c.totalLapsed};background:var(--neutral-seg)"></div>
      </div>
      <div class="cp-sub">${fmtInt(c.totalAssigned)} claimed · ${fmtInt(c.totalUsed)} used · ${fmtInt(c.totalUnused)} unused · ${fmtInt(c.totalLapsed)} expired</div>
    </div>`).join('');
}

/* ---------- API note toggle ---------- */
function bindApiToggle(btn) {
  btn.addEventListener('click', () => { document.body.classList.toggle('show-api'); btn.classList.toggle('on'); });
}

/* ---------- shared base CSS (chart parts only; each layout adds its own look) ---------- */
const BASE_CSS = `
.viz-root{color-scheme:light;--surface-1:#ffffff;--page:#f9f9f9;--text-primary:#191919;--text-secondary:#666666;--grid:#e7e7e7;--axis:#c2c2c2;
  --series-1:#257de0;--series-1-soft:#b6d5f8;--series-2:#f47230;--series-3:#00b894;--series-4:#f2a600;--neutral-seg:#d9d9d9;
  --good-text:#006c10;--critical:#dc3c3d;--warning:#fbb315;--serious:#f18a59;--good:#0aac23;--border:rgba(11,11,11,0.10)}
svg .grid{stroke:var(--grid);stroke-width:1}
svg .axis{stroke:var(--axis);stroke-width:1}
svg .tick{fill:var(--text-secondary);font-size:11px;font-variant-numeric:tabular-nums}
svg .direct{fill:var(--text-primary);font-size:11.5px;font-weight:600}
svg .xhair{stroke:var(--axis);stroke-width:1;stroke-dasharray:3 3}
.viz-tip{position:fixed;pointer-events:none;opacity:0;transition:opacity .08s;background:#191919;color:#efefef;font-size:12px;padding:8px 10px;border-radius:8px;z-index:9999;min-width:140px;box-shadow:0 4px 16px rgba(0,0,0,.18)}
.viz-tip b{display:block;margin-bottom:4px;font-weight:600}
.viz-tip .row{display:flex;align-items:center;gap:6px}
.viz-tip .row i{width:8px;height:8px;border-radius:2px;display:inline-block}
.viz-tip .row span{margin-left:auto;padding-left:12px;font-variant-numeric:tabular-nums;font-weight:600}
.viz-tip .muted{color:#9c9c9c;margin-top:3px}
.delta{font-size:12px;font-weight:600;white-space:nowrap}
.delta em{font-style:normal;font-weight:400;color:var(--text-secondary);margin-left:2px}
.delta.up{color:var(--good-text)} .delta.down{color:var(--critical)} .delta.flat{color:var(--text-secondary)}
.bar-row{display:flex;align-items:center;gap:10px;padding:7px 0;cursor:default}
.bar-rank{width:18px;font-size:12px;color:var(--text-secondary);text-align:center;font-variant-numeric:tabular-nums}
.bar-thumb{width:30px;height:30px;border-radius:6px;flex-shrink:0}
.bar-body{flex:1;min-width:0}
.bar-top{display:flex;justify-content:space-between;gap:8px;font-size:13px}
.bar-name{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:var(--text-primary)}
.bar-val{font-weight:600;font-variant-numeric:tabular-nums;white-space:nowrap}
.bar-track{height:6px;background:#f0f0f0;border-radius:4px;margin-top:5px;overflow:hidden}
.bar-fill{height:100%;border-radius:4px}
.bar-sub{font-size:11.5px;color:var(--text-secondary);margin-top:3px}
.stack{display:flex;gap:2px;height:14px;border-radius:4px;overflow:hidden}
.stack.thin{height:8px}
.stack-seg{min-width:3px}
.stack-legend{display:grid;grid-template-columns:repeat(2,1fr);gap:8px 16px;margin-top:12px}
.stack-legend .lg{display:flex;align-items:center;gap:6px;font-size:13px}
.stack-legend .lg i{width:10px;height:10px;border-radius:3px}
.stack-legend .lg span{color:var(--text-secondary)}
.stack-legend .lg b{margin-left:auto;font-variant-numeric:tabular-nums}
.stack-legend .lg em{font-style:normal;color:var(--text-secondary);font-size:12px;width:34px;text-align:right;font-variant-numeric:tabular-nums}
td.r{white-space:nowrap}
.cp-legend{display:flex;gap:12px;font-size:11.5px;color:var(--text-secondary);margin-bottom:2px}
.cp-legend span{display:inline-flex;align-items:center;gap:5px}
.cp-legend i{width:9px;height:9px;border-radius:2px;display:inline-block}
.cp-row{padding:8px 0}
.cp-top{display:flex;justify-content:space-between;font-size:13px;margin-bottom:6px}
.cp-name{font-weight:500}
.cp-rate{font-weight:600;font-variant-numeric:tabular-nums}
.cp-sub{font-size:11.5px;color:var(--text-secondary);margin-top:5px}
.api{display:none;font:11px/1.4 ui-monospace,Consolas,monospace;color:#8a5a00;background:#fff6e0;border:1px dashed #e0b44a;border-radius:6px;padding:3px 7px;margin-top:8px}
body.show-api .api{display:block}
.live{display:inline-flex;align-items:center;gap:5px;font-size:11px;font-weight:600;color:var(--good-text)}
.live::before{content:"";width:7px;height:7px;border-radius:50%;background:var(--good)}
.status-ic{display:inline-flex;align-items:center;gap:4px;font-size:12px;font-weight:600}
.status-ic.critical{color:var(--critical)} .status-ic.warning{color:#9a6700}
`;
function injectBaseCSS() { const s = document.createElement('style'); s.textContent = BASE_CSS; document.head.prepend(s); }
