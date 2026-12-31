import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js'; import { RenderPass } from 'three/addons/postprocessing/RenderPass.js'; import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js'; import { OutputPass } from 'three/addons/postprocessing/OutputPass.js'; import { SMAAPass } from 'three/addons/postprocessing/SMAAPass.js';
import type { Settings } from '../state/store'; import { setTextureQuality } from './materials'; import { Sky } from './sky';
/** Renderer dan tingkat kualitas grafis. */
export class Gfx {
  r: THREE.WebGLRenderer; scene = new THREE.Scene(); sky: Sky; private comp: EffectComposer | null = null; s!: Settings; private adapt = 1; private acc = 0; private fr = 0; fps = 60; detail = 1; onDetail: (d: number) => void = () => { }; lost = false; /** kartu grafis tidak pulih */ onLost: () => void = () => { }; alt: THREE.Scene | null = null; private resize = false;
  constructor(public canvas: HTMLCanvasElement, public cam: THREE.PerspectiveCamera) {
    this.r = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', stencil: false }); this.r.toneMapping = THREE.ACESFilmicToneMapping; this.r.shadowMap.type = THREE.PCFShadowMap; this.sky = new Sky(this.scene, this.r);
    canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); this.lost = true; setTimeout(() => { if (this.lost) this.onLost(); }, 6000); }); canvas.addEventListener('webglcontextrestored', () => { this.lost = false; if (this.s) this.apply(this.s); });
  }
  apply(s: Settings) {
    this.s = s; const hi = s.gfx === 'high' || s.gfx === 'ultra'; this.r.shadowMap.enabled = s.shadow > 0; this.sky.setShadow(s.shadow, s.shadow === 2 ? (s.gfx === 'ultra' ? 4096 : 2048) : 1024, s.shadow === 2 ? 26 : 18);
    setTextureQuality(s.gfx !== 'low', s.gfx === 'low' ? 2 : s.gfx === 'medium' ? 4 : 8); this.detail = { low: .35, medium: .65, high: 1, ultra: 1.3 }[s.gfx]; this.onDetail(this.detail); this.scene.traverse(o => { const m = (o as THREE.Mesh).material; if (m) (Array.isArray(m) ? m : [m]).forEach(x => x.needsUpdate = true); });
    this.comp?.dispose(); this.comp = null; if (hi) { const rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: s.gfx === 'ultra' ? 4 : 2 }); const c = this.comp = new EffectComposer(this.r, rt); c.addPass(new RenderPass(this.scene, this.cam)); c.addPass(new UnrealBloomPass(new THREE.Vector2(4, 4), .22, .55, .92)); c.addPass(new OutputPass()); if (s.gfx === 'ultra') c.addPass(new SMAAPass()); }
    this.adapt = 1; this.size();
  }
  size() { const w = innerWidth, h = innerHeight; const pr = Math.min(2.5, Math.max(.4, (this.s?.res ?? 1) * Math.min(devicePixelRatio || 1, 1.5) * this.adapt)); this.r.setPixelRatio(pr); this.r.setSize(w, h, false); this.comp?.setPixelRatio(pr); this.comp?.setSize(w, h); this.cam.aspect = w / h; this.cam.updateProjectionMatrix(); }
  render(dt: number) {
    if (this.lost) return; if (this.resize) { this.resize = false; this.size(); } this.r.toneMappingExposure = this.alt ? 1.1 : this.sky.exposure; if (this.alt) this.r.render(this.alt, this.cam); else if (this.comp) this.comp.render(dt); else this.r.render(this.scene, this.cam);
    this.acc += dt; this.fr++; if (this.acc > 2.5) { this.fps = this.fr / this.acc; this.acc = this.fr = 0; if (document.visibilityState === 'visible') { if (this.fps < 27 && this.adapt > .62) { this.adapt -= .12; this.resize = true; } else if (this.fps > 56 && this.adapt < 1) { this.adapt = Math.min(1, this.adapt + .06); this.resize = true; } } }
  }
  /** lepaskan bentuk dan tekstur dari kartu grafis; dikirim lagi sendiri saat terlihat kembali */
  lepas(...G: THREE.Object3D[]) { const g = new Set<THREE.BufferGeometry>(), t = new Set<THREE.Texture>(); for (const r of G) r.traverse(o => { const m = o as THREE.Mesh; if (m.geometry) g.add(m.geometry); if (m.material) for (const x of [m.material].flat()) for (const v of Object.values(x)) if ((v as THREE.Texture | null)?.isTexture) t.add(v as THREE.Texture); }); g.forEach(x => x.dispose()); t.forEach(x => x.dispose()); this.r.renderLists.dispose(); }
  /** foto dari kamera saat ini */
  snap(w = 480) { this.r.toneMappingExposure = this.sky.exposure; this.r.render(this.scene, this.cam); const c = document.createElement('canvas'), k = this.canvas.width / this.canvas.height; c.width = w; c.height = Math.round(w / k); c.getContext('2d')!.drawImage(this.canvas, 0, 0, c.width, c.height); return c.toDataURL('image/jpeg', .72); }
}
