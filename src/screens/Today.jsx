import * as C from '../lib/core.js';
import { backup, day, update, useJournal } from '../lib/store.js';
import { tglPendek, warna } from '../lib/format.js';
import { Area, Button, Group, Ring, cx } from '../components/ui.jsx';
import TradeRow from '../components/TradeList.jsx';
import { ReviewFields } from '../components/DayNotes.jsx';

export default function Today({ k, openTrade, openReport }) {
  const { s, money, other } = useJournal();
  const st = C.dayStats(s, k), d = s.days[k] || {}, bal = C.balanceAt(s, Date.now() + 60e3);
  const open = s.trades.filter((t) => t.closeAt == null).sort((a, b) => a.openAt - b.openAt);
  const prev = Object.keys(s.days).filter((x) => x < k && s.days[x].focus).sort().pop();
  const last = s.settings.backupAt, first = Math.min(...s.trades.map((t) => t.openAt)), due = s.trades.length > 0 && Date.now() - (last || first) > 7 * 86400e3;
  const set = (p) => update((n) => { Object.assign(day(n, k), p); });
  const pct = st.limit > 0 ? st.left / st.limit : 0;
  return (
    <div className="grid items-start gap-8 lg:grid-cols-[5fr_6fr] lg:gap-10">
      <div className="grid gap-8">
        <section className="overflow-hidden rounded-[22px] bg-card">
          <div className="px-5 pt-5 pb-4">
            <p className="text-[15px] text-label2">Saldo</p>
            <p className="mt-0.5 text-[clamp(34px,10.5vw,44px)] leading-[1.15] font-bold tracking-[-0.03em] break-words tabular-nums">{money(bal)}</p>
            {s.settings.rate && <p className="text-[15px] text-label2 tabular-nums">Sekitar {other(bal)}</p>}
          </div>
          <div className="mx-5 flex items-center gap-5 border-t border-sep py-5">
            <Ring value={pct}><span className="block text-[22px] leading-6 font-bold tabular-nums">{Math.round(pct * 100)}%</span><span className="text-[12px] leading-4 text-label2">tersisa</span></Ring>
            <dl className="grid min-w-0 flex-1 gap-3 tabular-nums">
              <div><dt className="text-[14px] leading-[18px] text-label2">Sisa batas rugi</dt><dd className="text-[20px] leading-6 font-semibold">{money(st.left)}</dd><dd className="text-[14px] leading-[18px] text-label2">dari {money(st.limit)}</dd></div>
              <div><dt className="text-[14px] leading-[18px] text-label2">Hasil hari ini</dt><dd className={cx('text-[20px] leading-6 font-semibold', warna(st.net))}>{money(st.net, true)}</dd></div>
            </dl>
          </div>
        </section>
        {st.reached && (
          <section role="alert" className="rounded-[22px] bg-loss/12 p-5"><h2 className="font-semibold text-loss">Batas rugi hari ini sudah tercapai</h2><p className="mt-1">Berhenti trading dulu, lalu isi review.</p>
            <Button className="mt-4" onClick={() => document.getElementById('review').scrollIntoView({ behavior: 'smooth' })}>Isi review</Button></section>
        )}
        <Group title="Rencana" footer={prev && <>Fokus dari {tglPendek(prev)}: {s.days[prev].focus}</>}>
          <Area label="Rencana hari ini" hideLabel rows={3} placeholder="Setup yang ditunggu, level penting, jam trading" value={d.plan || ''} onChange={(e) => set({ plan: e.target.value })} />
        </Group>
      </div>
      <div className="grid gap-8">
        <Group title="Trade">
          {open.map((t) => <TradeRow key={t.id} t={t} today={k} onEdit={() => openTrade('edit', t)} onClose={() => openTrade('close', t)} />)}
          {[...st.trades].reverse().map((t) => <TradeRow key={t.id} t={t} onEdit={() => openTrade('edit', t)} />)}
          {!open.length && !st.n && <p className="px-5 py-6 text-label2">Belum ada trade hari ini. Catat begitu kamu buka posisi supaya risikonya langsung terhitung.</p>}
        </Group>
        <Group id="review" title="Review malam" action={<Button kind="plain" className="!px-0" onClick={() => openReport(k)}>Lihat laporan</Button>} footer="Tersimpan otomatis."><ReviewFields d={d} set={set} next="Fokus besok" /></Group>
        {due && <Group footer="Data hanya ada di perangkat ini."><button type="button" onClick={backup} className="flex min-h-12 w-full items-center justify-between gap-3 px-4 text-left active:bg-fill"><span>{last ? `Cadangan terakhir ${tglPendek(C.dayKey(last))}` : 'Belum pernah dicadangkan'}</span><span className="text-tint">Unduh cadangan</span></button></Group>}
      </div>
    </div>
  );
}
