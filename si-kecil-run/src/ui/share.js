import { AREA_IDS, DIFFICULTY, ABILITY_IDS } from '../sim/config.js';
import { weekly } from '../state/musim.js';
import { cleanName } from '../state/save.js';

const VERSI = '3'; // naikkan bila pembuat rintangan berubah, supaya link lama tidak menghasilkan lintasan berbeda
const LEVELS = Object.keys(DIFFICULTY);

/** Tantangan = benih lintasan + area + kesulitan + kemampuan (dipinjamkan ke penantang supaya adil) + jarak yang harus dilewati. Tanpa server: semuanya ada di link. */
export const encodeDuel = ({ seed, area, difficulty, ability, dist, name, weekly: n = null }) => (n !== null ? ['m', n.toString(36), dist.toString(36), cleanName(name)] // tantangan mingguan: cukup nomor pekannya
  : [VERSI, seed.toString(36), AREA_IDS.indexOf(area), LEVELS.indexOf(difficulty), Math.max(0, ABILITY_IDS.indexOf(ability)), dist.toString(36), cleanName(name)]).join('.');

export function decodeDuel(text) {
  if (typeof text !== 'string') return null;
  if (text.startsWith('m.')) {
    const [, w, m, ...who] = text.split('.'); const n = parseInt(w, 36); const far = parseInt(m, 36);
    return n >= 0 && n < 5000 && far > 0 && far < 1e6 ? { ...weekly(n), dist: far, name: cleanName(who.join('.')) || 'Temanmu' } : null;
  }
  const [v, seed, area, level, skill, dist, ...name] = text.split('.');
  const s = parseInt(seed, 36); const d = parseInt(dist, 36);
  if (v !== VERSI || !(s >= 0 && s < 2 ** 31) || !(d > 0 && d < 1e6) || !AREA_IDS[area] || !LEVELS[level] || !ABILITY_IDS[skill]) return null;
  return { seed: s, area: AREA_IDS[area], difficulty: LEVELS[level], ability: ABILITY_IDS[skill], dist: d, name: cleanName(name.join('.')) || 'Temanmu' };
}

export const readDuel = () => decodeDuel(new URLSearchParams(location.search).get('tantang'));
export const clearDuelUrl = () => { const u = new URL(location.href); u.searchParams.delete('tantang'); try { history.replaceState(null, '', u); } catch { /* bingkai terbatas */ } };

/** Link hanya berguna bila game dibuka di alamatnya sendiri, bukan di dalam bingkai halaman lain. */
export const canLink = () => { try { return window.top === window.self && /^https?:$/.test(location.protocol); } catch { return false; } };
export const duelLink = (result, name) => `${location.origin}${location.pathname}?${new URLSearchParams({ tantang: encodeDuel({ ...result, dist: result.bangkit ?? result.dist, name }) })}`;

const num = (n) => n.toLocaleString('id-ID');
const SEBAB = { caught: 'Ketangkap kuntilanak!', fall: 'Kejeblos lubang!', crash: 'Nabrak lagi, nabrak lagi!' };

/** Kartu 1080x1350 dari foto adegan; warna dan huruf mengikuti game. */
export async function drawCard(photo, r, areaName, title, rule) {
  const w = photo.width; const h = photo.height; const c = photo.getContext('2d');
  await document.fonts.load('80px "Lilita One"');
  const font = (px) => `${px}px "Lilita One", "Arial Black", sans-serif`;
  const text = (t, x, y, px, fill, line) => { c.font = font(px); c.lineJoin = 'round'; if (line) { c.lineWidth = line; c.strokeStyle = '#23252e'; c.strokeText(t, x, y, w - 90); } c.fillStyle = fill; c.fillText(t, x, y, w - 90); };
  c.textAlign = 'center'; c.textBaseline = 'middle';
  text('Si Kecil Run', w / 2, 108, 132, '#f7cf4d', 34);
  c.font = font(44); const lw = c.measureText(title).width + 64; c.fillStyle = '#262f4c'; c.beginPath(); c.roundRect(w / 2 - lw / 2, 190, lw, 74, 37); c.fill(); text(title, w / 2, 229, 44, '#ffffff');
  const top = h - 452;
  c.fillStyle = '#262f4c'; c.beginPath(); c.roundRect(36, top, w - 72, 416, 48); c.fill();
  const tag = r.records.dist ? 'Rekor baru!' : SEBAB[r.cause];
  c.font = font(50); const tw = Math.min(w - 160, c.measureText(tag).width + 76);
  c.fillStyle = '#dc3a35'; c.beginPath(); c.roundRect(w / 2 - tw / 2, top - 46, tw, 92, 24); c.fill(); text(tag, w / 2, top + 2, 50, '#ffffff');
  text(`${num(r.dist)} m`, w / 2, top + 150, 168, '#ffffff');
  text(`Rp${num(r.money)}`, w / 2, top + 268, 74, '#f7cf4d');
  text(rule ? `Tantangan minggu ini: ${rule}` : `Mulai dari ${areaName} \u00b7 berani kalahkan aku?`, w / 2, top + 354, 44, '#ffffff');
  return new Promise((ok, no) => { photo.toBlob((b) => (b ? ok(b) : no(new Error('kartu gagal dibuat'))), 'image/jpeg', 0.9); });
}
