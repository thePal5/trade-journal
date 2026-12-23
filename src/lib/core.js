/* Hitungan murni: tanpa DOM, tanpa penyimpanan. */
const WIB = 7 * 3600e3, DAY = 86400e3;

/* "4.500,25", "4500.25", "4,500.25", "4.500", "Rp16.500" -> angka; NaN bila bukan angka.
   decimalDot: titik selalu desimal (untuk lot). */
export function parseNum(s, decimalDot) {
  if (typeof s === 'number') return s;
  s = String(s == null ? '' : s).replace(/rp|\$|\s|\u00a0/gi, '').replace(/\u2212/g, '-');
  var neg = s[0] === '-';
  if (neg) s = s.slice(1);
  if (!/^\d[\d.,]*$/.test(s) && !/^[.,]\d+$/.test(s)) return NaN;
  var d = s.lastIndexOf('.'), c = s.lastIndexOf(',');
  if (d >= 0 && c >= 0) {
    s = d > c ? s.replace(/,/g, '') : s.replace(/\./g, '').replace(',', '.');
  } else if (c >= 0) {
    s = s.split(',').length > 2 ? s.replace(/,/g, '') : s.replace(',', '.');
  } else if (d >= 0) {
    var many = s.split('.').length > 2;
    if (many || (!decimalDot && /^[1-9]\d{0,2}\.\d{3}$/.test(s))) s = s.replace(/\./g, '');
  }
  var n = /^\d*\.?\d*$/.test(s) && /\d/.test(s) ? parseFloat(s) : NaN;
  return neg ? -n : n;
}

export function fmtNum(n, min, max) {
  return n.toLocaleString('id-ID', { minimumFractionDigits: min || 0, maximumFractionDigits: max == null ? (min || 0) : max });
}
export function fmtMoney(n, cur, signed) {
  var r = roundMoney(n, cur), a = Math.abs(r);
  var body = cur === 'IDR' ? 'Rp' + fmtNum(a) : '$' + fmtNum(a, 2);
  return (r < 0 ? '\u2212' : signed && r > 0 ? '+' : '') + body;
}
export function roundMoney(n, cur) {
  var k = cur === 'IDR' ? 1 : 100;
  var r = Math.round(Math.abs(n) * k + 1e-7) / k;
  return n < 0 && r ? -r : r;
}

export function dayKey(ts) { return new Date(ts + WIB).toISOString().slice(0, 10); }
export function dayStart(key) { return Date.parse(key + 'T00:00:00Z') - WIB; }
export function addDays(key, n) { return new Date(Date.parse(key + 'T00:00:00Z') + n * DAY).toISOString().slice(0, 10); }
export function toLocalInput(ts) { return new Date(ts + WIB).toISOString().slice(0, 16); }
export function fromLocalInput(s) { return s ? Date.parse(s + ':00Z') - WIB : NaN; }
export function weekStart(key) { return addDays(key, -((new Date(key + 'T00:00:00Z').getUTCDay() + 6) % 7)); }

export function dir(side) { return side === 'sell' ? -1 : 1; }
export function calcUsd(t, contract, price) { return (price - t.entry) * dir(t.side) * contract * t.lot; }
export function inst(state, sym) {
  return state.instruments.filter(function (i) { return i.sym === sym; })[0] || { sym: sym, contract: 100, pip: 1, unit: 'poin' };
}
export function toAcc(state, usd, rate) { return state.settings.currency === 'IDR' ? usd * (rate || state.settings.rate || 0) : usd; }

/* P/L dalam mata uang akun; angka broker menang atas hitungan. */
export function tradePL(state, t) {
  if (t.plBroker != null) return t.plBroker;
  if (t.exit == null) return 0;
  return roundMoney(toAcc(state, calcUsd(t, inst(state, t.sym).contract, t.exit), t.rate), state.settings.currency);
}
export function pips(state, t, price) {
  var v = (price - t.entry) * dir(t.side) / inst(state, t.sym).pip;
  return Math.round(v * 10) / 10;
}
/* {amount, pct, rr}; null bila SL/TP kosong. SL di sisi untung berarti tanpa risiko rugi. */
export function risk(state, t, balance) {
  var out = { amount: null, pct: null, rr: null };
  if (t.sl == null) return out;
  var loss = Math.max(0, -calcUsd(t, inst(state, t.sym).contract, t.sl));
  out.amount = roundMoney(toAcc(state, loss, t.rate), state.settings.currency);
  if (balance > 0) out.pct = out.amount / balance * 100;
  var gain = t.tp == null ? 0 : (t.tp - t.entry) * dir(t.side), d = (t.entry - t.sl) * dir(t.side);
  if (gain > 0 && d > 0) out.rr = gain / d;
  return out;
}

export function closed(state) {
  return state.trades.filter(function (t) { return t.closeAt != null; })
    .sort(function (a, b) { return a.closeAt - b.closeAt || (a.id < b.id ? -1 : 1); });
}
export function closedOn(state, key) { return closed(state).filter(function (t) { return dayKey(t.closeAt) === key; }); }

/* Saldo tepat sebelum waktu ts. */
export function balanceAt(state, ts) {
  var b = state.settings.start;
  state.trades.forEach(function (t) { if (t.closeAt != null && t.closeAt < ts) b += tradePL(state, t); });
  state.cash.forEach(function (c) { if (c.at < ts) b += c.amount; });
  return roundMoney(b, state.settings.currency);
}

export function summarize(state, list) {
  var s = { n: list.length, wins: 0, losses: 0, net: 0 };
  list.forEach(function (t) { var p = tradePL(state, t); s.net += p; if (p > 0) s.wins++; else if (p < 0) s.losses++; });
  s.net = roundMoney(s.net, state.settings.currency);
  s.winRate = s.n ? s.wins / s.n * 100 : null;
  return s;
}
export function dayStats(state, key) {
  var list = closedOn(state, key), s = summarize(state, list), cur = state.settings.currency;
  s.trades = list;
  s.startBalance = balanceAt(state, dayStart(key));
  var eq = s.startBalance, peak = eq, dd = 0;
  s.curve = [eq];
  list.forEach(function (t) {
    eq = roundMoney(eq + tradePL(state, t), cur); s.curve.push(eq);
    peak = Math.max(peak, eq); dd = Math.max(dd, peak - eq);
  });
  s.drawdown = roundMoney(dd, cur);
  s.endBalance = balanceAt(state, dayStart(addDays(key, 1)));
  var d = state.days[key];
  s.limit = d && d.limit != null ? d.limit : state.settings.limit;
  s.left = Math.max(0, roundMoney(s.limit + Math.min(0, s.net), cur));
  s.reached = s.limit > 0 && s.net <= -s.limit;
  return s;
}
/* Bagian batas rugi yang belum terpakai, 0 sampai 1. */
export function limitShare(st) { return st.limit > 0 ? st.left / st.limit : 0; }
/* Minggu Senin-Minggu yang menyentuh bulan "YYYY-MM", hanya yang ada trade. */
export function weekRows(state, month) {
  var rows = [], w = weekStart(month + '-01');
  for (; w.slice(0, 7) <= month; w = addDays(w, 7)) {
    var end = addDays(w, 6);
    var list = closed(state).filter(function (t) { var k = dayKey(t.closeAt); return k >= w && k <= end; });
    if (!list.length) continue;
    var s = summarize(state, list); s.from = w; s.to = end; rows.push(s);
  }
  return rows;
}

export function isNum(n) { return typeof n === 'number' && isFinite(n); }
export function optNum(n) { return n == null || isNum(n); }
/* Mengembalikan pesan kesalahan, atau null bila isinya jurnal yang sah. */
export function validateState(o) {
  var bad = 'Isi file ini bukan cadangan Jurnal Trading.';
  if (!o || typeof o !== 'object' || o.app !== 'jurnal-trading' || !o.settings || !Array.isArray(o.trades) ||
      !Array.isArray(o.instruments) || !Array.isArray(o.cash) || !o.days || typeof o.days !== 'object' || Array.isArray(o.days)) return bad;
  if (o.v !== 1) return 'File ini dibuat oleh versi aplikasi yang lebih baru.';
  var s = o.settings;
  if ((s.currency !== 'USD' && s.currency !== 'IDR') || !isNum(s.start) || !isNum(s.limit) || !optNum(s.rate)) return bad;
  var ok = o.instruments.every(function (i) { return i && typeof i.sym === 'string' && isNum(i.contract) && i.contract > 0 && isNum(i.pip) && i.pip > 0; }) &&
    o.cash.every(function (c) { return c && isNum(c.at) && isNum(c.amount); }) &&
    o.trades.every(function (t) {
      return t && typeof t.id === 'string' && typeof t.sym === 'string' && (t.side === 'buy' || t.side === 'sell') && isNum(t.lot) && isNum(t.entry) &&
        isNum(t.openAt) && optNum(t.closeAt) && optNum(t.exit) && optNum(t.sl) && optNum(t.tp) && optNum(t.plBroker) && optNum(t.rate);
    }) &&
    Object.keys(o.days).every(function (k) { return /^\d{4}-\d\d-\d\d$/.test(k) && o.days[k] && typeof o.days[k] === 'object' && optNum(o.days[k].limit) && (o.days[k].emotions == null || Array.isArray(o.days[k].emotions)); });
  return ok ? null : 'File cadangan ini rusak, jadi tidak dipakai.';
}
export function blank() {
  return {
    app: 'jurnal-trading', v: 1,
    settings: { currency: 'USD', start: 0, limit: 0, rate: null, theme: 'auto', backupAt: null, ready: false },
    instruments: [
      { sym: 'XAUUSD', contract: 100, pip: 0.1, unit: 'pips' },
      { sym: 'USTEC x100', contract: 100, pip: 1, unit: 'poin' }
    ],
    trades: [], days: {}, cash: []
  };
}
