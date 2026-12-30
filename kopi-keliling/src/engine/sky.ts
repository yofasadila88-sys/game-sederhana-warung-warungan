import * as THREE from 'three';
/** Langit, matahari, dan suasana cahaya sepanjang hari. */
interface K { t: number; top: string; hor: string; sun: string; si: number; hs: string; hg: string; hi: number; fog: string; ex: number; }
const K_: K[] = [
  { t: 0, top: '#070d22', hor: '#16233f', sun: '#8fa8dc', si: .42, hs: '#4a609a', hg: '#1d2130', hi: .55, fog: '#141d33', ex: 1.05 },
  { t: 4.4, top: '#0d1738', hor: '#33365f', sun: '#93a6dc', si: .42, hs: '#5668a4', hg: '#262536', hi: .6, fog: '#262b4a', ex: 1.05 },
  { t: 5.35, top: '#3f4f94', hor: '#e89c86', sun: '#ffb48a', si: .7, hs: '#a493cb', hg: '#5b4a4a', hi: .95, fog: '#b99bb0', ex: 1.05 },
  { t: 6.1, top: '#5d86c8', hor: '#ffc79a', sun: '#ffc489', si: 2.5, hs: '#b9b8e0', hg: '#75614f', hi: 1.0, fog: '#d8c0bd', ex: 1.0 },
  { t: 8, top: '#3f86d2', hor: '#cfe3f0', sun: '#ffe6bf', si: 3.5, hs: '#c3d9f2', hg: '#8a7a60', hi: 1.05, fog: '#c9dbe8', ex: .98 },
  { t: 12, top: '#2f7bd0', hor: '#c4e0f2', sun: '#fff5e0', si: 4.0, hs: '#cfe2f6', hg: '#93846a', hi: 1.1, fog: '#c6dcea', ex: .95 },
  { t: 15.5, top: '#3b82cc', hor: '#d9e2e6', sun: '#ffe9c4', si: 3.7, hs: '#c9dcee', hg: '#8f7c60', hi: 1.05, fog: '#ccd9e0', ex: .98 },
  { t: 17.2, top: '#4a6fb0', hor: '#ffbe7e', sun: '#ffb066', si: 2.9, hs: '#c4b2cf', hg: '#80624c', hi: .95, fog: '#dcb6a0', ex: 1.02 },
  { t: 18.1, top: '#2b3570', hor: '#e8805e', sun: '#ff8f5a', si: .8, hs: '#8b7bb4', hg: '#4d3d44', hi: .8, fog: '#94708c', ex: 1.05 },
  { t: 19, top: '#0c1532', hor: '#2c3358', sun: '#8ea6dc', si: .42, hs: '#51639c', hg: '#232433', hi: .6, fog: '#1f2742', ex: 1.05 },
  { t: 24, top: '#070d22', hor: '#16233f', sun: '#8fa8dc', si: .42, hs: '#4a609a', hg: '#1d2130', hi: .55, fog: '#141d33', ex: 1.05 }];
const c1 = new THREE.Color(), c2 = new THREE.Color(); const lc = (a: string, b: string, t: number, o: THREE.Color) => o.copy(c1.set(a)).lerp(c2.set(b), t);
export class Sky {
  dome: THREE.Mesh; sun = new THREE.DirectionalLight('#fff', 3); hemi = new THREE.HemisphereLight('#fff', '#888', 1); fog = new THREE.Fog('#ccd', 45, 150); night = 0; exposure = 1; /** pengali jarak pandang wilayah terbuka */ jauh = 1; private u: Record<string, THREE.IUniform>; private env: THREE.WebGLRenderTarget | null = null; private envT = -99; private pm: THREE.PMREMGenerator; private envScene = new THREE.Scene(); cloud = 0; dir = new THREE.Vector3();
  constructor(private scene: THREE.Scene, r: THREE.WebGLRenderer) {
    this.u = { top: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, sunC: { value: new THREE.Color() }, sunD: { value: new THREE.Vector3(0, 1, 0) }, time: { value: 0 }, night: { value: 0 }, cloud: { value: 0 } };
    this.dome = new THREE.Mesh(new THREE.SphereGeometry(300, 32, 20), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: this.u, vertexShader: 'varying vec3 d;void main(){d=normalize(position);vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.);gl_Position=p.xyww;}',
      fragmentShader: `varying vec3 d;uniform vec3 top,hor,sunC,sunD;uniform float time,night,cloud;
      float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);} float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
      float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*n(p);p=p*2.03+7.1;a*=.5;}return s;}
      void main(){vec3 v=normalize(d);float y=max(v.y,0.);vec3 c=mix(hor,top,pow(smoothstep(-.02,.62,v.y),.62));float s=max(dot(v,sunD),0.);
      c+=sunC*(pow(s,9.)*.16+pow(s,90.)*.35)*(1.-night*.75)*(1.-cloud*.7); c+=sunC*smoothstep(.9994,.9997,s)*mix(3.,1.1,night)*(1.-cloud);
      if(v.y>.015){vec2 q=v.xz/(v.y+.14)*1.25+time*.004;float k=smoothstep(mix(.5,.26,cloud),mix(.82,.62,cloud),fb(q));vec3 cc=mix(mix(vec3(1.),hor*1.08,.35)*mix(1.,.72,cloud),mix(hor,top,.4)*1.5,night);c=mix(c,cc,k*.78*smoothstep(.015,.2,v.y));
      vec2 g=v.xz/(v.y+.4)*70.;float st=step(.9965,h(floor(g)))*smoothstep(.42,.1,length(fract(g)-.5));c+=st*night*.8*(1.-k)*smoothstep(.05,.3,v.y);}
      gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }` })); this.dome.frustumCulled = false; this.dome.renderOrder = -10; scene.add(this.dome, this.sun, this.sun.target, this.hemi); scene.fog = this.fog; this.pm = new THREE.PMREMGenerator(r);
    this.sun.shadow.bias = -.0005; this.sun.shadow.normalBias = .035;
  }
  setShadow(on: number, size: number, range: number) { this.sun.castShadow = on > 0; const s = this.sun.shadow; if (s.mapSize.x !== size) { s.mapSize.set(size, size); s.map?.dispose(); (s as any).map = null; } const k = s.camera; k.left = k.bottom = -range; k.right = k.top = range; k.near = 1; k.far = 110; k.updateProjectionMatrix(); this.range = range; }
  private range = 24;
  update(min: number, weather: string, focus: THREE.Vector3, dt: number, force = false) {
    const t = min / 60; let i = 0; while (i < K_.length - 2 && K_[i + 1].t <= t) i++; const a = K_[i], b = K_[i + 1], f = (t - a.t) / (b.t - a.t);
    const tg = weather === 'hujan' ? 1 : weather === 'berawan' ? .6 : 0; this.cloud += (tg - this.cloud) * (force ? 1 : Math.min(1, dt * .25)); const dim = 1 - this.cloud * .72;
    lc(a.top, b.top, f, this.u.top.value); lc(a.hor, b.hor, f, this.u.hor.value); if (this.cloud > 0) { const g = c1.set('#8b97a3').multiplyScalar(THREE.MathUtils.clamp((t < 12 ? t - 5 : 19 - t) / 2, .08, 1)); (this.u.top.value as THREE.Color).lerp(g, this.cloud * .7); (this.u.hor.value as THREE.Color).lerp(g.multiplyScalar(1.15), this.cloud * .6); }
    lc(a.sun, b.sun, f, this.sun.color); this.sun.intensity = (a.si + (b.si - a.si) * f) * dim; lc(a.hs, b.hs, f, this.hemi.color); lc(a.hg, b.hg, f, this.hemi.groundColor); this.hemi.intensity = (a.hi + (b.hi - a.hi) * f) * .9; lc(a.fog, b.fog, f, this.fog.color).lerp(c1.set('#8f9aa5').multiplyScalar(this.u.hor.value.r), this.cloud * .5); this.fog.near = 45 - 20 * this.cloud; this.fog.far = (150 - 50 * this.cloud) * this.jauh; this.exposure = a.ex + (b.ex - a.ex) * f;
    const day = t > 5.6 && t < 18.3; const p = day ? (t - 5.6) / 12.7 : (((t + 24 - 18.3) % 24) / 11.3); const el = Math.sin(p * Math.PI) * (day ? 1.12 : .95) + .09; this.dir.set(Math.cos(p * Math.PI) * 1.0, el, .62).normalize(); this.night = THREE.MathUtils.clamp(t < 12 ? (5.9 - t) / .9 : (t - 17.5) / .9, 0, 1); this.hemi.intensity *= 1 + this.night * 1.1; this.exposure *= 1 + this.night * .3;
    this.u.sunD.value.copy(this.dir); this.u.sunC.value.copy(this.sun.color); this.u.night.value = this.night; this.u.cloud.value = this.cloud; this.u.time.value += dt;
    // snap ke texel agar bayangan tidak bergetar
    const q = this.range * 2 / this.sun.shadow.mapSize.x * 4; const fx = Math.round(focus.x / q) * q, fz = Math.round(focus.z / q) * q; this.sun.target.position.set(fx, 0, fz); this.sun.position.set(fx, 0, fz).addScaledVector(this.dir, 55);
    if (force || Math.abs(min - this.envT) > 25) { this.envT = min; const old = this.env; this.scene.remove(this.dome); this.envScene.add(this.dome); this.env = this.pm.fromScene(this.envScene, .03, .1, 400); this.envScene.remove(this.dome); this.scene.add(this.dome); this.scene.environment = this.env.texture; this.scene.environmentIntensity = .55; old?.dispose(); }
  }
}
