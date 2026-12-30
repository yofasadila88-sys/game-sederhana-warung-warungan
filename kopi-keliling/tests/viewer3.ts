import * as T from 'three'; import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'; import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js'; import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {Rig} from '../src/engine/rig'; import {makeClips,ridePose} from '../src/engine/clips'; import {NpcFactory} from '../src/engine/npcMesh'; import {LOOKS} from '../src/data/looks'; import {dress} from '../src/engine/materials'; import world from '../src/data/world.json';
const q=new URLSearchParams(location.search); const W=innerWidth,H=innerHeight;
const r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});r.setSize(W,H);r.toneMapping=T.ACESFilmicToneMapping;document.body.append(r.domElement);
const s=new T.Scene();s.background=new T.Color(0xaec6dc);s.environment=new T.PMREMGenerator(r).fromScene(new RoomEnvironment()).texture;s.environmentIntensity=.6;const d=new T.DirectionalLight(0xffe8c8,2.2);d.position.set(2,4,5);s.add(d);s.add(new T.GridHelper(4,8));
const L=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder); const [e,n]=await Promise.all([L.loadAsync('/public/models/'+(q.get('egi')||'egi')+'.glb'),L.loadAsync('/public/models/npc.glb')]);
let sk!:T.SkinnedMesh; e.scene.traverse(o=>{o.frustumCulled=false;const m=o as T.SkinnedMesh;if(m.isSkinnedMesh){sk=sk||m;m.morphTargetInfluences?.fill(0)}}); const rig=new Rig(sk.skeleton); const clips=[...e.animations.map(c=>{c.tracks=c.tracks.filter(t=>!t.name.includes('morph'));return c}),...makeClips(rig)];
const F=new NpcFactory(n.scene,rig,sk.skeleton); s.add(e.scene); const acc=(q.get('acc')||'').split(',').filter(Boolean); for(const a of acc){const g=F.accessory(a,sk.skeleton,sk.bindMatrix);e.scene.add(g)}
let root:T.Object3D=e.scene; const who=q.get('npc'); const views=q.get('v')!.split(';'); const cols=+(q.get('cols')||views.length),rows=Math.ceil(views.length/cols);
F.build(LOOKS.pakrt);F.build(LOOKS.imam);await new Promise(r=>setTimeout(r,1500)); r.setScissorTest(true); let veh:T.Object3D|null=null;
if(q.get('veh')){const g=await L.loadAsync('/public/models/kendaraan.glb');dress(g.scene);veh=g.scene.getObjectByName(q.get('veh')!)!;s.add(veh);await new Promise(r=>setTimeout(r,1500))}
let npc=-1;
for(let i=0;i<views.length;i++){const [a,b,c,dd]=views[i].split(','); let mx:T.AnimationMixer; const yaw=(+(c||30))*Math.PI/180;
 if(who!=null){if(root!==e.scene)s.remove(root);e.scene.visible=false; const k=who==='all'?Object.keys(LOOKS)[i]:who; const o=F.build(LOOKS[k]);root=o.root;s.add(root)}
 mx=new T.AnimationMixer(root); if(a==='ride'){const v=(world as any).vehicles[q.get('veh')!];const {q:qq,hip}=rig.solve(ridePose(v,+b,0,0));root.traverse(o=>{if(qq[o.name])o.quaternion.copy(qq[o.name]);if(o.name==='hips')o.position.copy(hip)});const cr=veh!.getObjectByName(q.get('veh')+'_crank');if(cr)cr.rotation.x=+b}else{const cl=clips.find(x=>x.name===a); if(!cl){console.log('no clip',a);continue} mx.clipAction(cl).play();mx.setTime(+b*(+b<=1?cl.duration*.999:1));}
 const w=W/cols,h=H/rows,cam=new T.PerspectiveCamera(30,w/h,.05,50),D=+(dd||4.2); const cy=D<1.6?1.6:.9; cam.position.set(Math.sin(yaw)*D,cy+D*.12,Math.cos(yaw)*D);cam.lookAt(0,cy,0);const X=(i%cols)*w,Y=H-(Math.floor(i/cols)+1)*h;r.setViewport(X,Y,w,h);r.setScissor(X,Y,w,h);r.render(s,cam);mx.stopAllAction()}
(window as any).done=1;
