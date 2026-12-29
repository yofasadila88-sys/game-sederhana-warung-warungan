import { useEffect, useState } from 'react';
import { CHARACTERS, OUTFITS, SHOES, UPGRADES, MISSIONS, ACHIEVEMENTS, DAILY } from '../state/catalog.js';
import { ABILITIES } from '../sim/config.js';
import { loginDay } from '../state/save.js';
import { Icon, Bar, rp, num } from './bits.jsx';

const Panel = ({ title, onClose, children, tabs }) => (
  <section className="panel" role="dialog" aria-label={title}>
    <header><h2>{title}</h2><button className="round" aria-label="Tutup" onClick={onClose}><Icon n="close" /></button></header>
    {tabs}
    <div className="body">{children}</div>
  </section>
);

const SWATCH = {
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

const KIND = { char: [CHARACTERS, 'chars'], outfit: [OUTFITS, 'outfits'], shoe: [SHOES, 'shoes'] };

export function Shop({ save, portrait, onBuy, onClose }) {
  const [tab, setTab] = useState('char');
  const [faces, setFaces] = useState({});
  useEffect(() => { // satu potret per jeda supaya panel langsung terbuka
    const left = CHARACTERS.find((c) => !faces[c.id]);
    if (!left) return undefined;
    const t = setTimeout(() => { const img = portrait(left.id); setFaces((f) => ({ ...f, [left.id]: img })); }, 60);
    return () => clearTimeout(t);
  });
  const me = CHARACTERS.find((c) => c.id === save.char);
  const tabs = (
    <div className="seg tabs" role="tablist">
      {[['char', 'Karakter'], ['outfit', 'Kostum'], ['shoe', 'Sepatu'], ['upgrade', 'Skill']].map(([id, t]) => <button key={id} role="tab" aria-selected={tab === id} aria-checked={tab === id} onClick={() => setTab(id)}>{t}</button>)}
    </div>
  );
  const [goods, ownKey] = KIND[tab] ?? [];
  const own = save[ownKey];
  const cur = save[tab];
  const sample = (g) => (tab === 'char' ? { backgroundImage: `url(${faces[g.id] ?? ''})` }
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
      }) : <>{tab === 'char' && <p className="note">Kemampuanmu: <b>{ABILITIES[me.id].name}</b>. {ABILITIES[me.id].text}.</p>}<div className={tab === 'char' ? 'goods cast' : 'goods'}>{goods.filter((g) => !g.only || g.only === save.char).map((g) => {
        const has = own.includes(g.id); const on = cur === g.id;
        return (
          <article key={g.id} className={on ? 'on' : ''}>
            <div className={tab === 'char' ? 'sw face' : 'sw'} style={sample(g)} />
            <h3>{tab !== 'char' && !g.price && !g.gift ? me[tab] : g.name}</h3>{tab === 'char' ? <p>{ABILITIES[g.id].name}</p> : g.text && <p>{g.text}</p>}<p>{g.bonus ? `Uang +${Math.round(g.bonus * 100)}%` : tab === 'char' ? 'Karakter awal' : 'Bawaan karakter'}</p>
            {on ? <span className="done"><Icon n="check" />Dipakai</span>
              : g.gift && !has ? <span className="done lock">Hari ke-7</span>
              : <button className={`btn ${has ? '' : 'price'}`} disabled={!has && save.money < g.price} onClick={() => onBuy(tab, g.id)}>{has ? 'Pakai' : rp(g.price)}</button>}
          </article>
        );
      })}</div>{tab === 'char' && <ul className="skills" aria-label="Kemampuan karakter">{CHARACTERS.map((c) => <li key={c.id} className={save.chars.includes(c.id) ? 'own' : ''}><h3>{c.name}</h3><p><b>{ABILITIES[c.id].name}</b>{ABILITIES[c.id].text}</p></li>)}</ul>}</>}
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

const Goal = ({ title, text, v, target, reward, claimed, onClaim }) => (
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
export const Settings = ({ save, onSet, onClose }) => (
  <Panel title="Pengaturan" onClose={onClose}>
    {[['sfx', 'Efek dan suara area'], ['music', 'Musik latar']].map(([k, t]) => (
      <article key={k} className="row"><div><h3>{t}</h3></div><button className="switch" role="switch" aria-checked={save.settings[k]} aria-label={t} onClick={() => onSet(k, !save.settings[k])}><s /></button></article>
    ))}
    <article className="row stack"><div><h3>Kualitas grafis</h3><p>Otomatis menurunkan resolusi bila HP terasa berat.</p></div>
      <div className="seg">{[['auto', 'Otomatis'], ['rendah', 'Ringan'], ['tinggi', 'Tinggi']].map(([id, t]) => <button key={id} role="radio" aria-checked={save.settings.quality === id} onClick={() => onSet('quality', id)}>{t}</button>)}</div></article>
    <article className="row stack"><div><h3>Kontrol</h3><p>HP: geser kiri atau kanan untuk pindah jalur, atas untuk lompat, bawah untuk sliding.</p><p>PC: tombol panah atau WASD, spasi untuk lompat, P atau Esc untuk jeda.</p></div></article>
    <p className="note">Semua uang di game ini virtual dan tidak bisa ditukar dengan uang asli.</p>
  </Panel>
);
