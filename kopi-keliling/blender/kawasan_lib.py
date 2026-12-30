"""Alat bersama untuk kawasan bisnis: produk di rak, kaca toko, perabot usaha. Tiap bangunan disusun di ruang lokal dengan muka di +z."""
import json,os,sys; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from lib import *; from furniture import *
PR=json.load(open(os.path.join(ROOT,'src','data','produk.json'))); IX={p['id']:i for i,p in enumerate(PR)}
Y=.15
class T:
    """letak satu bangunan: menggeser titik, lantai, dan mesh sekaligus"""
    def __init__(s,cx,cz,ry=0): s.c=(cx,0,cz); s.r=ry; s.m=Matrix.Translation(s.c)@Matrix.Rotation(ry,4,'Y')
    def on(s,*ms): [m.push(s.c,(0,s.r,0)) for m in ms]
    def off(s,*ms): [m.pop() for m in ms]
    def P(s,n,x,y,z,ry=0): v=s.m@Vector((x,y,z)); a=(ry+s.r+pi)%(2*pi)-pi; POINTS[n]=[round(v.x,3),round(y,3),round(v.z,3),round(a,4)]
    def F(s,x0,z0,x1,z1,y): a=s.m@Vector((x0,0,z0)); c=s.m@Vector((x1,0,z1)); FLOORS.append([round(min(a.x,c.x),3),round(min(a.z,c.z),3),round(max(a.x,c.x),3),round(max(a.z,c.z),3),y])
    def at(s,x,y,z): v=s.m@Vector((x,y,z)); return (v.x,v.y,v.z)
def cell(i): c,r=i%8,i//8; e=.004; return c/8+e,1-(r+1)/6+e,(c+1)/8-e,1-r/6-e
def pk(m,id_,x,y,z,ry=0,k=1):
    """satu kemasan produk, muka di +z"""
    i=IX[id_]; p=PR[i]; w,h,d=[v/100*k for v in p['dim']]; u0,v0,u1,v1=cell(i); U=[(u0,v0),(u1,v0),(u1,v1),(u0,v1)]; b=(u0+.004,v0+.006); B=[b,(b[0]+.004,b[1]),(b[0]+.004,b[1]+.004),(b[0],b[1]+.004)]; t='produk'; s=p['bentuk']
    m.push((x,y,z),(0,ry,0))
    if s in('botol','kaleng','gelas'):
        n=5; r=w/2; hb=h*(.68 if s=='botol' else 1); rt=r*(1.12 if s=='gelas' else 1); rb=r*(.82 if s=='gelas' else 1); A=[-pi/2+pi*j/n for j in range(n+1)]; f=lambda a,q,y_:(math.sin(a)*q,y_,math.cos(a)*q)
        for j in range(n):
            a,c=A[j],A[j+1]; x0=u0+(u1-u0)*j/n; x1=u0+(u1-u0)*(j+1)/n; m.face([f(a,rb,0),f(c,rb,0),f(c,rt,hb),f(a,rt,hb)],[(x0,v0),(x1,v0),(x1,v1),(x0,v1)],t)
            if s=='botol': m.face([f(a,r,hb),f(c,r,hb),f(c,r*.42,h*.86),f(a,r*.42,h*.86)],B,t); m.face([f(a,r*.42,h*.86),f(c,r*.42,h*.86),f(c,r*.42,h),f(a,r*.42,h)],B,'plastik_putih')
        rr=r*.42 if s=='botol' else rt; m.face([f(a,rr,h) for a in A],[b]*(n+1),'plastik_putih' if s=='botol' else 'krom')
    else:
        q=d*(.18 if s=='plastik' else 1)/2; e=d/2; X=w/2; Xt=X*(.97 if s in('plastik','karung') else 1)
        m.face([(-X,0,e),(X,0,e),(Xt,h,q),(-Xt,h,q)],U,t); m.face([(X,0,e),(X,0,-e),(Xt,h,-q),(Xt,h,q)],B,t); m.face([(-X,0,-e),(-X,0,e),(-Xt,h,q),(-Xt,h,-q)],B,t); m.face([(-Xt,h,q),(Xt,h,q),(Xt,h,-q),(-Xt,h,-q)],B,t)
    m.pop(); return w
def baris(m,ids,x0,x1,y,z,hmax,rnd,k=1):
    """isi satu papan rak dari kiri ke kanan; tiap produk 2-4 muka"""
    x=x0; j=rnd.randrange(len(ids))
    while x<x1-.05:
        p=PR[IX[ids[j%len(ids)]]]; w,h=p['dim'][0]/100*k+.012,p['dim'][1]/100*k; j+=1
        if h>hmax or x+w>x1:
            if j>60: break
            if x+w>x1: break
            continue
        for _ in range(rnd.randint(2,4)):
            if x+w>x1: break
            pk(m,p['id'],x+w/2,y,z,rnd.uniform(-.04,.04),k); x+=w
        x+=.01
def rak(m,p,x,z,ry,w,h,ids,seed,n=5,two=False,cap='cat_merah',col=True):
    """rak toko satu atau dua sisi, muka di +z"""
    r=random.Random(seed); m.push((x,Y,z),(0,ry,0)); p.push((x,Y,z),(0,ry,0)); D=.42
    m.box(-w/2,0,-.03,w/2,h,0 if not two else .03,'putih'); m.box(-w/2,0,-D if two else -.03,w/2,.1,D,'plastik_putih',.01)
    for i in range(n):
        y=.1+i*(h-.12)/n; dd=D if i<2 else D-.06; m.box(-w/2,y,-dd if two else 0,w/2,y+.025,dd,'putih')
        for s in([1,-1] if two else [1]): m.box(-w/2,y-.012,s*dd,w/2,y+.034,s*(dd+.012),cap if i%2==0 else 'plastik_putih')
        for s in([0,pi] if two else [0]): p.push((0,y+.026,0),(0,s,0)); baris(p,ids,-w/2+.03,w/2-.02,0,dd-.12,(h-.12)/n-.03,r); p.pop()
    for u in(-w/2,w/2): m.box(u-.015,0,-D if two else -.03,u+.015,h+.02,.03 if not two else D*.3,'plastik_putih')
    m.box(-w/2,h,-.05,w/2,h+.05,.05,cap)
    if col: m.collide(-w/2,-D if two else -.06,w/2,D,0,h)
    m.pop(); p.pop()
def chiller(m,p,g,x,z,ry,w,ids,seed,h=2.1):
    """kulkas minuman berpintu kaca, menyala"""
    r=random.Random(seed); m.push((x,Y,z),(0,ry,0)); p.push((x,Y,z),(0,ry,0)); g.push((x,Y,z),(0,ry,0))
    m.box(-w/2,0,-.4,w/2,h,-.34,'putih'); m.box(-w/2,0,-.4,w/2,.16,.32,'cat_hitam'); m.box(-w/2,h-.05,-.4,w/2,h+.2,.32,'cat_hitam')
    N=max(1,round(w/.8))
    for i in range(N+1): u=-w/2+w*i/N; m.box(u-.02,.16,-.36,u+.02,h,.32,'cat_hitam')
    for i in range(4):
        y=.2+i*(h-.3)/4; m.box(-w/2,y,-.34,w/2,y+.015,.24,'krom')
        for j in range(N): baris(p,ids,-w/2+w*j/N+.03,-w/2+w*(j+1)/N-.03,y+.016,.14,(h-.3)/4-.03,r)
    m.box(-w/2+.03,h-.09,.2,w/2-.03,h-.05,.24,'led_putih')
    for j in range(N): g.box(-w/2+w*j/N+.025,.18,.28,-w/2+w*(j+1)/N-.025,h-.06,.295,'kaca'); m.box(-w/2+w*(j+1)/N-.07,.8,.3,-w/2+w*(j+1)/N-.05,1.3,.34,'krom')
    m.collide(-w/2,-.4,w/2,.34,0,h); m.pop(); p.pop(); g.pop()
def etalase(m,g,x,z,ry,w,h=1.25,mat='cat_hitam',d=.62,lv=2,col=True):
    """lemari kaca pajangan; mengembalikan tinggi tiap papan"""
    m.push((x,Y,z),(0,ry,0)); g.push((x,Y,z),(0,ry,0)); b=.42; m.box(-w/2,0,-d/2,w/2,b,d/2,mat,.01); ys=[b+.02+i*(h-b)/lv for i in range(lv)]
    for i,y in enumerate(ys): m.box(-w/2+.01,y-.02,-d/2+.01,w/2-.01,y,d/2-.02,'putih'); m.box(-w/2+.03,y+(h-b)/lv-.05,d/2-.08,w/2-.03,y+(h-b)/lv-.035,d/2-.05,'led_hangat')
    for u in(-w/2,w/2): m.box(u-.012,b,-d/2,u+.012,h,-d/2+.03,'krom'); m.box(u-.012,b,d/2-.03,u+.012,h,d/2,'krom')
    m.box(-w/2,h,-d/2,w/2,h+.03,d/2,mat,.006); g.box(-w/2+.012,b,d/2-.02,w/2-.012,h,d/2-.01,'kaca'); [g.box(u-.005,b,-d/2+.03,u+.005,h,d/2-.03,'kaca') for u in(-w/2,w/2)]
    if col: m.collide(-w/2,-d/2,w/2,d/2,0,h)
    m.pop(); g.pop(); return ys
def kaca(m,g,x0,x1,z,y0,y1,n,fr='baja_gelap',mid=None):
    """bidang kaca toko berbingkai, menghadap z"""
    for i in range(n+1): u=x0+(x1-x0)*i/n; m.box(u-.03,y0,z-.04,u+.03,y1,z+.04,fr)
    m.box(x0,y0,z-.04,x1,y0+.07,z+.04,fr); m.box(x0,y1-.07,z-.04,x1,y1,z+.04,fr)
    if mid: m.box(x0,mid-.025,z-.035,x1,mid+.025,z+.035,fr)
    g.box(x0+.02,y0+.05,z-.006,x1-.02,y1-.05,z+.006,'kaca'); m.collide(x0,z-.06,x1,z+.06,y0,y1)
def geser(id_,t,x,z,w,h,fr='baja_gelap',y=Y):
    """dua daun kaca geser otomatis; tiap daun digerakkan sepanjang sumbu x"""
    out=[]
    for s,k in((-1,'L'),(1,'R')):
        o=t.at(x,y,z); q=M(f'geser_{id_}_{k}',o); q.push((0,0,0),(0,t.r,0)); a,c=(-w/2,-.005) if s<0 else (.005,w/2)
        for u in(a,c-.05): q.box(u,0,-.02,u+.05,h,.02,fr)
        q.box(a,0,-.02,c,.09,.02,fr); q.box(a,h-.07,-.02,c,h,.02,fr); q.box(a+.05,.95,-.018,c-.05,1.0,.018,fr); q.box(a+.04,.09,-.005,c-.04,h-.07,.005,'kaca'); q.box((c-.12 if s<0 else a+.07),1.05,-.05,(c-.07 if s<0 else a+.12),1.4,.05,'krom'); q.pop(); out.append(q.build())
    t.P('geser_'+id_,x,y,z,0); return out
def ayun(id_,t,x,z,w,h,ry=0,mat='cat_hitam',glass=False,y=Y,side=1):
    """daun pintu berengsel di x, membuka ke dalam"""
    q=M('door_'+id_,t.at(x,y,z)); q.push((0,0,0),(0,t.r+ry,0)); s=side
    if glass:
        for u in(0,w-.09): q.box(s*u,0,-.022,s*(u+.09),h,.022,mat)
        q.box(0,0,-.022,s*w,.16,.022,mat); q.box(0,h-.1,-.022,s*w,h,.022,mat); q.box(s*.09,.16,-.006,s*(w-.09),h-.1,.006,'kaca')
    else: q.box(0,0,-.025,s*w,h,.025,mat,.006); [q.box(s*w*.12,h*a,zz-.004,s*w*.88,h*c,zz+.004,'kayu_gelap' if 'kayu' in mat else 'cat_hitam',.004) for a,c in((.07,.46),(.53,.94)) for zz in(-.027,.027)]
    for zz in(-.07,.07): q.box(s*(w-.15),h*.4,zz-.012,s*(w-.12),h*.62,zz+.012,'emas'); [q.box(s*(w-.145),h*v,min(0,zz),s*(w-.125),h*v+.02,max(0,zz),'emas') for v in(.42,.6)]
    q.pop(); return q.build()
def sofa(m,x,z,ry,w,mat='kulit_hitam',y=Y,col=True):
    m.push((x,y,z),(0,ry,0)); m.box(-w/2,.05,-.42,w/2,.22,.36,mat,.03); m.box(-w/2,.22,-.42,w/2,.86,-.2,mat,.07); n=max(1,round(w/.72))
    for i in range(n): a=-w/2+w*i/n; m.box(a+.01,.2,-.22,a+w/n-.01,.45,.38,mat,.06); m.box(a+.02,.44,-.27,a+w/n-.02,.84,-.1,mat,.07)
    for u in(-w/2,w/2): m.box(u-.09,.05,-.42,u+.09,.6,.38,mat,.06)
    if col: m.collide(-w/2-.09,-.42,w/2+.09,.36,0,.8)
    m.pop()
def meja(m,x,z,w,d,h=.74,mat='kayu',leg='logam_hitam',y=Y,col=True):
    m.push((x,y,z)); m.box(-w/2,h-.04,-d/2,w/2,h,d/2,mat,.012,rot=w>d); m.cyl(0,0,0,.05,h-.04,leg,8); m.cyl(0,0,0,min(w,d)*.34,.03,leg,14)
    if col: m.collide(-w/2,-d/2,w/2,d/2,0,h)
    m.pop()
def kursi(t,m,n,x,z,ry=0,mat='kayu',y=Y,h=.44,punggung=True):
    """kursi makan sekaligus titik duduk; duduk menghadap ry"""
    m.push((x,y,z),(0,ry,0)); m.box(-.19,h-.035,-.19,.19,h,.19,mat,.012)
    for i in(-1,1):
        for j in(-1,1): m.box(i*.16-.015,0,j*.16-.015,i*.16+.015,h-.03 if j>0 or not punggung else .84,j*.16+.015,'logam_hitam')
    if punggung: m.box(-.18,.62,-.185,.18,.84,-.16,mat,.01)
    m.collide(-.17,-.17,.17,.17,0,h); m.pop(); t.P(n,x,y,z,ry)
def bangku(t,m,n,x,z,mat='plastik_hijau',y=Y,ry=0): m.push((x,y,z)); stool(m,0,0,mat); m.collide(-.14,-.14,.14,.14,0,.44); m.pop(); t.P(n,x,y,z,ry)
def kasir(m,x,y,z,ry=0):
    m.push((x,y,z),(0,ry,0)); m.box(-.16,0,-.14,.16,.09,.16,'cat_hitam',.01); m.box(-.02,.09,-.03,.02,.2,.01,'cat_hitam'); m.push((0,.32,.02),(-.25,0,0)); m.box(-.18,-.13,-.012,.18,.13,.012,'cat_hitam',.006); m.face([(-.165,-.115,.014),(.165,-.115,.014),(.165,.115,.014),(-.165,.115,.014)],[(0,0),(1,0),(1,1),(0,1)],'layar_kasir'); m.pop(); m.box(.2,0,-.08,.3,.12,.06,'putih',.01); m.pop()
def lampu_baris(m,x0,x1,z,y,mat='led_putih'): m.box(x0,y-.03,z-.06,x1,y,z+.06,mat)
def tanaman(m,x,z,k=1,y=0,mat='batu_alam'):
    m.push((x,y,z)); m.box(-.3*k,0,-.3*k,.3*k,.5*k,.3*k,mat,.02,True); m.box(-.26*k,.48*k,-.26*k,.26*k,.505*k,.26*k,'tanah'); m.pop(); random.seed(int(x*31+z*17)); plant(m,x,y+.5*k,z,1.0*k,n=16)
def roti(m,x,y,z,j,ry=0):
    m.push((x,y,z),(0,ry,0))
    if j==0: m.ball(0,.032,0,(.055,.036,.05),'roti_cokelat',9,5); m.ball(0,.05,0,(.036,.022,.032),'roti_muda',8,4)
    elif j==1:
        for i in range(5): a=(i-2)*.42; m.ball(math.sin(a)*.05,.028,-.05+math.cos(a)*.05,(.024,.026,.022),'roti_cokelat',7,4)
    elif j==2: m.torus_at(0,.022,0,.038,.021,'roti_muda'); m.torus_at(0,.03,0,.038,.017,'cokelat_leleh')
    elif j==3: m.lathe([(0,0),(.034,0),(.042,.04),(.05,.045),(.034,.075),(0,.085)],'cokelat_leleh',9)
    elif j==4: m.box(-.05,0,-.035,.05,.05,.035,'roti_muda',.008); m.box(-.05,.05,-.035,.05,.068,.035,'krim',.006); m.ball(0,.078,0,.013,'cabai',7,5)
    elif j==5: m.box(-.17,0,-.03,.17,.05,.03,'roti_cokelat',.022)
    elif j==6: m.box(-.11,0,-.05,.11,.09,.05,'roti_cokelat',.03)
    elif j==7: m.lathe([(0,0),(.1,0),(.1,.07),(0,.07)],'roti_muda',16); m.lathe([(0,.071),(.103,.071),(.103,.085),(0,.09)],'krim',16); [m.ball(.075*math.cos(q*1.05),.1,.075*math.sin(q*1.05),.014,'cabai',6,4) for q in range(6)]
    m.pop()
def nampan(m,x,y,z,w,d,isi,r):
    """nampan lauk berisi makanan"""
    m.push((x,y,z)); m.box(-w/2,0,-d/2,w/2,.012,d/2,'baja'); [m.box(*b,'baja') for b in((-w/2,0,-d/2,-w/2+.01,.05,d/2),(w/2-.01,0,-d/2,w/2,.05,d/2),(-w/2,0,-d/2,w/2,.05,-d/2+.01),(-w/2,0,d/2-.01,w/2,.05,d/2))]
    n=isi[1]
    if isi[0]=='kuah': m.box(-w/2+.01,.012,-d/2+.01,w/2-.01,.036,d/2-.01,n[0])
    for i in range(isi[2]): a=r.uniform(-w/2+.04,w/2-.04); b_=r.uniform(-d/2+.04,d/2-.04); mt=n[-1] if isi[0]=='kuah' else r.choice(n); q=isi[3]; m.ball(a,.03+r.uniform(0,.02),b_,(q*r.uniform(.8,1.2),q*.55,q*r.uniform(.7,1.1)),mt,7,4)
    m.pop()
