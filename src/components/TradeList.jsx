import { ArrowDownRight, ArrowUpRight } from 'lucide-react';
import * as C from '../lib/core.js';
import { useJournal } from '../lib/store.js';
import { bertanda, harga, jam, tglPendek } from '../lib/format.js';
import { Button, cx } from './ui.jsx';

export default function TradeRow({ t, onEdit, onClose, today }) {
  const { s, money } = useJournal();
  const open = t.closeAt == null, i = C.inst(s, t.sym), pl = open ? 0 : C.tradePL(s, t);
  const Arrow = t.side === 'sell' ? ArrowDownRight : ArrowUpRight, Body = onEdit ? 'button' : 'div';
  const when = open ? `Dibuka ${C.dayKey(t.openAt) !== today ? tglPendek(C.dayKey(t.openAt)) + ', ' : ''}${jam(t.openAt)}` : jam(t.closeAt);
  return (
    <div className="flex items-center gap-3 pr-4 print:break-inside-avoid">
      <Body {...(onEdit && { type: 'button', onClick: onEdit, 'aria-label': `Ubah trade ${t.sym}` })} className={cx('flex min-w-0 flex-1 items-center gap-3 py-3 pl-4 text-left', onEdit && 'active:opacity-50')}>
        <span className="grid size-10 shrink-0 place-items-center self-start rounded-full bg-fill"><Arrow size={20} aria-hidden /></span>
        <span className="min-w-0 flex-1">
          <span className="block font-semibold">{t.sym} <span className="font-normal whitespace-nowrap text-label2">{t.side === 'sell' ? 'Sell' : 'Buy'} {C.fmtNum(t.lot, 2, 3)}</span></span>
          <span className="block text-[14px] leading-[19px] text-label2 tabular-nums">
            {open ? `Entry ${harga(t.entry)}, ${t.sl != null ? 'SL ' + harga(t.sl) : 'tanpa SL'}${t.tp != null ? ', TP ' + harga(t.tp) : ''}` : `${harga(t.entry)} ke ${harga(t.exit)}`}
          </span>
          <span className="block text-[14px] leading-[19px] break-words text-label2">{when}{t.reason && `, ${t.reason}`}</span>
        </span>
      </Body>
      {open ? <Button kind="gray" onClick={onClose} className="!px-4 text-[15px]">Tutup</Button> : (
        <div className="text-right tabular-nums">
          <div className={cx('inline-block rounded-lg px-2 py-1 text-[15px] leading-5 font-semibold whitespace-nowrap', pl > 0 ? 'bg-gain text-ongain' : pl < 0 ? 'bg-loss text-ongain' : 'bg-fill')}>{money(pl, true)}</div>
          <div className="mt-0.5 text-[13px] text-label2">{bertanda(C.pips(s, t, t.exit))} {i.unit}</div>
        </div>
      )}
    </div>
  );
}
