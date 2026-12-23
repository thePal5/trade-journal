import { useEffect, useRef, useState } from 'react';
import { CalendarDays, FileText, NotebookPen, Plus, Settings } from 'lucide-react';
import { download, getState, readBackup, replaceState, toast, useJournal, useToday } from './lib/store.js';
import { dayStats, limitShare } from './lib/core.js';
import { hari, tanggal } from './lib/format.js';
import { Alert, Button, cx } from './components/ui.jsx';
import TabBar from './components/TabBar.jsx';
import Toast from './components/Toast.jsx';
import TradeSheet from './components/TradeSheet.jsx';
import SettingsSheet from './components/SettingsSheet.jsx';
import NotesSheet from './components/DayNotes.jsx';
import Setup from './screens/Setup.jsx';
import Today from './screens/Today.jsx';
import Report from './screens/Report.jsx';
import History from './screens/History.jsx';

const TABS = [['hari', 'Hari ini', NotebookPen], ['laporan', 'Laporan', FileText], ['riwayat', 'Riwayat', CalendarDays]];

export default function App() {
  const { s, memoryOnly, broken } = useJournal(), k = useToday(), file = useRef(null);
  const [tab, setTab] = useState('hari'), [day, setDay] = useState(null), [month, setMonth] = useState(null);
  const [sheet, setSheet] = useState(null), [pending, setPending] = useState(null);
  const theme = s.settings.theme || 'auto', close = () => setSheet(null);
  useEffect(() => { document.documentElement.dataset.theme = theme; }, [theme]);
  const go = (t) => { setTab(t); scrollTo(0, 0); }, openReport = (d) => { setDay(d); go('laporan'); };
  const openTrade = (mode, trade) => setSheet({ type: 'trade', mode, trade });

  const restore = (o) => {
    const old = getState();
    if (!replaceState(o)) { toast('Data lama belum bisa diamankan. Unduh data mentahnya dulu.'); return; }
    setPending(null); close(); toast(`${o.trades.length} trade dipulihkan`, old.settings.ready ? () => replaceState(old) : null);
  };
  const pick = async (e) => { const f = e.target.files[0]; e.target.value = ''; const o = f && await readBackup(f); if (o) { if (getState().trades.length) setPending(o); else restore(o); } };
  const askFile = () => file.current.click();

  const warn = broken ? <>Data jurnal di browser ini tidak terbaca, jadi belum disentuh. <button type="button" className="min-h-11 font-semibold underline" onClick={() => download('jurnal-data-mentah.txt', broken)}>Unduh data mentah</button></>
    : memoryOnly ? 'Di tampilan ini data tidak bisa disimpan. Unduh file aplikasinya, lalu buka lewat browser.' : null;
  const extra = (<>
    <Toast />
    <input ref={file} type="file" accept=".json,application/json" onChange={pick} hidden />
    {pending && <Alert title="Ganti isi jurnal?" text={`${s.trades.length} trade di perangkat ini akan diganti dengan ${pending.trades.length} trade dari file cadangan.`} yes="Ganti" onYes={() => restore(pending)} onClose={() => setPending(null)} />}
  </>);
  const banner = warn && <p role="alert" className="bg-warn/20 px-5 py-3 text-[15px] leading-5 print:hidden">{warn}</p>;
  if (!s.settings.ready) return <>{banner}<Setup onRestore={askFile} />{extra}</>;

  const title = TABS.find((t) => t[0] === tab)[1], dk = day && day <= k ? day : k;
  const openTab = (id) => { if (id === 'laporan') setDay(null); go(id); };
  const nav = TABS.map(([id, t, Icon]) => (
    <button key={id} type="button" aria-current={tab === id ? 'page' : undefined} onClick={() => openTab(id)}
      className={cx('flex min-h-11 items-center gap-3 rounded-[10px] px-3 text-left', tab === id ? 'bg-fill font-semibold' : 'hover:bg-fill')}>
      <Icon size={20} strokeWidth={tab === id ? 2.3 : 1.8} className="text-tint" aria-hidden />{t}
    </button>
  ));
  return (
    <div className="lg:grid lg:min-h-dvh lg:grid-cols-[248px_1fr] print:block">
      <aside className="sticky top-0 hidden h-dvh flex-col gap-1 border-r border-sep bg-card/60 px-3 py-6 lg:flex print:hidden">
        <p className="px-3 pb-5 text-[20px] font-bold tracking-[-0.02em]">Jurnal Trading</p>
        <Button onClick={() => openTrade('new')} className="mb-5"><Plus size={20} aria-hidden />Catat trade</Button>
        <nav aria-label="Menu utama" className="grid gap-1">{nav}</nav>
        <button type="button" onClick={() => setSheet({ type: 'settings' })} className="mt-auto flex min-h-11 items-center gap-3 rounded-[10px] px-3 text-left hover:bg-fill"><Settings size={20} strokeWidth={1.8} className="text-tint" aria-hidden />Pengaturan</button>
      </aside>
      <div className="min-w-0">
        {banner}
        <main className="mx-auto max-w-[1120px] px-4 pt-[max(20px,env(safe-area-inset-top))] pb-[calc(104px+env(safe-area-inset-bottom))] sm:px-6 lg:px-10 lg:pt-10 lg:pb-16 print:p-0">
          <header className="mb-6 flex items-end justify-between px-1 print:hidden">
            <div>{tab === 'hari' && <p className="text-[15px] whitespace-nowrap text-label2">{hari(k)}, {tanggal(k).slice(0, -5)}</p>}<h1 className="text-[34px] leading-[41px] font-bold tracking-[-0.025em]">{title}</h1></div>
            <div className="flex shrink-0 gap-2 lg:hidden">
              <button type="button" aria-label="Pengaturan" onClick={() => setSheet({ type: 'settings' })} className="grid size-11 place-items-center rounded-full bg-fill text-tint active:scale-95"><Settings size={22} strokeWidth={1.9} aria-hidden /></button>
            </div>
          </header>
          {tab === 'hari' && <Today k={k} openTrade={openTrade} openReport={openReport} />}
          {tab === 'laporan' && <Report k={dk} today={k} setDay={setDay} editNotes={() => { if (dk === k) { go('hari'); requestAnimationFrame(() => document.getElementById('review')?.scrollIntoView()); } else setSheet({ type: 'notes', k: dk }); }} />}
          {tab === 'riwayat' && <History m={month || k.slice(0, 7)} setMonth={setMonth} today={k} openReport={openReport} />}
        </main>
      </div>
      <TabBar tabs={TABS} tab={tab} onTab={openTab} share={limitShare(dayStats(s, k))} onAdd={() => openTrade('new')} />
      {sheet?.type === 'trade' && <TradeSheet mode={sheet.mode} trade={sheet.trade} onClose={close} onLimit={() => go('hari')} />}
      {sheet?.type === 'settings' && <SettingsSheet onClose={close} onRestore={askFile} />}
      {sheet?.type === 'notes' && <NotesSheet k={sheet.k} onClose={close} />}
      {extra}
    </div>
  );
}
