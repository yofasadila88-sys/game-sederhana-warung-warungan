import { AREAS, RULES } from '../sim/config.js';
import { EVENTS, eventId, schedule, toDate, weekly, WEEK_GOALS } from '../state/musim.js';
import { OUTFITS } from '../state/catalog.js';
import { dateKey } from '../state/save.js';
import { Panel, Goal } from './Panels.jsx';
import { Icon, num } from './bits.jsx';

export const tgl = (d) => d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });
const days = (a, b) => Math.round((b - a) / 864e5);
const today = () => toDate(dateKey());

/** Event yang sedang berlangsung, atau yang paling dekat. */
export function nearest(save) {
  const all = schedule(today()); const now = eventId(save.event.key);
  const id = now || Object.keys(all).sort((a, b) => all[a].from - all[b].from)[0];
  return id ? { id, live: !!now, ...all[id] } : null;
}

export function Events({ save, preview, onPreview, onClaim, onClose }) {
  const all = schedule(today()); const live = eventId(save.event.key); const ev = EVENTS[live]; const t = today();
  const costume = (id) => OUTFITS.find((o) => o.id === EVENTS[id].outfit);
  return (
    <Panel title="Event musiman" onClose={onClose}>
      {ev && <>
        <p className="note"><b>{ev.name} sedang berlangsung!</b> Ambil {ev.token.toLowerCase()} di jalan. {all[live] && `Selesai ${tgl(all[live].to)}.`} Klaim ketiga misinya untuk dapat kostum <b>{costume(live).name}</b> (uang +{Math.round(costume(live).bonus * 100)}%){save.outfits.includes(ev.outfit) ? ', sudah kamu miliki' : ''}.</p>
        {save.event.list.map((m) => { const d = ev.missions.find((x) => x.id === m.id); return <Goal key={m.id} title={d.text} v={m.progress} target={d.target} reward={d.reward} claimed={m.claimed} onClaim={() => onClaim(m.id)} />; })}
      </>}
      {!ev && <p className="note">Belum ada event hari ini. Event mulai sendiri sesuai tanggal, lengkap dengan misi dan kostumnya.</p>}
      {Object.entries(all).filter(([id]) => id !== live).sort((a, b) => a[1].from - b[1].from).map(([id, x]) => (
        <article key={id} className={`row season ${preview === id ? 'on' : ''}`}>
          <div><h3>{EVENTS[id].name}</h3><p><b>{tgl(x.from)} - {tgl(x.to)}</b> · {days(t, x.from)} hari lagi</p><p>{EVENTS[id].text} Hadiah: {costume(id).name}.</p></div>
          <button className="btn" aria-pressed={preview === id} onClick={() => onPreview(preview === id ? null : id)}>{preview === id ? 'Lepas' : 'Intip'}</button>
        </article>
      ))}
      <p className="note">"Intip" memasang hiasannya di jalan sekarang. Misi dan barangnya baru ada saat event berlangsung. Tanggal Ramadan dan Lebaran bisa berbeda sehari dari pengumuman pemerintah.</p>
    </Panel>
  );
}

export function Weekly({ save, onStart, onClaim, onClose }) {
  const w = weekly(save.week.n); const r = RULES[w.rule];
  const d = today(); const left = 7 - ((d.getDay() + 6) % 7);
  return (
    <Panel title="Tantangan mingguan" onClose={onClose}>
      <section className="rule"><small>Aturan minggu ini</small><h3>{r.name}</h3><p>{r.text}</p><p className="tags"><span>{AREAS[w.area].name}</span><span>Normal</span><span>{left === 1 ? 'Hari terakhir' : `Sisa ${left} hari`}</span></p></section>
      <button className="btn main" onClick={onStart}><Icon n="play" />Mulai Tantangan</button>
      <p className="note">Lintasannya sama persis untuk semua pemain, tanpa kemampuan karakter dan tanpa bangkit. Jarak terjauhmu: <b>{num(save.week.best)} m</b>.</p>
      {WEEK_GOALS.map((g, i) => <Goal key={g.dist} title={`Capai ${num(g.dist)} m`} v={save.week.best} target={g.dist} reward={g.reward} claimed={save.week.claimed.includes(i)} onClaim={() => onClaim(i)} />)}
    </Panel>
  );
}
