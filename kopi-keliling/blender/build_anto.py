"""Anto: ubah assets-src/Anto.blend (tanpa rig, rambut helai) menjadi blender/out/anto.glb siap gerak.
Wajah, polo, kacamata, dan tas tidak diubah: hanya dirampingkan, tekstur dipanggang, lalu dipasangi bobot tulang.
Pakai: python -I blender/build_anto.py [ukuran_tekstur]"""
import bpy, os, sys, json, math, numpy as np
from mathutils import Matrix, Vector
from scipy.spatial import cKDTree
from scipy.ndimage import gaussian_filter
from skimage.measure import marching_cubes
HERE=os.path.dirname(os.path.abspath(__file__)); ROOT=os.path.join(HERE,'..'); SIZE=int(sys.argv[-1]) if sys.argv[-1].isdigit() else 1024
J={k:np.array(v) for k,v in json.load(open(os.path.join(HERE,'rest_joints.json'))).items()}
EYE=1.6744
sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
to3=lambda a:np.stack([a[:,0],a[:,2],-a[:,1]],1); toB=lambda a:np.stack([a[:,0],-a[:,2],a[:,1]],1)
def co(m): a=np.empty(len(m.vertices)*3,np.float32); m.vertices.foreach_get('co',a); return a.reshape(-1,3).astype(float)
def setco(m,a): m.vertices.foreach_set('co',a.astype(np.float32).ravel()); m.update()
# ---------- 1. tangan Egi sebagai acuan sendi jari ----------
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=os.path.join(ROOT,'assets-src','Egi_Kasual.glb'))
HB=[b for b in J if b.endswith('_L') and b.split('_')[0].rstrip('123') in('hand','index','middle','ring','pinky','thumb')]; egi=[];egw=[]
for o in bpy.data.objects:
    if o.type!='MESH' or not o.vertex_groups: continue
    ix={g.index:g.name for g in o.vertex_groups}; c=to3(np.array([o.matrix_world@v.co for v in o.data.vertices]))
    for v,p in zip(o.data.vertices,c):
        w=np.zeros(len(HB)); 
        for g in v.groups:
            n=ix.get(g.group)
            if n in HB: w[HB.index(n)]+=g.weight
        if w.sum()>.6: egi.append(p); egw.append(w/w.sum())
egi=np.array(egi); egw=np.array(egw); print('acuan tangan',len(egi))
# ---------- 2. baca Anto, ringankan ----------
bpy.ops.wm.open_mainfile(filepath=os.path.join(ROOT,'assets-src','Anto.blend'),use_scripts=False,load_ui=False)
O=bpy.data.objects; sol=O['Sol']; z0=min((sol.matrix_world@v.co).z for v in sol.data.vertices); K=EYE/(O['helper-l-eye'].location.z-z0)
hair={}
for n in ('Rambut','Jenggot','Kumis','Alis'):
    d=O[n].data; p=np.empty(len(d.points)*3,np.float32); d.points.foreach_get('position',p); hair[n]=((p.reshape(-1,3)-[0,0,z0])*K,len(d.curves))
#   nama: (jenis bobot, target segitiga, level subsurf, skala tekstur)
SPEC={'Kepala':('kepala',11000,None,3.2),'helper-l-eye':('kepala',500,None,2.2),'helper-r-eye':('kepala',500,None,2.2),'Baju polo':('badan',6500,1,.8),'Kerah':('kerah',900,1,.8),'Plaket':('badan',200,None,.6),'Kancing':('badan',60,None,.4),'Kancing.001':('badan',60,None,.4),'Logo':('badan',874,None,1.4),
 'Lengan':('lengan',7800,0,1),'Celana':('celana',4600,1,.8),'Gesper':('badan',200,None,.4),'Sepatu':('kaki',900,None,.8),'Sepatu.001':('kaki',900,None,.8),'Sol':('kaki',200,None,.4),'Sol.001':('kaki',200,None,.4),'Tas':('tas',300,None,.6),'Tali tas':('tali',900,None,.5),
 'Lensa0':('kepala',420,None,.3),'Lensa1':('kepala',420,None,.3),'Gagang':('kepala',160,None,.3),'Gagang.001':('kepala',160,None,.3),'Jembatan':('kepala',60,None,.3)}
parts=[]
for n,(kind,tri,sub,uvs) in SPEC.items():
    o=O[n]
    for m in list(o.modifiers):
        if m.type=='SUBSURF' and sub is not None: m.levels=m.render_levels=sub
        if m.type=='SOLIDIFY' and n in('Baju polo','Celana'): o.modifiers.remove(m)
    if o.type=='CURVE': o.data.resolution_u=min(o.data.resolution_u,5); o.data.bevel_resolution=min(o.data.bevel_resolution,2)
    dg=bpy.context.evaluated_depsgraph_get(); dg.update(); me=bpy.data.meshes.new_from_object(o.evaluated_get(dg),preserve_all_data_layers=True,depsgraph=dg); me.transform(o.matrix_world); q=bpy.data.objects.new('p_'+n,me); bpy.context.scene.collection.objects.link(q); q['kind']=kind; q['uvs']=uvs
    nt=sum(len(p.vertices)-2 for p in me.polygons)
    if nt>tri*1.05:
        md=q.modifiers.new('d','DECIMATE'); md.ratio=tri/nt; dg=bpy.context.evaluated_depsgraph_get(); m2=bpy.data.meshes.new_from_object(q.evaluated_get(dg),preserve_all_data_layers=True,depsgraph=dg); q.modifiers.clear(); q.data=m2
    for p in q.data.polygons: p.use_smooth=n not in('Tas',)
    parts.append(q)
for o in list(O):
    if o not in parts: bpy.data.objects.remove(o)
print('segitiga',sum(sum(len(p.vertices)-2 for p in q.data.polygons) for q in parts))
# ---------- 3. UV atlas & panggang warna ----------
bpy.ops.object.select_all(action='DESELECT')
for q in parts:
    u=q.data.uv_layers.new(name='atlas'); q.data.uv_layers.active=u; q.select_set(True); bpy.context.view_layer.objects.active=q
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=math.radians(70),island_margin=.0,area_weight=.3); bpy.ops.uv.average_islands_scale(); bpy.ops.object.mode_set(mode='OBJECT')
for q in parts:
    l=q.data.uv_layers['atlas'].data; a=np.empty(len(l)*2,np.float32); l.foreach_get('uv',a); l.foreach_set('uv',a*q['uvs'])
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.select_all(action='SELECT'); bpy.ops.uv.pack_islands(rotate=True,scale=True,margin=.004); bpy.ops.object.mode_set(mode='OBJECT')
img=bpy.data.images.new('anto',SIZE*2,SIZE*2); posi=bpy.data.images.new('pos',SIZE*2,SIZE*2,float_buffer=True); posi.colorspace_settings.name='Non-Color'
mats={m for q in parts for m in q.data.materials if m}; em={}
for m in mats:
    nt=m.node_tree; pr=next(x for x in nt.nodes if x.type=='BSDF_PRINCIPLED'); out=next(x for x in nt.nodes if x.type=='OUTPUT_MATERIAL' and x.is_active_output); e=nt.nodes.new('ShaderNodeEmission'); i=pr.inputs['Base Color']
    if i.is_linked: nt.links.new(i.links[0].from_socket,e.inputs[0]); src=i.links[0].from_socket
    else: e.inputs[0].default_value=i.default_value; src=None
    al=pr.inputs['Alpha']
    if al.is_linked: # bordir logo: latar transparan diganti warna polo
        mx=nt.nodes.new('ShaderNodeMixRGB'); nt.links.new(al.links[0].from_socket,mx.inputs[0]); mx.inputs[1].default_value=(.009,.013,.038,1); mx.inputs[2].default_value=i.default_value
        if src: nt.links.new(src,mx.inputs[2])
        nt.links.new(mx.outputs[0],e.inputs[0])
    nt.links.new(e.outputs[0],out.inputs[0]); t=nt.nodes.new('ShaderNodeTexImage'); t.image=img; nt.nodes.active=t; em[m]=(nt,e,t)
s=bpy.context.scene; s.render.engine='CYCLES'; s.cycles.device='CPU'; s.cycles.samples=4; s.render.bake.margin=8; s.render.bake.use_clear=True
bpy.ops.object.bake(type='EMIT')
for nt,e,t in em.values():
    g=nt.nodes.new('ShaderNodeNewGeometry'); nt.links.new(g.outputs['Position'],e.inputs[0]); t.image=posi
a=np.array([0,0,0]); 
# posisi bisa negatif: geser +1
for nt,e,t in em.values():
    v=nt.nodes.new('ShaderNodeVectorMath'); v.operation='ADD'; v.inputs[1].default_value=(1,1,1); g=next(x for x in nt.nodes if x.type=='NEW_GEOMETRY' and x.outputs['Position'].is_linked and x.outputs['Position'].links[0].to_node==e); nt.links.new(g.outputs['Position'],v.inputs[0]); nt.links.new(v.outputs[0],e.inputs[0])
bpy.ops.object.bake(type='EMIT')
W=SIZE*2; rgb=np.empty(W*W*4,np.float32); img.pixels.foreach_get(rgb); rgb=rgb.reshape(-1,4); pp=np.empty(W*W*4,np.float32); posi.pixels.foreach_get(pp); pp=(pp.reshape(-1,4)[:,:3]-1-[0,0,z0])*K
# alis, kumis, jenggot, dan dasar rambut digambar ke kulit
mk=np.where(pp[:,2]>1.5)[0]
for n,r,k,mx in (('Alis',.003,9,.4),('Kumis',.005,30,.16),('Jenggot',.0042,16,.55)):
    P=hair[n][0]; c=cKDTree(P).query_ball_point(pp[mk],r,return_length=True); al=np.clip(c/k,0,1)*mx; rgb[mk,:3]=rgb[mk,:3]*(1-al[:,None])+np.array([.055,.04,.034])*al[:,None]
c=cKDTree(hair['Rambut'][0][::3]).query(pp[mk],distance_upper_bound=.02)[0]; al=sm(.0075,.002,c)*.93; rgb[mk,:3]=rgb[mk,:3]*(1-al[:,None])+np.array([.05,.038,.033])*al[:,None]
rgb[:,3]=1; img.pixels.foreach_set(rgb.ravel()); img.scale(SIZE,SIZE); img.filepath_raw=os.path.join(HERE,'out','anto.png'); img.file_format='PNG'; img.save(); img.pack()
# ---------- 4. rambut: massa + helai luar ----------
P,nc=hair['Rambut']; n=len(P)//nc; S=P.reshape(nc,n,3); q=[S[:,i]*(1-t)+S[:,i+1]*t for i in range(n-1) for t in(0,.34,.67)]; Q=np.concatenate(q); h=.0024; lo=Q.min(0)-.02; dim=np.ceil((Q.max(0)+.02-lo)/h).astype(int); G=np.zeros(dim,np.float32); np.add.at(G,tuple(((Q-lo)/h).astype(int).T),1); G=gaussian_filter(np.minimum(G,3),1.7); v,f,_,_=marching_cubes(G,.32); v=v*h+lo; me=bpy.data.meshes.new('rambut'); me.from_pydata(v.tolist(),[],f[:,::-1].tolist()); rb=bpy.data.objects.new('rambut',me); s.collection.objects.link(rb)
md=rb.modifiers.new('d','DECIMATE'); md.ratio=min(1,5200/len(f)); dg=bpy.context.evaluated_depsgraph_get(); me=bpy.data.meshes.new_from_object(rb.evaluated_get(dg)); hv=co(me); hf=[tuple(p.vertices) for p in me.polygons]
rng=np.random.default_rng(4); C=np.array([0,-.035,1.66]); tip=np.linalg.norm(S[:,-1]-C,axis=1); order=np.argsort(-(tip+rng.random(nc)*.03))[:9000]; pick_=[];T=None
for i in rng.permutation(order):
    if T is None or np.min(np.linalg.norm(T-S[i,-1],axis=1))>.0062: pick_.append(i); T=S[pick_,-1]
    if len(pick_)>=620: break
vv=hv.tolist(); ff=list(hf)
for i in pick_:
    c=S[i][[n//3,2*n//3,n-1]]; o=c[-1]-C; o/=np.linalg.norm(o); d=c[-1]-c[0]; w=np.cross(d,o); w/=np.linalg.norm(w)+1e-9; b=len(vv); c=c+o*.0015
    vv+= [list(c[0]-w*.0034),list(c[0]+w*.0034),list(c[1]-w*.003),list(c[1]+w*.003),list(c[2]+(d/np.linalg.norm(d))*.004)]; ff+=[(b,b+1,b+3,b+2),(b+2,b+3,b+4)]
me=bpy.data.meshes.new('rambut'); me.from_pydata(vv,[],ff); me.polygons.foreach_set('use_smooth',[True]*len(me.polygons)); rb.modifiers.clear(); rb.data=me; print('rambut tri',sum(len(x)-2 for x in ff),'helai',len(pick_))
# ---------- 5. sendi Anto lewat pencocokan tangan ----------
for q in parts: setco(q.data,(co(q.data)-[0,0,z0])*K)
A=to3(co(next(q for q in parts if q['kind']=='lengan').data)); AH=A[(A[:,0]>0)&(A[:,1]<1.0)]
def rigid(X,Y): cx,cy=X.mean(0),Y.mean(0); U,_,Vt=np.linalg.svd((X-cx).T@(Y-cy)); R=Vt.T@np.diag([1,1,np.linalg.det(Vt.T@U.T)])@U.T; return R,cy-R@cx
best=None; tA=cKDTree(AH); hL=J['hand_L']
def basis(d,p): x=d/np.linalg.norm(d); y=p-x*(p@x); y/=np.linalg.norm(y); return np.stack([x,y,np.cross(x,y)],1)
d0=J['middle1_L']-hL; t0=J['thumb2_L']-hL
for ang in range(-60,61,30):
    d1=np.array([.03,-.15,.12]); t1=np.array([-.07,-.06,.02]); R=basis(d1,t1)@basis(d0,t0).T; r=math.radians(ang); ax=d1/np.linalg.norm(d1); Kx=np.array([[0,-ax[2],ax[1]],[ax[2],0,-ax[0]],[-ax[1],ax[0],0]]); R=(np.eye(3)+math.sin(r)*Kx+(1-math.cos(r))*Kx@Kx)@R; t=np.array([.245,.97,.2])-R@hL
    for it in range(80):
        X=egi@R.T+t; d,i=tA.query(X); ok=d<=np.quantile(d,.85); tX=cKDTree(X); lowA=AH[AH[:,1]<.95]; d2,i2=tX.query(lowA); ok2=d2<=np.quantile(d2,.85); R,t=rigid(np.concatenate([egi[ok],egi[i2[ok2]]]),np.concatenate([AH[i[ok]],lowA[ok2]]))
    e=tA.query(egi@R.T+t)[0].mean()+cKDTree(egi@R.T+t).query(lowA)[0].mean()
    if best is None or e<best[0]: best=(e,R,t)
e,RH,tH=best; wr=RH@hL+tH; print('cocok tangan galat mm',round(e*500,2),'pergelangan',wr.round(3))
sh=J['upperarm_L']; el0=J['forearm_L']; l1=np.linalg.norm(el0-sh); l2=np.linalg.norm(hL-el0); d=wr-sh; L=min(np.linalg.norm(d),(l1+l2)*.999); d/=np.linalg.norm(d); x=(l1*l1-l2*l2+L*L)/(2*L); hh=math.sqrt(max(0,l1*l1-x*x)); guess=np.array([.225,1.17,.0])-sh; p=guess-d*(guess@d); p/=np.linalg.norm(p); el=sh+d*x+p*hh; print('siku',el.round(3),'jarak',round(L,3),round(l1+l2,3))
def swing(a0,p0,a1,p1): return basis(a1,p1)@basis(a0,p0).T
ax0=(hL-sh)/np.linalg.norm(hL-sh); pole0=(el0-sh)-ax0*((el0-sh)@ax0); D={'upperarm_L':swing(el0-sh,pole0,el-sh,p),'forearm_L':swing(hL-el0,pole0,wr-el,p)}; Wp={'upperarm_L':sh,'forearm_L':el,'hand_L':wr}
for b in HB: D[b]=RH; Wp[b]=RH@J[b]+tH
shoe=to3(np.concatenate([co(q.data) for q in parts if q['kind']=='kaki'])); shoe=shoe[shoe[:,0]>0]; an=J['foot_L'].copy(); an[0]=(shoe[:,0].min()+shoe[:,0].max())/2; th=J['thigh_L']; kn0=J['shin_L']; an[2]=min(an[2],.0)
l1=np.linalg.norm(kn0-th); l2=np.linalg.norm(J['foot_L']-kn0); d=an-th; L=min(np.linalg.norm(d),(l1+l2)*.9995); d/=np.linalg.norm(d); x=(l1*l1-l2*l2+L*L)/(2*L); hh=math.sqrt(max(0,l1*l1-x*x)); z=np.array([0,0,1.]); pz=z-d*d[2]; pz/=np.linalg.norm(pz); kn=th+d*x+pz*hh; an=th+d*L; print('lutut',kn.round(3),'mata kaki',an.round(3),'acuan',J['foot_L'])
D['thigh_L']=swing(kn0-th,z,kn-th,pz); D['shin_L']=swing(J['foot_L']-kn0,z,an-kn,pz); D['foot_L']=D['toe_L']=np.eye(3); Wp.update(thigh_L=th,shin_L=kn,foot_L=an,toe_L=an+J['toe_L']-J['foot_L'])
F=np.diag([-1,1,1])
for b in list(D): r=b[:-1]+'R'; D[r]=F@D[b]@F; Wp[r]=F@Wp[b]
for b in J: D.setdefault(b,np.eye(3)); Wp.setdefault(b,J[b])
# ---------- 6. bobot ----------
B=[b for b in J if not b.startswith(('eye','kain'))]; bi={b:i for i,b in enumerate(B)}
hm=egi@RH.T+tH; tH_=cKDTree(hm)
def weights(X,N,kind,me):
    n=len(X); w=np.zeros((n,len(B))); s_=np.where(X[:,0]>=0,'L','R'); ax=np.abs(X[:,0]); y=X[:,1]; add=lambda b,v:w.__setitem__((slice(None),bi[b]),w[:,bi[b]]+v)
    side=lambda b,v:(add(b+'_L',v*(X[:,0]>=0)),add(b+'_R',v*(X[:,0]<0)))
    def spine(k=1.):
        ys=[('hips',.93),('spine1',1.05),('spine2',1.2),('spine3',1.36)]; rest=np.ones(n)
        for i in range(3):
            t=sm(ys[i][1],ys[i+1][1],y); 
            add(ys[i][0],(rest*(1-t))*k); rest=rest*t
        add('spine3',rest*k)
    def pelvis(k0,k1,mul,mx=.05):
        k=sm(k0,k1,y)*mul; m=sm(-mx,mx,X[:,0]); return k,m
    if kind=='kepala': t=sm(1.575,1.63,y); u=sm(1.49,1.56,y); add('head',t); add('neck',(1-t)*u); add('spine3',(1-t)*(1-u))
    elif kind=='rambut': add('head',1.)
    elif kind=='kerah': t=sm(1.5,1.57,y)*.35; add('neck',t); add('spine3',1-t)
    elif kind=='tas': add('hips',1.)
    elif kind=='tali': spine()
    elif kind=='celana':
        k,m=pelvis(1.0,.84,1.); up=y>.8; t=sm(kn[1]+.055,kn[1]-.055,y); h=sm(.12,.07,y)
        add('hips',np.where(up,1-k,0)); add('thigh_L',np.where(up,k*m,0)); add('thigh_R',np.where(up,k*(1-m),0)); side('thigh',np.where(up,0,1-t)); side('shin',np.where(up,0,t*(1-h*.5))); side('foot',np.where(up,0,t*h*.5))
    elif kind=='kaki': tz=an[2]+J['toe_L'][2]-J['foot_L'][2]; k=sm(tz-.03,tz+.012,X[:,2]); side('foot',1-k); side('toe',k)
    elif kind=='badan':
        # bagian lengan baju dipisah dari sisi badan memakai arah permukaan, lalu dihaluskan
        nx=N[:,0]*np.sign(X[:,0]); arm=np.where(ax>.186,1.,np.where((ax>.13)&(nx<-.25)&(y<1.4),1.,0.))*(y>1.12); arm=np.where(y>1.4,sm(.165,.225,ax),arm); E=np.array([e.vertices[:] for e in me.edges]); deg=np.bincount(E.ravel(),minlength=n)
        for _ in range(9): acc=np.bincount(E[:,0],arm[E[:,1]],n)+np.bincount(E[:,1],arm[E[:,0]],n); arm=.4*arm+.6*np.where(deg>0,acc/np.maximum(deg,1),arm)
        k,m=pelvis(1.0,.84,.9); spine(); w*=(1-arm)[:,None]; q=k*(1-arm); w*=(1-k*(1-arm))[:,None]; add('thigh_L',q*m); add('thigh_R',q*(1-m)); so=arm*sm(1.36,1.46,y)*.4; side('shoulder',so); side('upperarm',arm-so)
    elif kind=='lengan':
        Y=X.copy(); Y[:,0]=ax; a=(Y-el)@(wr-el)/((wr-el)@(wr-el)); t=sm(-.16,.18,a); h=sm(.86,1.04,a); side('upperarm',1-t); fore=t*(1-h); side('forearm',fore); d,i=tH_.query(Y,k=6); ww=1/(d+1e-4); ww/=ww.sum(1,keepdims=True); hw=(egw[i]*ww[:,:,None]).sum(1)
        for j,b in enumerate(HB): side(b[:-2],t*h*hw[:,j])
    o=np.argsort(-w,1)[:,4:]; np.put_along_axis(w,o,0,1); return w/w.sum(1,keepdims=True)
# ---------- 7. kembalikan ke pose dasar rangka, rakit ----------
arm=bpy.data.armatures.new('rig'); ro=bpy.data.objects.new('rig',arm); s.collection.objects.link(ro); bpy.context.view_layer.objects.active=ro; bpy.ops.object.mode_set(mode='EDIT')
for b in B: e_=arm.edit_bones.new(b); e_.head=toB(J[b][None])[0]; e_.tail=e_.head+Vector((0,0,.03))
bpy.ops.object.mode_set(mode='OBJECT')
mt=bpy.data.materials.new('anto'); mt.use_nodes=True; pr=next(x for x in mt.node_tree.nodes if x.type=='BSDF_PRINCIPLED'); ti=mt.node_tree.nodes.new('ShaderNodeTexImage'); ti.image=img; mt.node_tree.links.new(ti.outputs[0],pr.inputs['Base Color']); pr.inputs['Roughness'].default_value=.78
mh=bpy.data.materials.new('anto_rambut'); mh.use_nodes=True; pr=next(x for x in mh.node_tree.nodes if x.type=='BSDF_PRINCIPLED'); pr.inputs['Base Color'].default_value=(.016,.012,.011,1); pr.inputs['Roughness'].default_value=.62; mh.use_backface_culling=False
rb['kind']='rambut'
for q in parts+[rb]:
    me=q.data; X=to3(co(me)); N=np.empty(len(X)*3,np.float32); me.vertices.foreach_get('normal',N); N=to3(N.reshape(-1,3)); w=weights(X,N,q['kind'],me); Z=np.zeros_like(X)
    for b,i in bi.items():
        m=w[:,i]>0
        if m.any(): Z[m]+=w[m,i][:,None]*((X[m]-Wp[b])@D[b]+J[b])
    setco(me,toB(Z)); q.vertex_groups.clear()
    for b,i in bi.items():
        ids=np.where(w[:,i]>1e-4)[0]
        if len(ids):
            g=q.vertex_groups.new(name=b)
            for j in ids: g.add([int(j)],float(w[j,i]),'REPLACE')
    for u in [u.name for u in me.uv_layers if u.name!='atlas']: me.uv_layers.remove(me.uv_layers[u])
    me.materials.clear(); me.materials.append(mh if q is rb else mt); me.polygons.foreach_set('material_index',[0]*len(me.polygons))
bpy.ops.object.select_all(action='DESELECT')
for q in parts: q.select_set(True)
bpy.context.view_layer.objects.active=parts[0]; bpy.ops.object.join(); body=parts[0]; body.name='anto'
for q in (body,rb): md=q.modifiers.new('a','ARMATURE'); md.object=ro; q.parent=ro
bpy.ops.object.select_all(action='SELECT'); out=os.path.join(HERE,'out','anto.glb'); bpy.ops.export_scene.gltf(filepath=out,export_format='GLB',use_selection=True,export_animations=False,export_image_format='JPEG',export_jpeg_quality=92); print('selesai',out,os.path.getsize(out)//1024,'KB')
