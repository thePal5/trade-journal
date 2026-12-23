import { useEffect, useRef, useState } from 'react';
import { onToast } from '../lib/store.js';
export default function Toast() {
  const [t, set] = useState(null), ref = useRef(null);
  useEffect(() => { onToast(set); }, []);
  useEffect(() => {
    if (!t) return;
    const el = ref.current; el.showPopover?.(); // di atas lembar yang sedang terbuka
    const id = setTimeout(() => set(null), t.undo ? 8000 : 4000);
    return () => { clearTimeout(id); try { el.hidePopover?.(); } catch { /* sudah tertutup */ } };
  }, [t]);
  return (
    <div ref={ref} popover="manual" role="status" className="fixed inset-auto bottom-[calc(76px+env(safe-area-inset-bottom))] left-1/2 m-0 w-max max-w-[calc(100vw-32px)] -translate-x-1/2 rounded-3xl bg-[#1c1c1ef2] px-5 py-3 text-[15px] leading-5 text-white shadow-[0_8px_30px_#00000040] dark:bg-[#3a3a3c] lg:bottom-8 print:hidden">
      {t && <span className="flex items-center gap-4">{t.text}{t.undo && <button type="button" className="-my-2 min-h-11 font-semibold text-[#6cb4ff]" onClick={() => { t.undo(); set(null); }}>Urungkan</button>}</span>}
    </div>
  );
}
