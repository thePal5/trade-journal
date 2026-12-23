import { useState } from 'react';
import * as C from '../lib/core.js';
import { day, today, toast, update, useJournal } from '../lib/store.js';
import { bertanda, harga, isian, warna } from '../lib/format.js';
import { Area, Field, Group, RowButton, Segmented, Sheet, Toggle } from './ui.jsx';

/* mode: "new" | "edit" | "close" */
export default function TradeSheet({ mode, trade, onClose, onLimit }) {
  const { s, cur, money } = useJournal(), last = s.trades[s.trades.length - 1];
  const [f, setF] = useState(() => {
    const t = trade || { side: 'buy', sym: last ? last.sym : s.instruments[0].sym, openAt: Date.now() };
    return { sym: t.sym, side: t.side, lot: isian(t.lot), entry: isian(t.entry), sl: isian(t.sl), tp: isian(t.tp), reason: t.reason || '', openAt: C.toLocalInput(t.openAt),
      exit: isian(t.exit), closeAt: C.toLocalInput(t.closeAt || Date.now()), plBroker: isian(t.plBroker), rate: isian(t.rate || s.settings.rate), done: false };
  });
  const [err, setErr] = useState({});
  const set = (k) => (e) => { const v = e?.target ? e.target.value : e; setF((o) => ({ ...o, [k]: v })); setErr((o) => ({ ...o, [k]: undefined })); };
  const closing = mode === 'close' || (mode === 'new' ? f.done : trade.closeAt != null);
  const num = (k, lot) => (f[k].trim() ? C.parseNum(f[k], lot) : null);

  const t = { ...(trade || { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7), closeAt: null, exit: null }) };
  if (mode !== 'close') Object.assign(t, { sym: f.sym, side: f.side, lot: num('lot', true), entry: num('entry'), sl: num('sl'), tp: num('tp'), reason: f.reason.trim(), openAt: C.fromLocalInput(f.openAt) });
  if (closing) { Object.assign(t, { exit: num('exit'), closeAt: C.fromLocalInput(f.closeAt), plBroker: num('plBroker') }); if (cur === 'IDR') t.rate = num('rate'); }

  function check() {
    const e = {}, dir = t.side === 'sell' ? -1 : 1;
    if (!(t.lot > 0)) e.lot = 'Isi lot, misalnya 0,01.';
    if (!(t.entry > 0)) e.entry = 'Isi harga entry.';
    if (t.sl != null && !(t.sl > 0)) e.sl = 'Harga stop loss belum benar.';
    if (t.tp != null && !(t.tp > 0)) e.tp = 'Harga take profit belum benar.';
    else if (t.tp != null && t.entry > 0 && (t.tp - t.entry) * dir <= 0) e.tp = `Take profit ${dir > 0 ? 'Buy harus di atas' : 'Sell harus di bawah'} entry.`;
    if (!Number.isFinite(t.openAt)) e.openAt = 'Isi waktu buka.';
    if (closing) {
      if (!(t.exit > 0)) e.exit = 'Isi harga keluar.';
      if (!Number.isFinite(t.closeAt)) e.closeAt = 'Isi waktu tutup.';
      else if (t.closeAt < t.openAt - 60e3) e.closeAt = 'Waktu tutup lebih awal dari waktu buka.';
      else if (t.closeAt > Date.now() + 120e3) e.closeAt = 'Waktu tutup masih di masa depan.';
      if (t.plBroker != null && !Number.isFinite(t.plBroker)) e.plBroker = 'Isi dengan angka, misalnya -12,40.';
      if (cur === 'IDR' && !(t.rate > 0)) e.rate = 'Isi kurs, misalnya 16500.';
    }
    return e;
  }
  function submit() {
    const e = check(); setErr(e);
    if (Object.keys(e).length) { requestAnimationFrame(() => document.querySelector('dialog[open] [aria-invalid=true]')?.focus()); return; }
    const before = C.dayStats(s, today()).reached;
    let after;
    update((n) => {
      const i = n.trades.findIndex((x) => x.id === t.id);
      if (i >= 0) n.trades[i] = t; else n.trades.push(t);
      day(n, C.dayKey(t.closeAt || t.openAt)); after = C.dayStats(n, today()).reached;
    });
    onClose();
    if (after && !before) onLimit(); else toast(closing ? `Trade ditutup: ${money(C.tradePL(s, t), true)}` : 'Trade tersimpan');
  }
  function remove() {
    const i = s.trades.findIndex((x) => x.id === t.id), old = s.trades[i];
    update((n) => { n.trades.splice(i, 1); }); onClose();
    toast(`Trade ${old.sym} dihapus`, () => update((n) => { n.trades.splice(i, 0, old); }));
  }

  const syms = s.instruments.map((i) => [i.sym, i.sym]);
  if (!syms.some((x) => x[0] === f.sym)) syms.push([f.sym, f.sym]);
  return (
    <Sheet title={mode === 'new' ? 'Trade baru' : mode === 'close' ? 'Tutup trade' : 'Ubah trade'} submit="Simpan" onClose={onClose} onSubmit={submit}
      footer={<Calc s={s} t={t} closing={closing} money={money} />}>
      {mode === 'close' ? (
        <p className="px-1 text-label2"><b className="font-semibold text-label">{t.sym}</b> {t.side === 'sell' ? 'Sell' : 'Buy'} {C.fmtNum(t.lot, 2, 3)}, entry {harga(t.entry)}</p>
      ) : (<>
        <div className="grid gap-3">
          {syms.length <= 3 ? <Segmented label="Instrumen" options={syms} value={f.sym} onChange={set('sym')} /> : (
            <label className="flex min-h-12 items-center justify-between rounded-xl bg-cell px-4">Instrumen<select value={f.sym} onChange={set('sym')} className="min-h-11 bg-cell text-right text-tint">{syms.map(([v]) => <option key={v}>{v}</option>)}</select></label>
          )}
          <Segmented label="Arah" options={[['buy', 'Buy'], ['sell', 'Sell']]} value={f.side} onChange={set('side')} />
        </div>
        <Group>
          <Field label="Lot" placeholder="0,01" value={f.lot} onChange={set('lot')} error={err.lot} autoFocus={mode === 'new'} />
          <Field label="Entry" placeholder="Harga masuk" value={f.entry} onChange={set('entry')} error={err.entry} />
          <Field label="Stop loss" placeholder="Harga" value={f.sl} onChange={set('sl')} error={err.sl} />
          <Field label="Take profit" placeholder="Harga" value={f.tp} onChange={set('tp')} error={err.tp} />
        </Group>
        <Group>
          <Area label="Alasan masuk" value={f.reason} onChange={set('reason')} />
          <Field label="Dibuka" type="datetime-local" value={f.openAt} onChange={set('openAt')} error={err.openAt} />
          {mode === 'new' && <Toggle label="Trade ini sudah ditutup" checked={f.done} onChange={set('done')} />}
        </Group>
      </>)}
      {closing && (
        <Group footer="Isi P/L dari broker kalau angkanya beda dari hitungan, misalnya karena komisi atau swap.">
          <Field label="Harga keluar" placeholder="Harga" value={f.exit} onChange={set('exit')} error={err.exit} autoFocus={mode === 'close'} />
          <Field label="Ditutup" type="datetime-local" value={f.closeAt} onChange={set('closeAt')} error={err.closeAt} />
          {cur === 'IDR' && <Field label="Kurs saat ditutup" value={f.rate} onChange={set('rate')} error={err.rate} />}
          <Field label="P/L dari broker" placeholder="Opsional" inputMode="text" value={f.plBroker} onChange={set('plBroker')} error={err.plBroker} />
        </Group>
      )}
      {mode === 'edit' && <Group><RowButton danger onClick={remove}>Hapus trade</RowButton></Group>}
    </Sheet>
  );
}

/* Hitungan langsung di bawah formulir. */
function Calc({ s, t, closing, money }) {
  let big = null, small = 'Isi lot, entry, dan stop loss untuk melihat risikonya.', warn = [];
  if (t.lot > 0 && t.entry > 0) {
    if (closing) {
      small = 'Isi harga keluar untuk melihat hasilnya.';
      if (t.exit > 0 && (t.plBroker == null || Number.isFinite(t.plBroker))) {
        const pl = C.tradePL(s, t);
        big = <span className={warna(pl)}>{money(pl, true)}</span>; small = `${bertanda(C.pips(s, t, t.exit))} ${C.inst(s, t.sym).unit}`;
      }
    } else if (t.sl > 0) {
      const r = C.risk(s, t, C.balanceAt(s, Date.now() + 60e3)), left = C.dayStats(s, today()).left;
      if (r.amount === 0) small = 'Stop loss ada di sisi untung, jadi tidak ada risiko rugi. Cek lagi kalau ini posisi baru.';
      else { big = `Risiko ${money(r.amount)}`; small = [r.pct != null && `${C.fmtNum(r.pct, 1, 1)}% dari saldo`, r.rr && `risk-reward 1 : ${C.fmtNum(r.rr, 0, 1)}`].filter(Boolean).join(', '); }
      if (r.amount > left) warn.push(`Lebih besar dari sisa batas rugi hari ini, ${money(left)}.`);
    } else small = 'Isi stop loss untuk melihat risikonya.';
    if ([t.sl, t.tp, closing ? t.exit : null].some((p) => p > 0 && Math.abs(p / t.entry - 1) > 0.2)) warn.push('Ada harga yang jauh sekali dari entry. Cek lagi angkanya.');
  }
  return (
    <output className="block border-t border-sep px-5 pt-3 pb-[max(16px,env(safe-area-inset-bottom))] tabular-nums">
      {big && <span className="block text-[22px] leading-7 font-semibold tracking-[-0.02em]">{big}</span>}
      <span className="block text-[15px] leading-5 text-label2">{small}</span>
      {warn.map((w) => <span key={w} className="mt-1 block text-[15px] leading-5 font-medium text-loss">{w}</span>)}
    </output>
  );
}
