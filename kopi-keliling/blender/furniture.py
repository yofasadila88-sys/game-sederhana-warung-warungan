from lib import *
def bed(m,x,z,w=1.2,l=2,ry=0,lvl=1,y=0):
    cx={1:'kain_krem',2:'kain_biru',3:'kain_marun'}[lvl]
    with m.push((x,y,z),(0,ry,0)):
        if lvl==1: m.box(-w/2,.06,-l/2,w/2,.2,l/2,'kayu',.02)
        else:
            m.box(-w/2-.05,.12,-l/2,w/2+.05,.34,l/2,'kayu',.02); m.box(-w/2-.07,0,-l/2-.08,w/2+.07,1.0 if lvl==2 else 1.2,-l/2,'kayu',.03); m.box(-w/2-.07,0,l/2,w/2+.07,.5,l/2+.06,'kayu',.03)
        h={1:.2,2:.34,3:.34}[lvl]; H=h+(.14 if lvl==1 else .24)
        m.box(-w/2+.02,h,-l/2+.02,w/2-.02,H,l/2-.02,'kain_putih',.05); m.box(-w/2,h+.02,-l/2+.62,w/2,H+.035,l/2-.01,cx,.05)
        m.box(-w/2+.0,H-.01,-l/2+.56,w/2,H+.05,-l/2+.74,'kain_putih',.025)
        for px in ([0] if w<1.4 else [-w/4,w/4]): m.box(px-.3,H-.02,-l/2+.08,px+.3,H+.12,-l/2+.46,'kain_putih',.06)
        m.collide(-w/2,-l/2,w/2,l/2,0,H)
def wardrobe(m,x,z,w=1.2,h=2,ry=0,y=0,mat='kayu',d=.55):
    with m.push((x,y,z),(0,ry,0)):
        m.box(-w/2,.06,-d/2,-w/2+.03,h,d/2,mat); m.box(w/2-.03,.06,-d/2,w/2,h,d/2,mat); m.box(-w/2,.06,-d/2,w/2,h,-d/2+.02,mat); m.box(-w/2-.03,h,-d/2-.02,w/2+.03,h+.05,d/2+.04,mat,.015); m.box(-w/2,.06,-d/2,w/2,.1,d/2,mat); m.box(-w/2,0,-d/2+.05,w/2,.06,d/2-.05,'kayu_gelap')
        m.box(-w/2,h*.8,-d/2,w/2,h*.8+.02,d/2-.03,mat); m.tube([(-w/2,h*.74,0),(w/2,h*.74,0)],.012,'krom',6)
        random.seed(4)
        for i in range(9):
            xx=-w/2+.12+i*(w-.24)/8; c=random.choice(['kain_putih','kain_biru','kain_marun','kain_hijau','kain_krem','kain_hitam']); m.box(xx-.022,h*.3+random.random()*.15,-.17,xx+.022,h*.72,.17,c,.02)
        for i in range(3): m.box(-w/2+.1+i*.36,h*.8+.02,-.18,-w/2+.38+i*.36,h*.8+.16,.16,['kain_krem','kain_biru','kain_putih'][i],.03)
        m.collide(-w/2,-d/2,w/2,d/2,0,h)
def wardrobe_doors(name,x,z,w,h,ry,y=0,mat='kayu',d=.55):
    """dua daun pintu lemari, origin di engsel"""
    R=Matrix.Rotation(ry,4,'Y'); out=[]
    for i,s in((0,1),(1,-1)):
        p=R@Vector((-s*w/2,0,d/2)); m=M(f'{name}_{"LR"[i]}',(x+p.x,y+.08,z+p.z)); m.push(r=(0,ry,0))
        m.box(0,.02,0,s*(w/2-.004),h-.1,.025,mat,.005); m.box(s*.07,.1,.025,s*(w/2-.07),h-.2,.034,'kayu_gelap',.004); m.box(s*(w/2-.06),h*.45,.03,s*(w/2-.04),h*.56,.055,'kuningan',.004)
        out.append(m.build())
    return out
def stove(m,x,y,z,ry=0):
    with m.push((x,y,z),(0,ry,0)):
        m.box(-.34,0,-.19,.34,.1,.19,'baja',.015); m.box(-.32,.1,-.17,.32,.108,.17,'hitam')
        for s in(-.17,.17):
            m.cyl(s,.108,0,.06,.02,'hitam'); m.torus_at(s,.14,0,.09,.008)
            m.push((s,.05,.195),(pi/2,0,0)); m.cyl(0,0,0,.025,.03,'hitam',10); m.pop()
def torus_at(s,x,y,z,R,r,mat='hitam',axis='y'):
    with s.push((x,y,z)): s.torus(R,r,mat,18,6,axis)
M.torus_at=torus_at
def table(m,x,z,w,d,h,ry=0,mat='kayu',y=0,leg=.05,col=True):
    with m.push((x,y,z),(0,ry,0)):
        m.box(-w/2,h-.04,-d/2,w/2,h,d/2,mat,.012,rot=w>d)
        for i in(-1,1):
            for j in(-1,1): m.box(i*(w/2-.06)-leg/2,0,j*(d/2-.06)-leg/2,i*(w/2-.06)+leg/2,h-.04,j*(d/2-.06)+leg/2,mat,.006)
        m.box(-w/2+.06,h-.11,-d/2+.05,w/2-.06,h-.04,-d/2+.07,mat); m.box(-w/2+.06,h-.11,d/2-.07,w/2-.06,h-.04,d/2-.05,mat)
        if col:m.collide(-w/2,-d/2,w/2,d/2,0,h)
def chair(m,x,z,ry=0,mat='kayu',y=0,plastic=None,col=True):
    with m.push((x,y,z),(0,ry,0)):
        mt=plastic or mat
        m.box(-.2,.42,-.2,.2,.455,.2,mt,.012)
        for i in(-1,1):
            for j in(-1,1): m.box(i*.17-.018,0,j*.17-.018,i*.17+.018,.43 if j>0 else .88,j*.17+.018,mt,.004)
        for h in(.6,.72,.84): m.box(-.16,h-.03,-.18,.16,h+.03,-.16,mt,.006)
        if col:m.collide(-.2,-.2,.2,.2,0,.46)
def stool(m,x,z,mat='plastik_merah',y=0,h=.44):
    with m.push((x,y,z)):
        m.lathe([(0,h),(0,h),(.15,h),(.165,h-.03),(.15,h-.05)][::-1],mat,14)
        for a in range(4):
            t=a*pi/2+pi/4; m.tube([(math.cos(t)*.13,h-.04,math.sin(t)*.13),(math.cos(t)*.18,0,math.sin(t)*.18)],.017,mat,5)
        m.torus_at(0,h*.45,0,.155,.009,mat)
def bench(m,x,z,ry=0,l=1.6,y=0,mat='kayu',col=True):
    with m.push((x,y,z),(0,ry,0)):
        for i in range(3): m.box(-l/2,.42,-.19+i*.13,l/2,.455,-.07+i*.13,mat,.008,rot=True)
        for s in(-1,1):
            m.box(s*(l/2-.2)-.03,0,-.16,s*(l/2-.2)+.03,.42,-.1,mat,.006); m.box(s*(l/2-.2)-.03,0,.1,s*(l/2-.2)+.03,.42,.16,mat,.006); m.box(s*(l/2-.2)-.025,.14,-.12,s*(l/2-.2)+.025,.2,.12,mat)
        if col:m.collide(-l/2,-.2,l/2,.2,0,.46)
def pot(m,x,z,k=1,y=0,mat='tanah_liat'):
    with m.push((x,y,z),k=k): m.lathe([(0,0),(.16,0),(.24,.34),(.27,.34),(.27,.4),(.22,.4),(.21,.34),(0,.34)],mat,16); m.lathe([(0,.345),(.21,.345)][::-1],'tanah',12)
    random.seed(int(x*31+z*17)); plant(m,x,y+.34*k,z,.75*k)
def plant(m,x,y,z,k,mat='daun_lebar',n=14):
    for i in range(n):
        a=random.random()*2*pi; t=random.uniform(.15,1.05); leafcard(m,x,y,z,a,t,k*random.uniform(.8,1.15),mat)
def leafcard(m,x,y,z,a,tilt,s,mat):
    u,v=random.choice(((0,0),(.5,0),(0,.5),(.5,.5)))
    with m.push((x,y,z),(tilt,a,0)):
        w=s*.42; m.face([(-w,0,0),(w,0,0),(w,s*.55,0),(-w,s*.55,0)],[(u,v),(u+.5,v),(u+.5,v+.28),(u,v+.28)],mat); m.face([(-w,s*.55,0),(w,s*.55,0),(w,s*.95,s*.22),(-w,s*.95,s*.22)],[(u,v+.28),(u+.5,v+.28),(u+.5,v+.5),(u,v+.5)],mat)
def cup(m,x,y,z,mat='kertas',k=1):
    with m.push((x,y,z),k=k): m.lathe([(0,0),(.026,0),(.037,.09),(.039,.092),(.036,.09),(.026,.004)],mat,12)
def jar(m,x,y,z,fill='biji',r=.06,h=.17):
    with m.push((x,y,z)): m.lathe([(0,.004),(r*.93,.004),(r*.93,h*.66),(0,h*.7)],fill,10); m.lathe([(0,0),(r,0),(r*1.02,h*.8),(r*.8,h*.9),(r*.8,h*.94)],'kaca',10); m.lathe([(r*.84,h*.9),(r*.84,h*1.05),(0,h*1.06)],'kayu_muda',10)
def bottle(m,x,y,z,mat,k=1,cap='plastik_putih'):
    with m.push((x,y,z),k=k): m.lathe([(0,0),(.035,0),(.036,.15),(.015,.2),(.014,.23)],mat,7); m.lathe([(.017,.225),(.017,.26),(0,.262)],cap,6)
def gas(m,x,z,y=0,k=1):
    with m.push((x,y,z),k=k): m.lathe([(.11,0),(.12,.03),(.11,.04),(.15,.08),(.16,.14),(.16,.27),(.13,.34),(.05,.37),(.03,.4),(0,.4)],'hijau_gas',16); m.tube([(math.cos(a)*.1,.45,math.sin(a)*.1) for a in [i*pi/6 for i in range(10)]],.01,'hijau_gas',5); [m.tube([(math.cos(a)*.1,.34,math.sin(a)*.1),(math.cos(a)*.1,.45,math.sin(a)*.1)],.01,'hijau_gas',5) for a in(0,pi/2,pi,1.45*pi)]
def carton(m,x,y,z,w,h,d,mat='kardus',ry=0):
    with m.push((x,y,z),(0,ry,0)): m.box(-w/2,0,-d/2,w/2,h,d/2,mat,.006); m.box(-.03,h,-d/2,.03,h+.002,d/2,'lakban'); m.box(-.03,h*.7,d/2,.03,h,d/2+.002,'lakban')
def sack(m,x,y,z,ry=0,mat='karung',k=1):
    with m.push((x,y,z),(0,ry,0),k): m.box(-.24,0,-.16,.24,.62,.16,mat,.09); m.box(-.2,.6,-.05,.2,.7,.05,mat,.03)
def fridge(m,x,z,ry=0,y=0):
    with m.push((x,y,z),(0,ry,0)):
        m.box(-.29,.05,-.29,.29,1.5,.27,'kulkas',.02); m.box(-.29,.07,.275,.29,1.0,.32,'kulkas',.02); m.box(-.29,1.02,.275,.29,1.49,.32,'kulkas',.02); m.box(.22,.6,.32,.245,.95,.35,'krom',.008); m.box(.22,1.08,.32,.245,1.3,.35,'krom',.008); m.collide(-.3,-.3,.3,.32,0,1.5)
def tv(m,x,z,ry=0,y=0):
    with m.push((x,y,z),(0,ry,0)):
        m.box(-.6,0,-.2,.6,.42,.2,'kayu',.012); m.box(-.55,.08,.2,-.02,.36,.21,'kayu_gelap',.004); m.box(.02,.08,.2,.55,.36,.21,'kayu_gelap',.004); m.box(-.12,.42,-.08,.12,.44,.08,'hitam'); m.box(-.03,.44,-.02,.03,.52,.02,'hitam'); m.box(-.5,.5,-.03,.5,1.08,.02,'hitam',.01); m.sign(-.48,.52,.0215,.48,1.06,'layar_tv'); m.collide(-.6,-.2,.6,.2,0,1)
def sink(m,x,y,z,ry=0):
    with m.push((x,y,z),(0,ry,0)): m.box(-.24,0,-.18,.24,.012,.18,'baja',.004); m.box(-.2,-.12,-.14,.2,.013,.14,'baja_gelap'); m.tube([(0,0,-.2),(0,.2,-.2),(0,.24,-.16),(0,.24,-.08),(0,.2,-.05)],.012,'krom',7)
def faucet(m,x,y,z,ry=0):
    with m.push((x,y,z),(0,ry,0)): m.tube([(0,0,0),(0,0,.07),(0,.0,.12),(0,-.05,.14)],.013,'krom',8); m.box(-.03,.02,.06,.03,.03,.075,'krom'); m.cyl(0,-.0,.067,.008,.03,'krom',6); m.push((0,0,.002),(pi/2,0,0)); m.cyl(0,0,0,.025,.012,'krom',10); m.pop()
def lamp(m,x,y,z,drop=.25):
    m.tube([(x,y,z),(x,y-drop,z)],.008,'hitam',5)
    with m.push((x,y-drop-.13,z)): m.lathe([(.17,0),(.16,.02),(.06,.1),(.03,.14),(0,.14)],'hitam',16); m.lathe([(.155,.004),(.05,.09),(0,.1)][::-1],'putih',16); m.ball(0,.02,0,.045,'lampu',10,8)
def fan(name,x,y,z,ry=0,h=1.15):
    m=M(name,(x,y,z)); m.push(r=(0,ry,0)); m.cyl(0,0,0,.18,.03,'putih',18); m.cyl(0,.03,0,.018,h-.03,'krom',8); m.box(-.05,h-.06,-.12,.05,h+.06,.02,'putih',.02)
    for i in range(5): m.torus_at(0,h,.06+.02*(2-abs(i-2)),.2*[.5,.85,1,.85,.5][i]+.02,.004,'krom','z')
    for i in range(12):
        a=i*pi/6; m.tube([(0,h,.115),(math.cos(a)*.16,h+math.sin(a)*.16,.105),(math.cos(a)*.215,h+math.sin(a)*.215,.07)],.0025,'krom',4)
    o=m.build(); g=M(name+'_blade',(0,0,0)); g.push(r=(0,ry,0))
    for i in range(3):
        with g.push(r=(0,0,i*2*pi/3)): g.box(-.05,.03,-.004,.07,.18,.006,'biru_muda',.004)
    g.ball(0,0,0,.03,'putih',8,6)
    ob=g.build(); R=Matrix.Rotation(ry,4,'Y')@Vector((0,h,.07)); ob.location=b((x+R.x,y+R.y,z+R.z)); return [o,ob]
def toilet(m,x,z,y=0,ry=0):
    with m.push((x,y,z),(0,ry,0)): m.push(k=(1,1,1.25)); m.lathe([(0,0),(.12,0),(.11,.15),(.19,.36),(.2,.4),(.15,.4),(.1,.28),(0,.26)],'keramik_kloset',18); m.torus_at(0,.41,0,.165,.028,'keramik_kloset'); m.pop(); m.box(-.2,.38,-.42,.2,.8,-.22,'keramik_kloset',.03); m.box(-.21,.8,-.43,.21,.83,-.21,'keramik_kloset',.012); m.collide(-.2,-.42,.2,.25,0,.8)
