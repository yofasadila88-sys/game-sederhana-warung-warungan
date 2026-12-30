"""Bagian tubuh & pakaian NPC (dirakit dan diberi skin saat runtime, lihat src/world/npcMesh.ts). Pose = bind pose rig humanoid."""
import sys; sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from lib import *
J={k:Vector(v) for k,v in json.load(open(os.path.join(ROOT,'blender','rest_joints.json'))).items()}
reset()
def part(n,f,sm=75): m=M(n); m.smooth=sm; f(m); return m.build()
def ell(cx,y,cz,a,b_,n=20,p=2.3,dz=0):
    o=[]
    for i in range(n):
        t=2*pi*i/n; c,s=math.sin(t),math.cos(t); o.append((cx+math.copysign(abs(c)**(2/p),c)*a,y,cz+math.copysign(abs(s)**(2/p),s)*(b_+(dz if s>0 else 0))))
    return o
def lerp_prof(prof,k):
    n=max(len(p) for p in prof); prof=[tuple(p)+(0,)*(n-len(p)) for p in prof]
    out=[]
    for i in range(len(prof)-1):
        a,c=prof[i],prof[i+1]
        for j in range(k): t=j/k; s=t*t*(3-2*t); out.append(tuple(a[q]+(c[q]-a[q])*(t if q==0 else s) for q in range(len(a))))
    return out+[prof[-1]]
def torso(m,prof,mat,open_=False):
    P=lerp_prof(prof,2); m.grid([ell(0,p[0],p[3],p[1],p[2],24,2.35,p[4] if len(p)>4 else 0) for p in P],mat,capa=False)
MALE=[(.88,.178,.128,.0),(.97,.172,.125,.0),(1.10,.158,.115,-.002),(1.25,.172,.122,-.004),(1.36,.184,.118,-.008),(1.42,.168,.1,-.008),(1.468,.115,.076,-.006),(1.495,.08,.065,-.002),(1.515,.066,.06,.002)]
BAPAK=[(.88,.18,.14,.01),(.97,.185,.15,.02),(1.10,.182,.155,.022),(1.25,.182,.14,.008),(1.36,.186,.122,-.006),(1.42,.17,.102,-.008),(1.468,.115,.078,-.006),(1.495,.08,.065,-.002),(1.515,.066,.06,.002)]
FEM=[(.86,.18,.128,-.005),(.95,.176,.125,-.005),(1.09,.137,.1,-.004),(1.22,.147,.108,.0,.018),(1.31,.158,.108,-.002,.032),(1.39,.158,.1,-.008,.008),(1.445,.128,.082,-.008),(1.49,.08,.062,-.002),(1.51,.056,.052,.004)]
def limb(m,pts,rad,mat,n=14,cap=True): m.tube(pts,rad,mat,n,cap)
def arms(m,mat,upto,r0,r1,r2,cuff=None):
    """upto: 0..1 siku, 1..2 pergelangan"""
    for s,k in((1,'L'),(-1,'R')):
        a,b_,c=J['upperarm_'+k],J['forearm_'+k],J['hand_'+k]; pts=[Vector((s*.10,1.415,-.004)),Vector((s*.145,1.424,0))];rs=[r0*.8,r0*.94]
        N=12
        for i in range(N+1):
            t=upto*i/N; p=a.lerp(b_,t) if t<=1 else b_.lerp(c,t-1); r=r0+(r1-r0)*min(1,t) if t<=1 else r1+(r2-r1)*(t-1)
            if .85<t<1.15: p=p.lerp((a.lerp(b_,.85)+b_.lerp(c,.15))/2,.25)
            pts.append(p);rs.append(r)
        m.tube(pts,rs,mat,14,cap=False)
        e=pts[-1];d=(pts[-1]-pts[-2]).normalized(); m.tube([e-d*.012,e+d*.004],[rs[-1]*1.03]*2,cuff or mat,14,cap=True)
def skin_arms(m):
    for k in 'LR':
        a,b_,c=J['upperarm_'+k],J['forearm_'+k],J['hand_'+k]; P=[a.lerp(b_,t) for t in(.1,.35,.6,.85)]+[b_]+[b_.lerp(c,t) for t in(.15,.4,.7,.95,1.06)]; m.tube(P,[.046,.045,.042,.039,.039,.04,.038,.032,.027,.027],'kulit_npc',12,cap=False)
def hands(m):
    for s,k in((1,'L'),(-1,'R')):
        w=J['hand_'+k]; kn=[J[f'{f}1_{k}'] for f in('index','middle','ring','pinky')]; mid=(kn[1]+kn[2])/2; ax=(mid-w).normalized(); across=(kn[0]-kn[3]).normalized(); nr=ax.cross(across).normalized()
        R=[]
        for t,wd,th in((-.12,.024,.019),(.08,.027,.02),(.35,.036,.02),(.7,.041,.0175),(1.0,.041,.014),(1.1,.036,.009)):
            p=w.lerp(mid,t); R.append([tuple(p+across*math.cos(a)*wd+nr*math.sin(a)*th) for a in [2*pi*i/12 for i in range(12)]])
        # orientasi
        if (Vector(R[0][1])-Vector(R[0][0])).cross(ax).dot(Vector(R[0][0])-w.lerp(mid,-.12))<0: R=[list(reversed(r)) for r in R]
        m.grid(R,'kulit_npc',capb=True)
        for f,rr in(('index',.0092),('middle',.0095),('ring',.009),('pinky',.0078)):
            a,b_,c=[J[f'{f}{i}_{k}'] for i in(1,2,3)]; e=c+(c-b_).normalized()*.024; m.tube([a-(b_-a)*.35,a,b_,c,e],[rr*1.1,rr*1.08,rr,rr*.92,rr*.72],'kulit_npc',8); m.ball(*e,rr*.72,'kulit_npc',8,5)
        a,b_,c=[J[f'thumb{i}_{k}'] for i in(1,2,3)]; e=c+(c-b_).normalized()*.026; m.tube([w.lerp(a,.4),a,b_,c,e],[.013,.014,.0125,.0112,.009],'kulit_npc',8); m.ball(*e,.009,'kulit_npc',8,5)
part('tangan',hands,90); part('lengan_kulit',skin_arms,90)
def legs(m,mat,r,upto=2,hip=MALE,flare=1.0):
    h=[(p[0],p[1]*1.0,p[2]*.98,p[3]) for p in hip if p[0]<1.0]; torso(m,[(.86,h[0][1]*.97,h[0][2]*.95,h[0][3]),(.93,h[0][1]*.93,h[0][2]*.92,h[0][3]),(1.0,h[-1][1]*.88,h[-1][2]*.86,h[-1][3])],mat)
    for s,k in((1,'L'),(-1,'R')):
        a,b_,c=J['thigh_'+k],J['shin_'+k],J['foot_'+k]; pts=[Vector((s*.082,.945,.0)),Vector((s*.092,.87,-.002))];rs=[r[0]*.9,r[0]]
        for i in range(1,15):
            t=.12+(upto-.12)*i/14; p=a.lerp(b_,t) if t<=1 else b_.lerp(c,t-1); q=r[0]+(r[1]-r[0])*min(1,t) if t<=1 else r[1]+(r[2]-r[1])*(t-1); pts.append(p);rs.append(q)
        m.tube(pts,rs,mat,16,cap=False); e=pts[-1];d=(e-pts[-2]).normalized(); m.tube([e-d*.02,e+d*.002],[rs[-1]*1.03]*2,mat,16)
part('celana_panjang',lambda m:legs(m,'bawahan',(.092,.068,.06),1.93)); part('celana_f',lambda m:legs(m,'bawahan',(.09,.062,.05),1.9,FEM)); part('celana_pendek',lambda m:legs(m,'bawahan',(.096,.086,.08),1.05))
def shins(m):
    for k in 'LR':
        b_,c=J['shin_'+k],J['foot_'+k]; a=J['thigh_'+k]; m.tube([a.lerp(b_,.7),b_,b_.lerp(c,.2)+Vector((0,0,-.008)),b_.lerp(c,.45)+Vector((0,0,-.008)),b_.lerp(c,.75),c],[.062,.054,.057,.05,.038,.034],'kulit_npc',14,cap=False)
part('kaki_kulit',shins,90)
def foot(m,mat,sole,bare=False):
    for s,k in((1,'L'),(-1,'R')):
        c=J['foot_'+k]; t=J['toe_'+k]; d=Vector((t.x-c.x,0,t.z-c.z)).normalized(); sd=Vector((d.z,0,-d.x)); heel=Vector((c.x,0,c.z))-d*.055; R=[]
        for u,w,h in((0,.018,.05),(.03,.034,.075),(.08,.039,.1),(.13,.041,.082),(.18,.045,.06),(.225,.045,.045),(.255,.034,.036),(.268,.014,.026)):
            p=heel+d*u; R.append([tuple(p+sd*math.cos(a)*w+Vector((0,.024+(h-.024)*max(0,math.sin(a))+(.02*min(0,math.sin(a))),0))) for a in [2*pi*i/14 for i in range(14)]])
        if (Vector(R[2][1])-Vector(R[2][0])).cross(d).dot(sd)<0: R=[list(reversed(r)) for r in R]
        m.grid(R,mat,capa=True,capb=True)
        S_=[]
        for u,w in((-.006,.022),(.03,.04),(.13,.044),(.2,.05),(.25,.04),(.276,.016)): S_.append((u,w))
        L=[heel+d*u+sd*w for u,w in S_]+[heel+d*u-sd*w for u,w in reversed(S_)]
        def ring(y): return [(p.x,y,p.z) for p in L]
        a,b_=ring(0),ring(.024); 
        if (Vector(a[1])-Vector(a[0])).cross(Vector((0,1,0))).dot(sd)<0: a.reverse();b_.reverse()
        m.grid([a,b_],sole,capb=True)
        if bare: m.tube([heel+d*.12+sd*.044+Vector((0,.03,0)),heel+d*.16+Vector((0,.082,0)),heel+d*.12-sd*.044+Vector((0,.03,0))],.007,sole,6); m.tube([heel+d*.16+Vector((0,.08,0)),heel+d*.225+Vector((0,.045,0))],.006,sole,6)
        else: m.tube([J['shin_'+k].lerp(c,.9),c+Vector((0,-.03,0))],[.043,.045],mat,14)
part('sepatu',lambda m:foot(m,'sepatu','sol')); part('sandal',lambda m:foot(m,'kulit_npc','sandal',True))
part('badan_m',lambda m:torso(m,MALE,'baju')); part('badan_bapak',lambda m:torso(m,BAPAK,'baju')); part('badan_f',lambda m:torso(m,FEM,'baju'))
part('lengan_pendek',lambda m:arms(m,'baju',.55,.066,.06,.045)); part('lengan_panjang',lambda m:arms(m,'baju',1.93,.064,.053,.042)); part('lengan_f',lambda m:arms(m,'baju',1.93,.056,.048,.04)); part('lengan_f_pendek',lambda m:arms(m,'baju',.5,.056,.052,.045))
def collar(m):
    for s in(-1,1): m.face([(s*.01,1.5,.075),(s*.055,1.475,.085),(s*.075,1.52,.05),(s*.03,1.54,.06)][::s],[(0,0)]*4,'baju2')
    m.grid([ell(0,1.505,.002,.07,.064,20),ell(0,1.545,.004,.062,.06,20)],'baju2'); m.box(-.012,.92,.13,.012,1.48,.14,'baju2')
def buttons(m,prof):
    P=lerp_prof(prof,4)
    def fz(y):
        for a,c in zip(P,P[1:]):
            if a[0]<=y<=c[0]: t=(y-a[0])/(c[0]-a[0]); g=lambda p:p[3]+p[2]+(p[4] if len(p)>4 else 0); return g(a)+(g(c)-g(a))*t
        return .1
    ys=[.9+i*.056 for i in range(11)]; m.grid([[(x,y,fz(y)+.0035) for x in(-.016,.016)] for y in ys],'baju2',closeu=False); [m.ball(0,y+.03,fz(y+.03)+.006,(.006,.006,.003),'kancing',8,4) for y in ys[1:-1]]
    for s in(-1,1): q=[(s*.006,1.488,.076),(s*.05,1.462,.086),(s*.078,1.512,.046),(s*.03,1.535,.062)]; m.face(q[::s],[(0,0)]*4,'baju2')
    m.grid([ell(0,1.5,.002,.071,.065,20),ell(0,1.54,.004,.061,.059,20)],'baju2')
    m.box(-.115,1.29,fz(1.33)-.013,-.05,1.36,fz(1.33)-.003,'baju',.003)
part('aks_kemeja',lambda m:buttons(m,MALE)); part('aks_kemeja_bapak',lambda m:buttons(m,BAPAK))
def skirt(m,prof,mat):
    P=lerp_prof(prof,3); R=[ell(0,y,cz,a,b_,28,2.1) for y,a,b_,cz in P]
    # lipatan halus
    for r,(y,a,b_,cz) in zip(R,P):
        k=max(0,(.85-y)/.8)
        for i in range(len(r)): x,yy,z=r[i]; f=1+.035*k*math.cos(i/28*2*pi*7); r[i]=(x*f,yy,cz+(z-cz)*f)
    m.grid(R,mat); m.grid([list(reversed(r)) for r in R[:2]],mat)
part('rok',lambda m:skirt(m,[(.1,.225,.17,.01),(.35,.215,.155,.008),(.6,.2,.145,.004),(.84,.19,.137,0),(.9,.172,.12,-.003),(1.0,.15,.105,-.003)],'bawahan')); part('rok_gamis',lambda m:skirt(m,[(.07,.26,.2,.01),(.35,.235,.17,.006),(.6,.21,.15,.002),(.85,.186,.134,-.003),(1.02,.163,.116,-.004)],'baju'))
part('rok_sarung',lambda m:skirt(m,[(.12,.245,.19,.02),(.35,.245,.185,.012),(.6,.24,.175,.008),(.85,.225,.165,.005),(.98,.2,.165,.012)],'sarung')); part('rok_sekolah',lambda m:skirt(m,[(.45,.23,.175,.0),(.6,.215,.158,.0),(.84,.186,.134,-.003),(.9,.172,.12,-.003),(1.0,.15,.105,-.003)],'bawahan'))
# ---- kepala
HC=Vector((0,1.682,.036))
def head_pt(u,v,fem,off=0):
    """u: sudut (0 depan), v: -pi/2..pi/2"""
    cx,sx=math.cos(v),math.sin(v); x=math.sin(u)*cx; y=sx; z=math.cos(u)*cx
    W,H,D_=(.073,.116,.094) if not fem else (.07,.112,.091)
    # rahang menyempit
    if y<0: k=1-(.30 if fem else .2)*(-y)**1.5; x*=k; z=z*(1-.10*(-y)**2)+(.10*(-y) if z>0 else .12*(-y)); 
    if z>0: z=z*(1-.10*(1-abs(x))**1*(1 if abs(y)<.7 else 0)*.6)
    p=Vector((x*(W+off),y*(H+off),z*(D_+off)))
    if off==0 and z>0:
        g=lambda cx_,cy,sx_,sy:math.exp(-((p.x-cx_)/sx_)**2-((p.y-cy)/sy)**2)
        p.z+=.0075*g(0,-.052,.028,.011)          # bibir
        p.z+=.009*g(0,-.095,.022,.018)*(1.2 if not fem else .9)  # dagu
        p.z-=.0095*(g(.031,-.004,.018,.013)+g(-.031,-.004,.018,.013)) # rongga mata
        p.z+=.004*g(0,.022,.05,.011)             # alis
        p.z+=.005*(g(.045,-.03,.02,.02)+g(-.045,-.03,.02,.02)) # pipi
    return HC+p
def head(fem):
    def f(m):
        nu,nv=40,30; R=[]
        for j in range(nv+1):
            v=-pi/2+pi*j/nv; R.append([tuple(head_pt(2*pi*i/nu,v,fem)) for i in range(nu)])
        m.grid(R,'kulit_npc'); Z=lambda x,y:max((head_pt(math.atan2(x,.09)+d,0,fem).z for d in(0,)),default=.1)
        surf=lambda x,y:head_pt(math.asin(max(-.99,min(.99,x/.073/max(.2,math.cos(math.asin(max(-.95,min(.95,y/.116)))))))),math.asin(max(-.95,min(.95,y/.116))),fem)
        # hidung
        k=.9 if fem else 1.08; b0=surf(0,.012); t=surf(0,-.028); N=[]
        for a,w,d in((0,.006,.002),(.3,.007,.007),(.6,.009,.013),(.85,.0125,.018),(1,.012,.015)):
            p=b0.lerp(t,a); N.append([tuple(p+Vector((math.cos(q)*w*k,0,max(-.2,math.sin(q))*d*k))) for q in [2*pi*i/12 for i in range(12)][::-1]])
        m.grid(N[::-1],'kulit_npc',capa=True)
        m.ball(0,t.y+.004,t.z+.0095*k,(.0098*k,.0085,.0095*k),'kulit_npc',12,8); [m.ball(s*.0105*k,t.y+.0025,t.z+.0035,(.0066*k,.0062,.0085),'kulit_npc',10,7) for s in(-1,1)]
        # mata
        for s in(-1,1):
            e=surf(s*.0315,-.003); c=e+Vector((-s*.0,0,-.0062)); r=.0142; m.ball(*c,(r*1.02,r*.86,r),'mata_putih',14,10)
            fr=Vector((s*.1,0,1)).normalized(); 
            for rr,dd,mt in((.0068,.0118,'iris'),(.0033,.0137,'pupil'),(.0013,.0152,'kilau')):
                o=c+fr*dd+(Vector((-.002,.0022,0)) if mt=='kilau' else Vector((0,-.0005,0))); m.ball(*o,(rr,rr,.0026 if mt!='kilau' else .001),mt,12,6)
            # kelopak
            for sg,op,mt in((1,.46,'kulit_npc'),(-1,.42,'kulit_npc')):
                L=[]
                for j in range(5):
                    a=op+(1.5-op)*j/4; L.append([(c.x+math.sin(q)*math.cos(a)*r*1.18,c.y+sg*math.sin(a)*r*1.02,c.z+math.cos(q)*math.cos(a)*r*1.12) for q in [-1.35+2.7*i/10 for i in range(11)]])
                m.grid(L if sg>0 else [x[::-1] for x in L],mt,closeu=False)
            m.tube([(c.x+math.sin(q)*math.cos(.46)*r*1.19,c.y+math.sin(.46)*r*1.03,c.z+math.cos(q)*math.cos(.46)*r*1.13) for q in [-1.3+2.6*i/8 for i in range(9)]],[.0005+(.0017 if fem else .0009)*math.sin(pi*(i+.7)/9.4) for i in range(9)],'bulu_mata',5)
            # alis
            B=[]
            for i in range(9): u=i/8; x=s*(.014+.036*u); y=.0205+.0065*math.sin(u*pi*.75)-(.003*u if not fem else .001*u); q=surf(x,y); B.append(q+Vector((0,0,.001)))
            m.tube(B,[(.0032 if not fem else .0021)*(.55+.45*math.sin(pi*min(1,.25+i/9))) for i in range(9)],'rambut_npc',6)
            # telinga
            er=HC+Vector((s*.0735,-.002,-.006)); m.push(er,(0,s*.35,s*-.12)); m.ball(0,0,0,(.007,.027,.0165),'kulit_npc',10,10); m.ball(s*.0045,.002,.003,(.004,.017,.010),'kulit_npc2',8,8); m.pop()
        # mulut
        for sg,h,d in((1,.0036,.001),(-1,.0048,.0016)):
            q=[surf(-.0225+.045*i/10,-.0525) for i in range(11)]; m.tube([p+Vector((0,sg*h*.62-.0016*(1-abs(i-5)/5)*(-1)*(.0)+.0028*(abs(i-5)/5)**2,d+.0005)) for i,p in enumerate(q)],[h*(.18+.82*math.sin(pi*i/10)**.6) for i in range(11)],'bibir' if fem else 'bibir_m',8)
        # leher
        m.tube([(0,1.47,-.006),(0,1.53,.004),(0,1.58,.014),(0,1.63,.022)],[.058,.051,.05,.052] if not fem else [.05,.043,.042,.045],'kulit_npc',18,cap=False)
    return f
part('kepala_m',head(False),90); part('kepala_f',head(True),90)
def shell(m,mat,off,test,fem=False,nu=36,nv=26,jit=0,seed=1,vmin=-.6):
    """cangkang rambut: ambil grid kepala, geser keluar, potong wajah"""
    R=random.Random(seed); g={}
    for j in range(nv+1):
        for i in range(nu):
            v=vmin+(pi/2-vmin)*j/nv; u=-pi+2*pi*i/nu; o=test(u,v); g[i,j]=(head_pt(u,v,fem,max(o,-.004)+(R.uniform(-jit,jit)*math.cos(v) if o>0 else 0)),o)
    for j in range(nv):
        for i in range(nu):
            q=[g[i,j],g[(i+1)%nu,j],g[(i+1)%nu,j+1],g[i,j+1]]
            if max(x[1] for x in q)>0: m.face([tuple(x[0]) for x in q],[(i/6,j/6),((i+1)/6,j/6),((i+1)/6,(j+1)/6),(i/6,(j+1)/6)],mat)
def ss(a,b_,x): t=max(0,min(1,(x-a)/(b_-a))); return t*t*(3-2*t)
def hairline(side,front,back,th):
    def f(u,v):
        a=abs(u); lim=front+(side-front)*ss(.75,1.25,a)+(back-side)*ss(1.6,2.3,a); return -.01 if v<lim-.12 else (th+.0)*ss(lim-.12,lim+.2,v)+.001*ss(lim-.12,lim,v) if v>lim-.12 else -.01
    return f
part('rambut_pendek',lambda m:shell(m,'rambut_npc',0,hairline(.02,.62,-.42,.014),jit=.0012)); part('rambut_tipis',lambda m:shell(m,'rambut_npc',0,hairline(.05,.78,-.36,.0065)))
def belah(m):
    f=hairline(-.02,.66,-.45,.018); shell(m,'rambut_npc',0,lambda u,v:f(u,v)+(0.010*ss(.55,.9,v)*(1+.5*math.sin(u*2+.6)*math.cos(v)) if f(u,v)>0 else 0),jit=.0018)
part('rambut_belah',belah)
def fhair(m,kind):
    f=hairline(-.12,.7,-.62,.013); shell(m,'rambut_npc',0,f,True,jit=.0008)
    if kind=='panjang':
        R=[]
        for y,a,b_,cz in((1.74,.08,.07,.0),(1.66,.086,.07,-.012),(1.56,.092,.055,-.035),(1.45,.1,.045,-.062),(1.36,.085,.035,-.082),(1.31,.05,.02,-.088)): R.append([(math.sin(t)*a,y,cz-math.cos(t)*b_+.012) for t in [-1.75+3.5*i/18 for i in range(19)]])
        m.grid(R,'rambut_npc',closeu=False); m.grid([[(x,y,z+.012) for x,y,z in r][::-1] for r in R],'rambut_npc',closeu=False)
    else:
        c=HC+Vector((0,.035,-.1)); m.torus_=0; m.ball(*c,(.022,.022,.018),'pita',10,8); P=[c,c+Vector((0,.01,-.04)),c+Vector((0,-.05,-.075)),c+Vector((0,-.14,-.075)),c+Vector((0,-.21,-.055))]; m.tube(P,[.018,.028,.033,.026,.006],'rambut_npc',12)
part('rambut_panjang',lambda m:fhair(m,'panjang')); part('rambut_kuncir',lambda m:fhair(m,'kuncir'))
def hijab(m):
    def f(u,v):
        a=abs(u); k=ss(1.02,1.22,math.hypot(a/ .92,(v+.10)/.70)) if a<1.5 else 1; return .013*k if k>0 else -.01
    shell(m,'hijab',0,f,True,44,34,vmin=-1.25)
    R=[ell(0,1.60,.02,.078,.082,26,2),ell(0,1.555,.008,.082,.086,26,2),ell(0,1.51,-.002,.112,.1,26,2.1),ell(0,1.455,-.006,.168,.122,26,2.2),ell(0,1.38,-.006,.196,.142,26,2.2),ell(0,1.30,-.006,.2,.15,26,2.2)][::-1]
    for r_i,r in enumerate(R):
        for i in range(26): x,y,z=r[i]; k=(5-r_i)/5; r[i]=(x*(1+.03*k*math.cos(i*1.2)),y-(.05*k*max(0,z)/.14),z*(1+.03*k*math.cos(i*1.2)))
    m.grid(R,'hijab')
part('rambut_hijab',hijab,85)
def peci(m,mat='peci'):
    R=[ell(0,y,z,a,b_,28,2.05) for y,a,b_,z in((1.724,.083,.107,.028),(1.775,.083,.105,.022),(1.812,.0815,.102,.018))]; m.grid(R,mat); m.face([tuple(p) for p in R[-1]],[(p[0],p[2]) for p in R[-1]],mat)
part('topi_peci',peci,40)
def topi(m):
    f=hairline(.35,.52,.3,.017); shell(m,'topi',0,lambda u,v:.0165 if v>.38 else -.01); R=[]
    for i in range(13): t=-1.05+2.1*i/12; R.append([(math.sin(t)*.09*(1),1.727+.004*0-.018*abs(math.sin(t))*0,.036+math.cos(t)*.108),(math.sin(t)*.088,1.713-.012*math.sin(t)**2,.036+math.cos(t)*.108+.075*max(0,math.cos(t))**.6)])
    m.grid(R,'topi',closeu=False); m.grid([r[::-1] for r in R],'topi',closeu=False); m.ball(0,1.817,.036,.007,'topi',8,5)
part('topi_topi',topi)
def helm(m):
    R=[]; 
    shell(m,'helm',0,lambda u,v:.026 if v>(.30 if abs(u)<1.15 else -.75) else -.01,False,44,30,vmin=-.9); m.tube([tuple(head_pt(u,.27,False,.03)) for u in [-1.2+2.4*i/14 for i in range(15)]],.006,'hitam',6); G=[[tuple(head_pt(u,v,False,.034)) for u in [-1.15+2.3*i/14 for i in range(15)]] for v in(-.35,-.1,.15,.32)]; m.grid(G,'kaca_helm',closeu=False)
part('topi_helm',helm)
def glasses(m):
    for s in(-1,1): m.push((s*.0325,HC.y-.004,HC.z+.1)); m.torus(.0195,.0014,'hitam_kilap',22,5,'z'); m.pop(); m.tube([(s*.051,HC.y,HC.z+.098),(s*.075,HC.y+.002,HC.z+.06),(s*.078,HC.y+.004,HC.z)],.0014,'hitam_kilap',5)
    m.tube([(-.013,HC.y,HC.z+.101),(0,HC.y+.003,HC.z+.104),(.013,HC.y,HC.z+.101)],.0014,'hitam_kilap',5)
part('aks_kacamata',glasses)
def kumis(m): [m.tube([(s*.002,HC.y-.041,HC.z+.1015),(s*.014,HC.y-.0435,HC.z+.0985),(s*.026,HC.y-.05,HC.z+.089)],[.0032,.0036,.001],'rambut_npc',7) for s in(-1,1)]
part('aks_kumis',kumis)
def jenggot(m):
    shell(m,'rambut_npc',0,lambda u,v:.008*ss(0,.3,.95-abs(u))*ss(0,.16,-.66+.10*abs(u)-v) if abs(u)<1.0 and v<-.64+.10*abs(u) else -.01,False,60,46,.0006,vmin=-1.35)
part('aks_jenggot',jenggot)
def apron(m,prof,o=.012):
    P=lerp_prof(prof,3); R=[]
    for p in P:
        y=p[0]
        if y>1.40: continue
        hw=.62 if y>1.12 else 1.25; e=p[4] if len(p)>4 else 0
        R.append([(math.sin(t)*(p[1]+o),y,p[3]+math.cos(t)*(p[2]+o+e)) for t in [-hw+2*hw*i/14 for i in range(15)]])
    low=[]
    for y,a,b_ in((.52,.2,.165),(.65,.198,.155),(.78,.194,.145)): low.append([(math.sin(t)*(a+o),y,math.cos(t)*(b_+o)) for t in [-1.25+2.5*i/14 for i in range(15)]])
    m.grid(low+R,'celemek',closeu=False); m.grid([r[::-1] for r in low+R],'celemek',closeu=False)
    t=R[-1]; w=1.35 if prof[0][1]>.2 else 1; m.tube([t[0],(-.1*w,1.47,.075*w),(-.1*w,1.53*(1.006 if w>1 else 1),.0),(-.06*w,1.535*(1.02 if w>1 else 1),-.055*w),(.06*w,1.535*(1.02 if w>1 else 1),-.055*w),(.1*w,1.53*(1.006 if w>1 else 1),.0),(.1*w,1.47,.075*w),t[-1]],.007,'celemek',6)
    y=.86; m.box(-.09,.80,.155+o,.09,.93,.163+o,'celemek2',.004)
part('luar_celemek',lambda m:apron(m,BAPAK))
def lanyard(m):  # tali leher dan kartu nama LC
    m.tube([(0,1.505,-.062),(-.05,1.5,-.045),(-.072,1.482,.012),(-.058,1.42,.092),(-.036,1.32,.146),(-.008,1.2,.142),(0,1.185,.142),(.008,1.2,.142),(.036,1.32,.146),(.058,1.42,.092),(.072,1.482,.012),(.05,1.5,-.045),(0,1.505,-.062)],.0045,'hitam_kilap',6)
    m.box(-.034,1.095,.136,.034,1.188,.142,'baju2',.002); z0,z1=.1418,.1436
    for a in [(-.024,1.12,-.017,1.165),(-.024,1.12,-.004,1.127),(.004,1.12,.011,1.165),(.004,1.12,.024,1.127),(.004,1.158,.024,1.165)]: m.box(a[0],a[1],z0,a[2],a[3],z1,'hitam_kilap',0)
part('aks_lanyard',lanyard)
# celemek & sarung khusus proporsi karakter utama (tidak mengubah model aslinya, hanya aksesori tambahan)
EGI=[(.88,.245,.178,.012),(.97,.245,.182,.012),(1.10,.235,.18,.014),(1.25,.225,.185,.012),(1.34,.21,.182,.006),(1.40,.19,.165,0),(1.44,.17,.15,0)]
part('luar_celemek_egi',lambda m:apron(m,EGI,.016)); part('rok_sarung_egi',lambda m:skirt(m,[(.1,.29,.21,.02),(.35,.285,.2,.012),(.6,.27,.19,.01),(.85,.25,.175,.01),(.96,.24,.17,.01)],'sarung'))
# badan di balik baju (mandi & tidur) serta handuk; model asli Egi tetap utuh
TUBUH=[(.86,.172,.122,.008),(.97,.17,.12,.01),(1.10,.163,.115,.01),(1.22,.177,.121,.012),(1.34,.196,.126,.008),(1.40,.19,.117,.002),(1.45,.15,.095,.002),(1.49,.105,.072,.006),(1.52,.074,.062,.012),(1.55,.064,.058,.016)]
def tubuh(m):
    P=lerp_prof(TUBUH,3); R=[]
    for p in P:
        y=p[0]; r=ell(0,y,p[3],p[1],p[2],32,2.2); g=math.exp(-((y-1.325)/.055)**2)
        R.append([(x,yy,z+(.011*g*math.exp(-((abs(x)-.082)/.055)**2) if z>0 else .006*math.exp(-(x/.022)**2)*(1 if y<1.42 else 0))) for x,yy,z in r])
    m.grid(R,'kulit_egi',capa=False)
part('badan_kulit_egi',tubuh,85); part('lengan_kulit_egi',lambda m:arms(m,'kulit_egi',1.96,.055,.043,.03),85); part('lengan_kaos_egi',lambda m:arms(m,'kaos_egi',.5,.07,.064,.05))
def kaos_egi(m):
    P=lerp_prof([(.86,.236,.158,.012),(.97,.226,.152,.012),(1.10,.2,.142,.012),(1.22,.2,.143,.014),(1.34,.21,.145,.01),(1.40,.202,.132,.003),(1.45,.162,.108,.002),(1.487,.116,.084,.006),(1.505,.092,.074,.01)],3); R=[ell(0,p[0],p[3],p[1],p[2],32,2.25) for p in P]
    R=[[(x*(1+.012*math.cos(i*1.6+p[0]*9)*max(0,1.25-p[0])*2),y,z) for i,(x,y,z) in enumerate(r)] for r,p in zip(R,P)]; m.grid(R,'kaos_egi',capa=False); m.tube([tuple(q) for q in R[-1]]+[tuple(R[-1][0])],.006,'kaos_egi',6)
part('badan_kaos_egi',kaos_egi,85)
part('rok_handuk_egi',lambda m:skirt(m,[(.47,.262,.19,.014),(.7,.256,.186,.012),(.88,.24,.172,.01),(.97,.228,.155,.01),(1.0,.215,.145,.01),(1.0,.165,.115,.01)],'handuk'))
def peci_egi(m): m.push((.003,.018,.004),k=(1,1,1)); peci(m); m.pop()
part('topi_peci_egi',lambda m:(m.push((.0034,0,.0),k=(1.13,1.0,1.13)),m.push((0,-.0,-.0)),peci(m)),40)
part('topi_helm_egi',lambda m:(m.push((.003,-.33,-.004),k=(1.19,1.2,1.17)),helm(m)))
export('npc')
