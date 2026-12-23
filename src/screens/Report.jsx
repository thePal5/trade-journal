import { useId } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import * as C from '../lib/core.js';
import { useJournal } from '../lib/store.js';
import { IKUT, hari, tanggal, warna } from '../lib/format.js';
import { Button, Group, cx } from '../components/ui.jsx';
import TradeRow from '../components/TradeList.jsx';

export function Arrow({ dir, ...p }) {
  const I = dir < 0 ? ChevronLeft : ChevronRight;
  return <button type="button" {...p} className="grid size-11 shrink-0 place-items-center rounded-full bg-fill text-tint transition active:scale-95 disabled:opacity-35 print:hidden"><I size={22} aria-hidden /></button>;
}
function Curve({ st, money }) {
  const id = useId(), W = 640, H = 170, P = 8, v = st.curve, lo = Math.min(...v), hi = Math.max(...v), span = hi - lo || 1;
  const x = (i) => P + (i * (W - 2 * P)) / (v.length - 1), y = (n) => H - P - ((n - lo) / span) * (H - 2 * P);
  const line = v.map((n, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(n).toFixed(1)}`).join(''), c = st.net < 0 ? 'var(--loss)' : 'var(--gain)';
  return (
    <figure className="rounded-[22px] bg-card p-5 print:break-inside-avoid print:p-0">
      <figcaption className="flex justify-between gap-3"><span className="font-semibold">Saldo setelah tiap trade</span></figcaption>
      <div className="mt-4 grid grid-cols-[minmax(0,1fr)_auto] gap-3">
        <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="h-[170px] w-full" role="img" aria-label={`Saldo dari ${money(v[0])} menjadi ${money(v[v.length - 1])}`}>
          <defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={c} stopOpacity="0.28" /><stop offset="1" stopColor={c} stopOpacity="0" /></linearGradient></defs>
          <path d={`${line}L${x(v.length - 1)} ${H}L${x(0)} ${H}Z`} fill={`url(#${id})`} />
          <line x1="0" x2={W} y1={y(v[0])} y2={y(v[0])} stroke="var(--label2)" strokeDasharray="4 5" vectorEffect="non-scaling-stroke" />
          <path d={line} fill="none" stroke={c} strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
        </svg>
        <div className="flex flex-col justify-between text-right text-[13px] leading-4 text-label2 tabular-nums"><span>{money(hi)}</span><span>{money(lo)}</span></div>
      </div>
      <p className="mt-3 text-[13px] leading-[18px] text-label2">Garis putus-putus: saldo awal hari, {money(v[0])}.</p>
    </figure>
  );
}
export default function Report({ k, today, setDay, editNotes }) {
  const { s, money, other } = useJournal(), st = C.dayStats(s, k), d = s.days[k] || {}, isToday = k === today;
  const stats = st.n ? [['Win rate', C.fmtNum(st.winRate, 0) + '%'], ['Untung / rugi', `${st.wins} / ${st.losses}`], ['Drawdown', money(st.drawdown)], ['Trade ditutup', st.n], ['Saldo awal hari', money(st.startBalance)], ['Saldo akhir hari', money(st.endBalance)]] : [];
  const notes = [['Rencana', d.plan], ['Sesuai rencana', (IKUT.find((x) => x[0] === d.follow) || [])[1]], ['Emosi', (d.emotions || []).join(', ')], ['Pelajaran', d.lesson], ['Fokus berikutnya', d.focus]].filter((n) => n[1]);
  const pdf = () => { const o = document.title; document.title = `Laporan trading ${k}`; window.print(); document.title = o; };
  return (
    <article className="mx-auto grid max-w-[760px] gap-8 print:max-w-none print:gap-6">
      <div className="flex items-center justify-between gap-2">
        <Arrow dir={-1} aria-label="Hari sebelumnya" onClick={() => setDay(C.addDays(k, -1))} />
        <label className="relative cursor-pointer rounded-xl px-3 py-1 text-center has-focus-visible:outline-3 has-focus-visible:outline-tint print:p-0 print:text-left">
          <span className="block text-[20px] leading-6 font-semibold tracking-[-0.02em]">{hari(k)}</span><span className="block text-[15px] text-tint print:text-label2">{tanggal(k)}</span>
          <input type="date" aria-label="Pilih tanggal" value={k} max={today} onChange={(e) => e.target.value && setDay(e.target.value > today ? today : e.target.value)} className="absolute inset-0 size-full cursor-pointer opacity-0 [&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:inset-0 [&::-webkit-calendar-picker-indicator]:size-full" />
        </label>
        <Arrow dir={1} aria-label="Hari berikutnya" disabled={isToday} onClick={() => setDay(C.addDays(k, 1))} />
      </div>
      {st.n ? (<>
        <section className="text-center print:text-left">
          <p className={cx('text-[clamp(44px,14vw,64px)] leading-[1.1] font-bold tracking-[-0.035em] break-words tabular-nums', warna(st.net))}>{money(st.net, true)}</p>
          <p className="mt-2 text-label2 tabular-nums">{st.startBalance > 0 ? C.fmtNum(Math.abs((st.net / st.startBalance) * 100), 1, 2) + '% dari saldo awal hari' : 'Hasil bersih'}{s.settings.rate && `, sekitar ${other(st.net, true)}`}</p>
          {st.reached && <p className="mx-auto mt-4 w-fit rounded-full bg-loss/12 px-4 py-2 text-[15px] font-semibold text-loss">Batas rugi {money(st.limit)} tercapai</p>}
        </section>
        <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-[22px] bg-sep sm:grid-cols-3 print:grid-cols-3 print:rounded-none print:border-y print:border-sep">
          {stats.map(([l, v]) => <div key={l} className="bg-card px-4 py-4 sm:px-5"><dt className="text-[14px] leading-[18px] text-label2">{l}</dt><dd className="mt-1 text-[20px] leading-6 font-semibold tracking-[-0.02em] break-words tabular-nums">{v}</dd></div>)}
        </dl>
        {st.n > 1 && <Curve st={st} money={money} />}
        <Group title="Trade">{st.trades.map((t) => <TradeRow key={t.id} t={t} />)}</Group>
      </>) : <p className="rounded-[22px] bg-card px-5 py-10 text-center text-label2">Tidak ada trade yang ditutup pada hari ini.</p>}
      <Group title="Catatan">
        {notes.length ? <dl className="divide-y divide-sep">{notes.map(([l, v]) => <div key={l} className="grid gap-x-4 px-4 py-3 sm:grid-cols-[150px_1fr] print:grid-cols-[150px_1fr] print:break-inside-avoid"><dt className="text-[14px] leading-[22px] text-label2">{l}</dt><dd className="min-w-0 break-words whitespace-pre-wrap">{v}</dd></div>)}</dl>
          : <p className="px-5 py-6 text-label2">Rencana dan review belum diisi.</p>}
      </Group>
      <div className="grid gap-3 sm:flex sm:justify-center print:hidden">
        {(st.n > 0 || notes.length > 0) && <Button onClick={pdf}>Simpan PDF</Button>}
        <Button kind="gray" onClick={editNotes}>{isToday ? 'Isi review' : 'Ubah catatan'}</Button>
      </div>
    </article>
  );
}
