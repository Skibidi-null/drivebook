'use strict';
/* DriveBook: simple earnings and costs tracker for ride-hailing drivers.
   All data lives on the phone (localStorage, mirrored to the Android app). */
var VERSION = '1.3.2';
var KEY = 'drivebook.v1';
var NATIVE = window.DBNative || null;

/* ---------- icons (line style) ---------- */
var IC = {
  home: '<path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>',
  list: '<path d="M8 6h13M8 12h13M8 18h13"/><circle cx="3.5" cy="6" r="1"/><circle cx="3.5" cy="12" r="1"/><circle cx="3.5" cy="18" r="1"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1A1.7 1.7 0 0 0 4.6 9a1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
  wallet: '<path d="M20 7H5a2 2 0 0 1 0-4h13v4"/><path d="M3 5v14a2 2 0 0 0 2 2h15V7"/><circle cx="16" cy="14" r="1.3"/>',
  fuel: '<path d="M4 21V5a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2v16"/><path d="M3 21h13M7 8h5"/><path d="M15 10h2a2 2 0 0 1 2 2v5a1.5 1.5 0 0 0 3 0V9l-3-3"/>',
  car: '<path d="M5 17h14v-5l-2-5H7l-2 5z"/><path d="M5 12h14"/><circle cx="7.5" cy="17" r="1.8"/><circle cx="16.5" cy="17" r="1.8"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2 20c0-3.5 3-6 7-6s7 2.5 7 6"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M22 20c0-3-2-5-5-5.7"/>',
  shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/>',
  wrench: '<path d="M14.7 6.3a4 4 0 0 0 5 5L22 14l-8 8-2.3-2.3a4 4 0 0 0-5-5L2 10l8-8z" transform="scale(.9) translate(1.3 1.3)"/>',
  drop: '<path d="M12 3s7 7.5 7 12a7 7 0 0 1-14 0c0-4.5 7-12 7-12z"/>',
  parking: '<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M9 17V7h4a3 3 0 0 1 0 6H9"/>',
  phone: '<rect x="6" y="2" width="12" height="20" rx="3"/><path d="M11 18h2"/>',
  ticket: '<path d="M3 8a2 2 0 0 0 0 4v0a2 2 0 0 1 0 4v2h18v-2a2 2 0 0 1 0-4 2 2 0 0 1 0-4V6H3z"/><path d="M13 6v12" stroke-dasharray="2 2"/>',
  box: '<path d="M21 8l-9-5-9 5 9 5z"/><path d="M3 8v8l9 5 9-5V8M12 13v8"/>',
  bed: '<path d="M3 18V6M3 13h18v5M21 13v-2a3 3 0 0 0-3-3h-7v5"/><circle cx="7" cy="10" r="2"/>',
  food: '<path d="M7 3v8a2 2 0 0 0 2 2v8M5 3v5M9 3v5"/><path d="M17 21V3c-2 0-3.5 2.5-3.5 6s1.5 4 3.5 4"/>',
  bolt: '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',
  send: '<path d="M22 2L11 13M22 2l-7 20-4-9-9-4z"/>',
  bag: '<path d="M6 7h12l1 14H5z"/><path d="M9 7a3 3 0 0 1 6 0"/>',
  dots: '<circle cx="5" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="19" cy="12" r="1.3"/>',
  play: '<path d="M7 4l13 8-13 8z"/>',
  stop: '<rect x="6" y="6" width="12" height="12" rx="2"/>',
  trash: '<path d="M4 7h16M10 11v6M14 11v6M5 7l1 13h12l1-13M9 7V4h6v3"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
  left: '<path d="M15 5l-7 7 7 7"/>',
  right: '<path d="M9 5l7 7-7 7"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  road: '<path d="M5 21L9 3M19 21L15 3M12 5v2M12 11v2M12 17v2"/>',
  repeat: '<path d="M17 2l3 3-3 3"/><path d="M4 11V9a4 4 0 0 1 4-4h12M7 22l-3-3 3-3"/><path d="M20 13v2a4 4 0 0 1-4 4H4"/>',
  coins: '<circle cx="9" cy="9" r="6"/><path d="M15.5 9.3A6 6 0 1 1 9.3 15.5"/>',
  calc: '<rect x="4" y="2" width="16" height="20" rx="3"/><path d="M8 6h8M8 11h.01M12 11h.01M16 11h.01M8 15h.01M12 15h.01M16 15h.01M8 19h.01M12 19h.01M16 19h.01"/>',
  bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a2 2 0 0 0 3.4 0"/>',
  download: '<path d="M12 3v12M7 10l5 5 5-5M4 21h16"/>',
  upload: '<path d="M12 15V3M7 8l5-5 5 5M4 21h16"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  refresh: '<path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/>',
  edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/>',
  bank: '<path d="M3 10l9-6 9 6"/><path d="M5 10v8M9.7 10v8M14.3 10v8M19 10v8M3 21h18"/>',
  cash: '<rect x="2" y="6" width="20" height="12" rx="2.5"/><circle cx="12" cy="12" r="2.6"/><path d="M6 9.5v.01M18 14.5v.01"/>',
  cal: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  alert: '<path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18v.01"/>',
  week: '<rect x="3" y="4" width="18" height="17" rx="3"/><path d="M3 9h18M7.5 13h2M11 13h2M14.5 13h2M7.5 17h2M11 17h2"/>',
  month: '<path d="M4 19l5-6 4 3 7-9"/><path d="M15 7h5v5"/>',
  avg: '<path d="M3 12h4l3-7 4 14 3-7h4"/>'
};
function icon(n, cls) { return '<svg class="i ' + (cls || '') + '" viewBox="0 0 24 24">' + (IC[n] || '') + '</svg>'; }

/* ---------- categories ----------
   1.3: every cost comes off the week's earnings (w: 1 for all), so there is one clear net. */
var CATS = {
  fuel: { n: 'Fuel', w: 1, i: 'fuel' },
  carrent: { n: 'Car rent', w: 1, i: 'car' },
  partner: { n: 'Fleet fee', w: 1, i: 'users' },
  insurance: { n: 'Insurance', w: 1, i: 'shield' },
  service: { n: 'Repairs and service', w: 1, i: 'wrench' },
  wash: { n: 'Car wash', w: 1, i: 'drop' },
  parking: { n: 'Parking and tolls', w: 1, i: 'parking' },
  phone: { n: 'Phone and internet', w: 1, i: 'phone' },
  fines: { n: 'Fines', w: 1, i: 'ticket' },
  workother: { n: 'Other work cost', w: 1, i: 'box' },
  rent: { n: 'Room / flat rent', w: 1, i: 'bed' },
  food: { n: 'Food', w: 1, i: 'food' },
  bills: { n: 'Bills', w: 1, i: 'bolt' },
  home: { n: 'Money sent home', w: 1, i: 'send' },
  personal: { n: 'Personal', w: 1, i: 'bag' },
  other: { n: 'Other', w: 1, i: 'dots' }
};
/* apps you drive for: Uber by default, more can be added in Settings */
function apps() { var a = S && S.settings && Array.isArray(S.settings.apps) ? S.settings.apps : []; return a.length ? a : ['Uber']; }
var WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
var WDL = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
var MONL = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

/* ---------- small helpers ---------- */
function pad(n) { return (n < 10 ? '0' : '') + n; }
function ds(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
function pd(s) { var p = s.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
function addD(s, n) { var d = pd(s); d.setDate(d.getDate() + n); return ds(d); }
/* Your work day starts at 04:00: until 4 in the morning it still counts as the day before.
   So the week runs Monday 04:00 to the next Monday 04:00. */
var DAY_START_H = 4;
function bizDs(ts) { return ds(new Date(ts - DAY_START_H * 36e5)); }
function today() { return bizDs(Date.now()); }
function weekStart(s) { var d = pd(s); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return ds(d); }
function monthStart(s) { return s.slice(0, 8) + '01'; }
function monthEnd(s) { var d = pd(s); return ds(new Date(d.getFullYear(), d.getMonth() + 1, 0)); }
function dayDiff(a, b) { return Math.round((pd(b) - pd(a)) / 864e5); }
function num(v) { if (v === null || v === undefined) return 0; var x = parseFloat(String(v).replace(',', '.').replace(/\s/g, '')); return isFinite(x) ? x : 0; }
function esc(s) { return String(s === null || s === undefined ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
function fmtN(v, d) {
  if (d === undefined) d = 2;
  var s = Math.abs(v).toFixed(d), neg = v < 0 && +s !== 0, p = s.split('.');
  p[0] = p[0].replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  return (neg ? '-' : '') + p.join(',');
}
function money(v, d) {
  var c = S.settings.cur;
  if (d === undefined) d = Math.abs(v) >= 10000 ? 0 : 2;
  var n = fmtN(v, d);
  if (c === '€' || c === '£' || c === '$') return (n.charAt(0) === '-' ? '-' + c + n.slice(1) : c + n);
  return n + ' ' + c;
}
function money0(v) { return money(v, 0); }
/* big number with smaller decimals and currency */
function bigMoney(v, d) {
  var c = S.settings.cur;
  if (d === undefined) d = Math.abs(v) >= 10000 ? 0 : 2;
  var n = fmtN(v, d), p = n.split(','), main = p[0], dec = p[1] ? '<span class="dec">,' + p[1] + '</span>' : '';
  if (c === '€' || c === '£' || c === '$') return (main.charAt(0) === '-' ? '-' : '') + '<span class="cur pre">' + c + '</span>' + main.replace('-', '') + dec;
  return main + dec + '<span class="cur">' + esc(c) + '</span>';
}
function shortRange(a, b) { var x = pd(a), y = pd(b); return x.getDate() + (x.getMonth() !== y.getMonth() ? ' ' + MON[x.getMonth()] : '') + ' - ' + y.getDate() + ' ' + MON[y.getMonth()]; }
function fmtDate(s, long) {
  var d = pd(s), t = today();
  if (s === t) return 'Today';
  if (s === addD(t, -1)) return 'Yesterday';
  return (long ? WDL : WD)[d.getDay()] + ', ' + d.getDate() + ' ' + MON[d.getMonth()] + (d.getFullYear() !== new Date().getFullYear() ? ' ' + d.getFullYear() : '');
}
function hrs(h) { var m = Math.round(h * 60); return Math.floor(m / 60) + 'h ' + pad(m % 60) + 'm'; }
function pct(a, b) { return b > 0 ? Math.max(0, Math.min(100, a / b * 100)) : 0; }

/* ---------- data ---------- */
var DEFAULTS = {
  v: 1,
  settings: {
    cur: 'zł', earnMode: 'net', uberPct: 25, partnerPct: 0, taxPct: 0, workDays: [1, 2, 3, 4, 5, 6],
    goalMonth: 0, avgDays: 14, theme: 'dark', remind: false, remindTime: '22:00', setup: false, lastBackup: '',
    payday: 3, fleetTax: false, apps: ['Uber'], seeded13: false
  },
  income: [], expenses: [], recurring: [], sessions: [], payouts: []
};
var S;
function clone(o) { return JSON.parse(JSON.stringify(o)); }
function load() {
  var raw = null;
  try { raw = localStorage.getItem(KEY); } catch (e) { }
  if (!raw && NATIVE && NATIVE.restore) { try { raw = NATIVE.restore(); } catch (e) { } }
  var d = null;
  try { d = raw ? JSON.parse(raw) : null; } catch (e) { d = null; }
  S = merge(d);
}
function merge(d) {
  var o = clone(DEFAULTS);
  if (d && typeof d === 'object') {
    for (var k in d) if (k !== 'settings') o[k] = d[k];
    if (d.settings) for (var s in d.settings) o.settings[s] = d.settings[s];
  }
  ['income', 'expenses', 'recurring', 'sessions', 'payouts'].forEach(function (k) { if (!Array.isArray(o[k])) o[k] = []; });
  /* 1.2: payday and fleet tax settings */
  var pdy = parseInt(o.settings.payday, 10); o.settings.payday = pdy >= 0 && pdy <= 6 ? pdy : 3;
  o.settings.fleetTax = !!o.settings.fleetTax;
  if (!Array.isArray(o.settings.workDays) || !o.settings.workDays.length) o.settings.workDays = [1, 2, 3, 4, 5, 6];
  if (o.shift && o.shift.start) { o.sessions.push({ id: uid(), start: o.shift.start, end: null }); }
  delete o.shift;
  /* 1.3: PLN only, you type the total the app shows, Uber only unless you add apps */
  o.settings.cur = 'zł';
  o.settings.earnMode = 'net';
  o.settings.setup = true;
  if (!Array.isArray(o.settings.apps) || !o.settings.apps.length) o.settings.apps = ['Uber'];
  /* 1.3: weekly car rent 600 and fleet fee 170, counted every week, taken by the fleet from the payout */
  if (!o.settings.seeded13) {
    var first = today();
    o.income.concat(o.expenses).forEach(function (x) { if (x.date && x.date < first) first = x.date; });
    /* from your first entry, and at least 6 weeks back so every week you can add a payout for includes them */
    var from = weekStart(first), back = addD(weekStart(today()), -42);
    if (back < from) from = back;
    var hasActive = function (cat) { return o.recurring.some(function (r) { return r.cat === cat && !r.paused && (!r.end || r.end >= today()); }); };
    if (!hasActive('carrent')) o.recurring.push({ id: uid(), cat: 'carrent', auto: true, every: 'week', day: 1, name: 'Car rent', amount: 600, start: from, fleet: true });
    if (!hasActive('partner') && !num(o.settings.partnerPct)) o.recurring.push({ id: uid(), cat: 'partner', auto: true, every: 'week', day: 1, name: 'Fleet fee', amount: 170, start: from, fleet: true });
    o.settings.seeded13 = true;
  }
  return o;
}
/* The weekly cost that is in use now (car rent or fleet fee). */
function weeklyCost(cat) {
  var t = today(), best = null;
  S.recurring.forEach(function (r) { if (r.cat === cat && r.every === 'week' && !r.paused && (!r.end || r.end >= t) && (!best || (r.start || '') > (best.start || ''))) best = r; });
  return best;
}
/* Change a weekly cost from this week on. Past weeks keep the old amount. */
function setWeeklyCost(cat, amount) {
  var ws = weekStart(today()), r = weeklyCost(cat);
  if (r && num(r.amount) === amount) return;
  if (r) {
    if ((r.start || '') < ws) r.end = addD(ws, -1); /* old amount stays for past weeks */
    else { if (amount > 0) { r.amount = amount; return; } del(S.recurring, r.id); return; }
  }
  if (amount > 0) S.recurring.push({ id: uid(), cat: cat, auto: true, every: 'week', day: 1, name: cat === 'carrent' ? 'Car rent' : 'Fleet fee', amount: amount, start: ws, fleet: true });
}
function save() {
  var j = JSON.stringify(S);
  try { localStorage.setItem(KEY, j); } catch (e) { }
  if (NATIVE && NATIVE.mirror) { try { NATIVE.mirror(j); } catch (e) { } }
  pushWidget();
  pushAlerts();
}

/* ---------- money maths ---------- */
function isWork(cat) { return CATS[cat] ? CATS[cat].w === 1 : false; }
function earnOf(x) { var e = num(x.amount); if (S.settings.earnMode === 'fares') e = e * (1 - num(S.settings.uberPct) / 100); return e; }
/* 1.3: the amount you type is the total the Uber app shows. It already includes cash, tips and bonuses,
   so tips and cash are only noted, never added on top. */
function grossOf(x) { return earnOf(x); }
function daysOf(x) { var n = Math.round(num(x.days)); return n > 1 ? Math.min(n, 7) : 1; }
/* hours online on a day, from the driving-limit sessions */
function sesHours(d) {
  var a = pd(d).getTime() + DAY_START_H * 36e5, b = pd(addD(d, 1)).getTime() + DAY_START_H * 36e5, now = Date.now(), t = 0;
  S.sessions.forEach(function (x) { var s = Math.max(a, x.start), e = Math.min(b, x.end || now); if (e > s) t += e - s; });
  return t / 36e5;
}

/* Regular costs that fall between dates a and b (inclusive). */
function recurIn(a, b) {
  var out = [];
  S.recurring.forEach(function (r) {
    if (r.paused) return;
    var from = r.start && r.start > a ? r.start : a;
    var to = r.end && r.end < b ? r.end : b;
    for (var d = from; d <= to; d = addD(d, 1)) {
      var dt = pd(d), hit = false;
      if (r.every === 'day') hit = true;
      else if (r.every === 'week') hit = dt.getDay() === +r.day;
      else { var last = new Date(dt.getFullYear(), dt.getMonth() + 1, 0).getDate(); hit = dt.getDate() === Math.min(+r.day || 1, last); }
      if (hit) out.push({ id: r.id, name: r.name, cat: r.cat, amount: num(r.amount), date: d, rec: true });
    }
  });
  return out;
}
function recurPerWeek(work) {
  var t = 0;
  S.recurring.forEach(function (r) {
    if (r.paused || isWork(r.cat) !== work) return;
    var a = num(r.amount);
    t += r.every === 'day' ? a * 7 : r.every === 'week' ? a : a * 12 / 52;
  });
  return t;
}

function sum(a, b) {
  var st = S.settings;
  var r = { a: a, b: b, gross: 0, earn: 0, fares: 0, tips: 0, bonus: 0, trips: 0, hours: 0, km: 0, days: 0, cash: 0, n: 0, sesH: 0,
    workVar: 0, livingVar: 0, workFix: 0, livingFix: 0, cats: {}, fuel: 0, plat: {}, byDay: {} };
  var seen = {}, noSes = {}, multi = 0, FM = fleetMap(), pBase = 0;
  r.fleet = 0;
  S.income.forEach(function (x) {
    if (x.date < a || x.date > b) return;
    var g = grossOf(x), nd = daysOf(x);
    if (!(weekStart(x.date) in FM)) pBase += g;
    r.gross += g; r.earn += earnOf(x); r.fares += num(x.amount); r.tips += num(x.tips); r.bonus += num(x.bonus);
    r.trips += num(x.trips); r.hours += num(x.hours); r.km += num(x.km); r.cash += num(x.cash); r.n++;
    /* a weekly total counts as several work days */
    if (nd > 1) multi += nd; else seen[x.date] = 1;
    if (num(x.hours) || nd > 1) noSes[x.date] = 1;
    var p = x.platform || 'Uber'; r.plat[p] = (r.plat[p] || 0) + g;
    var bd = r.byDay[x.date] || (r.byDay[x.date] = { gross: 0, cost: 0 }); bd.gross += g;
  });
  r.days = Object.keys(seen).length + multi;
  /* no hours typed: use the Go online / Break times of that day */
  Object.keys(seen).forEach(function (d) { if (!noSes[d]) { var h = sesHours(d); if (h >= 0.25) { r.hours += h; r.sesH += h; } } });
  function addCost(e, fixed) {
    var amt = num(e.amount), w = isWork(e.cat);
    if (w) { if (fixed) r.workFix += amt; else r.workVar += amt; }
    else { if (fixed) r.livingFix += amt; else r.livingVar += amt; }
    r.cats[e.cat] = (r.cats[e.cat] || 0) + amt;
    if (e.cat === 'fuel') r.fuel += amt;
    if (w && !fixed) { var bd = r.byDay[e.date] || (r.byDay[e.date] = { gross: 0, cost: 0 }); bd.cost += amt; }
  }
  S.expenses.forEach(function (e) { if (e.date >= a && e.date <= b) addCost(e, false); });
  /* weeks where the user typed what the fleet took: that amount replaces the automatic partner fees */
  recurIn(a, b).forEach(function (e) { if (e.cat === 'partner' && weekStart(e.date) in FM) return; addCost(e, true); });
  S.payouts.forEach(function (p) { var d = fleetDate(p); if (hasFleet(p) && d >= a && d <= b) { addCost({ cat: 'partner', amount: p.fleet, date: d }, true); r.fleet += num(p.fleet); } });
  r.work = r.workVar + r.workFix;
  r.living = r.livingVar + r.livingFix;
  r.uberFee = st.earnMode === 'fares' ? r.fares - r.earn : 0;
  r.partner = pBase * num(st.partnerPct) / 100;
  r.tax = r.gross * num(st.taxPct) / 100;
  r.net = r.gross - r.partner - r.tax - r.work;
  r.left = r.net - r.living;
  return r;
}

/* ---------- fleet payouts ---------- */
function hasFleet(p) { return typeof p.fleet === 'number' && isFinite(p.fleet); }
function fleetDate(p) { return addD(p.week, 6); } /* the fleet cost is dated the Sunday of that week */
function fleetMap() { var m = {}; S.payouts.forEach(function (p) { if (hasFleet(p)) m[p.week] = (m[p.week] || 0) + p.fleet; }); return m; }
function autoPartner() { return num(S.settings.partnerPct) > 0 || S.recurring.some(function (r) { return !r.paused && r.cat === 'partner' && (!r.end || r.end >= today()); }); }
/* For estimates: the last typed fleet amount, only when no automatic partner fee is set up. */
function fleetEst() {
  if (autoPartner()) return 0;
  var best = null, cut = addD(weekStart(today()), -56);
  S.payouts.forEach(function (p) { if (hasFleet(p) && p.week >= cut && (!best || p.week > best.week)) best = p; });
  return best ? best.fleet : 0;
}
/* Estimated fleet cost for weeks in a..b that have no payout with a typed amount yet. */
function fleetPending(a, b) {
  var fe = fleetEst(); if (!fe) return 0;
  var FM = fleetMap(), t = 0;
  for (var w = weekStart(a); w <= b; w = addD(w, 7)) {
    if (w in FM) continue;
    var x = w < a ? a : w, y = addD(w, 6) > b ? b : addD(w, 6);
    t += fe * (dayDiff(x, y) + 1) / 7;
  }
  return t;
}
function payoutOf(wk) { for (var i = 0; i < S.payouts.length; i++) if (S.payouts[i].week === wk) return S.payouts[i]; return null; }
function paydayOf(wk) { var d = addD(wk, 7), pdw = +S.settings.payday; while (pd(d).getDay() !== pdw) d = addD(d, 1); return d; }
/* What the fleet should send for a week (Monday wk). fleet: typed amount or null for automatic. */
function weekInfo(wk, fleet) {
  var b = addD(wk, 6);
  var gross = 0, cash = 0, n = 0;
  S.income.forEach(function (x) { if (x.date >= wk && x.date <= b) { gross += grossOf(x); cash += num(x.cash); n++; } });
  if (fleet === undefined) { var p = payoutOf(wk); fleet = p && hasFleet(p) ? p.fleet : null; }
  var o = expOf(wk, gross, cash, fleet); o.n = n;
  return o;
}
/* Expected payout = earnings - cash from riders - what the fleet takes (typed, or partner % + fixed partner fee + regular costs the fleet takes) - tax if the fleet pays it */
function expOf(wk, gross, cash, fleet) {
  var st = S.settings, b = addD(wk, 6);
  var o = { wk: wk, end: b, gross: gross, cash: cash, tax: st.fleetTax ? gross * num(st.taxPct) / 100 : 0, items: [] };
  /* fuel paid with the fleet fuel card: the fleet takes it from the payout */
  o.fuel = 0;
  S.expenses.forEach(function (e) { if (e.cat === 'fuel' && fuelCard(e) && e.date >= wk && e.date <= b) o.fuel += num(e.amount); });
  /* older payouts where you typed what the fleet took: that number already covered everything */
  if (fleet !== null && fleet !== undefined) { o.typed = true; o.fleet = fleet; o.fuel = 0; o.ded = fleet + o.tax; }
  else {
    o.partner = gross * num(st.partnerPct) / 100; o.fixed = 0;
    recurIn(wk, b).forEach(function (e) { var r = find(S.recurring, e.id); if (e.cat === 'partner' || (r && r.fleet)) { o.fixed += e.amount; o.items.push(e); } });
    o.ded = o.partner + o.fixed + o.tax + o.fuel;
  }
  o.expected = gross - cash - o.ded;
  /* costs you paid yourself that week (car wash, food...): they come off what you keep, not off the payout */
  o.own = 0;
  S.expenses.forEach(function (e) { if (e.date >= wk && e.date <= b && !(e.cat === 'fuel' && fuelCard(e) && !o.typed)) o.own += num(e.amount); });
  recurIn(wk, b).forEach(function (e) { var r = find(S.recurring, e.id); if (!(e.cat === 'partner' || (r && r.fleet))) o.own += e.amount; });
  return o;
}
/* fuel is on the fleet card unless you said you paid it yourself */
function fuelCard(e) { return e.card !== false; }
/* a week with no payout yet: use the last typed fleet amount if there is no partner fee in Settings */
function weekGuess(wk) { var fe = fleetEst(); return weekInfo(wk, !payoutOf(wk) && fe ? fe : undefined); }
function lastFleet() { var best = null; S.payouts.forEach(function (p) { if (hasFleet(p) && (!best || p.week > best.week)) best = p; }); return best ? best.fleet : null; }
function diffWords(diff) {
  if (Math.abs(diff) < 1) return { c: 'pos', i: 'check', t: 'Matches. All good.' };
  if (diff < 0) return { c: 'neg', i: 'alert', t: 'Fleet paid ' + money(-diff) + ' less. Check your statement.' };
  return { c: 'amb', i: 'info', t: 'Fleet paid ' + money(diff) + ' more than expected.' };
}

/* Recent pace from the last N days. */
function basis() {
  var st = S.settings, t = today(), n = Math.max(3, num(st.avgDays) || 14);
  var r = sum(addD(t, -(n - 1)), t);
  if (!r.days) {
    var all = S.income.map(function (x) { return x.date; }).sort();
    if (all.length) { r = sum(all[0], t); n = dayDiff(all[0], t) + 1; }
  }
  if (!r.days) return null;
  return {
    days: r.days, span: n,
    perDay: r.gross / r.days,
    varPerDay: r.workVar / r.days,
    livPerCal: r.livingVar / n,
    hoursPerDay: r.hours / r.days,
    perHour: r.hours ? r.gross / r.hours : 0,
    perKm: r.km ? r.gross / r.km : 0
  };
}

function workDaysLeft(fromInclusive, b) {
  var wd = S.settings.workDays, n = 0;
  for (var d = fromInclusive; d <= b; d = addD(d, 1)) if (wd.indexOf(pd(d).getDay()) >= 0) n++;
  return n;
}

/* Estimate for a period that contains today. */
function project(a, b) {
  var B = basis(); if (!B) return null;
  var st = S.settings, t = today();
  var act = sum(a, t);
  var doneToday = S.income.some(function (x) { return x.date === t; });
  var rem = workDaysLeft(doneToday ? addD(t, 1) : t, b);
  var remCal = Math.max(0, dayDiff(t, b));
  var fix = sum(addD(t, 1), b); // only regular costs matter here
  var g = act.gross + B.perDay * rem;
  var p = num(st.partnerPct) / 100, tx = num(st.taxPct) / 100;
  var work = act.work + B.varPerDay * rem + fix.workFix + fleetPending(a, b);
  var living = act.living + B.livPerCal * remCal + fix.livingFix;
  var net = g * (1 - p - tx) - work;
  return { gross: g, partner: g * p, tax: g * tx, work: work, living: living, net: net, left: net - living, rem: rem, B: B, act: act,
    needPerDay: function (goal) {
      var k = 1 - p - tx; if (k <= 0) return null;
      var need = (goal + work) / k - act.gross;
      if (need <= 0) return 0;
      return rem > 0 ? need / rem : Infinity;
    } };
}

/* Pace for N weeks with given daily earnings. */
function pace(perDay, daysPerWeek, varPerDay, weeks, livPerCal) {
  var st = S.settings, days = daysPerWeek * weeks;
  var g = perDay * days, p = num(st.partnerPct) / 100, tx = num(st.taxPct) / 100;
  var work = varPerDay * days + recurPerWeek(true) * weeks + fleetEst() * weeks;
  var living = (livPerCal || 0) * 7 * weeks + recurPerWeek(false) * weeks;
  var net = g * (1 - p - tx) - work;
  return { gross: g, partner: g * p, tax: g * tx, work: work, living: living, net: net, left: net - living };
}

/* ---------- UI plumbing ---------- */
var tab = 'home', ui = { hist: 'all', histN: 40, per: 'month', off: 0, wkOff: 0 };
var $view = document.getElementById('view');
function render() {
  document.documentElement.setAttribute('data-theme', S.settings.theme === 'light' ? 'light' : 'dark');
  var f = { home: vHome, week: vWeek, history: vHistory, stats: vStats, plan: vPlan, settings: vSettings }[tab] || vHome;
  $view.innerHTML = f();
  var dock = document.querySelectorAll('#dock [data-tab]');
  for (var i = 0; i < dock.length; i++) dock[i].className = dock[i].getAttribute('data-tab') === tab ? 'on' : '';
  fillIcons(document);
  afterRender();
}
function fillIcons(root) {
  var els = root.querySelectorAll('i[data-ic]');
  for (var i = 0; i < els.length; i++) { els[i].outerHTML = icon(els[i].getAttribute('data-ic')); }
}
function go(t) {
  if (tab === t) return;
  tab = t; $view.className = 'anim'; render(); window.scrollTo(0, 0);
  clearTimeout(go._t); go._t = setTimeout(function () { $view.className = ''; }, 700);
}
function toast(msg) {
  var t = document.getElementById('toast'); t.textContent = msg; t.className = 'show';
  clearTimeout(toast._t); toast._t = setTimeout(function () { t.className = ''; }, 2200);
}
function vibrate() { try { if (navigator.vibrate) navigator.vibrate(12); } catch (e) { } }

/* sheet */
var sheetOpen = false, sheetCb = null;
function resetSheetDrag() { var sh = document.getElementById('sheet'); sh.style.transition = ''; sh.style.transform = ''; }
function openSheet(html, onClose) {
  var sh = document.getElementById('sheet');
  resetSheetDrag();
  /* a close button on every sheet, so it can always be closed with one tap */
  sh.innerHTML = '<div class="grab"></div><button class="shx" data-act="close" aria-label="Close">' + icon('close') + '</button>' + html;
  fillIcons(sh);
  sh.scrollTop = 0;
  document.getElementById('sheetwrap').className = 'open';
  if (!sheetOpen) { try { history.pushState({ sheet: 1 }, ''); } catch (e) { } }
  sheetOpen = true; sheetCb = onClose || null;
}
function closeSheet(fromPop) {
  if (!sheetOpen) return;
  sheetOpen = false;
  resetSheetDrag();
  document.getElementById('sheetwrap').className = '';
  var cb = sheetCb; sheetCb = null; if (cb) cb();
  if (!fromPop) { try { history.back(); } catch (e) { } }
}
window.addEventListener('popstate', function () { if (sheetOpen) closeSheet(true); });
document.getElementById('scrim').addEventListener('click', function () { closeSheet(); });
/* swipe down to close.
   The old version let the WebView take over the gesture (touchcancel), which left the sheet stuck half way. */
(function () {
  var sh = document.getElementById('sheet'), y0 = null, dy = 0, t0 = 0, dragging = false;
  sh.addEventListener('touchstart', function (e) {
    var t = e.target;
    /* do not start a drag from text fields or sideways scrolling chips */
    if (sh.scrollTop > 0 || (t.closest && t.closest('input,textarea,select,.chips.scroll'))) { y0 = null; return; }
    y0 = e.touches[0].clientY; dy = 0; t0 = Date.now(); dragging = false;
  }, { passive: true });
  sh.addEventListener('touchmove', function (e) {
    if (y0 === null) return;
    dy = e.touches[0].clientY - y0;
    if (dy > 6 && sh.scrollTop <= 0) {
      dragging = true;
      if (e.cancelable) e.preventDefault(); /* keep the gesture ours */
      sh.style.transition = 'none'; sh.style.transform = 'translateY(' + dy + 'px)';
    } else if (!dragging) { y0 = null; resetSheetDrag(); } /* scrolling up: normal scroll */
  }, { passive: false });
  function end() {
    if (y0 === null) return;
    var fast = dy > 40 && Date.now() - t0 < 250;
    var shut = dragging && (dy > 90 || fast);
    y0 = null; dragging = false;
    resetSheetDrag();
    if (shut) closeSheet();
  }
  sh.addEventListener('touchend', end);
  sh.addEventListener('touchcancel', end);
})();

/* Android back button */
window.dbBack = function () {
  if (sheetOpen) { closeSheet(); return 'ok'; }
  if (tab !== 'home') { go('home'); return 'ok'; }
  return 'exit';
};

/* ---------- Home ---------- */
function ch(ic, cls, title, meta) { return '<div class="ch"><span class="chi ' + cls + '">' + icon(ic) + '</span><b>' + title + '</b>' + (meta ? '<small>' + meta + '</small>' : '') + '</div>'; }
function stat(k, v, cls) { return '<div class="st"><div class="k">' + k + '</div><div class="v ' + (cls || '') + '">' + v + '</div></div>'; }
function vHome() {
  var t = today(), st = S.settings;
  var d = sum(t, t), ws = weekStart(t), w = sum(ws, t), m = sum(monthStart(t), t);
  var dt = pd(t), hr = new Date().getHours(); /* dt is your work day (it starts at 04:00) */
  var h = '<div class="top"><div><div class="sub">' + WDL[dt.getDay()] + ', ' + dt.getDate() + ' ' + MONL[dt.getMonth()] + '</div><h1>' + (hr < 5 ? 'Good night' : hr < 12 ? 'Good morning' : hr < 18 ? 'Good afternoon' : 'Good evening') + '</h1></div>' +
    '<button class="iconbtn" data-act="settings" aria-label="Settings"><i data-ic="gear"></i></button></div>';

  var nEnt = S.income.length + S.expenses.length;
  if (nEnt >= 10 && (!st.lastBackup || dayDiff(st.lastBackup, t) >= 14)) h += '<button class="note warn rowbtn" data-act="backup">' + icon('download') + '<span><b>Save a backup</b><br><span class="tiny">' + (st.lastBackup ? 'Last backup ' + dayDiff(st.lastBackup, t) + ' days ago.' : 'You have no backup yet.') + ' Tap to save one.</span></span></button>';

  /* today: a simple end-of-day checklist */
  var todayInc = S.income.filter(function (x) { return x.date === t; });
  var todayExp = S.expenses.filter(function (x) { return x.date === t; });
  var expT = todayExp.reduce(function (s, x) { return s + num(x.amount); }, 0);
  h += '<div class="card hero"><div class="row"><span class="eyebrow">Today</span>' + (d.hours ? '<span class="pill g">' + hrs(d.hours) + '</span>' : '') + '</div>';
  if (todayInc.length) {
    h += '<div class="big">' + bigMoney(d.gross) + '</div><div class="small mut">Total in the Uber app</div>' +
      '<div class="stats3">' + stat('Cash in hand', money0(d.cash)) + stat('Costs today', expT ? money0(expT) : '-') + stat('Per hour', d.hours ? money(d.gross / d.hours, 0) : '-') + '</div>';
  } else h += '<div class="small mut" style="margin:6px 0 2px">Nothing added for today yet.</div>';
  h += '<div class="steps">' +
    step(todayInc.length > 0, '1. Uber total and cash', todayInc.length ? money0(d.gross) + ' total, ' + money0(d.cash) + ' of it in cash' : 'Type the total the Uber app shows for today, and how much of it was cash', todayInc.length ? 'editInc' : 'addInc', todayInc.length ? todayInc[todayInc.length - 1].id : '', todayInc.length ? 'Edit' : 'Add') +
    step(todayExp.length > 0, '2. Fuel or other costs', todayExp.length ? todayExp.length + (todayExp.length === 1 ? ' cost, ' : ' costs, ') + money0(expT) + '. Tap one to change it.' : 'Only if you filled up or paid for something today', '', '', '') +
    '</div>' +
    (todayExp.length ? '<div class="wcosts">' + todayExp.map(function (e) {
      var c = CATS[e.cat] || CATS.other;
      return '<button class="wcost" data-act="editExp" data-id="' + e.id + '">' + icon(c.i) + c.n + ' <b>-' + money0(num(e.amount)) + '</b>' + icon('edit') + '</button>';
    }).join('') + '</div>' : '') +
    '<div class="qa"><button data-act="addInc">' + icon('coins') + 'Earnings</button><button data-act="addFuel">' + icon('fuel') + 'Fuel</button><button data-act="addExp">' + icon('wallet') + 'Expense</button></div></div>';

  /* this week: earnings minus every cost = net */
  var WB = weekBreak(ws);
  h += '<div class="card">' + ch('week', 'b', 'This week', shortRange(ws, addD(ws, 6))) +
    '<ul class="wf">' + WB.L.map(function (l) { return li(l[0], l[1], l[2]); }).join('') + li('Net (yours)', WB.net, 'tot final') + '</ul>' +
    '<div class="grid2" style="margin-top:12px">' + mini('Cash in hand', money0(WB.W.cash)) + mini('Fleet sends ' + payLabel(paydayOf(ws), true), money0(WB.W.expected), WB.W.expected < 0 ? 'neg' : '') + '</div>' +
    '<div class="tiny mut" style="margin-top:8px">Cash in hand is part of the total, not extra. Fleet sends = total - cash - car rent - fleet fee - fuel on the card.</div>' +
    weekBars(ws) + '<button class="btn block" data-tab="week" style="margin-top:12px">' + icon('edit') + 'Open the week and edit days</button></div>';

  h += payoutCard();
  h += limitCard();

  /* month */
  h += '<div class="card">' + ch('month', 'g', MONL[dt.getMonth()], m.days + (m.days === 1 ? ' work day' : ' work days')) +
    '<div class="stats3">' + stat('Earned', money0(m.gross)) + stat('Costs', money0(m.work + m.partner + m.tax)) + stat('Net', money0(m.net), m.net < 0 ? 'neg' : 'pos') + '</div></div>';

  /* recent */
  var rec = entries().slice(0, 5);
  if (rec.length) {
    h += '<div class="row sect"><b>Recent</b><button class="small link" data-tab="history">See all</button></div><div class="group">' + rec.map(itemHtml).join('') + '</div>';
  }
  return h;
}
function step(isDone, title, sub, act, id, label) {
  return '<div class="stp' + (isDone ? ' ok' : '') + '"><span class="sti">' + icon(isDone ? 'check' : 'dots') + '</span><span class="mid"><b>' + title + '</b><small>' + sub + '</small></span>' +
    (act ? '<button class="btn sm' + (isDone ? '' : ' pri') + '" data-act="' + act + '"' + (id ? ' data-id="' + id + '"' : '') + '>' + label + '</button>' : '') + '</div>';
}
/* One week from Monday wk: the Uber total, every cost, and the net that is yours. */
function weekBreak(wk) {
  var W = weekInfo(wk), st = S.settings, L = [], tax = W.gross * num(st.taxPct) / 100, fees = 0;
  L.push(['Earned (Uber total)', W.gross, 'tot']);
  if (W.typed) { L.push(['What the fleet took', -W.fleet]); fees = W.fleet; }
  else {
    if (W.partner) L.push(['Fleet fee ' + fmtN(num(st.partnerPct), 1) + '%', -W.partner]);
    var g = {}, order = [];
    W.items.forEach(function (e) { var n = e.name || (CATS[e.cat] || CATS.other).n; if (!(n in g)) { g[n] = 0; order.push(n); } g[n] += e.amount; });
    order.forEach(function (n) { L.push([esc(n), -g[n]]); });
    fees = W.partner + W.fixed;
  }
  if (W.fuel) L.push(['Fuel (fleet card)', -W.fuel]);
  if (tax) L.push(['Tax / ZUS', -tax]);
  if (W.own) L.push(['Other costs you paid', -W.own]);
  return { W: W, L: L, tax: tax, net: W.gross - fees - W.fuel - tax - W.own };
}
function mini(k, v, cls) { return '<div class="mini"><div class="k">' + k + '</div><div class="v ' + (cls || '') + '">' + v + '</div></div>'; }
/* seven small bars for the days of a week */
function weekBars(ws) {
  var t = today(), vals = [], max = 0;
  for (var i = 0; i < 7; i++) { var d = addD(ws, i), g = d > t ? 0 : sum(d, d).gross; vals.push({ d: d, g: g }); max = Math.max(max, g); }
  return '<div class="wbars">' + vals.map(function (v) {
    var h = max ? Math.max(v.g ? 8 : 0, v.g / max * 100) : 0;
    return '<div class="wb' + (v.d === t ? ' now' : '') + (v.d > t ? ' fut' : '') + '"><div class="col"><div style="height:' + h + '%"></div></div><span>' + WD[pd(v.d).getDay()].charAt(0) + '</span></div>';
  }).join('') + '</div>';
}
/* Home card: what the fleet sends */
function payoutCard() {
  var t = today(), ws = weekStart(t), lw = addD(ws, -7), L = weekInfo(lw), lp = payoutOf(lw);
  if (!S.payouts.length && !L.n) return '';
  var pdL = paydayOf(lw), h = '<div class="card" id="payCard">' + ch('bank', 'g', 'Last week payout', shortRange(lw, addD(lw, 6)));
  if (lp) {
    var dw = diffWords(num(lp.received) - L.expected);
    h += '<div class="row" style="align-items:flex-end"><div><div class="eyebrow">Fleet sent</div><div class="big md">' + bigMoney(num(lp.received), 0) + '</div></div>' +
      '<button class="btn sm" data-act="editPay" data-id="' + lp.id + '">' + icon('edit') + 'Edit</button></div>' +
      '<div class="dw ' + dw.c + '">' + icon(dw.i) + '<span>' + dw.t + '</span></div>' + haveList(L, num(lp.received));
  } else {
    var when = t < pdL ? 'Expected on ' + payLabel(pdL) : t === pdL ? 'Payday is today' : 'Payday was ' + payLabel(pdL) + '. Did the money come?';
    h += '<div class="row" style="align-items:flex-end"><div><div class="eyebrow">Fleet should send</div><div class="big md ' + (L.expected < 0 ? 'neg' : '') + '">' + bigMoney(L.expected, 0) + '</div></div>' +
      '<button class="btn sm pri" data-act="addPay" data-week="' + lw + '">' + icon('plus') + 'Add payout</button></div>' +
      '<div class="tiny mut" style="margin-top:4px">' + when + '. When it comes, tap Add payout and type what they sent.' + (L.expected < 0 ? ' Your cash is more than the payout: you may owe the fleet.' : '') + '</div>';
  }
  return h + '</div>';
}
/* what you really have from a week: payout + cash in hand - costs you paid yourself */
function haveList(W, received) {
  var have = received + W.cash, keep = have - W.own;
  return '<ul class="wf" style="margin-top:10px">' + li('Fleet sent', received) + li('Cash from riders (in your pocket)', W.cash) + li('You got', have, 'tot') +
    (W.own ? li('Costs you paid yourself', -W.own) + li('You actually have', keep, 'tot final') : '') + '</ul>';
}
function payLabel(d, short) { var x = pd(d); return (short ? WD : WDL)[x.getDay()] + ' ' + x.getDate() + (short ? '' : ' ' + MON[x.getMonth()]); }

/* ---------- Week: all 7 days on one page, each day editable ---------- */
function weekOf() { return addD(weekStart(today()), 7 * (ui.wkOff || 0)); }
function dayInc(d) { return S.income.filter(function (x) { return x.date === d; }); }
function vWeek() {
  var t = today(), ws = weekOf(), we = addD(ws, 6), off = ui.wkOff || 0;
  var label = off === 0 ? 'This week' : off === -1 ? 'Last week' : shortRange(ws, we);
  var h = '<div class="top"><div><h1>Week</h1><div class="sub">Mon ' + pd(ws).getDate() + ' ' + MON[pd(ws).getMonth()] + ' 04:00 to Mon ' + pd(addD(ws, 7)).getDate() + ' ' + MON[pd(addD(ws, 7)).getMonth()] + ' 04:00</div></div></div>';
  h += '<div class="pager"><button class="iconbtn" data-act="wkPrev" aria-label="Week before">' + icon('left') + '</button><b>' + label + '</b><button class="iconbtn" data-act="wkNext" aria-label="Week after"' + (off >= 0 ? ' style="opacity:.3" disabled' : '') + '>' + icon('right') + '</button></div>';
  h += '<div id="wkSum">' + weekSumHtml(ws) + '</div>';
  /* costs belong to the week: add fuel or anything else whenever you pay, it comes off the week's total */
  var wexp = S.expenses.filter(function (e) { return e.date >= ws && e.date <= we; }).sort(function (a, b) { return a.date < b.date ? 1 : a.date > b.date ? -1 : (b.ts || 0) - (a.ts || 0); });
  var wtot = wexp.reduce(function (s, e) { return s + num(e.amount); }, 0);
  h += '<div class="sect row"><b>Costs this week</b>' + (wtot ? '<span class="neg small">-' + money0(wtot) + '</span>' : '') + '</div>' +
    '<div class="grid2" style="margin-bottom:10px"><button class="btn pri" data-act="addFuelWk">' + icon('fuel') + 'Add fuel</button><button class="btn" data-act="addExpWk">' + icon('wallet') + 'Add expense</button></div>';
  if (wexp.length) h += '<div class="group">' + wexp.map(function (e) { return itemHtml({ k: 'exp', d: e }); }).join('') + '</div><div class="tiny mut" style="margin:6px 4px 0">Tap a cost to change or delete it.</div>';
  else h += '<div class="tiny mut" style="margin:0 4px">No costs yet this week. Car rent and fleet fee are added by themselves.</div>';
  h += '<div class="sect row"><b>Days</b><span class="tiny mut">Type the Uber total and the cash for each day</span></div><div class="wdays">';
  for (var i = 0; i < 7; i++) {
    var d = addD(ws, i), inc = dayInc(d), fut = d > t;
    h += '<div class="wday' + (d === t ? ' now' : '') + (fut ? ' fut' : '') + '"><div class="wdh"><b>' + WDL[pd(d).getDay()] + '</b><small>' + pd(d).getDate() + ' ' + MON[pd(d).getMonth()] + '</small>' + (d === t ? '<span class="pill g">Today</span>' : '') + '</div>';
    if (inc.length <= 1 && (!inc.length || daysOf(inc[0]) === 1)) {
      var x = inc[0] || {};
      h += '<div class="wdin"><label><span>Uber total</span><input class="inp" inputmode="decimal" placeholder="0" data-wday="' + d + '" data-f="amount" value="' + (num(x.amount) || '') + '"' + (fut ? ' disabled' : '') + '></label>' +
        '<label><span>Of it cash</span><input class="inp" inputmode="decimal" placeholder="0" data-wday="' + d + '" data-f="cash" value="' + (num(x.cash) || '') + '"' + (fut ? ' disabled' : '') + '></label></div>';
    } else {
      h += '<div class="small mut" style="margin:4px 0">Several entries this day:</div>' + inc.map(function (y) {
        return '<button class="wcost pos" data-act="editInc" data-id="' + y.id + '">' + esc(y.platform || 'Uber') + (daysOf(y) > 1 ? ' (' + daysOf(y) + ' days)' : '') + ' ' + money0(grossOf(y)) + (num(y.cash) ? ', cash ' + money0(num(y.cash)) : '') + '</button>';
      }).join('');
    }
    h += '</div>';
  }
  h += '</div>';
  return h;
}
/* the week's summary, payout included; refreshed without redrawing the inputs */
function weekSumHtml(ws) {
  var WB = weekBreak(ws), t = today(), past = addD(ws, 6) < t, p = payoutOf(ws);
  var h = '<div class="card"><ul class="wf">' + WB.L.map(function (l) { return li(l[0], l[1], l[2]); }).join('') + li('Net (yours)', WB.net, 'tot final') + '</ul>' +
    '<div class="grid2" style="margin-top:12px">' + mini('Cash in hand', money0(WB.W.cash)) + mini('Fleet should send', money0(WB.W.expected), WB.W.expected < 0 ? 'neg' : '') + '</div>';
  if (p) {
    var dw = diffWords(num(p.received) - WB.W.expected);
    h += '<div class="dw ' + dw.c + '" style="margin-top:12px">' + icon(dw.i) + '<span>Fleet sent ' + money0(num(p.received)) + '. ' + dw.t + '</span></div>' + haveList(WB.W, num(p.received)) +
      '<button class="btn block" data-act="editPay" data-id="' + p.id + '" style="margin-top:10px">' + icon('edit') + 'Edit payout</button>';
  } else if (past) h += '<button class="btn pri block" data-act="addPay" data-week="' + ws + '" style="margin-top:12px">' + icon('plus') + 'Add what the fleet sent</button>';
  else h += '<div class="tiny mut" style="margin-top:8px">Paid on ' + payLabel(paydayOf(ws)) + '.</div>';
  return h + '</div>';
}
/* save one field of a day typed on the Week page */
function saveDayField(d, f, v) {
  var inc = dayInc(d);
  if (inc.length > 1 || (inc.length === 1 && daysOf(inc[0]) > 1)) return;
  var x = inc[0], n = num(v);
  if (!x) {
    if (!n) return;
    x = { id: uid(), ts: Date.now(), platform: apps()[0], date: d, amount: 0, cash: 0, tips: 0, bonus: 0, trips: 0, hours: 0, km: 0, note: '' };
    S.income.push(x);
  }
  x[f] = n;
  if (num(x.cash) > num(x.amount) && num(x.amount) > 0) toast('Cash is part of the total, so it should not be more than the total');
  /* both empty and nothing else on it: remove the day */
  if (!num(x.amount) && !num(x.cash) && !num(x.trips) && !num(x.hours) && !num(x.km) && !num(x.tips) && !x.note) del(S.income, x.id);
  save();
  var box = document.getElementById('wkSum'); if (box) { box.innerHTML = weekSumHtml(weekOf()); fillIcons(box); }
}

/* ---------- History ---------- */
function entries() {
  var a = S.income.map(function (x) { return { k: 'inc', d: x }; }).concat(S.expenses.map(function (x) { return { k: 'exp', d: x }; }));
  /* what the fleet took, typed on a payout, shows as a partner fee on the week's Sunday */
  S.payouts.forEach(function (p) { if (hasFleet(p) && p.fleet) a.push({ k: 'fee', d: { id: p.id, date: fleetDate(p), amount: p.fleet, ts: 0, week: p.week } }); });
  a.sort(function (x, y) { return x.d.date < y.d.date ? 1 : x.d.date > y.d.date ? -1 : (y.d.ts || 0) - (x.d.ts || 0); });
  return a;
}
function itemHtml(e) {
  var x = e.d;
  if (e.k === 'inc') {
    var bits = [];
    if (num(x.trips)) bits.push(num(x.trips) + ' trips');
    if (num(x.hours)) bits.push(hrs(num(x.hours)));
    if (num(x.km)) bits.push(fmtN(num(x.km), 0) + ' km');
    if (num(x.cash)) bits.push('of it cash ' + money0(num(x.cash)));
    if (num(x.tips)) bits.push('tips ' + money0(num(x.tips)));
    if (daysOf(x) > 1) bits.push(daysOf(x) + ' days');
    if (x.note) bits.push(esc(x.note));
    return '<button class="item" data-act="editInc" data-id="' + x.id + '"><span class="ic g">' + icon('coins') + '</span><span class="mid"><div class="t1">' + esc(x.platform || 'Uber') + ' earnings</div><div class="t2">' + (bits.join(' · ') || fmtDate(x.date)) + '</div></span><span class="amt pos">+' + money(grossOf(x)) + '</span></button>';
  }
  if (e.k === 'fee') return '<button class="item" data-act="editPay" data-id="' + x.id + '"><span class="ic r">' + icon('users') + '</span><span class="mid"><div class="t1">Fleet fee</div><div class="t2">Fleet took it, week ' + shortRange(x.week, x.date) + '</div></span><span class="amt neg">-' + money(num(x.amount)) + '</span></button>';
  var c = CATS[x.cat] || CATS.other, b2 = [];
  if (x.liters) b2.push(fmtN(num(x.liters)) + ' L');
  if (x.liters && num(x.amount)) b2.push(money(num(x.amount) / num(x.liters)) + '/L');
  if (x.odo) b2.push(fmtN(num(x.odo), 0) + ' km on clock');
  if (x.cat === 'fuel') b2.unshift(fuelCard(x) ? 'fleet card' : 'paid myself');
  if (x.note) b2.push(esc(x.note));
  return '<button class="item" data-act="editExp" data-id="' + x.id + '"><span class="ic ' + (c.w ? 'r' : 'b') + '">' + icon(c.i) + '</span><span class="mid"><div class="t1">' + c.n + '</div><div class="t2">' + (b2.join(' · ') || fmtDate(x.date)) + '</div></span><span class="amt neg">-' + money(num(x.amount)) + '</span></button>';
}
function vHistory() {
  var h = '<div class="top"><div><h1>History</h1><div class="sub">Tap an entry to change or delete it</div></div></div>';
  h += '<div class="seg tabs">' + [['all', 'All'], ['inc', 'Earned'], ['exp', 'Costs'], ['pay', 'Payouts'], ['rec', 'Regular']].map(function (x) { return '<button data-hist="' + x[0] + '" class="' + (ui.hist === x[0] ? 'on' : '') + '">' + x[1] + '</button>'; }).join('') + '</div>';
  if (ui.hist === 'rec') return h + vRecurring();
  if (ui.hist === 'pay') return h + vPayouts();
  var list = entries().filter(function (e) { return ui.hist === 'all' || e.k === ui.hist || (ui.hist === 'exp' && e.k === 'fee'); });
  if (!list.length) return h + '<div class="empty">' + icon('list') + '<div>Nothing here yet.<br>Tap the green + to add your first entry.</div></div>';
  var shown = list.slice(0, ui.histN), cur = '';
  shown.forEach(function (e) {
    if (e.d.date !== cur) {
      if (cur) h += '</div>';
      cur = e.d.date;
      var s = sum(cur, cur), out = s.workVar + s.livingVar + s.fleet;
      h += '<div class="dayhead"><span>' + fmtDate(cur, true) + '</span><span>' + (s.gross ? '<span class="pos">+' + money(s.gross) + '</span>' : '') + (out ? ' <span class="neg">-' + money(out) + '</span>' : '') + '</span></div><div class="group">';
    }
    h += itemHtml(e);
  });
  if (cur) h += '</div>';
  if (list.length > ui.histN) h += '<button class="btn block" data-act="more" style="margin-top:8px">Show more</button>';
  return h;
}
function vRecurring() {
  var h = '<div class="note">Regular costs are counted automatically on their day (for example car rent every Monday, room rent on the 1st). Do not add them again as expenses.</div>';
  if (!S.recurring.length) h += '<div class="empty">' + icon('repeat') + '<div>No regular costs yet.</div></div>';
  else h += '<div class="group">';
  S.recurring.forEach(function (r) {
    var c = CATS[r.cat] || CATS.other;
    var when = r.every === 'day' ? 'Every day' : r.every === 'week' ? 'Every ' + WDL[+r.day] : 'Every month on day ' + r.day;
    h += '<button class="item" style="width:100%;text-align:left;' + (r.paused ? 'opacity:.5' : '') + '" data-act="editRec" data-id="' + r.id + '"><span class="ic ' + (c.w ? 'r' : 'b') + '">' + icon(c.i) + '</span><span class="mid"><div class="t1">' + esc(r.name || c.n) + '</div><div class="t2">' + when + (r.paused ? ' · paused' : '') + (r.fleet || r.cat === 'partner' ? ' · fleet takes it' : '') + '</div></span><span class="amt">' + money(num(r.amount)) + '</span></button>';
  });
  if (S.recurring.length) h += '</div>';
  var wk = recurPerWeek(true) + recurPerWeek(false);
  if (S.recurring.length) h += '<div class="tiny mut" style="margin:8px 4px">Together about ' + money0(wk) + ' a week, ' + money0(wk * 52 / 12) + ' a month.</div>';
  return h + '<button class="btn pri block" data-act="addRec" style="margin-top:8px">' + icon('plus') + 'Add regular cost</button>';
}

function vPayouts() {
  var h = '<div class="note">Write down what the fleet sends you each week. The app checks it against your earnings, cash and fees. Payouts are not extra income.</div>';
  var cur = weekStart(today()), miss = [];
  for (var i = 1; i <= 6; i++) { var wk = addD(cur, -7 * i); if (!payoutOf(wk) && weekInfo(wk).n) miss.push(wk); }
  if (miss.length) h += '<div class="dayhead"><span>Not added yet</span></div><div class="group">' + miss.map(function (wk) {
    var W = weekGuess(wk);
    return '<button class="item" data-act="addPay" data-week="' + wk + '"><span class="ic a">' + icon('cal') + '</span><span class="mid"><div class="t1">Week ' + shortRange(wk, addD(wk, 6)) + '</div><div class="t2">Expected about ' + money0(W.expected) + ', payday ' + payLabel(paydayOf(wk), true) + ' ' + MON[pd(paydayOf(wk)).getMonth()] + '</div></span><span class="amt" style="color:var(--blue)">Add</span></button>';
  }).join('') + '</div>';
  var list = S.payouts.slice().sort(function (a, b) { return a.week < b.week ? 1 : -1; });
  if (list.length) h += '<div class="dayhead"><span>Received</span><span class="pos">' + money0(list.reduce(function (t, p) { return t + num(p.received); }, 0)) + '</span></div><div class="group">' + list.map(function (p) {
    var W = weekInfo(p.week), dw = diffWords(num(p.received) - W.expected);
    return '<button class="item" data-act="editPay" data-id="' + p.id + '"><span class="ic g">' + icon('bank') + '</span><span class="mid"><div class="t1">Week ' + shortRange(p.week, addD(p.week, 6)) + '</div><div class="t2 wrap ' + dw.c + '">' + dw.t + '</div></span><span class="amt">' + money(num(p.received)) + '</span></button>';
  }).join('') + '</div>';
  else if (!miss.length) h += '<div class="empty">' + icon('bank') + '<div>No payouts yet.</div></div>';
  return h + '<button class="btn pri block" data-act="addPay" style="margin-top:12px">' + icon('plus') + 'Add fleet payout</button>';
}

/* ---------- Stats ---------- */
function period() {
  var t = today(), a, b, label;
  if (ui.per === 'week') { a = addD(weekStart(t), 7 * ui.off); b = addD(a, 6); label = pd(a).getDate() + ' ' + MON[pd(a).getMonth()] + ' - ' + pd(b).getDate() + ' ' + MON[pd(b).getMonth()]; if (ui.off === 0) label = 'This week'; if (ui.off === -1) label = 'Last week'; }
  else if (ui.per === 'month') { var d = new Date(); d = new Date(d.getFullYear(), d.getMonth() + ui.off, 1); a = ds(d); b = monthEnd(a); label = MONL[d.getMonth()] + ' ' + d.getFullYear(); }
  else if (ui.per === 'year') { var y = new Date().getFullYear() + ui.off; a = y + '-01-01'; b = y + '-12-31'; label = String(y); }
  else { var all = S.income.map(function (x) { return x.date; }).concat(S.expenses.map(function (x) { return x.date; })).sort(); a = all[0] || t; b = t; label = 'All time'; }
  return { a: a, b: b, label: label };
}
function vStats() {
  var P = period(), t = today();
  var end = P.b > t ? t : P.b; // regular costs only up to today
  var r = sum(P.a, end < P.a ? P.a : end);
  var h = '<div class="top"><div><h1>Stats</h1><div class="sub">Where the money comes from and goes</div></div><button class="btn sm" data-tab="plan">' + icon('target') + 'Plan</button></div>';
  h += '<div class="seg">' + ['week', 'month', 'year', 'all'].map(function (p) { return '<button data-per="' + p + '" class="' + (ui.per === p ? 'on' : '') + '">' + { week: 'Week', month: 'Month', year: 'Year', all: 'All' }[p] + '</button>'; }).join('') + '</div>';
  h += '<div class="pager">' + (ui.per !== 'all' ? '<button class="iconbtn" data-act="prev">' + icon('left') + '</button>' : '<span></span>') + '<b>' + P.label + '</b>' + (ui.per !== 'all' ? '<button class="iconbtn" data-act="next" ' + (ui.off >= 0 ? 'style="opacity:.3" disabled' : '') + '>' + icon('right') + '</button>' : '<span></span>') + '</div>';

  /* breakdown */
  h += '<div class="card"><h3>From earnings to your pocket</h3><ul class="wf">';
  h += li('Earned (Uber total)', r.gross, 'tot');
  if (num(S.settings.partnerPct)) h += li('Fleet fee (' + fmtN(num(S.settings.partnerPct), 1) + '%)', -r.partner);
  if (num(S.settings.taxPct)) h += li('Tax / ZUS (' + fmtN(num(S.settings.taxPct), 1) + '%)', -r.tax);
  Object.keys(r.cats).sort(function (x, y) { return r.cats[y] - r.cats[x]; }).forEach(function (c) { h += li((CATS[c] || CATS.other).n, -r.cats[c]); });
  h += li('Net (yours)', r.net, 'tot final') + '</ul>';
  if (r.cash) h += '<div class="tiny mut" style="margin-top:8px">' + money0(r.cash) + ' of the total came as cash from riders.</div>';
  if (r.gross > 0) h += '<div class="tiny mut" style="margin-top:4px">You keep ' + fmtN(pct(Math.max(0, r.net), r.gross), 0) + '% of what you earn.</div>';
  h += '</div>';

  /* chart */
  h += '<div class="card"><h3>' + (ui.per === 'year' || ui.per === 'all' ? 'By month' : 'By day') + ' <small class="mut legend"><i class="lg g"></i>earned <i class="lg r"></i>' + (ui.per === 'year' || ui.per === 'all' ? 'work costs' : 'costs') + '</small></h3>' + barChart(P) + '</div>';

  /* rates */
  h += '<div class="card"><h3>Rates</h3><div class="grid3">' +
    mini('Work days', r.days) + mini('Hours', r.hours ? (r.hours >= 100 ? fmtN(r.hours, 0) + ' h' : hrs(r.hours)) : '-') + mini('Trips', r.trips || '-') +
    mini('Per day', r.days ? money0(r.gross / r.days) : '-') + mini('Per hour', r.hours ? money(r.gross / r.hours, 0) : '-') + mini('Net / hour', r.hours ? money(r.net / r.hours, 0) : '-') +
    mini('Per trip', r.trips ? money(r.gross / r.trips) : '-') + mini('Per km', r.km ? money(r.gross / r.km) : '-') + mini('Fuel / km', r.km && r.fuel ? money(r.fuel / r.km) : '-') +
    '</div>' + (r.sesH ? '<div class="tiny mut" style="margin-top:8px">Hours include ' + hrs(r.sesH) + ' from your Go online times, for days with no hours typed.</div>' : '') + (r.gross && r.fuel ? '<div class="tiny mut" style="margin-top:8px">Fuel takes ' + fmtN(r.fuel / r.gross * 100, 0) + '% of your earnings.</div>' : '') + fuelEconomy(P.a, P.b) + '</div>';

  /* where money goes */
  var cats = Object.keys(r.cats).sort(function (x, y) { return r.cats[y] - r.cats[x]; });
  if (cats.length) {
    var tot = r.work + r.living;
    h += '<div class="card"><h3>Where the money goes</h3>' + cats.map(function (c) {
      var cc = CATS[c] || CATS.other;
      return '<div class="hb"><div class="row"><span>' + cc.n + '</span><b>' + money0(r.cats[c]) + ' <span class="mut tiny">' + fmtN(pct(r.cats[c], tot), 0) + '%</span></b></div><div class="bar' + (cc.w ? '' : ' amber') + '"><div style="width:' + pct(r.cats[c], cats.length ? r.cats[cats[0]] : 1) + '%;' + (cc.w ? 'background:var(--red)' : '') + '"></div></div></div>';
    }).join('') + '</div>';
  }

  /* platforms */
  var pl = Object.keys(r.plat);
  if (pl.length > 1) {
    h += '<div class="card"><h3>By app</h3>' + pl.sort(function (x, y) { return r.plat[y] - r.plat[x]; }).map(function (p) {
      return '<div class="hb"><div class="row"><span>' + esc(p) + '</span><b>' + money0(r.plat[p]) + '</b></div><div class="bar"><div style="width:' + pct(r.plat[p], r.gross) + '%"></div></div></div>';
    }).join('') + '</div>';
  }

  /* best days */
  h += weekdayCard();
  h += monthsCard();
  return h;
}
function li(k, v, cls) { return '<li class="' + (cls || '') + '"><span' + (cls ? '' : ' class="m"') + '>' + k + '</span><span class="' + (v < 0 && !cls ? '' : v < 0 ? 'neg' : cls ? 'pos' : '') + '">' + (v < 0 && !cls ? '- ' + money(-v) : money(v)) + '</span></li>'; }

function niceMax(v) { if (v <= 0) return 100; var e = Math.pow(10, Math.floor(Math.log(v) / Math.LN10)), f = v / e; var st = [1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10]; for (var i = 0; i < st.length; i++) if (f <= st[i]) return st[i] * e; return 10 * e; }
function shortN(v) { return v >= 1000 ? fmtN(v / 1000, v >= 10000 ? 0 : 1).replace(/,0$/, '') + 'k' : fmtN(v, 0); }
function barChart(P) {
  var t = today(), buckets = [], monthly = ui.per === 'year' || ui.per === 'all';
  if (monthly) {
    var d = pd(P.a); d = new Date(d.getFullYear(), d.getMonth(), 1);
    var endD = pd(P.b > t ? t : P.b);
    if (ui.per === 'year') endD = pd(P.b);
    while (d <= endD && buckets.length < 36) {
      var a = ds(d), b = monthEnd(a), r = a > t ? { gross: 0, work: 0 } : sum(a, b > t ? t : b);
      buckets.push({ l: MON[d.getMonth()].charAt(0), g: r.gross, c: r.work, k: MON[d.getMonth()] + ' ' + d.getFullYear(), now: a === monthStart(t), fut: a > t });
      d = new Date(d.getFullYear(), d.getMonth() + 1, 1);
    }
  } else {
    for (var s = P.a; s <= P.b; s = addD(s, 1)) {
      var rr = s > t ? { gross: 0, workVar: 0 } : sum(s, s);
      buckets.push({ l: ui.per === 'week' ? WD[pd(s).getDay()] : (pd(s).getDate() % 5 === 1 ? String(pd(s).getDate()) : ''), g: rr.gross, c: rr.workVar, k: fmtDate(s), now: s === t, fut: s > t });
    }
  }
  var max = 0, tot = 0, cnt = 0; buckets.forEach(function (b) { max = Math.max(max, b.g, b.c); if (b.g) { tot += b.g; cnt++; } });
  if (!max) return '<div class="empty" style="padding:24px">' + icon('chart') + '<div>No data for this period.</div></div>';
  var top = niceMax(max), L = 28, W = 332, H = 150, n = buckets.length, bw = (W - L) / n, gap = Math.max(1, bw * (n > 20 ? 0.22 : 0.3));
  var svg = '<svg class="chart" viewBox="0 0 ' + W + ' ' + (H + 16) + '">';
  for (var g = 0; g <= 2; g++) {
    var yv = top * g / 2, y = H - yv / top * (H - 6);
    svg += '<line x1="' + L + '" x2="' + W + '" y1="' + y + '" y2="' + y + '" class="gl"/><text x="' + (L - 5) + '" y="' + (y + 3) + '" text-anchor="end">' + shortN(yv) + '</text>';
  }
  buckets.forEach(function (b, i) {
    var w = Math.min(bw - gap, 30), x = L + i * bw + (bw - w) / 2, gh = b.g / top * (H - 6), chh = b.c / top * (H - 6), rx = Math.min(4, w / 2.5);
    if (b.fut) { svg += '<rect x="' + x + '" y="' + (H - 3) + '" width="' + w + '" height="3" rx="1.5" class="fut"/>'; }
    if (gh > 0) svg += '<rect x="' + x + '" y="' + (H - gh) + '" width="' + w + '" height="' + gh + '" rx="' + rx + '" class="bg' + (b.now ? ' now' : '') + '"><title>' + b.k + ': ' + money0(b.g) + '</title></rect>';
    if (chh > 0) { var cw = Math.max(2, w * 0.42); svg += '<rect x="' + (x + (w - cw) / 2) + '" y="' + (H - chh) + '" width="' + cw + '" height="' + chh + '" rx="' + Math.min(2, cw / 2) + '" class="bc"><title>' + b.k + ': -' + money0(b.c) + '</title></rect>'; }
    if (b.l) svg += '<text x="' + (L + i * bw + bw / 2) + '" y="' + (H + 13) + '" text-anchor="middle"' + (b.now ? ' class="tn"' : '') + '>' + b.l + '</text>';
  });
  if (cnt > 1) { var avg = tot / cnt, ay = H - avg / top * (H - 6); svg += '<line x1="' + L + '" x2="' + W + '" y1="' + ay + '" y2="' + ay + '" class="avg"/>'; }
  svg += '</svg>';
  var best = buckets.slice().sort(function (x, y) { return y.g - x.g; })[0];
  return svg + '<div class="row tiny mut" style="margin-top:6px"><span>Best: ' + best.k + ', <b class="pos">' + money0(best.g) + '</b></span>' + (cnt > 1 ? '<span><i class="lg avgk"></i>avg ' + money0(tot / cnt) + '</span>' : '') + '</div>';
}
function fuelEconomy(a, b) {
  var f = S.expenses.filter(function (e) { return e.cat === 'fuel' && num(e.odo) > 0 && num(e.liters) > 0; }).sort(function (x, y) { return num(x.odo) - num(y.odo); });
  if (f.length < 2) return '';
  var liters = 0; for (var i = 1; i < f.length; i++) liters += num(f[i].liters);
  var km = num(f[f.length - 1].odo) - num(f[0].odo);
  if (km <= 0) return '';
  var cost = 0; for (i = 1; i < f.length; i++) cost += num(f[i].amount);
  return '<div class="tiny mut" style="margin-top:6px">Your car uses about <b>' + fmtN(liters / km * 100, 1) + ' L per 100 km</b> (fuel ' + money(cost / km) + ' per km), from ' + f.length + ' fill-ups with the km on the clock.</div>';
}
function weekdayCard() {
  var by = [0, 0, 0, 0, 0, 0, 0].map(function () { return { g: 0, d: {}, h: 0 }; });
  var hd = {};
  S.income.forEach(function (x) {
    if (daysOf(x) > 1) return; /* weekly totals do not belong to one weekday */
    var w = pd(x.date).getDay(); by[w].g += grossOf(x); by[w].d[x.date] = 1;
    if (num(x.hours)) { by[w].h += num(x.hours); hd[x.date] = 1; }
  });
  [0, 1, 2, 3, 4, 5, 6].forEach(function (w) { Object.keys(by[w].d).forEach(function (d) { if (!hd[d]) { var sh = sesHours(d); if (sh >= 0.25) by[w].h += sh; } }); });
  var rows = [1, 2, 3, 4, 5, 6, 0].map(function (w) { var n = Object.keys(by[w].d).length; return { w: w, avg: n ? by[w].g / n : 0, ph: by[w].h ? by[w].g / by[w].h : 0, n: n }; });
  var max = 0; rows.forEach(function (r) { max = Math.max(max, r.avg); });
  if (!max) return '';
  var best = rows.slice().sort(function (a, b) { return b.avg - a.avg; })[0];
  return '<div class="card"><h3>Best days to drive <small class="mut">all time average</small></h3>' + rows.map(function (r) {
    return '<div class="hb"><div class="row"><span>' + WDL[r.w] + '</span><b>' + (r.n ? money0(r.avg) : '-') + (r.ph ? ' <span class="mut tiny">' + money0(r.ph) + '/h</span>' : '') + '</b></div><div class="bar"><div style="width:' + pct(r.avg, max) + '%;' + (r.w === best.w ? '' : 'opacity:.55') + '"></div></div></div>';
  }).join('') + '<div class="tiny mut" style="margin-top:6px">' + WDL[best.w] + ' pays best on average.</div></div>';
}
function monthsCard() {
  var t = today(), d = new Date(), rows = '';
  for (var i = 0; i < 6; i++) {
    var m = new Date(d.getFullYear(), d.getMonth() - i, 1), a = ds(m), b = monthEnd(a), r = sum(a, b > t ? t : b);
    if (!r.gross && !r.work && i > 0) continue;
    rows += '<tr><td>' + MON[m.getMonth()] + '</td><td>' + money0(r.gross) + '</td><td>' + money0(r.work + r.partner + r.tax) + '</td><td class="' + (r.net < 0 ? 'neg' : 'pos') + '">' + money0(r.net) + '</td></tr>';
  }
  if (!rows) return '';
  return '<div class="card"><h3>Last months</h3><table style="width:100%;border-collapse:collapse;font-size:13px;font-variant-numeric:tabular-nums" class="mtab"><tr class="mut"><td></td><td>Earned</td><td>Costs</td><td>Net</td></tr>' + rows + '</table></div>';
}

/* ---------- Plan ---------- */
var calc = null;
function vPlan() {
  var t = today(), st = S.settings, B = basis();
  var pm = project(monthStart(t), monthEnd(t)), pw = project(weekStart(t), addD(weekStart(t), 6));
  var h = '<div class="top"><div><h1>Plan</h1><div class="sub">Estimates from your own numbers</div></div></div>';
  if (!B) h += '<div class="note">Add your earnings for a few days and this page will estimate your week, month and year. You can already use the calculator below.</div>';
  if (pm) {
    var dt = new Date(), dim = pd(monthEnd(t)).getDate();
    h += '<div class="card hero"><span class="eyebrow">' + MONL[dt.getMonth()] + ' estimate</span><div class="big ' + (pm.net < 0 ? 'neg' : 'green') + '">' + bigMoney(pm.net, 0) + '</div><div class="small mut">net from driving, after fees, tax and work costs</div>' +
      '<div class="bar"><div style="width:' + pct(dt.getDate(), dim) + '%;background:var(--blue)"></div></div><div class="tiny mut">Day ' + dt.getDate() + ' of ' + dim + ' · ' + pm.rem + (pm.rem === 1 ? ' work day left' : ' work days left') + '</div>' +
      '<ul class="wf" style="margin-top:10px">' + li('Earnings', pm.gross, 'tot') + (pm.partner ? li('Fleet fee', -pm.partner) : '') + (pm.tax ? li('Tax / ZUS', -pm.tax) : '') + li('Costs (car rent, fleet fee, fuel, other)', -pm.work) + li('Net (yours)', pm.net, 'tot final') + '</ul></div>';
  }
  if (pw) {
    h += '<div class="card"><h3>This week estimate</h3><div class="grid2">' + mini('Earnings', money0(pw.gross)) + mini('Net', money0(pw.net), pw.net < 0 ? 'neg' : 'pos') + '</div></div>';
  }

  /* goal */
  var goal = num(st.goalMonth);
  h += '<div class="card"><h3>Monthly goal <button class="small" style="color:var(--blue);text-transform:none;letter-spacing:0" data-act="setGoal">' + (goal ? 'Change' : 'Set goal') + '</button></h3>';
  if (goal && pm) {
    var need = pm.needPerDay(goal);
    var ok = pm.net >= goal;
    h += '<div class="row"><span>Goal (net)</span><b>' + money0(goal) + '</b></div><div class="row"><span>Estimate</span><b class="' + (ok ? 'pos' : 'amb') + '">' + money0(pm.net) + '</b></div>' +
      '<div class="bar' + (ok ? '' : ' amber') + '"><div style="width:' + pct(pm.act.net, goal) + '%"></div></div><div class="tiny mut">' + money0(Math.max(0, pm.act.net)) + ' made so far</div>' +
      '<div class="note ' + (ok ? '' : 'warn') + '" style="margin:10px 0 0">' + (need === 0 ? 'You already reached your goal this month.' : need === Infinity || need === null ? 'No work days left this month to reach the goal.' : (ok ? 'On track. ' : 'Not on track yet. ') + 'You need about <b>' + money0(need) + '</b> earnings per work day for the rest of the month (now ' + money0(B.perDay) + ').' + (B.perHour ? ' That is about ' + fmtN(need / B.perHour, 1) + ' hours a day at your usual ' + money0(B.perHour) + ' per hour.' : '')) + '</div>';
  } else if (goal) h += '<div class="small mut">Goal: ' + money0(goal) + ' net a month. Add earnings to see if you are on track.</div>';
  else h += '<div class="small mut">Set how much you want to keep each month (after fees, tax and work costs) and the app will tell you how much to earn each day.</div>';
  h += '</div>';

  /* pace */
  if (B) {
    var wd = st.workDays.length;
    var rows = [['Week', 1], ['Month', 52 / 12], ['Year', 52]].map(function (p) {
      var r = pace(B.perDay, wd, B.varPerDay, p[1], B.livPerCal);
      return '<tr><td>' + p[0] + '</td><td>' + money0(r.gross) + '</td><td class="' + (r.net < 0 ? 'neg' : 'pos') + '">' + money0(r.net) + '</td></tr>';
    }).join('');
    h += '<div class="card"><h3>At your current pace</h3><table style="width:100%;border-collapse:collapse;font-size:14px;font-variant-numeric:tabular-nums" class="mtab"><tr class="mut"><td></td><td>Earned</td><td>Net</td></tr>' + rows + '</table>' +
      '<div class="tiny mut" style="margin-top:8px">Based on ' + money0(B.perDay) + ' per work day (last ' + B.span + ' days, ' + B.days + ' worked), ' + wd + ' work days a week, fuel and other costs at your usual rate, plus your regular costs.</div></div>';
  }

  /* calculator */
  if (!calc) calc = { perDay: B ? Math.round(B.perDay) : 400, days: st.workDays.length || 6, fuel: B ? Math.round(B.varPerDay) : 80 };
  h += '<div class="card"><h3>What if calculator</h3><div class="grid3">' +
    '<div class="f"><label>Earn per day</label><input class="inp" inputmode="decimal" data-calc="perDay" value="' + calc.perDay + '"></div>' +
    '<div class="f"><label>Days a week</label><input class="inp" inputmode="numeric" data-calc="days" value="' + calc.days + '"></div>' +
    '<div class="f"><label>Fuel etc. per day</label><input class="inp" inputmode="decimal" data-calc="fuel" value="' + calc.fuel + '"></div></div><div id="calcOut">' + calcOut() + '</div></div>';
  return h;
}
function calcOut() {
  var B = basis();
  var w = pace(num(calc.perDay), Math.min(7, num(calc.days)), num(calc.fuel), 1, B ? B.livPerCal : 0);
  var m = pace(num(calc.perDay), Math.min(7, num(calc.days)), num(calc.fuel), 52 / 12, B ? B.livPerCal : 0);
  return '<table style="width:100%;border-collapse:collapse;font-size:14px;font-variant-numeric:tabular-nums" class="mtab"><tr class="mut"><td></td><td>Week</td><td>Month</td></tr>' +
    '<tr><td>Earnings</td><td>' + money0(w.gross) + '</td><td>' + money0(m.gross) + '</td></tr>' +
    (w.partner ? '<tr><td>Partner fee</td><td>-' + money0(w.partner) + '</td><td>-' + money0(m.partner) + '</td></tr>' : '') +
    (w.tax ? '<tr><td>Tax</td><td>-' + money0(w.tax) + '</td><td>-' + money0(m.tax) + '</td></tr>' : '') +
    '<tr><td>Work costs</td><td>-' + money0(w.work) + '</td><td>-' + money0(m.work) + '</td></tr>' +
    '<tr style="font-weight:700"><td>Net</td><td class="' + (w.net < 0 ? 'neg' : 'pos') + '">' + money0(w.net) + '</td><td class="' + (m.net < 0 ? 'neg' : 'pos') + '">' + money0(m.net) + '</td></tr></table>' +
    '<div class="tiny mut" style="margin-top:8px">Includes car rent, fleet fee and your other regular costs.</div>';
}

/* ---------- Settings ---------- */
function vSettings() {
  var st = S.settings;
  var h = '<div class="top"><button class="iconbtn" data-tab="home">' + icon('left') + '</button><h1 style="flex:1;margin-left:12px">Settings</h1></div>';
  var car = weeklyCost('carrent'), fee = weeklyCost('partner');
  h += '<div class="sech">Every week (counted automatically)</div><div class="set">' +
    setRow('carRent', 'Car rent per week', car ? money0(num(car.amount)) : 'None') +
    setRow('fleetFee', 'Fleet fee per week', fee ? money0(num(fee.amount)) : 'None') +
    (num(st.partnerPct) ? setRow('partnerPct', 'Fleet fee (% of earnings)', fmtN(num(st.partnerPct), 1) + '%') : '') +
    '<button data-act="recList"><span class="lt">Other regular costs<small>Room rent, phone, anything that repeats</small></span>' + icon('right') + '</button></div>' +
    '<div class="tiny mut" style="margin:-4px 6px 12px">A change counts from this week on. Past weeks keep the old amount.</div>';
  h += '<div class="sech">Fleet payout</div><div class="set">' +
    setRow('payday', 'Payday', WDL[+st.payday]) +
    setRow('taxPct', 'Tax / ZUS', num(st.taxPct) ? fmtN(num(st.taxPct), 1) + '%' : 'None') +
    (num(st.taxPct) ? '<div class="li"><span class="lt">Fleet takes the tax / ZUS from my payout<small>' + (st.fleetTax ? 'On' : 'Off: you pay it yourself') + '</small></span><button class="tg ' + (st.fleetTax ? 'on' : '') + '" data-act="fleetTax"></button></div>' : '') + '</div>';
  h += '<div class="sech">Apps</div><div class="set">' + setRow('apps', 'Apps you drive for', apps().join(', ')) + '</div>';
  h += '<div class="sech">Plan and estimates</div><div class="set">' +
    setRow('workDays', 'Work days', st.workDays.length + ' a week') +
    setRow('goalMonth', 'Monthly goal (net)', num(st.goalMonth) ? money0(num(st.goalMonth)) : 'Not set') +
    setRow('avgDays', 'Estimates based on last', st.avgDays + ' days') + '</div>';
  h += '<div class="sech">App</div><div class="set">' +
    '<div class="li"><span class="lt">Light theme</span><button class="tg ' + (st.theme === 'light' ? 'on' : '') + '" data-act="theme"></button></div>' +
    (NATIVE ? '<div class="li"><span class="lt">Daily reminder<small>Reminds you to enter the day' + (st.remind ? ' at ' + st.remindTime : '') + '</small></span><button class="tg ' + (st.remind ? 'on' : '') + '" data-act="remind"></button></div>' : '') +
    (NATIVE && st.remind ? setRow('remindTime', 'Reminder time', st.remindTime) : '') + '</div>';
  h += '<div class="sech">Your data</div><div class="set">' +
    '<button data-act="backup"><span class="lt">Save a backup<small>' + (st.lastBackup ? 'Last saved ' + fmtDate(st.lastBackup) : 'Never saved. Do this every week or two.') + '</small></span>' + icon('download') + '</button>' +
    '<button data-act="restore"><span class="lt">Restore from a backup</span>' + icon('upload') + '</button>' +
    '<button data-act="csv"><span class="lt">Export to Excel (CSV)</span>' + icon('download') + '</button>' +
    '<button data-act="wipe"><span class="lt neg">Delete all data</span>' + icon('trash') + '</button></div>';
  h += '<div class="sech">About</div><div class="set">' +
    (NATIVE && NATIVE.checkUpdate ? '<button data-act="update"><span class="lt">Check for updates</span>' + icon('refresh') + '</button>' : '') +
    '<div class="li"><span class="lt">DriveBook ' + (NATIVE && NATIVE.version ? NATIVE.version() : VERSION) + '<small>Your data stays on this phone. Nothing is sent anywhere.</small></span></div></div>';
  h += '<input type="file" id="fileIn" accept=".json,application/json,text/plain,*/*" style="display:none">';
  return h;
}
function setRow(k, label, val) { return '<button data-set="' + k + '"><span class="lt">' + label + '</span><span class="rv">' + esc(val) + '</span>' + icon('right') + '</button>'; }

function editSetting(k) {
  var st = S.settings, html = '', title = '';
  function numSheet(title, help, val, suffix) {
    return '<div class="sh-title"><h2>' + title + '</h2></div><div class="f pre"><input class="inp bigin" id="sv" inputmode="decimal" value="' + (val || '') + '" placeholder="0"><span>' + suffix + '</span></div><div class="help">' + help + '</div><button class="btn pri block" data-act="saveSet" data-k="' + k + '" style="margin-top:14px">Save</button>';
  }
  if (k === 'carRent' || k === 'fleetFee') {
    var rc = weeklyCost(k === 'carRent' ? 'carrent' : 'partner');
    html = numSheet(k === 'carRent' ? 'Car rent per week' : 'Fleet fee per week', 'Counted every week and taken from your payout by the fleet. The new amount counts from this week on. Put 0 if you do not pay it any more.', rc ? num(rc.amount) : '', st.cur);
  }
  else if (k === 'apps') html = appsSheet();
  else if (k === 'uberPct') html = numSheet('Uber fee', 'Only used if you enter full fares. The app takes this % off to get your earnings.', st.uberPct, '%');
  else if (k === 'partnerPct') html = numSheet('Partner fee', 'If your fleet partner takes a % of your earnings, enter it here. A fixed weekly fee goes under Regular costs. You can also skip this and type what the fleet took each week when you add a payout.', st.partnerPct, '%');
  else if (k === 'taxPct') html = numSheet('Tax / ZUS to set aside', 'The app keeps this % of your earnings aside so your net is real. For example ryczałt 8.5%. Put 0 if your partner already pays it for you.', st.taxPct, '%');
  else if (k === 'goalMonth') html = numSheet('Monthly goal', 'How much you want to keep each month after fees, tax and work costs (before rent and food). Put 0 to turn off.', st.goalMonth, st.cur);
  else if (k === 'avgDays') html = numSheet('Estimates based on', 'How many recent days to use for averages and estimates. 14 is a good start.', st.avgDays, 'days');
  else if (k === 'remindTime') html = '<div class="sh-title"><h2>Reminder time</h2></div><div class="f"><input class="inp bigin" id="sv" type="time" value="' + st.remindTime + '"></div><button class="btn pri block" data-act="saveSet" data-k="remindTime">Save</button>';
  else if (k === 'earnMode') html = '<div class="sh-title"><h2>What you enter</h2></div>' +
    choice('earnMode', 'net', 'Uber app earnings', 'The amount the Uber app shows as your earnings (Uber fee already taken). Most drivers use this.', st.earnMode !== 'fares') +
    choice('earnMode', 'fares', 'Full fares', 'What riders paid in total. The app takes off the Uber fee % for you.', st.earnMode === 'fares');
  else if (k === 'cur') html = '<div class="sh-title"><h2>Currency</h2></div><div class="chips">' + ['zł', '€', '£', '$', 'AED', 'Kč'].map(function (c) { return '<button class="chip ' + (st.cur === c ? 'on' : '') + '" data-act="pickCur" data-v="' + c + '">' + c + '</button>'; }).join('') + '</div>';
  else if (k === 'payday') html = '<div class="sh-title"><h2>Payday</h2></div><div class="small mut" style="margin-bottom:10px">The day the fleet usually sends money for the week before.</div><div class="days">' + [1, 2, 3, 4, 5, 6, 0].map(function (d) { return '<button data-act="pickPayday" data-v="' + d + '" class="' + (+st.payday === d ? 'on' : '') + '">' + WD[d] + '</button>'; }).join('') + '</div>';
  else if (k === 'workDays') html = '<div class="sh-title"><h2>Work days</h2></div><div class="days" id="wdPick">' + [1, 2, 3, 4, 5, 6, 0].map(function (d) { return '<button data-wd="' + d + '" class="' + (st.workDays.indexOf(d) >= 0 ? 'on' : '') + '">' + WD[d] + '</button>'; }).join('') + '</div><div class="help">Used to count how many work days are left for estimates.</div><button class="btn pri block" data-act="saveWd" style="margin-top:14px">Save</button>';
  openSheet(html);
  var inp = document.getElementById('sv'); if (inp && inp.type !== 'time') setTimeout(function () { inp.focus(); inp.select(); }, 280);
}
function appsSheet() {
  var A = apps();
  return '<div class="sh-title"><h2>Apps you drive for</h2></div><div class="group">' + A.map(function (a, i) {
    return '<div class="item"><span class="ic g">' + icon('coins') + '</span><span class="mid"><div class="t1">' + esc(a) + '</div></span>' +
      (A.length > 1 ? '<button class="iconbtn" data-act="delApp" data-v="' + i + '" style="color:var(--red)" aria-label="Remove">' + icon('trash') + '</button>' : '') + '</div>';
  }).join('') + '</div>' +
    '<div class="f" style="margin-top:12px"><label>Add an app</label><input class="inp" id="f_app" placeholder="e.g. Bolt"></div>' +
    '<button class="btn pri block" data-act="addApp">' + icon('plus') + 'Add app</button>' +
    '<div class="help" style="margin-top:8px">With only one app, the earnings form does not ask which app.</div>';
}
function choice(k, v, t, d, on) {
  return '<button class="item" style="width:100%;text-align:left;' + (on ? 'outline:2px solid var(--green)' : '') + '" data-act="pickChoice" data-k="' + k + '" data-v="' + v + '"><span class="mid"><div class="t1">' + t + '</div><div class="t2" style="white-space:normal">' + d + '</div></span></button>';
}

/* ---------- forms ---------- */
var form = {};
function incomeForm(x) {
  var A = apps(), e = x || { date: today(), platform: S.lastPlatform && A.indexOf(S.lastPlatform) >= 0 ? S.lastPlatform : A[0] };
  form = { kind: 'inc', id: e.id || null, platform: e.platform || A[0] };
  var plats = A.indexOf(form.platform) < 0 ? A.concat([form.platform]) : A;
  var hasMore = num(e.tips) || num(e.trips) || num(e.hours) || num(e.km) || e.note || daysOf(e) > 1;
  var h = '<div class="sh-title"><h2>' + (e.id ? 'Edit earnings' : 'Add earnings') + '</h2>' + (e.id ? '<button class="iconbtn" data-act="delInc" data-id="' + e.id + '" style="color:var(--red)">' + icon('trash') + '</button>' : '') + '</div>' +
    (plats.length > 1 ? '<div class="chips">' + plats.map(function (p) { return '<button class="chip ' + (form.platform === p ? 'on' : '') + '" data-plat="' + esc(p) + '">' + esc(p) + '</button>'; }).join('') + '</div>' : '') +
    '<div class="f"><label>Total in the ' + esc(form.platform) + ' app</label><div class="pre"><input class="inp bigin" id="f_amount" inputmode="decimal" placeholder="0" value="' + (e.amount || '') + '"><span>' + S.settings.cur + '</span></div>' +
    '<div class="help">The full amount the app shows. Cash and tips are already in it.</div></div>' +
    '<div class="f"><label>Of that, cash from riders</label><div class="pre"><input class="inp" id="f_cash" inputmode="decimal" placeholder="0" value="' + (e.cash || '') + '"><span>' + S.settings.cur + '</span></div>' +
    '<div class="help">Only a note of how much you already have in your pocket. It does not change the total.</div></div>' +
    '<div class="f"><label>Date</label><input class="inp" id="f_date" type="date" value="' + e.date + '"></div>' +
    '<details class="more"' + (hasMore ? ' open' : '') + '><summary>+ More (optional): tips, trips, hours, km, note</summary>' +
    '<div class="grid2" style="margin-top:8px"><div class="f"><label>Of that, tips</label><input class="inp" id="f_tips" inputmode="decimal" placeholder="0" value="' + (e.tips || '') + '"></div>' +
    '<div class="f"><label>Trips</label><input class="inp" id="f_trips" inputmode="numeric" placeholder="0" value="' + (e.trips || '') + '"></div></div>' +
    '<div class="grid2"><div class="f"><label>Hours</label><input class="inp" id="f_hours" inputmode="decimal" placeholder="0" value="' + (e.hours ? fmtN(num(e.hours), 1).replace(/,0$/, '') : '') + '"></div>' +
    '<div class="f"><label>Km driven</label><input class="inp" id="f_km" inputmode="decimal" placeholder="0" value="' + (e.km || '') + '"></div></div>' +
    '<div class="grid2"><div class="f"><label>Days in this entry</label><input class="inp" id="f_days" inputmode="numeric" placeholder="1" value="' + (daysOf(e) > 1 ? daysOf(e) : '') + '"></div>' +
    '<div class="f"><label>Note</label><input class="inp" id="f_note" value="' + esc(e.note || '') + '"></div></div>' +
    '<div class="help">Tips are only noted, like cash. Days: put 6 if this one entry is a whole week of 6 work days.</div></details>' +
    '<button class="btn pri block" data-act="saveInc" style="margin-top:12px">Save</button>';
  openSheet(h);
  if (!e.id) setTimeout(function () { var i = document.getElementById('f_amount'); if (i) i.focus(); }, 280);
}
function expenseForm(x, cat) {
  var e = x || { date: today(), cat: cat || 'fuel' };
  form = { kind: 'exp', id: e.id || null, cat: e.cat };
  var isFuel = form.cat === 'fuel' && !e.id && cat === 'fuel';
  var h = '<div class="sh-title"><h2>' + (e.id ? (e.cat === 'fuel' ? 'Edit fuel' : 'Edit expense') : isFuel ? 'Add fuel' : 'Add expense') + '</h2>' + (e.id ? '<button class="iconbtn" data-act="delExp" data-id="' + e.id + '" style="color:var(--red)">' + icon('trash') + '</button>' : '') + '</div>' +
    (isFuel ? '' : catChips(form.cat)) +
    '<div class="f"><label>Amount</label><div class="pre"><input class="inp bigin" id="f_amount" inputmode="decimal" placeholder="0" value="' + (e.amount || '') + '"><span>' + S.settings.cur + '</span></div>' +
    '<div class="help" id="expHelp">' + expHelp(form.cat) + '</div></div>' +
    '<div id="fuelBox" style="' + (form.cat === 'fuel' ? '' : 'display:none') + '">' +
    '<div class="switch" style="padding-top:0"><span class="small">Paid with the fleet fuel card<div class="tiny mut">The fleet takes it from your payout. Turn off if you paid it yourself.</div></span><button class="tg ' + (fuelCard(e) ? 'on' : '') + '" id="f_card" data-act="tgCard"></button></div>' +
    '<details class="more"' + (e.liters || e.odo ? ' open' : '') + '><summary>+ Litres and km (optional)</summary><div class="grid2" style="margin-top:8px"><div class="f"><label>Litres (optional)</label><input class="inp" id="f_liters" inputmode="decimal" placeholder="0" value="' + (e.liters || '') + '"></div>' +
    '<div class="f"><label>Km on the clock (optional)</label><input class="inp" id="f_odo" inputmode="numeric" placeholder="e.g. 152300" value="' + (e.odo || '') + '"></div></div><div class="help" style="margin:-6px 2px 12px">Fill up to full and enter the km on the clock each time, and the app works out how much fuel your car uses.</div></details></div>' +
    '<div class="grid2"><div class="f"><label>Date</label><input class="inp" id="f_date" type="date" value="' + e.date + '"></div>' +
    '<div class="f"><label>Note</label><input class="inp" id="f_note" value="' + esc(e.note || '') + '"></div></div>' +
    (e.id ? '' : '<div class="switch"><span class="small">Repeat this cost regularly<div class="tiny mut">Like rent: it will be counted automatically</div></span><button class="tg" id="f_rep" data-act="tgRep"></button></div><div id="repBox" style="display:none">' + repFields({ every: 'week', day: pd(e.date).getDay() }) + '</div>') +
    '<button class="btn pri block" data-act="saveExp" style="margin-top:6px">Save</button>';
  openSheet(h);
  if (!e.id) setTimeout(function () { var i = document.getElementById('f_amount'); if (i) i.focus(); }, 280);
}
function catChips(sel) {
  return '<div class="chips">' + Object.keys(CATS).map(function (k) { return '<button class="chip ' + (sel === k ? 'on' : '') + '" data-cat="' + k + '">' + icon(CATS[k].i) + CATS[k].n + '</button>'; }).join('') + '</div>';
}
function expHelp(cat) {
  if (cat === 'fuel') return 'Comes off this week\'s earnings. On the fleet card it is also taken from your payout.';
  return 'Comes off this week\'s earnings, so your net stays right.';
}
function repFields(r) {
  return '<div class="seg" id="repEvery">' + ['day', 'week', 'month'].map(function (v) { return '<button data-every="' + v + '" class="' + (r.every === v ? 'on' : '') + '">' + { day: 'Daily', week: 'Weekly', month: 'Monthly' }[v] + '</button>'; }).join('') + '</div>' +
    '<div id="repDayW" style="' + (r.every === 'week' ? '' : 'display:none') + '"><label class="tiny mut">Paid every</label><div class="days" style="margin:5px 0 12px">' + [1, 2, 3, 4, 5, 6, 0].map(function (d) { return '<button data-rday="' + d + '" class="' + (+r.day === d ? 'on' : '') + '">' + WD[d] + '</button>'; }).join('') + '</div></div>' +
    '<div id="repDayM" class="f" style="' + (r.every === 'month' ? '' : 'display:none') + '"><label>Day of the month</label><input class="inp" id="f_mday" inputmode="numeric" value="' + (r.every === 'month' ? r.day : 1) + '"></div>';
}
function recForm(r) {
  var e = r || { every: 'week', day: 1, cat: 'carrent', start: weekStart(today()) };
  form = { kind: 'rec', id: e.id || null, cat: e.cat, every: e.every, day: e.day };
  var h = '<div class="sh-title"><h2>' + (e.id ? 'Edit regular cost' : 'Regular cost') + '</h2>' + (e.id ? '<button class="iconbtn" data-act="delRec" data-id="' + e.id + '" style="color:var(--red)">' + icon('trash') + '</button>' : '') + '</div>' +
    catChips(form.cat) +
    '<div class="f"><label>Amount each time</label><div class="pre"><input class="inp bigin" id="f_amount" inputmode="decimal" placeholder="0" value="' + (e.amount || '') + '"><span>' + S.settings.cur + '</span></div></div>' +
    '<div class="f"><label>Name (optional)</label><input class="inp" id="f_name" placeholder="e.g. Toyota rent" value="' + esc(e.name || '') + '"></div>' +
    repFields(e) +
    '<div class="f"><label>Counting from</label><input class="inp" id="f_start" type="date" value="' + (e.start || today()) + '"></div>' +
    '<div class="switch"><span class="small">Fleet takes this from my payout<div class="tiny mut">For example car rent. Partner fees always count.</div></span><button class="tg ' + (e.fleet ? 'on' : '') + '" id="f_fleet" data-act="tgPause"></button></div>' +
    (e.id ? '<div class="switch"><span class="small">Paused<div class="tiny mut">Stops counting it until you turn it back on</div></span><button class="tg ' + (e.paused ? 'on' : '') + '" id="f_paused" data-act="tgPause"></button></div>' : '') +
    '<button class="btn pri block" data-act="saveRec" style="margin-top:6px">Save</button>';
  openSheet(h);
}
function val(id) { var e = document.getElementById(id); return e ? e.value : ''; }
function readRep() {
  var every = form.every || 'week', day = form.day;
  if (every === 'month') day = Math.max(1, Math.min(31, Math.round(num(val('f_mday'))) || 1));
  if (every === 'week' && (day === undefined || day === null)) day = 1;
  return { every: every, day: every === 'day' ? 0 : +day };
}

function addMenu() {
  openSheet('<div class="sh-title"><h2>Add</h2></div><div class="group">' +
    '<button class="item" data-act="addInc"><span class="ic g">' + icon('coins') + '</span><span class="mid"><div class="t1">Earnings</div><div class="t2">The total the Uber app shows, and how much was cash</div></span></button>' +
    '<button class="item" data-act="addFuel"><span class="ic a">' + icon('fuel') + '</span><span class="mid"><div class="t1">Fuel</div><div class="t2">Fleet card or paid yourself</div></span></button>' +
    '<button class="item" data-act="addExp"><span class="ic r">' + icon('wallet') + '</span><span class="mid"><div class="t1">Expense</div><div class="t2">Car wash, repairs, food, anything. Comes off this week</div></span></button>' +
    '<button class="item" data-act="addPay"><span class="ic g">' + icon('bank') + '</span><span class="mid"><div class="t1">Fleet payout</div><div class="t2">Type what the fleet sent you</div></span></button>' +
    '<button class="item" data-act="addRec"><span class="ic b">' + icon('repeat') + '</span><span class="mid"><div class="t1">Regular cost</div><div class="t2">Something that repeats: counted automatically</div></span></button></div>');
}

/* weekly fleet payout */
function payoutForm(p, wk) {
  var cur = weekStart(today()), weeks = [];
  for (var i = 1; i <= 6; i++) weeks.push(addD(cur, -7 * i));
  if (!p && wk && payoutOf(wk)) p = payoutOf(wk);
  if (!p && !wk) { wk = weeks[0]; for (i = 0; i < weeks.length; i++) if (!payoutOf(weeks[i])) { wk = weeks[i]; break; } if (payoutOf(wk)) wk = weeks[0]; }
  if (p) wk = p.week;
  if (weeks.indexOf(wk) < 0) weeks.push(wk);
  if (!p && payoutOf(wk)) p = payoutOf(wk);
  form = { kind: 'pay', id: p ? p.id : null, week: wk, incId: p ? p.incId : null };
  /* older payouts kept what you typed the fleet took; new ones work it out from car rent, fleet fee and fuel */
  form.fleet = p && hasFleet(p) ? p.fleet : null;
  var pdD = paydayOf(wk), dDef = p && p.date ? p.date : pdD <= today() ? pdD : today();
  var h = '<div class="sh-title"><h2>' + (p ? 'Edit fleet payout' : 'Fleet payout') + '</h2>' + (p ? '<button class="iconbtn" data-act="delPay" data-id="' + p.id + '" style="color:var(--red)">' + icon('trash') + '</button>' : '') + '</div>' +
    '<label class="lbl2">Which week</label><div class="chips scroll">' + weeks.map(function (w) { return '<button class="chip ' + (w === wk ? 'on' : '') + (payoutOf(w) ? ' done' : '') + '" data-pweek="' + w + '">' + shortRange(w, addD(w, 6)) + '</button>'; }).join('') + '</div>' +
    '<div id="payWk">' + payWeekHtml(wk, p) + '</div>' +
    '<div class="f"><label>How much the fleet sent you</label><div class="pre"><input class="inp bigin" id="p_rec" data-pay="1" inputmode="decimal" placeholder="0" value="' + (p ? p.received : '') + '"><span>' + S.settings.cur + '</span></div></div>' +
    '<div id="payRes"></div>' +
    '<details class="more"><summary>+ Date and note</summary><div class="grid2" style="margin-top:8px"><div class="f"><label>Date received</label><input class="inp" id="p_date" type="date" value="' + dDef + '"></div>' +
    '<div class="f"><label>Note</label><input class="inp" id="p_note" placeholder="Optional" value="' + esc(p && p.note ? p.note : '') + '"></div></div></details>' +
    '<button class="btn pri block" data-act="savePay" style="margin-top:6px">Save</button>';
  openSheet(h);
  payPreview();
  if (!p) setTimeout(function () { var i = document.getElementById(document.getElementById('p_earn') ? 'p_earn' : 'p_rec'); if (i) i.focus(); }, 280);
}
function payManual(wk, incId) { var n = 0; S.income.forEach(function (x) { if (x.date >= wk && x.date <= addD(wk, 6) && x.id !== incId) n++; }); return n === 0; }
function payWeekHtml(wk, p) {
  if (payManual(wk, form.incId)) {
    var x = form.incId ? find(S.income, form.incId) : null;
    return '<div class="note">No earnings saved for this week. Type the totals from your fleet statement. They are saved as earnings too, so stats and estimates work.</div>' +
      '<div class="grid2"><div class="f"><label>Week total (Uber)</label><input class="inp" id="p_earn" data-pay="1" inputmode="decimal" placeholder="0" value="' + (x ? fmtN(earnOf(x)).replace(/,00$/, '').replace(/ /g, '') : p && p.earn ? p.earn : '') + '"></div>' +
      '<div class="f"><label>Cash from riders</label><input class="inp" id="p_cash" data-pay="1" inputmode="decimal" placeholder="0" value="' + (x ? num(x.cash) || '' : p && p.cash ? p.cash : '') + '"></div></div>' +
      '<div class="f"><label>Days you worked that week</label><input class="inp" id="p_days" inputmode="numeric" value="' + (x ? daysOf(x) : S.settings.workDays.length) + '"></div>';
  }
  return '';
}
function pickPayWeek(wk) {
  var ex = payoutOf(wk);
  if (ex && ex.id !== form.id) { if (form.id) { toast('That week already has a payout'); return; } payoutForm(ex); return; }
  form.week = wk;
  var chips = document.querySelectorAll('[data-pweek]');
  for (var i = 0; i < chips.length; i++) chips[i].classList.toggle('on', chips[i].getAttribute('data-pweek') === wk);
  document.getElementById('payWk').innerHTML = payWeekHtml(wk, form.id ? find(S.payouts, form.id) : null);
  var pdD = paydayOf(wk), dEl = document.getElementById('p_date'); if (dEl && !form.id) dEl.value = pdD <= today() ? pdD : today();
  payPreview();
}
/* live check: expected vs received */
function payPreview() {
  var box = document.getElementById('payRes'); if (!box) return;
  var wk = form.week, fleet = form.fleet, W;
  if (document.getElementById('p_earn')) W = expOf(wk, num(val('p_earn')), num(val('p_cash')), fleet);
  else W = weekInfo(wk, fleet);
  var h = '<div class="eyebrow" style="margin-bottom:4px">What the fleet should send</div><ul class="wf">' + li('Earned (Uber total)', W.gross, 'tot') + li('Cash from riders (you already have it)', -W.cash);
  if (W.typed) h += li('What the fleet took', -W.fleet);
  else {
    if (W.partner) h += li('Fleet fee ' + fmtN(num(S.settings.partnerPct), 1) + '%', -W.partner);
    W.items.forEach(function (e) { h += li(esc(e.name || (CATS[e.cat] || CATS.other).n), -e.amount); });
  }
  if (W.fuel) h += li('Fuel on the fleet card', -W.fuel);
  if (W.tax) h += li('Tax / ZUS the fleet pays', -W.tax);
  h += li('Fleet should send', W.expected, 'tot final') + '</ul>';
  var rS = val('p_rec').trim();
  if (rS !== '') {
    var dw = diffWords(num(rS) - W.expected);
    h += '<div class="dw big2 ' + dw.c + '">' + icon(dw.i) + '<span>' + dw.t + '</span></div>' + haveList(W, num(rS));
  }
  box.innerHTML = '<div class="card flat">' + h + '</div>';
}
function savePayout() {
  var st = S.settings, wk = form.week, rS = val('p_rec').trim();
  if (rS === '') { toast('Enter the amount you received'); return; }
  var ex = payoutOf(wk); if (ex && ex.id !== form.id) { toast('That week already has a payout'); return; }
  var p = form.id ? find(S.payouts, form.id) : { id: uid(), ts: Date.now() };
  if (document.getElementById('p_earn')) {
    var earn = num(val('p_earn')), cash = num(val('p_cash')), nd = Math.round(num(val('p_days')));
    if (earn > 0) {
      var x = p.incId ? find(S.income, p.incId) : null;
      if (!x) { x = { id: uid(), ts: Date.now(), platform: 'Uber', tips: 0, bonus: 0, trips: 0, hours: 0, km: 0, note: 'Weekly total from fleet' }; S.income.push(x); }
      var up = num(st.uberPct);
      x.date = addD(wk, 6); x.amount = st.earnMode === 'fares' && up > 0 && up < 100 ? Math.round(earn / (1 - up / 100) * 100) / 100 : earn; x.cash = cash;
      if (nd > 1) x.days = Math.min(7, nd); else delete x.days;
      p.incId = x.id; p.earn = earn; p.cash = cash;
    }
  }
  p.week = wk; p.received = num(rS); p.date = val('p_date') || today(); p.note = val('p_note').trim();
  if (!form.id) S.payouts.push(p);
  var W = weekInfo(wk);
  done(diffWords(p.received - W.expected).t);
}

/* quick setup */
var setupD = null;
function setupSheet() {
  var st = S.settings;
  function rec(cat) { for (var i = 0; i < S.recurring.length; i++) if (S.recurring[i].cat === cat && S.recurring[i].auto) return S.recurring[i]; return null; }
  var car = rec('carrent'), room = rec('rent'), pf = rec('partner');
  setupD = { wd: st.workDays.slice() };
  openSheet('<div class="sh-title"><h2>Quick setup</h2></div><div class="small mut" style="margin-bottom:14px">Fill what applies to you. Leave the rest empty. You can change it later in Settings.</div>' +
    '<div class="help" style="margin:-6px 2px 12px">Partner fees are optional. You can type what the fleet took each week when you add a payout.</div><div class="grid2"><div class="f"><label>Partner fee % of earnings</label><input class="inp" id="s_pp" inputmode="decimal" placeholder="0" value="' + (num(st.partnerPct) || '') + '"></div>' +
    '<div class="f"><label>Fixed partner fee per week</label><input class="inp" id="s_pf" inputmode="decimal" placeholder="0" value="' + (pf ? pf.amount : '') + '"></div></div>' +
    '<div class="grid2"><div class="f"><label>Car rent per week</label><input class="inp" id="s_car" inputmode="decimal" placeholder="0 if own car" value="' + (car ? car.amount : '') + '"></div>' +
    '<div class="f"><label>Room / flat rent per month</label><input class="inp" id="s_room" inputmode="decimal" placeholder="0" value="' + (room ? room.amount : '') + '"></div></div>' +
    '<div class="switch" style="padding-top:0"><span class="small">Fleet takes car rent from my payout</span><button class="tg ' + (car && car.fleet ? 'on' : '') + '" id="s_carfleet" data-act="tgPause"></button></div>' +
    '<div class="grid2"><div class="f"><label>Tax / ZUS to set aside %</label><input class="inp" id="s_tax" inputmode="decimal" placeholder="e.g. 8.5" value="' + (num(st.taxPct) || '') + '"></div>' +
    '<div class="f"><label>Monthly goal (net)</label><input class="inp" id="s_goal" inputmode="decimal" placeholder="e.g. 5000" value="' + (num(st.goalMonth) || '') + '"></div></div>' +
    '<div class="f"><label>Days you usually drive</label><div class="days" id="wdPick">' + [1, 2, 3, 4, 5, 6, 0].map(function (d) { return '<button data-wd="' + d + '" class="' + (st.workDays.indexOf(d) >= 0 ? 'on' : '') + '">' + WD[d] + '</button>'; }).join('') + '</div></div>' +
    '<div class="f"><label>Currency</label><div class="chips" id="curPick">' + ['zł', '€', '£', '$', 'AED'].map(function (c) { return '<button class="chip ' + (st.cur === c ? 'on' : '') + '" data-scur="' + c + '">' + c + '</button>'; }).join('') + '</div></div>' +
    '<div class="help" style="margin-bottom:12px">Car rent is counted every Monday and room rent on the 1st. You can change the days under History, Regular.</div>' +
    '<button class="btn pri block" data-act="saveSetup">Save</button>');
}
function saveSetup() {
  var st = S.settings;
  st.partnerPct = num(val('s_pp')); st.taxPct = num(val('s_tax')); st.goalMonth = num(val('s_goal'));
  var wd = []; var b = document.querySelectorAll('#wdPick button.on'); for (var i = 0; i < b.length; i++) wd.push(+b[i].getAttribute('data-wd'));
  if (wd.length) st.workDays = wd;
  var cb = document.querySelector('#curPick .chip.on'); if (cb) st.cur = cb.getAttribute('data-scur');
  function upsert(cat, amount, every, day, name) {
    var r = null; for (var i = 0; i < S.recurring.length; i++) if (S.recurring[i].cat === cat && S.recurring[i].auto) r = S.recurring[i];
    if (!amount) { if (r) S.recurring.splice(S.recurring.indexOf(r), 1); return; }
    if (!r) { r = { id: uid(), cat: cat, auto: true, every: every, day: day, name: name, start: every === 'month' ? monthStart(today()) : weekStart(today()) }; S.recurring.push(r); }
    r.amount = amount;
  }
  upsert('partner', num(val('s_pf')), 'week', 1, 'Partner fee');
  upsert('carrent', num(val('s_car')), 'week', 1, 'Car rent');
  var cf = document.getElementById('s_carfleet');
  S.recurring.forEach(function (r) { if (r.cat === 'carrent' && r.auto) r.fleet = !!(cf && cf.classList.contains('on')); });
  upsert('rent', num(val('s_room')), 'month', 1, 'Room rent');
  st.setup = true; save(); closeSheet(); render(); toast('Saved');
}

/* ---------- actions ---------- */
document.addEventListener('click', function (ev) {
  var el = ev.target.closest('[data-act],[data-tab],[data-set],[data-hist],[data-per],[data-plat],[data-cat],[data-every],[data-rday],[data-wd],[data-scur],[data-pweek]');
  if (!el) return;
  var a = el.getAttribute('data-act');
  if (el.hasAttribute('data-tab')) { if (sheetOpen) closeSheet(); go(el.getAttribute('data-tab')); return; }
  if (el.hasAttribute('data-set')) { editSetting(el.getAttribute('data-set')); return; }
  if (el.hasAttribute('data-hist')) { ui.hist = el.getAttribute('data-hist'); ui.histN = 40; $view.className = 'anim'; render(); return; }
  if (el.hasAttribute('data-per')) { ui.per = el.getAttribute('data-per'); ui.off = 0; render(); return; }
  if (el.hasAttribute('data-plat')) { form.platform = el.getAttribute('data-plat'); swapOn(el, '[data-plat]'); return; }
  if (el.hasAttribute('data-cat')) { form.cat = el.getAttribute('data-cat'); swapOn(el, '[data-cat]'); var fb = document.getElementById('fuelBox'); if (fb) fb.style.display = form.cat === 'fuel' ? '' : 'none'; var eh = document.getElementById('expHelp'); if (eh) eh.textContent = expHelp(form.cat); return; }
  if (el.hasAttribute('data-every')) { form.every = el.getAttribute('data-every'); swapOn(el, '[data-every]'); document.getElementById('repDayW').style.display = form.every === 'week' ? '' : 'none'; document.getElementById('repDayM').style.display = form.every === 'month' ? '' : 'none'; if (form.every === 'week' && (form.day === undefined || form.day > 6)) form.day = 1; return; }
  if (el.hasAttribute('data-rday')) { form.day = +el.getAttribute('data-rday'); swapOn(el, '[data-rday]'); return; }
  if (el.hasAttribute('data-wd')) { el.classList.toggle('on'); return; }
  if (el.hasAttribute('data-scur')) { swapOn(el, '[data-scur]'); return; }
  if (el.hasAttribute('data-pweek')) { pickPayWeek(el.getAttribute('data-pweek')); return; }
  var id = el.getAttribute('data-id');
  switch (a) {
    case 'add': addMenu(); break;
    case 'addInc': incomeForm(); break;
    case 'addFuel': expenseForm(null, 'fuel'); break;
    case 'addExp': expenseForm(null, 'wash'); break;
    case 'tgCard': el.classList.toggle('on'); break;
    case 'wkPrev': ui.wkOff = (ui.wkOff || 0) - 1; render(); break;
    case 'wkNext': if ((ui.wkOff || 0) < 0) { ui.wkOff++; render(); } break;
    case 'addFuelWk': case 'addExpWk': {
      /* this week: today's date; an older week: its Sunday (the date can be changed in the form) */
      var wsx = weekOf(), wd = today() <= addD(wsx, 6) ? today() : addD(wsx, 6);
      expenseForm({ date: wd, cat: a === 'addFuelWk' ? 'fuel' : 'wash' }, a === 'addFuelWk' ? 'fuel' : null); break;
    }
    case 'addApp': {
      var nm = val('f_app').trim().slice(0, 24);
      if (!nm) { toast('Type the app name'); break; }
      var A = apps().slice(); if (A.some(function (q) { return q.toLowerCase() === nm.toLowerCase(); })) { toast('Already in the list'); break; }
      A.push(nm); S.settings.apps = A; save(); render(); openSheet(appsSheet()); toast(nm + ' added'); break;
    }
    case 'delApp': { var A2 = apps().slice(); A2.splice(+el.getAttribute('data-v'), 1); S.settings.apps = A2; save(); render(); openSheet(appsSheet()); break; }
    case 'addRec': recForm(); break;
    case 'addPay': payoutForm(null, el.getAttribute('data-week')); break;
    case 'editPay': payoutForm(find(S.payouts, id)); break;
    case 'savePay': savePayout(); break;
    case 'delPay': if (confirm('Delete this payout? Your earnings stay as they are. What the fleet took that week will no longer count as a cost.')) { del(S.payouts, id); done('Deleted'); } break;
    case 'pickPayday': S.settings.payday = +el.getAttribute('data-v'); save(); closeSheet(); render(); break;
    case 'fleetTax': S.settings.fleetTax = !S.settings.fleetTax; save(); render(); break;
    case 'recList': go('history'); ui.hist = 'rec'; render(); break;
    case 'editInc': incomeForm(find(S.income, id)); break;
    case 'editExp': expenseForm(find(S.expenses, id)); break;
    case 'editRec': recForm(find(S.recurring, id)); break;
    case 'settings': go('settings'); break;
    case 'setup': setupSheet(); break;
    case 'saveSetup': saveSetup(); break;
    case 'more': ui.histN += 60; render(); break;
    case 'prev': ui.off--; render(); break;
    case 'next': if (ui.off < 0) { ui.off++; render(); } break;
    case 'setGoal': editSetting('goalMonth'); break;
    case 'theme': S.settings.theme = S.settings.theme === 'light' ? 'dark' : 'light'; save(); render(); break;
    case 'remind': S.settings.remind = !S.settings.remind; save(); syncReminder(); render(); break;
    case 'tgRep': el.classList.toggle('on'); document.getElementById('repBox').style.display = el.classList.contains('on') ? '' : 'none'; if (!form.every) { form.every = 'week'; } if (form.day === undefined) form.day = pd(val('f_date') || today()).getDay(); break;
    case 'tgPause': el.classList.toggle('on'); break;
    case 'saveInc': saveInc(); break;
    case 'saveExp': saveExp(); break;
    case 'saveRec': saveRec(); break;
    case 'delInc': if (confirm('Delete these earnings?')) { del(S.income, id); done('Deleted'); } break;
    case 'delExp': if (confirm('Delete this expense?')) { del(S.expenses, id); done('Deleted'); } break;
    case 'delRec': if (confirm('Delete this regular cost? Past months will no longer include it.')) { del(S.recurring, id); done('Deleted'); } break;
    case 'goOnline': goOnline(); break;
    case 'goBreak': closeSession(); toast('On break. Breaks do not count as driving.'); break;
    case 'endShift': endShift(); break;
    case 'hoursLog': hoursLog(); break;
    case 'editSes': sesForm(find(S.sessions, id)); break;
    case 'addSes': sesForm(null); break;
    case 'saveSes': saveSes(); break;
    case 'delSes': if (confirm('Delete this driving time?')) { del(S.sessions, id); done('Deleted'); } break;
    case 'saveSet': saveSet(el.getAttribute('data-k')); break;
    case 'saveWd': { var wd = []; var bs = document.querySelectorAll('#wdPick button.on'); for (var i = 0; i < bs.length; i++) wd.push(+bs[i].getAttribute('data-wd')); if (!wd.length) { toast('Pick at least one day'); break; } S.settings.workDays = wd; save(); closeSheet(); render(); break; }
    case 'pickCur': S.settings.cur = el.getAttribute('data-v'); save(); closeSheet(); render(); break;
    case 'pickChoice': S.settings[el.getAttribute('data-k')] = el.getAttribute('data-v'); save(); closeSheet(); render(); break;
    case 'backup': backup(); break;
    case 'restore': document.getElementById('fileIn').click(); break;
    case 'csv': exportCsv(); break;
    case 'wipe': wipe(); break;
    case 'update': if (NATIVE && NATIVE.checkUpdate) { NATIVE.checkUpdate(true); toast('Checking…'); } break;
    case 'upGo': if (NATIVE) NATIVE.updateAction('download'); break;
    case 'upLater': if (NATIVE) NATIVE.updateAction('later'); closeSheet(); break;
    case 'upPerm': if (NATIVE) NATIVE.updateAction('permission'); break;
    case 'close': closeSheet(); break;
  }
});
document.addEventListener('input', function (ev) {
  if (ev.target.getAttribute('data-pay')) { payPreview(); return; }
  var k = ev.target.getAttribute('data-calc');
  if (k) { calc[k] = ev.target.value; var o = document.getElementById('calcOut'); if (o) o.innerHTML = calcOut(); }
});
document.addEventListener('change', function (ev) {
  if (ev.target.hasAttribute && ev.target.hasAttribute('data-wday')) { saveDayField(ev.target.getAttribute('data-wday'), ev.target.getAttribute('data-f'), ev.target.value); return; }
  if (ev.target.id === 'fileIn' && ev.target.files && ev.target.files[0]) restoreFile(ev.target.files[0]);
});
function swapOn(el, sel) { var all = el.parentNode.querySelectorAll(sel); for (var i = 0; i < all.length; i++) all[i].classList.remove('on'); el.classList.add('on'); }
function find(arr, id) { for (var i = 0; i < arr.length; i++) if (arr[i].id === id) return arr[i]; return null; }
function del(arr, id) { for (var i = 0; i < arr.length; i++) if (arr[i].id === id) { arr.splice(i, 1); return; } }
function done(msg) { save(); closeSheet(); render(); toast(msg); vibrate(); }

function saveInc() {
  var amount = num(val('f_amount')), tips = num(val('f_tips')), cash = num(val('f_cash'));
  if (!amount) { toast('Enter the total from the app'); return; }
  if (cash > amount) { toast('Cash is part of the total, so it cannot be more than the total'); return; }
  var x = form.id ? find(S.income, form.id) : { id: uid(), ts: Date.now() };
  x.platform = form.platform; x.amount = amount; x.tips = tips; x.bonus = 0;
  x.date = val('f_date') || today(); x.trips = num(val('f_trips')); x.hours = num(val('f_hours')); x.km = num(val('f_km')); x.note = val('f_note').trim();
  x.cash = cash;
  var nd = Math.round(num(val('f_days'))); if (nd > 1) x.days = Math.min(7, nd); else delete x.days;
  if (!form.id) S.income.push(x);
  S.lastPlatform = form.platform;
  done(form.id ? 'Updated' : 'Earnings saved');
}
function saveExp() {
  var amount = num(val('f_amount'));
  if (!amount) { toast('Enter the amount'); return; }
  var rep = document.getElementById('f_rep');
  if (rep && rep.classList.contains('on')) {
    var rr = readRep();
    S.recurring.push({ id: uid(), cat: form.cat, amount: amount, name: val('f_note').trim(), every: rr.every, day: rr.day, start: val('f_date') || today() });
    done('Regular cost added');
    return;
  }
  var x = form.id ? find(S.expenses, form.id) : { id: uid(), ts: Date.now() };
  x.cat = form.cat; x.amount = amount; x.date = val('f_date') || today(); x.note = val('f_note').trim();
  if (form.cat === 'fuel') {
    x.liters = num(val('f_liters')); x.odo = num(val('f_odo'));
    var cd = document.getElementById('f_card'); x.card = !cd || cd.classList.contains('on');
  } else { delete x.liters; delete x.odo; delete x.card; }
  if (!form.id) S.expenses.push(x);
  done(form.id ? 'Updated' : 'Expense saved');
}
function saveRec() {
  var amount = num(val('f_amount'));
  if (!amount) { toast('Enter the amount'); return; }
  var rr = readRep();
  var x = form.id ? find(S.recurring, form.id) : { id: uid() };
  x.cat = form.cat; x.amount = amount; x.name = val('f_name').trim(); x.every = rr.every; x.day = rr.day; x.start = val('f_start') || today();
  var p = document.getElementById('f_paused'); if (p) x.paused = p.classList.contains('on');
  var fl = document.getElementById('f_fleet'); if (fl) x.fleet = fl.classList.contains('on');
  if (!form.id) S.recurring.push(x);
  done(form.id ? 'Updated' : 'Regular cost added');
}
function saveSet(k) {
  var v = val('sv');
  if (k === 'remindTime') { S.settings.remindTime = v || '22:00'; save(); syncReminder(); }
  else if (k === 'carRent' || k === 'fleetFee') {
    var n0 = num(v); if (n0 < 0) { toast('Enter 0 or more'); return; }
    setWeeklyCost(k === 'carRent' ? 'carrent' : 'partner', n0); save();
  }
  else {
    var n = num(v);
    if (k === 'avgDays') n = Math.max(3, Math.min(90, Math.round(n) || 14));
    if ((k === 'partnerPct' || k === 'taxPct' || k === 'uberPct') && (n < 0 || n > 90)) { toast('Enter a % between 0 and 90'); return; }
    S.settings[k] = n; save();
  }
  closeSheet(); render(); toast('Saved');
}
/* ---------- Uber 12-hour limit: 12 h driving, then 6 h offline in one go resets it ---------- */
var LIMIT = 12 * 36e5, REST = 6 * 36e5;
function sessions() { return S.sessions.slice().sort(function (a, b) { return a.start - b.start; }); }
function isOnline() { var ss = sessions(); return ss.length > 0 && !ss[ss.length - 1].end; }
function limitState(now) {
  now = now || Date.now();
  var ss = sessions(), online = ss.length > 0 && !ss[ss.length - 1].end;
  var used = 0, blockStart = null, inBlock = [];
  for (var i = ss.length - 1; i >= 0; i--) {
    var x = ss[i], e = x.end || now;
    var gapAfter = i === ss.length - 1 ? (online ? 0 : now - e) : ss[i + 1].start - e;
    if (gapAfter >= REST) break;
    used += Math.max(0, Math.min(e, now) - x.start); blockStart = x.start; inBlock.unshift(x);
  }
  var last = ss[ss.length - 1];
  var r = { online: online, used: used, left: Math.max(0, LIMIT - used), over: used >= LIMIT, blockStart: blockStart, sessions: inBlock, now: now };
  if (online) { r.since = last.start; r.limitAt = now + r.left; }
  else if (used > 0) { r.offSince = last.end; r.resetAt = last.end + REST; r.restLeft = r.resetAt - now; }
  return r;
}
function hm(ms) { return hrs(Math.max(0, ms) / 36e5); }
function hmBig(ms) { var m = Math.round(Math.max(0, ms) / 6e4); return Math.floor(m / 60) + '<span class="cur" style="margin:0 4px 0 2px">h</span>' + pad(m % 60) + '<span class="cur" style="margin-left:2px">m</span>'; }
function clock(ts) { var d = new Date(ts), s = pad(d.getHours()) + ':' + pad(d.getMinutes()); return ds(d) !== today() ? WD[d.getDay()] + ' ' + s : s; }
function limitCard() {
  var L = limitState(), low = L.left < 36e5, tone = L.over ? 'neg' : low && L.used > 0 ? 'amb' : 'pos', msg;
  if (L.online && L.over) msg = '<b class="neg">12 hours reached. Go offline now.</b> After 6 hours offline in one go you get a fresh 12 hours.';
  else if (L.online) msg = '<span class="dot"></span>Online since ' + clock(L.since) + '. If you keep driving you reach 12 hours at <b>' + clock(L.limitAt) + '</b>.';
  else if (L.used > 0 && L.over) msg = 'Limit reached. Resting for ' + hm(L.now - L.offSince) + '. You can drive again at <b>' + clock(L.resetAt) + '</b>.';
  else if (L.used > 0) msg = 'Offline for ' + hm(L.now - L.offSince) + '. Stay offline until <b>' + clock(L.resetAt) + '</b> (' + hm(L.restLeft) + ' more) and your 12 hours reset. Shorter breaks do not reset.';
  else msg = 'Fresh 12 hours available. Tap Go online when you start driving.';
  return '<div class="card" id="limitCard">' + ch('clock', L.online ? 'g' : 'b', 'Driving hours', '12 h limit · 6 h rest resets') +
    '<div class="row" style="align-items:flex-end"><div><div class="eyebrow">Left to drive</div><div class="big md ' + tone + '">' + hmBig(L.left) + '</div></div>' +
    '<div style="text-align:right"><div class="eyebrow">Driven</div><div style="font-size:20px;font-weight:600;letter-spacing:-.3px;margin:4px 0 6px" class="num">' + hm(L.used) + '</div></div></div>' +
    '<div class="bar' + (low && !L.over ? ' amber' : '') + '"><div style="width:' + pct(L.used, LIMIT) + '%;' + (L.over ? 'background:var(--red)' : '') + '"></div></div>' +
    '<div class="small" style="margin:6px 0 12px">' + msg + '</div><div class="grid2">' +
    (L.online ? '<button class="btn" data-act="goBreak">' + icon('clock') + 'Break</button><button class="btn danger" data-act="endShift">' + icon('stop') + 'End shift</button>'
      : '<button class="btn' + (L.over ? '' : ' pri') + '" data-act="goOnline">' + icon('play') + (L.used > 0 ? 'Back online' : 'Go online') + '</button><button class="btn" data-act="hoursLog">' + icon('list') + 'Edit times</button>') +
    '</div>' + (L.online ? '<button class="small" data-act="hoursLog" style="color:var(--blue);margin-top:10px">Edit times</button>' : '') + '</div>';
}
function goOnline() {
  if (isOnline()) return;
  var cut = Date.now() - 60 * 864e5;
  S.sessions = S.sessions.filter(function (x) { return !x.end || x.end > cut; });
  var L = limitState();
  S.sessions.push({ id: uid(), start: Date.now(), end: null });
  save(); render(); vibrate();
  toast(L.over ? 'Careful: your 12 hours are used up.' : 'Online. ' + hm(L.left) + ' left to drive.');
  if (NATIVE && NATIVE.askNotifications) { try { NATIVE.askNotifications(); } catch (e) { } }
}
function closeSession() { var now = Date.now(); S.sessions.forEach(function (x) { if (!x.end) x.end = now; }); S.sessions = S.sessions.filter(function (x) { return x.end - x.start >= 6e4; }); save(); render(); }
function endShift() {
  var L = limitState();
  closeSession();
  var d = bizDs(L.blockStart || Date.now());
  var ex = null; S.income.forEach(function (x) { if (x.date === d && !num(x.hours)) ex = x; });
  incomeForm(ex || { date: d, platform: S.lastPlatform || 'Uber' });
  document.getElementById('f_hours').value = fmtN(Math.round(L.used / 36e5 * 10) / 10, 1).replace(/,0$/, '');
  toast('Shift: ' + hm(L.used) + ' driving. Now enter what you earned.');
}
function hoursLog() {
  var L = limitState(), ss = sessions().reverse().slice(0, 20);
  var h = '<div class="sh-title"><h2>Driving times</h2></div><div class="small mut" style="margin-bottom:10px">Forgot to tap Go online or Break? Fix the times here. Counted now: ' + hm(L.used) + ' of 12 h.</div>';
  if (!ss.length) h += '<div class="empty">No driving times yet.</div>';
  ss.forEach(function (x) {
    h += '<button class="item" data-act="editSes" data-id="' + x.id + '"><span class="ic g">' + icon('clock') + '</span><span class="mid"><div class="t1">' + clock(x.start) + ' - ' + (x.end ? clock(x.end) : 'now') + '</div><div class="t2">' + fmtDate(bizDs(x.start)) + (L.sessions.indexOf(x) >= 0 ? ' · counts in your 12 h now' : '') + '</div></span><span class="amt">' + hm((x.end || Date.now()) - x.start) + '</span></button>';
  });
  openSheet(h + '<button class="btn pri block" data-act="addSes" style="margin-top:8px">' + icon('plus') + 'Add driving time</button>');
}
function toLocalInput(ts) { var d = new Date(ts); return ds(d) + 'T' + pad(d.getHours()) + ':' + pad(d.getMinutes()); }
function fromLocalInput(v) { if (!v) return null; var p = v.split('T'), d = pd(p[0]), t = (p[1] || '0:0').split(':'); d.setHours(+t[0], +t[1], 0, 0); return d.getTime(); }
function sesForm(x) {
  form = { kind: 'ses', id: x ? x.id : null };
  var a = x ? x.start : Date.now() - 36e5, b = x ? x.end : Date.now();
  openSheet('<div class="sh-title"><h2>' + (x ? 'Edit driving time' : 'Add driving time') + '</h2>' + (x ? '<button class="iconbtn" data-act="delSes" data-id="' + x.id + '" style="color:var(--red)">' + icon('trash') + '</button>' : '') + '</div>' +
    '<div class="f"><label>Went online</label><input class="inp" id="f_s" type="datetime-local" value="' + toLocalInput(a) + '"></div>' +
    '<div class="f"><label>Went offline' + (x && !x.end ? ' (leave empty if still online)' : '') + '</label><input class="inp" id="f_e" type="datetime-local" value="' + (b ? toLocalInput(b) : '') + '"></div>' +
    '<button class="btn pri block" data-act="saveSes">Save</button>');
}
function saveSes() {
  var a = fromLocalInput(val('f_s')), b = fromLocalInput(val('f_e')), x = form.id ? find(S.sessions, form.id) : null;
  if (!a) { toast('Enter when you went online'); return; }
  if (!b && !(x && !x.end)) { toast('Enter when you went offline'); return; }
  if (b && b <= a) { toast('Offline time must be after online time'); return; }
  if (b && b - a > 20 * 36e5) { toast('That is over 20 hours. Check the times.'); return; }
  if (a > Date.now() + 6e4 || (b && b > Date.now() + 6e4)) { toast('Times cannot be in the future'); return; }
  if (!x) { x = { id: uid() }; S.sessions.push(x); }
  x.start = a; x.end = b || null;
  done('Saved');
}
function pushAlerts() {
  if (!NATIVE || !NATIVE.setAlerts) return;
  var L = limitState(), out = [];
  if (L.online) {
    if (L.left > 36e5) out.push({ at: L.limitAt - 36e5, title: '1 hour of driving left', body: 'You reach the 12 hour limit at ' + clock(L.limitAt) + '.' });
    if (L.left > 18e5) out.push({ at: L.limitAt - 18e5, title: '30 minutes of driving left', body: 'Plan your last trip. The 12 hour limit is at ' + clock(L.limitAt) + '.' });
    if (L.left > 0) out.push({ at: L.limitAt, title: '12 hours reached', body: 'Go offline now. After 6 hours offline in one go you get a fresh 12 hours.' });
  } else if (L.used > 0 && L.resetAt > Date.now()) out.push({ at: L.resetAt, title: 'Rest complete', body: 'Your 12 driving hours have reset. You can go online again.' });
  try { NATIVE.setAlerts(JSON.stringify(out)); } catch (e) { }
}

/* backup and export */
function saveFile(name, mime, text) {
  if (NATIVE && NATIVE.saveFile) { NATIVE.saveFile(name, mime, text); return; }
  var blob = new Blob([text], { type: mime }), a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click();
  setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
}
window.dbSaved = function (ok) {
  if (ok && window._pendingBackup) { S.settings.lastBackup = today(); save(); if (!sheetOpen) render(); }
  window._pendingBackup = false;
  toast(ok ? 'Saved' : 'Not saved');
};
function backup() {
  window._pendingBackup = true;
  saveFile('DriveBook-backup-' + today() + '.json', 'application/json', JSON.stringify({ app: 'DriveBook', exported: new Date().toISOString(), data: S }, null, 1));
  if (!NATIVE) { S.settings.lastBackup = today(); save(); render(); }
}
function restoreFile(f) {
  var r = new FileReader();
  r.onload = function () {
    try {
      var j = JSON.parse(r.result), d = j && j.data ? j.data : j;
      if (!d || !Array.isArray(d.income) || !Array.isArray(d.expenses)) throw new Error('bad');
      if (!confirm('Replace everything on this phone with this backup? (' + d.income.length + ' earnings, ' + d.expenses.length + ' expenses)')) return;
      S = merge(d); S.settings.setup = true; save(); go('home'); render(); toast('Backup restored');
    } catch (e) { toast('That file is not a DriveBook backup'); }
  };
  r.readAsText(f);
}
function exportCsv() {
  var rows = [['Date', 'Type', 'App / Category', 'Amount', 'Cash from riders', 'Tips', 'Bonus', 'Days', 'Trips', 'Hours', 'Km', 'Litres', 'Km on clock', 'Note']];
  entries().slice().reverse().forEach(function (e) {
    var x = e.d;
    if (e.k === 'inc') rows.push([x.date, 'Earnings', x.platform || 'Uber', num(x.amount), num(x.cash), num(x.tips), num(x.bonus), daysOf(x), num(x.trips), num(x.hours), num(x.km), '', '', x.note || '']);
    else if (e.k === 'fee') rows.push([x.date, 'Work cost', 'Partner fee (fleet took)', -num(x.amount), '', '', '', '', '', '', '', '', '', 'Week ' + x.week]);
    else rows.push([x.date, CATS[x.cat] && CATS[x.cat].w ? 'Work cost' : 'Living cost', (CATS[x.cat] || CATS.other).n, -num(x.amount), '', '', '', '', '', '', '', num(x.liters) || '', num(x.odo) || '', x.note || '']);
  });
  S.payouts.slice().sort(function (a, b) { return a.week < b.week ? -1 : 1; }).forEach(function (p) {
    var W = weekInfo(p.week);
    rows.push([p.date || paydayOf(p.week), 'Fleet payout (not income)', 'Week ' + p.week + ' to ' + addD(p.week, 6), num(p.received), W.cash, '', '', '', '', '', '', '', '',
      'Expected ' + fmtN(W.expected) + '; difference ' + fmtN(num(p.received) - W.expected) + (hasFleet(p) ? '; fleet took ' + fmtN(p.fleet) : '') + (p.note ? '; ' + p.note : '')]);
  });
  /* numbers get a decimal comma for Polish Excel; text is left as it is */
  var csv = '﻿' + rows.map(function (r) { return r.map(function (c) { c = typeof c === 'number' ? fmtN(c, Math.round(c) === c ? 0 : 2).replace(/ /g, '') : String(c); return /[;"\n]/.test(c) ? '"' + c.replace(/"/g, '""') + '"' : c; }).join(';'); }).join('\r\n');
  saveFile('DriveBook-' + today() + '.csv', 'text/csv', csv);
}
function wipe() {
  if (!confirm('Delete ALL your data on this phone? This cannot be undone. Save a backup first if unsure.')) return;
  if (!confirm('Are you sure? Everything will be deleted.')) return;
  S = merge(null); save(); go('home'); render(); toast('All data deleted');
}

/* ---------- Android extras ---------- */
function syncReminder() {
  if (!NATIVE || !NATIVE.setReminder) return;
  var p = (S.settings.remindTime || '22:00').split(':');
  try { NATIVE.setReminder(!!S.settings.remind, +p[0], +p[1]); } catch (e) { }
}
function pushWidget() {
  if (!NATIVE || !NATIVE.widget) return;
  try {
    var t = today(), d = sum(t, t), w = sum(weekStart(t), t), m = sum(monthStart(t), t), pm = project(monthStart(t), monthEnd(t));
    NATIVE.widget(JSON.stringify({ today: money0(d.gross), week: money0(w.net), month: money0(m.net), est: pm ? money0(pm.net) : '-' }));
  } catch (e) { }
}
window.dbOpen = function (what) {
  if (sheetOpen) closeSheet();
  if (what === 'addInc') setTimeout(incomeForm, 50);
  else if (what === 'addFuel') setTimeout(function () { expenseForm(null, 'fuel'); }, 50);
  else if (what === 'shift') { go('home'); goOnline(); }
  else go('home');
};
window.dbUpdate = function (o) {
  var s = o.state, h = '';
  if (s === 'checking') return;
  if (s === 'uptodate') { toast('You have the latest version (' + o.version + ')'); return; }
  if (s === 'failed') { toast(o.message || 'Update failed'); return; }
  if (s === 'available') h = '<div class="sh-title"><h2>Update available</h2></div><p>DriveBook ' + esc(o.version) + ' is ready.' + (o.size ? ' Size ' + (o.size / 1048576).toFixed(1) + ' MB.' : '') + '</p>' + (o.notes ? '<div class="note">' + esc(o.notes) + '</div>' : '') + '<p class="small mut">Your data stays as it is.</p><div class="grid2"><button class="btn" data-act="upLater">Later</button><button class="btn pri" data-act="upGo">Update</button></div>';
  else if (s === 'downloading') { var b = document.getElementById('upBar'); if (b) { b.style.width = Math.round(o.progress * 100) + '%'; return; } h = '<div class="sh-title"><h2>Downloading…</h2></div><div class="bar"><div id="upBar" style="width:' + Math.round(o.progress * 100) + '%"></div></div>'; }
  else if (s === 'permission') h = '<div class="sh-title"><h2>One more step</h2></div><p>Android needs your OK to let DriveBook install its own updates. Tap below, switch on <b>Allow from this source</b>, then come back.</p><button class="btn pri block" data-act="upPerm">Open settings</button>';
  else if (s === 'installing') h = '<div class="sh-title"><h2>Installing…</h2></div><p class="small mut">Tap Update if Android asks.</p>';
  else if (s === 'done') { closeSheet(); return; }
  if (h) openSheet(h);
};

/* ---------- start ---------- */
load();
render();
syncReminder();
if (!S.settings.setup && !S.income.length) setTimeout(setupSheet, 400);
setInterval(function () {
  var e = document.getElementById('limitCard');
  if (e && !sheetOpen) { var w = document.createElement('div'); w.innerHTML = limitCard(); fillIcons(w); e.parentNode.replaceChild(w.firstChild, e); }
}, 30000);
document.addEventListener('visibilitychange', function () { if (!document.hidden) { load(); if (!sheetOpen) render(); } });
function afterRender() { }
