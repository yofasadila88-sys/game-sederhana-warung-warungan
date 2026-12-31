# ---------------------------------------------------------------- kawasan wisata alam, pantai, dan makam umum
from math import sqrt
def kurva(P,n):
    """titik halus lewat semua titik kendali (Catmull-Rom), jarak merata"""
    o=[]; Q=[P[0]]+list(P)+[P[-1]]
    for i in range(1,len(Q)-2):
        a,b_,c,d=(Vector(q) for q in Q[i-1:i+3])
        for j in range(24): t=j/24; o.append(.5*((2*b_)+(c-a)*t+(2*a-5*b_+4*c-d)*t*t+(3*b_-a-3*c+d)*t*t*t))
    o.append(Vector(P[-1])); L=[0]
    for i in range(1,len(o)): L.append(L[-1]+(o[i]-o[i-1]).length)
    r=[]; k=0
    for i in range(n+1):
        s=L[-1]*i/n
        while k<len(L)-2 and L[k+1]<s: k+=1
        u=(s-L[k])/max(1e-6,L[k+1]-L[k]); r.append(o[k].lerp(o[k+1],min(1,u)))
    return r
def talang(m,pts,R,mat,luar=None,buka=1.75):
    """parit seluncuran berbentuk U dengan bibir tebal"""
    A=[];n=len(pts); nn=9
    for i,p in enumerate(pts):
        t=(pts[min(n-1,i+1)]-pts[max(0,i-1)]).normalized(); s=t.cross(Vector((0,1,0))).normalized(); u=s.cross(t).normalized(); q=[]
        for j in range(nn): a=-buka+2*buka*j/(nn-1); q.append(p+s*(sin(a)*R)+u*(R-cos(a)*R))
        for j in range(nn-1,-1,-1): a=-buka+2*buka*j/(nn-1); q.append(p+s*(sin(a)*(R+.07))+u*(R-cos(a)*(R+.07)))
        A.append([tuple(v) for v in q])
    m.grid(A,mat,True,True,True)
def atap_rumbia(m,x0,x1,z0,z1,y,naik,mat='daun_atap'): hip(m,x0,x1,z0,z1,y,y+naik,mat,.16,'kayu')
def saung(m,w,d,y=.45,mat='kayu_muda'):
    m.box(-w/2,y-.1,-d/2,w/2,y,d/2,mat,.015); [m.box(x-.08,-.1,z-.08,x+.08,2.55,z+.08,'kayu',.015) for x in(-w/2+.1,w/2-.1) for z in(-d/2+.1,d/2-.1)]
def pagarkayu(m,x0,x1,z,h=.85):
    n=max(1,round((x1-x0)/1.6)); [m.box(x0+(x1-x0)*j/n-.05,0,z-.05,x0+(x1-x0)*j/n+.05,h+.1,z+.05,'kayu',.01) for j in range(n+1)]; [m.box(x0,q,z-.025,x1,q+.09,z+.025,'kayu_muda',.008) for q in(h*.45,h*.92)]; m.collide(x0,z-.08,x1,z+.08,0,h+.3)
def bunga(m,x,z,r,seed=1,y=0):
    q=random.Random(seed); m.ball(x,y+r*.5,z,r*.8,'daun_semak',10,7)
    for i in range(int(16*r/.5)):
        a=q.uniform(0,6.28); e=q.uniform(.15,1.35); d=r*.84; X=x+cos(a)*sin(e)*d; Z=z+sin(a)*sin(e)*d; yy=y+r*.5+cos(e)*d; m.ball(X,yy,Z,.055,['bunga_merah','bunga_kuning','bunga_ungu','bunga_putih'][(seed+i//5)%4],6,4)
def gerbang6():
    """gerbang batu, dua loket, dan jalur putar"""
    k=K('gerbang6'); e,i=k.e,k.i
    for s in(-1,1): # menara batu beratap
        e.box(s*6.2-1.5,-.05,-1.2,s*6.2+1.5,3.1,1.2,'batu_alam',.04,True); e.box(s*6.2-1.65,3.1,-1.35,s*6.2+1.65,3.25,1.35,'kayu',.02); e.push((s*6.2,0,0)); hip(e,-2.1,2.1,-1.8,1.8,3.25,4.7,'genteng'); e.pop()
        e.box(s*6.2-.95,1.0,1.2,s*6.2+.95,2.3,1.24,'cat_hitam',.02); e.sign(s*6.2-.9,1.05,1.245,s*6.2+.9,2.25,'sign_loket6'); e.box(s*6.2-1.1,.9,1.2,s*6.2+1.1,.98,1.55,'marmer',.01); k.P('staf%d'%(0 if s<0 else 1),s*6.2,0,.55,0); k.P('beli' if s<0 else 'beli2',s*6.2,0,2.1,pi); k.P('antre%d'%(0 if s<0 else 2),s*6.2,0,2.95,pi); k.P('antre%d'%(1 if s<0 else 3),s*6.2,0,3.75,pi)
    e.box(-4.7,3.9,-.35,4.7,5.3,.35,'kayu',.05); [e.push((0,0,0),(0,q,0)) or e.sign(-4.5,4.0,.36,4.5,5.2,'sign_linggar') or e.pop() for q in(0,pi)]; e.push((0,0,0)); hip(e,-5.3,5.3,-1.0,1.0,5.3,6.3,'genteng'); e.pop(); [e.box(s*4.4-.22,0,-.3,s*4.4+.22,3.95,.3,'batu_alam',.03,True) for s in(-1,1)]
    for x in(-2.9,-1.45,1.45,2.9): e.box(x-.09,0,-.7,x+.09,1.05,.7,'baja',.02,True)
    for x in(-2.2,2.2): e.cyl(x-.45,.0,0,.06,1.0,'baja_gelap',10); [e.push((x-.45,.8,0),(0,2.09*q,0)) or e.tube([(0,0,0),(.42,0,0)],.02,'krom',6) or e.pop() for q in range(3)]
    k.P('pintu',0,0,1.6,0); k.P('dalam',0,0,-2.2,pi); k.P('tiket',0,0,1.4,pi); k.P('satpam',3.9,0,2.4,0); k.P('lampu0',-6.2,3,0); k.P('lampu1',6.2,3,0); k.done(-7.8,-1.4,7.8,1.6)
def tembok6():
    """tembok batu dengan tulisan besar dan tanaman bunga"""
    k=K('tembok6'); e=k.e; e.box(-7,-.05,-.5,7,1.9,.5,'batu_alam',.04,True); e.box(-7.1,1.9,-.6,7.1,2.05,.6,'beton',.02); e.sign(-6.4,.35,.512,6.4,1.8,'sign_linggar2'); [bunga(e,-6.4+q*1.6,1.1,.5,q+1) for q in range(9)]; e.collide(-7,.5,7,1.6,0,.8); k.done(-7.1,-.6,7.1,1.7)
def menara6():
    """menara seluncur: tangga di sisi timur, dua seluncuran ke barat dan utara (koordinat lokal, muka menara di +x)"""
    k=K('menara6'); e=k.e; H=7.2; [e.box(x-.16,0,z-.16,x+.16,H+3.1,z+.16,'cat_hitam',.02,True) for x in(-1.8,1.8) for z in(-1.8,1.8)]
    for y in(2.4,4.8,H): e.box(-2,y-.14,-2,2,y,2,'kayu',.02)
    for s in(-1,1): [e.tube([(s*1.8,y,-1.8),(s*1.8,y+2.3,1.8)],.04,'baja_gelap',6) for y in(.1,2.5,4.9)]
    # tangga berliku di timur
    for q in range(3):
        y0=q*2.4; a,b_=(-1.7,1.7) if q%2==0 else(1.7,-1.7); n=12
        for j in range(n): z=a+(b_-a)*(j+.5)/n; y=y0+2.4*(j+1)/n; e.box(2.05,y-.07,z-.17,3.35,y,z+.17,'kayu_muda',.008)
        for x in(2.05,3.35): e.tube([(x,y0+.95,a),(x,y0+3.35,b_)],.03,'plastik_kuning',6); e.tube([(x,y0-.05,a),(x,y0+2.3,b_)],.06,'baja_gelap',6)
        e.box(2.0,y0+2.26,b_-.5 if b_>0 else b_-.5,3.4,y0+2.4,b_+.5,'kayu',.01)
    [e.box(3.3-.06,0,z-.06,3.3+.06,H,z+.06,'baja_gelap',.01) for z in(-2.1,2.1)]; e.collide(2,-2.2,3.5,2.2,0,2.2)
    for z,x0,x1 in((1.95,-1.8,1.8),): [e.tube([(x0,H+q,z),(x1,H+q,z)],.035,'plastik_kuning',6) for q in(.5,1.0)]
    for q in(.5,1.0): e.tube([(1.9,H+q,-1.8),(1.9,H+q,.9)],.035,'plastik_kuning',6); e.tube([(-1.9,H+q,.8),(-1.9,H+q,1.8)],.035,'plastik_kuning',6); e.tube([(-1.9,H+q,-1.8),(-1.9,H+q,-.8)],.035,'plastik_kuning',6)
    hip(e,-2.6,2.6,-2.6,2.6,H+3,H+4.4,'genteng'); e.cyl(0,H+4.2,0,.04,2.2,'baja',8); e.box(0,H+5.9,-.012,1.2,H+6.3,.012,'kain_merah'); e.box(0,H+5.5,-.012,1.2,H+5.9,.012,'kain_putih')
    # seluncuran merah lurus bergelombang: berakhir di atas air
    A=[(-1.4,H+.05,0),(-2.6,H-.15,0),(-5,H-2.2,0),(-7.6,H-3.7,0),(-10.4,H-5.9,0),(-12.4,.75,0),(-14.2,.42,0)]; a=kurva(A,44); talang(e,a,.62,'plastik_merah')
    # seluncuran ulir kuning biru
    cx,cz,R=-3,-8,4.0; B=[(0,H+.05,-1.4),(.5,H-.1,-3),(cx+R,H-.7,-5.8)]; n=15
    for j in range(n+1): t=j/n; th=0-t*(2*pi*1.25+2*pi*.0) ; B.append((cx+R*cos(th),H-1.3-t*5.0,cz+R*sin(th)))
    B+=[(cx-2.2,.66,cz-R),(cx-5.2,.42,cz-R)]; b_=kurva(B,110); seg=11
    for q in range(10): talang(e,b_[q*seg:q*seg+seg+1],.66,'plastik_kuning' if q%2 else 'plastik_biru',buka=1.95)
    for x,z in((cx,cz),): e.cyl(x,0,z,.2,H-.6,'baja',14); e.collide(x-.25,z-.25,x+.25,z+.25,0,5)
    for q in range(3,11):
        p=b_[q*10]
        if p.y>.9: e.tube([(cx,p.y-.35,cz),(p.x,p.y-.1,p.z)],.05,'baja',6)
    for q in(9,17,26,34): p=a[q]; e.box(p.x-.09,0,p.z-.09,p.x+.09,p.y-.05,p.z+.09,'baja',.01,True)
    [k.P('sa%d'%j,*a[j]) for j in range(0,45)]; [k.P('sb%d'%j,*b_[j]) for j in range(0,111)]; k.P('atas',.6,H,.6,-pi/2); k.P('tangga',2.7,0,-2.6,0); k.P('jaga',4.2,0,-2.4,pi/2); k.done(-14.4,-12.8,3.6,2.6)
def jamur6():
    k=K('jamur6'); e=k.e; e.cyl(0,-.5,0,.22,2.9,'plastik_putih',16,.16); e.lathe([(0,3.35),(.7,3.25),(1.3,2.95),(1.65,2.5),(1.62,2.42),(.2,2.5)],'plastik_merah',28); [e.ball(cos(a)*r,y,sin(a)*r,.17,'plastik_putih',10,6) for a,r,y in((0,.8,3.14),(1.3,1.2,2.95),(2.5,.75,3.16),(3.7,1.25,2.92),(4.9,.85,3.12),(5.7,1.35,2.82))]; e.collide(-.3,-.3,.3,.3,-1,2.5); k.done(-1.7,-1.7,1.7,1.7)
def payung6():
    """payung pantai dengan dua kursi malas"""
    for id_,c in(('payung6','kanopi_merah'),('payung6b','kanopi_biru')):
        k=K(id_); e=k.e; e.cyl(0,0,0,.03,2.5,'plastik_putih',8); e.cyl(0,0,0,.25,.08,'beton',14); n=8
        for q in range(n):
            a,b_=2*pi*q/n,2*pi*(q+1)/n; e.face([(0,2.55,0),(cos(b_)*1.5,2.1,sin(b_)*1.5),(cos(a)*1.5,2.1,sin(a)*1.5)],[(.5,1),(1,0),(0,0)],c if q%2 else 'kanopi_putih')
        for j,s in enumerate((-1,1)):
            e.push((s*.95,0,.1)); e.box(-.32,.3,-.4,.32,.36,1.1,'plastik_putih',.02); e.push((0,.34,-.4),(-.75,0,0)); e.box(-.32,0,-.05,.32,.8,0,'plastik_putih',.02); e.pop(); [e.box(u-.03,0,v-.03,u+.03,.32,v+.03,'plastik_putih') for u in(-.26,.26) for v in(-.3,1.0)]; e.box(-.27,.36,-.35,.27,.385,1.05,'kain_biru' if c=='kanopi_biru' else 'kain_krem',.01); e.pop(); e.collide(s*.95-.34,-.4,s*.95+.34,1.2,0,.5); k.P('duduk%d'%j,s*.95,0,.12,0)
        k.done(-1.5,-1.5,1.5,1.5)
def resto6():
    """rumah makan panggung kayu terbuka, atap genteng kemerahan"""
    k=K('resto6'); e,i=k.e,k.i; w,d=16,10; e.box(-w/2,-.05,-d/2,w/2,Y,d/2,'beton',.02,mats={'T':'kayu_muda'}); k.F(-w/2,-d/2,w/2,d/2,Y); [e.box(x-.14,Y,z-.14,x+.14,3.3,z+.14,'kayu',.02,True) for x in(-7.7,-2.6,2.6,7.7) for z in(-4.7,4.7)]
    hip(e,-w/2-1,w/2+1,-d/2-1,d/2+1,3.3,6.0,'genteng'); e.box(-w/2,3.18,-d/2,w/2,3.32,d/2,'kayu',.02)
    e.push((0,Y,0)); wall(e,'x',-4.8,-7.9,7.9,3.1,.16,('papan','papan')); wall(e,'z',-7.9,-4.8,-1.4,3.1,.16,('papan','papan')); wall(e,'z',7.9,-4.8,-1.4,3.1,.16,('papan','papan')); e.pop(); e.sign(-3.2,3.42,5.2,3.2,4.3,'sign_resto6'); e.box(-3.3,3.36,5.1,3.3,4.36,5.19,'kayu',.02)
    loket(k,0,-2.3,6,2,'kayu','marmer'); i.box(-5,Y,-4.7,5,.95+Y,-4.1,'kayu',.02,True); i.box(-5,Y+.95,-4.72,5,Y+1.0,-4.05,'marmer',.01); stove(i,-3.2,Y+1.0,-4.4); stove(i,-2.2,Y+1.0,-4.4); sink(i,2.6,Y+1.0,-4.4) if False else None; i.sign(-2.4,Y+1.7,-4.7,2.4,Y+2.9,'menu_resto6')
    n=0
    for x in(-6,-2.6,2.6,6):
        for z in((.6,3.3) if abs(x)>3 else(3.3,)):
            meja(i,x,z,1.3,.8,.74,'kayu'); 
            for s in(-1,1): [kursi(k.t,i,'duduk%d'%(n+q),x-.32+q*.64,z+s*.78,0 if s<0 else pi,'kayu') for q in range(2)]; n+=2
    [k.P('lampu%d'%q,x,3.1,1.5) for q,x in enumerate((-5,0,5))]; [i.ball(x,2.95,1.5,.14,'lampu',12,8) or i.tube([(x,3.05,1.5),(x,3.2,1.5)],.01,'hitam',5) for x in(-5,0,5)]; k.P('pintu',0,Y,4.6,0); k.P('dalam',0,Y,2.2,pi); k.done(-w/2-.2,-d/2-.2,w/2+.2,d/2+.4)
def kafe6():
    """kedai kopi terbuka dengan bar dan bangku tinggi"""
    k=K('kafe6'); e,i=k.e,k.i; w,d=8,6; e.box(-w/2,-.05,-d/2,w/2,Y,d/2,'beton',.02,mats={'T':'tegel_terang'}); k.F(-w/2,-d/2,w/2,d/2,Y); [e.box(x-.1,Y,z-.1,x+.1,3.1,z+.1,'baja_gelap',.01,True) for x in(-3.8,3.8) for z in(-2.8,2.8)]; e.box(-4.4,3.1,-3.4,4.4,3.3,3.8,'kayu',.03); e.box(-4.4,3.3,3.5,4.4,4.1,3.7,'cat_hitam',.02); e.sign(-2.8,3.36,3.71,2.8,4.05,'sign_kafe6')
    e.push((0,Y,0)); wall(e,'x',-2.9,-3.9,3.9,2.95,.14,('panel_cokelat','panel_cokelat')); e.pop(); loket(k,0,-1.0,5,2,'panel_cokelat','kayu_muda'); i.box(-3,Y,-2.8,3,Y+.92,-2.25,'cat_hitam',.02,True); i.box(-1.2,Y+.92,-2.75,-.3,Y+1.4,-2.3,'baja',.03); i.cyl(.3,Y+.92,-2.5,.11,.42,'cat_hitam',14); [cup(i,.8+q*.14,Y+.92,-2.45) for q in range(6)]; i.sign(-1.8,Y+1.65,-2.82,1.8,Y+2.6,'menu_kafe6')
    for n,x in enumerate((-2.5,2.5)): i.cyl(x,Y,1.7,.05,.72,'baja_gelap',10); i.cyl(x,Y+.72,1.7,.42,.035,'kayu_muda',20); i.collide(x-.35,1.35,x+.35,2.05,0,.75); [kursi(k.t,i,'duduk%d'%(n*2+q),x+s*.68,1.7,-s*pi/2,'kayu') for q,s in enumerate((-1,1))]
    k.P('lampu0',0,3,0); k.P('pintu',0,Y,2.6,0); k.P('dalam',0,Y,1.2,pi); k.done(-4.4,-3.4,4.4,3.8)
def bilas6():
    """toilet dan kamar bilas: empat bilik, putra di barat dan putri di timur"""
    k=K('bilas6'); e,i=k.e,k.i; w,d=10,6; e.box(-w/2,-.05,-d/2,w/2,Y,d/2+1.4,'beton',.02,mats={'T':'tegel'}); k.F(-w/2,-d/2,w/2,d/2+1.4,Y); e.push((0,Y,0)); wall(e,'x',-3,-5,5,2.9,.15,('keramik_biru','plester_krem')); wall(e,'z',-5,-3,3,2.9,.15,('plester_krem','keramik_biru')); wall(e,'z',5,-3,3,2.9,.15,('keramik_biru','plester_krem')); wall(e,'z',0,-3,3,2.9,.15,('keramik_biru','keramik_biru')); wall(e,'x',3,-5,5,2.9,.15,('plester_krem','keramik_biru'),[(-3.4,-1.9,0,2.3),(1.9,3.4,0,2.3)])
    for s in(-1,1):
        for q in range(3):
            x=s*(.95+q*1.5); 
            if q: wall(e,'z',s*(.2+q*1.5),-3,-1.1,2.2,.08,('keramik_biru','keramik_biru'))
        e.sign(s*2.65-.55,2.4,3.09,s*2.65+.55,2.8,'sign_putra6' if s<0 else 'sign_putri6')
    e.pop(); hip(e,-5.9,5.9,-3.9,4.6,3.1,4.7,'genteng')
    for s in(-1,1): [i.cyl(s*(.95+q*1.5),Y+2.1,-2.7,.09,.05,'krom',12) or i.tube([(s*(.95+q*1.5),Y+1.0,-2.88),(s*(.95+q*1.5),Y+2.13,-2.88),(s*(.95+q*1.5),Y+2.13,-2.7)],.018,'krom',6) for q in range(3)]; i.box(min(s*4.88,s*4.3),Y,-.9,max(s*4.88,s*4.3),Y+.85,1.6,'keramik',.02,True); i.box(min(s*4.91,s*4.89),Y+1.1,-.8,max(s*4.91,s*4.89),Y+2.0,1.5,'cermin'); k.P('pancur%d'%(0 if s<0 else 1),s*2.45,Y,-1.9,pi)
    k.P('lampu0',-2.5,2.8,0); k.P('lampu1',2.5,2.8,0); k.P('pintu',-2.65,Y,3.9,0); k.P('dalam',-2.65,Y,1.8,pi); k.P('ganti',-3.0,Y,.6,pi/2); k.done(-5.9,-3.9,5.9,4.6,[-4.9,-2.9,4.9,2.9],2.9)
def musala6():
    k=K('musala6'); f=gedung(k,8,8,3.3,1,'plester_putih','plester_putih',atap='hip',rm='genteng_hijau',sign='sign_musala6',sw=3.2,sh=.7,lantai='karpet_hijau',naik=3.2,pintu=2.0); e,i=k.e,k.i; e.ball(0,7.0,0,.55,'kuningan',18,12); i.box(-1,Y,-3.88,1,Y+2.4,-3.8,'marmer_hijau',.02); [i.box(-3.4+q*1.15,Y+.006,z-.6,-2.5+q*1.15,Y+.014,z+.6,'sajadah') for q in range(6) for z in(-1.6,.2)]; [k.P('saf%d'%q,-2.95+q*1.15,Y,-1.4,pi) for q in range(6)]; k.P('imam',0,Y,-3.0,pi); lemari(i,3.4,-3.5,0,.9,1.4)
    e.box(4.3,0,1.2,4.6,1.1,3.6,'keramik_hijau_tua',.02,True); [faucet(e,4.62,.85,1.6+q*.7,pi/2) for q in range(3)]; k.P('wudu',5.25,0,2.3,-pi/2); k.done(-4.9,-4.9,5.4,5.6,[-3.9,-3.9,3.9,3.9],3.3)
def kantor6():
    k=K('kantor6'); f=gedung(k,9,7,3.2,1,'plester_krem','plester_krem',atap='hip',rm='genteng',sign='sign_kantor6',sw=5,sh=.75,lantai='tegel_terang',pintu=1.9); mejakerja(k,1.8,-1.4,0,'kayu','meja0'); mejakerja(k,-2.6,-1.4,0,'kayu','meja1'); lemari(k.i,3.6,-3.0,0,1.4); lemari(k.i,-3.6,-3.0,0,1.2); tanaman(k.i,3.8,2.6,.8,Y); k.i.sign(-1.2,Y+1.4,-3.38,1.2,Y+2.5,'peta_linggar'); sofa(k.i,-3.6,1.6,pi/2,1.6,'kulit_cokelat'); k.P('duduk0',-3.45,Y,1.2,pi/2); k.P('duduk1',-3.45,Y,2.0,pi/2); k.done(-5.4,-4.4,5.4,5.2,[-4.4,-3.4,4.4,3.4],3.2)
def villa6(id_='villa6',pantai=False):
    """villa satu kamar: teras, ranjang besar, meja, kamar mandi kecil"""
    k=K(id_); e,i,g=k.e,k.i,k.g; W='papan' if not pantai else 'plester_putih'; w,d=8,7; e.box(-w/2-.2,-.4,-d/2-.2,w/2+.2,.3,d/2+2.2,'batu_alam',.03,mats={'T':'kayu_muda'}); k.F(-w/2-.2,-d/2-.2,w/2+.2,d/2+2.2,.3); e.box(-1.1,-.4,d/2+2.2,1.1,.15,d/2+2.6,'batu_alam',.02); k.F(-1.1,d/2+2.2,1.1,d/2+2.6,.15); y=.3; e.push((0,y,0))
    wall(e,'x',d/2,-4,4,3,.16,(W,'plester_krem'),[(-.6,.6,0,2.3),(-3.4,-1.5,.7,2.2),(1.5,3.4,.7,2.2)]); wall(e,'x',-d/2,-4,4,3,.16,('plester_krem',W)); wall(e,'z',-4,-3.5,3.5,3,.16,(W,'plester_krem'),[(-1,.8,.9,2.2)]); wall(e,'z',4,-3.5,3.5,3,.16,('plester_krem',W),[(.4,2.2,.9,2.2)]); [window(e,'x',d/2,a,b_,.7,2.2,.22) for a,b_ in((-3.4,-1.5),(1.5,3.4))]; window(e,'z',-4,-1,.8,.9,2.2,.22); window(e,'z',4,.4,2.2,.9,2.2,.22); frame(e,'x',d/2,-.6,.6,0,2.3,.24,'kayu',.09,True); e.box(-.66,0,d/2-1.2,-.6,2.25,d/2-.1,'kayu',.01)
    e.box(-4,2.95,-3.5,4,3.02,3.5,'plafon'); wall(i,'x',-1.3,1.4,4,3,.1,('plester_krem','keramik')); wall(i,'z',1.4,-3.5,-1.3,3,.1,('plester_krem','keramik'),[(-2.4,-1.6,0,2.2)]); e.pop()
    hip(e,-5,5,-4.5,6.1,3.3,6.4,'genteng' if not pantai else 'daun_atap',top=None); [e.box(x-.1,.3,5.5-.1,x+.1,3.35,5.5+.1,'kayu',.02,True) for x in(-3.9,-1.3,1.3,3.9)]; [e.box(a,.95,5.46,b_,1.03,5.54,'kayu',.01) or [e.box(a+.2+q*.3,.3,5.48,a+.24+q*.3,.98,5.52,'kayu_muda') for q in range(8)] for a,b_ in((-3.9,-1.3),(1.3,3.9))]; e.collide(-3.9,5.4,-1.3,5.6,0,1.3); e.collide(1.3,5.4,3.9,5.6,0,1.3)
    bed(i,-1.6,-2.2,1.8,2.1,0,3,y); k.P('kasur',-1.6,y,-2.2,0); k.P('tidur_tepi',-.25,y,-1.9,-pi/2); i.box(-3.1,y,-3.35,-2.7,y+.5,-2.9,'kayu',.01,True); i.cyl(-2.9,y+.5,-3.1,.1,.28,'lampu',12); wardrobe(i,3.4,2.6,1.2,2.0,-pi/2,y); meja(i,1.0,2.2,.9,.6,.74,'kayu',y=y); kursi(k.t,i,'duduk0',.3,2.2,pi/2,'kayu',y=y); tv(i,-3.7,2.2,pi/2,y) if False else None; toilet(i,3.3,-3.0,y,0); i.cyl(2.2,y+2.2,-3.2,.09,.05,'krom',12); k.P('mandi',2.2,y,-2.7,0); i.sign(-3.0,y+1.5,3.41,-3.0,y+1.5,'x') if False else None
    [kursi(k.t,e,'teras%d'%q,-2.9+q*1.0,4.4,0,'kayu',y=y) for q in range(2)]; k.P('lampu0',0,3.1,0); k.P('lampu1',0,3.1,4.6); i.ball(0,3.05,0,.13,'lampu',12,8); k.P('pintu',0,y,4.3,0); k.P('dalam',0,y,1.6,pi); k.done(-5,-4.5,5,6.1,[-3.9,-3.4,3.9,3.4],3.2)
def hotel6():
    """penginapan dua lantai: lobi dan satu kamar contoh di lantai bawah"""
    k=K('hotel6'); w,d=20,11; f=gedung(k,w,d,3.4,2,'plester_krem','plester_krem',atap='hip',rm='genteng',sign='sign_hotel6',sw=7,sh=.95,kacaan=False,lantai='marmer',naik=3.4,pintu=2.6,teras=3); e,i=k.e,k.i
    e.push((0,Y,0)); wall(i,'z',3.4,-5.5,5.5,3.3,.12,('plester_krem','plester_krem'),[(1.8,2.8,0,2.3)]); e.pop(); loket(k,-3,-2.2,4.4,2,'kayu','marmer'); i.box(-6,Y,-5.35,0,Y+2.8,-5.28,'panel_cokelat'); i.sign(-4.8,Y+1.5,-5.27,-1.2,Y+2.5,'sign_hotel6'); sofa(i,-8.6,1.6,pi/2,2,'kain_krem'); k.P('duduk0',-8.4,Y,1.1,pi/2); k.P('duduk1',-8.4,Y,2.1,pi/2); meja(i,-7.2,1.6,.7,1.1,.42,'kayu'); tanaman(i,-9.2,4.6,1,Y); tanaman(i,2.6,4.6,.9,Y)
    bed(i,6.6,-3.6,1.8,2.1,0,3,Y); k.P('kasur',6.6,Y,-3.6,0); k.P('tidur_tepi',7.95,Y,-3.3,-pi/2); wardrobe(i,9.3,1.8,1.2,2,-pi/2,Y); meja(i,5.2,3.9,1,.6,.74,'kayu'); kursi(k.t,i,'duduk2',5.2,3.2,0,'kayu'); [e.cyl(x,Y,f+2.6,.14,3.2,'plester_putih',14) or e.collide(x-.16,f+2.44,x+.16,f+2.76,0,3) for x in(-3.4,3.4)]; e.box(-4.2,3.4,f+.1,4.2,3.6,f+3,'kayu',.03); k.done(-w/2-.9,-d/2-.9,w/2+.9,f+3,[-w/2+.1,-d/2+.1,w/2-.1,f-.1],3.4)
def tenda6():
    for id_,c in(('tenda6','kain_oranye'),('tenda6b','kain_hijau'),('tenda6c','kain_biru')):
        k=K(id_); e=k.e; e.box(-1.4,0,-1.4,1.4,.05,1.4,'kain_krem',.01); A=[(-1.4,.05,-1.4),(1.4,.05,-1.4),(1.4,.05,1.4),(-1.4,.05,1.4)]; n=7
        def lk(u,v): # kubah: u,v di -1..1
            h=1.65*sqrt(max(0,(1-u**2)))*sqrt(max(0,1-v**2)); return(u*1.4,.05+h**.9 if h>0 else .05,v*1.4)
        for a in range(n):
            for b_ in range(n):
                U=[-1+2*a/n,-1+2*(a+1)/n]; V=[-1+2*b_/n,-1+2*(b_+1)/n]
                if b_>=n-2 and a in(2,3,4): continue
                e.face([lk(U[0],V[0]),lk(U[0],V[1]),lk(U[1],V[1]),lk(U[1],V[0])],[(0,0),(0,.5),(.5,.5),(.5,0)],c)
        e.box(-.35,.05,-1.0,.35,.13,.8,'kain_marun',.03); k.P('masuk',0,0,1.9,pi); k.P('kasur',0,.12,-.1,0); e.collide(-1.4,-1.4,1.4,1.0,0,1.2); k.done(-1.5,-1.5,1.5,1.5)
    k=K('api6'); e=k.e; [e.push((cos(a)*.6,0,sin(a)*.6)) or e.ball(0,.08,0,.16,'batu_alam',8,6) or e.pop() for a in [2*pi*q/9 for q in range(9)]]; [e.tube([(cos(a)*.4,.03,sin(a)*.4),(-cos(a)*.08,.4,-sin(a)*.08)],.05,'kulit_pohon',7) for a in(0,1.2,2.5,3.7,5)]; e.collide(-.6,-.6,.6,.6,0,.5)
    for q in range(4): a=q*pi/2+pi/4; e.push((cos(a)*2.1,0,sin(a)*2.1),(0,-a+pi/2,0)); e.tube([(-.7,.2,0),(.7,.2,0)],.19,'kulit_pohon',10); e.pop(); [k.P('duduk%d'%(q*2+j),cos(a)*2.1-sin(a)*s*.36,0,sin(a)*2.1+cos(a)*s*.36,-a-pi/2) for j,s in enumerate((-1,1))]; x,z=cos(a)*2.1,sin(a)*2.1; e.collide(x-.5,z-.5,x+.5,z+.5,0,.4)
    k.done(-2.6,-2.6,2.6,2.6)
def gardu6():
    """gardu pandang: panggung kayu menjorok dengan pagar dan teropong"""
    k=K('gardu6'); e=k.e; e.box(-4,-.05,-3,4,.3,5,'kayu_muda',.02); k.F(-4,-3,4,5,.3); [e.box(x-.12,-6,z-.12,x+.12,.3,z+.12,'kayu',.01) for x in(-3.7,0,3.7) for z in(1.5,4.7)]; e.push((0,.3,0)); pagarkayu(e,-4,4,4.9); e.push((0,0,0),(0,pi/2,0)); pagarkayu(e,-4.9,-.5,3.9); pagarkayu(e,-4.9,-.5,-3.9); e.pop(); e.pop()
    [e.box(x-.09,.3,z-.09,x+.09,3,z+.09,'kayu',.01,True) for x in(-3.4,3.4) for z in(-2.6,1.2)]; e.push((0,0,0)); atap_rumbia(e,-4.3,4.3,-3.4,2,3,2); e.pop(); e.cyl(2.4,.3,4.2,.05,1.05,'baja_gelap',10); e.push((2.4,1.4,4.2),(.12,0,0)); e.box(-.16,-.1,-.22,.16,.1,.26,'biru_tua',.03); e.pop(); k.P('pandang',0,.3,4.1,0); k.P('teropong',2.4,.3,3.6,0); e.box(-3,.3,-2.6,3,.72,-2.2,'kayu',.02,True); [k.P('duduk%d'%q,-2+q*1.3,.3,-2.3,0) for q in range(4)]; e.box(-2.2,3.05,1.9,2.2,3.6,2.0,'kayu',.02); e.sign(-2.1,3.08,2.01,2.1,3.57,'sign_gardu6'); k.done(-4.3,-3.4,4.3,5)
def gazebo6():
    k=K('gazebo6'); e=k.e; saung(e,3.2,2.8,.5); k.F(-1.6,-1.4,1.6,1.4,0); atap_rumbia(e,-2.2,2.2,-1.9,1.9,2.5,1.5); e.box(-1.5,.5,-1.35,1.5,1.0,-1.27,'kayu_muda',.01); e.collide(-1.6,-1.4,1.6,1.4,0,.5); [k.P('duduk%d'%q,-1+q*1.0,.06,1.38,0) for q in range(3)]; k.done(-1.7,-1.5,1.7,1.5)
def hati6():
    """bingkai foto berbentuk hati dari bunga"""
    k=K('hati6'); e=k.e; q=random.Random(5); e.box(-1.9,-.05,-.5,1.9,.18,.5,'kayu_muda',.02); 
    for j in range(64):
        t=2*pi*j/64; x=16*sin(t)**3/16*1.45; y=(13*cos(t)-5*cos(2*t)-2*cos(3*t)-cos(4*t))/16*1.45+1.75; e.ball(x,y,q.uniform(-.06,.06),.15,['bunga_merah','bunga_putih','bunga_merah','daun_semak'][j%4],8,5)
    e.tube([(-.9,.1,-.1),(-1.0,1.5,-.05)],.04,'baja_gelap',6); e.tube([(.9,.1,-.1),(1.0,1.5,-.05)],.04,'baja_gelap',6); k.P('foto',0,0,1.0,0); e.collide(-1.9,-.5,1.9,.5,0,.6); k.done(-1.9,-.5,1.9,.5)
def bungas6():
    for n in range(3): k=K('bunga6%s'%'abc'[n]); [bunga(k.e,-1.2+q*.8,(q%2)*.3,.45+.08*(q%3),q+n*3+1) for q in range(4)]; k.e.collide(-1.6,-.5,1.6,.8,0,.6); k.done(-1.7,-.6,1.7,.9)
def wahana6():
    """bagian bergerak dibuat sebagai benda terpisah dengan poros di titik nol"""
    k=K('bianglala6'); e=k.e; [e.tube([(s*2.6,0,z),(0,7.2,z)],.14,'plastik_putih',10) and e.collide(s*2.6-.2,z-.2,s*2.6+.2,z+.2,0,2) for s in(-1,1) for z in(-1.1,1.1)]; e.box(-3,-.05,-1.6,3,.25,1.6,'beton',.02); k.F(-3,-1.6,3,1.6,.25); e.box(-3.4,-.05,1.5,3.4,.05,4,'beton',.01); pagarkayu(e,-5.6,-1,2.6); pagarkayu(e,1,5.6,2.6); k.P('naik',0,.25,1.0,0); k.P('jaga',1.6,.05,3.3,0); k.P('antre0',0,.05,3.4,pi); k.done(-6.8,-1.6,6.8,4)
    m=M('dyn_bianglala'); 
    for z in(-.75,.75):
        for R in(3.6,5.8): m.push((0,0,z)); m.torus(R,.06,'plastik_merah' if R>4 else 'plastik_kuning',40,8,'z') if False else m.tube([(cos(2*pi*q/40)*R,sin(2*pi*q/40)*R,0) for q in range(40)],.06,'plastik_merah' if R>4 else 'plastik_kuning',7,False,True); m.pop()
        for q in range(8): a=2*pi*q/8; m.tube([(0,0,z),(cos(a)*5.8,sin(a)*5.8,z)],.045,'plastik_putih',6)
    for q in range(8): a=2*pi*q/8; m.tube([(cos(a)*5.8,sin(a)*5.8,-.75),(cos(a)*5.8,sin(a)*5.8,.75)],.05,'baja',6)
    m.push((0,0,-1.2),(pi/2,0,0)); m.cyl(0,0,0,.22,2.4,'baja_gelap',16); m.pop(); OBJ.append(m.build())
    m=M('dyn_kabin'); m.box(-.6,-1.75,-.5,.6,-1.65,.5,'baja'); [m.box(x0,-1.65,z0,x1,-1.05,z1,'cat_aks',.02) for x0,z0,x1,z1 in((-.6,-.52,.6,-.46),(-.6,.46,.6,.52),(-.62,-.5,-.56,.5),(.56,-.5,.62,.5))]; m.box(-.56,-1.35,-.46,-.2,-1.28,.46,'kayu_muda'); m.box(.2,-1.35,-.46,.56,-1.28,.46,'kayu_muda'); [m.tube([(x,-1.05,z),(0,0,z*.4)],.025,'baja',6) for x in(-.55,.55) for z in(-.45,.45)]; m.lathe([(0,-.05),(.75,-.35),(.78,-.4),(0,-.32)],'cat_aks',16); OBJ.append(m.build())
    k=K('kora6'); e=k.e; [e.tube([(s*2.8,0,z),(0,5.6,z)],.16,'biru_tua',10) and e.collide(s*2.8-.2,z-.2,s*2.8+.2,z+.2,0,2) for s in(-1,1) for z in(-1.5,1.5)]; e.push((0,5.6,-1.7),(pi/2,0,0)); e.cyl(0,0,0,.14,3.4,'baja',14); e.pop(); e.box(-4.4,-.05,-2,4.4,.12,2,'beton',.02); pagarkayu(e,-5.4,-1,3); pagarkayu(e,1,5.4,3); e.collide(-3,-1,3,1,.3,2); k.P('naik',0,.0,2.3,pi); k.P('jaga',1.6,0,3.7,0); k.P('antre0',0,0,3.8,pi); k.done(-5.6,-2,5.6,4)
    m=M('dyn_kora'); [m.tube([(0,0,z),(x,-3.6,z*.72)],.06,'baja',8) for x in(-2.0,2.0) for z in(-1.3,1.3)]; R=[]
    for j in range(13):
        u=-1+2*j/12; x=u*3.4; w=.98*sqrt(max(.02,1-u**4)); y=-4.5+.95*u*u; R.append([(x,y+.75+.5*u**4,-w),(x,y+.1,-w*.75),(x,y-.12,0),(x,y+.1,w*.75),(x,y+.75+.5*u**4,w),(x,y+.75+.5*u**4,w-.08),(x,y+.16,w*.66),(x,y+.02,0),(x,y+.16,-w*.66),(x,y+.75+.5*u**4,-w+.08)])
    m.grid(R,'cat_merah',True,True,True); 
    for j,x in enumerate((-2.2,-1.1,0,1.1,2.2)): y=-4.5+.95*(x/3.4)**2; m.box(x-.2,y+.3,-.72,x+.2,y+.38,.72,'kayu_muda',.01); m.box(x-(.2 if x<=0 else -.14),y+.38,-.72,x-(.14 if x<=0 else -.2),y+.8,.72,'plastik_kuning',.01); m.tube([(x+(.38 if x<=0 else -.38),y+.75,-.8),(x+(.38 if x<=0 else -.38),y+.75,.8)],.025,'krom',6)
    [m.ball(s*3.45,-3.0,0,.3,'plastik_kuning',14,10) for s in(-1,1)]; OBJ.append(m.build())
    k=K('komidi6'); e=k.e; e.cyl(0,-.05,0,4.6,.2,'beton',40); k.F(-3.2,-3.2,3.2,3.2,.15); [e.push((0,.0,0),(0,a,0)) or pagarkayu(e,-1.7,1.7,5.0) or e.pop() for a in(pi/2,pi,-pi/2)]; e.collide(-3.4,-3.4,3.4,3.4,.2,2.4); k.P('naik',0,0,5.1,pi); k.P('jaga',2.6,0,4.9,0); k.P('antre0',0,0,5.7,pi); k.done(-5.2,-5.2,5.2,5.4)
    m=M('dyn_komidi'); m.cyl(0,.0,0,4.0,.12,'kayu_muda',36); m.cyl(0,.12,0,.6,3.2,'plastik_kuning',20); m.lathe([(0,4.7),(4.4,3.5),(4.4,3.2),(0,3.3)],'kanopi_merah',24); [m.ball(cos(a)*4.35,3.3,sin(a)*4.35,.09,'lampu',8,6) for a in [2*pi*q/16 for q in range(16)]]
    for q in range(8):
        a=2*pi*q/8; m.push((cos(a)*3.0,.12,sin(a)*3.0),(0,-a,0)); c=['plastik_putih','plastik_biru','plastik_merah','cat_cokelat'][q%4]; m.cyl(0,0,0,.03,3.1,'kuningan',8); m.push((0,.9,0)); m.grid([[(cos(t)*r*.8,sin(t)*r+yy,z) for t in [2*pi*p/10 for p in range(10)]] for z,r,yy in((-.5,.08,.05),(-.42,.2,.02),(-.1,.21,-.02),(.25,.21,0),(.45,.12,.12))],c,True,True,True); m.tube([(0,.08,.38),(0,.42,.6)],.1,c,8); m.tube([(0,.44,.55),(0,.32,.86)],.075,c,8); [m.tube([(x,-.12,z),(x,-.55,z+dz)],.04,c,6) for x,z,dz in((-.1,.3,.2),(.1,.3,.05),(-.1,-.36,-.2),(.1,-.36,-.05))]; m.box(-.17,.16,-.2,.17,.24,.16,'kulit_cokelat',.02); m.pop(); m.pop()
    OBJ.append(m.build())
    k=K('dermaga6'); e=k.e; e.box(-1.2,.02,-1.5,1.2,.2,5,'kayu_muda',.02); k.F(-1.2,-1.5,1.2,5,.2); [e.box(x-.08,-1.6,z-.08,x+.08,.9,z+.08,'kayu',.01) for x in(-1.1,1.1) for z in(-1,1.8,4.8)]; k.P('naik',0,.2,4.2,0); k.P('jaga',-1.8,0,-1.8,pi); k.P('antre0',0,0,-2.4,0); k.done(-1.3,-1.6,1.3,5)
    m=M('dyn_bebek'); m.grid([[(cos(t)*w,yy+sin(t)*h if sin(t)<0 else yy+sin(t)*.05,z) for t in [2*pi*p/14 for p in range(14)]] for z,w,h,yy in((-1.35,.15,.1,.35),(-1.2,.5,.35,.32),(-.5,.8,.48,.3),(.4,.82,.48,.3),(1.0,.55,.36,.34),(1.25,.15,.12,.4))],'plastik_putih',True,True,True); m.box(-.62,.34,-.7,.62,.42,-.2,'plastik_kuning',.03); m.box(-.62,.42,-.78,.62,.9,-.68,'plastik_kuning',.03); m.tube([(0,.35,1.0),(0,.8,1.15),(0,1.25,1.0),(0,1.55,1.05)],.15,'plastik_putih',12); m.ball(0,1.62,1.1,.23,'plastik_putih',14,10); m.push((0,1.6,1.3),(pi/2,0,0)); m.cyl(0,0,0,.09,.22,'plastik_oranye',10,.03); m.pop(); [m.ball(s*.17,1.7,1.22,.035,'hitam',8,6) for s in(-1,1)]; OBJ.append(m.build())
    k=K('pad6'); e=k.e; e.cyl(0,-.05,0,4.6,.12,'beton',36); e.box(-1.3,0,4.7,1.3,.1,4.8,'kayu'); [e.box(x-.05,0,4.7,x+.05,1.9,4.8,'kayu',.01,True) for x in(-1.2,1.2)]; e.box(-1.4,.9,4.68,1.4,1.95,4.78,'kayu',.02); e.sign(-1.32,.95,4.785,1.32,1.9,'sign_pad6'); k.P('papan',0,0,6,pi); k.done(-4.7,-4.7,4.7,4.9)
def batu6():
    """tebing batu air terjun; muka ke +z"""
    k=K('tebing6'); e=k.e; q=random.Random(3)
    for r in range(5):
        for c in range(9):
            x=-8+c*2+q.uniform(-.5,.5); y=r*2.6-.5; z=-r*.75-(abs(c-4)*.18)+q.uniform(-.3,.3)-(0 if c!=4 else .7); s=q.uniform(1.2,1.6); e.push((x,y+s*.6,z-1),(q.uniform(-.3,.3),q.uniform(0,3),q.uniform(-.3,.3))); e.grid([[(cos(t)*w*s*q.uniform(.88,1.1),h*s*.95,sin(t)*w*s*q.uniform(.88,1.1)) for t in [2*pi*p/8 for p in range(8)]] for h,w in((-1,.6),(-.5,.95),(.2,1),(.75,.8),(1.0,.4))],'batu_tebing',True,True,True); e.pop()
    for c in range(9): a=q.uniform(-7,7); s=q.uniform(.3,.8); e.ball(a if abs(a)>2.4 else a+3.4,s*.3,q.uniform(.6,3.2),s,'batu_tebing',8,6)
    k.done(-9.5,-6,9.5,3.4)
def toko6():
    k=K('oleh6'); f=gedung(k,10,7,3.2,1,'plester_oranye','plester_krem',atap='gable' if False else 'hip',rm='genteng',sign='sign_oleh6',sw=5.4,sh=.8,lantai='tegel_terang',pintu=2.4,kacaan=True); loket(k,-2.4,-1.6,3,1,'kayu'); [rak(k.i,k.p,x,-2.9,0,1.8,1.9,['kentang','wafer','tehmelati','air600'],j) for j,x in enumerate((1.4,3.6))]; [rak(k.i,k.p,4.5,z,-pi/2,1.6,1.7,['wafer','kentang'],j+4) for j,z in enumerate((-.6,1.4))]; [k.P('rak%d'%j,x,Y,z,r) for j,(x,z,r) in enumerate(((1.4,-1.9,pi),(3.6,-1.9,pi),(3.5,.4,pi/2)))]; k.done(-5.9,-4.4,5.9,5.2,[-4.9,-3.4,4.9,3.4],3.2)
def wisata6(): gerbang6(); tembok6(); menara6(); jamur6(); payung6(); resto6(); kafe6(); bilas6(); musala6(); kantor6(); villa6(); hotel6(); tenda6(); gardu6(); gazebo6(); hati6(); bungas6(); wahana6(); batu6(); toko6()
# ---------------------------------------------------------------- pantai
def tpi7():
    """tempat pelelangan ikan: atap lebar, lantai basah, meja keramik berisi ikan"""
    k=K('tpi7'); e,i=k.e,k.i; w,d=18,11; e.box(-w/2,-.05,-d/2,w/2,.2,d/2,'beton',.02,mats={'T':'keramik'}); k.F(-w/2,-d/2,w/2,d/2,.2); [e.box(x-.18,.2,z-.18,x+.18,4,z+.18,'plester_biru',.02,True) for x in(-8.7,-2.9,2.9,8.7) for z in(-5.2,5.2)]
    e.push((0,0,0)); hip(e,-10,10,-6.5,6.5,4,6.4,'seng_biru'); e.pop(); e.box(-4.2,3.7,5.5,4.2,4.75,5.7,'biru_tua',.03); e.sign(-4.1,3.76,5.71,4.1,4.7,'sign_tpi7'); q=random.Random(8)
    for j,x in enumerate((-5.6,0,5.6)):
        i.box(x-1.7,.2,-2.2,x+1.7,1.0,-.9,'keramik_biru',.02,True); i.box(x-1.75,1.0,-2.25,x+1.75,1.06,-.85,'baja',.01); i.box(x-1.65,1.06,-2.15,x+1.65,1.12,-.95,'es',.01)
        for a in range(11):
            for b_ in range(2): xx=x-1.45+a*.29; i.push((xx,1.16,-1.85+b_*.55),(0,q.uniform(-.15,.15),0)); i.grid([[(cos(t)*w_*.5,sin(t)*w_,z) for t in [2*pi*p/8 for p in range(8)]] for z,w_ in((-.2,.015),(-.12,.05),(.05,.075),(.17,.05),(.22,.01))],['ikan_perak','ikan_merah','ikan_hitam'][(a+j)%3],True,True,True); i.pop()
        k.P('staf%d'%j,x,.2,-2.9,0); k.P('beli%s'%(j or ''),x,.2,-.1,pi); k.P('antre%d'%j,x,.2,.75,pi)
    for a in range(5): i.box(-8+a*.75,.2,3.2,-7.4+a*.75,.6,3.9,['plastik_biru','plastik_merah','plastik_kuning'][a%3],.03,True)
    k.P('lelang',5.8,.2,3.0,0); i.box(5.2,.2,3.6,6.4,1.1,4.0,'kayu',.02,True); k.P('lampu0',-4,3.8,0); k.P('lampu1',4,3.8,0); k.P('pintu',0,.2,4.6,0); k.P('dalam',0,.2,2.6,pi); k.done(-10,-6.5,10,6.5)
def seafood7():
    """warung seafood bambu di tepi pantai, tiga ragam papan nama"""
    for j,(c,sg) in enumerate((('kanopi_biru','sign_sea1'),('kanopi_merah','sign_sea2'),('kanopi_hijau','sign_sea3'))):
        k=K('sea%d'%(j+1)); e,i=k.e,k.i; w,d=9,7; e.box(-w/2,-.3,-d/2,w/2,.25,d/2,'kayu',.02,mats={'T':'kayu_muda'}); k.F(-w/2,-d/2,w/2,d/2,.25); e.box(-1.2,-.3,d/2,1.2,.12,d/2+.4,'kayu_muda',.02); k.F(-1.2,d/2,1.2,d/2+.4,.12); [e.box(x-.09,.2,z-.09,x+.09,3,z+.09,'kayu',.01,True) for x in(-4.3,0,4.3) for z in(-3.3,3.3) if not(x==0 and z>0)]
        atap_rumbia(e,-5.3,5.3,-4.3,4.4,3,2.2); e.push((0,.25,0)); wall(e,'x',-3.3,-4.3,4.3,2.7,.1,('papan','papan')); e.pop(); e.box(-2.3,2.85,3.75,2.3,3.65,3.87,'kayu',.02); e.sign(-2.2,2.9,3.88,2.2,3.6,sg); e.face([(-4.4,2.7,3.4),(4.4,2.7,3.4),(4.4,2.35,4.6),(-4.4,2.35,4.6)],[(0,0),(8,0),(8,1),(0,1)],c) if False else None
        i.push((0,.25-Y,0)); loket(k,-1.6,-1.7,4.4,1,'papan','kayu_muda'); i.pop(); i.box(2,.25,-3.1,4,1.1,-2.4,'bata',.02,True); i.box(2.1,1.1,-3.0,3.9,1.14,-2.5,'baja_gelap'); [i.push((2.35+q*.36,1.19,-2.75),(0,.2*q,0)) or i.grid([[(cos(t)*w_*.5,sin(t)*w_*.6,z) for t in [2*pi*p/8 for p in range(8)]] for z,w_ in((-.17,.01),(-.1,.05),(.05,.07),(.17,.01))],'ikan_merah',True,True,True) or i.pop() for q in range(4)]; i.sign(-3.4,1.65,-3.24,-.2,2.65,'menu_sea7')
        n=0
        for x in(-2.9,0,2.9):
            meja(i,x,1.6,1.3,.8,.74,'kayu_muda',y=.25)
            for s in(-1,1): [kursi(k.t,i,'duduk%d'%(n+q),x-.32+q*.64,1.6+s*.78,0 if s<0 else pi,'plastik_biru' if j==0 else 'plastik_merah' if j==1 else 'plastik_hijau',y=.25) for q in range(2)]; n+=2
        k.P('lampu0',0,2.9,0); i.ball(0,2.75,.8,.13,'lampu',12,8); k.P('pintu',0,.25,2.9,0); k.P('dalam',0,.25,.4,pi); k.done(-5.3,-4.3,5.3,4.6)
def dermaga7():
    k=K('dermaga7'); e=k.e; e.box(-1.7,.08,-4,1.7,.3,34,'kayu_muda',.02); k.F(-1.7,-4,1.7,34,.3); e.box(-6,.08,30,6,.3,34,'kayu_muda',.02); k.F(-6,30,6,34,.3)
    for j in range(13): z=-3+j*3; [e.cyl(s*1.6,-5,z,.13,6.0,'kulit_pohon',10) for s in(-1,1)]; e.collide(-1.78,z-.15,-1.5,z+.15,.3,1.3); e.collide(1.5,z-.15,1.78,z+.15,.3,1.3)
    [e.cyl(x,-5,z,.13,6.0,'kulit_pohon',10) for x in(-5.8,5.8,-3.6,3.6) for z in(30.2,33.8)]; [e.tube([(s*1.6,.9,-3+q*3),(s*1.6,.72,-1.5+q*3),(s*1.6,.9,q*3)],.025,'karung',6) for s in(-1,1) for q in range(11)]; [e.collide(a,b_,c,d_,.3,1.5) for a,b_,c,d_ in((-1.8,-3,-1.6,29.9),(1.6,-3,1.8,29.9),(-6.2,29.8,-6,34.2),(6,29.8,6.2,34.2),(-6.2,34,6.2,34.2),(-6.2,29.8,-1.7,30),(1.7,29.8,6.2,30))]
    [k.P('mancing%d'%(q+1),x,.3,33.3,0) for q,x in enumerate((-4.4,0,4.4))]; k.P('perahu',1.0,.3,16,pi/2); k.P('nelayan',-5.2,.3,31.2,0); e.cyl(-1.62,.3,29.6,.05,3,'baja',8); e.ball(-1.62,3.4,29.6,.16,'lampu',12,8); k.P('lampu0',-1.62,3.4,29.6); k.done(-6.2,-4,6.2,34)
def perahu7():
    for id_,c1,c2 in(('dyn_perahu','cat_biru','plastik_putih'),('dyn_perahu2','cat_hijau','plastik_kuning'),('dyn_perahu3','cat_merah','plastik_putih')):
        m=M(id_); R=[]; S=[]
        for j in range(17):
            u=-1+2*j/16; z=u*4.2; w=1.0*(1-abs(u)**2.6)+.03; y=.35+.75*abs(u)**2.6; b_=-.35+.55*abs(u)**3; R.append([(-w,y,z),(-w*.8,b_+.25,z),(-w*.3,b_,z),(w*.3,b_,z),(w*.8,b_+.25,z),(w,y,z),(w-.07,y,z),(w*.72,b_+.3,z),(w*.25,b_+.08,z),(-w*.25,b_+.08,z),(-w*.72,b_+.3,z),(-w+.07,y,z)])
        m.grid(R,c1,True,True,True); [m.box(-.85,.18,z-.16,.85,.24,z+.16,'kayu_muda',.01) for z in(-2.2,-.9,.6,2.0)]
        for s in(-1,1): [m.tube([(s*.7,.4,z),(s*1.8,.62,z),(s*2.35,.0,z)],.04,'kayu_muda',7) for z in(-1.6,1.6)]; m.tube([(s*2.35,-.02,-3.2),(s*2.35,-.05,0),(s*2.35,.05,3.3)],.085,c2,9)
        m.cyl(0,.2,.1,.04,2.6,'kayu',8); m.box(-.04,2.7,.08,.5,3.0,.12,'kain_merah'); m.box(-.3,.35,-3.5,.3,.75,-2.95,'cat_hitam',.03); m.tube([(0,.6,-3.4),(0,.2,-4.6)],.03,'baja',6); m.push((0,.24,1.4)); m.ball(0,.05,0,.3,'jaring',10,6); m.pop(); OBJ.append(m.build())
def menara7():
    k=K('jagapantai7'); e=k.e; [e.tube([(s*1.0,0,z),(s*.8,2.4,z*.8)],.08,'plastik_putih',8) and e.collide(s-.12,z-.12,s+.12,z+.12,0,2) for s in(-1,1) for z in(-1,1)]; e.box(-1.1,2.3,-1.1,1.1,2.42,1.1,'kayu_muda',.01); [e.box(x-.04,2.4,z-.04,x+.04,4.3,z+.04,'plastik_putih') for x in(-1,1) for z in(-1,1)]; hip(e,-1.4,1.4,-1.4,1.4,4.3,5.2,'seng_biru'); [e.box(-1.0,3.0,z-.03,1.0,3.08,z+.03,'plastik_merah') for z in(-1,1)]; [e.box(-.3,.3*q,-1.3-.02*q-.03,.3,.3*q+.05,-1.3+.03,'kayu') for q in range(1,9)]; [e.tube([(x,0,-1.4),(x,2.6,-1.2)],.03,'kayu',6) for x in(-.33,.33)]; e.cyl(1.2,0,1.2,.03,3.4,'baja',8); e.box(1.2,2.9,1.19,1.9,3.35,1.21,'kain_merah'); k.P('jaga',0,0,2.0,0); k.done(-1.4,-1.5,1.9,1.4)
def pohonmiring7():
    k=K('ketapang7'); e=k.e; e.tube([(0,-.4,0),(.5,1.6,.5),(1.5,3.3,1.6),(3.0,4.6,3.0),(4.6,5.4,4.4)],.42,'kulit_pohon',12); e.tube([(1.4,3.1,1.5),(.6,4.8,2.6),(-.6,6.0,3.4)],.2,'kulit_pohon',9); e.tube([(2.6,4.3,2.6),(4.2,5.6,1.8),(5.6,6.3,1.0)],.18,'kulit_pohon',9); e.collide(-.5,-.5,.9,.9,0,3); q=random.Random(2)
    for c in((4.8,5.9,4.6,2.0),(3.2,6.3,3.2,2.0),(-.6,6.5,3.6,1.8),(5.8,6.7,1.0,1.8),(1.8,6.6,1.6,1.7),(6.4,5.6,3.4,1.5)):
        for a in range(34): t=q.uniform(0,6.28); u=q.uniform(-.5,1); r=c[3]*sqrt(1-u*u)*q.uniform(.6,1); leafcard(e,c[0]+cos(t)*r,c[1]+u*c[3]*.6,c[2]+sin(t)*r,t,q.uniform(-.5,.5),q.uniform(.8,1.2),'daun')
    k.done(-1,-1,1,1)
def gapura7(): k=K('gapura7'); e=k.e; [e.box(s*4.6-.35,0,-.35,s*4.6+.35,4.4,.35,'batu_alam',.04,True) for s in(-1,1)]; e.box(-5.4,4.4,-.4,5.4,5.9,.4,'kayu',.05); [e.push((0,0,0),(0,q,0)) or e.sign(-5.2,4.5,.41,5.2,5.8,'sign_pantai7') or e.pop() for q in(0,pi)]; atap_rumbia(e,-5.9,5.9,-1.1,1.1,5.9,.9); k.done(-5.6,-.5,5.6,.5)
def loket7(): k=K('loket7'); e=k.e; e.box(-1.5,-.05,-1.2,1.5,.15,1.2,'beton',.02); e.push((0,.15,0)); wall(e,'x',1.1,-1.4,1.4,2.6,.1,('papan','papan'),[(-.9,.9,1.0,2.0)]); wall(e,'x',-1.1,-1.4,1.4,2.6,.1,('papan','papan')); [wall(e,'z',x,-1.1,1.1,2.6,.1,('papan','papan')) for x in(-1.4,1.4)]; e.pop(); atap_rumbia(e,-2,2,-1.7,1.9,2.75,1.2); e.box(-1.1,1.1,1.1,1.1,1.17,1.5,'kayu_muda',.01); e.sign(-1.2,2.25,1.16,1.2,2.7,'sign_loket6'); k.P('staf0',0,.15,.4,0); k.P('beli',0,0,2.0,pi); k.P('antre0',0,0,2.8,pi); k.P('antre1',0,0,3.6,pi); k.P('satpam',2.6,0,1.6,0); k.done(-2,-1.7,2,1.9)
def pantai7(): tpi7(); seafood7(); dermaga7(); perahu7(); menara7(); pohonmiring7(); gapura7(); loket7(); villa6('villa7',True); payung6(); gazebo6(); hotel6(); bilas6(); kafe6(); musala6()
# ---------------------------------------------------------------- makam umum
def nisan(m,x,z,j,q,ry=0,nama=None):
    m.push((x,0,z),(0,ry,0)); c=['keramik','keramik_biru','keramik_hijau_tua','marmer','granit','batu_alam'][j%6]; h=q.uniform(.22,.42)
    if j%7==6: m.box(-.45,-.05,-1.0,.45,.14,1.0,'pematang',.06); m.box(-.5,-.05,-1.05,.5,.08,1.05,'batu_alam',.03)
    else: m.box(-.52,-.05,-1.1,.52,h*.6,1.1,c,.02); m.box(-.42,h*.6,-1.0,.42,h,1.0,c,.02); m.box(-.3,h,-.75,.3,h+.02,.75,'pematang' if j%2 else 'kerikil',.0)
    y=0 if j%7==6 else h; m.push((0,y,-.86)); m.box(-.22,0,-.05,.22,.42,.05,'granit' if j%3 else 'marmer',.02); m.push((0,.42,-.05)); m.extrude([(-.22,0),(.22,0),(.14,.13),(0,.2),(-.14,.13)],0,.1,'granit' if j%3 else 'marmer'); m.pop(); m.sign(-.17,.06,.052,.17,.42,nama or 'nisan%d'%(j%4)); m.pop(); m.box(-.1,y,.8,.1,y+.3,.88,'granit' if j%3 else 'marmer',.02); m.pop(); s=abs(sin(ry))>.5; m.collide(x-.52,z-1.1,x+.52,z+1.1,0,.5)
def makam8():
    k=K('makam8'); e=k.e; q=random.Random(11); W,D=30,18; e.push((0,0,0))
    for a,b_,z in((-W/2,-1.6,D/2),(1.6,W/2,D/2),(-W/2,W/2,-D/2)): e.box(a,-.1,z-.12,b_,1.25,z+.12,'plester_putih',.02,True); e.box(a-.03,1.25,z-.18,b_+.03,1.36,z+.18,'genteng_polos',.02)
    for x in(-W/2,W/2): e.box(x-.12,-.1,-D/2,x+.12,1.25,D/2,'plester_putih',.02,True); e.box(x-.18,1.25,-D/2,x+.18,1.36,D/2,'genteng_polos',.02)
    e.pop(); [e.box(s*1.9-.3,-.1,D/2-.3,s*1.9+.3,2.7,D/2+.3,'plester_putih',.03,True) for s in(-1,1)]; e.box(-2.4,2.7,D/2-.35,2.4,3.4,D/2+.35,'plester_putih',.03); e.sign(-2.2,2.75,D/2+.36,2.2,3.35,'sign_makam8'); e.push((0,0,D/2)); hip(e,-2.8,2.8,-.8,.8,3.4,4.3,'genteng_tua'); e.pop()
    e.box(-1.3,-.05,-D/2+.6,1.3,.03,D/2,'tegel_jalan',.0); e.box(-W/2+.8,-.05,-1.0,W/2-.8,.028,1.0,'tegel_jalan',.0); n=0
    for z in(-6.6,-3.2,3.0,6.2):
        for x in [-13.2+i*1.75 for i in range(16)]:
            if abs(x)<2.0 or (x>7.2 and z>0): continue
            if (abs(x+6.2)<.8 or abs(x+4.45)<.6) and z==-3.2: continue
            if q.random()<.12: continue
            nisan(e,x+q.uniform(-.08,.08),z+q.uniform(-.1,.1),n,q); n+=1
    nisan(e,-6.2,-3.2,3,q,0,'nisan_kakek'); nisan(e,-4.6,-3.2,3,q,0,'nisan_nenek'); k.P('ziarah',-5.4,0,-1.55,pi); k.P('tabur',-5.4,0,-2.0,pi)
    # pendopo joglo di sudut tenggara
    e.push((10.6,0,4.6)); e.box(-3.4,-.1,-2.8,3.4,.4,2.8,'batu_alam',.03,mats={'T':'keramik'}); [e.box(x-.12,.4,z-.12,x+.12,3.2,z+.12,'kayu',.02,True) for x in(-3,-1,1,3) for z in(-2.4,2.4)]; hip(e,-4.2,4.2,-3.6,3.6,3.2,4.3,'genteng_tua',top=.55); hip(e,-2,2,-1.7,1.7,4.2,6.2,'genteng_tua'); e.box(-3.2,.4,2.3,3.2,.85,2.6,'kayu',.02,True); [k.t.P('duduk%d'%j,10.6-2.2+j*1.4,.4,4.6+2.35,pi) for j in range(4)]; e.pop(); k.F(7.2,1.8,14,7.4,.4); e.box(6.6,-.1,3.4,7.2,.2,5.8,'batu_alam',.02); k.F(6.6,3.4,7.2,5.8,.2)
    e.box(-3.4,0,7.2,-2.4,.9,7.9,'keramik',.02,True); faucet(e,-2.9,.7,7.2,pi); k.P('bunga',3.0,0,10.6,0); e.box(2.4,0,9.8,3.8,.7,10.3,'papan',.02,True); [e.ball(2.6+j*.2,.76,10.05,.09,['bunga_merah','bunga_putih','bunga_kuning'][j%3],7,5) for j in range(6)]; k.P('pintu',0,0,10.2,0); k.P('dalam',0,0,7.4,pi); k.P('kuncen',4.6,0,1.4,-pi/2); k.P('lampu0',0,2.6,9); k.done(-15.2,-9.2,15.2,10.4)
