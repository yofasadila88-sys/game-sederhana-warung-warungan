import * as T from 'three'; import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'; import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js'; import {dress} from '../src/engine/materials'; import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import '@fontsource/baloo-2/700.css';import '@fontsource/plus-jakarta-sans/700.css';
const q=new URLSearchParams(location.search); await Promise.all([document.fonts.load("700 20px 'Baloo 2'"),document.fonts.load("700 20px 'Plus Jakarta Sans'")]);
const views=q.get('v')!.split(';').map(v=>v.split(',').map(Number)); const W=innerWidth,H=innerHeight,n=views.length,cols=+(q.get('cols')||Math.ceil(Math.sqrt(n))),rows=Math.ceil(n/cols);
const r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});r.setSize(W,H);r.shadowMap.enabled=true;r.toneMapping=T.ACESFilmicToneMapping;document.body.append(r.domElement);
const s=new T.Scene();s.background=new T.Color(0xaec6dc);s.environment=new T.PMREMGenerator(r).fromScene(new RoomEnvironment()).texture;s.environmentIntensity=.55;
const d=new T.DirectionalLight(0xffe0b8,3);d.castShadow=true;d.shadow.mapSize.set(2048,2048);d.shadow.bias=-.0004;d.shadow.normalBias=.03;s.add(d,d.target);
for(const m of q.get('m')!.split(',')){const [f,only]=m.split(':');const g=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync('/public/models/'+f+'.glb');dress(g.scene,'ao_'+f);if(only){const ks=only.split('.');let x=0;for(const c of [...g.scene.children]){const k=ks.findIndex(k=>c.name===k||c.name.startsWith(k+'_'));if(k<0&&only!='*')g.scene.remove(c);else if(q.get('sp'))c.position.x=(only=='*'?g.scene.children.indexOf(c):k)*+q.get('sp')!}}s.add(g.scene);
 if(q.get('hide'))for(const h of q.get('hide')!.split(','))g.scene.traverse(o=>{if(o.name===h)o.visible=false})}
const gr=new T.Mesh(new T.PlaneGeometry(200,200),new T.MeshStandardMaterial({color:'#8d8578'}));gr.rotation.x=-Math.PI/2;gr.position.y=-.02;gr.receiveShadow=true;s.add(gr);
await new Promise(r=>setTimeout(r,2500)); r.setScissorTest(true);
views.forEach((v,i)=>{const w=W/cols,h=H/rows;const c=new T.PerspectiveCamera(v[6]||50,w/h,.05,300);c.position.set(v[0],v[1],v[2]);c.lookAt(v[3],v[4],v[5]);const R=Math.hypot(v[0]-v[3],v[2]-v[5])*1.2+3;d.position.set(v[3]+R*.6,v[4]+R,v[5]+R*.8);d.target.position.set(v[3],v[4],v[5]);const k=d.shadow.camera;k.left=k.bottom=-R;k.right=k.top=R;k.far=R*4;k.updateProjectionMatrix();const X=(i%cols)*w,Y=H-(Math.floor(i/cols)+1)*h;r.setViewport(X,Y,w,h);r.setScissor(X,Y,w,h);r.render(s,c)});
(window as any).done=1;
