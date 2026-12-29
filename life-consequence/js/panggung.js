// Dua latar: studio gelap (showcase) dan area uji gerak yang polos. Belum ada map, sesuai batas Fase 1.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

function teksturLantai() {
  const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d');
  g.fillStyle = '#23242b'; g.fillRect(0, 0, 512, 512);
  g.strokeStyle = 'rgba(201,161,107,.20)'; g.lineWidth = 2; g.strokeRect(0, 0, 512, 512);
  g.strokeStyle = 'rgba(255,255,255,.035)'; g.lineWidth = 1.5;
  for (let i = 128; i < 512; i += 128) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 512); g.moveTo(0, i); g.lineTo(512, i); g.stroke(); }
  g.strokeStyle = 'rgba(201,161,107,.5)'; g.lineWidth = 3;
  for (const [x, y] of [[0, 0], [512, 0], [0, 512], [512, 512]]) { g.beginPath(); g.moveTo(x - 14, y); g.lineTo(x + 14, y); g.moveTo(x, y - 14); g.lineTo(x, y + 14); g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(60, 60); t.anisotropy = 8;
  return t;
}

export class Panggung {
  constructor(renderer, hemat) {
    this.adegan = new THREE.Scene();
    const pm = new THREE.PMREMGenerator(renderer);
    this.adegan.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; pm.dispose();

    // cahaya: kunci hangat, isi dingin, dua cahaya tepi supaya beskap hitam terpisah dari latar
    const kunci = this.kunci = new THREE.DirectionalLight(0xffecd6, 2.3);
    kunci.castShadow = true; kunci.shadow.mapSize.setScalar(hemat ? 1024 : 2048);
    Object.assign(kunci.shadow.camera, { left: -1.7, right: 1.7, top: 2.2, bottom: -1.6, near: 0.5, far: 12 }); kunci.shadow.bias = -0.0004; kunci.shadow.normalBias = 0.012; kunci.shadow.radius = 5;
    this.isi = new THREE.DirectionalLight(0xaebfe6, 0.55); this.tepiA = new THREE.DirectionalLight(0xbcd0ff, 3.0); this.tepiB = new THREE.DirectionalLight(0xffc98a, 2.2);
    this.grup = new THREE.Group(); this.grup.add(kunci, kunci.target, this.isi, this.isi.target, this.tepiA, this.tepiA.target, this.tepiB, this.tepiB.target); this.adegan.add(this.grup);
    kunci.position.set(-2.2, 3.9, 4.2); this.isi.position.set(3.5, 1.6, 3); this.tepiA.position.set(3.2, 2.8, -3.6); this.tepiB.position.set(-3.4, 2.2, -3);
    for (const l of [kunci, this.isi, this.tepiA, this.tepiB]) l.target.position.set(0, 1, 0);

    this.studio = this.#studio(); this.arena = this.#arena(); this.adegan.add(this.studio, this.arena);
  }

  #studio() {
    const g = new THREE.Group();
    const latar = new THREE.Mesh(new THREE.SphereGeometry(14, 40, 24), new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, fog: false,
      vertexShader: 'varying vec4 s;void main(){vec4 p=projectionMatrix*modelViewMatrix*vec4(position,1.);s=p;gl_Position=p;}',
      fragmentShader: `varying vec4 s;void main(){vec2 p=s.xy/s.w;float d=length((p-vec2(0.,.12))*vec2(.62,.9));vec3 c=mix(vec3(.040,.041,.058),vec3(.0032,.0035,.006),smoothstep(0.,1.05,d));
        float n=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);gl_FragColor=vec4(c+(n-.5)*.0016,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        }`
    }));
    latar.renderOrder = -1; g.add(latar);
    const hitam = new THREE.MeshStandardMaterial({ color: 0x0c0d12, roughness: 0.32, metalness: 0.35 }), emas = new THREE.MeshStandardMaterial({ color: 0xc9a16b, roughness: 0.3, metalness: 1 });
    const alas = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 0.96, 0.09, 96), hitam); alas.position.y = -0.045;
    const cincin = new THREE.Mesh(new THREE.TorusGeometry(0.915, 0.006, 10, 128).rotateX(Math.PI / 2), emas); cincin.position.y = -0.002;
    const lantai = new THREE.Mesh(new THREE.CircleGeometry(9, 64).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x07080b, roughness: 1, metalness: 0, transparent: true, alphaMap: radial() })); lantai.position.y = -0.09;
    for (const m of [alas, lantai]) m.receiveShadow = true;
    g.add(alas, cincin, lantai); return g;
  }

  #arena() {
    const g = new THREE.Group();
    const lantai = new THREE.Mesh(new THREE.PlaneGeometry(240, 240).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: teksturLantai(), roughness: 1, envMapIntensity: 0.35, color: 0x8d8d96 }));
    lantai.receiveShadow = true; g.add(lantai); g.visible = false; return g;
  }

  pilih(nama) {
    const s = nama === 'studio'; this.studio.visible = s; this.arena.visible = !s;
    this.adegan.environmentIntensity = s ? 0.32 : 0.55;
    this.adegan.background = s ? new THREE.Color(0x050508) : new THREE.Color(0x15161c); this.adegan.fog = s ? null : new THREE.Fog(0x15161c, 14, 52);
    this.tepiA.intensity = s ? 3.0 : 1.8; this.tepiB.intensity = s ? 2.2 : 1.2; this.grup.position.set(0, 0, 0);
  }
  ikuti(p) { this.grup.position.set(p.x, 0, p.z); }
}

function radial() {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), r = g.createRadialGradient(128, 128, 10, 128, 128, 128);
  r.addColorStop(0, '#fff'); r.addColorStop(0.35, '#999'); r.addColorStop(1, '#000'); g.fillStyle = r; g.fillRect(0, 0, 256, 256); return new THREE.CanvasTexture(c);
}
