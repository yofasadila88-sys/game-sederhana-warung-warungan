import { useCallback, useEffect, useRef, useState } from 'react';
import { Engine } from '../render/engine.js';
import { Audio } from '../audio.js';
import { load, persist, applyRun, buy, claimMission, claimAchievement, claimable, runSetup, refresh, claimEvent, claimWeek, claimPage, feedPet, loginDay, claimLogin, openChest } from '../state/save.js';
import { EVENTS, eventId, levelOf, weekly } from '../state/musim.js';
import { DIFFICULTY, AREAS, ABILITIES, RULES } from '../sim/config.js';
import { bindInput } from './input.js';
import { Pembuka } from './Pembuka.jsx';
import { Album } from './Album.jsx';
import { stickerOf } from '../state/stiker.js';
import { Events, Weekly, nearest, tgl } from './Acara.jsx';
import { Icon, VERSI, Bar, rp, num } from './bits.jsx';
import { Share } from './Share.jsx';
import { readDuel, clearDuelUrl } from './share.js';
import { Shop, Chest, Daily, Missions, Achievements, Settings } from './Panels.jsx';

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
  const [phase, setPhase] = useState('menu'); // menu | run | paused | count | offer | over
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
  const [duel, setDuel] = useState(readDuel); // tantangan dari link teman
  const duelOn = useRef(null); // tantangan yang sedang dimainkan
  const [offer, setOffer] = useState(null); // tawaran bangkit
  const [preview, setPreview] = useState(null); // hiasan event yang diintip
  const [sharing, setSharing] = useState(false);
  const [film, setFilm] = useState(null); // film pembuka: null = tidak diputar
  const [fresh, setFresh] = useState(false); // baru selesai menonton: logo menu ikut masuk
  const playFilm = (on) => { eng.current.openFilm({ calm: matchMedia('(prefers-reduced-motion: reduce)').matches }); setPanel(null); setFresh(false); setFilm({ step: 'tunggu' }); if (on) { audio.current.unlock(); eng.current.film.begin(); setFilm({ step: 'awal' }); } };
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
      if (type === 'hud') {
        setHud(data);
        const d = duelOn.current;
        if (d?.dist && !d.beat && data.dist > d.dist) { d.beat = true; a.play('record'); on('pop', { text: `${d.name} terlewati!`, big: true }); }
      }
      else if (type === 'pop') {
        const id = ++popId;
        setPops((p) => { // paling banyak tiga; tulisan uang biasa mengalah pada peringatan
          const q = [...p]; while (q.length > 2) { const i = q.findIndex((x) => !x.big && !x.bad); q.splice(Math.max(0, i), 1); }
          return [...q, { id, ...data }];
        });
        const t = setTimeout(() => { timers.delete(t); setPops((p) => p.filter((x) => x.id !== id)); }, data.big || data.bad ? 1700 : 1200);
        timers.add(t);
      } else if (type === 'buzz') { try { navigator.vibrate?.(data); } catch { /* tidak didukung */ } } else if (type === 'tawar') {
        a.playing = false; setHint(false);
        if (saveRef.current.money + data.money < data.price) eng.current.finish(); else { setOffer(data); setPhase('offer'); }
      } else if (type === 'over') {
        const { save: next, records, xp } = applyRun(saveRef.current, data);
        update(next);
        eng.current.outcome(records.money || records.dist);
        a.playing = false;
        if (records.money || records.dist) a.play('record');
        else if (xp.to > xp.from) a.play('naiklevel');
        const d = duelOn.current;
        setResult({ ...data, records, xp, duel: d?.dist && { name: d.name, diff: data.dist - d.dist } });
        if (d?.dist && data.dist > d.dist) { setDuel(null); clearDuelUrl(); }
        setHint(false);
        setPhase('over');
      } else if (type === 'film') { setFilm((f) => data && { ...f, ...data }); if (!data) { eng.current.setArea(saveRef.current.area); setFresh(true); } } else if (type === 'lost') setError('Tampilan 3D terhenti oleh perangkat. Muat ulang halaman untuk melanjutkan; progresmu sudah tersimpan.');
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
    eng.current.dress(s.char, s.outfit, s.shoe); eng.current.setPet(s.pet, s.petLv[s.pet]);
    eng.current.menu();
    const query = new URLSearchParams(location.search); if (!query.has('debug') || query.has('film')) playFilm(false);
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
    audio.current.setVolume(save.settings);
  }, [save.settings.sfx, save.settings.music, save.settings.alam]);
  useEffect(() => { eng.current?.setQuality(save.settings.quality); }, [save.settings.quality]);
  useEffect(() => { eng.current?.dress(save.char, save.outfit, save.shoe); }, [save.char, save.outfit, save.shoe]);
  useEffect(() => { eng.current?.setPet(save.pet, save.petLv[save.pet]); }, [save.pet, save.petLv]);
  useEffect(() => { eng.current?.setArea(save.area); }, [save.area]);
  useEffect(() => { eng.current?.setEvent(preview ?? eventId(save.event.key)); }, [preview, save.event.key]);
  useEffect(() => { eng.current?.showcase(panel ?? 'menu'); }, [panel]);

  const start = useCallback((vs = null) => {
    if (!eng.current) return;
    update(refresh(saveRef.current));
    audio.current.unlock(); audio.current.play('click'); audio.current.setMode('run');
    duelOn.current = vs && { ...vs, beat: false };
    setSharing(false); setPanel(null); setPops([]); setResult(null); setOffer(null);
    setHint(!saveRef.current.tutorial);
    eng.current.start({ ...runSetup(saveRef.current), lanjut: !vs, ...(vs && { seed: vs.seed, area: vs.area, difficulty: vs.difficulty, ability: vs.ability, rule: vs.rule, weekly: vs.weekly, borrowed: !!vs.ability && vs.ability !== saveRef.current.char }) });
    setPhase('run');
  }, [update]);

  const pause = useCallback(() => {
    if (phaseRef.current === 'count' || eng.current?.pause()) { audio.current.playing = false; setPhase('paused'); }
  }, []);
  const resume = useCallback(() => { audio.current.play('click'); setCount(3); setPhase('count'); }, []);

  /** Bayar dari saldo; kekurangannya diambil dari uang lari ini. */
  const revive = () => {
    const s = saveRef.current; const own = Math.min(s.money, offer.price);
    if (!eng.current.revive()) return;
    eng.current.sim.money -= offer.price - own; update({ ...s, money: s.money - own });
    audio.current.play('langka'); setOffer(null); setCount(3); setPhase('count');
  };
  const giveUp = () => { audio.current.play('click'); setOffer(null); eng.current.finish(); };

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
  const quit = () => { audio.current.play('click'); if (phase !== 'over') bank(); audio.current.setMode('menu'); setSharing(false); duelOn.current = null; eng.current.menu(); eng.current.setArea(saveRef.current.area); setPhase('menu'); if (loginDay(saveRef.current)) setPanel('harian'); };
  const restart = () => { bank(); start(duelOn.current); };

  useEffect(() => bindInput(layer.current, {
    onAction: (a, repeat) => {
      const ph = phaseRef.current;
      if (ph === 'run') { if (!repeat) eng.current.input(a); return true; }
      return false;
    },
    onPause: () => {
      const ph = phaseRef.current;
      if (ph === 'run' || ph === 'count') pause(); else if (ph === 'paused') resume(); else if (panelRef.current) setPanel(null); else setSharing(false);
    },
  }), [pause, resume]);

  useEffect(() => {
    const vis = () => {
      if (document.hidden) { pause(); audio.current.suspend(); } else {
        if (audio.current.ctx) audio.current.unlock();
        if (phaseRef.current === 'menu') update(refresh(saveRef.current));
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
  const petPortrait = (id) => (portraits.current[`pet-${id}`] ??= eng.current.petPortrait(id));
  const sticker = (id, got) => (portraits.current[`stiker-${id}-${got}`] ??= eng.current.stickerPortrait(id, got));
  const chest = () => { const r = openChest(saveRef.current); if (!r) return null; update(r.save); audio.current.play(r.prize.outfit || r.prize.id === 'jackpot' ? 'langka' : 'peti'); eng.current.showcase('toko'); return r.prize; };
  const act = (next, sound = 'buy') => { audio.current.play(update(next) ? sound : 'click'); };
  const open = (p) => { audio.current.play('click'); setPanel(p); };
  const badge = claimable(save); const lv = levelOf(save.xp); const near = nearest(save); const week = weekly(save.week.n); const missions = badge.misi + badge.prestasi + badge.event + badge.mingguan + badge.album;
  const menu = phase === 'menu' && !film;

  if (error) return <><canvas ref={canvas} className="stage" /><div className="boot"><h1>Si Kecil Run</h1><p>{error}</p><button className="btn main" onClick={() => location.reload()}>Muat ulang</button></div></>;

  return (
    <>
      <canvas ref={canvas} className="stage" aria-label="Arena permainan 3D" />
      <div ref={layer} className="touch" />

      {menu && (
        <div className={`ui menu ${panel ? 'has-panel' : ''}`}>
          <header className="top">
            <div className="chip money"><Icon n="coin" />{rp(save.money)}</div>
            <button className="round gift" aria-label="Hadiah harian" onClick={() => open(panel === 'harian' ? null : 'harian')}><Icon n="gift" />{loginDay(save) > 0 && <i>1</i>}</button>
            {canFull && <button className="round full" aria-label={full ? 'Keluar layar penuh' : 'Layar penuh'} onClick={() => { audio.current.play('click'); toggleFull(); }}><Icon n={full ? 'small' : 'full'} /></button>}
            <button className="round" aria-label="Pengaturan" onClick={() => open(panel === 'atur' ? null : 'atur')}><Icon n="gear" /></button>
          </header>
          {!panel && <small className="versi">{VERSI} · Yofasadila Studio 88</small>}
          {fresh && !panel && <div className="film veil" aria-hidden="true"><em className="flash" /></div>}
          {!panel && (
            <>
              <div className={`logo ${fresh ? 'masuk' : ''}`}><h1>Si Kecil Run</h1><p>Lari Cari Cuan</p></div>
              <div className="news">
                <button className="btn" onClick={() => open('mingguan')}><Icon n="week" /><span><small>Tantangan mingguan</small>{RULES[week.rule].name}</span>{badge.mingguan > 0 && <i>{badge.mingguan}</i>}</button>
                {near && <button className={`btn ${near.live ? 'price' : ''}`} onClick={() => open('event')}><Icon n="star" /><span><small>{near.live ? 'Event berlangsung' : `Event ${tgl(near.from)}`}</small>{EVENTS[near.id].name}</span>{badge.event > 0 && <i>{badge.event}</i>}</button>}
              </div>
              <div className="dock">
                {duel ? (
                  <section className="duel" aria-label="Tantangan">
                    <p><b>{duel.name} menantangmu!</b>Lewati {num(duel.dist)} m · {AREAS[duel.area].name} · {duel.rule ? <>aturan {RULES[duel.rule].name}</> : <>{DIFFICULTY[duel.difficulty].name} · kemampuan {ABILITIES[duel.ability].name}</>}</p>
                    <button className="btn price" onClick={() => start(duel)}>Terima</button>
                    <button className="round" aria-label="Tolak tantangan" onClick={() => { audio.current.play('click'); setDuel(null); clearDuelUrl(); }}><Icon n="close" /></button>
                  </section>
                ) : <div className="best"><b className="lv">Lv {lv.level}</b><span>{lv.title}<Bar v={lv.into} max={lv.need} /></span><span className="rec">Terjauh <b>{num(save.best.dist)} m</b></span></div>}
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
                <button className="btn main play" onClick={() => start()}><Icon n="play" />Mulai Lari</button>
                <nav>
                  <button className="btn" onClick={() => open('toko')}><Icon n="shirt" />Toko</button>
                  <button className="btn" onClick={() => open('peti')}><Icon n="chest" />Peti</button>
                  <button className="btn" onClick={() => open('album')}><Icon n="album" />Album{badge.album > 0 && <i>{badge.album}</i>}</button>
                  <button className="btn" onClick={() => open('misi')}><Icon n="list" />Misi{badge.misi > 0 && <i>{badge.misi}</i>}</button>
                  <button className="btn" onClick={() => open('prestasi')}><Icon n="cup" />Prestasi{badge.prestasi > 0 && <i>{badge.prestasi}</i>}</button>
                </nav>
                {!saved && <p className="warn">Browser memblokir penyimpanan, jadi progres hilang saat halaman ditutup.</p>}
              </div>
            </>
          )}
          {panel === 'toko' && <Shop save={save} portrait={portrait} petPortrait={petPortrait} onBuy={(t, id) => { const next = buy(save, t, id); act(next, t === 'pet' && next.pet ? `pet-${id}` : 'buy'); }} onFeed={(id) => { act(feedPet(save, id), `pet-${id}`); eng.current.pet.hop(); }} onClose={() => open(null)} />}
          {panel === 'peti' && <Chest save={save} onOpen={chest} onWear={(id) => act(buy(save, 'outfit', id))} onClose={() => open(null)} />}
          {panel === 'harian' && <Daily save={save} onClaim={() => act(claimLogin(save), 'bonus')} onClose={() => open(null)} />}
          {panel === 'mingguan' && <Weekly save={save} onStart={() => start({ ...week })} onClaim={(i) => act(claimWeek(save, i), 'bonus')} onClose={() => open(null)} />}
          {panel === 'event' && <Events save={save} preview={preview} onPreview={(id) => { audio.current.play('click'); setPreview(id); }} onClaim={(id) => act(claimEvent(save, id), 'bonus')} onClose={() => open(null)} />}
          {panel === 'album' && <Album save={save} sticker={sticker} onClaim={(a) => act(claimPage(save, a), 'bonus')} onClose={() => open(null)} />}
          {panel === 'misi' && <Missions save={save} onClaim={(id) => act(claimMission(save, id), 'bonus')} onClose={() => open(null)} />}
          {panel === 'prestasi' && <Achievements save={save} onClaim={(id) => act(claimAchievement(save, id), 'bonus')} onClose={() => open(null)} />}
          {panel === 'atur' && <Settings save={save} onSet={(k, v) => act({ ...save, settings: { ...save.settings, [k]: v } }, 'click')} onFilm={() => playFilm(true)} onClose={() => open(null)} />}
        </div>
      )}

      {film && <Pembuka film={film} onStart={() => { eng.current.film.begin(); setFilm({ step: 'awal' }); }} onSkip={() => eng.current.endFilm()} />}
      {hud && !menu && !film && phase !== 'over' && (
        <div className={`ui hud ${hud.danger ? 'danger' : ''}`}>
          <div className="left">
            <div className="chip money"><Icon n="coin" />{rp(hud.money)}</div>
            <div className={`mult m${Math.min(5, hud.mult)}`}><b>×{hud.mult}</b><span><u style={{ width: `${hud.comboK * 100}%` }} /></span></div>
            {hud.chase !== null && <div className={`power chase ${hud.chase > 0.7 ? 'near' : ''}`}><Icon n="ghost" /><span><small>{hud.chase > 0.7 ? 'Dekat sekali!' : 'Kuntilanak'}</small><em><u style={{ width: `${hud.chase * 100}%` }} /></em></span></div>}
            {hud.ride && <div className="power ride"><Icon n="wheel" /><span><small>{hud.ride.name}</small><em><u style={{ width: `${hud.ride.k * 100}%` }} /></em></span></div>}
            {hud.lives > 0 && <div className="power life"><Icon n="heart" /><span><small>Tahan Banting</small></span></div>}
            {Object.entries(hud.active).map(([k, v]) => v > 0 && <div key={k} className={`power ${k}`}><Icon n={k} /><span><small>{POWER_NAME[k]}</small><em><u style={{ width: `${(v / hud.max[k]) * 100}%` }} /></em></span></div>)}
          </div>
          <div className="mid"><b>{num(hud.dist)}<small> m</small></b>{duelOn.current && <span className="target">{!duelOn.current.dist ? RULES[duelOn.current.rule].name : hud.dist > duelOn.current.dist ? 'Kamu unggul!' : `Target ${num(duelOn.current.dist)} m`}</span>}</div>
          <div className="right">
            <div className="score"><small>Skor</small><b>{num(hud.score)}</b></div>
            <button className="round" aria-label="Jeda" onClick={pause}><Icon n="pause" /></button>
          </div>
          {hud.boss && <div className="boss"><small><Icon n="horn" />{hud.boss.name}</small><em><u style={{ width: `${(1 - hud.boss.k) * 100}%` }} /></em></div>}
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

      {phase === 'offer' && offer && (
        <div className="ui over"><section className="card" role="dialog" aria-label="Bangkit lagi">
          <h2>Bangkit lagi?</h2>
          <p>{offer.dist < save.best.dist && save.best.dist - offer.dist <= 400 ? <b>Kurang {num(save.best.dist - offer.dist + 1)} m lagi untuk rekor baru!</b> : <>Kamu sudah lari <b>{num(offer.dist)} m</b> dan dapat <b>{rp(offer.money)}</b>.</>}</p>
          <button className="btn main" onClick={revive}><Icon n="heart" />Bangkit {rp(offer.price)}</button>
          <button className="btn" onClick={giveUp}>Selesai</button>
          <p>Cuma sekali tiap lari, dibayar uang game. Saldomu {rp(save.money)}{save.money < offer.price && ', kurangnya diambil dari uang lari ini'}.</p>
        </section></div>
      )}

      {phase === 'over' && result && (
        <div className="ui over"><section className="card" role="dialog" aria-label="Permainan selesai">
          <h2>{result.duel?.diff > 0 ? 'Kamu menang!' : result.records.money || result.records.dist ? 'Rekor baru!' : result.cause === 'fall' ? 'Yah, kejeblos!' : result.cause === 'caught' ? 'Ketangkap kunti!' : 'Aduh, nabrak!'}</h2>
          <div className="gain"><small>Uang terkumpul{result.records.money && <mark>Rekor</mark>}</small><b>{rp(result.money)}</b></div>
          <dl>
            <div><dt>Jarak{result.records.dist && <mark>Rekor</mark>}</dt><dd>{num(result.dist)} m</dd></div>
            <div><dt>Skor{result.records.score && <mark>Rekor</mark>}</dt><dd>{num(result.score)}</dd></div>
            <div><dt>Multiplier</dt><dd>×{result.maxMult}</dd></div>
          </dl>
          {result.duel && <p className="versus">{result.duel.diff > 0 ? `Unggul ${num(result.duel.diff)} m dari ${result.duel.name}` : `Kurang ${num(1 - result.duel.diff)} m lagi untuk mengalahkan ${result.duel.name}`}</p>}
          {result.weekly !== null && !result.duel && <p className="versus">{RULES[result.rule].name} · terbaik {num(save.week.best)} m</p>}
          <div className={`xp ${result.xp.to > result.xp.from ? 'up' : ''}`}><b className="lv">Lv {lv.level}</b><span>{result.xp.to > result.xp.from ? <>Naik level! +{rp(result.xp.prize)}</> : lv.title}<Bar v={lv.into} max={lv.need} /></span><small>+{num(result.xp.gain)} XP</small></div>
          {result.stiker.length > 0 && <p className="versus">Stiker baru: {result.stiker.map((id) => stickerOf(id).name).join(', ')}</p>}
          <p className="saldo">Saldo {rp(save.money)} · Rekor uang {rp(save.best.money)}</p>
          <button className="btn main" onClick={() => start(duelOn.current)}><Icon n="again" />{result.duel && result.duel.diff <= 0 ? 'Coba Lagi' : 'Lari Lagi'}</button>
          <div className="two"><button className="btn price" onClick={() => { audio.current.play('click'); setSharing(true); }}><Icon n="share" />Pamerkan</button>
          <button className="btn" onClick={quit}><Icon n="home" />Menu{missions > 0 && <i>{missions}</i>}</button></div>
        </section></div>
      )}
      {phase === 'over' && result && sharing && <Share result={result} xp={save.xp} name={save.name} photo={() => eng.current.photo(1080, 1350)} onName={(name) => update({ ...saveRef.current, name })} onClose={() => { audio.current.play('click'); setSharing(false); }} />}
    </>
  );
}
