import { useCallback, useEffect, useRef, useState } from 'react';
import { Engine } from '../render/engine.js';
import { Audio } from '../audio.js';
import { load, persist, applyRun, buy, claimMission, claimAchievement, claimable, runSetup, rollDaily } from '../state/save.js';
import { DIFFICULTY, AREAS } from '../sim/config.js';
import { bindInput } from './input.js';
import { Icon, rp, num } from './bits.jsx';
import { Shop, Missions, Achievements, Settings } from './Panels.jsx';

// Layar penuh; tombolnya hanya muncul di browser yang mendukung (iPhone: pakai "Tambahkan ke Layar Utama").
const doc = document;
const canFull = !!(doc.fullscreenEnabled || doc.webkitFullscreenEnabled);
const isFull = () => !!(doc.fullscreenElement || doc.webkitFullscreenElement);
const toggleFull = () => {
  const el = doc.documentElement;
  const p = isFull() ? (doc.exitFullscreen ?? doc.webkitExitFullscreen).call(doc) : (el.requestFullscreen ?? el.webkitRequestFullscreen).call(el, { navigationUI: 'hide' });
  p?.catch?.(() => {});
};

const POWER_NAME = { magnet: 'Magnet', dobel: 'Dobel Cuan', perisai: 'Payung' };

export default function App() {
  const canvas = useRef(null);
  const layer = useRef(null);
  const eng = useRef(null);
  const audio = useRef(null);
  const saveRef = useRef(null);
  saveRef.current ??= load();
  const [save, setSave] = useState(saveRef.current);
  const [phase, setPhase] = useState('menu'); // menu | run | paused | count | over
  const [panel, setPanel] = useState(null);
  const [hud, setHud] = useState(null);
  const [pops, setPops] = useState([]);
  const [result, setResult] = useState(null);
  const [count, setCount] = useState(0);
  const [hint, setHint] = useState(false);
  const [error, setError] = useState(null);
  const [saved, setSaved] = useState(true);
  const [full, setFull] = useState(isFull());
  useEffect(() => {
    const f = () => setFull(isFull());
    doc.addEventListener('fullscreenchange', f); doc.addEventListener('webkitfullscreenchange', f);
    return () => { doc.removeEventListener('fullscreenchange', f); doc.removeEventListener('webkitfullscreenchange', f); };
  }, []);
  const phaseRef = useRef('menu');
  phaseRef.current = phase;
  const panelRef = useRef(null);
  panelRef.current = panel;

  const update = useCallback((next) => {
    if (next === saveRef.current) return false;
    saveRef.current = next;
    setSaved(persist(next));
    setSave(next);
    return true;
  }, []);

  useEffect(() => {
    const a = (audio.current = new Audio());
    let popId = 0;
    const timers = new Set();
    const on = (type, data) => {
      if (type === 'hud') setHud(data);
      else if (type === 'pop') {
        const id = ++popId;
        setPops((p) => [...p.slice(-2), { id, ...data }]);
        const t = setTimeout(() => { timers.delete(t); setPops((p) => p.filter((x) => x.id !== id)); }, 1200);
        timers.add(t);
      } else if (type === 'buzz') { try { navigator.vibrate?.(data); } catch { /* tidak didukung */ } } else if (type === 'over') {
        const { save: next, records } = applyRun(saveRef.current, data);
        update(next);
        eng.current.outcome(records.money || records.dist);
        a.playing = false;
        if (records.money || records.dist) a.play('record');
        setResult({ ...data, records });
        setHint(false);
        setPhase('over');
      } else if (type === 'lost') setError('Tampilan 3D terhenti oleh perangkat. Muat ulang halaman untuk melanjutkan; progresmu sudah tersimpan.');
    };
    try {
      eng.current = new Engine(canvas.current, a, on);
    } catch (e) {
      console.error(e);
      setError('Browser ini tidak bisa menampilkan 3D (WebGL). Coba Chrome atau Safari versi terbaru, atau aktifkan akselerasi perangkat keras.');
      return undefined;
    }
    if (new URLSearchParams(location.search).has('debug')) window.__game = eng.current;
    const s = saveRef.current;
    eng.current.dress(s.char, s.outfit, s.shoe);
    eng.current.menu();
    const unlock = () => a.unlock();
    addEventListener('pointerdown', unlock); addEventListener('pointerup', unlock); addEventListener('keydown', unlock);
    return () => {
      removeEventListener('pointerdown', unlock); removeEventListener('pointerup', unlock); removeEventListener('keydown', unlock);
      timers.forEach(clearTimeout); a.suspend(); eng.current.dispose();
    };
  }, [update]);

  // pengaturan & kostum diterapkan setiap berubah
  useEffect(() => {
    if (!eng.current) return;
    audio.current.sfx = save.settings.sfx; audio.current.music = save.settings.music;
  }, [save.settings.sfx, save.settings.music]);
  useEffect(() => { eng.current?.setQuality(save.settings.quality); }, [save.settings.quality]);
  useEffect(() => { eng.current?.dress(save.char, save.outfit, save.shoe); }, [save.char, save.outfit, save.shoe]);
  useEffect(() => { eng.current?.setArea(save.area); }, [save.area]);
  useEffect(() => { eng.current?.showcase(panel ?? 'menu'); }, [panel]);

  const start = useCallback(() => {
    if (!eng.current) return;
    update(rollDaily(saveRef.current));
    audio.current.unlock(); audio.current.play('click'); audio.current.setMode('run');
    setPanel(null); setPops([]); setResult(null);
    setHint(!saveRef.current.tutorial);
    eng.current.start(runSetup(saveRef.current));
    setPhase('run');
  }, [update]);

  const pause = useCallback(() => {
    if (phaseRef.current === 'count' || eng.current?.pause()) { audio.current.playing = false; setPhase('paused'); }
  }, []);
  const resume = useCallback(() => { audio.current.play('click'); setCount(3); setPhase('count'); }, []);

  useEffect(() => { // hitung mundur sebelum lanjut
    if (phase !== 'count') return undefined;
    const t = setTimeout(() => {
      if (count > 1) setCount(count - 1);
      else { eng.current.resume(); audio.current.playing = true; setPhase('run'); }
    }, 600);
    return () => clearTimeout(t);
  }, [phase, count]);

  /** Berhenti di tengah lari: uang yang sudah didapat tetap masuk. */
  const bank = () => { const s = eng.current.sim; if (s && !s.over) update(applyRun(saveRef.current, s.result()).save); };
  const quit = () => { audio.current.play('click'); if (phase !== 'over') bank(); audio.current.setMode('menu'); eng.current.menu(); setPhase('menu'); };
  const restart = () => { bank(); start(); };

  useEffect(() => bindInput(layer.current, {
    onAction: (a, repeat) => {
      const ph = phaseRef.current;
      if (ph === 'run') { if (!repeat) eng.current.input(a); return true; }
      return false;
    },
    onPause: () => {
      const ph = phaseRef.current;
      if (ph === 'run' || ph === 'count') pause(); else if (ph === 'paused') resume(); else if (panelRef.current) setPanel(null);
    },
  }), [pause, resume]);

  useEffect(() => {
    const vis = () => {
      if (document.hidden) { pause(); audio.current.suspend(); } else {
        if (audio.current.ctx) audio.current.unlock();
        if (phaseRef.current === 'menu') update(rollDaily(saveRef.current));
      }
    };
    const blur = () => pause();
    document.addEventListener('visibilitychange', vis); addEventListener('blur', blur);
    return () => { document.removeEventListener('visibilitychange', vis); removeEventListener('blur', blur); };
  }, [pause, update]);

  useEffect(() => {
    if (!hint || phase !== 'run') return undefined;
    const t = setTimeout(() => { setHint(false); update({ ...saveRef.current, tutorial: true }); }, 6500);
    return () => clearTimeout(t);
  }, [hint, phase, update]);

  const portraits = useRef({});
  const portrait = (id) => (portraits.current[id] ??= eng.current.portrait(id));
  const act = (next, sound = 'buy') => { audio.current.play(update(next) ? sound : 'click'); };
  const open = (p) => { audio.current.play('click'); setPanel(p); };
  const badge = claimable(save);
  const menu = phase === 'menu';

  if (error) return <><canvas ref={canvas} className="stage" /><div className="boot"><h1>Si Kecil Run</h1><p>{error}</p><button className="btn main" onClick={() => location.reload()}>Muat ulang</button></div></>;

  return (
    <>
      <canvas ref={canvas} className="stage" aria-label="Arena permainan 3D" />
      <div ref={layer} className="touch" />

      {menu && (
        <div className={`ui menu ${panel ? 'has-panel' : ''}`}>
          <header className="top">
            <div className="chip money"><Icon n="coin" />{rp(save.money)}</div>
            {canFull && <button className="round full" aria-label={full ? 'Keluar layar penuh' : 'Layar penuh'} onClick={() => { audio.current.play('click'); toggleFull(); }}><Icon n={full ? 'small' : 'full'} /></button>}
            <button className="round" aria-label="Pengaturan" onClick={() => open(panel === 'atur' ? null : 'atur')}><Icon n="gear" /></button>
          </header>
          {!panel && (
            <>
              <div className="logo"><h1>Si Kecil Run</h1><p>Lari Cari Cuan</p></div>
              <div className="dock">
                <p className="best">Rekor uang <b>{rp(save.best.money)}</b> · Terjauh <b>{num(save.best.dist)} m</b></p>
                <div className="seg area" role="radiogroup" aria-label="Area awal">
                  {Object.entries(AREAS).map(([id, a]) => (
                    <button key={id} role="radio" aria-checked={save.area === id} onClick={() => act({ ...save, area: id }, 'click')}>{a.name}<small>uang ×{a.reward.toLocaleString('id-ID')}</small></button>
                  ))}
                </div>
                <div className="seg" role="radiogroup" aria-label="Tingkat kesulitan">
                  {Object.entries(DIFFICULTY).map(([id, d]) => (
                    <button key={id} role="radio" aria-checked={save.difficulty === id} onClick={() => act({ ...save, difficulty: id }, 'click')}>{d.name}<small>uang ×{d.reward.toLocaleString('id-ID')}</small></button>
                  ))}
                </div>
                <button className="btn main play" onClick={start}><Icon n="play" />Mulai Lari</button>
                <nav>
                  <button className="btn" onClick={() => open('toko')}><Icon n="shirt" />Toko</button>
                  <button className="btn" onClick={() => open('misi')}><Icon n="list" />Misi{badge.misi > 0 && <i>{badge.misi}</i>}</button>
                  <button className="btn" onClick={() => open('prestasi')}><Icon n="cup" />Prestasi{badge.prestasi > 0 && <i>{badge.prestasi}</i>}</button>
                </nav>
                {!saved && <p className="warn">Browser memblokir penyimpanan, jadi progres hilang saat halaman ditutup.</p>}
              </div>
            </>
          )}
          {panel === 'toko' && <Shop save={save} portrait={portrait} onBuy={(t, id) => act(buy(save, t, id))} onClose={() => open(null)} />}
          {panel === 'misi' && <Missions save={save} onClaim={(id) => act(claimMission(save, id), 'bonus')} onClose={() => open(null)} />}
          {panel === 'prestasi' && <Achievements save={save} onClaim={(id) => act(claimAchievement(save, id), 'bonus')} onClose={() => open(null)} />}
          {panel === 'atur' && <Settings save={save} onSet={(k, v) => act({ ...save, settings: { ...save.settings, [k]: v } }, 'click')} onClose={() => open(null)} />}
        </div>
      )}

      {hud && !menu && phase !== 'over' && (
        <div className={`ui hud ${hud.danger ? 'danger' : ''}`}>
          <div className="left">
            <div className="chip money"><Icon n="coin" />{rp(hud.money)}</div>
            <div className={`mult m${Math.min(5, hud.mult)}`}><b>×{hud.mult}</b><span><u style={{ width: `${hud.comboK * 100}%` }} /></span></div>
            {Object.entries(hud.active).map(([k, v]) => v > 0 && <div key={k} className={`power ${k}`}><Icon n={k} /><span><small>{POWER_NAME[k]}</small><em><u style={{ width: `${(v / hud.max[k]) * 100}%` }} /></em></span></div>)}
          </div>
          <div className="mid"><b>{num(hud.dist)}<small> m</small></b></div>
          <div className="right">
            <div className="score"><small>Skor</small><b>{num(hud.score)}</b></div>
            <button className="round" aria-label="Jeda" onClick={pause}><Icon n="pause" /></button>
          </div>
          <div className="pops">{pops.map((p) => <p key={p.id} className={`${p.big ? 'big' : ''} ${p.bad ? 'bad' : ''}`}>{p.text}</p>)}</div>
          {hint && phase === 'run' && (
            <div className="hint">
              <span><Icon n="lr" />Geser kiri / kanan<small>pindah jalur</small></span>
              <span><Icon n="up" />Geser atas<small>lompat</small></span>
              <span><Icon n="down" />Geser bawah<small>sliding</small></span>
              <p>Di PC: tombol panah atau WASD, P untuk jeda</p>
            </div>
          )}
        </div>
      )}

      {phase === 'count' && <div className="ui center"><div key={count} className="count">{count}</div></div>}

      {phase === 'paused' && (
        <div className="ui center dim"><section className="card" role="dialog" aria-label="Jeda">
          <h2>Jeda dulu</h2>
          <p>Uang yang sudah terkumpul tetap masuk kalau kamu berhenti di sini.</p>
          <button className="btn main" onClick={resume}><Icon n="play" />Lanjut</button>
          <button className="btn" onClick={restart}><Icon n="again" />Ulang dari awal</button>
          <button className="btn" onClick={quit}><Icon n="home" />Menu utama</button>
        </section></div>
      )}

      {phase === 'over' && result && (
        <div className="ui over"><section className="card" role="dialog" aria-label="Permainan selesai">
          <h2>{result.records.money || result.records.dist ? 'Rekor baru!' : result.cause === 'fall' ? 'Yah, kejeblos!' : 'Aduh, nabrak!'}</h2>
          <div className="gain"><small>Uang terkumpul{result.records.money && <mark>Rekor</mark>}</small><b>{rp(result.money)}</b></div>
          <dl>
            <div><dt>Jarak{result.records.dist && <mark>Rekor</mark>}</dt><dd>{num(result.dist)} m</dd></div>
            <div><dt>Skor{result.records.score && <mark>Rekor</mark>}</dt><dd>{num(result.score)}</dd></div>
            <div><dt>Multiplier</dt><dd>×{result.maxMult}</dd></div>
          </dl>
          <p>Saldo {rp(save.money)} · Rekor uang {rp(save.best.money)}</p>
          <button className="btn main" onClick={start}><Icon n="again" />Lari Lagi</button>
          <button className="btn" onClick={quit}><Icon n="home" />Menu utama{badge.misi + badge.prestasi > 0 && <i>{badge.misi + badge.prestasi}</i>}</button>
        </section></div>
      )}
    </>
  );
}
