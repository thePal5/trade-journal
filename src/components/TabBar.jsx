import { Plus } from 'lucide-react';
import { Ring, cx } from './ui.jsx';

/* Menu bawah di HP. Ikon "Hari ini" adalah cincin sisa batas rugi, jadi terlihat dari semua tab. */
export default function TabBar({ tabs, tab, onTab, share, onAdd }) {
  const i = tabs.findIndex((t) => t[0] === tab), float = 'pointer-events-auto shadow-[0_6px_24px_#00000024,0_0_0_1px_var(--sep)]';
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-10 mx-auto flex max-w-[480px] items-center gap-2.5 px-3 pb-[max(12px,calc(env(safe-area-inset-bottom)-12px))] lg:hidden print:hidden">
      <nav aria-label="Menu utama" className={cx('relative grid min-w-0 flex-1 grid-cols-3 rounded-full bg-card/85 p-1 backdrop-blur-xl backdrop-saturate-150', float)}>
        <span aria-hidden className="absolute inset-y-1 left-1 w-[calc((100%-8px)/3)] rounded-full bg-fill transition-transform duration-300 ease-ios" style={{ transform: `translateX(${i * 100}%)` }} />
        {tabs.map(([id, t, Icon]) => (
          <button key={id} type="button" aria-current={tab === id ? 'page' : undefined} onClick={() => onTab(id)}
            className={cx('relative flex h-[52px] flex-col items-center justify-center gap-1 rounded-full text-[11px] leading-3 transition-colors', tab === id ? 'font-semibold text-label' : 'font-medium text-label2')}>
            {id === 'hari' ? <Ring value={share} size={24} width={4} track={0.3}>{share === 0 && <span className="block size-2 rounded-full bg-[#ff3b30]" />}</Ring>
              : <Icon size={24} strokeWidth={tab === id ? 2.1 : 1.8} aria-hidden />}
            <span>{t}{id === 'hari' && <span className="sr-only">, sisa batas rugi {Math.round(share * 100)}%</span>}</span>
          </button>
        ))}
      </nav>
      <button type="button" aria-label="Catat trade" onClick={onAdd} className={cx('grid size-[60px] shrink-0 place-items-center rounded-full bg-action text-white transition active:scale-95', float)}><Plus size={28} strokeWidth={2.2} aria-hidden /></button>
    </div>
  );
}
