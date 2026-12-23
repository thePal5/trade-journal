import { useState } from 'react';
import { replaceState, toast, useJournal } from '../lib/store.js';
import { Button, Group, Segmented } from '../components/ui.jsx';
import { BaseFields, readBase } from '../components/SettingsForm.jsx';
export default function Setup({ onRestore }) {
  const { s } = useJournal(), [f, setF] = useState({ currency: 'USD', start: '', limit: '', rate: '' }), [err, setErr] = useState({});
  const set = (k) => (e) => setF((o) => ({ ...o, [k]: e?.target ? e.target.value : e }));
  function submit(e) {
    e.preventDefault(); const [v, bad] = readBase(f, f.currency); setErr(bad);
    if (Object.keys(bad).length) { requestAnimationFrame(() => document.querySelector('[aria-invalid=true]')?.focus()); return; }
    if (!replaceState({ ...s, settings: { ...s.settings, ...v, currency: f.currency, ready: true } })) toast('Data lama belum bisa diamankan. Unduh data mentahnya dulu.');
    navigator.storage?.persist?.().catch(() => {}); scrollTo(0, 0);
  }
  return (
    <form noValidate onSubmit={submit} className="mx-auto grid max-w-[440px] gap-7 px-4 py-[max(56px,9vh)]">
      <div className="text-center"><h1 className="text-[34px] leading-[41px] font-bold tracking-[-0.025em]">Siapkan jurnalmu</h1>
        <p className="mx-auto mt-3 max-w-[36ch] text-balance text-label2">Angka ini dipakai untuk menghitung saldo, risiko, dan batas rugi. Semuanya bisa diubah nanti.</p></div>
      <Segmented label="Mata uang akun" options={[['USD', 'USD'], ['IDR', 'Rupiah']]} value={f.currency} onChange={set('currency')} />
      <Group footer="Begitu rugi bersih menyentuh batas harian, muncul peringatan untuk berhenti."><BaseFields first f={f} set={set} err={err} cur={f.currency} /></Group>
      <div className="grid gap-2"><Button type="submit" className="min-h-[50px] w-full">Mulai mencatat</Button><Button kind="plain" onClick={onRestore}>Pulihkan dari cadangan</Button></div>
    </form>
  );
}
