'use strict';
/* Hisaabat (formerly DriveBook): simple earnings and costs tracker for ride-hailing drivers.
   All data lives on the phone (localStorage, mirrored to a file by the Android app).
   Keep this file free of ?. and ?? : the oldest supported WebView is Chrome 69. */
var VERSION = '2.1';
var KEY = 'drivebook.v1'; /* do not rename: existing data lives under this key */
var NATIVE = window.DBNative || null;
var IOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
var STANDALONE = !!(window.navigator.standalone || (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches));

/* ---------- icons ---------- */
var IC = {
  gaugei: '<path d="M4.5 17a8.5 8.5 0 1 1 15 0"/><path d="M12 13l4-4"/><circle cx="12" cy="13" r="1.3"/>',
  week: '<rect x="3" y="4" width="18" height="17" rx="3"/><path d="M3 9h18M8 2.5v3M16 2.5v3M7.5 13h2M11 13h2M14.5 13h2M7.5 17h2M11 17h2"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  chart: '<path d="M4 20V11M10 20V5M16 20v-6M22 20H2"/>',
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
  trash: '<path d="M4 7h16M10 11v6M14 11v6M5 7l1 13h12l1-13M9 7V4h6v3"/>',
  left: '<path d="M15 5l-7 7 7 7"/>',
  right: '<path d="M9 5l7 7-7 7"/>',
  down: '<path d="M5 9l7 7 7-7"/>',
  repeat: '<path d="M17 2l3 3-3 3"/><path d="M4 11V9a4 4 0 0 1 4-4h12M7 22l-3-3 3-3"/><path d="M20 13v2a4 4 0 0 1-4 4H4"/>',
  coins: '<circle cx="9" cy="9" r="6"/><path d="M15.5 9.3A6 6 0 1 1 9.3 15.5"/>',
  bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a2 2 0 0 0 3.4 0"/>',
  download: '<path d="M12 3v12M7 10l5 5 5-5M4 21h16"/>',
  upload: '<path d="M12 15V3M7 8l5-5 5 5M4 21h16"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>',
  refresh: '<path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/>',
  edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/>',
  bank: '<path d="M3 10l9-6 9 6"/><path d="M5 10v8M9.7 10v8M14.3 10v8M19 10v8M3 21h18"/>',
  cash: '<rect x="2" y="6" width="20" height="12" rx="2.5"/><circle cx="12" cy="12" r="2.6"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  alert: '<path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18v.01"/>',
  sound: '<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/>',
  share: '<path d="M12 3v13M7 8l5-5 5 5"/><path d="M5 12v8h14v-8"/>'
};
function icon(n) { return '<svg class="i" viewBox="0 0 24 24">' + (IC[n] || '') + '</svg>'; }

/* ---------- categories ---------- */
/* 1.3: every cost comes off the week's earnings (w: 1 for all), so there is one clear net. */
var CATS = {
  fuel: { n: 'Fuel', w: 1, i: 'fuel' },
  carrent: { n: 'Car rent', w: 1, i: 'car' },
  partner: { n: 'Fleet fee', w: 1, i: 'users' },
  wash: { n: 'Car wash', w: 1, i: 'drop' },
  service: { n: 'Repairs', w: 1, i: 'wrench' },
  parking: { n: 'Parking, tolls', w: 1, i: 'parking' },
  phone: { n: 'Phone', w: 1, i: 'phone' },
  insurance: { n: 'Insurance', w: 1, i: 'shield' },
  fines: { n: 'Fines', w: 1, i: 'ticket' },
  workother: { n: 'Other work cost', w: 1, i: 'box' },
  rent: { n: 'Room rent', w: 1, i: 'bed' },
  food: { n: 'Food', w: 1, i: 'food' },
  bills: { n: 'Bills', w: 1, i: 'bolt' },
  home: { n: 'Sent home', w: 1, i: 'send' },
  personal: { n: 'Personal', w: 1, i: 'bag' },
  other: { n: 'Other', w: 1, i: 'dots' }
};
/* apps you drive for: Uber by default, more can be added in Settings */
function apps() { var a = S && S.settings && Array.isArray(S.settings.apps) ? S.settings.apps : []; return a.length ? a : ['Uber']; }
var WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
var WDL = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
var MONL = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

/* ---------- helpers ---------- */
function pad(n) { return (n < 10 ? '0' : '') + n; }
function ds(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
function pd(s) { var p = s.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
function addD(s, n) { var d = pd(s); d.setDate(d.getDate() + n); return ds(d); }
/* the work day starts at 04:00: until 4 in the morning it still counts as the day before */
var DAY_START_H = 4;
function bizDs(ts) { return ds(new Date(ts - DAY_START_H * 36e5)); }
function today() { return bizDs(Date.now()); }
function weekStart(s) { var d = pd(s); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return ds(d); }
function monthStart(s) { return s.slice(0, 8) + '01'; }
function monthEnd(s) { var d = pd(s); return ds(new Date(d.getFullYear(), d.getMonth() + 1, 0)); }
function addM(s, n) { var d = pd(s); return ds(new Date(d.getFullYear(), d.getMonth() + n, 1)); }
function dayDiff(a, b) { return Math.round((pd(b) - pd(a)) / 864e5); }
function minS(a, b) { return a < b ? a : b; }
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
  if (d === undefined) d = Math.abs(v) >= 10000 || Math.round(v) === v ? 0 : 2;
  var n = fmtN(v, d);
  if (c === '€' || c === '£' || c === '$') return (n.charAt(0) === '-' ? '-' + c + n.slice(1) : c + n);
  return n + ' ' + c;
}
function money0(v) { return money(v, 0); }
function bigMoney(v, d) {
  var c = S.settings.cur;
  if (d === undefined) d = Math.abs(v) >= 1000 || Math.round(v) === v ? 0 : 2;
  var n = fmtN(v, d), p = n.split(','), main = p[0], dec = p[1] ? '<span class="dec">,' + p[1] + '</span>' : '';
  if (c === '€' || c === '£' || c === '$') return (main.charAt(0) === '-' ? '-' : '') + '<span class="cur pre">' + c + '</span>' + main.replace('-', '') + dec;
  return main + dec + '<span class="cur">' + esc(c) + '</span>';
}
function shortN(v) { var a = Math.abs(v); return (v < 0 ? '-' : '') + (a >= 1000 ? fmtN(a / 1000, a >= 10000 ? 0 : 1).replace(/,0$/, '') + 'k' : fmtN(a, 0)); }
function shortRange(a, b) { var x = pd(a), y = pd(b); if (a === b) return x.getDate() + ' ' + MON[x.getMonth()]; return x.getDate() + (x.getMonth() !== y.getMonth() ? ' ' + MON[x.getMonth()] : '') + ' - ' + y.getDate() + ' ' + MON[y.getMonth()]; }
function fmtDate(s, long) {
  var d = pd(s), t = today();
  if (s === t) return 'Today';
  if (s === addD(t, -1)) return 'Yesterday';
  return (long ? WDL : WD)[d.getDay()] + ', ' + d.getDate() + ' ' + MON[d.getMonth()] + (d.getFullYear() !== new Date().getFullYear() ? ' ' + d.getFullYear() : '');
}
function hrs(h) { var m = Math.round(h * 60); return Math.floor(m / 60) + 'h ' + pad(m % 60) + 'm'; }
function pct(a, b) { return b > 0 ? Math.max(0, Math.min(100, a / b * 100)) : 0; }
function plural(n, one, many) { return n + ' ' + (n === 1 ? one : many); }

/* ---------- data ---------- */
var DEFAULTS = {
  v: 2,
  settings: {
    cur: 'zł', earnMode: 'net', uberPct: 25, partnerPct: 0, taxPct: 0, workDays: [1, 2, 3, 4, 5, 6],
    goalMonth: 0, avgDays: 14, remind: true, remindTime: '00:00', setup: false, lastBackup: '',
    payday: 3, fleetTax: false, sound: true, motion: true, apps: ['Uber'], seeded13: false
  },
  income: [], expenses: [], recurring: [], payouts: []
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
  var o = clone(DEFAULTS), fresh = !(d && typeof d === 'object');
  if (!fresh) {
    for (var k in d) if (k !== 'settings') o[k] = d[k];
    if (d.settings) for (var s in d.settings) o.settings[s] = d.settings[s];
  }
  ['income', 'expenses', 'recurring', 'payouts'].forEach(function (k) { if (!Array.isArray(o[k])) o[k] = []; });
  if (!o.weekAdj || typeof o.weekAdj !== 'object' || Array.isArray(o.weekAdj)) o.weekAdj = {};
  var st = o.settings;
  var pdy = parseInt(st.payday, 10); st.payday = pdy >= 0 && pdy <= 6 ? pdy : 3;
  st.fleetTax = !!st.fleetTax;
  if (!Array.isArray(st.workDays) || !st.workDays.length) st.workDays = [1, 2, 3, 4, 5, 6];
  /* 1.3: PLN only, you type the total the app shows, Uber only unless you add apps */
  st.cur = 'zł'; st.earnMode = 'net'; st.setup = true;
  if (!Array.isArray(st.apps) || !st.apps.length) st.apps = ['Uber'];
  /* 1.3: weekly car rent 600 and fleet fee 170, counted every week, taken by the fleet from the payout */
  if (!st.seeded13) {
    var first = today();
    o.income.concat(o.expenses).forEach(function (x) { if (x.date && x.date < first) first = x.date; });
    var from = weekStart(first), back = addD(weekStart(today()), -42);
    if (back < from) from = back;
    var hasActive = function (cat) { return o.recurring.some(function (r) { return r.cat === cat && !r.paused && (!r.end || r.end >= today()); }); };
    if (!hasActive('carrent')) o.recurring.push({ id: uid(), cat: 'carrent', auto: true, every: 'week', day: 1, name: 'Car rent', amount: 600, start: from, fleet: true });
    if (!hasActive('partner') && !num(st.partnerPct)) o.recurring.push({ id: uid(), cat: 'partner', auto: true, every: 'week', day: 1, name: 'Fleet fee', amount: 170, start: from, fleet: true });
    st.seeded13 = true;
  }
  /* 2.0: the driving timer is gone; nightly reminder at midnight and sounds are on by default */
  delete o.sessions; delete o.shift; delete st.theme;
  if (!st.v2) { st.v2 = true; st.remind = true; st.remindTime = '00:00'; if (st.sound === undefined) st.sound = true; }
  if (st.sound === undefined) st.sound = true;
  if (st.motion === undefined) st.motion = true;
  o.v = 2;
  return o;
}
/* the weekly cost that is in use now (car rent or fleet fee) */
function weeklyCost(cat) {
  var t = today(), best = null;
  S.recurring.forEach(function (r) { if (r.cat === cat && r.every === 'week' && !r.paused && (!r.end || r.end >= t) && (!best || (r.start || '') > (best.start || ''))) best = r; });
  return best;
}
/* change a weekly cost from this week on; past weeks keep the old amount */
function setWeeklyCost(cat, amount) {
  var ws = weekStart(today()), r = weeklyCost(cat);
  if (r && num(r.amount) === amount) return;
  if (r) {
    if ((r.start || '') < ws) r.end = addD(ws, -1);
    else { if (amount > 0) { r.amount = amount; return; } del(S.recurring, r.id); return; }
  }
  if (amount > 0) S.recurring.push({ id: uid(), cat: cat, auto: true, every: 'week', day: 1, name: cat === 'carrent' ? 'Car rent' : 'Fleet fee', amount: amount, start: ws, fleet: true });
}
function save() {
  var j = JSON.stringify(S);
  try { localStorage.setItem(KEY, j); } catch (e) { }
  if (NATIVE && NATIVE.mirror) { try { NATIVE.mirror(j); } catch (e) { } }
  pushWidget();
}

/* ---------- money maths ---------- */
function isWork(cat) { return CATS[cat] ? CATS[cat].w === 1 : false; }
function earnOf(x) { var e = num(x.amount); if (S.settings.earnMode === 'fares') e = e * (1 - num(S.settings.uberPct) / 100); return e; }
/* 1.3: the amount typed is the total the Uber app shows; cash and tips are already in it */
function grossOf(x) { return earnOf(x); }
function daysOf(x) { var n = Math.round(num(x.days)); return n > 1 ? Math.min(n, 7) : 1; }

/* regular costs that fall between dates a and b (inclusive) */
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
      if (!hit) continue;
      var amt = num(r.amount), A = r.every === 'week' && (r.cat === 'carrent' || r.cat === 'partner') && S.weekAdj ? S.weekAdj[weekStart(d)] : null;
      if (A && typeof A[r.cat] === 'number') amt = A[r.cat]; /* changed for that week only */
      out.push({ id: r.id, name: r.name, cat: r.cat, amount: amt, date: d, rec: true, adj: !!(A && typeof A[r.cat] === 'number') });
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

/* totals for dates a..b */
function sum(a, b) {
  var st = S.settings;
  var r = { a: a, b: b, gross: 0, earn: 0, fares: 0, tips: 0, bonus: 0, trips: 0, hours: 0, km: 0, days: 0, cash: 0, n: 0,
    workVar: 0, livingVar: 0, workFix: 0, livingFix: 0, cats: {}, fuel: 0, plat: {}, byDay: {}, fleet: 0 };
  var seen = {}, multi = 0, FM = fleetMap(), pBase = 0;
  S.income.forEach(function (x) {
    if (x.date < a || x.date > b) return;
    var g = grossOf(x), nd = daysOf(x);
    if (!(weekStart(x.date) in FM)) pBase += g;
    r.gross += g; r.earn += earnOf(x); r.fares += num(x.amount); r.tips += num(x.tips); r.bonus += num(x.bonus);
    r.trips += num(x.trips); r.hours += num(x.hours); r.km += num(x.km); r.cash += num(x.cash); r.n++;
    if (nd > 1) multi += nd; else seen[x.date] = 1;
    var p = x.platform || 'Uber'; r.plat[p] = (r.plat[p] || 0) + g;
    var bd = r.byDay[x.date] || (r.byDay[x.date] = { gross: 0, cost: 0, cash: 0 }); bd.gross += g; bd.cash += num(x.cash);
  });
  r.days = Object.keys(seen).length + multi;
  function addCost(e, fixed) {
    var amt = num(e.amount), w = isWork(e.cat);
    if (w) { if (fixed) r.workFix += amt; else r.workVar += amt; }
    else { if (fixed) r.livingFix += amt; else r.livingVar += amt; }
    r.cats[e.cat] = (r.cats[e.cat] || 0) + amt;
    if (e.cat === 'fuel') r.fuel += amt;
    var bd = r.byDay[e.date] || (r.byDay[e.date] = { gross: 0, cost: 0, cash: 0 }); bd.cost += amt;
  }
  S.expenses.forEach(function (e) { if (e.date >= a && e.date <= b) addCost(e, false); });
  /* a week where the fleet fee was typed: that amount replaces the automatic partner fees */
  /* older weeks where you typed what the fleet took: that number already covers everything the fleet takes */
  recurIn(a, b).forEach(function (e) { if (weekStart(e.date) in FM) { var rr = find(S.recurring, e.id); if (e.cat === 'partner' || (rr && rr.fleet)) return; } addCost(e, true); });
  S.payouts.forEach(function (p) { var d = fleetDate(p); if (hasFleet(p) && d >= a && d <= b) { addCost({ cat: 'partner', amount: p.fleet, date: d }, true); r.fleet += num(p.fleet); } });
  r.work = r.workVar + r.workFix;
  r.living = r.livingVar + r.livingFix;
  r.uberFee = st.earnMode === 'fares' ? r.fares - r.earn : 0;
  r.partner = pBase * num(st.partnerPct) / 100;
  r.tax = r.gross * num(st.taxPct) / 100;
  r.costs = r.work + r.partner + r.tax;
  r.net = r.gross - r.costs;
  r.left = r.net - r.living;
  return r;
}

/* ---------- fleet payouts ---------- */
function hasFleet(p) { return typeof p.fleet === 'number' && isFinite(p.fleet); }
function fleetDate(p) { return addD(p.week, 6); }
function fleetMap() { var m = {}; S.payouts.forEach(function (p) { if (hasFleet(p)) m[p.week] = (m[p.week] || 0) + p.fleet; }); return m; }
function autoPartner() { return num(S.settings.partnerPct) > 0 || S.recurring.some(function (r) { return !r.paused && r.cat === 'partner' && (!r.end || r.end >= today()); }); }
function fleetEst() {
  if (autoPartner()) return 0;
  var best = null, cut = addD(weekStart(today()), -56);
  S.payouts.forEach(function (p) { if (hasFleet(p) && p.week >= cut && (!best || p.week > best.week)) best = p; });
  return best ? best.fleet : 0;
}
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
function gotPay(p) { return !!p && p.received !== null && p.received !== undefined && p.received !== ''; }
function payoutOf(wk) { for (var i = 0; i < S.payouts.length; i++) if (S.payouts[i].week === wk) return S.payouts[i]; return null; }
function paydayOf(wk) { var d = addD(wk, 7), pdw = +S.settings.payday; while (pd(d).getDay() !== pdw) d = addD(d, 1); return d; }
function lastFleet() { var best = null; S.payouts.forEach(function (p) { if (hasFleet(p) && (!best || p.week > best.week)) best = p; }); return best ? best.fleet : null; }
/* what the fleet should send for week wk. fleet: typed amount (older payouts), or null for automatic */
function weekInfo(wk, fleet) {
  var st = S.settings, b = addD(wk, 6), gross = 0, cash = 0, n = 0;
  S.income.forEach(function (x) { if (x.date >= wk && x.date <= b) { gross += grossOf(x); cash += num(x.cash); n++; } });
  if (fleet === undefined) { var p = payoutOf(wk); fleet = p && hasFleet(p) ? p.fleet : null; }
  var o = { wk: wk, end: b, gross: gross, cash: cash, n: n, tax: st.fleetTax ? gross * num(st.taxPct) / 100 : 0, items: [], fuel: 0, partner: 0, fixed: 0 };
  /* fuel paid with the fleet fuel card: the fleet takes it from the payout */
  S.expenses.forEach(function (e) { if (e.cat === 'fuel' && fuelCard(e) && e.date >= wk && e.date <= b) o.fuel += num(e.amount); });
  if (fleet !== null && fleet !== undefined) { o.typed = true; o.fleet = fleet; o.fuel = 0; o.ded = fleet + o.tax; }
  else {
    o.partner = gross * num(st.partnerPct) / 100;
    recurIn(wk, b).forEach(function (e) { var r = find(S.recurring, e.id); if (e.cat === 'partner' || (r && r.fleet)) { o.fixed += e.amount; o.items.push(e); } });
    o.fleet = o.partner + o.fixed; o.ded = o.fleet + o.tax + o.fuel;
  }
  o.expected = gross - cash - o.ded;
  /* costs you paid yourself (car wash, food...): they come off what you keep, not off the payout */
  o.own = 0;
  S.expenses.forEach(function (e) { if (e.date >= wk && e.date <= b && !(e.cat === 'fuel' && fuelCard(e) && !o.typed)) o.own += num(e.amount); });
  recurIn(wk, b).forEach(function (e) { var r = find(S.recurring, e.id); if (!(e.cat === 'partner' || (r && r.fleet))) o.own += e.amount; });
  return o;
}
/* fuel is on the fleet card unless you said you paid it yourself */
function fuelCard(e) { return e.card !== false; }
/* one week: the Uber total, every cost, and the net that is yours */
function weekBreak(wk) {
  var W = weekInfo(wk), st = S.settings, L = [], tax = W.gross * num(st.taxPct) / 100, fees = 0;
  if (W.typed) { L.push(['What the fleet took', W.fleet]); fees = W.fleet; }
  else {
    if (W.partner) L.push(['Fleet fee ' + fmtN(num(st.partnerPct), 1) + '%', W.partner]);
    var g = {}, order = [];
    var gc = {}, ga = {};
    W.items.forEach(function (e) { var n = e.name || (CATS[e.cat] || CATS.other).n; if (!(n in g)) { g[n] = 0; order.push(n); gc[n] = e.cat; } g[n] += e.amount; if (e.adj) ga[n] = 1; });
    order.forEach(function (n) { L.push([esc(n), g[n], gc[n], !!ga[n]]); });
    fees = W.partner + W.fixed;
  }
  if (W.fuel) L.push(['Fuel (fleet card)', W.fuel]);
  if (tax) L.push(['Tax / ZUS', tax]);
  if (W.own) L.push(['Other costs you paid', W.own]);
  return { W: W, L: L, tax: tax, net: W.gross - fees - W.fuel - tax - W.own };
}
function diffWords(diff) {
  if (Math.abs(diff) < 1) return { c: 'pos', i: 'check', t: 'Matches. All good.' };
  if (diff < 0) return { c: 'neg', i: 'alert', t: 'Fleet paid ' + money(-diff) + ' less than expected.' };
  return { c: 'amb', i: 'info', t: 'Fleet paid ' + money(diff) + ' more than expected.' };
}

/* recent pace from the last N days */
function basis() {
  var t = today(), n = Math.max(3, num(S.settings.avgDays) || 14);
  var r = sum(addD(t, -(n - 1)), t);
  if (!r.days) {
    var all = S.income.map(function (x) { return x.date; }).sort();
    if (all.length) { r = sum(all[0], t); n = dayDiff(all[0], t) + 1; }
  }
  if (!r.days) return null;
  return { days: r.days, span: n, perDay: r.gross / r.days, varPerDay: r.workVar / r.days, livPerCal: r.livingVar / n, perHour: r.hours ? r.gross / r.hours : 0 };
}
function workDaysLeft(from, b) { var wd = S.settings.workDays, n = 0; for (var d = from; d <= b; d = addD(d, 1)) if (wd.indexOf(pd(d).getDay()) >= 0) n++; return n; }
/* estimate for a period that contains today */
function project(a, b) {
  var B = basis(); if (!B) return null;
  var st = S.settings, t = today(), act = sum(a, t);
  var doneToday = S.income.some(function (x) { return x.date === t; });
  var rem = workDaysLeft(doneToday ? addD(t, 1) : t, b);
  var fix = sum(addD(t, 1), b);
  var g = act.gross + B.perDay * rem, p = num(st.partnerPct) / 100, tx = num(st.taxPct) / 100;
  var work = act.work + B.varPerDay * rem + fix.workFix + fleetPending(a, b);
  var living = act.living + B.livPerCal * Math.max(0, dayDiff(t, b)) + fix.livingFix;
  var net = g * (1 - p - tx) - work;
  return { gross: g, net: net, left: net - living, rem: rem, act: act, B: B,
    needPerDay: function (goal) { var k = 1 - p - tx; if (k <= 0) return null; var need = (goal + work) / k - act.gross; if (need <= 0) return 0; return rem > 0 ? need / rem : Infinity; } };
}

/* ---------- sound ---------- */
var AC = null;
function snd(kind) {
  if (!S.settings.sound) return;
  try {
    var A = window.AudioContext || window.webkitAudioContext; if (!A) return;
    AC = AC || new A(); if (AC.state === 'suspended') AC.resume();
    var t = AC.currentTime + 0.01;
    var seq = { save: [[784, 0], [1175, 0.07], [1568, 0.14]], del: [[660, 0], [392, 0.09]], ok: [[988, 0], [1480, 0.08]], tap: [[1800, 0]] }[kind] || [[1046, 0]];
    var vol = kind === 'tap' ? 0.035 : 0.14;
    seq.forEach(function (n) {
      [['sine', 1, 1], ['triangle', 0.5, 0.35]].forEach(function (v) {
        var o = AC.createOscillator(), g = AC.createGain();
        o.type = v[0]; o.frequency.setValueAtTime(n[0] * v[1], t + n[1]);
        g.gain.setValueAtTime(0.0001, t + n[1]);
        g.gain.exponentialRampToValueAtTime(vol * v[2], t + n[1] + 0.012);
        g.gain.exponentialRampToValueAtTime(0.0001, t + n[1] + (kind === 'tap' ? 0.06 : 0.32));
        o.connect(g); g.connect(AC.destination); o.start(t + n[1]); o.stop(t + n[1] + 0.36);
      });
    });
  } catch (e) { }
}
/* ---------- your car on the home screen ---------- */
/* img: rendered side view (transparent); w: tyre circles in image pixels [cx, cy, r] for the spinning wheels */
var CARS = {
  prius: { n: 'Toyota Prius', y: '2013 to 2015', img: 'cars/prius.webp', W: 1264, H: 458, w: [[225.5, 341.8, 113.5], [1003.7, 341.8, 113.5]] },
  auris: { n: 'Toyota Auris Touring Sports', y: '2013 to 2015', img: 'cars/auris.webp', W: 1263, H: 415, w: [[260.1, 310.4, 100.3], [992.7, 310.4, 100.3]] }
};
function carKind() { var k = S.settings.car; return k === 'none' ? null : CARS[k] ? k : 'prius'; }
function skyline() {
  var r = '', x = 0, i = 0;
  while (x < 800) { var w = 18 + (i * 37) % 30, h = 16 + (i * 53) % 46; r += '<rect x="' + x + '" y="' + (64 - h) + '" width="' + w + '" height="' + h + '"/>'; if (i % 3 === 0) r += '<rect class="wl" x="' + (x + 5) + '" y="' + (68 - h) + '" width="3" height="3"/>'; x += w + 4; i++; }
  return '<svg class="sky" viewBox="0 0 1600 64" preserveAspectRatio="none"><g>' + r + '</g><g transform="translate(800 0)">' + r + '</g></svg>';
}
function garage() {
  var k = carKind(); if (!k) return '';
  var c = CARS[k], bw = Math.min(Math.max(240, (window.innerWidth || 360) - 64), 500), sc = bw / c.W, bh = c.H * sc;
  var wheels = c.w.map(function (q) {
    var rr = q[2] * 0.72, d = rr * 2 * sc;
    return '<div class="whl" style="left:' + ((q[0] - rr) * sc).toFixed(1) + 'px;top:' + ((q[1] - rr) * sc).toFixed(1) + 'px;width:' + d.toFixed(1) + 'px;height:' + d.toFixed(1) + 'px;' +
      'background-image:url(' + c.img + ');background-size:' + bw.toFixed(1) + 'px ' + bh.toFixed(1) + 'px;background-position:' + (-(q[0] - rr) * sc).toFixed(1) + 'px ' + (-(q[1] - rr) * sc).toFixed(1) + 'px"></div>';
  }).join('');
  return '<div class="garage">' + skyline() + '<div class="streak a"></div><div class="streak b"></div><div class="road"><div class="lane"></div></div>' +
    '<div class="carbox" style="width:' + bw.toFixed(0) + 'px;height:' + bh.toFixed(0) + 'px;margin-left:' + (-bw / 2).toFixed(0) + 'px">' +
    '<div class="shadow"></div><div class="beam"></div><img class="body" src="' + c.img + '" alt="">' + wheels + '</div>' +
    '</div>';
}
/* electric start: "ready" chime, a soft relay click, then a rising motor whine */
var started = false;
function startSound(force) {
  if (!force && started) return;
  started = true;
  try {
    var A = window.AudioContext || window.webkitAudioContext; if (!A) return;
    AC = AC || new A(); if (AC.state === 'suspended') AC.resume();
    if (AC.state === 'suspended' && !force) { started = false; return; }
    var t = AC.currentTime + 0.05;
    function tone(f, at, len, vol, type) { var o = AC.createOscillator(), g = AC.createGain(); o.type = type || 'sine'; o.frequency.setValueAtTime(f, t + at); g.gain.setValueAtTime(0.0001, t + at); g.gain.exponentialRampToValueAtTime(vol, t + at + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + at + len); o.connect(g); g.connect(AC.destination); o.start(t + at); o.stop(t + at + len + 0.05); }
    tone(1046, 0, 0.35, 0.12); tone(1568, 0.12, 0.45, 0.1);
    tone(70, 0.42, 0.22, 0.18, 'triangle');
    var o = AC.createOscillator(), o2 = AC.createOscillator(), f = AC.createBiquadFilter(), g = AC.createGain(), g2 = AC.createGain();
    o.type = 'sawtooth'; o2.type = 'sine';
    o.frequency.setValueAtTime(110, t + 0.5); o.frequency.exponentialRampToValueAtTime(820, t + 2.0);
    o2.frequency.setValueAtTime(225, t + 0.5); o2.frequency.exponentialRampToValueAtTime(1660, t + 2.0);
    f.type = 'lowpass'; f.Q.value = 7; f.frequency.setValueAtTime(500, t + 0.5); f.frequency.exponentialRampToValueAtTime(3200, t + 2.0);
    g.gain.setValueAtTime(0.0001, t + 0.5); g.gain.exponentialRampToValueAtTime(0.07, t + 0.9); g.gain.exponentialRampToValueAtTime(0.045, t + 1.7); g.gain.exponentialRampToValueAtTime(0.0001, t + 2.4);
    g2.gain.setValueAtTime(0.0001, t + 0.5); g2.gain.exponentialRampToValueAtTime(0.03, t + 1.0); g2.gain.exponentialRampToValueAtTime(0.0001, t + 2.3);
    o.connect(f); f.connect(g); g.connect(AC.destination); o2.connect(g2); g2.connect(AC.destination);
    o.start(t + 0.5); o2.start(t + 0.5); o.stop(t + 2.5); o2.stop(t + 2.5);
    /* air rushing past */
    var n = AC.createBufferSource(), buf = AC.createBuffer(1, AC.sampleRate * 2, AC.sampleRate), ch = buf.getChannelData(0);
    for (var i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1;
    n.buffer = buf; var bp = AC.createBiquadFilter(), gn = AC.createGain(); bp.type = 'bandpass'; bp.Q.value = 1.2;
    bp.frequency.setValueAtTime(400, t + 0.8); bp.frequency.exponentialRampToValueAtTime(2400, t + 2.2);
    gn.gain.setValueAtTime(0.0001, t + 0.8); gn.gain.exponentialRampToValueAtTime(0.035, t + 1.6); gn.gain.exponentialRampToValueAtTime(0.0001, t + 2.6);
    n.connect(bp); bp.connect(gn); gn.connect(AC.destination); n.start(t + 0.8); n.stop(t + 2.7);
  } catch (e) { started = false; }
}
/* car switching off: a falling motor note and a soft low chime; plays once when you leave the app */
function stopSound() {
  try {
    var A = window.AudioContext || window.webkitAudioContext; if (!A) return false;
    AC = AC || new A(); if (AC.state === 'suspended') AC.resume();
    if (AC.state === 'suspended') return false;
    var t = AC.currentTime + 0.02, o = AC.createOscillator(), f = AC.createBiquadFilter(), g = AC.createGain();
    o.type = 'sawtooth'; o.frequency.setValueAtTime(700, t); o.frequency.exponentialRampToValueAtTime(70, t + 0.75);
    f.type = 'lowpass'; f.Q.value = 6; f.frequency.setValueAtTime(2600, t); f.frequency.exponentialRampToValueAtTime(300, t + 0.75);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.06, t + 0.05); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.8);
    o.connect(f); f.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + 0.85);
    [[784, 0.15], [523, 0.32]].forEach(function (n) { var q = AC.createOscillator(), h = AC.createGain(); q.type = 'sine'; q.frequency.setValueAtTime(n[0], t + n[1]); h.gain.setValueAtTime(0.0001, t + n[1]); h.gain.exponentialRampToValueAtTime(0.09, t + n[1] + 0.02); h.gain.exponentialRampToValueAtTime(0.0001, t + n[1] + 0.4); q.connect(h); h.connect(AC.destination); q.start(t + n[1]); q.stop(t + n[1] + 0.45); });
    return true;
  } catch (e) { return false; }
}
function flash() { var f = document.getElementById('flash'); f.className = ''; void f.offsetWidth; f.className = 'go'; }

/* ---------- UI plumbing ---------- */
var tab = 'home', ui = { wk: null, ov: 'month', open: {}, ovN: 16 };
var $view = document.getElementById('view');
function render() {
  document.body.className = S.settings.motion ? '' : 'calm';
  var f = { home: vHome, week: vWeek, over: vOver, settings: vSettings }[tab] || vHome;
  $view.innerHTML = f();
  var dock = document.querySelectorAll('#dock [data-tab]');
  for (var i = 0; i < dock.length; i++) dock[i].className = dock[i].getAttribute('data-tab') === tab ? 'on' : '';
  fillIcons(document);
  afterRender();
}
function fillIcons(root) { var els = root.querySelectorAll('i[data-ic]'); for (var i = 0; i < els.length; i++) els[i].outerHTML = icon(els[i].getAttribute('data-ic')); }
function go(t) {
  if (tab === t) return;
  tab = t; $view.className = 'anim'; render(); window.scrollTo(0, 0); snd('tap');
  clearTimeout(go._t); go._t = setTimeout(function () { $view.className = ''; }, 800);
}
function toast(msg) {
  var t = document.getElementById('toast'); t.textContent = msg; t.className = 'show';
  clearTimeout(toast._t); toast._t = setTimeout(function () { t.className = ''; }, 2300);
}
function vibrate() { try { if (navigator.vibrate) navigator.vibrate(14); } catch (e) { } }
/* gauges and bars fill up after the page is drawn; numbers count up */
function afterRender() {
  var g = $view.querySelectorAll('[data-off]');
  var bars = $view.querySelectorAll('[data-h]');
  var cnt = $view.querySelectorAll('[data-count]');
  requestAnimationFrame(function () { requestAnimationFrame(function () {
    for (var i = 0; i < g.length; i++) g[i].style.strokeDashoffset = g[i].getAttribute('data-off');
    for (i = 0; i < bars.length; i++) bars[i].style.height = bars[i].getAttribute('data-h');
  }); });
  for (var j = 0; j < cnt.length; j++) countUp(cnt[j]);
}
function countUp(el) {
  var to = +el.getAttribute('data-count'), t0 = null, dur = 900;
  if (!S.settings.motion || !to) { el.innerHTML = bigMoney(to); return; }
  function step(ts) {
    if (!t0) t0 = ts;
    var k = Math.min(1, (ts - t0) / dur), e = 1 - Math.pow(1 - k, 3);
    el.innerHTML = bigMoney(k < 1 ? Math.round(to * e) : to);
    if (k < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}

/* sheet */
var sheetOpen = false;
function openSheet(html) {
  var sh = document.getElementById('sheet');
  sh.innerHTML = '<div class="grab"></div>' + html;
  fillIcons(sh);
  sh.scrollTop = 0;
  document.getElementById('sheetwrap').className = 'open';
  if (!sheetOpen) { try { history.pushState({ sheet: 1 }, ''); } catch (e) { } }
  sheetOpen = true;
}
function closeSheet(fromPop) {
  if (!sheetOpen) return;
  sheetOpen = false;
  if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
  document.getElementById('sheetwrap').className = '';
  if (!fromPop) { try { history.back(); } catch (e) { } }
}
window.addEventListener('popstate', function () { if (sheetOpen) closeSheet(true); });
document.getElementById('scrim').addEventListener('click', function () { closeSheet(); });
(function () {
  var sh = document.getElementById('sheet'), y0 = null, dy = 0;
  sh.addEventListener('touchstart', function (e) { var t = e.target; y0 = sh.scrollTop <= 0 && !(t.tagName === 'INPUT') ? e.touches[0].clientY : null; dy = 0; }, { passive: true });
  sh.addEventListener('touchmove', function (e) { if (y0 === null) return; dy = e.touches[0].clientY - y0; if (dy > 0) { sh.style.transition = 'none'; sh.style.transform = 'translateY(' + dy + 'px)'; } }, { passive: true });
  sh.addEventListener('touchend', function () { sh.style.transition = ''; sh.style.transform = ''; if (y0 !== null && dy > 110) closeSheet(); y0 = null; });
})();
window.dbBack = function () {
  if (sheetOpen) { closeSheet(); return 'ok'; }
  if (tab !== 'home') { go('home'); return 'ok'; }
  /* leaving: let the car switch off first */
  started = false;
  return stopSound() ? 'later' : 'exit';
};

/* ---------- building blocks ---------- */
function ch(dot, title, meta) { return '<div class="ch"><span class="dot ' + (dot || '') + '"></span><span class="lbl">' + title + '</span>' + (meta ? '<small>' + meta + '</small>' : '') + '</div>'; }
function ro(items) { return '<div class="ro">' + items.map(function (x) { return '<div><div class="k">' + x[0] + '</div><div class="v ' + (x[2] || '') + '">' + x[1] + '</div></div>'; }).join('') + '</div>'; }
function tile(k, v, cls, s) { return '<div class="tile"><div class="k">' + k + '</div><div class="v ' + (cls || '') + '">' + v + '</div>' + (s ? '<div class="s">' + s + '</div>' : '') + '</div>'; }
function kv(k, v, cls, rowCls) { return '<div class="kv ' + (rowCls || '') + '"><span>' + k + '</span><b class="' + (cls || '') + '">' + v + '</b></div>'; }
/* a cost line of a week; car rent and fleet fee can be changed for that week */
function costRow(l, wk) {
  if (l[2] !== 'carrent' && l[2] !== 'partner') return kv(l[0], minus(l[1]));
  return '<button class="kv adj" data-act="adjWeek" data-week="' + wk + '" data-c="' + l[2] + '"><span>' + l[0] + (l[3] ? ' <span class="tag">this week</span>' : '') + ' ' + icon('edit') + '</span><b>' + minus(l[1]) + '</b></button>';
}
/* the normal weekly amount of car rent or fleet fee in week wk */
function normalWeekly(wk, cat) {
  var e = addD(wk, 6), best = null;
  S.recurring.forEach(function (r) { if (r.cat === cat && r.every === 'week' && !r.paused && (!r.start || r.start <= e) && (!r.end || r.end >= wk) && (!best || (r.start || '') > (best.start || ''))) best = r; });
  return best ? num(best.amount) : 0;
}
function adjSheet(wk, cat) {
  var name = cat === 'carrent' ? 'Car rent' : 'Fleet fee', norm = normalWeekly(wk, cat), A = S.weekAdj[wk] || {}, cur = typeof A[cat] === 'number' ? A[cat] : norm;
  var worked = {}; S.income.forEach(function (x) { if (x.date >= wk && x.date <= addD(wk, 6)) worked[x.date] = 1; });
  var n = Object.keys(worked).length, per = norm / 7;
  form = { kind: 'adj', week: wk, cat: cat };
  var chips = [[norm, 'Normal ' + money0(norm)]];
  if (n > 0 && n < 7) chips.push([Math.round(per * n), 'Only the ' + n + ' days I drove: ' + money0(Math.round(per * n))]);
  chips.push([0, 'Nothing this week']);
  openSheet('<div class="sh-title"><div><h2>' + name + '</h2><div class="sub">Week ' + shortRange(wk, addD(wk, 6)) + ' only</div></div></div>' +
    '<div class="f pre"><input class="inp bigin" id="sv" inputmode="decimal" autocomplete="off" value="' + cur + '" style="color:var(--red)"><span>' + S.settings.cur + '</span></div>' +
    '<div class="chips">' + chips.map(function (c) { return '<button class="chip" data-act="adjPick" data-v="' + c[0] + '">' + c[1] + '</button>'; }).join('') + '</div>' +
    '<div class="help">Changes only this week, for example when you did not drive every day. Other weeks keep the normal ' + money0(norm) + '. To change it for every week, use Settings.</div>' +
    '<button class="btn pri block" data-act="adjSave">' + icon('check') + 'Save for this week</button>' +
    (typeof A[cat] === 'number' ? '<button class="btn block" style="margin-top:8px" data-act="adjReset">Back to normal (' + money0(norm) + ')</button>' : ''));
}
function adjSet(v) {
  var wk = form.week, cat = form.cat, norm = normalWeekly(wk, cat), A = S.weekAdj[wk] || (S.weekAdj[wk] = {});
  if (v === null || Math.abs(v - norm) < 0.005) delete A[cat]; else A[cat] = v;
  if (!Object.keys(A).length) delete S.weekAdj[wk];
}
function minus(v) { return v ? '- ' + money(v) : money(0); }

/* speedometer gauge: today's earnings against your usual day */
function gauge(value, usual) {
  var cx = 150, cy = 148, r = 118, L = r * Math.PI * 1.5;
  var max = Math.max(usual * 1.3, value * 1.08, 100);
  max = niceMax(max);
  var frac = Math.max(0, Math.min(1, value / max));
  function P(deg, rr) { var a = deg * Math.PI / 180; return (cx + rr * Math.cos(a)).toFixed(1) + ' ' + (cy + rr * Math.sin(a)).toFixed(1); }
  var arc = 'M' + P(135, r) + ' A' + r + ' ' + r + ' 0 1 1 ' + P(45, r);
  var ticks = '';
  for (var i = 0; i <= 40; i++) { var dg = 135 + 270 * i / 40, maj = i % 5 === 0; ticks += '<line class="tk' + (i / 40 <= frac && value > 0 ? ' on' : '') + '" x1="' + P(dg, maj ? 90 : 95).split(' ')[0] + '" y1="' + P(dg, maj ? 90 : 95).split(' ')[1] + '" x2="' + P(dg, 101).split(' ')[0] + '" y2="' + P(dg, 101).split(' ')[1] + '"/>'; }
  var ud = usual > 0 ? 135 + 270 * Math.min(1, usual / max) : null;
  var off = (L * (1 - frac)).toFixed(1);
  var endDeg = 135 + 270 * frac, ep = P(endDeg, r).split(' ');
  var svg = '<svg viewBox="0 0 300 250"><defs>' +
    '<linearGradient id="gg" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#36E7FF"/><stop offset=".6" stop-color="#3DFFA8"/><stop offset="1" stop-color="#C6FF6B"/></linearGradient>' +
    '<filter id="gb" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="7"/></filter></defs>' +
    '<path class="trk" d="' + arc + '" stroke-width="14"/>' + ticks +
    '<path class="val" d="' + arc + '" stroke="url(#gg)" stroke-width="16" opacity=".55" filter="url(#gb)" stroke-dasharray="' + L.toFixed(1) + '" style="stroke-dashoffset:' + L.toFixed(1) + '" data-off="' + off + '"/>' +
    '<path class="val" d="' + arc + '" stroke="url(#gg)" stroke-width="10" stroke-dasharray="' + L.toFixed(1) + '" style="stroke-dashoffset:' + L.toFixed(1) + '" data-off="' + off + '"/>' +
    (ud !== null ? '<line x1="' + P(ud, 108).split(' ')[0] + '" y1="' + P(ud, 108).split(' ')[1] + '" x2="' + P(ud, 130).split(' ')[0] + '" y2="' + P(ud, 130).split(' ')[1] + '" stroke="#9A86FF" stroke-width="3" stroke-linecap="round"/>' : '') +
    (value > 0 ? '<circle cx="' + ep[0] + '" cy="' + ep[1] + '" r="7" fill="#EFFFF7" opacity=".95"/><circle cx="' + ep[0] + '" cy="' + ep[1] + '" r="14" fill="#3DFFA8" opacity=".35" filter="url(#gb)"/>' : '') +
    '</svg>';
  return { svg: svg, max: max };
}
function niceMax(v) { if (v <= 0) return 100; var e = Math.pow(10, Math.floor(Math.log(v) / Math.LN10)), f = v / e, st = [1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10]; for (var i = 0; i < st.length; i++) if (f <= st[i]) return st[i] * e; return 10 * e; }

/* seven bars with the amount written on top */
function dayBars(ws, onlyGross) {
  var t = today(), vals = [], max = 0;
  for (var i = 0; i < 7; i++) { var d = addD(ws, i), r = d > t ? null : sum(d, d), g = r ? r.gross : 0; vals.push({ d: d, g: g }); max = Math.max(max, g); }
  return '<div class="bars">' + vals.map(function (v) {
    var h = max && v.g ? Math.max(6, v.g / max * 78) : 0;
    return '<div class="b' + (v.d === t ? ' now' : '') + (v.d > t ? ' fut' : '') + '"><div class="n">' + (v.g ? shortN(v.g) : '') + '</div><div class="c' + (v.g ? '' : ' z') + '" style="height:0" data-h="' + h + '%"></div><div class="d">' + WD[pd(v.d).getDay()].charAt(0) + WD[pd(v.d).getDay()].charAt(1) + '</div></div>';
  }).join('') + '</div>';
}

/* ---------- Home ---------- */
function vHome() {
  var t = today(), st = S.settings, dt = pd(t), hr = new Date().getHours(); /* dt is the work day (it starts at 04:00) */
  var d = sum(t, t), ws = weekStart(t), w = sum(ws, t), m = sum(monthStart(t), t);
  var pm = project(monthStart(t), monthEnd(t)), B = basis();
  var h = '<div class="top"><div><div class="brand">HISAA<b>BAT</b></div><div class="sub">' + WDL[dt.getDay()] + ' · ' + dt.getDate() + ' ' + MONL[dt.getMonth()] + '</div></div>' +
    '<button class="iconbtn" data-tab="settings" aria-label="Settings">' + icon('gear') + '</button></div>';

  if (!NATIVE && IOS && !STANDALONE) h += '<div class="note">' + '<b>Install on iPhone:</b> tap the Share button ' + icon('share') + ' in Safari, then <b>Add to Home Screen</b>. It then opens like an app and works offline.</div>';
  var nEnt = S.income.length + S.expenses.length;
  if (nEnt >= 10 && (!st.lastBackup || dayDiff(st.lastBackup, t) >= 14)) h += '<button class="note warn rowbtn" data-act="backup">' + icon('download') + '<span><b>Save a backup</b><br><span class="tiny">' + (st.lastBackup ? 'Last backup ' + dayDiff(st.lastBackup, t) + ' days ago.' : 'You have no backup yet.') + ' Tap to save one.</span></span></button>';

  h += garage();

  /* hero: total earned since the first entry; the ring is this week against your usual week; today below */
  var firstD = S.income.reduce(function (m, x) { return x.date < m ? x.date : m; }, t), all = sum(firstD, t);
  var past = [], pw0 = addD(ws, -7);
  for (var k = 0; k < 8; k++) { var pr = sum(addD(pw0, -7 * k), addD(pw0, -7 * k + 6)); if (pr.gross > 0) past.push(pr.gross); }
  var usualW = past.length ? past.reduce(function (q, v) { return q + v; }, 0) / past.length : 0, G = gauge(w.gross, usualW);
  h += '<div class="card hero"><div class="sheen"></div>' +
    '<div class="gauge">' + G.svg +
    '<div class="mid"><div class="lbl">Total earned</div><div class="big glow-g" data-count="' + Math.round(all.gross) + '">' + bigMoney(0) + '</div>' +
    '<div class="tiny mut">' + (S.income.length ? 'since ' + pd(firstD).getDate() + ' ' + MON[pd(firstD).getMonth()] + ' ' + pd(firstD).getFullYear() + ' · net ' + money0(all.net) : 'Add your first day to start') + '</div>' +
    '<div class="tiny" style="margin-top:6px;color:var(--cyan);font-weight:700">This week ' + money0(w.gross) + (usualW ? ' <span class="mut" style="font-weight:600">of usual ' + money0(usualW) + '</span>' : '') + '</div></div>' +
    '<div class="scale"><span>0</span><span>' + shortN(G.max) + '</span></div></div>' +
    /* the numbers under the dial: this week (default) or today, as you pick */
    (function () { var wk = st.homeRange !== 'today', R = wk ? w : d;
      return '<div class="seg mini" style="margin-top:8px">' + [['week', 'This week'], ['today', 'Today']].map(function (x) { return '<button data-act="homeRange" data-v="' + x[0] + '" class="' + ((wk ? 'week' : 'today') === x[0] ? 'on' : '') + '">' + x[1] + '</button>'; }).join('') + '</div>' +
        ro([['Earned', money0(R.gross), 'pos'], ['Cash', money0(R.cash)], ['Costs', money0(wk ? R.costs : R.work + R.livingVar)], ['Net', money0(R.net), R.net < 0 ? 'neg' : '']]).replace('class="ro"', 'class="ro four"'); })() +
    '<div class="qa"><button class="pri" data-act="today">' + icon('coins') + 'Earned</button><button data-act="addFuel">' + icon('fuel') + 'Fuel</button><button data-act="addExp">' + icon('wallet') + 'Cost</button></div></div>';

  /* this week: earned, every cost, net, and what the fleet should send */
  var WB = weekBreak(ws), WW = WB.W;
  h += '<div class="card">' + ch('', 'This week', shortRange(ws, addD(ws, 6))) +
    kv('Earned (Uber total)', money(WW.gross), 'cy', 'tot');
  WB.L.forEach(function (l) { h += costRow(l, ws); });
  h += kv('Net (yours)', money(WB.net), WB.net < 0 ? 'neg' : 'pos', 'tot') +
    '<div class="grid2" style="margin-top:12px">' + tile('Cash in hand', money0(WW.cash), '', 'part of the total') +
    tile('Fleet sends', money0(WW.expected), WW.expected < 0 ? 'neg' : 'cy', WD[pd(paydayOf(ws)).getDay()] + ' ' + pd(paydayOf(ws)).getDate() + ' ' + MON[pd(paydayOf(ws)).getMonth()]) + '</div>' +
    '<div class="tiny mut" style="margin-top:8px">What the fleet should send you = total - cash - car rent - fleet fee - fuel on the card.' + (WW.expected < 0 ? ' Your cash is more than the payout: you may owe the fleet.' : '') + '</div>' +
    dayBars(ws) + '<button class="btn block" style="margin-top:12px" data-tab="week">' + icon('edit') + 'Open the week</button></div>';

  /* last week's payout */
  h += payoutCard();

  /* recent */
  var rec = entries().slice(0, 4);
  if (rec.length) h += '<div class="row sect"><span class="lbl">Recent</span><button class="small link" data-tab="week">Week view</button></div><div class="group">' + rec.map(function (e) { return itemHtml(e, true); }).join('') + '</div>';
  return h;
}
function payoutCard() {
  var t = today(), lw = addD(weekStart(t), -7), L = weekInfo(lw), lp = payoutOf(lw);
  if (!S.payouts.length && !autoPartner()) return '';
  if (!L.n && !lp) return '';
  var pdL = paydayOf(lw), h = '<div class="card">' + ch('a', 'Fleet payout', 'week ' + shortRange(lw, addD(lw, 6)));
  if (gotPay(lp)) {
    var dw = diffWords(num(lp.received) - L.expected);
    h += '<div class="row" style="align-items:flex-end"><div><div class="lbl">Received</div><div class="big md">' + bigMoney(num(lp.received), 0) + '</div></div><button class="btn sm" data-act="payWeek" data-week="' + lw + '">' + icon('edit') + 'Edit</button></div>' +
      '<div class="dw ' + dw.c + '">' + icon(dw.i) + '<span>' + dw.t + '</span></div>';
  } else {
    h += '<div class="row" style="align-items:flex-end"><div><div class="lbl">Expected</div><div class="big md ' + (L.expected < 0 ? 'neg' : 'glow-c') + '">' + bigMoney(L.expected, 0) + '</div></div><button class="btn sm pri" data-act="payWeek" data-week="' + lw + '">' + icon('plus') + 'Received</button></div>' +
      '<div class="tiny mut" style="margin-top:6px">' + (t < pdL ? 'Payday ' + payLabel(pdL) : t === pdL ? 'Payday is today.' : 'Payday was ' + payLabel(pdL) + '. Did it come?') + '</div>';
  }
  return h + '</div>';
}
function payLabel(d) { var x = pd(d); return WDL[x.getDay()] + ' ' + x.getDate() + ' ' + MON[x.getMonth()]; }

/* ---------- entries ---------- */
function entries() {
  var a = S.income.map(function (x) { return { k: 'inc', d: x }; }).concat(S.expenses.map(function (x) { return { k: 'exp', d: x }; }));
  S.payouts.forEach(function (p) { if (hasFleet(p) && p.fleet) a.push({ k: 'fee', d: { id: p.id, date: fleetDate(p), amount: p.fleet, ts: 0, week: p.week } }); });
  a.sort(function (x, y) { return x.d.date < y.d.date ? 1 : x.d.date > y.d.date ? -1 : (y.d.ts || 0) - (x.d.ts || 0); });
  return a;
}
function itemHtml(e, withDate) {
  var x = e.d;
  if (e.k === 'inc') {
    var bits = [];
    if (withDate) bits.push(fmtDate(x.date));
    if (num(x.cash)) bits.push('cash ' + money0(num(x.cash)));
    if (num(x.tips)) bits.push('tips ' + money0(num(x.tips)));
    if (num(x.trips)) bits.push(num(x.trips) + ' trips');
    if (num(x.hours)) bits.push(hrs(num(x.hours)));
    if (daysOf(x) > 1) bits.push(daysOf(x) + ' days');
    if (x.note) bits.push(esc(x.note));
    return '<button class="item" data-act="editInc" data-id="' + x.id + '"><span class="ic g">' + icon('coins') + '</span><span class="mid"><div class="t1">' + esc(x.platform || 'Uber') + '</div><div class="t2">' + (bits.join(' · ') || 'Earnings') + '</div></span><span class="amt pos">+' + money(grossOf(x)) + '</span></button>';
  }
  if (e.k === 'fee') return '<button class="item" data-act="payWeek" data-week="' + x.week + '"><span class="ic a">' + icon('users') + '</span><span class="mid"><div class="t1">Fleet fee</div><div class="t2">' + (withDate ? fmtDate(x.date) + ' · ' : '') + 'week ' + shortRange(x.week, x.date) + '</div></span><span class="amt neg">-' + money(num(x.amount)) + '</span></button>';
  if (e.k === 'rec') { var cr = CATS[x.cat] || CATS.other; return '<button class="item" data-act="editRec" data-id="' + x.id + '"><span class="ic v">' + icon(cr.i) + '</span><span class="mid"><div class="t1">' + esc(x.name || cr.n) + '</div><div class="t2">Regular cost</div></span><span class="amt neg">-' + money(num(x.amount)) + '</span></button>'; }
  var c = CATS[x.cat] || CATS.other, b2 = [];
  if (withDate) b2.push(fmtDate(x.date));
  if (x.note) b2.push(esc(x.note));
  return '<button class="item" data-act="editExp" data-id="' + x.id + '"><span class="ic ' + (c.w ? 'r' : 'v') + '">' + icon(c.i) + '</span><span class="mid"><div class="t1">' + c.n + '</div><div class="t2">' + (b2.join(' · ') || (c.w ? 'Work cost' : 'Living cost')) + '</div></span><span class="amt neg">-' + money(num(x.amount)) + '</span></button>';
}

/* ---------- Week ---------- */
function vWeek() {
  var t = today(), cur = weekStart(t);
  if (!ui.wk) ui.wk = cur;
  var wk = ui.wk, end = addD(wk, 6), r = sum(wk, minS(end, t) < wk ? wk : minS(end, t));
  var h = '<div class="top"><div><h1>Week</h1><div class="sub">Tap a day to add or change it</div></div></div>';
  h += '<div class="pager"><button class="iconbtn" data-act="wkPrev">' + icon('left') + '</button><div class="pl"><b>' + shortRange(wk, end) + '</b><small>' + (wk === cur ? 'This week' : wk === addD(cur, -7) ? 'Last week' : pd(wk).getFullYear()) + '</small></div><button class="iconbtn" data-act="wkNext"' + (wk >= cur ? ' disabled' : '') + '>' + icon('right') + '</button></div>';
  h += '<div class="card">' + ch('', 'Week total', plural(r.days, 'day', 'days') + ' worked') +
    '<div class="big glow-c" style="margin-top:2px">' + bigMoney(r.gross) + '</div>' +
    ro([['Costs', money0(r.costs)], ['Net', money0(r.net), r.net < 0 ? 'neg' : 'pos'], ['Cash', money0(r.cash)]]) + '</div>';

  h += '<div class="group days7">';
  for (var i = 0; i < 7; i++) {
    var d = addD(wk, i), fut = d > t, s = fut ? null : sum(d, d), inc = S.income.filter(function (x) { return x.date === d; });
    var vals = '';
    if (s && s.gross) vals += '<span>Earned <b class="pos">' + money(s.gross) + '</b></span>';
    if (s && s.cash) vals += '<span>Cash <b>' + money(s.cash) + '</b></span>';
    var cost = s ? s.workVar + s.livingVar : 0;
    if (cost) vals += '<span>Costs <b class="neg">' + money(cost) + '</b></span>';
    var apps = inc.map(function (x) { return x.platform || 'Uber'; }).filter(function (v, k, a) { return a.indexOf(v) === k; }).join(', ');
    var tag = inc.some(function (x) { return daysOf(x) > 1; }) ? ' · week total' : '';
    h += '<button class="item' + (fut ? ' future' : '') + '" ' + (fut ? 'disabled' : 'data-act="day" data-d="' + d + '"') + '><span class="dayb' + (d === t ? ' now' : '') + (s && s.gross ? ' has' : '') + '"><b>' + WD[pd(d).getDay()].toUpperCase() + '</b><span>' + pd(d).getDate() + '</span></span>' +
      '<span class="mid"><div class="t1">' + (d === t ? 'Today' : WDL[pd(d).getDay()]) + (apps ? ' <span class="mut tiny">· ' + esc(apps) + tag + '</span>' : '') + '</div><div class="dvals">' + (vals || '<span>' + (fut ? 'Coming up' : 'Nothing added. Tap to add.') + '</span>') + '</div></span>' + (fut ? '' : icon('right')) + '</button>';
  }
  h += '</div>';

  /* costs belong to the week */
  var wexp = S.expenses.filter(function (e) { return e.date >= wk && e.date <= end; }).sort(function (a, b) { return a.date < b.date ? 1 : a.date > b.date ? -1 : (b.ts || 0) - (a.ts || 0); });
  var wtot = wexp.reduce(function (q, e) { return q + num(e.amount); }, 0), wd = t >= wk && t <= end ? t : end;
  h += '<div class="row sect"><span class="lbl">Costs this week</span>' + (wtot ? '<span class="neg small" style="font-weight:700">-' + money(wtot) + '</span>' : '') + '</div>' +
    '<div class="grid2" style="margin-bottom:10px"><button class="btn" data-act="addFuel" data-d="' + wd + '">' + icon('fuel') + 'Fuel</button><button class="btn" data-act="addExp" data-d="' + wd + '">' + icon('wallet') + 'Cost</button></div>';
  if (wexp.length) h += '<div class="group">' + wexp.map(function (e) { return itemHtml({ k: 'exp', d: e }, true); }).join('') + '</div>';
  else h += '<div class="tiny mut" style="margin:0 4px">No costs added. Car rent and the fleet fee count by themselves.</div>';

  /* the week's money and the fleet payout */
  var WB = weekBreak(wk), W = WB.W, p = payoutOf(wk);
  h += '<div class="card" style="margin-top:14px">' + ch('a', 'Net for the week', 'payday ' + payLabel(paydayOf(wk))) +
    kv('Earned (Uber total)', money(W.gross), 'cy', 'tot');
  WB.L.forEach(function (l) { h += costRow(l, wk); });
  h += kv('Net (yours)', money(WB.net), WB.net < 0 ? 'neg' : 'pos', 'tot') +
    '<div class="grid2" style="margin-top:12px">' + tile('Cash in hand', money0(W.cash)) + tile('Fleet should send', money0(W.expected), W.expected < 0 ? 'neg' : 'cy') + '</div>';
  if (gotPay(p)) {
    var dw = diffWords(num(p.received) - W.expected);
    h += '<div class="dw ' + dw.c + '">' + icon(dw.i) + '<span>Fleet sent ' + money0(num(p.received)) + '. ' + dw.t + '</span></div>' +
      kv('Fleet sent + cash in hand', money(num(p.received) + W.cash), '', 'tot') +
      '<button class="btn block" style="margin-top:12px" data-act="payWeek" data-week="' + wk + '">' + icon('edit') + 'Edit payout</button>';
  } else if (end < t) h += '<button class="btn pri block" style="margin-top:12px" data-act="payWeek" data-week="' + wk + '">' + icon('bank') + 'Add what the fleet sent</button>';
  else h += '<div class="tiny mut" style="margin-top:10px">The fleet pays this week on ' + payLabel(paydayOf(wk)) + '.</div>';
  h += '</div>';
  return h;
}

/* the sheet for one day: earnings right there, plus that day's costs */
function daySheet(d) {
  var inc = S.income.filter(function (x) { return x.date === d; }).sort(function (a, b) { return (a.ts || 0) - (b.ts || 0); });
  var exp = S.expenses.filter(function (x) { return x.date === d; }), rec = recurIn(d, d), fees = entries().filter(function (e) { return e.k === 'fee' && e.d.date === d; });
  var h = '<div class="sh-title"><div><h2>' + (d === today() ? 'Today' : WDL[pd(d).getDay()]) + '</h2><div class="sub">' + pd(d).getDate() + ' ' + MONL[pd(d).getMonth()] + ' ' + pd(d).getFullYear() + '</div></div>' +
    (inc.length === 1 ? '<button class="iconbtn" data-act="delInc" data-id="' + inc[0].id + '" style="color:var(--red)">' + icon('trash') + '</button>' : '') + '</div>';
  if (inc.length <= 1) {
    h += incFields(inc[0] || { date: d }, d);
    h += '<button class="btn pri block" data-act="saveInc">' + icon('check') + 'Save</button>';
    if (inc.length === 1) h += '<button class="small link" data-act="addIncDay" data-d="' + d + '" style="display:block;margin:12px auto 0">+ Add another app for this day</button>';
  } else {
    h += '<div class="lbl2">Earnings</div><div class="group">' + inc.map(function (x) { return itemHtml({ k: 'inc', d: x }); }).join('') + '</div>' +
      '<button class="btn block" style="margin-top:8px" data-act="addIncDay" data-d="' + d + '">' + icon('plus') + 'Add earnings</button>';
  }
  var costs = exp.map(function (x) { return { k: 'exp', d: x }; }).concat(fees).concat(rec.map(function (x) { return { k: 'rec', d: x }; }));
  h += '<div class="lbl2" style="margin-top:22px">Costs this day</div>';
  if (costs.length) h += '<div class="group">' + costs.map(function (e) { return itemHtml(e); }).join('') + '</div>';
  else h += '<div class="tiny mut" style="margin:0 2px 4px">No costs.</div>';
  h += '<div class="grid2" style="margin-top:10px"><button class="btn" data-act="addFuel" data-d="' + d + '">' + icon('fuel') + 'Fuel</button><button class="btn" data-act="addExp" data-d="' + d + '">' + icon('wallet') + 'Cost</button></div>';
  form = {};
  openSheet(h);
  /* incFields set the form state; openSheet must not clear it */
  setIncForm(inc.length <= 1 ? (inc[0] || null) : null, d, inc.length <= 1);
}

/* ---------- Overview ---------- */
function periods(kind) {
  var t = today(), all = S.income.map(function (x) { return x.date; }).concat(S.expenses.map(function (x) { return x.date; })).concat(S.payouts.map(function (p) { return p.week; })).sort();
  var first = all[0] || t, out = [];
  if (kind === 'week') { for (var w = weekStart(t); w >= weekStart(first) && out.length < 260; w = addD(w, -7)) out.push({ a: w, b: addD(w, 6), label: shortRange(w, addD(w, 6)), short: pd(w).getDate() + '/' + (pd(w).getMonth() + 1), now: w === weekStart(t) }); }
  else if (kind === 'month') { for (var m = monthStart(t); m >= monthStart(first) && out.length < 120; m = addM(m, -1)) out.push({ a: m, b: monthEnd(m), label: MONL[pd(m).getMonth()] + ' ' + pd(m).getFullYear(), short: MON[pd(m).getMonth()], now: m === monthStart(t) }); }
  else { for (var y = pd(t).getFullYear(); y >= pd(first).getFullYear(); y--) out.push({ a: y + '-01-01', b: y + '-12-31', label: String(y), short: String(y), now: y === pd(t).getFullYear() }); }
  out.forEach(function (p) { p.r = sum(p.a, minS(p.b, t)); });
  return out;
}
function vOver() {
  if (ui.ov === 'year') ui.ov = 'month';
  var t = today(), h = '<div class="top"><div><h1>Overview</h1><div class="sub">Your earnings, month by month</div></div></div>';
  h += '<div class="seg">' + [['month', 'Months'], ['week', 'Weeks']].map(function (x) { return '<button data-ov="' + x[0] + '" class="' + (ui.ov === x[0] ? 'on' : '') + '">' + x[1] + '</button>'; }).join('') + '</div>';
  var P = periods(ui.ov), withData = P.filter(function (p) { return p.r.gross || p.r.n; });
  if (!withData.length) return h + '<div class="empty">' + icon('chart') + '<div>Nothing yet. Add your first day and your history builds up here.</div></div>';
  var cur = P[0], isM = ui.ov === 'month';

  /* the current month or week, fully explained */
  h += '<div class="card hero"><div class="sheen"></div>' + ch('g', isM ? 'This month' : 'This week', cur.label) +
    '<div class="big glow-g">' + bigMoney(cur.r.gross, 0) + '</div><div class="tiny mut">earned (Uber total) · ' + plural(cur.r.days, 'day', 'days') + ' worked' + (cur.r.days ? ' · ' + money0(cur.r.gross / cur.r.days) + ' a day' : '') + '</div>' +
    '<div style="margin-top:12px">' + breakdown(cur, true) + '</div></div>';

  /* chart: last 12 */
  var last = P.slice(0, 12).reverse();
  h += '<div class="card">' + ch('', 'Last ' + last.length + (isM ? ' months' : ' weeks')) + chart(last) + '<div class="legend"><span><i class="e"></i>Earned</span><span><i class="n"></i>Net (yours)</span></div></div>';

  /* earlier periods: one simple row each, tap for the details */
  var list = P.slice(1).filter(function (p) { return p.r.gross || p.r.n; }), shown = list.slice(0, ui.ovN);
  if (shown.length) {
    h += '<div class="row sect"><span class="lbl">Earlier</span><span class="tiny mut">Tap one to see the details</span></div><div class="group">';
    shown.forEach(function (p) {
      var key = ui.ov + p.a, open = !!ui.open[key];
      h += '<button class="item" data-act="ovToggle" data-k="' + key + '"><span class="mid"><div class="t1">' + p.label + '</div><div class="t2">' + plural(p.r.days, 'day', 'days') + ' worked</div></span>' +
        '<span style="text-align:right;margin-left:10px"><div class="amt cy" style="margin:0">' + money0(p.r.gross) + '</div><div class="tiny ' + (p.r.net < 0 ? 'neg' : 'pos') + '" style="font-weight:700">net ' + money0(p.r.net) + '</div></span>' + icon(open ? 'down' : 'right') + '</button>';
      if (open) h += '<div style="padding:4px 16px 14px;border-top:1px solid var(--line)">' + breakdown(p, false) + '</div>';
    });
    h += '</div>';
    if (list.length > shown.length) h += '<button class="btn block" style="margin-top:10px" data-act="ovMore">Show more</button>';
  }

  /* all time, small */
  var tot = { g: 0, n: 0, d: 0 }; withData.forEach(function (p) { tot.g += p.r.gross; tot.n += p.r.net; tot.d += p.r.days; });
  h += '<div class="card" style="margin-top:14px">' + ch('v', 'All time') + kv('Earned', money0(tot.g), 'cy') + kv('Net (yours)', money0(tot.n), tot.n < 0 ? 'neg' : 'pos') + kv('Days worked', tot.d) + '</div>';
  return h;
}
/* where the money of a period went, in plain lines that add up to the net */
function breakdown(p, big) {
  var a = p.a, b = minS(p.b, today()), r = p.r, st = S.settings, FM = fleetMap(), h = '';
  h += kv('Earned (Uber total)', money(r.gross), 'cy', 'tot');
  if (r.partner) h += kv('Fleet fee ' + fmtN(num(st.partnerPct), 1) + '%', minus(r.partner));
  /* weekly and other regular costs, with how many times they were counted */
  var g = {}, order = [];
  recurIn(a, b).forEach(function (e) {
    if (weekStart(e.date) in FM) { var rr = find(S.recurring, e.id); if (e.cat === 'partner' || (rr && rr.fleet)) return; }
    var n = e.name || (CATS[e.cat] || CATS.other).n; if (!(n in g)) { g[n] = { t: 0, c: 0, w: find(S.recurring, e.id) }; order.push(n); } g[n].t += e.amount; g[n].c++;
  });
  order.forEach(function (n) { var x = g[n], unit = x.w && x.w.every === 'week' ? 'week' : x.w && x.w.every === 'day' ? 'day' : 'month'; h += kv(esc(n) + ' <span class="mut tiny">(' + plural(x.c, unit, unit + 's') + ')</span>', minus(x.t)); });
  if (r.fleet) h += kv('What the fleet took (typed)', minus(r.fleet));
  /* costs you added, by kind */
  var e = {}, eo = [];
  S.expenses.forEach(function (x) { if (x.date >= a && x.date <= b) { var n = (CATS[x.cat] || CATS.other).n; if (!(n in e)) { e[n] = 0; eo.push(n); } e[n] += num(x.amount); } });
  eo.sort(function (x, y) { return e[y] - e[x]; }).forEach(function (n) { h += kv(n, minus(e[n])); });
  if (r.tax) h += kv('Tax / ZUS', minus(r.tax));
  h += kv('Net (yours)', money(r.net), r.net < 0 ? 'neg' : 'pos', 'tot');
  if (r.cash) h += '<div class="tiny mut" style="margin-top:8px">' + money0(r.cash) + ' of the total came as cash from riders.</div>';
  if (ui.ov === 'month') h += '<div class="tiny mut" style="margin-top:4px">Car rent and fleet fee count on Mondays, so a month includes the weeks that start in it.</div>';
  if (!big) {
    if (ui.ov === 'week') {
      h += '<div class="sub2">By day</div>';
      for (var i = 0; i < 7; i++) { var d = addD(p.a, i), bd = r.byDay[d]; h += kv(WDL[pd(d).getDay()] + ' ' + pd(d).getDate(), bd && bd.gross ? money(bd.gross) : '-', bd && bd.gross ? 'pos' : 'mut'); }
      h += '<button class="btn block sm" style="margin-top:10px" data-act="openWeek" data-week="' + p.a + '">' + icon('edit') + 'Open this week</button>';
    } else {
      h += '<div class="sub2">By week</div>';
      for (var w = weekStart(p.a); w <= p.b; w = addD(w, 7)) { var wa = w < p.a ? p.a : w, we = addD(w, 6) > p.b ? p.b : addD(w, 6); if (wa > today()) break; var x = sum(wa, minS(we, today())); h += kv(shortRange(wa, we), x.gross ? money0(x.gross) : '-', x.gross ? '' : 'mut'); }
    }
  }
  return h;
}
function chart(P) {
  var W = 340, H = 150, L = 6, n = P.length, bw = (W - L * 2) / n, max = 0, min = 0;
  P.forEach(function (p) { max = Math.max(max, p.r.gross, p.r.net); min = Math.min(min, p.r.net); });
  if (!max) return '<div class="tiny mut">No earnings in this range.</div>';
  var top = niceMax(max), span = top - min, y = function (v) { return 18 + (H - 18) * (1 - (v - min) / span); };
  var s = '<svg class="chart" viewBox="0 0 ' + W + ' ' + (H + 18) + '"><defs><linearGradient id="cb" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#36E7FF" stop-opacity=".25"/><stop offset="1" stop-color="#3DFFA8"/></linearGradient></defs>';
  [0, .5, 1].forEach(function (k) { var yy = y(min + span * k); s += '<line class="gl" x1="0" x2="' + W + '" y1="' + yy + '" y2="' + yy + '"/>'; });
  var pts = [];
  P.forEach(function (p, i) {
    var w = Math.min(bw * 0.62, 26), x = L + i * bw + (bw - w) / 2, yt = y(Math.max(0, p.r.gross)), y0 = y(0);
    if (p.r.gross > 0) s += '<rect x="' + x.toFixed(1) + '" y="' + yt.toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + Math.max(1, y0 - yt).toFixed(1) + '" rx="4" fill="url(#cb)"' + (p.now ? ' opacity=".7"' : '') + '/>';
    if (p.r.gross > 0) s += '<text class="vl" x="' + (x + w / 2).toFixed(1) + '" y="' + (yt - 4).toFixed(1) + '" text-anchor="middle">' + shortN(p.r.gross) + '</text>';
    s += '<text x="' + (x + w / 2).toFixed(1) + '" y="' + (H + 14) + '" text-anchor="middle"' + (p.now ? ' class="now"' : '') + '>' + p.short + '</text>';
    pts.push([x + w / 2, y(p.r.net)]);
  });
  s += '<polyline class="netl" points="' + pts.map(function (q) { return q[0].toFixed(1) + ',' + q[1].toFixed(1); }).join(' ') + '"/>';
  pts.forEach(function (q) { s += '<circle class="netd" cx="' + q[0].toFixed(1) + '" cy="' + q[1].toFixed(1) + '" r="3"/>'; });
  return s + '</svg>';
}
/* ---------- Settings ---------- */
function vSettings() {
  var st = S.settings;
  var h = '<div class="top"><div><h1>Settings</h1><div class="sub">Hisaabat ' + esc(NATIVE && NATIVE.version ? NATIVE.version() : VERSION) + '</div></div></div>';
  var car = weeklyCost('carrent'), fee = weeklyCost('partner'), others = S.recurring.filter(function (q) { return !(q.auto && (q.cat === 'carrent' || q.cat === 'partner')); });
  h += '<div class="sech">Every week (counted by itself)</div><div class="set">' +
    setRow('carRent', 'Car rent per week', car ? money0(num(car.amount)) : 'None') +
    setRow('fleetFee', 'Fleet fee per week', fee ? money0(num(fee.amount)) : 'None') +
    (num(st.partnerPct) ? setRow('partnerPct', 'Fleet fee (% of earnings)', fmtN(num(st.partnerPct), 1) + '%') : '') +
    '<button data-act="recList"><span class="lt">Other regular costs<small>' + (others.length ? plural(others.length, 'cost', 'costs') : 'Room rent, phone, anything that repeats') + '</small></span>' + icon('right') + '</button></div>' +
    '<div class="tiny mut" style="margin:6px 6px 0">A change counts from this week on. Past weeks keep the old amount.</div>';
  h += '<div class="sech">Payout and tax</div><div class="set">' +
    setRow('payday', 'Fleet payday', WDL[+st.payday]) +
    setRow('taxPct', 'Tax / ZUS', num(st.taxPct) ? fmtN(num(st.taxPct), 1) + '%' : 'None') +
    (num(st.taxPct) ? '<div class="li"><span class="lt">Fleet takes the tax from my payout<small>' + (st.fleetTax ? 'On' : 'Off: you pay it yourself') + '</small></span><button class="tg ' + (st.fleetTax ? 'on' : '') + '" data-act="fleetTax"></button></div>' : '') + '</div>';
  h += '<div class="sech">Driving</div><div class="set">' +
    setRow('apps', 'Apps you drive for', apps().join(', ')) +
    setRow('goalMonth', 'Monthly goal (net)', num(st.goalMonth) ? money0(num(st.goalMonth)) : 'Not set') +
    setRow('workDays', 'Work days', st.workDays.length + ' a week') + '</div>';
  h += '<div class="sech">Reminder and feel</div><div class="set">';
  if (NATIVE) h += '<div class="li"><span class="lt">Nightly reminder<small>' + (st.remind ? 'Every night at ' + (st.remindTime === '00:00' ? '12 am (midnight)' : st.remindTime) : 'Off') + '</small></span><button class="tg ' + (st.remind ? 'on' : '') + '" data-act="remind"></button></div>' + (st.remind ? setRow('remindTime', 'Reminder time', st.remindTime) : '');
  else h += '<button data-act="ics"><span class="lt">Nightly reminder at 12 am<small>' + (IOS ? 'Adds a daily alert to your iPhone Calendar' : 'Adds a daily alert to your calendar') + '</small></span>' + icon('bell') + '</button>';
  h += setRow('car', 'Your car', carKind() ? CARS[carKind()].n.replace('Toyota ', '') : 'No car') +
    '<div class="li"><span class="lt">Sounds<small>A short chime when you save</small></span><button class="tg ' + (st.sound ? 'on' : '') + '" data-act="sound"></button></div>' +
    '<div class="li"><span class="lt">Moving lights<small>Background animation</small></span><button class="tg ' + (st.motion ? 'on' : '') + '" data-act="motion"></button></div></div>';
  h += '<div class="sech">Your data</div><div class="set">' +
    '<button data-act="backup"><span class="lt">Save a backup<small>' + (st.lastBackup ? 'Last saved ' + fmtDate(st.lastBackup) : 'Never saved. Do this every week or two.') + '</small></span>' + icon('download') + '</button>' +
    '<button data-act="restore"><span class="lt">Restore from a backup<small>Also moves your data to a new phone</small></span>' + icon('upload') + '</button>' +
    '<button data-act="csv"><span class="lt">Export to Excel (CSV)</span>' + icon('download') + '</button>' +
    '<button data-act="wipe"><span class="lt neg">Delete all data</span>' + icon('trash') + '</button></div>';
  h += '<div class="sech">About</div><div class="set">' +
    (NATIVE && NATIVE.checkUpdate ? '<button data-act="update"><span class="lt">Check for updates<small>Updates also download by themselves</small></span>' + icon('refresh') + '</button>' : '') +
    '<div class="li"><span class="lt">Hisaabat<small>Your data stays on this phone. Nothing is sent anywhere.</small></span></div></div>';
  h += '<input type="file" id="fileIn" accept=".json,application/json,text/plain,*/*" style="display:none">';
  return h;
}
function setRow(k, label, v, sub) { return '<button data-set="' + k + '"><span class="lt">' + label + (sub ? '<small>' + sub + '</small>' : '') + '</span><span class="rv">' + esc(v) + '</span>' + icon('right') + '</button>'; }
function editSetting(k) {
  var st = S.settings, html = '';
  function numSheet(title, help, v, suffix) {
    return '<div class="sh-title"><h2>' + title + '</h2></div><div class="f pre"><input class="inp bigin" id="sv" inputmode="decimal" value="' + (v || '') + '" placeholder="0"><span>' + suffix + '</span></div><div class="help">' + help + '</div><button class="btn pri block" data-act="saveSet" data-k="' + k + '">Save</button>';
  }
  if (k === 'carRent' || k === 'fleetFee') {
    var rc = weeklyCost(k === 'carRent' ? 'carrent' : 'partner');
    html = numSheet(k === 'carRent' ? 'Car rent per week' : 'Fleet fee per week', 'Counted every week and taken from your payout by the fleet. The new amount counts from this week on. Put 0 if you do not pay it any more.', rc ? num(rc.amount) : '', st.cur);
  }
  else if (k === 'apps') html = appsSheet();
  else if (k === 'car') html = '<div class="sh-title"><h2>Your car</h2></div>' + Object.keys(CARS).map(function (q) {
      return '<button class="carpick' + (carKind() === q ? ' on' : '') + '" data-act="pickCar" data-v="' + q + '"><img src="' + CARS[q].img + '" alt=""><span><b>' + CARS[q].n + '</b><small>' + CARS[q].y + '</small></span></button>';
    }).join('') + '<button class="carpick' + (!carKind() ? ' on' : '') + '" data-act="pickCar" data-v="none"><span><b>No car</b><small>Hide the car on the home screen</small></span></button>';
  else if (k === 'uberPct') html = numSheet('Uber fee', 'Only used when you enter full fares.', st.uberPct, '%');
  else if (k === 'partnerPct') html = numSheet('Partner fee', 'If your fleet takes a % of your earnings, enter it here. If they take a fixed amount, leave this at 0 and type what they took in the Week screen.', st.partnerPct, '%');
  else if (k === 'taxPct') html = numSheet('Tax / ZUS', 'This % of your earnings is kept aside so your net is real. For example ryczałt 8.5%. Put 0 if someone else pays it.', st.taxPct, '%');
  else if (k === 'goalMonth') html = numSheet('Monthly goal', 'How much you want to keep each month after fees, tax and work costs. Put 0 to turn it off.', st.goalMonth, st.cur);
  else if (k === 'remindTime') html = '<div class="sh-title"><h2>Reminder time</h2></div><div class="f"><input class="inp bigin" id="sv" type="time" value="' + st.remindTime + '"></div><div class="help">00:00 is midnight.</div><button class="btn pri block" data-act="saveSet" data-k="remindTime">Save</button>';
  else if (k === 'earnMode') html = '<div class="sh-title"><h2>What you enter</h2></div>' +
    choice('earnMode', 'net', 'Uber app earnings', 'The amount the app shows as your earnings. Most drivers use this.', st.earnMode !== 'fares') +
    choice('earnMode', 'fares', 'Full fares', 'What riders paid. The app takes the Uber fee off.', st.earnMode === 'fares');
  else if (k === 'cur') html = '<div class="sh-title"><h2>Currency</h2></div><div class="chips">' + ['zł', '€', '£', '$', 'AED', 'Kč'].map(function (c) { return '<button class="chip ' + (st.cur === c ? 'on' : '') + '" data-act="pickCur" data-v="' + c + '">' + c + '</button>'; }).join('') + '</div>';
  else if (k === 'payday') html = '<div class="sh-title"><h2>Payday</h2></div><div class="help">The day the fleet sends money for the week before.</div><div class="days">' + [1, 2, 3, 4, 5, 6, 0].map(function (d) { return '<button data-act="pickPayday" data-v="' + d + '" class="' + (+st.payday === d ? 'on' : '') + '">' + WD[d] + '</button>'; }).join('') + '</div>';
  else if (k === 'workDays') html = '<div class="sh-title"><h2>Work days</h2></div><div class="days" id="wdPick">' + [1, 2, 3, 4, 5, 6, 0].map(function (d) { return '<button data-wd="' + d + '" class="' + (st.workDays.indexOf(d) >= 0 ? 'on' : '') + '">' + WD[d] + '</button>'; }).join('') + '</div><div class="help" style="margin-top:10px">Used for the month-end estimate.</div><button class="btn pri block" data-act="saveWd">Save</button>';
  openSheet(html);
  var inp = document.getElementById('sv'); if (inp && inp.type !== 'time') setTimeout(function () { inp.focus(); inp.select(); }, 300);
}
function appsSheet() {
  var A = apps();
  return '<div class="sh-title"><h2>Apps you drive for</h2></div><div class="group">' + A.map(function (a, i) {
    return '<div class="item"><span class="ic g">' + icon('coins') + '</span><span class="mid"><div class="t1">' + esc(a) + '</div></span>' +
      (A.length > 1 ? '<button class="iconbtn" data-act="delApp" data-v="' + i + '" style="color:var(--red)" aria-label="Remove">' + icon('trash') + '</button>' : '') + '</div>';
  }).join('') + '</div>' +
    '<div class="f" style="margin-top:12px"><label for="f_app">Add an app</label><input class="inp" id="f_app" placeholder="e.g. Bolt"></div>' +
    '<button class="btn pri block" data-act="addApp">' + icon('plus') + 'Add app</button>' +
    '<div class="help" style="margin-top:8px">With only one app, the earnings form does not ask which app.</div>';
}
function choice(k, v, t, d, on) { return '<button class="item" style="border:1px solid ' + (on ? 'var(--cyan)' : 'var(--edge)') + ';border-radius:16px;margin-bottom:8px" data-act="pickChoice" data-k="' + k + '" data-v="' + v + '"><span class="mid"><div class="t1">' + t + '</div><div class="t2 wrap">' + d + '</div></span></button>'; }
function recListSheet() {
  var h = '<div class="sh-title"><h2>Regular costs</h2></div><div class="help">Counted by themselves on their day, like car rent every Monday or room rent on the 1st. Do not add them again as costs.</div>';
  var list = S.recurring.filter(function (q) { return !(q.auto && (q.cat === 'carrent' || q.cat === 'partner')); });
  if (list.length) h += '<div class="group">' + list.map(function (r) {
    var c = CATS[r.cat] || CATS.other, when = r.every === 'day' ? 'Every day' : r.every === 'week' ? 'Every ' + WDL[+r.day] : 'Monthly on day ' + r.day;
    return '<button class="item" style="' + (r.paused ? 'opacity:.5' : '') + '" data-act="editRec" data-id="' + r.id + '"><span class="ic v">' + icon(c.i) + '</span><span class="mid"><div class="t1">' + esc(r.name || c.n) + '</div><div class="t2">' + when + (r.paused ? ' · paused' : '') + (r.fleet || r.cat === 'partner' ? ' · fleet takes it' : '') + '</div></span><span class="amt">' + money(num(r.amount)) + '</span></button>';
  }).join('') + '</div>';
  else h += '<div class="empty" style="padding:20px">' + icon('repeat') + '<div>No regular costs yet.</div></div>';
  openSheet(h + '<button class="btn pri block" data-act="addRec" style="margin-top:12px">' + icon('plus') + 'Add regular cost</button>');
}

/* ---------- forms ---------- */
var form = {};
/* earnings fields. fixedDate: the day sheet passes its day, so there is no date box */
function incFields(e, fixedDate) {
  var A = apps(), plat = e.platform || (S.lastPlatform && A.indexOf(S.lastPlatform) >= 0 ? S.lastPlatform : A[0]);
  var plats = A.indexOf(plat) < 0 ? A.concat([plat]) : A;
  var hasMore = num(e.tips) || num(e.trips) || num(e.hours) || num(e.km) || e.note;
  return (plats.length > 1 ? '<div class="chips">' + plats.map(function (p) { return '<button class="chip ' + (plat === p ? 'on' : '') + '" data-plat="' + esc(p) + '">' + esc(p) + '</button>'; }).join('') + '</div>' : '') +
    '<div class="f"><label for="f_amount">Total in the ' + esc(plat) + ' app</label><div class="pre"><input class="inp bigin" id="f_amount" inputmode="decimal" autocomplete="off" placeholder="0" value="' + (num(e.amount) ? esc(e.amount) : '') + '"><span>' + S.settings.cur + '</span></div>' +
    '<div class="help">The full amount the app shows. Cash and tips are already in it.</div></div>' +
    '<div class="f"><label for="f_cash">Of that, cash from riders</label><div class="pre"><input class="inp" id="f_cash" inputmode="decimal" autocomplete="off" placeholder="0" value="' + (num(e.cash) ? esc(e.cash) : '') + '"><span>' + S.settings.cur + '</span></div></div>' +
    (fixedDate ? '' : '<div class="f"><label for="f_date">Date</label><input class="inp" id="f_date" type="date" value="' + e.date + '"></div>') +
    '<details class="more"' + (hasMore ? ' open' : '') + '><summary>+ Tips, trips, hours, note</summary><div class="grid2" style="margin-top:8px">' +
    '<div class="f"><label for="f_tips">Of that, tips</label><input class="inp" id="f_tips" inputmode="decimal" placeholder="0" value="' + (num(e.tips) ? esc(e.tips) : '') + '"></div>' +
    '<div class="f"><label for="f_trips">Trips</label><input class="inp" id="f_trips" inputmode="numeric" placeholder="0" value="' + (num(e.trips) ? esc(e.trips) : '') + '"></div>' +
    '<div class="f"><label for="f_hours">Hours online</label><input class="inp" id="f_hours" inputmode="decimal" placeholder="0" value="' + (num(e.hours) ? fmtN(num(e.hours), 1).replace(/,0$/, '') : '') + '"></div>' +
    '<div class="f"><label for="f_km">Km</label><input class="inp" id="f_km" inputmode="decimal" placeholder="0" value="' + (num(e.km) ? esc(e.km) : '') + '"></div></div>' +
    '<div class="f"><label for="f_note">Note</label><input class="inp" id="f_note" value="' + esc(e.note || '') + '"></div></details>';
}
function setIncForm(x, fixedDate, fromDay) { var A = apps(); form = { kind: 'inc', id: x ? x.id : null, platform: x ? x.platform || A[0] : (S.lastPlatform && A.indexOf(S.lastPlatform) >= 0 ? S.lastPlatform : A[0]), date: fixedDate || null, fromDay: !!fromDay }; }
function incomeForm(x, d) {
  var e = x || { date: d || today() };
  var h = '<div class="sh-title"><h2>' + (x ? 'Edit earnings' : 'Add earnings') + '</h2>' + (x ? '<button class="iconbtn" data-act="delInc" data-id="' + x.id + '" style="color:var(--red)">' + icon('trash') + '</button>' : '') + '</div>' +
    incFields(e, d) + '<button class="btn pri block" data-act="saveInc">' + icon('check') + 'Save</button>';
  openSheet(h);
  setIncForm(x, d, false);
  if (!x) setTimeout(function () { var i = document.getElementById('f_amount'); if (i) i.focus(); }, 320);
}
function expenseForm(x, cat, d) {
  var e = x || { date: d || today(), cat: cat || 'fuel' }, quickFuel = !x && cat === 'fuel';
  var h = '<div class="sh-title"><h2>' + (x ? (e.cat === 'fuel' ? 'Edit fuel' : 'Edit cost') : quickFuel ? 'Add fuel' : 'Add cost') + '</h2>' + (x ? '<button class="iconbtn" data-act="delExp" data-id="' + x.id + '" style="color:var(--red)">' + icon('trash') + '</button>' : '') + '</div>' +
    (quickFuel ? '' : catChips(e.cat)) +
    '<div class="f"><label for="f_amount">Amount</label><div class="pre"><input class="inp bigin" id="f_amount" inputmode="decimal" autocomplete="off" placeholder="0" value="' + (num(e.amount) ? esc(e.amount) : '') + '" style="color:var(--red)"><span>' + S.settings.cur + '</span></div>' +
    '<div class="help">Comes off this week\'s earnings, so your net stays right.</div></div>' +
    '<div id="fuelBox" style="' + (e.cat === 'fuel' ? '' : 'display:none') + '"><div class="switch" style="padding-top:0"><span class="small">Paid with the fleet fuel card<div class="tiny mut">The fleet takes it from your payout. Turn off if you paid it yourself.</div></span><button class="tg ' + (fuelCard(e) ? 'on' : '') + '" id="f_card" data-act="tgOn"></button></div></div>' +
    '<div class="grid2"><div class="f"><label for="f_date">Date</label><input class="inp" id="f_date" type="date" value="' + e.date + '"></div>' +
    '<div class="f"><label for="f_note">Note</label><input class="inp" id="f_note" placeholder="Optional" value="' + esc(e.note || '') + '"></div></div>' +
    (x || quickFuel ? '' : '<div class="switch"><span class="small">Repeats regularly<div class="tiny mut">Like room rent. Counted by itself.</div></span><button class="tg" id="f_rep" data-act="tgRep"></button></div><div id="repBox" style="display:none">' + repFields({ every: 'week', day: pd(e.date).getDay() }) + '</div>') +
    '<button class="btn pri block" data-act="saveExp" style="margin-top:6px">' + icon('check') + 'Save</button>';
  openSheet(h);
  form = { kind: 'exp', id: x ? x.id : null, cat: e.cat, every: 'week', day: pd(e.date).getDay() };
  if (!x) setTimeout(function () { var i = document.getElementById('f_amount'); if (i) i.focus(); }, 320);
}
function catChips(sel) {
  return '<div class="chips">' + Object.keys(CATS).map(function (k) { return '<button class="chip ' + (sel === k ? 'on' : '') + '" data-cat="' + k + '">' + icon(CATS[k].i) + CATS[k].n + '</button>'; }).join('') + '</div>';
}
function repFields(r) {
  return '<div class="seg" id="repEvery">' + ['day', 'week', 'month'].map(function (v) { return '<button data-every="' + v + '" class="' + (r.every === v ? 'on' : '') + '">' + { day: 'Daily', week: 'Weekly', month: 'Monthly' }[v] + '</button>'; }).join('') + '</div>' +
    '<div id="repDayW" style="' + (r.every === 'week' ? '' : 'display:none') + '"><div class="lbl2">Paid every</div><div class="days" style="margin-bottom:12px">' + [1, 2, 3, 4, 5, 6, 0].map(function (d) { return '<button data-rday="' + d + '" class="' + (+r.day === d ? 'on' : '') + '">' + WD[d] + '</button>'; }).join('') + '</div></div>' +
    '<div id="repDayM" class="f" style="' + (r.every === 'month' ? '' : 'display:none') + '"><label>Day of the month</label><input class="inp" id="f_mday" inputmode="numeric" value="' + (r.every === 'month' ? r.day : 1) + '"></div>';
}
function recForm(r) {
  var e = r || { every: 'week', day: 1, cat: 'carrent', start: weekStart(today()) };
  var h = '<div class="sh-title"><h2>' + (r ? 'Edit regular cost' : 'Regular cost') + '</h2>' + (r ? '<button class="iconbtn" data-act="delRec" data-id="' + r.id + '" style="color:var(--red)">' + icon('trash') + '</button>' : '') + '</div>' +
    catChips(e.cat) +
    '<div class="f"><label>Amount each time</label><div class="pre"><input class="inp bigin" id="f_amount" inputmode="decimal" placeholder="0" value="' + (e.amount ? esc(e.amount) : '') + '" style="color:var(--red)"><span>' + S.settings.cur + '</span></div></div>' +
    '<div class="f"><label>Name (optional)</label><input class="inp" id="f_name" placeholder="e.g. Toyota rent" value="' + esc(e.name || '') + '"></div>' +
    repFields(e) +
    '<div class="f"><label>Counting from</label><input class="inp" id="f_start" type="date" value="' + (e.start || today()) + '"></div>' +
    '<div class="switch"><span class="small">Fleet takes this from my payout<div class="tiny mut">For example car rent</div></span><button class="tg ' + (e.fleet ? 'on' : '') + '" id="f_fleet" data-act="tgOn"></button></div>' +
    (r ? '<div class="switch"><span class="small">Paused</span><button class="tg ' + (e.paused ? 'on' : '') + '" id="f_paused" data-act="tgOn"></button></div>' : '') +
    '<button class="btn pri block" data-act="saveRec" style="margin-top:6px">' + icon('check') + 'Save</button>';
  openSheet(h);
  form = { kind: 'rec', id: r ? r.id : null, cat: e.cat, every: e.every, day: e.day };
}
function val(id) { var e = document.getElementById(id); return e ? e.value : ''; }
function readRep() {
  var every = form.every || 'week', day = form.day;
  if (every === 'month') day = Math.max(1, Math.min(31, Math.round(num(val('f_mday'))) || 1));
  if (every === 'week' && (day === undefined || day === null || day > 6)) day = 1;
  return { every: every, day: every === 'day' ? 0 : +day };
}
function addMenu() {
  var d = today();
  openSheet('<div class="sh-title"><h2>Add</h2></div><div class="group">' +
    '<button class="item" data-act="day" data-d="' + d + '"><span class="ic g">' + icon('coins') + '</span><span class="mid"><div class="t1">Earnings</div><div class="t2">Today: the total the app shows</div></span>' + icon('right') + '</button>' +
    '<button class="item" data-act="addFuel"><span class="ic c">' + icon('fuel') + '</span><span class="mid"><div class="t1">Fuel</div><div class="t2">Fleet card or paid yourself</div></span>' + icon('right') + '</button>' +
    '<button class="item" data-act="addExp"><span class="ic r">' + icon('wallet') + '</span><span class="mid"><div class="t1">Cost</div><div class="t2">Car wash, repairs, food, anything</div></span>' + icon('right') + '</button>' +
    '<button class="item" data-act="payWeek"><span class="ic a">' + icon('bank') + '</span><span class="mid"><div class="t1">Fleet payout</div><div class="t2">What the fleet sent you</div></span>' + icon('right') + '</button>' +
    '<button class="item" data-act="addRec"><span class="ic v">' + icon('repeat') + '</span><span class="mid"><div class="t1">Regular cost</div><div class="t2">Car rent, room rent: counted by itself</div></span>' + icon('right') + '</button></div>');
}

/* fleet payout for one week: just what the fleet sent; the rest is worked out */
function payoutForm(wk) {
  var cur = weekStart(today());
  if (!wk) { wk = addD(cur, -7); for (var i = 1; i <= 6; i++) { var w = addD(cur, -7 * i); if (!gotPay(payoutOf(w)) && weekInfo(w).n) { wk = w; break; } } }
  var p = payoutOf(wk);
  /* older payouts kept what you typed the fleet took; new ones work it out from car rent, fleet fee and fuel */
  form = { kind: 'pay', id: p ? p.id : null, week: wk, fleet: p && hasFleet(p) ? p.fleet : null };
  var pdD = paydayOf(wk), dDef = p && p.date ? p.date : pdD <= today() ? pdD : today();
  var weeks = []; for (i = 1; i <= 6; i++) weeks.push(addD(cur, -7 * i)); if (weeks.indexOf(wk) < 0) weeks.unshift(wk);
  var h = '<div class="sh-title"><div><h2>Fleet payout</h2><div class="sub">Week ' + shortRange(wk, addD(wk, 6)) + '</div></div>' + (p ? '<button class="iconbtn" data-act="delPay" data-id="' + p.id + '" style="color:var(--red)">' + icon('trash') + '</button>' : '') + '</div>' +
    '<div class="chips scroll">' + weeks.map(function (w) { return '<button class="chip ' + (w === wk ? 'on' : '') + '" data-pweek="' + w + '">' + (w === cur ? 'This week' : shortRange(w, addD(w, 6))) + (gotPay(payoutOf(w)) ? ' ✓' : '') + '</button>'; }).join('') + '</div>' +
    '<div class="f"><label for="p_rec">How much the fleet sent you</label><div class="pre"><input class="inp bigin" id="p_rec" data-pay="1" inputmode="decimal" autocomplete="off" placeholder="0" value="' + (gotPay(p) ? p.received : '') + '"><span>' + S.settings.cur + '</span></div></div>' +
    '<div id="payRes"></div>' +
    '<details class="more"><summary>+ Date and note</summary><div class="grid2" style="margin-top:8px"><div class="f"><label for="p_date">Date received</label><input class="inp" id="p_date" type="date" value="' + dDef + '"></div>' +
    '<div class="f"><label for="p_note">Note</label><input class="inp" id="p_note" placeholder="Optional" value="' + esc(p && p.note ? p.note : '') + '"></div></div></details>' +
    '<button class="btn pri block" data-act="savePay" style="margin-top:6px">' + icon('check') + 'Save</button>';
  openSheet(h);
  payPreview();
}
function payPreview() {
  var box = document.getElementById('payRes'); if (!box) return;
  var W = weekInfo(form.week, form.fleet);
  var h = '<div class="sub2" style="margin-top:0">What the fleet should send</div>' + kv('Earned (Uber total)', money(W.gross), 'cy') + kv('Cash in your pocket', minus(W.cash));
  if (W.typed) h += kv('What the fleet took', minus(W.fleet));
  else { if (W.partner) h += kv('Fleet fee ' + fmtN(num(S.settings.partnerPct), 1) + '%', minus(W.partner)); W.items.forEach(function (e) { h += kv(esc(e.name || (CATS[e.cat] || CATS.other).n), minus(e.amount)); }); }
  if (W.fuel) h += kv('Fuel on the fleet card', minus(W.fuel));
  if (W.tax) h += kv('Tax / ZUS the fleet pays', minus(W.tax));
  h += kv('Fleet should send', money(W.expected), W.expected < 0 ? 'neg' : 'cy', 'tot');
  var rS = val('p_rec').trim();
  if (rS !== '') { var dw = diffWords(num(rS) - W.expected); h += '<div class="dw ' + dw.c + '">' + icon(dw.i) + '<span>' + dw.t + '</span></div>' + kv('Fleet sent + cash in hand', money(num(rS) + W.cash), '', 'tot'); }
  box.innerHTML = '<div class="card flat" style="margin-bottom:12px">' + h + '</div>';
}
function savePayout() {
  var wk = form.week, rS = val('p_rec').trim();
  if (rS === '') { toast('Enter how much the fleet sent'); return; }
  var ex = payoutOf(wk); if (ex && ex.id !== form.id) { toast('That week already has a payout'); return; }
  var p = form.id ? find(S.payouts, form.id) : { id: uid(), ts: Date.now() };
  p.week = wk; p.received = num(rS); p.date = val('p_date') || today(); p.note = val('p_note').trim();
  if (!form.id) S.payouts.push(p);
  done(diffWords(p.received - weekInfo(wk).expected).t);
}

/* quick setup */
function setupSheet() {
  var st = S.settings;
  function rec(cat) { for (var i = 0; i < S.recurring.length; i++) if (S.recurring[i].cat === cat && S.recurring[i].auto) return S.recurring[i]; return null; }
  var car = rec('carrent'), room = rec('rent');
  openSheet('<div class="sh-title"><h2>Quick setup</h2></div><div class="help">Fill what applies. Leave the rest empty. You can change it later.</div>' +
    '<div class="grid2"><div class="f"><label>Car rent / week</label><input class="inp" id="s_car" inputmode="decimal" placeholder="0" value="' + (car ? car.amount : '') + '"></div>' +
    '<div class="f"><label>Room rent / month</label><input class="inp" id="s_room" inputmode="decimal" placeholder="0" value="' + (room ? room.amount : '') + '"></div></div>' +
    '<div class="switch" style="padding-top:0"><span class="small">Fleet takes car rent from my payout</span><button class="tg ' + (car && car.fleet ? 'on' : '') + '" id="s_carfleet" data-act="tgOn"></button></div>' +
    '<div class="grid2"><div class="f"><label>Tax / ZUS %</label><input class="inp" id="s_tax" inputmode="decimal" placeholder="e.g. 8.5" value="' + (num(st.taxPct) || '') + '"></div>' +
    '<div class="f"><label>Monthly goal</label><input class="inp" id="s_goal" inputmode="decimal" placeholder="e.g. 5000" value="' + (num(st.goalMonth) || '') + '"></div></div>' +
    '<div class="f"><label>Days you drive</label><div class="days" id="wdPick">' + [1, 2, 3, 4, 5, 6, 0].map(function (d) { return '<button data-wd="' + d + '" class="' + (st.workDays.indexOf(d) >= 0 ? 'on' : '') + '">' + WD[d] + '</button>'; }).join('') + '</div></div>' +
    '<div class="f"><label>Currency</label><div class="chips" id="curPick">' + ['zł', '€', '£', '$', 'AED'].map(function (c) { return '<button class="chip ' + (st.cur === c ? 'on' : '') + '" data-scur="' + c + '">' + c + '</button>'; }).join('') + '</div></div>' +
    '<div class="help">The fleet fee (for example 170 a week) you type each week in the Week screen.</div>' +
    '<button class="btn pri block" data-act="saveSetup">' + icon('check') + 'Save</button>');
}
function saveSetup() {
  var st = S.settings;
  st.taxPct = num(val('s_tax')); st.goalMonth = num(val('s_goal'));
  var wd = [], b = document.querySelectorAll('#wdPick button.on'); for (var i = 0; i < b.length; i++) wd.push(+b[i].getAttribute('data-wd'));
  if (wd.length) st.workDays = wd;
  var cb = document.querySelector('#curPick .chip.on'); if (cb) st.cur = cb.getAttribute('data-scur');
  function upsert(cat, amount, every, day, name) {
    var r = null; for (var i = 0; i < S.recurring.length; i++) if (S.recurring[i].cat === cat && S.recurring[i].auto) r = S.recurring[i];
    if (!amount) { if (r) S.recurring.splice(S.recurring.indexOf(r), 1); return; }
    if (!r) { r = { id: uid(), cat: cat, auto: true, every: every, day: day, name: name, start: every === 'month' ? monthStart(today()) : weekStart(today()) }; S.recurring.push(r); }
    r.amount = amount;
  }
  upsert('carrent', num(val('s_car')), 'week', 1, 'Car rent');
  var cf = document.getElementById('s_carfleet');
  S.recurring.forEach(function (r) { if (r.cat === 'carrent' && r.auto) r.fleet = !!(cf && cf.classList.contains('on')); });
  upsert('rent', num(val('s_room')), 'month', 1, 'Room rent');
  st.setup = true;
  done('Setup saved');
}

/* ---------- actions ---------- */
document.addEventListener('click', function (ev) {
  var el = ev.target.closest('[data-act],[data-tab],[data-set],[data-ov],[data-plat],[data-cat],[data-every],[data-rday],[data-wd],[data-scur],[data-pweek]');
  if (!el || el.disabled) return;
  var a = el.getAttribute('data-act');
  if (el.hasAttribute('data-tab') && !a) { if (sheetOpen) closeSheet(); go(el.getAttribute('data-tab')); return; }
  if (el.hasAttribute('data-set')) { editSetting(el.getAttribute('data-set')); return; }
  if (el.hasAttribute('data-ov')) { ui.ov = el.getAttribute('data-ov'); ui.ovN = 16; $view.className = 'anim'; render(); snd('tap'); return; }
  if (el.hasAttribute('data-plat')) { form.platform = el.getAttribute('data-plat'); swapOn(el, '[data-plat]'); snd('tap'); return; }
  if (el.hasAttribute('data-cat')) { form.cat = el.getAttribute('data-cat'); swapOn(el, '[data-cat]'); var fb = document.getElementById('fuelBox'); if (fb) fb.style.display = form.cat === 'fuel' ? '' : 'none'; snd('tap'); return; }
  if (el.hasAttribute('data-every')) { form.every = el.getAttribute('data-every'); swapOn(el, '[data-every]'); document.getElementById('repDayW').style.display = form.every === 'week' ? '' : 'none'; document.getElementById('repDayM').style.display = form.every === 'month' ? '' : 'none'; if (form.every === 'week' && (form.day === undefined || form.day > 6)) form.day = 1; return; }
  if (el.hasAttribute('data-rday')) { form.day = +el.getAttribute('data-rday'); swapOn(el, '[data-rday]'); return; }
  if (el.hasAttribute('data-wd')) { el.classList.toggle('on'); return; }
  if (el.hasAttribute('data-scur')) { swapOn(el, '[data-scur]'); return; }
  if (el.hasAttribute('data-pweek')) { payoutForm(el.getAttribute('data-pweek')); return; }
  var id = el.getAttribute('data-id'), dd = el.getAttribute('data-d');
  switch (a) {
    case 'add': addMenu(); snd('tap'); break;
    case 'today': daySheet(today()); break;
    case 'day': daySheet(dd); break;
    case 'addIncDay': incomeForm(null, dd); break;
    case 'addFuel': expenseForm(null, 'fuel', dd); break;
    case 'addExp': expenseForm(null, 'food', dd); break;
    case 'addRec': recForm(); break;
    case 'payWeek': payoutForm(el.getAttribute('data-week')); break;
    case 'savePay': savePayout(); break;
    case 'delPay': if (confirm('Delete this payout? The fleet fee for that week will no longer count.')) { del(S.payouts, id); done('Deleted', 'del'); } break;
    case 'pickPayday': S.settings.payday = +el.getAttribute('data-v'); done('Saved', 'ok'); break;
    case 'fleetTax': S.settings.fleetTax = !S.settings.fleetTax; save(); render(); snd('tap'); break;
    case 'recList': recListSheet(); break;
    case 'editInc': incomeForm(find(S.income, id)); break;
    case 'editExp': expenseForm(find(S.expenses, id)); break;
    case 'editRec': recForm(find(S.recurring, id)); break;
    case 'setup': setupSheet(); break;
    case 'saveSetup': saveSetup(); break;
    case 'wkPrev': ui.wk = addD(ui.wk, -7); render(); snd('tap'); break;
    case 'wkNext': if (ui.wk < weekStart(today())) { ui.wk = addD(ui.wk, 7); render(); snd('tap'); } break;
    case 'openWeek': ui.wk = el.getAttribute('data-week'); go('week'); break;
    case 'ovToggle': { var k = el.getAttribute('data-k'); ui.open[k] = !ui.open[k]; render(); snd('tap'); break; }
    case 'ovMore': ui.ovN += 24; render(); break;
    case 'remind': S.settings.remind = !S.settings.remind; save(); syncReminder(); render(); snd('tap'); toast(S.settings.remind ? 'Reminder on' : 'Reminder off'); break;
    case 'sound': S.settings.sound = !S.settings.sound; save(); render(); snd('ok'); break;
    case 'motion': S.settings.motion = !S.settings.motion; save(); render(); break;
    case 'ics': calendarReminder(); break;
    case 'tgRep': el.classList.toggle('on'); document.getElementById('repBox').style.display = el.classList.contains('on') ? '' : 'none'; break;
    case 'tgOn': el.classList.toggle('on'); break;
    case 'saveInc': saveInc(); break;
    case 'saveExp': saveExp(); break;
    case 'saveRec': saveRec(); break;
    case 'delInc': if (confirm('Delete these earnings?')) { del(S.income, id); done('Deleted', 'del'); } break;
    case 'delExp': if (confirm('Delete this cost?')) { del(S.expenses, id); done('Deleted', 'del'); } break;
    case 'delRec': if (confirm('Delete this regular cost? Past weeks will no longer include it.')) { del(S.recurring, id); done('Deleted', 'del'); } break;
    case 'saveSet': saveSet(el.getAttribute('data-k')); break;
    case 'adjWeek': adjSheet(el.getAttribute('data-week'), el.getAttribute('data-c')); break;
    case 'adjPick': document.getElementById('sv').value = el.getAttribute('data-v'); break;
    case 'adjSave': { var av = num(val('sv')); if (av < 0) { toast('Enter 0 or more'); break; } adjSet(av); done('Saved for this week'); break; }
    case 'adjReset': adjSet(null); done('Back to normal', 'ok'); break;
    case 'pickCar': S.settings.car = el.getAttribute('data-v'); save(); closeSheet(); render(); if (carKind()) startSound(true); else snd('ok'); break;
    case 'homeRange': S.settings.homeRange = el.getAttribute('data-v'); save(); render(); snd('tap'); break;
    case 'addApp': {
      var nm = val('f_app').trim().slice(0, 24);
      if (!nm) { toast('Type the app name'); break; }
      var A = apps().slice(); if (A.some(function (q) { return q.toLowerCase() === nm.toLowerCase(); })) { toast('Already in the list'); break; }
      A.push(nm); S.settings.apps = A; save(); render(); openSheet(appsSheet()); toast(nm + ' added'); snd('ok'); break;
    }
    case 'delApp': { var A2 = apps().slice(); A2.splice(+el.getAttribute('data-v'), 1); S.settings.apps = A2; save(); render(); openSheet(appsSheet()); snd('del'); break; }
    case 'saveWd': { var wd = [], bs = document.querySelectorAll('#wdPick button.on'); for (var i = 0; i < bs.length; i++) wd.push(+bs[i].getAttribute('data-wd')); if (!wd.length) { toast('Pick at least one day'); break; } S.settings.workDays = wd; done('Saved', 'ok'); break; }
    case 'pickCur': S.settings.cur = el.getAttribute('data-v'); done('Saved', 'ok'); break;
    case 'pickChoice': S.settings[el.getAttribute('data-k')] = el.getAttribute('data-v'); done('Saved', 'ok'); break;
    case 'backup': backup(); break;
    case 'restore': document.getElementById('fileIn').click(); break;
    case 'csv': exportCsv(); break;
    case 'wipe': wipe(); break;
    case 'update': if (NATIVE && NATIVE.checkUpdate) { NATIVE.checkUpdate(true); toast('Checking…'); } break;
    case 'upGo': if (NATIVE) NATIVE.updateAction('download'); break;
    case 'upInstall': if (NATIVE) NATIVE.updateAction('install'); break;
    case 'upLater': if (NATIVE) NATIVE.updateAction('later'); closeSheet(); break;
    case 'upPerm': if (NATIVE) NATIVE.updateAction('permission'); break;
    case 'close': closeSheet(); break;
  }
});
document.addEventListener('input', function (ev) { if (ev.target.getAttribute('data-pay')) payPreview(); });
document.addEventListener('change', function (ev) { if (ev.target.id === 'fileIn' && ev.target.files && ev.target.files[0]) restoreFile(ev.target.files[0]); });
/* Enter on the keyboard saves the open form */
document.addEventListener('keydown', function (ev) {
  if (ev.key !== 'Enter' || !sheetOpen || ev.target.tagName !== 'INPUT') return;
  var b = document.querySelector('#sheet [data-act^="save"]'); if (b) { ev.preventDefault(); b.click(); }
});
function swapOn(el, sel) { var all = el.parentNode.querySelectorAll(sel); for (var i = 0; i < all.length; i++) all[i].classList.remove('on'); el.classList.add('on'); }
function find(arr, id) { for (var i = 0; i < arr.length; i++) if (arr[i].id === id) return arr[i]; return null; }
function del(arr, id) { for (var i = 0; i < arr.length; i++) if (arr[i].id === id) { arr.splice(i, 1); return; } }
function done(msg, sound) { save(); closeSheet(); render(); toast(msg); vibrate(); snd(sound || 'save'); if (!sound) flash(); }

function saveInc() {
  var amount = num(val('f_amount')), tips = num(val('f_tips')), cash = num(val('f_cash'));
  if (!amount) { toast('Enter the total from the app'); var i = document.getElementById('f_amount'); if (i) i.focus(); return; }
  if (cash > amount) { toast('Cash is part of the total, so it cannot be more than the total'); return; }
  var x = form.id ? find(S.income, form.id) : null;
  if (!x) { x = { id: uid(), ts: Date.now() }; S.income.push(x); }
  x.platform = form.platform || apps()[0]; x.amount = amount; x.tips = tips; x.cash = cash;
  x.date = form.date || val('f_date') || x.date || today();
  x.trips = num(val('f_trips')); x.hours = num(val('f_hours')); x.km = num(val('f_km')); x.note = val('f_note').trim();
  S.lastPlatform = x.platform;
  done(form.id ? 'Updated' : 'Saved ' + money(grossOf(x)));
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
  var x = form.id ? find(S.expenses, form.id) : null;
  if (!x) { x = { id: uid(), ts: Date.now() }; S.expenses.push(x); }
  x.cat = form.cat; x.amount = amount; x.date = val('f_date') || today(); x.note = val('f_note').trim();
  if (form.cat === 'fuel') { var cd = document.getElementById('f_card'); x.card = !cd || cd.classList.contains('on'); } else delete x.card;
  done(form.id ? 'Updated' : form.cat === 'fuel' ? 'Fuel saved' : 'Cost saved');
}
function saveRec() {
  var amount = num(val('f_amount'));
  if (!amount) { toast('Enter the amount'); return; }
  var rr = readRep(), x = form.id ? find(S.recurring, form.id) : null;
  if (!x) { x = { id: uid() }; S.recurring.push(x); }
  x.cat = form.cat; x.amount = amount; x.name = val('f_name').trim(); x.every = rr.every; x.day = rr.day; x.start = val('f_start') || today();
  var p = document.getElementById('f_paused'); if (p) x.paused = p.classList.contains('on');
  var fl = document.getElementById('f_fleet'); if (fl) x.fleet = fl.classList.contains('on');
  done(form.id ? 'Updated' : 'Regular cost added');
}
function saveSet(k) {
  var v = val('sv');
  if (k === 'remindTime') { S.settings.remindTime = v || '00:00'; save(); syncReminder(); }
  else if (k === 'carRent' || k === 'fleetFee') { var n0 = num(v); if (n0 < 0) { toast('Enter 0 or more'); return; } setWeeklyCost(k === 'carRent' ? 'carrent' : 'partner', n0); }
  else {
    var n = num(v);
    if ((k === 'partnerPct' || k === 'taxPct' || k === 'uberPct') && (n < 0 || n > 90)) { toast('Enter a % between 0 and 90'); return; }
    S.settings[k] = n;
  }
  done('Saved', 'ok');
}

/* ---------- backup and export ---------- */
function saveFile(name, mime, text) {
  if (NATIVE && NATIVE.saveFile) { NATIVE.saveFile(name, mime, text); return; }
  try {
    var file = new File([text], name, { type: mime });
    if (navigator.canShare && navigator.canShare({ files: [file] })) { navigator.share({ files: [file], title: name }).then(function () { window.dbSaved(true); }, function () { window.dbSaved(false); }); return; }
  } catch (e) { }
  var blob = new Blob([text], { type: mime }), a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click();
  setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  window.dbSaved(true);
}
window.dbSaved = function (ok) {
  if (ok && window._pendingBackup) { S.settings.lastBackup = today(); save(); if (!sheetOpen) render(); }
  window._pendingBackup = false;
  toast(ok ? 'Saved' : 'Not saved'); if (ok) snd('ok');
};
function backup() {
  window._pendingBackup = true;
  saveFile('Hisaabat-backup-' + today() + '.json', 'application/json', JSON.stringify({ app: 'Hisaabat', exported: new Date().toISOString(), data: S }, null, 1));
}
function restoreFile(f) {
  var r = new FileReader();
  r.onload = function () {
    try {
      var j = JSON.parse(r.result), d = j && j.data ? j.data : j;
      if (!d || !Array.isArray(d.income) || !Array.isArray(d.expenses)) throw new Error('bad');
      if (!confirm('Replace everything on this phone with this backup? (' + d.income.length + ' earnings, ' + d.expenses.length + ' costs)')) return;
      S = merge(d); S.settings.setup = true; save(); tab = 'home'; render(); toast('Backup restored'); snd('save'); flash();
    } catch (e) { toast('That file is not a Hisaabat backup'); }
  };
  r.readAsText(f);
}
function exportCsv() {
  var rows = [['Date', 'Type', 'App / Category', 'Amount', 'Cash from riders', 'Tips', 'Bonus', 'Days', 'Trips', 'Hours', 'Km', 'Note']];
  entries().slice().reverse().forEach(function (e) {
    var x = e.d;
    if (e.k === 'inc') rows.push([x.date, 'Earnings', x.platform || 'Uber', num(x.amount), num(x.cash), num(x.tips), num(x.bonus), daysOf(x), num(x.trips), num(x.hours), num(x.km), x.note || '']);
    else if (e.k === 'fee') rows.push([x.date, 'Work cost', 'Fleet fee', -num(x.amount), '', '', '', '', '', '', '', 'Week ' + x.week]);
    else rows.push([x.date, CATS[x.cat] && CATS[x.cat].w ? 'Work cost' : 'Living cost', (CATS[x.cat] || CATS.other).n, -num(x.amount), '', '', '', '', '', '', '', x.note || '']);
  });
  S.payouts.slice().sort(function (a, b) { return a.week < b.week ? -1 : 1; }).forEach(function (p) {
    if (p.received === null || p.received === undefined) return;
    var W = weekInfo(p.week);
    rows.push([p.date || paydayOf(p.week), 'Fleet payout (not income)', 'Week ' + p.week + ' to ' + addD(p.week, 6), num(p.received), W.cash, '', '', '', '', '', '', 'Expected ' + fmtN(W.expected) + (p.note ? '; ' + p.note : '')]);
  });
  var csv = '﻿' + rows.map(function (r) { return r.map(function (c) { c = typeof c === 'number' ? fmtN(c, Math.round(c) === c ? 0 : 2).replace(/ /g, '') : String(c); return /[;"\n]/.test(c) ? '"' + c.replace(/"/g, '""') + '"' : c; }).join(';'); }).join('\r\n');
  saveFile('Hisaabat-' + today() + '.csv', 'text/csv', csv);
}
function wipe() {
  if (!confirm('Delete ALL your data on this phone? This cannot be undone. Save a backup first if unsure.')) return;
  if (!confirm('Are you sure? Everything will be deleted.')) return;
  S = merge(null); save(); tab = 'home'; render(); toast('All data deleted'); snd('del');
}

/* ---------- reminders ---------- */
function syncReminder() {
  if (!NATIVE || !NATIVE.setReminder) return;
  var p = (S.settings.remindTime || '00:00').split(':');
  try { NATIVE.setReminder(!!S.settings.remind, +p[0], +p[1]); } catch (e) { }
}
/* iPhone and web: a daily calendar alert at midnight */
function calendarReminder() {
  var u = 'reminder.ics';
  if (IOS) { location.href = u; return; }
  var a = document.createElement('a'); a.href = u; a.download = 'Hisaabat-reminder.ics'; document.body.appendChild(a); a.click(); a.remove();
  toast('Open the file to add the reminder');
}

/* ---------- Android extras ---------- */
function pushWidget() {
  if (!NATIVE || !NATIVE.widget) return;
  try {
    var t = today(), d = sum(t, t), w = sum(weekStart(t), t), m = sum(monthStart(t), t), pm = project(monthStart(t), monthEnd(t));
    NATIVE.widget(JSON.stringify({ today: money0(d.gross), week: money0(w.net), month: money0(m.net), est: pm ? money0(pm.net) : '-' }));
  } catch (e) { }
}
window.dbOpen = function (what) {
  if (sheetOpen) closeSheet();
  var d = today();
  if (what === 'addInc' || what === 'addDay') setTimeout(function () { daySheet(d); }, 80);
  else if (what === 'addFuel') setTimeout(function () { expenseForm(null, 'fuel'); }, 80);
  else { tab = 'home'; render(); }
};
window.dbUpdate = function (o) {
  var s = o.state, h = '';
  if (s === 'checking') return;
  if (s === 'uptodate') { toast('You have the latest version (' + o.version + ')'); return; }
  if (s === 'failed') { toast(o.message || 'Update failed'); return; }
  if (s === 'available') h = '<div class="sh-title"><h2>Update ready</h2></div><p>Hisaabat ' + esc(o.version) + ' is out.' + (o.size ? ' Size ' + (o.size / 1048576).toFixed(1) + ' MB.' : '') + '</p>' + (o.notes ? '<div class="note">' + esc(o.notes) + '</div>' : '') + '<p class="small mut">Your data stays as it is.</p><div class="grid2"><button class="btn" data-act="upLater">Later</button><button class="btn pri" data-act="upGo">Update</button></div>';
  else if (s === 'ready') h = '<div class="sh-title"><h2>Update downloaded</h2></div><p>Hisaabat ' + esc(o.version) + ' is downloaded and ready.</p>' + (o.notes ? '<div class="note">' + esc(o.notes) + '</div>' : '') + '<p class="small mut">Installing takes a few seconds. All your data stays.</p><div class="grid2"><button class="btn" data-act="upLater">Later</button><button class="btn pri" data-act="upInstall">Install</button></div>';
  else if (s === 'downloading') { var b = document.getElementById('upBar'); if (b) { b.style.width = Math.round(o.progress * 100) + '%'; return; } h = '<div class="sh-title"><h2>Downloading…</h2></div><div class="bar"><div id="upBar" style="width:' + Math.round(o.progress * 100) + '%"></div></div>'; }
  else if (s === 'permission') h = '<div class="sh-title"><h2>One more step</h2></div><p>Android needs your OK once to let Hisaabat install its own updates. Tap below, switch on <b>Allow from this source</b>, then come back.</p><button class="btn pri block" data-act="upPerm">Open settings</button>';
  else if (s === 'installing') h = '<div class="sh-title"><h2>Installing…</h2></div><p class="small mut">Tap Update if Android asks.</p>';
  else if (s === 'done') { closeSheet(); return; }
  if (h) openSheet(h);
};

/* ---------- start ---------- */
load();
save();
render();
setTimeout(function () { startSound(false); }, 350);
document.addEventListener('touchstart', function () { startSound(false); }, { passive: true, once: true });
document.addEventListener('mousedown', function () { startSound(false); }, { once: true });
syncReminder();
if (!NATIVE && 'serviceWorker' in navigator && location.protocol === 'https:') { try { navigator.serviceWorker.register('sw.js'); } catch (e) { } }
document.addEventListener('visibilitychange', function () {
  if (document.hidden) { if (started) stopSound(); started = false; return; }
  startSound(false);
  if (!sheetOpen) { load(); render(); }
});
