import test from 'node:test';
import assert from 'node:assert/strict';
import * as C from '../src/lib/core.js';
const at = (s) => C.fromLocalInput(s);
let n = 0;
const T = (o) => ({ id: 't' + n++, sym: 'XAUUSD', side: 'buy', lot: 0.02, entry: 4500, sl: null, tp: null, openAt: at('2026-12-23T09:00'), closeAt: at('2026-12-23T10:00'), exit: 4500, ...o });
const S = (trades, set = {}) => { const s = C.blank(); Object.assign(s.settings, { start: 1000, limit: 30, ...set }); s.trades = trades; return s; };

test('angka format Indonesia dan broker', () => {
  for (const [a, b] of [['4.500,25', 4500.25], ['4500.25', 4500.25], ['4,500.25', 4500.25], ['4.500', 4500], ['4500,5', 4500.5], ['0.010', 0.01], ['0,01', 0.01],
    ['Rp16.500', 16500], ['10.000.000', 1e7], ['-12,5', -12.5], ['4500.123', 4500.123], [',5', 0.5]]) assert.equal(C.parseNum(a), b, a);
  assert.equal(C.parseNum('1.250', true), 1.25);
  for (const x of ['', 'abc', '1a', '--2', '1,2.3,4x']) assert.ok(Number.isNaN(C.parseNum(x)), x);
});
test('P/L dan pips, buy dan sell, kedua instrumen', () => {
  const s = S([]);
  assert.equal(C.tradePL(s, T({ exit: 4494 })), -12);
  assert.equal(C.pips(s, T({}), 4494), -60);
  assert.equal(C.tradePL(s, T({ side: 'sell', exit: 4494 })), 12);
  assert.equal(C.tradePL(s, T({ sym: 'USTEC x100', side: 'sell', lot: 0.01, entry: 25000, exit: 24950 })), 50);
  assert.equal(C.tradePL(s, T({ sym: 'USTEC x100', lot: 0.01, entry: 25000, exit: 24950.5 })), -49.5);
  assert.equal(C.pips(s, T({ sym: 'USTEC x100', side: 'sell', entry: 25000 }), 24950), 50);
});
test('akun rupiah memakai kurs saat trade ditutup', () => {
  const s = S([], { currency: 'IDR', rate: 17000, start: 1e7, limit: 3e5 });
  assert.equal(C.tradePL(s, T({ exit: 4494, rate: 16000 })), -192000);
  assert.equal(C.tradePL(s, T({ exit: 4494 })), -204000);
});
test('angka broker menang', () => assert.equal(C.tradePL(S([]), T({ exit: 4494, plBroker: -12.4 })), -12.4));
test('risiko dan risk-reward', () => {
  const s = S([]), r = C.risk(s, T({ sl: 4495, tp: 4510 }), 1000);
  assert.deepEqual([r.amount, r.pct, r.rr], [10, 1, 2]);
  assert.equal(C.risk(s, T({ side: 'sell', sl: 4505, tp: 4490 }), 1000).rr, 2);
  assert.equal(C.risk(s, T({ sl: 4502 }), 1000).amount, 0);
  assert.equal(C.risk(s, T({}), 1000).amount, null);
});
test('batas rugi tepat tersentuh', () => {
  let d = C.dayStats(S([T({ exit: 4485 })]), '2026-12-23');
  assert.deepEqual([d.net, d.left, d.reached], [-30, 0, true]);
  d = C.dayStats(S([T({ exit: 4485.01 })]), '2026-12-23');
  assert.deepEqual([d.net, d.left, d.reached], [-29.98, 0.02, false]);
  d = C.dayStats(S([T({ exit: 4520 }), T({ exit: 4494 })]), '2026-12-23');
  assert.deepEqual([d.net, d.left], [28, 30]);
});
test('drawdown, win rate, saldo', () => {
  const s = S([T({ exit: 4510, closeAt: at('2026-12-23T10:00') }), T({ exit: 4495, closeAt: at('2026-12-23T11:00') }), T({ exit: 4490, closeAt: at('2026-12-23T12:00') }), T({ exit: 4505, closeAt: at('2026-12-23T13:00') })]);
  const d = C.dayStats(s, '2026-12-23');
  assert.deepEqual(d.curve, [1000, 1020, 1010, 990, 1000]);
  assert.deepEqual([d.drawdown, d.winRate, d.net, d.endBalance], [30, 50, 0, 1000]);
});
test('trade menginap masuk tanggal tutup WIB', () => {
  const s = S([T({ openAt: at('2026-12-23T23:00'), closeAt: at('2026-12-24T00:30'), exit: 4510 })]);
  assert.equal(C.dayStats(s, '2026-12-23').n, 0);
  assert.equal(C.dayStats(s, '2026-12-24').n, 1);
  assert.equal(C.dayStats(s, '2026-12-23').endBalance, 1000);
  assert.equal(C.dayKey(Date.parse('2026-12-23T17:00:00Z')), '2026-12-24');
});
test('trade terbuka tidak dihitung; setoran masuk saldo', () => {
  const s = S([T({ closeAt: null, exit: null })]); s.cash.push({ at: at('2026-12-22T10:00'), amount: 500 });
  const d = C.dayStats(s, '2026-12-23');
  assert.deepEqual([d.n, d.winRate, d.startBalance], [0, null, 1500]);
});
test('batas rugi hari lampau tidak ikut berubah', () => {
  const s = S([T({ exit: 4485 })], { limit: 100 }); s.days['2026-12-23'] = { limit: 30 };
  assert.equal(C.dayStats(s, '2026-12-23').reached, true);
});
test('rekap mingguan Senin sampai Minggu', () => {
  const s = S([T({ exit: 4510, closeAt: at('2026-12-21T10:00') }), T({ exit: 4490, closeAt: at('2026-12-27T23:59') }), T({ exit: 4510, closeAt: at('2026-12-28T00:00') })]);
  assert.deepEqual(C.weekRows(s, '2026-12').map((w) => [w.from, w.to, w.n, w.net]), [['2026-12-21', '2026-12-27', 2, 0], ['2026-12-28', '2027-01-03', 1, 20]]);
  assert.equal(C.weekRows(s, '2027-01')[0].from, '2026-12-28');
});
test('cadangan: sah, bukan jurnal, rusak', () => {
  const s = S([T({})]);
  assert.equal(C.validateState(JSON.parse(JSON.stringify(s))), null);
  for (const x of [null, [], {}, { app: 'jurnal-trading' }]) assert.match(C.validateState(x), /bukan cadangan/);
  const b = JSON.parse(JSON.stringify(s)); b.trades[0].lot = '1<b>';
  assert.match(C.validateState(b), /rusak/);
  const e = JSON.parse(JSON.stringify(s)); e.days['2026-12-23'] = { emotions: 5 };
  assert.match(C.validateState(e), /rusak/);
});
test('format uang', () => {
  assert.equal(C.fmtMoney(-1234.5, 'USD'), '\u2212$1.234,50');
  assert.equal(C.fmtMoney(16500, 'IDR', true), '+Rp16.500');
  assert.equal(C.fmtMoney(-0.001, 'USD', true), '$0,00');
});
test('porsi sisa batas rugi', () => {
  assert.equal(C.limitShare({ limit: 100, left: 62 }), 0.62);
  assert.equal(C.limitShare({ limit: 100, left: 0 }), 0);
  assert.equal(C.limitShare({ limit: 0, left: 0 }), 0);
  assert.equal(C.limitShare(C.dayStats(S([T({ exit: 4494 })]), '2026-12-23')), 0.6);
  assert.equal(C.limitShare(C.dayStats(S([T({ exit: 4400 })]), '2026-12-23')), 0);
});
