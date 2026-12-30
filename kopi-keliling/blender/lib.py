"""Pustaka pemodelan Blender (bpy). Semua koordinat memakai sistem three.js: x timur, y atas, z selatan."""
import bpy, bmesh, math, json, os, random
from mathutils import Matrix, Vector
ROOT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'); MODELS=os.path.join(ROOT,'blender','out'); os.makedirs(MODELS,exist_ok=True)
pi=math.pi
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
COL=[]; FLOORS=[]; POINTS={}
def b(v): return (v[0],-v[2],v[1])
class M:
    """Pembangun mesh sederhana dengan transform stack, UV skala dunia, dan banyak material."""
    def __init__(s,name,origin=(0,0,0),parent=None): s.name=name;s.o=Vector(origin);s.parent=parent;s.v=[];s.f=[];s.uv=[];s.m=[];s.mats=[];s.T=[Matrix()];s.smooth=40
    def mat(s,n):
        if n not in s.mats: s.mats.append(n)
        return s.mats.index(n)
    def push(s,t=(0,0,0),r=(0,0,0),k=1):
        k=(k,k,k) if isinstance(k,(int,float)) else k
        m=Matrix.Translation(t)@Matrix.Rotation(r[1],4,'Y')@Matrix.Rotation(r[0],4,'X')@Matrix.Rotation(r[2],4,'Z')@Matrix.Diagonal((*k,1)); s.T.append(s.T[-1]@m); return s
    def pop(s): s.T.pop(); return s
    def __enter__(s): return s
    def __exit__(s,*a): s.pop()
    def face(s,pts,uvs,mat):
        T=s.T[-1]; i=len(s.v); s.v+= [T@Vector(p) for p in pts]; idx=list(range(i,i+len(pts))); u=list(uvs)
        if T.determinant()<0: idx.reverse(); u.reverse()
        s.f.append(idx); s.uv.append(u); s.m.append(s.mat(mat))
    def quad(s,a,b_,c,d,mat,uv=None): s.face([a,b_,c,d],uv or [(0,0),(1,0),(1,1),(0,1)],mat)
    def box(s,x0,y0,z0,x1,y1,z1,mat,bev=0,col=False,skip='',rot=False,mats=None):
        if x1<x0:x0,x1=x1,x0
        if y1<y0:y0,y1=y1,y0
        if z1<z0:z0,z1=z1,z0
        if col: s.collide(x0,z0,x1,z1,y0,y1)
        e=min(bev,(x1-x0)*.45,(y1-y0)*.45,(z1-z0)*.45); X=(x0,x1);Y=(y0,y1);Z=(z0,z1)
        def U(n,p):
            q=(p[2],p[1]) if n==0 else (p[0],p[2]) if n==1 else (p[0],p[1])
            return (q[1],q[0]) if rot else q
        defs={'E':(0,1,[(1,0,1),(1,0,0),(1,1,0),(1,1,1)]),'W':(0,-1,[(0,0,0),(0,0,1),(0,1,1),(0,1,0)]),'T':(1,1,[(0,1,1),(1,1,1),(1,1,0),(0,1,0)]),'B':(1,-1,[(0,0,0),(1,0,0),(1,0,1),(0,0,1)]),'S':(2,1,[(0,0,1),(1,0,1),(1,1,1),(0,1,1)]),'N':(2,-1,[(1,0,0),(0,0,0),(0,1,0),(1,1,0)])}
        F={}
        for k,(ax,sg,cs) in defs.items():
            P=[]
            for c in cs:
                p=[X[c[0]],Y[c[1]],Z[c[2]]]
                for a in range(3):
                    if a!=ax: p[a]+= e if c[a]==0 else -e
                P.append(tuple(p))
            F[k]=dict(zip(cs,P))
            if k not in skip: s.face(P,[U(ax,p) for p in P],(mats or {}).get(k,mat))
        if e>0:
            for a in range(3):
                o=[i for i in range(3) if i!=a]
                for u in(0,1):
                    for w in(0,1):
                        c0=[0]*3;c0[o[0]]=u;c0[o[1]]=w;c1=c0[:];c1[a]=1;c0=tuple(c0);c1=tuple(c1)
                        nm=lambda ax,v:{(0,1):'E',(0,0):'W',(1,1):'T',(1,0):'B',(2,1):'S',(2,0):'N'}[(ax,v)]
                        A=F[nm(o[0],u)];B=F[nm(o[1],w)]; q=[A[c0],A[c1],B[c1],B[c0]]
                        n=(Vector(q[1])-Vector(q[0])).cross(Vector(q[2])-Vector(q[0])); d=Vector([0,0,0]);d[o[0]]=u-.5;d[o[1]]=w-.5
                        if n.dot(d)<0:q.reverse()
                        s.face(q,[(p[o[0]]+p[a],p[o[1]]) for p in q],mat)
            for c in [(i,j,k) for i in(0,1) for j in(0,1) for k in(0,1)]:
                q=[F['EW'[1-c[0]]][c],F['TB'[1-c[1]]][c],F['SN'[1-c[2]]][c]]; n=(Vector(q[1])-Vector(q[0])).cross(Vector(q[2])-Vector(q[0]))
                if n.dot(Vector(c)-Vector((.5,.5,.5)))<0:q.reverse()
                s.face(q,[(p[0],p[1]) for p in q],mat)
        return s
    def collide(s,x0,z0,x1,z1,y0,y1):
        T=s.T[-1]; P=[T@Vector((x,y,z))+s.o for x in(x0,x1) for y in(y0,y1) for z in(z0,z1)]
        a=[min(p[i] for p in P) for i in range(3)]; c=[max(p[i] for p in P) for i in range(3)]
        COL.append([round(v,3) for v in (a[0],a[2],c[0],c[2],a[1],c[1])])
    def grid(s,rings,mat,closeu=True,capa=False,capb=False,uv=None):
        """rings: daftar ring titik; membuat permukaan loft."""
        n=len(rings[0]); L=0
        lens=[0]
        for i in range(1,len(rings)): lens.append(lens[-1]+(Vector(rings[i][0])-Vector(rings[i-1][0])).length)
        per=[0]
        big=max(rings,key=lambda r:sum((Vector(r[k])-Vector(r[k-1])).length for k in range(n)))
        for k in range(1,n+1): per.append(per[-1]+(Vector(big[k%n])-Vector(big[k-1])).length)
        for i in range(len(rings)-1):
            for k in range(n if closeu else n-1):
                k2=(k+1)%n; q=[rings[i][k],rings[i][k2],rings[i+1][k2],rings[i+1][k]]
                U=[(per[k],lens[i]),(per[k+1],lens[i]),(per[k+1],lens[i+1]),(per[k],lens[i+1])]
                if uv: U=[(a/per[-1]*uv[0],c/lens[-1]*uv[1]) for a,c in U]
                s.face(q,U,mat)
        if capa: s.face(list(reversed(rings[0])),[(p[0],p[2]) for p in reversed(rings[0])],mat)
        if capb: s.face(rings[-1],[(p[0],p[2]) for p in rings[-1]],mat)
        return s
    def lathe(s,prof,mat,n=16,arc=2*pi):
        """prof: [(r,y)] bawah ke atas, sumbu y."""
        k=n if arc>=2*pi-1e-6 else n+1
        R=[[(max(r,1e-4)*math.sin(-arc*i/n+pi),y,max(r,1e-4)*math.cos(-arc*i/n+pi)) for i in range(k)][::-1] for r,y in prof]
        return s.grid(R,mat,closeu=arc>=2*pi-1e-6)
    def cyl(s,x,y,z,r,h,mat,n=14,r2=None):
        r2=r if r2 is None else r2
        with s.push((x,y,z)): s.lathe([(0,0),(r,0),(r2,h),(0,h)],mat,n)
        return s
    def tube(s,pts,r,mat,n=8,cap=True,closed=False):
        P=[Vector(p) for p in pts]; R=[]; m=len(P); rr=r if isinstance(r,(list,tuple)) else [r]*m
        t0=(P[1]-P[0]).normalized(); up=Vector((0,1,0)) if abs(t0.y)<.9 else Vector((1,0,0)); nrm=(up-t0*up.dot(t0)).normalized()
        for i in range(m):
            a=P[(i-1)%m] if closed or i>0 else P[0]; c=P[(i+1)%m] if closed or i<m-1 else P[-1]; t=(c-a).normalized()
            nrm=(nrm-t*nrm.dot(t)).normalized(); bi=t.cross(nrm)
            R.append([tuple(P[i]+(nrm*math.cos(2*pi*k/n)+bi*math.sin(2*pi*k/n))*rr[i]) for k in range(n)])
        if closed: R.append(R[0])
        return s.grid(R,mat,capa=cap and not closed,capb=cap and not closed)
    def torus(s,R,r,mat,n=32,m=8,axis='x'):
        f={'x':lambda a:(0,math.cos(a)*R,math.sin(a)*R),'y':lambda a:(math.cos(a)*R,0,math.sin(a)*R),'z':lambda a:(math.cos(a)*R,math.sin(a)*R,0)}[axis]
        P=[f(2*pi*i/n) for i in range(n)]
        # ring dihitung langsung agar tertutup sempurna
        rings=[]
        ax={'x':Vector((1,0,0)),'y':Vector((0,1,0)),'z':Vector((0,0,1))}[axis]
        for p in P+[P[0]]:
            d=Vector(p).normalized(); rings.append([tuple(Vector(p)+(d*math.cos(2*pi*k/m)+ax*math.sin(2*pi*k/m))*r) for k in range(m)])
        t=(Vector(P[1])-Vector(P[0])); d=Vector(P[0]).normalized()
        if d.cross(ax).dot(t)<0: rings=[list(reversed(r_)) for r_ in rings]
        return s.grid(rings,mat)
    def ball(s,x,y,z,r,mat,n=14,m=10):
        k=(r,r,r) if isinstance(r,(int,float)) else r
        with s.push((x,y,z),k=k): s.lathe([(math.sin(pi*i/m),-math.cos(pi*i/m)) for i in range(m+1)],mat,n)
        return s
    def extrude(s,poly,z0,z1,mat,side=None):
        """poligon CCW pada bidang xy, ditarik sepanjang z."""
        s.face([(x,y,z1) for x,y in poly],poly,mat); s.face([(x,y,z0) for x,y in reversed(poly)],list(reversed(poly)),mat); L=0
        for i in range(len(poly)):
            a=poly[i];c=poly[(i+1)%len(poly)]; d=math.dist(a,c)
            s.face([(*a,z1),(*a,z0),(*c,z0),(*c,z1)],[(L,z1),(L,z0),(L+d,z0),(L+d,z1)],side or mat); L+=d
        return s
    def sign(s,x0,y0,z,x1,y1,mat): return s.quad((x0,y0,z),(x1,y0,z),(x1,y1,z),(x0,y1,z),mat)
    def build(s):
        me=bpy.data.meshes.new(s.name); me.from_pydata([b(v) for v in s.v],[],s.f)
        for n in s.mats: me.materials.append(getmat(n))
        me.polygons.foreach_set('material_index',s.m); uv=me.uv_layers.new(name='UVMap'); fl=[c for f in s.uv for c in f]; uv.data.foreach_set('uv',[c for p in fl for c in p])
        bm=bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-4); bmesh.ops.dissolve_degenerate(bm,edges=bm.edges,dist=1e-5); bm.to_mesh(me); bm.free()
        me.polygons.foreach_set('use_smooth',[True]*len(me.polygons)); me.set_sharp_from_angle(angle=math.radians(s.smooth))
        ob=bpy.data.objects.new(s.name,me); bpy.context.scene.collection.objects.link(ob); ob.location=b(s.o)
        if s.parent: ob.parent=s.parent; ob.matrix_parent_inverse=s.parent.matrix_world.inverted()
        bpy.context.view_layer.update(); return ob
def getmat(n):
    m=bpy.data.materials.get(n)
    if not m: m=bpy.data.materials.new(n); m.use_nodes=True; m.use_backface_culling=not n.startswith(('daun','kain_','kanopi','karpet'))
    return m
def empty(name,at=(0,0,0),parent=None):
    o=bpy.data.objects.new(name,None); bpy.context.scene.collection.objects.link(o); o.location=b(at)
    if parent: o.parent=parent
    bpy.context.view_layer.update(); return o
def bake_ao(objs,name,size=1024,dist=1.6,samples=40,extra=()):
    """UV kedua + AO dipanggang memakai Cycles; tiap objek dapat bagian pada atlas yang sama."""
    sc=bpy.context.scene; sc.render.engine='CYCLES'; sc.cycles.device='CPU'; sc.cycles.samples=samples; sc.cycles.use_denoising=False
    if not sc.world: sc.world=bpy.data.worlds.new('w')
    sc.world.light_settings.distance=dist
    img=bpy.data.images.new('ao_'+name,size,size); img.colorspace_settings.name='Non-Color'; img.generated_color=(.8,.8,.8,1)
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs:
        o.data.uv_layers.new(name='AO'); o.data.uv_layers.active=o.data.uv_layers['AO']; o.select_set(True)
    bpy.context.view_layer.objects.active=objs[0]
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=math.radians(60),island_margin=0.0025,area_weight=0.0); bpy.ops.object.mode_set(mode='OBJECT')
    nodes=[]
    for m in {m for o in objs for m in o.data.materials}:
        t=m.node_tree.nodes.new('ShaderNodeTexImage'); t.image=img; m.node_tree.nodes.active=t; nodes.append((m,t))
    bpy.ops.object.bake(type='AO',margin=10,margin_type='EXTEND',use_clear=False)
    for m,t in nodes: m.node_tree.nodes.remove(t)
    for o in objs: o.data.uv_layers.active=o.data.uv_layers['UVMap']; o.data.uv_layers['UVMap'].active_render=True
    import numpy as np
    from PIL import Image,ImageFilter
    a=np.empty(size*size*4,dtype='f4'); img.pixels.foreach_get(a); a=a.reshape(size,size,4)[::-1,:,0]
    # abaikan sisi yang tertutup total supaya tepi tidak menghitam
    im=Image.fromarray((np.clip(.12+a*1.02,0,1)*255).astype('uint8')).filter(ImageFilter.GaussianBlur(.8)); im.save(os.path.join(ROOT,'public','textures','ao_'+name+'.webp'),quality=80)
def export(name,objs=None):
    bpy.ops.object.select_all(action='DESELECT')
    for o in (objs or bpy.context.scene.objects): o.select_set(True)
    p=os.path.join(MODELS,name+'.glb')
    bpy.ops.export_scene.gltf(filepath=p,use_selection=True,export_yup=True,export_apply=False,export_animations=False,export_texcoords=True,export_normals=True,export_materials='EXPORT',export_image_format='NONE',export_extras=False)
    print('EXPORT',name,os.path.getsize(p)//1024,'KB',sum(len(o.data.polygons) for o in bpy.context.scene.objects if o.type=='MESH'))
def save_data(name):
    json.dump({'colliders':COL,'floors':FLOORS,'points':POINTS},open(os.path.join(ROOT,'blender','data_'+name+'.json'),'w'))
def wall(m,axis,p,a0,a1,h,t,mats,ops=(),y0=0,col=True):
    """Dinding lurus. axis 'x': membentang di x pada z=p. ops: [(awal,akhir,bawah,atas)]. mats=(sisi -, sisi +)."""
    def bx(u0,u1,v0,v1,sk):
        if u1-u0<1e-3 or v1-v0<1e-3:return
        if axis=='x': m.box(u0,v0,p-t/2,u1,v1,p+t/2,mats[0],col=col,mats={'S':mats[1]},skip=sk.replace('0','W').replace('1','E'))
        else: m.box(p-t/2,v0,u0,p+t/2,v1,u1,mats[0],col=col,mats={'E':mats[1]},skip=sk.replace('0','N').replace('1','S'))
    def jamb(u,v0,v1,s):
        q=[(u,v0,p-t/2),(u,v0,p+t/2),(u,v1,p+t/2),(u,v1,p-t/2)] if axis=='x' else [(p+t/2,v0,u),(p-t/2,v0,u),(p-t/2,v1,u),(p+t/2,v1,u)]
        if s>0:q.reverse()
        m.face(q,[(0,v0),(t,v0),(t,v1),(0,v1)],mats[1])
    c=a0; first=True
    for o0,o1,ob,ot in sorted(ops):
        bx(c,o0,y0,h,'BT1' if first else 'BT01'); first=False; jamb(o0,ob,ot,1); jamb(o1,ob,ot,-1); bx(o0,o1,y0,ob,'B01'); bx(o0,o1,ot,h,'T01'); c=o1
    bx(c,a1,y0,h,'BT' if first else 'BT0')
def frame(m,axis,p,a0,a1,y0,y1,d,mat,w=.08,door=False):
    def bx(u0,u1,v0,v1):
        if axis=='x': m.box(u0,v0,p-d/2,u1,v1,p+d/2,mat,.01)
        else: m.box(p-d/2,v0,u0,p+d/2,v1,u1,mat,.01)
    bx(a0,a0+w,y0,y1); bx(a1-w,a1,y0,y1); bx(a0,a1,y1-w,y1)
    if not door: bx(a0-.04,a1+.04,y0,y0+w)
def window(m,axis,p,a0,a1,y0,y1,d=.2,mat='kayu',mul=2,glass='kaca'):
    frame(m,axis,p,a0,a1,y0,y1,d,mat); w=(a1-a0)
    for i in range(1,mul):
        u=a0+w*i/mul
        if axis=='x': m.box(u-.03,y0,p-.04,u+.03,y1,p+.04,mat)
        else: m.box(p-.04,y0,u-.03,p+.04,y1,u+.03,mat)
    if axis=='x': m.box(a0,(y0+y1)*.5+.18,p-.03,a1,(y0+y1)*.5+.23,p+.03,mat); m.box(a0,y0,p-.008,a1,y1,p+.008,glass)
    else: m.box(p-.03,(y0+y1)*.5+.18,a0,p+.03,(y0+y1)*.5+.23,a1,mat); m.box(p-.008,y0,a0,p+.008,y1,a1,glass)
def door(name,x,z,w,h,y,mat='kayu',axis='x',parent=None,side=1):
    """Daun pintu dengan origin di engsel. Membuka lewat rotasi y."""
    m=M(name,(x,y,z),parent)
    if axis=='z': m.push(r=(0,-pi/2,0))
    s=side
    m.box(0,0,-.025,s*w,h,.025,mat,.006)
    for (a,c) in((.08,.46),(.54,.94)):
        for zz in(-.034,.034): m.box(s*w*.14,h*a,min(zz,0),s*w*.86,h*c,max(zz,0),'kayu_gelap',.012); m.box(s*w*.2,h*(a+.03),min(zz*1.3,0),s*w*.8,h*(c-.03),max(zz*1.3,0),mat,.012)
    for zz in(-.06,.06): m.ball(s*(w-.09),h*.47,zz,.028,'kuningan',10,6)
    return m.build()
def gable(m,x0,x1,zf,zb,ye,yr,mat='genteng',t=.1,trim='kayu',gablemat=None,wz=None):
    """Atap pelana, bubungan sejajar x. zf: ujung selatan, zb: ujung utara."""
    zr=(zf+zb)/2
    for z in(zf,zb):
        L=math.hypot(z-zr,yr-ye); n=1 if z>zr else -1
        q=[(x0,ye,z),(x1,ye,z),(x1,yr,zr),(x0,yr,zr)]; u=[(x0,0),(x1,0),(x1,L),(x0,L)]
        if n<0:q.reverse();u.reverse()
        m.face(q,u,mat); q2=[(p[0],p[1]-t,p[2]) for p in reversed(q)]; m.face(q2,[(p[0],p[2]) for p in q2],'papan')
        m.box(x0,ye-t-.08,z-.02,x1,ye+.015,z+.02,trim)
    for x in(x0,x1):
        for z in(zf,zb):
            q=[(x,ye-.16,z),(x,yr-.16,zr),(x,yr+.03,zr),(x,ye+.03,z)]; 
            for o in(-.03,.03):
                r=[(x+o,p[1],p[2]) for p in q]; f=(o>0)==(z>zr)
                m.face(r if not f else r[::-1],[(p[2],p[1]) for p in (r if not f else r[::-1])],trim)
            for i in range(4):
                a=q[i];c=q[(i+1)%4];g=[(x-.03,a[1],a[2]),(x+.03,a[1],a[2]),(x+.03,c[1],c[2]),(x-.03,c[1],c[2])]
                m.face(g if z>zr else g[::-1],[(0,0),(.06,0),(.06,1),(0,1)],trim)
    n=int((x1-x0)/.34)
    for i in range(n):
        x=x0+(x1-x0)*(i+.5)/n; w=(x1-x0)/n*.56
        R=[[(xx,yr-.05+math.sin(a)*rr,zr+math.cos(a)*rr*1.3) for a in [pi*k/6 for k in range(7)]] for xx,rr in((x-w,.1),(x+w,.125))]
        m.grid(R,mat+'_polos',closeu=False)
    if gablemat:
        z0,z1=wz
        for x,s in((x0+.55,-1),(x1-.55,1)):
            f=lambda z: yr-(abs(z-zr)/abs(zf-zr))*(yr-ye)-t
            p=[(x,ye-.1,z1),(x,ye-.1,z0),(x,f(z0),z0),(x,f(zr),zr),(x,f(z1),z1)]
            if s<0:p.reverse()
            m.face(p,[(q[2],q[1]) for q in p],gablemat)
def hip(m,x0,x1,z0,z1,ye,yr,mat='genteng',t=.1,trim='kayu',top=0):
    """Atap limas; top = panjang setengah bubungan (0 = tajug)."""
    cx,cz=(x0+x1)/2,(z0+z1)/2; w,d=x1-x0,z1-z0; k=max(0,(w-d)/2) if top is None else top
    A=[(x0,ye,z1),(x1,ye,z1),(x1,ye,z0),(x0,ye,z0)]; R=[(cx-k,yr,cz),(cx+k,yr,cz)]
    S=[(A[0],A[1],R[1],R[0]),(A[1],A[2],R[1]),(A[2],A[3],R[0],R[1]),(A[3],A[0],R[0])]
    for q in S:
        a,c=Vector(q[0]),Vector(q[1]); e=(c-a).normalized(); up=(Vector(q[2])-a); up=(up-e*up.dot(e)).normalized()
        q=[p for i,p in enumerate(q) if i==0 or p!=q[i-1]]
        m.face(q,[((Vector(p)-a).dot(e),(Vector(p)-a).dot(up)) for p in q],mat)
        q2=[(p[0],p[1]-t,p[2]) for p in reversed(q)]; m.face(q2,[(p[0],p[2]) for p in q2],'plester_putih')
    for i in range(4):
        a,c=A[i],A[(i+1)%4]; m.box(min(a[0],c[0])-.02,ye-t-.08,min(a[2],c[2])-.02,max(a[0],c[0])+.02,ye+.01,max(a[2],c[2])+.02,trim)
        r=R[0] if a[0]<cx else R[1]; m.tube([(a[0],a[1]+.03,a[2]),(r[0],r[1]+.03,r[2])],.07,mat+'_polos',6)
    if k>0: m.tube([(R[0][0],yr+.03,cz),(R[1][0],yr+.03,cz)],.08,mat+'_polos',6)
