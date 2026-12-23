import * as C from '../lib/core.js';
import { Field } from './ui.jsx';
/* Tiga angka dasar, dipakai di layar awal dan Pengaturan. */
export function BaseFields({ f, set, err, cur, first }) {
  return (<>
    <Field label={first ? 'Saldo sekarang' : 'Saldo awal jurnal'} placeholder={cur === 'IDR' ? 'Rupiah' : 'USD'} value={f.start} onChange={set('start')} error={err.start} />
    <Field label="Batas rugi per hari" placeholder={cur === 'IDR' ? 'Rupiah' : 'USD'} value={f.limit} onChange={set('limit')} error={err.limit} />
    <Field label="Kurs 1 USD" placeholder={cur === 'IDR' ? 'Rupiah' : 'Rupiah, opsional'} value={f.rate} onChange={set('rate')} error={err.rate} />
  </>);
}
export function readBase(f, cur) {
  const v = { start: C.parseNum(f.start), limit: C.parseNum(f.limit), rate: f.rate.trim() ? C.parseNum(f.rate) : null }, e = {};
  if (!(v.start >= 0)) e.start = 'Isi saldo dengan angka, misalnya 1000.';
  if (!(v.limit > 0)) e.limit = 'Isi batas rugi dengan angka di atas 0.';
  if (v.rate != null && !(v.rate > 0)) e.rate = 'Isi kurs dengan angka, misalnya 16500.';
  if (v.rate == null && cur === 'IDR') e.rate = 'Akun rupiah butuh kurs untuk menghitung P/L.';
  return [v, e];
}
