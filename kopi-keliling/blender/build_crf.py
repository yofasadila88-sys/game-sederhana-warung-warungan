"""Motor supermoto pribadi Egi, dijiplak dari foto. Muka = +z. Node anak: crf_steer (poros setang miring), crf_wf, crf_wr, crf_standar.
Jalankan: python build_crf.py [berkas.png]  -> dengan argumen, motor juga dirender dari sudut foto."""
import sys, os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from lib import *; from crf_foto import *; from mathutils.geometry import delaunay_2d_cdt
N=2048; Z0,Z1,Y0,Y1=-.82,.56,.5,.9; PX=N/(Z1-Z0); SH=round((Y1-Y0)*PX)
B={'muka':(0,1194,500,360),'spatbor':(506,1194,300,500),'nopol':(812,1194,520,204),'ayun':(1338,1194,560,96),'garpu':(0,1700,330,72),'garpu2':(336,1700,150,72),'tabung':(492,1700,210,72),'tuas':(708,1700,180,48),'blok':(894,1700,260,260),'lampu':(1160,1700,300,300),'knalpot':(1466,1700,160,72)}
def uvs(z,y,left): return (((Z1-z) if left else (z-Z0))*PX/N,1-((Y1-y)*PX+(SH if left else 0))/N)
def uvc(n,a,b_): x,y,w,h=B[n]; return ((x+1+a*(w-2))/N,1-(y+1+b_*(h-2))/N)
def inside(p,poly):
    c=False; j=len(poly)-1
    for i in range(len(poly)):
        a,b_=poly[i],poly[j]
        if (a[1]>p[1])!=(b_[1]>p[1]) and p[0]<(b_[0]-a[0])*(p[1]-a[1])/(b_[1]-a[1])+a[0]: c=not c
        j=i
    return c
def dist(p,poly):
    m=9
    for i in range(len(poly)):
        a,b_=poly[i],poly[(i+1)%len(poly)]; dx,dy=b_[0]-a[0],b_[1]-a[1]; t=max(0,min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/(dx*dx+dy*dy+1e-12))); m=min(m,math.hypot(p[0]-a[0]-t*dx,p[1]-a[1]-t*dy))
    return m
def dens(poly,s): 
    o=[]
    for i in range(len(poly)):
        a,b_=poly[i],poly[(i+1)%len(poly)]; n=max(1,round(math.dist(a,b_)/s)); o+=[(a[0]+(b_[0]-a[0])*k/n,a[1]+(b_[1]-a[1])*k/n) for k in range(n)]
    return o
def area(p): return sum(p[i][0]*p[(i+1)%len(p)][1]-p[(i+1)%len(p)][0]*p[i][1] for i in range(len(p)))/2
def panel(m,poly,xf,sides=(-1,1),mat='crf_stiker',step=.03,bev=.014,th=.012,uv=uvs):
    """pelat bodi dari garis tepi (z,y); xf(z,y) = jarak dari sumbu motor. Tepi membulat ke dalam."""
    if area(poly)<0: poly=poly[::-1]
    E=dens(poly,step); V=[Vector(p) for p in E]; n=len(V); x0,x1=min(p[0] for p in poly),max(p[0] for p in poly); y0,y1=min(p[1] for p in poly),max(p[1] for p in poly)
    # cincin dalam supaya lengkung tepi halus
    for i in range(n):
        a,c=V[i-1],V[(i+1)%n]; t=(c-a).normalized(); q=V[i]+Vector((-t.y,t.x))*bev
        if inside(q,poly) and dist(q,poly)>bev*.7: V.append(q)
    y=y0+step/2; k=0
    while y<y1:
        x=x0+(step/2 if k%2 else 0)
        while x<x1:
            if inside((x,y),poly) and dist((x,y),poly)>bev*1.9: V.append(Vector((x,y)))
            x+=step
        y+=step*.87; k+=1
    vo,_,fo,*_r=delaunay_2d_cdt(V,[],[list(range(n))],1,1e-5)
    f=lambda p:xf(p[0],p[1])-bev*.8*(1-min(1,dist(p,poly)/bev))**2
    X=[f(p) for p in vo]
    for s in sides:
        for t in fo:
            q=[(s*X[i],vo[i].y,vo[i].x) for i in t]; u=[uv(vo[i].x,vo[i].y,s>0) for i in t]
            m.face(q[::-1] if s>0 else q,u[::-1] if s>0 else u,mat)
            q=[(s*(X[i]-th),vo[i].y,vo[i].x) for i in t]; m.face(q if s>0 else q[::-1],[(p[2],p[1]) for p in q],'crf_hitam')
        for i in range(n):
            a,c=V[i],V[(i+1)%n]; xa,xc=f(a),f(c); q=[(s*xa,a.y,a.x),(s*xc,c.y,c.x),(s*(xc-th),c.y,c.x),(s*(xa-th),a.y,a.x)]; m.face(q if s>0 else q[::-1],[uv(a.x,a.y,s>0)]*4,mat if mat!='crf_stiker' else 'crf_hitam')
def cr(P,n=6):
    P=[Vector(p) for p in P]; o=[]
    for i in range(len(P)-1):
        a,b_,c,d=P[max(i-1,0)],P[i],P[i+1],P[min(i+2,len(P)-1)]
        for k in range(n): t=k/n; o.append(tuple(.5*((2*b_)+(c-a)*t+(2*a-5*b_+4*c-d)*t*t+(3*b_-a-3*c+d)*t**3)))
    return o+[tuple(P[-1])]
def lerp(T,z):
    if z<=T[0][0]: return T[0][1:]
    for a,c in zip(T,T[1:]):
        if z<=c[0]: t=(z-a[0])/(c[0]-a[0]); return tuple(p+(q-p)*t for p,q in zip(a[1:],c[1:]))
    return T[-1][1:]
def loft(m,rings,mat,ca=True,cb=True): m.grid(rings[::-1],mat,capa=ca,capb=cb)
def rrect(z,x,y0,y1,r,n=4,top=0):
    """penampang membulat pada bidang xy di z; top = cembung atas"""
    o=[]
    for cx,cy,a0 in((x-r,y1-r,0),(-x+r,y1-r,90),(-x+r,y0+r,180),(x-r,y0+r,270)):
        for i in range(n+1): a=math.radians(a0+90*i/n); px=cx+r*math.cos(a); o.append((px,cy+r*math.sin(a)+(top*(1-(px/x)**2) if a0<180 else 0),z))
    return o
def blok(m,A_,B_,ma,mb=None):
    """bilah padat dari dua sisi sejajar; arah tiap permukaan dihitung dari titik tengahnya"""
    A_=[Vector(p) for p in A_]; B_=[Vector(p) for p in B_]; n=len(A_); mb=mb or ma; N_=lambda q:sum(((q[i]-q[0]).cross(q[i+1]-q[0]) for i in range(1,len(q)-1)),Vector())
    if N_(A_).dot(A_[0]-B_[0])<0: A_,B_=A_[::-1],B_[::-1]
    F=lambda q,mt: m.face([tuple(p) for p in q],[(0,0)]*len(q),mt); F(A_,ma); F(B_[::-1],mb)
    for i in range(n): F([A_[i],B_[i],B_[(i+1)%n],A_[(i+1)%n]],mb)
def dua(m,q,mt): m.face(q,[(0,0)]*4,mt); m.face(q[::-1],[(0,0)]*4,mt)
def rapat(m,poly,x1,x0,mat,bev=.008,sisi=-1,tepi=None):
    """pelat tebal dari garis tepi (z,y): muka luar di |x|=x1, belakang di x0, tepi luar membulat. sisi -1 = kanan motor"""
    if area(poly)<0: poly=poly[::-1]
    P=[]
    for i,p in enumerate(poly):   # potong sudut supaya tidak setajam garis jiplakan
        a,c=poly[i-1],poly[(i+1)%len(poly)]
        for q in(a,c): L=math.dist(p,q); t=min(.3,bev*.9/L); P.append((p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t))
    n=len(P); V=[Vector(p) for p in P]; N_=[]
    for i in range(n): t=(V[(i+1)%n]-V[i-1]).normalized(); N_.append(Vector((-t.y,t.x)))
    R3=[[(sisi*x,(V[i]+N_[i]*o).y,(V[i]+N_[i]*o).x) for i in range(n)] for x,o in((x0,0),(x1-bev*1.15,0),(x1,bev))]
    F=lambda q,mt: m.face(q if sisi<0 else q[::-1],[(p[2],p[1]) for p in q],mt)
    F(R3[-1],mat); F(R3[0][::-1],mat)
    for A_,B_,mt in zip(R3,R3[1:],(mat,tepi or mat)):
        for i in range(n): j=(i+1)%n; F([A_[i],A_[j],B_[j],B_[i]],mt)
def baut(m,z,y,x,sisi=-1,r=.0085):
    with m.push((sisi*x,y,z),(0,0,-sisi*pi/2)): m.lathe([(r*1.35,-.03),(r*1.35,0),(r*1.1,.002),(0,.002)],'crf_mesin_gelap',12)
    bolt(m,sisi*(x+.002),y,z,sisi,r*.78,'krom')
def disc(m,x,y,z,r0,r1,w,mat,n=30,holes=0):
    with m.push((x,y,z),(0,0,-pi/2)): m.lathe([(r0,-w/2),(r1,-w/2),(r1,w/2),(r0,w/2),(r0,-w/2)],mat,n)
    for i in range(holes):
        a=2*pi*i/holes; rr=r0+(r1-r0)*(.35+.32*(i%2))
        for s in(-1,1):
            with m.push((x+s*(w/2+.0006),y+math.cos(a)*rr,z+math.sin(a)*rr),(0,0,-s*pi/2)): m.cyl(0,0,0,.0052,.0003,'hitam',6)
def bolt(m,x,y,z,s=1,r=.008,mat='krom'):
    with m.push((x,y,z),(0,0,-s*pi/2)): m.lathe([(0,0),(r,0),(r,.005),(r*.6,.007),(r*.55,.003),(0,.003)],mat,8)
def roda(name,z,R,W,par,front):
    m=M(name,(0,R,z),par); ri=.190
    with m.push(r=(0,0,-pi/2)):
        # ban lebar profil bulat, UV: keliling x lebar
        P=[]; K=14
        for i in range(K+1):
            a=pi*(i/K-.5)*1.02; P.append((R-.046+.046*max(0,math.cos(a))**.8,W/2*math.sin(a)))
        w=W*.40; P=[(ri+.026,-w+.010),(ri+.030,-w-.001),(ri+.036,-w-.004)]+P+[(ri+.036,w+.004),(ri+.030,w+.001),(ri+.026,w-.010)]; n=48; L=[0]
        for a,c in zip(P,P[1:]): L.append(L[-1]+math.dist(a,c))
        rg=[[(r*math.sin(2*pi*k/n),y,r*math.cos(2*pi*k/n)) for k in range(n)] for r,y in P]
        for i in range(len(P)-1):
            for k in range(n):
                k2=(k+1)%n; q=[rg[i][k],rg[i][k2],rg[i+1][k2],rg[i+1][k]]; u=[(k/3,L[i]/L[-1]),((k+1)/3,L[i]/L[-1]),((k+1)/3,L[i+1]/L[-1]),(k/3,L[i+1]/L[-1])]; m.face(q,u,'crf_ban')
        # pelek: penampang tertutup, bibirnya tenggelam di dalam bibir ban
        m.lathe([(ri+.029,-w+.001),(ri+.012,-w*.62),(ri+.012,w*.62),(ri+.029,w-.001)],'crf_velg',48)
        V=[(ri+.020,w-.0005),(ri+.0165,w*.93),(ri+.015,w*.84),(ri+.004,w*.74),(ri+.001,w*.52),(ri-.009,w*.40),(ri-.011,w*.30)]; m.lathe(V+[(r,-y) for r,y in V[::-1]],'crf_velg',48)
        for a_,b_ in(((ri+.029,w-.001),(ri+.020,w-.0005)),((ri+.020,-w+.0005),(ri+.029,-w+.001))): m.lathe([a_,((a_[0]+b_[0])/2,math.copysign(w+.0022,a_[1])),b_],'crf_bibir',48)
        h=.062; m.lathe([(0,-h),(.017,-h),(.017,-h*.9),(.040,-h*.86),(.042,-h*.72),(.024,-h*.6),(.021,0),(.024,h*.6),(.042,h*.72),(.040,h*.86),(.017,h*.9),(.017,h),(0,h)],'baja',18)
    for i in range(32):
        a=i*2*pi/32; s=1 if i%2 else -1; o=a+(.62 if i%4<2 else -.62); x=s*.049
        m.tube([(x,math.cos(o)*.036,math.sin(o)*.036),(s*.012,math.cos(a)*(ri-.009),math.sin(a)*(ri-.009))],.0021,'baja',4,cap=False); 
        p=Vector((x,math.cos(o)*.036,math.sin(o)*.036)).lerp(Vector((s*.012,math.cos(a)*(ri-.009),math.sin(a)*(ri-.009))),.93); m.tube([tuple(p),(s*.012,math.cos(a)*(ri-.008),math.sin(a)*(ri-.008))],.0036,'baja',5,cap=False)
    if front: disc(m,.066,0,0,.082,.128,.0045,'baja',36,24); [m.tube([(.062,math.cos(a)*.036,math.sin(a)*.036),(.066,math.cos(a+.4)*.09,math.sin(a+.4)*.09)],.006,'hitam',4) for a in [i*2*pi/6 for i in range(6)]]
    else:
        disc(m,-.070,0,0,.066,.106,.0045,'baja',34,20); [m.tube([(-.062,math.cos(a)*.034,math.sin(a)*.034),(-.070,math.cos(a+.4)*.072,math.sin(a+.4)*.072)],.006,'baja',4) for a in [i*2*pi/5 for i in range(5)]]
        disc(m,.074,0,0,.045,.098,.006,'baja_gelap',40,10)
    return m.build()
reset(); root=empty('crf'); m=M('crf_body',(0,0,0),root); GZ=-WB/2; DZ=WB/2
# ---------- bodi ----------
seatT=[(-.52,.822,.052),(-.44,.838,.082),(-.30,.823,.104),(-.09,.799,.113),(-.01,.800,.108),(.08,.816,.092),(.19,.848,.070),(.285,.880,.050)]
seatB=[(-.52,.812),(-.44,.782),(-.30,.722),(-.235,.702),(-.163,.692),(-.076,.703),(.017,.736),(.106,.779),(.19,.830),(.285,.870)]
R_=[]
for i in range(27):
    z=-.52+.805*i/26; yt,w=lerp(seatT,z); yb,=lerp(seatB,z); h=max(.012,yt-yb); r=min(.032,h*.48); R_.append(rrect(z,w,yb,yt,r,4,.006))
loft(m,R_[::-1],'crf_jok')
nx=lambda z,y:.152-.05*(z+.57)-.02*max(0,(z+.2)/.1)*(z>-.2)
panel(m,tr(NOMOR_PANEL,XN),nx,bev=.018,step=.032)
sx=lambda z,y:.128+.055*min(1,max(0,(z-.14)/.26))-.006*max(0,(.66-y)/.13)-.02*max(0,(y-.83)/.05)
panel(m,tr(SAYAP,XS),sx,bev=.014,step=.03)
rx=lambda z,y:.108+.014*min(1,max(0,(z+.1)/.3))-.03*max(0,(-.28-z)/.2)-.012*max(0,(y-.8)/.08)
panel(m,tr(RANGKA,XR),rx,bev=.01,step=.034)
# penguat segitiga di bawah tangki
for s in(-1,1): m.tube([(s*.128,.728,.125),(s*.14,.768,.227),(s*.15,.757,.335)],.009,'crf_abu',6); m.tube([(s*.14,.768,.227),(s*.142,.70,.262)],.011,'crf_abu',6); m.tube([(s*.128,.728,.125),(s*.142,.685,.245)],.010,'crf_abu',6)
# tangki
T=[(.13,.80,.60,.075),(.2,.845,.60,.10),(.28,.880,.62,.112),(.34,.892,.64,.115),(.40,.893,.68,.10),(.445,.875,.72,.072)]
loft(m,[rrect(z,w,yb,yt,min(.035,w*.4),4,.004) for z,yt,yb,w in T][::-1],'crf_hitam'); m.cyl(0,.892,.34,.034,.018,'hitam',16); m.cyl(0,.91,.34,.022,.008,'baja_gelap',12)
# ekor
tl=[(-.79,.857,.836,.030),(-.75,.864,.815,.048),(-.66,.858,.800,.060),(-.55,.845,.780,.066),(-.44,.822,.745,.075)]
panel(m,tr(EKOR,XE),lambda z,y:.036+.036*min(1,max(0,(z+.79)/.1)),bev=.006,step=.03,th=.006)
R_=[]
for i in range(9): z=-.785+.33*i/8; yt,yb,w=lerp(tl,z); R_.append([(w,yt-.012,z),(w*.6,yt,z),(-w*.6,yt,z),(-w,yt-.012,z),(-w*.92,yb+.01,z),(w*.92,yb+.01,z)])
loft(m,R_[::-1],'crf_hitam'); m.box(-.022,.835,-.797,.022,.848,-.785,'crf_lampu_merah',.002)
# rangka pipa, radiator, saringan udara
fr='logam_hitam'
for s in(-1,1):
    m.tube(cr([(s*.03,.80,.44),(s*.085,.70,.30),(s*.10,.60,.08),(s*.10,.52,-.16),(s*.095,.36,-.22),(s*.085,.27,-.18)]),.017,fr,8); m.tube(cr([(s*.09,.60,.05),(s*.095,.70,-.25),(s*.06,.80,-.55)]),.011,fr,6); m.tube([(s*.10,.52,-.16),(s*.085,.70,-.36)],.010,fr,6)
m.tube(cr([(0,.86,.43),(0,.62,.415),(0,.50,.335),(0,.41,.262),(0,.33,.20)]),.022,fr,8); m.box(-.08,.52,-.16,.08,.69,.02,'hitam',.02); m.box(-.105,.50,.40,.105,.73,.455,'crf_hitam',.012)
[bolt(m,s*.106,y,.43,s,.006) for s in(-1,1) for y in(.55,.68)]
for s in(-1,1): m.box(s*.05,.665,.0,s*.095,.70,.09,'hitam',.01)
# ---------- mesin: semua garis sisi kanan dijiplak dari foto ----------
def slab(poly,x0,x1,mat,bev=.012):
    if area(poly)>0: poly=poly[::-1]
    cz=sum(p[0] for p in poly)/len(poly); cy=sum(p[1] for p in poly)/len(poly); k=1-bev/.12
    rr=[[(x,cy+(y-cy)*q,cz+(z-cz)*q) for z,y in poly] for x,q in((x0,k),(x0+bev,1),(x1-bev,1),(x1,k))]; m.grid(rr,mat,capa=True,capb=True)
MG,MS='crf_mesin_gelap','crf_mesin'
slab([(-.265,.46),(-.17,.60),(-.05,.61),(.0,.50),(.06,.49),(.235,.49),(.25,.44),(.225,.35),(.16,.29),(.09,.272),(-.06,.275),(-.20,.31),(-.262,.36)],-.07,.07,'hitam',.01)
slab([(-.13,.40),(-.11,.45),(-.05,.48),(.06,.485),(.235,.48),(.25,.44),(.225,.35),(.16,.29),(.09,.272),(-.06,.275),(-.11,.31)],-.105,.105,MG,.014)
rapat(m,tr([(556,545),(572,530),(610,524),(660,532),(682,545),(696,575),(712,590),(712,630),(700,655),(680,678),(655,690),(610,692),(570,684),(545,650),(536,600)],.122),.122,.09,MG,.010)   # rumah kopling
rapat(m,tr([(545,585),(550,560),(568,544),(592,538),(617,543),(635,560),(649,579),(656,598),(652,620),(640,640),(620,656),(598,660),(570,653),(550,634),(542,608)],.152),.152,.11,MG,.013)   # tutup besar
rapat(m,tr([(630,549),(662,545),(673,562),(673,580),(657,576)],.136),.136,.11,MS,.005); m.tube([(-.1375,y,z) for z,y in tr([(637,552),(662,573)],.1375)],.0022,'hitam',5)
cz,cy=.031,.398
with m.push((-.150,cy,cz),(0,0,pi/2)): m.lathe([(.064,-.01),(.064,.004),(.061,.007),(.0585,.007)],'hitam',36); m.lathe([(.0585,.004),(.0585,.016),(.0545,.021),(.049,.0225)],MG,36)
n=36; c=[(-.1726,cy+math.sin(2*pi*i/n)*.0492,cz+math.cos(2*pi*i/n)*.0492) for i in range(n)]; m.face(c,[uvc('blok',.5+math.cos(2*pi*i/n)*.49,.5-math.sin(2*pi*i/n)*.49) for i in range(n)],'crf_stiker')
for a in(62,118,22,-28,200,-90):   # takik di tepi tutup
    a=math.radians(a); m.tube([(-.1722+.000*k,cy+math.sin(a)*(.0465+k*.010),cz+math.cos(a)*(.0465+k*.010)) for k in(0,1)],.0022,'hitam',5)
rapat(m,tr([(652,634),(660,615),(674,607),(692,610),(706,622),(704,640),(691,655),(673,669),(652,668),(642,655)],.142),.142,.10,MG,.010)   # tutup pompa bersirip
for q in([(664,622),(672,630),(684,634),(698,632)],[(655,637),(664,646),(676,651),(690,647)],[(650,652),(657,660),(668,664)]):
    m.tube(cr([(-.1425,y,z) for z,y in tr(q,.1425)],3),.0045,'hitam',6); m.tube(cr([(-.1432,y-.0055,z) for z,y in tr(q,.1432)],3),.0012,MS,4)
rapat(m,tr([(587,660),(629,667),(625,677),(587,670)],.134),.134,.11,'baja',.002); rapat(m,tr([(590,662.5),(626,668.5),(623,674.5),(590,668)],.1352),.1352,.13,'hitam_kilap',.001)
for q in((606,533),(646,540),(690,580),(703,612),(700,645),(683,664),(666,681),(602,688),(568,672)): baut(m,*bp(*q,.124),.124)
baut(m,*bp(645,586,.140),.140); baut(m,*bp(667,597,.138),.138,r=.011)
rapat(m,tr([(570,541),(573,530),(585,522),(597,527),(596,540)],.130),.130,.10,'baja',.004); m.tube([(-.13,y,z) for z,y in tr([(612,528),(640,532),(668,536)],.13)],.006,'hitam_kilap',7)
# silinder: sirip tebal keperakan, tulang tegak, lalu kepala silinder
CZ,HX,HZ=0,.088,.083
with m.push((0,.49,.165),(.14,0,0)), m.push((0,-.49,0),(0,0,0)):
    m.box(-.066,.47,CZ-.060,.066,.62,CZ+.060,MS,.012)
    for i in range(11):
        y=.4915+i*.0100; e=.004*math.sin(i*.33); m.box(-HX-e,y,CZ-HZ-e,HX+e,y+.0056,CZ+HZ+e,'crf_sirip',.0022)
    for z in(-.055,-.012,.030,.064): m.box(-HX+.013,.490,CZ+z-.006,-HX+.03,.598,CZ+z+.006,'crf_sirip',.003); m.box(HX-.02,.490,CZ+z-.006,HX-.004,.598,CZ+z+.006,'crf_sirip',.003)
    for x in(-.05,.0,.05): m.box(x-.006,.490,CZ+HZ-.02,x+.006,.598,CZ+HZ-.004,'crf_sirip',.003)
    m.box(-HX+.003,.600,CZ-HZ+.004,HX-.003,.628,CZ+HZ-.002,MS,.009); m.box(-HX+.007,.6265,CZ-HZ+.010,HX-.007,.632,CZ+HZ-.006,'hitam',.002); m.box(-HX+.004,.631,CZ-HZ+.008,HX-.004,.662,CZ+HZ-.004,MS,.014)
    m.box(-.066,.655,CZ-.058,.066,.690,CZ+.055,MS,.018)
    for z,y in((-.062,.614),(.02,.614),(.066,.614),(.05,.647)): bolt(m,-HX+.002,y,CZ+z,-1,.0065)
rapat(m,tr([(709,432),(711,385),(716,374),(728,370),(738,376),(740,404),(738,440)],.090),.090,.045,MS,.007); m.box(-.0925,.622,.118,-.088,.640,.146,'hitam',.003)   # menara tutup klep
baut(m,.262,.500,.070); m.tube(cr([(-.045,.525,.240),(-.055,.522,.268),(-.075,.500,.282),(-.10,.482,.282),(-.125,.472,.268)]),.0135,'crf_tembaga',10); m.ball(-.10,.482,.282,.0142,'crf_tembaga',10,8)
# kotak filter udara segi enam, leher karburator, tabung samping
rapat(m,tr([(609,420),(612,396),(630,386),(646,389),(658,402),(673,424),(652,460),(634,455),(616,441)],.140),.140,.075,MG,.008); rapat(m,tr([(619,432),(628,412),(641,400),(651,402),(667,426),(650,457),(634,452),(620,441)],.156),.156,.13,'crf_abu',.007)
for q in([(629,420),(664,429)],[(626,432),(655,441)]): m.tube([(-.1565,y,z) for z,y in tr(q,.1565)],.0017,'hitam',5)
z,y=bp(643,410,.1563)
with m.push((-.1558,y,z),(0,0,pi/2)): m.cyl(0,0,0,.006,.001,'hitam',10)
q=[(-.115,y,z) for z,y in tr([(577,411),(592,418),(616,430)],.115)]; m.tube(q,[.013,.0165,.018],'hitam',12); m.tube([tuple(Vector(q[1]).lerp(Vector(q[2]),t)) for t in(.05,.2)],.0205,'baja_gelap',12); m.tube([tuple(Vector(q[1]).lerp(Vector(q[2]),t)) for t in(.45,.6)],.021,'hitam_kilap',12)
rapat(m,tr([(540,455),(544,438),(552,428),(583,427),(589,436),(581,463),(562,460)],.105),.105,.05,MS,.010)
m.tube(cr([(-.10,y,z) for z,y in tr([(664,404),(676,397),(692,398),(710,404)],.10)]),.0055,'hitam_kilap',7); m.tube(cr([(-.095,y,z) for z,y in tr([(672,412),(688,406),(708,410)],.095)]),.0045,'baja_gelap',6)
m.tube(cr([(-.06,.60,-.02),(0,.61,.04),(.0,.60,.10)]),.026,'hitam',8)
# sisi kiri mesin: tutup magnet & rumah gir
slab([(-.11,.40),(-.08,.455),(.0,.475),(.09,.47),(.13,.42),(.12,.33),(.05,.29),(-.05,.30)],.09,.128,MG,.014)
with m.push((.126,.39,.045),(0,0,-pi/2)): m.lathe([(.068,-.01),(.068,.006),(.062,.014),(.052,.016)],MG,32); m.lathe([(.052,.016),(.050,.013),(.020,.013),(.018,.016),(0,.016)],MS,32)
for i in range(6): a=i*pi/3+.3; baut(m,.045+math.cos(a)*.078,.39+math.sin(a)*.078,.126,1,.007)
# pelindung mesin: tampak atas berbentuk U, depannya membulat dan condong; tepi atas & lubang dijiplak dari foto
ST=[(-.045,.291),(.045,.289),(.078,.283),(.109,.292),(.130,.302),(.174,.310),(.201,.328),(.216,.353),(.233,.39),(.250,.43),(.29,.455)]; SF=[(.254,.115),(.262,.140),(.281,.179),(.316,.230),(.352,.262),(.397,.283),(.46,.296)]
NC,NV=30,9
def spel(c,v,k=0):
    """c 0..1 dari ujung belakang kanan, lewat depan, ke ujung belakang kiri; v 0..1 bawah ke atas"""
    s_=-1 if c<=.5 else 1; t=1-abs(c-.5)*2; w=.119; lz=lambda zf: (-.045+(zf-.125+.045)*t/.55) if t<.55 else zf-.125+.125*math.sin((t-.55)/.45*pi/2)
    yt=lerp(ST,lz(.296))[0]; y=.254+v*(yt-.254); zf=lerp(SF,y)[0]; z=lz(zf); x=w if t<.55 else w*max(0,math.cos((t-.55)/.45*pi/2))**.75
    return (s_*(x-k)*(1-.22*(1-min(1,v*3.2))**2) if x>k else 0,y+k*(v==0),z-k*(t>.55))
G_=[[spel(j_/NC,(i_/NV)**1.25) for j_ in range(NC+1)] for i_ in range(NV+1)]; H_=[[spel(j_/NC,(i_/NV)**1.25,.005) for j_ in range(NC+1)] for i_ in range(NV+1)]
for i in range(NV):
    for k in range(NC): q=[G_[i][k],G_[i][k+1],G_[i+1][k+1],G_[i+1][k]]; m.face(q,[(0,0)]*4,'crf_matte'); m.face([H_[i][k],H_[i][k+1],H_[i+1][k+1],H_[i+1][k]][::-1],[(0,0)]*4,'hitam')
for k in range(NC//2): q=[G_[0][k],G_[0][NC-k],G_[0][NC-k-1],G_[0][k+1]]; m.face(q,[(0,0)]*4,'crf_matte') if k<NC//2-1 else m.face(q[:3],[(0,0)]*3,'crf_matte')
for k in range(NC): dua(m,[G_[-1][k],G_[-1][k+1],H_[-1][k+1],H_[-1][k]],'crf_matte')
m.tube(G_[-1],.0028,'crf_matte',6)
def kena(a,b_):
    """titik foto -> titik terdekat kamera pada pelindung mesin"""
    best=None
    for i in range(NV):
        for k in range(NC*2//3):
            q=[Vector(G_[i][k]),Vector(G_[i][k+1]),Vector(G_[i+1][k+1]),Vector(G_[i+1][k])]
            for t in((0,1,2),(0,2,3)):
                A_,B_,D_=[q[e] for e in t]; (ax,ay),(bx,by),(dx,dy)=px(A_),px(B_),px(D_); d=(bx-ax)*(dy-ay)-(dx-ax)*(by-ay)
                if abs(d)<1e-6: continue
                u=((a-ax)*(dy-ay)-(dx-ax)*(b_-ay))/d; w=((bx-ax)*(b_-ay)-(a-ax)*(by-ay))/d
                if min(u,w,1-u-w)<-1e-6: continue
                h=A_+(B_-A_)*u+(D_-A_)*w; l=(h-C).length
                if best is None or l<best[0]: best=(l,h+(C-h).normalized()*.0012)
    return best and best[1]
nl=0
for a,b_,r in((716,714,9),(737,719,10),(735,697,8),(759,702,9),(751,681,7.5),(778,684,8),(763,659,6),(792,661,8),(806,628,9)):
    q=[kena(a+math.cos(t)*r*.94+math.sin(t)*r*.25,b_-math.cos(t)*r*.36+math.sin(t)*r*.56) for t in [2*pi*i/14 for i in range(14)]]
    if all(q):
        nl+=1; nn=(q[4]-q[0]).cross(q[8]-q[0]); q=q if nn.dot(C-q[0])>0 else q[::-1]; m.face([tuple(p) for p in q],[(0,0)]*14,'crf_lubang'); m.face([(-p.x,p.y,p.z) for p in q[::-1]],[(0,0)]*14,'crf_lubang')
print('LUBANG',nl)
# ---------- knalpot ----------
m.tube(cr([(-.10,.482,.282),(-.125,.472,.268)]+[(-.135,y,z) for z,y in tr([(728,541),(706,540),(684,532),(662,518),(643,503),(622,492),(603,494),(580,503),(558,509)],.135)]+[(-.112,.492,-.12),(-.088,.515,-.20),(-.082,.56,-.29),(-.084,.60,-.36)],6),.0142,'crf_tembaga',12); q=[(-.135,y,z) for z,y in tr([(640,501),(634,497)],.135)]; m.tube(q,.0162,'crf_tembaga',12)
a=Vector((-.072,.600,-.365)); c=Vector((-.094,.768,-.695)); dr=(c-a).normalized(); q=Vector((0,1,0)).rotation_difference(dr); m.T.append(m.T[-1]@Matrix.Translation(a)@q.to_matrix().to_4x4()); L=(c-a).length
m.lathe([(.019,-.03),(.03,-.01),(.050,.03),(.058,.05)],'crf_titan',22); m.lathe([(.058,.05),(.060,.052),(.060,.075),(.057,.077)],'baja_gelap',22); m.lathe([(.057,.077),(.059,L-.075)],'crf_titan',22); m.lathe([(.059,L-.075),(.0615,L-.073),(.0615,L-.055),(.059,L-.052)],'baja',22); m.lathe([(.059,L-.052),(.056,L-.02),(.043,L),(.034,L+.004),(.030,L),(.030,L-.04),(0,L-.04)],'crf_titan',22)
n=6; aa=[-2.35+i*.16 for i in range(n)]; 
for i in range(n-1): p=[(math.sin(aa[i+k])*.0598,yy,math.cos(aa[i+k])*.0598) for k,yy in((0,.295),(1,.295),(1,.215),(0,.215))]; u=[uvc('knalpot',1-k_,1-(i+j_)/(n-1)) for j_,k_ in((0,1),(1,1),(1,0),(0,0))]; nrm=(Vector(p[1])-Vector(p[0])).cross(Vector(p[2])-Vector(p[0])); ok=nrm.dot(Vector((p[0][0],0,p[0][2])))>0; m.face(p if ok else p[::-1],u if ok else u[::-1],'crf_stiker')
m.T.pop()
m.tube([(-.10,.69,-.42),(-.145,.665,-.47)],.007,'hitam',6)
# ---------- lengan ayun, rantai, peredam ----------
def beam(x,w):
    A_=[(-.245,.405),(-.245,.325),(GZ-.03,.262),(GZ-.03,.312)]; 
    P=[(a,b_) for a,b_ in A_]; o=[(x-w,b_,a) for a,b_ in P]; i=[(x+w,b_,a) for a,b_ in P]
    blok(m,o,i,'baja')
    for s in(-1,1):
        X=x+s*(w+.0012); I=[(-.255,.394),(-.255,.338),(GZ+.03,.2765),(GZ+.03,.3065)]; f=[(X,b_,a) for a,b_ in I]; U_=[(1,0),(1,1),(0,1),(0,0)]; u=[uvc('ayun',a if s<0 else 1-a,b_) for a,b_ in U_]; nn=(Vector(f[1])-Vector(f[0])).cross(Vector(f[2])-Vector(f[0])); ok=nn.x*s>0; m.face(f if ok else f[::-1],u if ok else u[::-1],'crf_stiker')
        with m.push((X,RR+.003,GZ+.005),(0,0,-s*pi/2)): m.lathe([(0,.004),(.007,.004),(.007,.001),(.015,.001),(.017,.006),(.015,.008)] if 0 else [(.017,0),(.017,.005),(.008,.006),(.008,.003),(0,.003)],'krom',14)
beam(-.105,.0125); beam(.105,.0125); m.box(-.105,.335,-.30,.105,.40,-.25,'baja_gelap',.01)
with m.push((-.135,RR,GZ),(0,0,-pi/2)): m.cyl(0,-.006,0,.012,.28,'baja',10); m.cyl(0,-.012,0,.009,.01,'krom',6)
for s in(-1,1): m.box(s*.092,.262,GZ-.055,s*.118,.306,GZ-.028,'baja',.004); m.tube([(s*.105,.285,GZ-.055),(s*.105,.285,GZ-.075)],.005,'krom',6)
ch=[(.074,RR+.098,GZ),(.074,.44,-.12),(.074,.41,-.085),(.074,.36,-.10),(.074,RR-.098,GZ)]; m.tube(ch,.0065,'baja_gelap',5)
m.tube(cr([(0,.36,-.27),(0,.50,-.245),(0,.62,-.22)],2),.021,'emas',10); m.tube([(math.cos(t*1.3)*.034,.42+t*.0042,-.258+t*.0009+math.sin(t*1.3)*.034) for t in range(40)],.005,'hitam',4)
m.box(-.112,.345,GZ+.005,-.062,.40,GZ+.065,'crf_hitam',.012); m.tube(cr([(-.09,.378,GZ+.05),(-.1,.385,-.50),(-.115,.41,-.34),(-.11,.42,-.24)]),.0065,'hitam',6) # kaliper & selang rem belakang
m.quad((-.13,.40,-.27),(-.13,.40,-.27),(-.13,.40,-.27),(-.13,.40,-.27),'hitam') if 0 else None

# pelindung samping (crash bar), pijakan, pedal
# rangka samping, pelindung kaki, pijakan (kanan dijiplak, kiri dicerminkan)
def garis(q,x,r,mat,s,n=8,k=5): m.tube(cr([(s*x,y,z) for z,y in tr(q,x)],k),r,mat,n)
for s in(-1,1):
    garis([(627,451),(606,455),(590,464),(577,488),(557,534),(539,588),(529,611)],.180,.0078,'crf_hitam',s,10); z,y=bp(628,450.5,.180); m.tube([(s*.180,y,z),(s*.180,y+.001,z+.004)],[.0082,.006],'baja_gelap',10)
    garis([(580,466),(556,474),(538,488),(528,512),(518,550),(511,585),(510,612)],.135,.0145,'crf_hitam',s,12)
    rapat(m,tr([(457,536),(472,530),(486,536),(500,561),(517,562),(530,585),(526,606),(505,616),(472,603),(458,586)],.126),.126,.09,'crf_hitam',.006,s); rapat(m,tr([(459,545),(468,538),(478,556),(480,580),(470,598),(460,588)],.130),.130,.12,'crf_abu',.003,s)
    q=tr([(492,528),(508,531),(502,560)],.128); m.tube([(s*.128,y,z) for z,y in q],.0022,'baja',5,closed=True); m.face([(s*.127,y,z) for z,y in (q if (area(q)>0)==(s<0) else q[::-1])],[(0,0)]*3,'hitam')
    garis([(472,487),(480,502),(500,513),(522,510)],.118,.0085,'crf_hitam',s); garis([(440,430),(462,470),(478,474)],.125,.0095,'baja_gelap',s); garis([(470,474),(452,488),(430,482)],.150,.0085,'crf_hitam',s)
    rapat(m,tr([(466,612),(485,615),(518,612),(530,600),(534,630),(520,637),(500,628),(470,630)],.150),.150,.12,'crf_hitam',.004,s)
    for a_,b_,x_ in((478,619,.151),(468,636,.145),(490,664,.135),(527,690,.13)): baut(m,*bp(a_,b_,x_),x_,s,.0085)
    garis([(517,658),(521,672),(535,685),(562,691)],.140,.0085,'crf_hitam',s); garis([(538,640),(548,658),(566,672)],.150,.007,'crf_hitam',s); garis([(500,640),(512,660),(520,690),(552,706)],.120,.010,MG,s)
    m.box(s*.125,.275,-.065,s*.205,.290,-.028,'crf_hitam',.004); [m.box(s*(.14+i*.02),.290,-.062,s*(.144+i*.02),.297,-.031,'baja_gelap') for i in range(4)]; m.tube([(s*.10,.283,-.05),(s*.14,.282,-.045)],.010,'crf_hitam',6)
m.tube([(.13,.33,.0),(.155,.325,.1)],.007,'baja',6); m.tube([(.15,.325,.1),(.19,.325,.1)],.0085,'hitam',6)
# pelat nomor, persis letaknya di foto
pc=Vector((-.185,.452,.50)); 
with m.push(tuple(pc),(0,math.radians(-39),0)):
    m.box(-.105,-.042,-.004,.105,.042,.0,'hitam',.002); m.face([(-.105,-.042,.0014),(.105,-.042,.0014),(.105,.042,.0014),(-.105,.042,.0014)],[uvc('nopol',0,1),uvc('nopol',1,1),uvc('nopol',1,0),uvc('nopol',0,0)],'crf_stiker')
[m.tube([(x,.515,.43),(x-.02,.475,.445),(x2,.462,z)],.006,'hitam',6) for x,x2,z in((-.09,-.215,.460),(-.06,-.155,.505))]
body=m.build()
# standar samping (sisi kiri), tegak saat motor dikendarai
st=M('crf_standar',(.080,.255,-.05),root); st.tube([(0,0,0),(.058,-.12,-.022),(.112,-.247,-.05)],[.012,.0125,.011],'crf_hitam',8); st.cyl(.113,-.254,-.05,.026,.007,'crf_hitam',14); st.tube([(-.01,.01,0),(.04,-.05,.02)],.006,'baja',5); st.build()
# ---------- setang & garpu: poros miring ----------
top=Vector((0,.915,.385)); bot=Vector((0,.30,DZ-.035-.02)); rake=math.atan2(bot.z-top.z,top.y-bot.y)
RK=empty('crf_rake',(0,.90,.392),root); RK.rotation_mode='XYZ'; RK.rotation_euler=(-rake,0,0); bpy.context.view_layer.update(); SR=empty('crf_steer',(0,0,0),None); SR.parent=RK; SR.location=(0,0,0); bpy.context.view_layer.update()
f=M('crf_depan',(0,0,0),SR); ax=(bot-top).normalized(); fw=Vector((0,math.sin(rake),math.cos(rake))); FO=.045
def fp(t,x,o=FO): p=top+ax*t+fw*o; return (x,p.y,p.z)
LT=(bot-top).length; TM=.375
for s in(-1,1):
    x=s*.1; f.tube([fp(-.012,x),fp(TM+.02,x)],.0235,'crf_emas',18); f.tube([fp(-.02,x),fp(-.010,x)],.019,'baja',14)
    f.tube([fp(TM,x),fp(TM+.012,x),fp(TM+.02,x),fp(LT-.075,x),fp(LT-.06,x)],[.031,.034,.034,.034,.031],'crf_hitam',18); f.tube([fp(LT-.06,x),fp(LT-.05,x)],.036,'baja_gelap',16)
    f.tube([fp(LT-.05,x),fp(LT-.02,x)],.029,'baja',14); p=fp(LT,x); f.box(x-.026,RF-.045,DZ-.075,x+.026,RF+.028,DZ+.024,'baja',.012)
    with f.push((x+s*.026,RF,DZ),(0,0,-s*pi/2)): f.lathe([(.016,0),(.016,.008),(.009,.009),(.009,.004),(0,.004)],'krom',10)
    bolt(f,x+s*.026,RF+.02,DZ-.05,s,.006)
    for t0 in(.0,.195):  # segitiga penjepit
        f.tube([fp(t0,x),fp(t0+(.026 if t0==0 else .052),x)],.0325 if t0==0 else .034,'baja' if t0 else 'baja',16); 
        for k in ((.012,) if t0==0 else (.014,.038)): p=fp(t0+k,x+s*.012,FO+.030); bolt(f,x+s*.034,p[1],p[2]-.02,s,.0075)
    # stiker garpu melingkar
    def wrap(n_,t0,t1,r,a0,a1,flip):
        K=5
        for i in range(K):
            P=[];Q=[]
            for (ti,ai) in((t0,i),(t1,i),(t1,i+1),(t0,i+1)):
                a=a0+(a1-a0)*ai/K; c_=top+ax*ti+fw*FO; o=Vector((1,0,0))*math.sin(a)*r+fw*math.cos(a)*r; P.append((x+o.x,c_.y+o.y,c_.z+o.z)); Q.append(uvc(n_,0 if ti==t0 else 1,ai/K if not flip else 1-ai/K))
            nn=(Vector(P[1])-Vector(P[0])).cross(Vector(P[2])-Vector(P[0])); mid=(Vector(P[0])+Vector(P[2]))/2-(top+ax*((t0+t1)/2)+fw*FO)-Vector((x,0,0)); ok=nn.dot(mid)>0; f.face(P if ok else P[::-1],Q if ok else Q[::-1],'crf_stiker')
    o=1 if s>0 else -1; wrap('garpu',.445,.60,.0346,o*1.45,o*.45,s<0); wrap('garpu2',.50,.60,.0346,o*.30,-o*.5,s<0); wrap('tabung',.262,.355,.0241,o*1.75,o*.35,s<0)
# segitiga atas & bawah
def plate(t,h,mat):
    a=[(-.13,FO-.02),(-.06,-.035),(.06,-.035),(.13,FO-.02),(.115,FO+.03),(.05,FO+.0),(-.05,FO+.0),(-.115,FO+.03)]; P0=[tuple(Vector(fp(t,x,o))) for x,o in a]; P1=[tuple(Vector(fp(t+h,x,o))) for x,o in a]; blok(f,P0,P1,mat)
plate(.0,.024,'baja'); plate(.20,.04,'baja'); f.tube([fp(-.01,0,0),fp(.24,0,0)],.024,'hitam',12)
# setang
HB=[(-.415,0.979,.285),(-.25,0.979,.330),(-.17,0.972,.350),(-.085,0.929,.392),(0,0.922,.396),(.085,0.929,.392),(.17,0.972,.350),(.25,0.979,.330),(.415,0.979,.285)]
f.tube(cr(HB,4),.0135,'crf_hitam',10); 
for s in(-1,1):
    f.box(s*.045,0.892,.375,s*.075,0.942,.418,'baja_gelap',.006); d0=Vector((s*.27,0.979,.325)); d1=Vector((s*.418,0.979,.284)); dd=(d1-d0)
    gp=[tuple(d0+dd*t) for t in(0,.03,.04,0.897,0.907,0.987,0.997)]; f.tube(gp,[.024,.024,.0175,.0175,.023,.023,.016],'karet',14); [f.tube([tuple(d0+dd*(.1+i*.07)),tuple(d0+dd*(.13+i*.07))],.0186,'karet',12) for i in range(12)]
    e=d1+dd*.03; f.tube([tuple(e),tuple(e+dd.normalized()*.022)],[.0215,.024],'crf_hitam',14); f.tube([tuple(e+dd.normalized()*.021),tuple(e+dd.normalized()*.026)],[.018,.012],'baja_gelap',12)
    # tuas + pelindung berstiker ORCA
    lv=cr([(s*.205,0.973,.352),(s*.235,0.971,.385),(s*.33,0.968,.372),(s*.430,0.967,.335)],5); f.tube(lv,[.012]*len(lv),'crf_hitam',8); f.ball(s*.432,0.967,.334,.017,'crf_hitam',12,8)
    a_,c_=Vector((s*.285,0.969,.3795)),Vector((s*.375,0.967,.357)); nn=Vector((-(c_-a_).z*s,0,(c_-a_).x*s)).normalized(); nn=nn if nn.z>0 else -nn; off=nn*.0165; h=.0095; q_=[a_+off-Vector((0,h,0)),c_+off-Vector((0,h,0)),c_+off+Vector((0,h,0)),a_+off+Vector((0,h,0))]
    if s<0: q_=[q_[1],q_[0],q_[3],q_[2]]
    f.face([tuple(p) for p in q_],[uvc('tuas',0,1),uvc('tuas',1,1),uvc('tuas',1,0),uvc('tuas',0,0)],'crf_stiker')
    f.box(s*.205,0.952,.315,s*.25,1.007,.365,'crf_hitam',.012); f.tube(cr([(s*.255,0.987,.335),(s*.20,1.022,.35),(s*.13,0.997,.40),(s*.05,0.897,.45)]),.0055,'hitam',6)
f.box(-.195,0.992,.325,-.145,1.032,.372,'crf_hitam',.006); f.box(-.197,1.029,.323,-.143,1.036,.374,'baja_gelap',.003); f.box(.215,0.997,.32,.255,1.022,.35,'hitam',.006); f.box(.222,1.012,.35,.246,1.021,.353,'plastik_merah',.001)
# layar instrumen di belakang papan nomor
with f.push((-.02,1.0,.455),(-.5,0,0)): f.box(-.095,-.03,-.012,.095,.045,.012,'crf_hitam',.012); f.box(-.08,-.018,-.0135,.08,.036,-.011,'hitam_kilap',.003)
f.tube(cr([(-.15,1.02,.36),(-.08,1.055,.42),(.03,1.07,.49),(.10,1.02,.53),(.12,.92,.54)]),.006,'hitam',7); f.tube(cr([(-.2,1.0,.35),(-.14,.94,.36),(-.125,.80,.40),(-.10,.66,.42)]),.006,'hitam',6); f.tube(cr([(.12,.96,.55),(.135,.80,.55),(.142,.62,.60),(.135,.45,.66),(.12,.38,.71)]),.006,'hitam',6); f.box(.125,.50,.59,.15,.60,.625,'hitam',.006)
# papan nomor + lampu (perisai)
with f.push((0,.955,.545),(-math.radians(24),0,0)):
    def face2(P,zf,mat,cellname=None,bx=None,back=.012):
        if area(P)<0: P=P[::-1]
        E=dens(P,.03); V=[Vector(p) for p in E]; n=len(V); xs=[p[0] for p in P]; ys=[p[1] for p in P]; y=min(ys)+.012
        while y<max(ys):
            x=min(xs)+.012
            while x<max(xs):
                if inside((x,y),P) and dist((x,y),P)>.009: V.append(Vector((x,y)))
                x+=.024
            y+=.022
        vo,_,fo,*_q=delaunay_2d_cdt(V,[],[list(range(n))],1,1e-5); bx_=bx or (min(xs),min(ys),max(xs),max(ys)); z_=lambda p:zf(*p)-.007*(1-min(1,dist(p,P)/.009))**2
        for t in fo:
            q=[(vo[i].x,vo[i].y,z_(vo[i])) for i in t]; u=[uvc(cellname,(vo[i].x-bx_[0])/(bx_[2]-bx_[0]),(bx_[3]-vo[i].y)/(bx_[3]-bx_[1])) if cellname else tuple(vo[i]) for i in t]; f.face(q,u,mat); f.face([(a,b_,c-back) for a,b_,c in q][::-1],u[::-1],'crf_hitam')
        for i in range(n): a,c=V[i],V[(i+1)%n]; f.face([(a.x,a.y,z_(a)),(a.x,a.y,z_(a)-back),(c.x,c.y,z_(c)-back),(c.x,c.y,z_(c))],[(0,0)]*4,'crf_hitam')
    mir=lambda P:P+[(-a,b_) for a,b_ in P[::-1]]
    zf=lambda x,y:-1.5*x*x-.02*max(0,(abs(x)-.09)/.05); SHD=mir([(.0,.092),(.104,.086),(.118,.074),(.138,-.012),(.118,-.052),(.082,-.030),(.0,-.030)]); face2([p for i,p in enumerate(SHD) if p not in SHD[:i]],zf,'crf_stiker','muka',(-.138,-.075,.138,.094))
    # sayap samping perisai
    for s in(-1,1):
        P=[(s*.128,.0),(s*.140,-.012),(s*.122,-.055),(s*.092,-.140),(s*.060,-.185),(s*.074,-.12),(s*.090,-.05)]; face2(P,lambda x,y:-.006-1.6*x*x,'crf_abu')
        Q=[(-.005,.012),(.10,-.052),(.118,-.092),(.02,-.045)]; q=[(s*(.138-.012*a/.1),b_-.03,-.035-a*1.05) for a,b_ in Q]; q2=[(p[0]-s*.006,p[1],p[2]) for p in q]; blok(f,q,q2,'crf_abu','crf_hitam')
        Q=[(.0,-.055),(.085,-.120),(.13,-.215),(.02,-.13)]; q=[(s*(.126-.02*a/.1),b_-.005,-.045-a*.85) for a,b_ in Q]; q2=[(p[0]-s*.006,p[1],p[2]) for p in q]; blok(f,q,q2,'crf_putih','crf_hitam')
    # rumah lampu segi delapan
    oc=lambda k,cy=-.108:[(a*k,cy+b_*k) for a,b_ in((-.052,.072),(.052,.072),(.088,.036),(.088,-.040),(.055,-.078),(-.055,-.078),(-.088,-.040),(-.088,.036))]
    rg=[[(a,b_,z) for a,b_ in oc(k)] for k,z in((1.0,-.06),(1.04,.0),(.98,.018),(.90,.020),(.84,.010))]; f.grid([r[::-1] for r in rg],'crf_hitam'); f.face([(a,b_,.0102) for a,b_ in oc(.845)][::-1],[(0,0)]*8,'crf_matte')
    q=.040; f.box(-q,-.108-q,.008,q,-.108+q,.016,'crf_abu',.003); f.face([(-q,-.108-q,.0166),(q,-.108-q,.0166),(q,-.108+q,.0166),(-q,-.108+q,.0166)],[uvc('lampu',.14,.90),uvc('lampu',.86,.90),uvc('lampu',.86,.10),uvc('lampu',.14,.10)],'crf_lampu')
    for a,b_ in((-.066,-.07),(.066,-.07),(-.072,-.128),(.072,-.128),(-.045,-.168),(.045,-.168)):
        with f.push((a,b_,.0125),(pi/2,0,0)): f.lathe([(0,0),(.0055,0),(.0055,.003),(.0025,.004),(0,.002)],'krom',8)
    chin=[(-.080,-.150),(.080,-.150),(.052,-.215),(.0,-.235),(-.052,-.215)]; face2(chin,lambda x,y:-.004-1.2*x*x+(y+.15)*.25,'crf_hitam')
    f.box(-.07,-.17,-.075,.07,.06,-.03,'crf_hitam',.015)
# spatbor depan: melengkung mengikuti roda, stiker dari atas
for TOPS in SPAT:   # tiap bilah: kulit atas berstiker, kulit bawah hitam, tepi berlis
    n_=len(TOPS[0])
    for i in range(len(TOPS)-1):
        for k in range(n_-1):
            c4=[TOPS[i][k],TOPS[i][k+1],TOPS[i+1][k+1],TOPS[i+1][k]]; q=[p for p,_ in c4]; u=[uvc('spatbor',a,b_) for _,(a,b_) in c4]; f.face(q[::-1],u[::-1],'crf_stiker'); f.face([(a*.985,b_-.005,c) for a,b_,c in q],u,'crf_hitam')
    A0,A1=[p for p,_ in TOPS[0]],[p for p,_ in TOPS[-1]]; L0,L1=[r[0][0] for r in TOPS],[r[-1][0] for r in TOPS]
    if TOPS is SPAT[0]: E_=[L0[::-1]+A0[1:-1]+L1,A1[:4],A1[-4:]]
    else: E_=[A0[:4][::-1]+L0[1:]+A1[1:-1]+L1[::-1][:-1]+A0[-4:][::-1]]
    for e in E_: [dua(f,[a,c,(c[0]*.985,c[1]-.005,c[2]),(a[0]*.985,a[1]-.005,a[2])],'crf_hitam') for a,c in zip(e,e[1:])]; f.tube(e,.0024,'crf_hitam',6)
f.box(-.05,.735,.53,.05,.762,.66,'hitam',.006)
# sayap lumpur di belakang garpu
q=[(.056,.735,.548),(.060,.690,.560),(.058,.640,.556),(.052,.590,.540),(.040,.555,.522)]; [dua(f,[(-a[0],a[1],a[2]),(a[0],a[1],a[2]),(c[0],c[1],c[2]),(-c[0],c[1],c[2])],'crf_matte') for a,c in zip(q,q[1:])]
# kaliper depan emas (sisi kiri), pelindung as (slider) sisi kanan & kiri
f.box(.074,.375,DZ-.13,.112,.445,DZ-.075,'crf_emas',.012); f.box(.06,.385,DZ-.12,.078,.435,DZ-.085,'baja_gelap',.004)
for s in(-1,1):
    with f.push((s*.126,RF+.012,DZ-.055),(0,0,-s*pi/2)): f.lathe([(.020,0),(.020,.018),(.024,.02),(.024,.034),(.021,.036)],'crf_emas',16); f.lathe([(.021,.036),(.030,.040),(.032,.065),(.027,.088),(.013,.096),(0,.096)],'crf_hitam',16); f.lathe([(.011,.0965),(.009,.0985),(0,.0985)],'crf_emas',10)
f.build()
roda('crf_wf',DZ,RF,.123,SR,True); roda('crf_wr',GZ,RR,.146,root,False)
tris=sum(len(p.vertices)-2 for o in bpy.context.scene.objects if o.type=='MESH' for p in o.data.polygons); print('SEGITIGA',tris)
export('crf')
k=1.08; q=lambda v:[round(x*k,4) for x in v]
json.dump({'crf':{'k':k,'x0':0,'x1':0,'z0':-.5,'z1':-.3,'yc':.8,'wheel':round(RR*k,4),'len':q([-1.0,1.0]),'width':.42,'seat':q([0,.79,-.10]),'grip':[round(.90*k,4),round(.392*k,4),round(rake,4)],'hand':q([.335,1.021,.222]),'foot':q([.17,.300,-.045])}},open(os.path.join(ROOT,'blender','data_crf.json'),'w'))
# ---------- render sudut foto ----------
if len(sys.argv)>1 and sys.argv[1]!='b':
    TX=os.path.join(ROOT,'public','textures'); mats={'crf_stiker':('#fff',.32,0,'crf'),'crf_ban':('#fff',.92,0,'crf_ban'),'crf_lampu':('#fff',.2,0,'crf'),'crf_hitam':('#0c0d10',.25,.0),'crf_matte':('#17181a',.6,0),'crf_abu':('#3b3f49',.32,.1),'crf_putih':('#f0f1f3',.3,0),'crf_jok':('#19191b',.72,0),'crf_velg':('#0b0c0e',.22,.4),'crf_bibir':('#8d9195',.25,.9),'crf_emas':('#d99a1c',.2,1),'crf_titan':('#a39d95',.3,1),'crf_tembaga':('#7d5a45',.32,.9),'crf_lubang':('#020202',.95,0),'crf_mesin':('#73767b',.34,.85),'crf_mesin_gelap':('#26282c',.30,.55),'crf_sirip':('#b9bbbe',.36,.85),'crf_lampu_merah':('#b01818',.2,0),
     'baja':('#c2c6c8',.3,.95),'baja_gelap':('#4a4f54',.4,.8),'krom':('#d5d8da',.15,1),'karet':('#1b1b1c',.8,0),'hitam':('#141415',.5,0),'hitam_kilap':('#0b0b0c',.1,0),'logam_hitam':('#1a1a1b',.35,.4),'emas':('#e8b84a',.24,1),'plastik_merah':('#cf2f2a',.38,0)}
    def lin(c): return [((v/12.92) if v<=.04045 else ((v+.055)/1.055)**2.4) for v in (int(c[1+i*2:3+i*2] if len(c)>4 else c[1+i]*2,16)/255 for i in range(3))]
    for mt in bpy.data.materials:
        if mt.name not in mats: print('MATERIAL?',mt.name); continue
        c=mats[mt.name]; bs=mt.node_tree.nodes['Principled BSDF']; bs.inputs['Base Color'].default_value=(*lin(c[0]),1); bs.inputs['Roughness'].default_value=c[1]; bs.inputs['Metallic'].default_value=c[2]
        if len(c)>3: t=mt.node_tree.nodes.new('ShaderNodeTexImage'); t.image=bpy.data.images.load(os.path.join(TX,c[3]+'.webp'),check_existing=True); mt.node_tree.links.new(t.outputs['Color'],bs.inputs['Base Color'])
        if mt.name in('crf_stiker','crf_hitam','crf_velg','crf_abu'): bs.inputs['Coat Weight'].default_value=.5; bs.inputs['Coat Roughness'].default_value=.08
    if os.environ.get('BALIK'):   # periksa arah permukaan: yang terbalik jadi merah muda
        for mt in bpy.data.materials:
            if mt.name not in mats: continue
            nt=mt.node_tree; g_=nt.nodes.new('ShaderNodeNewGeometry'); e_=nt.nodes.new('ShaderNodeEmission'); e_.inputs[0].default_value=(1,0,.6,1); x_=nt.nodes.new('ShaderNodeMixShader'); nt.links.new(g_.outputs['Backfacing'],x_.inputs[0]); nt.links.new(nt.nodes['Principled BSDF'].outputs[0],x_.inputs[1]); nt.links.new(e_.outputs[0],x_.inputs[2]); nt.links.new(x_.outputs[0],[q for q in nt.nodes if q.type=='OUTPUT_MATERIAL'][0].inputs[0])
    sc=bpy.context.scene; sc.render.engine='CYCLES'; sc.cycles.samples=int(os.environ.get('SAMPEL','40')); sc.cycles.use_denoising=True; sc.view_settings.look='AgX - Medium High Contrast' if 0 else 'None'; sc.view_settings.exposure=-.1; sc.view_settings.gamma=.8; sc.view_settings.view_transform='Standard'; w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(1,1,1,1); w.node_tree.nodes['Background'].inputs[1].default_value=.38
    def lamp(loc,size,e,to=(0,.5,0)):
        l=bpy.data.lights.new('l','AREA'); l.size=size; l.energy=e; o=bpy.data.objects.new('l',l); sc.collection.objects.link(o); o.location=b(loc); o.rotation_euler=(Vector(b(to))-Vector(b(loc))).to_track_quat('-Z','Y').to_euler()
    lamp((-2.5,3.2,2.2),2.2,150); lamp((2.6,2.4,2.5),1.6,90); lamp((-3,1.2,-2),1.4,60); lamp((0,3.5,-2),1.6,70)
    g=bpy.data.meshes.new('g'); g.from_pydata([b(v) for v in((-30,0,30),(30,0,30),(30,0,-30),(-30,0,-30))],[],[(0,1,2,3)]); go=bpy.data.objects.new('g',g); sc.collection.objects.link(go); gm=bpy.data.materials.new('g'); gm.use_nodes=True; gm.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(.9,.9,.9,1); gm.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value=.6; g.materials.append(gm); go.is_shadow_catcher=True; sc.render.film_transparent=True
    cam=bpy.data.cameras.new('c'); co=bpy.data.objects.new('c',cam); sc.collection.objects.link(co); sc.camera=co; cam.sensor_width=36; cam.clip_end=200
    def shot(loc,r_,u_,d_,fpx,W_,H_,out,k=1):
        q=lambda v:Vector(b(v)); mt=Matrix((q(r_),q(u_),-q(d_))).transposed().to_4x4(); mt.translation=q(loc); co.matrix_world=mt; cam.lens=fpx/W_*36; sc.render.resolution_x=int(W_*k); sc.render.resolution_y=int(H_*k); sc.render.filepath=out; bpy.ops.render.render(write_still=True)
    k=float(os.environ.get('SKALA','.6')); out=sys.argv[1]
    if 'foto' in os.environ.get('SUDUT','foto'): shot(C,R,U,D,F,1536,1024,out+'_foto.png',k)
    for nm,p,t in(('samping',(-7,.75,0),(0,.5,0)),('kiri',(5.2,1.6,4.4),(0,.5,0)),('belakang',(-4,1.8,-5.6),(0,.5,0)),('depan',(-1.2,1.3,6.5),(0,.5,0))):
        if nm in os.environ.get('SUDUT',''): p,t=Vector(p),Vector(t); d_=(t-p).normalized(); r_=d_.cross(Vector((0,1,0))).normalized(); shot(p,r_,r_.cross(d_),d_,4000,1300,1000,out+'_'+nm+'.png',k)
