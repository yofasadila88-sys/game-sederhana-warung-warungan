import { useEffect, useState } from 'react';
import { AREAS } from '../sim/config.js';
import { STICKERS, pageOf, PAGE_REWARD, ALBUM_OUTFIT } from '../state/stiker.js';
import { OUTFITS } from '../state/catalog.js';
import { pageFull } from '../state/save.js';
import { Panel } from './Panels.jsx';
import { Icon, rp } from './bits.jsx';

/** Album stiker; gambar dibuat satu per satu supaya panel langsung terbuka. */
export function Album({ save, sticker, onClaim, onClose }) {
  const [pics, setPics] = useState({});
  useEffect(() => {
    const next = STICKERS.find((s) => !pics[s.id]);
    if (!next) return undefined;
    const t = setTimeout(() => { const img = sticker(next.id, save.stickers.includes(next.id)); setPics((p) => ({ ...p, [next.id]: img })); }, 30);
    return () => clearTimeout(t);
  });
  const prize = OUTFITS.find((o) => o.id === ALBUM_OUTFIT);
  return (
    <Panel title={`Album stiker ${save.stickers.length}/${STICKERS.length}`} onClose={onClose}>
      <p className="note">Tiap area menyembunyikan satu stiker di jalan. Lengkapi satu halaman untuk {rp(PAGE_REWARD)}. Klaim semua halaman untuk dapat <b>{prize.name}</b> (uang +{Math.round(prize.bonus * 100)}%).</p>
      {Object.entries(AREAS).map(([id, a]) => {
        const list = pageOf(id); const n = list.filter((s) => save.stickers.includes(s.id)).length;
        return (
          <article key={id} className="page">
            <header><h3>{a.name}</h3>{save.pages.includes(id) ? <span className="done"><Icon n="check" />Lengkap</span> : pageFull(save, id) ? <button className="btn price" onClick={() => onClaim(id)}>Ambil {rp(PAGE_REWARD)}</button> : <span className="count-of">{n} dari {list.length}</span>}</header>
            <div>{list.map((s) => { const got = save.stickers.includes(s.id); return <figure key={s.id} className={`${got ? 'got' : ''} ${s.rare ? 'rare' : ''}`}><img src={pics[s.id]} alt={got ? s.name : 'Belum didapat'} hidden={!pics[s.id]} /><figcaption>{got ? s.name : s.rare ? 'Langka' : '???'}</figcaption></figure>; })}</div>
          </article>
        );
      })}
    </Panel>
  );
}
