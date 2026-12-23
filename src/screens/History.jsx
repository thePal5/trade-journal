import * as C from '../lib/core.js';
import { useJournal } from '../lib/store.js';
import { BULAN, tanggal, tglPendek, warna } from '../lib/format.js';
import { Group, cx } from '../components/ui.jsx';
import { Arrow } from './Report.jsx';

function Recap({ rows, money }) {
  return rows.map(([name, r]) => (
    <div key={name} className="flex items-center justify-between gap-3 px-4 py-3 tabular-nums">
      <div><p className="font-medium">{name}</p><p className="text-[14px] leading-[19px] text-label2">{r.n} trade, win rate {C.fmtNum(r.winRate, 0)}%</p></div>
      <p className={cx('font-semibold whitespace-nowrap', warna(r.net))}>{money(r.net, true)}</p>
    </div>
  ));
}
export default function History({ m, setMonth, today, openReport }) {
  const { s, money, short } = useJournal(), by = {}, list = [], syms = {}, cells = [];
  s.trades.forEach((t) => { if (t.closeAt == null) return; const k = C.dayKey(t.closeAt); (by[k] ||= []).push(t); if (k.slice(0, 7) === m) { list.push(t); (syms[t.sym] ||= []).push(t); } });
  for (let c = C.weekStart(m + '-01'); c.slice(0, 7) <= m; ) for (let i = 0; i < 7; i++, c = C.addDays(c, 1)) cells.push(c);
  const step = (n) => { const d = new Date(m + '-01T00:00:00Z'); d.setUTCMonth(d.getUTCMonth() + n); setMonth(d.toISOString().slice(0, 7)); };
  const total = C.summarize(s, list);
  return (
    <div className="grid items-start gap-8 lg:grid-cols-[6fr_5fr] lg:gap-10">
      <section className="rounded-[22px] bg-card px-3 pt-4 pb-4 sm:px-5">
        <div className="mb-3 flex items-center justify-between px-1"><h2 className="text-[20px] leading-6 font-semibold tracking-[-0.02em]">{BULAN[+m.slice(5) - 1]} {m.slice(0, 4)}</h2>
          <div className="flex gap-2"><Arrow dir={-1} aria-label="Bulan sebelumnya" onClick={() => step(-1)} /><Arrow dir={1} aria-label="Bulan berikutnya" disabled={m >= today.slice(0, 7)} onClick={() => step(1)} /></div></div>
        <div className="grid grid-cols-7">
          {['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'].map((h) => <span key={h} className="pb-1 text-center text-[13px] text-label2">{h}</span>)}
          {cells.map((c) => {
            if (c.slice(0, 7) !== m) return <span key={c} />;
            const r = by[c] && C.summarize(s, by[c]), d = s.days[c], noted = d && (d.plan || d.lesson || d.focus || d.follow);
            return (
              <button key={c} type="button" disabled={c > today} onClick={() => openReport(c)} aria-label={tanggal(c) + (r ? ', ' + money(r.net, true) : '')} className="flex h-[62px] flex-col items-center border-t border-sep pt-1.5 active:bg-fill disabled:opacity-35 lg:h-[72px]">
                <span className={cx('grid size-8 place-items-center rounded-full tabular-nums', c === today && 'bg-[#e0261b] font-semibold text-white')}>{+c.slice(8)}</span>
                {r ? <b className={cx('text-[12.5px] leading-4 font-semibold tracking-[-0.03em] tabular-nums', warna(r.net))}>{short(r.net)}</b> : noted ? <i className="mt-1 size-1.5 rounded-full bg-label2" /> : null}
              </button>
            );
          })}
        </div>
      </section>
      {list.length ? (
        <div className="grid gap-8">
          <section className="rounded-[22px] bg-card p-5"><p className="text-[15px] text-label2">Hasil bulan ini</p><p className={cx('text-[40px] leading-[1.15] font-bold tracking-[-0.03em] break-words tabular-nums', warna(total.net))}>{money(total.net, true)}</p><p className="text-[15px] text-label2">{total.n} trade, win rate {C.fmtNum(total.winRate, 0)}%</p></section>
          <Group title="Rekap mingguan"><Recap money={money} rows={C.weekRows(s, m).map((w) => [`${tglPendek(w.from)} \u2013 ${tglPendek(w.to)}`, w])} /></Group>
          <Group title="Per instrumen"><Recap money={money} rows={Object.keys(syms).sort().map((n) => [n, C.summarize(s, syms[n])])} /></Group>
        </div>
      ) : <p className="rounded-[22px] bg-card px-5 py-10 text-center text-label2">Belum ada trade yang ditutup di bulan ini. Hasil per hari dan rekap mingguan akan muncul di sini.</p>}
    </div>
  );
}
