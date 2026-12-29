import { useEffect, useState } from 'react';
import { CHARACTERS, OUTFITS, SHOES, UPGRADES, MISSIONS, ACHIEVEMENTS, DAILY, PETS, CHEST, petFood } from '../state/catalog.js';
import { AREAS, DIFFICULTY, ABILITIES, petSkill, PET_LEVELS } from '../sim/config.js';
import { loginDay } from '../state/save.js';
import { Icon, VERSI, Bar, rp, num } from './bits.jsx';

export const Panel = ({ title, onClose, children, tabs, footer }) => (
  <section className={`panel ${footer ? 'pas' : ''}`} role="dialog" aria-label={title}>
    <header><h2>{title}</h2><button className="round" aria-label="Tutup" onClick={onClose}><Icon n="close" /></button></header>
    {tabs}
    <div className="body">{children}</div>
    {footer}
  </section>
);

const SWATCH = {
  kolektor: 'radial-gradient(circle,#ff5a9a 0 6px,#fff 6px 8px,transparent 9px) 0 0/30px 26px,radial-gradient(circle,#ffd23c 0 6px,#fff 6px 8px,transparent 9px) 15px 13px/30px 26px,#3f6fae',
  koko: 'linear-gradient(90deg,#1f7a5a 38%,#ffd23c 38% 41%,#f4ecd4 41% 59%,#ffd23c 59% 62%,#1f7a5a 62%)', raya: 'repeating-conic-gradient(#8ecb3c 0 25%,#d9e86a 0 50%) 0 0/18px 18px', pejuang: 'linear-gradient(125deg,#b39a63 38%,#d8322f 38% 50%,#fffaf0 50% 62%,#b39a63 62%)',
  macan: 'repeating-linear-gradient(105deg,#f39a32 0 13px,#2a1c14 13px 18px)', galaksi: 'radial-gradient(circle at 50% 50%,#ffc86a 0 11px,transparent 12px),linear-gradient(120deg,#1a1440,#5a2f96,#161a4a)', astronot: 'linear-gradient(90deg,#f2f5f8 20%,#ff7a2a 20% 28%,#f2f5f8 28% 38%,#3a4656 38% 62%,#f2f5f8 62% 72%,#ff7a2a 72% 80%,#f2f5f8 80%)',
  tulang: 'repeating-linear-gradient(#15161c 0 8px,#eafff0 8px 12px)',
  mutia2: 'linear-gradient(90deg,#f3f0f6 40%,#626a78 40% 60%,#f3f0f6 60%)',
  'Batik Ungu': 'radial-gradient(circle,#ad95b3 0 3px,#4d2042 4px) 0 0/18px 18px',
  'Kemeja Bunga Biru': 'radial-gradient(circle,#5c6eb8 0 3px,#f3f1ee 4px) 0 0/18px 18px',
  'Kaos Hitam Oki': 'linear-gradient(115deg,#1d1e24 42%,#50545e 42% 58%,#1d1e24 58%)',
  'Seragam Komandan': 'linear-gradient(#8f9bb0 18%,#1f2b55 18%)',
  'Kaos Selempang': 'linear-gradient(125deg,#1c1c21 44%,#565a64 44% 56%,#1c1c21 56%)',
  'Blazer Ungu': 'linear-gradient(90deg,#8f6a96 36%,#f7f5f8 36% 64%,#8f6a96 64%)',
  'Kaos Manto 23': 'linear-gradient(#521225 12%,#7a1f38 12%)',
  'Kaos Hiu': 'repeating-linear-gradient(#f2cf5b 0 7px,#2c2a2a 7px 11px)', merahputih: 'linear-gradient(#d3262b 50%,#fff 50%)',
  batik: 'radial-gradient(circle at 50% 50%,#f8e4b4 0 2px,#d99a3e 2px 5px,#5b2a17 5px) 0 0/14px 14px', juragan: 'linear-gradient(90deg,#f4f1e8 25%,#c23b2e 25% 75%,#f4f1e8 75%)',
  kapten: 'radial-gradient(circle,#ffd23c 0 10px,#d42a30 10px 13px,#2459b8 13px)', sultan: 'linear-gradient(90deg,#e0a526 40%,#3a1f4d 40% 60%,#e0a526 60%)',
};

const KIND = { char: [CHARACTERS, 'chars'], outfit: [OUTFITS, 'outfits'], shoe: [SHOES, 'shoes'], pet: [PETS, 'pets'] };

const BLANK = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7'; // bila foto gagal dimuat
export function Shop({ save, portrait, petPortrait, first = 'char', onBuy, onFeed, onClose }) {
  const [tab, setTab] = useState(first);
  const [faces, setFaces] = useState({});
  useEffect(() => { // satu potret per jeda supaya panel langsung terbuka
    const left = [...(tab === 'pet' ? PETS : CHARACTERS)].find((c) => !faces[c.id]);
    if (!left) return undefined;
    let live = true;
    const t = setTimeout(() => { const put = (img) => live && setFaces((f) => ({ ...f, [left.id]: img }));
      const img = (tab === 'pet' ? petPortrait : portrait)(left.id); if (img.then) img.then(put, () => put(BLANK)); else put(img); }, 60);
    return () => { live = false; clearTimeout(t); };
  });
  const me = CHARACTERS.find((c) => c.id === save.char);
  const tabs = (
    <div className="seg tabs" role="tablist">
      {[['char', 'Karakter'], ['outfit', 'Kostum'], ['shoe', 'Sepatu'], ['pet', 'Hewan'], ['upgrade', 'Skill']].map(([id, t]) => <button key={id} role="tab" aria-selected={tab === id} aria-checked={tab === id} onClick={() => setTab(id)}>{t}</button>)}
    </div>
  );
  const [goods, ownKey] = KIND[tab] ?? [];
  const own = save[ownKey];
  const cur = save[tab];
  const sample = (g) => (tab === 'char' || tab === 'pet' ? { backgroundImage: `url(${faces[g.id] ?? ''})` }
    : tab === 'shoe' ? { background: `linear-gradient(115deg,${g.color} 62%,${g.accent} 62%)` } : { background: SWATCH[g.id === 'hiu' ? me.outfit : g.id] });
  return (
    <Panel title="Toko" onClose={onClose} tabs={tabs}>
      {tab === 'upgrade' ? UPGRADES.map((u) => {
        const lv = save.upgrades[u.id]; const cost = u.costs[lv];
        return (
          <article key={u.id} className="row">
            <div><h3>{u.name}</h3><p>{u.values[lv]}{cost !== undefined && <> → <b>{u.values[lv + 1]}</b></>} {u.unit}</p>
              <div className="pips">{u.costs.map((c, i) => <s key={c} className={i < lv ? 'on' : ''} />)}</div></div>
            {cost === undefined ? <span className="done">Maksimal</span> : <button className="btn price" disabled={save.money < cost} onClick={() => onBuy('upgrade', u.id)}>{rp(cost)}</button>}
          </article>
        );
      }) : <>{tab === 'char' && <p className="note">Kemampuanmu: <b>{ABILITIES[me.id].name}</b>. {ABILITIES[me.id].text}.</p>}{tab === 'pet' && <p className="note">Hewan ikut lari dan mencari uang. Satu hewan tiap lari. Beri makan supaya kebiasaannya makin kuat; di level {PET_LEVELS} ia memakai mahkota.</p>}<div className={tab === 'char' ? 'goods cast' : 'goods'}>{goods.filter((g) => !g.only || g.only === save.char).map((g) => {
        const has = own.includes(g.id); const on = cur === g.id;
        return (
          <article key={g.id} className={on ? 'on' : ''}>
            <div className={tab === 'char' || tab === 'pet' ? 'sw face' : 'sw'} style={sample(g)} />
            <h3>{tab !== 'char' && tab !== 'pet' && !g.price && !g.gift ? me[tab] : g.name}</h3>{tab === 'char' ? <p>{ABILITIES[g.id].name}</p> : tab === 'pet' ? <p>{petSkill(g.id, save.petLv[g.id]).text(petSkill(g.id, save.petLv[g.id]))}</p> : g.text && <p>{g.text}</p>}<p>{tab === 'pet' ? (has ? <>{g.kind} · <b>Lv {save.petLv[g.id]}</b></> : g.kind) : g.bonus ? `Uang +${Math.round(g.bonus * 100)}%` : tab === 'char' ? 'Karakter awal' : 'Bawaan karakter'}</p>
            {on && tab === 'pet' ? <button className="btn" onClick={() => onBuy(tab, g.id)}>Istirahatkan</button> : on ? <span className="done"><Icon n="check" />Dipakai</span>
              : g.gift && !has ? <span className="done lock">{g.chest ? 'Dari peti' : g.event ? 'Dari event' : g.album ? 'Dari album' : 'Hari ke-7'}</span>
              : <button className={`btn ${has ? '' : 'price'}`} disabled={!has && save.money < g.price} onClick={() => onBuy(tab, g.id)}>{has ? (tab === 'pet' ? 'Ajak lari' : 'Pakai') : rp(g.price)}</button>}
            {tab === 'pet' && has && (save.petLv[g.id] < PET_LEVELS ? <button className="btn price feed" disabled={save.money < petFood(g.id, save.petLv[g.id])} onClick={() => onFeed(g.id)}><small>Beri makan</small>{rp(petFood(g.id, save.petLv[g.id]))}</button> : <span className="done">Level maksimal</span>)}
          </article>
        );
      })}</div>{tab === 'char' && <ul className="skills" aria-label="Kemampuan karakter">{CHARACTERS.map((c) => <li key={c.id} className={save.chars.includes(c.id) ? 'own' : ''}><h3>{c.name}</h3><p><b>{ABILITIES[c.id].name}</b>{ABILITIES[c.id].text}</p></li>)}</ul>}</>}
    </Panel>
  );
}

export function Chest({ save, onOpen, onWear, onClose }) {
  const [prize, setPrize] = useState(null); const [n, setN] = useState(0);
  const rare = OUTFITS.filter((o) => o.chest); const have = rare.filter((o) => save.outfits.includes(o.id)).length;
  const open = () => { const p = onOpen(); if (p) { setPrize(p); setN(n + 1); } };
  return (
    <Panel title="Peti kejutan" onClose={onClose}>
      <div className={`chest ${prize ? 'open' : ''} ${prize?.id ?? ''}`} key={n}>
        <svg viewBox="0 0 160 120" aria-hidden="true">
          <g className="rays" fill="#ffe14d">{Array.from({ length: 10 }, (_, i) => <path key={i} d="M80 62 74 2h12z" transform={`rotate(${i * 36} 80 62)`} />)}</g>
          <path d="M28 62h104v46a6 6 0 0 1-6 6H34a6 6 0 0 1-6-6z" fill="#a85a2a" stroke="#262f4c" strokeWidth="5" /><path d="M28 78h104M50 62v52M110 62v52" stroke="#ffc21f" strokeWidth="8" />
          <g className="lid"><path d="M28 64V48a26 26 0 0 1 26-26h52a26 26 0 0 1 26 26v16z" fill="#c4703a" stroke="#262f4c" strokeWidth="5" /><path d="M50 62V24M110 62V24" stroke="#ffc21f" strokeWidth="8" /></g>
          <rect x="69" y="54" width="22" height="24" rx="5" fill="#ffe14d" stroke="#262f4c" strokeWidth="4" />
        </svg>
        <p role="status">{!prize ? 'Isinya uang atau kostum langka!' : prize.outfit ? <><b>{prize.name}!</b>Kostum langka jadi milikmu</> : <><b>+{rp(prize.money)}</b>{prize.id === 'kostum' ? 'Kostum langka sudah lengkap, diganti uang' : prize.id === 'jackpot' ? 'JACKPOT!' : 'Uang masuk ke saldo'}</>}</p>
        {prize?.outfit && <button className="btn" disabled={save.outfit === prize.outfit} onClick={() => onWear(prize.outfit)}><Icon n="shirt" />{save.outfit === prize.outfit ? 'Sudah dipakai' : 'Pakai sekarang'}</button>}
      </div>
      <button className="btn main" disabled={save.money < CHEST.price} onClick={open}><Icon n="chest" />{prize ? 'Buka lagi' : 'Buka'} {rp(CHEST.price)}</button>
      <p className="note">Kostum langka terkumpul {have} dari {rare.length}. {have < rare.length ? `Pasti dapat paling lambat ${CHEST.pity - save.chest.dry} peti lagi.` : `Kalau dapat lagi, diganti ${rp(CHEST.duplicate)}.`}</p>
      <ul className="odds" aria-label="Peluang isi peti">{CHEST.odds.map((o) => <li key={o.id}><span>{o.name}</span><b>{o.chance}%</b></li>)}</ul>
      <p className="note">Rata-rata isinya lebih kecil dari harganya. Peti hanya bisa dibeli dengan uang game, bukan uang asli.</p>
    </Panel>
  );
}

export function Daily({ save, onClaim, onClose }) {
  const next = loginDay(save); const done = next ? next - 1 : save.login.day;
  return (
    <Panel title="Hadiah harian" onClose={onClose}>
      <p className="note">Masuk tiap hari, hadiahnya makin besar. Bolos sehari berarti mulai lagi dari hari ke-1.</p>
      <div className="days">{DAILY.map((v, i) => {
        const d = i + 1; const got = d <= done;
        return <article key={d} className={`${got ? 'got' : ''} ${d === next ? 'on' : ''} ${d === 7 ? 'h7' : ''}`}><h3>Hari {d}</h3><b>{rp(v)}</b>{d === 7 && <p>+ Kostum Tulang (uang +15%)</p>}{got && <Icon n="check" />}</article>;
      })}</div>
      {next ? <button className="btn main" onClick={onClaim}><Icon n="gift" />Ambil {rp(DAILY[next - 1])}</button> : <p className="done">Sudah diambil. Balik lagi besok!</p>}
    </Panel>
  );
}

export const Goal = ({ title, text, v, target, reward, claimed, onClaim }) => (
  <article className={`row ${claimed ? 'claimed' : ''}`}>
    <div><h3>{title}</h3>{text && <p>{text}</p>}<Bar v={v} max={target} /><p>{num(Math.min(v, target))} / {num(target)} · hadiah {rp(reward)}</p></div>
    {claimed ? <span className="done"><Icon n="check" />Selesai</span> : <button className="btn price" disabled={v < target} onClick={onClaim}>Ambil</button>}
  </article>
);

export const Missions = ({ save, onClaim, onClose }) => (
  <Panel title="Misi harian" onClose={onClose}>
    <p className="note">Tiga misi baru setiap hari. Progres dihitung setelah lari selesai.</p>
    {save.daily.list.map((m) => { const d = MISSIONS.find((x) => x.id === m.id); return <Goal key={m.id} title={d.text} v={m.progress} target={d.target} reward={d.reward} claimed={m.claimed} onClaim={() => onClaim(m.id)} />; })}
  </Panel>
);
export const Achievements = ({ save, onClaim, onClose }) => (
  <Panel title="Prestasi" onClose={onClose}>
    {ACHIEVEMENTS.map((a) => <Goal key={a.id} title={a.name} text={a.text} v={a.get(save)} target={a.target} reward={a.reward} claimed={save.achieved.includes(a.id)} onClaim={() => onClaim(a.id)} />)}
  </Panel>
);
const LEVEL_TEXT = { santai: 'Pelan, cocok untuk belajar.', normal: 'Kecepatan pas untuk semua.', ngebut: 'Cepat dan padat rintangan.' };
/** Pilihan area awal dan tingkat kesulitan. */
export const Track = ({ save, onSet, onStart, onClose }) => (
  <Panel title="Pilih lintasan" onClose={onClose} footer={<button className="btn main play" onClick={onStart}><Icon n="play" />Mulai Lari</button>}>
    <div className="tracks" role="radiogroup" aria-label="Area awal">
      {Object.entries(AREAS).map(([id, a]) => <button key={id} role="radio" aria-checked={save.area === id} onClick={() => onSet('area', id)}><b>{a.name}</b><em>×{a.reward.toLocaleString('id-ID')}</em></button>)}
    </div>
    <div className="seg" role="radiogroup" aria-label="Tingkat kesulitan">
      {Object.entries(DIFFICULTY).map(([id, d]) => <button key={id} role="radio" aria-checked={save.difficulty === id} onClick={() => onSet('difficulty', id)}>{d.name}<small>uang ×{d.reward.toLocaleString('id-ID')}</small></button>)}
    </div>
    <p className="note">{LEVEL_TEXT[save.difficulty]} Area berganti sendiri tiap 1.000 m.</p>
  </Panel>
);

export const Settings = ({ save, onSet, onFilm, onClose }) => (
  <Panel title="Pengaturan" onClose={onClose}>
    {[['music', 'Musik latar'], ['alam', 'Suara area'], ['sfx', 'Efek permainan']].map(([k, t]) => (
      <article key={k} className="row stack"><div><h3>{t}</h3></div>
        <div className="seg" role="radiogroup" aria-label={t}>{['Mati', 'Pelan', 'Sedang', 'Keras'].map((n, v) => <button key={n} role="radio" aria-checked={save.settings[k] === v} onClick={() => onSet(k, v)}>{n}</button>)}</div></article>
    ))}
    <article className="row stack"><div><h3>Kualitas grafis</h3><p>Otomatis menurunkan resolusi bila HP terasa berat.</p></div>
      <div className="seg">{[['auto', 'Otomatis'], ['rendah', 'Ringan'], ['tinggi', 'Tinggi']].map(([id, t]) => <button key={id} role="radio" aria-checked={save.settings.quality === id} onClick={() => onSet('quality', id)}>{t}</button>)}</div></article>
    <article className="row"><div><h3>Film pembuka</h3><p>Yofasadila Studio 88</p></div><button className="btn" onClick={onFilm}>Putar</button></article>
    <article className="row stack"><div><h3>Kontrol</h3><p>HP: geser kiri atau kanan untuk pindah jalur, atas untuk lompat, bawah untuk sliding.</p><p>PC: tombol panah atau WASD, spasi untuk lompat, P atau Esc untuk jeda.</p></div></article>
    <p className="note">Semua uang di game ini virtual dan tidak bisa ditukar dengan uang asli.</p>
    <p className="note versi-info"><b>Si Kecil Run {VERSI}</b><br />Yofasadila Studio 88</p>
  </Panel>
);
