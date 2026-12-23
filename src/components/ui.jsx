import { useEffect, useId, useRef } from 'react';

export const cx = (...a) => a.filter(Boolean).join(' ');

/* Daftar berkelompok ala iOS: judul di atas, kartu, keterangan di bawah. */
export function Group({ title, action, footer, children, className, id }) {
  return (
    <section id={id} className={className}>
      {(title || action) && (
        <div className="mb-2 flex min-h-11 items-end justify-between gap-3 px-1">
          {title && <h2 className="pb-1 text-[20px] leading-6 font-semibold tracking-[-0.02em]">{title}</h2>}
          {action}
        </div>
      )}
      <div className="divide-y divide-sep overflow-hidden rounded-[18px] bg-card in-[dialog]:rounded-xl in-[dialog]:bg-cell print:rounded-none print:border-y print:border-sep">{children}</div>
      {footer && <p className="px-4 pt-2 text-[13px] leading-[18px] text-label2">{footer}</p>}
    </section>
  );
}

export function Button({ kind = 'filled', className, ...p }) {
  return (
    <button type="button" {...p} className={cx(
      'inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full transition active:scale-[0.97] active:opacity-80 disabled:opacity-35',
      kind !== 'plain' && 'px-5 font-semibold', kind === 'filled' && 'bg-action text-white', kind === 'gray' && 'bg-fill text-tint', kind === 'plain' && 'px-2 text-tint', className)} />
  );
}

export function Segmented({ label, options, value, onChange, disabled, className }) {
  const name = useId(), i = options.findIndex((o) => o[0] === value);
  return (
    <div role="radiogroup" aria-label={label} className={cx('relative grid rounded-[10px] bg-fill p-0.5', disabled && 'opacity-45', className)} style={{ gridTemplateColumns: `repeat(${options.length},1fr)` }}>
      {i >= 0 && <span aria-hidden className="absolute inset-y-0.5 left-0.5 rounded-lg bg-thumb shadow-[0_3px_8px_#0000001f,0_0_1px_#0000004d] transition-transform duration-300 ease-ios" style={{ width: `calc((100% - 4px)/${options.length})`, transform: `translateX(${i * 100}%)` }} />}
      {options.map(([v, t]) => (
        <label key={v} className={cx('relative flex min-h-10 cursor-pointer items-center justify-center rounded-lg px-2 text-center text-[15px] leading-5 has-focus-visible:outline-3 has-focus-visible:outline-tint', v === value && 'font-semibold')}>
          <input type="radio" name={name} value={v} checked={v === value} disabled={disabled} onChange={() => onChange(v)} className="absolute inset-0 cursor-pointer opacity-0" />{t}
        </label>
      ))}
    </div>
  );
}

/* Baris isian: label kiri, nilai kanan. */
export function Field({ label, error, hint, className, ...p }) {
  const id = useId();
  return (
    <div className={cx('transition-colors focus-within:bg-tint/8', className)}>
      <label className="flex min-h-12 items-center gap-3 px-4">
        <span className={cx('shrink-0', error && 'text-loss')}>{label}</span>
        <input autoComplete="off" inputMode={p.type ? undefined : 'decimal'} aria-invalid={!!error} aria-describedby={error || hint ? id : undefined} {...p}
          className="min-w-0 flex-1 bg-transparent py-3 text-right tabular-nums outline-none read-only:text-label2" />
      </label>
      {(error || hint) && <p id={id} className={cx('-mt-1 px-4 pb-3 text-[13px] leading-[18px]', error ? 'text-loss' : 'text-label2')}>{error || hint}</p>}
    </div>
  );
}
export function Area({ label, hideLabel, rows = 2, ...p }) {
  return (
    <label className="block px-4 py-3 transition-colors focus-within:bg-tint/8">
      <span className={hideLabel ? 'sr-only' : 'mb-1 block text-[13px] text-label2'}>{label}</span>
      <textarea rows={rows} {...p} className="block field-sizing-content min-h-11 w-full resize-none bg-transparent outline-none" />
    </label>
  );
}
export function Chips({ label, options, value, onChange }) {
  return (
    <fieldset className="px-4 py-3">
      <legend className="float-left mb-2 w-full">{label}</legend>
      <div className="clear-both flex flex-wrap gap-2">
        {options.map((o) => {
          const on = value.includes(o);
          return (
            <label key={o} className={cx('relative flex min-h-10 cursor-pointer items-center rounded-full px-4 text-[15px] transition has-focus-visible:outline-3 has-focus-visible:outline-tint active:scale-95', on ? 'bg-action font-medium text-white' : 'bg-fill')}>
              <input type="checkbox" checked={on} onChange={() => onChange(on ? value.filter((x) => x !== o) : [...value, o])} className="absolute inset-0 cursor-pointer opacity-0" />{o}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
export function Toggle({ label, checked, onChange }) {
  return (
    <label className="relative flex min-h-12 cursor-pointer items-center justify-between px-4 has-focus-visible:bg-tint/8">
      {label}
      <input type="checkbox" role="switch" checked={checked} onChange={(e) => onChange(e.target.checked)} className="absolute inset-0 cursor-pointer opacity-0" />
      <span aria-hidden className={cx('h-[31px] w-[51px] rounded-full p-0.5 transition-colors', checked ? 'bg-[#34c759]' : 'bg-fill')}>
        <span className={cx('block size-[27px] rounded-full bg-white shadow-[0_3px_8px_#00000026] transition-transform duration-300 ease-ios', checked && 'translate-x-5')} />
      </span>
    </label>
  );
}
export function RowButton({ danger, className, ...p }) {
  return <button type="button" {...p} className={cx('flex min-h-12 w-full items-center px-4 text-left active:bg-fill disabled:opacity-40', danger ? 'text-loss' : 'text-tint', className)} />;
}

/* Lembar dari bawah di HP, jendela di tengah pada layar lebar. */
export function Sheet({ title, onClose, onSubmit, submit, cancel = 'Batal', footer, children }) {
  const ref = useRef(null);
  useEffect(() => { const d = ref.current; if (!d.open) d.showModal(); return () => d.close(); }, []);
  return (
    <dialog ref={ref} aria-label={title} onCancel={(e) => { if (e.target !== ref.current) return; e.preventDefault(); onClose(); }}
      className="sheet m-0 mt-auto w-full max-w-none overflow-hidden rounded-t-[22px] bg-sheet p-0 text-label sm:m-auto sm:w-[520px] sm:rounded-[22px]">
      <form noValidate onSubmit={(e) => { e.preventDefault(); onSubmit(); }} className="flex max-h-[92dvh] flex-col sm:max-h-[86dvh]">
        <header className="grid grid-cols-[1fr_auto_1fr] items-center px-3 py-2">
          <Button kind="plain" onClick={onClose} className="justify-self-start">{cancel}</Button>
          <h2 className="font-semibold">{title}</h2>
          {submit && <Button kind="plain" type="submit" className="justify-self-end !font-semibold">{submit}</Button>}
        </header>
        <div className="grid flex-1 content-start gap-6 overflow-y-auto px-4 pt-2 pb-8">{children}</div>
        {footer}
      </form>
    </dialog>
  );
}
export function Alert({ title, text, yes, onYes, onClose }) {
  const ref = useRef(null);
  useEffect(() => { const d = ref.current; if (!d.open) d.showModal(); return () => d.close(); }, []);
  return (
    <dialog ref={ref} role="alertdialog" aria-label={title} onCancel={(e) => { e.preventDefault(); onClose(); }} className="sheet m-auto w-[300px] rounded-[20px] bg-sheet p-0 text-center text-label">
      <div className="px-5 pt-5 pb-4"><h2 className="font-semibold">{title}</h2><p className="mt-1.5 text-[14px] leading-[19px]">{text}</p></div>
      <div className="grid grid-cols-2 divide-x divide-sep border-t border-sep text-tint">
        <button type="button" onClick={onClose} className="min-h-12 active:bg-fill">Batal</button>
        <button type="button" onClick={onYes} className="min-h-12 font-semibold active:bg-fill">{yes}</button>
      </div>
    </dialog>
  );
}

/* Cincin sisa batas rugi: penuh berarti belum terpakai. */
export function Ring({ value, size = 116, width: w = 13, track = 0.2, children }) {
  const r = (size - w) / 2, len = 2 * Math.PI * r, v = Math.max(0, Math.min(1, value));
  const color = v > 0.5 ? '#34c759' : v > 0.2 ? '#ff9500' : '#ff3b30';
  return (
    <div className="relative grid shrink-0 place-items-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="absolute -rotate-90" aria-hidden>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeOpacity={track} strokeWidth={w} />
        {v > 0 && <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={w} strokeLinecap={v < 1 ? 'round' : 'butt'} strokeDasharray={len} strokeDashoffset={len * (1 - v)} className="transition-[stroke-dashoffset,stroke] duration-700 ease-ios" />}
      </svg>
      <div className="relative text-center">{children}</div>
    </div>
  );
}
