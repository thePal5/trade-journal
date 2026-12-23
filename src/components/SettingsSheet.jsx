import { useState } from 'react';
import * as C from '../lib/core.js';
import { backup, day, today, toast, update, useJournal } from '../lib/store.js';
import { isian, tglPendek, warna } from '../lib/format.js';
import { Button, Field, Group, RowButton, Segmented, Sheet, cx } from './ui.jsx';
import { BaseFields, readBase } from './SettingsForm.jsx';

export default function SettingsSheet({ onClose, onRestore }) {
  const { s, money } = useJournal(), lock = s.trades.length > 0;
  const [f, setF] = useState({ currency: s.settings.currency, start: isian(s.settings.start), limit: isian(s.settings.limit), rate: isian(s.settings.rate) });
  const [ins, setIns] = useState(() => s.instruments.map((i) => ({ sym: i.sym, contract: isian(i.contract), pip: isian(i.pip), unit: i.unit || 'pips', used: s.trades.some((t) => t.sym === i.sym) })));
  const [err, setErr] = useState({}), [amt, setAmt] = useState('');
  const set = (k) => (e) => setF((o) => ({ ...o, [k]: e?.target ? e.target.value : e }));
  const edit = (n, k) => (e) => setIns((l) => l.map((x, i) => (i === n ? { ...x, [k]: e.target.value } : x)));

  function submit() {
    const [v, e] = readBase(f, f.currency);
    const list = ins.map((i) => ({ sym: i.sym.trim(), contract: C.parseNum(i.contract), pip: C.parseNum(i.pip, true), unit: i.unit }));
    if (!list.length || list.some((i) => !i.sym || !(i.contract > 0) || !(i.pip > 0)) || new Set(list.map((i) => i.sym)).size < list.length) e.ins = 'Tiap instrumen perlu nama yang berbeda, kontrak per lot, dan ukuran pip.';
    setErr(e);
    if (Object.keys(e).length) { requestAnimationFrame(() => (document.querySelector('dialog[open] [aria-invalid=true]') || document.getElementById('galat-ins'))?.focus()); return; }
    update((n) => { Object.assign(n.settings, v, { currency: f.currency }); n.instruments = list; day(n, today()).limit = v.limit; });
    onClose(); toast('Pengaturan tersimpan');
  }
  function cash(sign) {
    const n = C.parseNum(amt);
    if (!(n > 0)) { setErr((o) => ({ ...o, amt: 'Isi jumlah dengan angka di atas 0.' })); return; }
    update((x) => { x.cash.push({ at: Date.now(), amount: sign * n }); }); setAmt(''); setErr((o) => ({ ...o, amt: undefined }));
  }
  return (
    <Sheet title="Pengaturan" submit="Simpan" onClose={onClose} onSubmit={submit}>
      <div>
        <Segmented label="Mata uang akun" options={[['USD', 'USD'], ['IDR', 'Rupiah']]} value={f.currency} onChange={set('currency')} disabled={lock} />
        {lock && <p className="px-4 pt-2 text-[13px] leading-[18px] text-label2">Mata uang terkunci karena sudah ada trade yang tercatat.</p>}
      </div>
      <Group footer="Batas rugi baru berlaku mulai hari ini. Laporan hari sebelumnya tidak berubah."><BaseFields f={f} set={set} err={err} cur={f.currency} /></Group>

      <div className="grid gap-3">
        <div className="px-1"><h3 className="text-[20px] leading-6 font-semibold tracking-[-0.02em]">Instrumen</h3><p className="mt-1 text-[14px] leading-[19px] text-label2">Cocokkan kontrak per lot dengan spesifikasi di broker. Harganya harus dalam USD.</p></div>
        {ins.map((i, n) => {
          const c = C.parseNum(i.contract);
          return (
            <Group key={n} footer={c > 0 ? `Harga bergerak 1,00 dengan 0,01 lot = ${C.fmtMoney(c / 100, 'USD')}` : undefined}>
              <Field label="Nama" inputMode="text" value={i.sym} readOnly={i.used} onChange={edit(n, 'sym')} />
              <Field label="Kontrak per lot" value={i.contract} onChange={edit(n, 'contract')} />
              <Field label="Ukuran pip" value={i.pip} onChange={edit(n, 'pip')} />
              {!i.used && <RowButton danger onClick={() => setIns((l) => l.filter((_, x) => x !== n))}>Hapus instrumen</RowButton>}
            </Group>
          );
        })}
        {err.ins && <p id="galat-ins" tabIndex={-1} role="alert" className="px-4 text-[14px] text-loss">{err.ins}</p>}
        <Group><RowButton onClick={() => setIns((l) => [...l, { sym: '', contract: '', pip: '', unit: 'pips' }])}>Tambah instrumen</RowButton></Group>
      </div>

      <Group title="Setor atau tarik dana">
        <Field label="Jumlah" placeholder={s.settings.currency === 'IDR' ? 'Rupiah' : 'USD'} value={amt} onChange={(e) => setAmt(e.target.value)} error={err.amt} />
        <div className="grid grid-cols-2 gap-2 p-3"><Button kind="gray" onClick={() => cash(1)}>Setor</Button><Button kind="gray" onClick={() => cash(-1)}>Tarik</Button></div>
        {s.cash.map((c, n) => (
          <div key={c.at + '-' + n} className="flex min-h-12 items-center gap-3 px-4 tabular-nums"><span className="flex-1">{tglPendek(C.dayKey(c.at))}</span><b className={cx('font-semibold', warna(c.amount))}>{money(c.amount, true)}</b>
            <button type="button" className="min-h-11 pl-2 text-loss" onClick={() => update((x) => { x.cash.splice(n, 1); })}>Hapus</button></div>
        ))}
      </Group>

      <div><h3 className="mb-2 px-1 text-[20px] leading-6 font-semibold tracking-[-0.02em]">Tampilan</h3>
        <Segmented label="Tampilan" options={[['auto', 'Otomatis'], ['light', 'Terang'], ['dark', 'Gelap']]} value={s.settings.theme || 'auto'} onChange={(v) => update((x) => { x.settings.theme = v; })} /></div>

      <Group title="Cadangan" footer="Data hanya ada di browser perangkat ini dan ikut hilang kalau data browser dihapus. File cadangan juga dipakai untuk pindah ke perangkat lain.">
        <RowButton onClick={backup}>Unduh cadangan</RowButton><RowButton onClick={onRestore}>Pulihkan dari cadangan</RowButton>
      </Group>
    </Sheet>
  );
}
