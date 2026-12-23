import { useState } from 'react';
import { day, toast, update, useJournal } from '../lib/store.js';
import { EMOSI, IKUT, tglPendek } from '../lib/format.js';
import { Area, Chips, Group, Segmented, Sheet } from './ui.jsx';

export function ReviewFields({ d, set, next }) {
  return (<>
    <div className="px-4 py-3"><p className="mb-2">Trading sesuai rencana?</p><Segmented label="Trading sesuai rencana?" options={IKUT} value={d.follow} onChange={(v) => set({ follow: v })} /></div>
    <Chips label="Emosi yang terasa" options={EMOSI} value={d.emotions || []} onChange={(v) => set({ emotions: v })} />
    <Area label="Pelajaran" value={d.lesson || ''} onChange={(e) => set({ lesson: e.target.value })} />
    <Area label={next} value={d.focus || ''} onChange={(e) => set({ focus: e.target.value })} />
  </>);
}
/* Mengubah catatan hari yang sudah lewat. */
export default function NotesSheet({ k, onClose }) {
  const { s } = useJournal(), [d, setD] = useState(() => ({ ...(s.days[k] || {}) })), set = (p) => setD((o) => ({ ...o, ...p }));
  return (
    <Sheet title={`Catatan ${tglPendek(k)}`} submit="Simpan" onClose={onClose} onSubmit={() => { update((n) => { Object.assign(day(n, k), d); }); onClose(); toast('Catatan tersimpan'); }}>
      <Group><Area label="Rencana" rows={3} value={d.plan || ''} onChange={(e) => set({ plan: e.target.value })} /></Group>
      <Group><ReviewFields d={d} set={set} next="Fokus berikutnya" /></Group>
    </Sheet>
  );
}
