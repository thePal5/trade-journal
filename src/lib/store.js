import { useEffect, useMemo, useState, useSyncExternalStore } from 'react';
import * as C from './core.js';

const KEY = 'jurnal-trading-v1';
let state, memoryOnly = false, broken = null, snapshot;
const subs = new Set();

function load() {
  let raw = null;
  try {
    localStorage.setItem(KEY + '-tes', '1'); localStorage.removeItem(KEY + '-tes');
    raw = localStorage.getItem(KEY);
  } catch { memoryOnly = true; }
  if (!raw) return C.blank();
  try {
    const o = JSON.parse(raw);
    if (C.validateState(o)) throw new Error('rusak');
    return o;
  } catch { broken = raw; return C.blank(); }
}
function emit() { snapshot = { state, memoryOnly, broken }; subs.forEach((f) => f()); }
function persist() {
  if (memoryOnly || broken) return;
  try { localStorage.setItem(KEY, JSON.stringify(state)); }
  catch { toast('Perubahan belum tersimpan: penyimpanan browser penuh. Unduh cadangan di Pengaturan.'); }
}

/* Ubah salinan jurnal, simpan, lalu gambar ulang. Mengembalikan keadaan sebelumnya untuk "Urungkan". */
export function update(fn) {
  const before = state, next = structuredClone(state);
  fn(next); state = next; persist(); emit();
  return before;
}
export function replaceState(next) {
  if (broken) { try { localStorage.setItem(KEY + '-rusak', broken); } catch { return false; } broken = null; }
  state = next; persist(); emit();
  return true;
}
export const getState = () => state;
export function day(s, key) { return s.days[key] || (s.days[key] = { limit: s.settings.limit }); }

state = load(); emit();
/* Tab lain mengubah jurnal: pakai yang terbaru, jangan menimpanya. */
addEventListener('storage', (e) => { if (e.key === KEY && e.newValue) { state = load(); emit(); } });

export function useJournal() {
  const { state: s, memoryOnly: m, broken: b } = useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f); }, () => snapshot);
  const cur = s.settings.currency, rate = s.settings.rate;
  const fmt = useMemo(() => ({
    money: (n, signed) => C.fmtMoney(n, cur, signed),
    other: (n, signed) => (!rate ? '' : cur === 'IDR' ? C.fmtMoney(n / rate, 'USD', signed) : C.fmtMoney(n * rate, 'IDR', signed)),
    /* Angka pendek supaya muat di kalender. */
    short: (n) => {
      let a = Math.abs(n), u = '';
      if (a >= 1e6) { a /= 1e6; u = 'jt'; } else if (cur === 'IDR' && a >= 1e3) { a /= 1e3; u = 'rb'; }
      return (n > 0 ? '+' : n < 0 ? '\u2212' : '') + C.fmtNum(a, 0, a < 100 && u !== 'rb' ? 1 : 0) + u;
    },
  }), [cur, rate]);
  return { s, cur, rate, memoryOnly: m, broken: b, ...fmt };
}

/* Tanggal hari ini (WIB), ikut berganti saat lewat tengah malam. */
export const today = () => C.dayKey(Date.now());
export function useToday() {
  const [k, set] = useState(today);
  useEffect(() => {
    const t = () => set(today()), id = setInterval(t, 30000);
    document.addEventListener('visibilitychange', t);
    return () => { clearInterval(id); document.removeEventListener('visibilitychange', t); };
  }, []);
  return k;
}

/* Pesan singkat */
let toastFn = () => {};
export const onToast = (f) => { toastFn = f; };
export function toast(text, undo) { toastFn({ text, undo, id: Math.random() }); }

/* Cadangan */
export function download(name, text) {
  const url = URL.createObjectURL(new Blob([text], { type: 'application/json' })), a = document.createElement('a');
  a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}
export function backup() {
  update((s) => { s.settings.backupAt = Date.now(); });
  download(`jurnal-trading-${today()}.json`, JSON.stringify(state, null, 1));
  toast('Cadangan diunduh');
}
export async function readBackup(file) {
  let o, err;
  try { o = JSON.parse(await file.text()); err = C.validateState(o); } catch { err = 'File ini bukan cadangan Jurnal Trading.'; }
  if (err) { toast(err + ' Data di aplikasi tidak berubah.'); return null; }
  o.settings.ready = true;
  return o;
}
