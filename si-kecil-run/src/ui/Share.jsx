import { useEffect, useRef, useState } from 'react';
import { AREAS, RULES } from '../sim/config.js';
import { cleanName } from '../state/save.js';
import { levelOf } from '../state/musim.js';
import { Icon, rp, num } from './bits.jsx';
import { canLink, drawCard, duelLink } from './share.js';

/** Kartu skor dan link tantangan. Tombol hanya muncul bila perangkat mendukungnya. */
export function Share({ result, xp, name, photo, onName, onClose }) {
  const [card, setCard] = useState(null); // { url, file }
  const [failed, setFailed] = useState(false);
  const [me, setMe] = useState(name);
  const [note, setNote] = useState('');
  const shot = useRef(null);
  useEffect(() => {
    let live = true; let url;
    shot.current ??= Promise.resolve().then(() => drawCard(photo(), result, AREAS[result.area].name, `Lv ${levelOf(xp).level} \u00b7 ${levelOf(xp).title}`, RULES[result.rule]?.name));
    shot.current.then((blob) => { if (!live) return; url = URL.createObjectURL(blob); setCard({ url, file: new File([blob], `si-kecil-run-${result.dist}m.jpg`, { type: 'image/jpeg' }) }); })
      .catch((e) => { console.error(e); if (live) setFailed(true); });
    return () => { live = false; if (url) URL.revokeObjectURL(url); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const link = canLink() && result.dist > 0 ? duelLink(result, me) : '';
  const text = `Aku lari ${num(result.dist)} m dan dapat ${rp(result.money)} (uang virtual) di Si Kecil Run${result.rule ? ` dengan aturan ${RULES[result.rule].name}` : ''}.${link ? ` Berani kalahkan aku di lintasan yang sama? ${link}` : ' Berani kalahkan?'}`;
  const canFile = !!card && !!navigator.canShare?.({ files: [card.file] });
  const share = async () => {
    onName(cleanName(me));
    try { await navigator.share({ files: [card.file], text }); } catch (e) { if (e.name !== 'AbortError') setNote('Tidak bisa membagikan langsung. Simpan gambarnya, lalu kirim manual.'); }
  };
  const copy = async () => {
    onName(cleanName(me));
    try { await navigator.clipboard.writeText(link); setNote('Link tantangan disalin.'); } catch { setNote('Salin link di bawah ini secara manual.'); }
  };
  return (
    <div className="ui center dim share"><section className="card" role="dialog" aria-label="Pamerkan skor">
      <button className="round" aria-label="Tutup" onClick={onClose}><Icon n="close" /></button>
      {card ? <img src={card.url} alt={`Kartu skor ${num(result.dist)} meter`} /> : <p>{failed ? 'Kartu tidak bisa dibuat di perangkat ini.' : 'Membuat kartu...'}</p>}
      {link && <label>Namamu di tantangan<input value={me} maxLength={16} placeholder="Boleh dikosongkan" onChange={(e) => setMe(e.target.value)} onBlur={() => onName(cleanName(me))} /></label>}
      {link && result.bangkit !== null && <p>Karena kamu sempat bangkit, target di link memakai jarak sebelum bangkit: {num(result.bangkit)} m.</p>}
      {canFile && <button className="btn main" onClick={share}><Icon n="share" />Bagikan kartu</button>}
      <div className={card && link ? 'two' : ''}>
        {card && <a className="btn" href={card.url} download={card.file.name}><Icon n="down" />Simpan</a>}
        {link && <button className="btn" onClick={copy}>Salin link</button>}
      </div>
      {link && <a className="btn price" href={`https://wa.me/?text=${encodeURIComponent(text)}`} target="_blank" rel="noopener noreferrer" onClick={() => onName(cleanName(me))}>Tantang lewat WhatsApp</a>}
      {note && <p role="status">{note}</p>}
      {link && note.startsWith('Salin') && <p className="link">{link}</p>}
      {!canLink() && <p>Kalau tombol Simpan tidak jalan di sini, tekan lama gambarnya. Link tantangan aktif saat game dibuka di website-mu sendiri.</p>}
    </section></div>
  );
}
