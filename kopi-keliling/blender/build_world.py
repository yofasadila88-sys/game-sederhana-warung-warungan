"""Bangunan kampung. python build_world.py <nama> -- satu bangunan per proses supaya bisa paralel."""
import sys; sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from lib import *; from furniture import *
def P(n,x,y,z,ry=0): POINTS[n]=[x,y,z,ry]
def F(x0,z0,x1,z1,y): FLOORS.append([x0,z0,x1,z1,y])
def plinth(m,x0,z0,x1,z1,y,mat='beton',top='tegel'):
    m.box(x0,-.05,z0,x1,y,z1,mat,.012,mats={'T':top}); F(x0,z0,x1,z1,y)

def kontrakan():
    m=M('kontrakan'); y=.16; x0,x1,z0,z1=-16,-5,-8,-1.5; H=3.0; t=.16
    plinth(m,x0-.15,z0-.15,x1+.15,0.1,y)
    m.box(-15.2,-.05,.1,-5.8,.08,.42,'beton',.012); F(-15.2,.1,-5.8,.42,.08)
    # lantai per ruangan
    for a,c,mt in((x0+.08,-13,'keramik_biru'),(-13,-8.5,'keramik'),(-8.5,x1-.08,'keramik')): m.box(a,y-.02,z0+.08,c,y+.006,z1-.02,mt,skip='BNSEW')
    ext='plester_krem'; 
    ops=[(-15,-14.05,0,2.15),(-12.5,-11.5,0,2.2),(-10.9,-9.3,.95,2.1),(-8.05,-7.05,0,2.2),(-6.6,-5.5,1.05,2.1)]
    m.push((0,y,0))
    wall(m,'x',z1,x0,x1,H,t,('plester_putih',ext),ops)
    wall(m,'x',z0,x0,x1,H,t,(ext,'plester_putih'),[(-11.6,-10.6,1.4,2.2)])
    wall(m,'z',x0,z0,z1,H,t,(ext,'plester_putih'),[(-4.2,-3.6,1.9,2.4)]); wall(m,'z',x1,z0,z1,H,t,('plester_putih',ext),[(-5.6,-4.4,1.05,2.1)])
    wall(m,'z',-13,z0,z1,H,.12,('keramik_biru','plester_putih')); wall(m,'z',-8.5,z0,z1,H,.12,('plester_putih','plester_putih'),[(-3.5,-2.3,0,2.2)])
    for z,s in((z0+.085,1),(z1-.085,-1)):
        a=[(x0+.08,0,z),(-13.06,0,z),(-13.06,1.9,z),(x0+.08,1.9,z)]
        if s>0: m.face(a,[(p[0],p[1]) for p in a],'keramik_biru')
        else:
            for u0,u1 in((x0+.08,-15.05),(-14.0,-13.06)): q=[(u1,0,z),(u0,0,z),(u0,1.9,z),(u1,1.9,z)]; m.face(q,[(p[0],p[1]) for p in q],'keramik_biru')
    q=[(x0+.085,0,z1),(x0+.085,0,z0),(x0+.085,1.9,z0),(x0+.085,1.9,z1)]; m.face(q,[(p[2],p[1]) for p in q],'keramik_biru')
    m.box(x0,H,z0,x1,H+.05,z1,'plafon')
    for (a,c,_,o) in(ops[0],ops[1],ops[3]): frame(m,'x',z1,a-.02,c+.02,0,o+.02,.24,'kayu',.07,True)
    window(m,'x',z1,-10.9,-9.3,.95,2.1,.24,mul=3); window(m,'x',z1,-6.6,-5.5,1.05,2.1,.24); window(m,'x',z0,-11.6,-10.6,1.4,2.2,.24); window(m,'z',x0,-4.2,-3.6,1.9,2.4,.24,mul=1); window(m,'z',x1,-5.6,-4.4,1.05,2.1,.24)
    frame(m,'z',-8.5,-3.52,-2.28,0,2.22,.2,'kayu',.06,True)
    # plint cat bawah & lis
    for a,c in((x0-.0,-15.05),(-14,-12.55),(-11.45,-8.1),(-7,x1)): m.box(a,0,z1+.08,c,.5,z1+.1,'plester_cokelat')
    m.pop()
    gable(m,x0-.7,x1+.7,1.0,-9.0,2.86,5.5,gablemat=ext,wz=(z0,z1))
    # tiang & siku teras
    for x in(-15.9,-13.2,-8.7,-5.1):
        m.tube([(x,y+2.1,z1+.1),(x,y+2.35,z1+.5),(x,2.95,z1+1.5)],.05,'kayu',6); m.box(x-.05,y+1.9,z1+.08,x+.05,2.95,z1+.18,'kayu',.01); m.box(x-.05,2.86,z1,x+.05,2.98,.9,'kayu',.01)
    m.box(-13.75,2.18,z1+.1,-12.75,2.72,z1+.16,'kayu',.02); m.sign(-13.7,2.22,z1+.165,-12.8,2.68,'sign_kontrakan')
    lamp(m,-10.2,2.95,-.7,.2); P('lampu_teras',-10.2,2.55,-.7)
    # kamar mandi
    m.push((0,y,0))
    m.box(-15.9,0,-7.9,-14.9,.7,-6.95,'keramik_biru',.02,True,skip='T'); m.box(-15.82,.6,-7.82,-14.98,.62,-7.03,'air',skip='BNSEW'); m.torus_at(-15.25,.66,-7.25,.07,.03,'plastik_merah')
    toilet(m,-13.5,-5.2,ry=-pi/2)
    m.box(-15.9,.78,-4.95,-15.5,.86,-4.35,'keramik_kloset',.02,True); faucet(m,-15.88,1.02,-4.65,pi/2); m.box(-15.905,1.25,-4.95,-15.895,1.95,-4.35,'cermin'); m.box(-15.915,1.2,-5,-15.9,2.0,-4.3,'kayu')
    m.tube([(-13.08,1.1,-7.3),(-13.14,1.1,-7.3),(-13.14,2.1,-7.3),(-13.35,2.2,-7.3)],.014,'krom'); 
    with m.push((-13.4,2.12,-7.3)): m.lathe([(0,0),(.1,0),(.1,.02),(.03,.06),(.015,.09)],'krom',18)
    m.box(-13.12,1.05,-7.42,-13.07,1.2,-7.18,'krom',.01)
    m.box(-13.3,1.0,-6.6,-13.07,1.03,-6.0,'kaca_buram'); bottle(m,-13.18,1.03,-6.5,'plastik_hijau',.8); bottle(m,-13.18,1.03,-6.35,'plastik_biru',.75); m.box(-13.24,1.03,-6.22,-13.14,1.06,-6.08,'plastik_kuning',.01)
    m.box(-13.09,1.45,-3.6,-13.07,1.5,-2.9,'krom'); m.box(-13.12,.85,-3.55,-13.08,1.48,-3.0,'kain_putih',.015)
    m.pop(); P('shower',-13.6,y,-7.2,-pi/2); P('mandi_pintu',-14.5,y,-1.0); P('wudhu_rumah',-15.2,y,-4.65,-pi/2); P('toilet',-14.1,y,-5.2,pi/2)
    lamp(m,-14.5,H+y,-4.7,.12); P('lampu_mandi',-14.5,2.7,-4.7)
    # kamar tidur
    m.push((0,y,0))
    m.box(-11.95,.0,-4.6,-10.1,.012,-2.9,'kain_marun',.004); m.box(-11.85,.004,-4.5,-10.2,.016,-3.0,'kain_krem')
    table(m,-9.05,-6.3,.7,1.1,.74); m.box(-9.25,.74,-6.6,-8.95,.77,-6.2,'kain_biru',.01); m.box(-9.2,.77,-6.55,-8.98,.795,-6.25,'kain_merah',.01); m.cyl(-9.0,.74,-5.95,.035,.1,'keramik_kloset',12); chair(m,-9.65,-6.3,-pi/2+pi)
    m.box(-12.9,1.3,-4.4,-12.88,1.9,-3.5,'kayu'); m.quad((-12.875,1.33,-3.53),(-12.875,1.33,-4.37),(-12.875,1.87,-4.37),(-12.875,1.87,-3.53),'sign_kalender')
    m.pop(); P('kasur',-12.2,y,-6.5,0); P('kasur_sisi',-11.2,y,-6.0,-pi/2); P('lemari',-9.9,y,-6.95+.35,pi); P('sajadah_rumah',-9.7,y,-3.7,pi); lamp(m,-10.8,H+y,-4.8,.2); P('lampu_kamar',-10.8,2.6,-4.8)
    # dapur
    m.push((0,y,0))
    m.box(-8.35,.08,-7.9,-5.15,.8,-7.32,'papan',.01,True); m.box(-8.4,.8,-7.92,-5.1,.86,-7.27,'granit',.012); m.box(-8.35,0,-7.85,-5.15,.08,-7.38,'kayu_gelap')
    for i in range(5):
        a=-8.3+i*.63; m.box(a+.02,.14,-7.32,a+.6,.75,-7.3,'kayu',.008); m.box(a+.27,.66,-7.3,a+.35,.68,-7.275,'kuningan')
    q=[(-8.42,.86,-7.915),(-5.08,.86,-7.915),(-5.08,1.5,-7.915),(-8.42,1.5,-7.915)]; m.face(q,[(p[0],p[1]) for p in q],'keramik')
    stove(m,-6.9,.86,-7.6); sink(m,-5.75,.86,-7.58); m.box(-8.3,1.65,-7.9,-6.0,1.69,-7.6,'kayu',.006)
    for i,f in enumerate(['biji','gula','teh','cabai','gula']): jar(m,-8.1+i*.2,1.69,-7.75,f)
    for i in range(4): m.cyl(-7.0+i*.16,1.69,-7.75,.05,.05+.02*(i%2),'keramik_kloset',12)
    with m.push((-7.08,1.0,-7.6)): m.lathe([(0,0),(.13,0),(.15,.11),(.155,.11),(.145,.005)],'baja',18); m.box(.14,.07,-.02,.32,.09,.02,'hitam',.005)
    gas(m,-7.5,-7.05,k=1); m.collide(-7.7,-7.25,-7.3,-6.9,0,.5)
    table(m,-6.2,-4.4,1.3,.8,.74); chair(m,-6.5,-3.85,pi); chair(m,-5.85,-4.98,0)
    m.cyl(-6.1,.74,-4.4,.13,.02,'anyaman',16)
    for x,z in((-8.2,-5.9),(-8.2,-4.9)): # rak stok
        pass
    m.box(-8.42,0,-6.4,-8.37,1.8,-6.35,'baja_gelap');m.box(-8.42,0,-4.65,-8.37,1.8,-4.6,'baja_gelap');m.box(-7.98,0,-6.4,-7.93,1.8,-6.35,'baja_gelap');m.box(-7.98,0,-4.65,-7.93,1.8,-4.6,'baja_gelap')
    for h in(.25,.85,1.45): m.box(-8.42,h,-6.4,-7.93,h+.03,-4.6,'papan')
    m.collide(-8.42,-6.4,-7.93,-4.6,0,1.8)
    carton(m,-8.17,.28,-6.05,.4,.32,.45); carton(m,-8.17,.28,-5.4,.4,.28,.5); sack(m,-8.17,.88,-6.0,pi/2,k=.7); sack(m,-8.17,.88,-5.5,pi/2,k=.7); carton(m,-8.17,1.48,-5.2,.36,.22,.4); [bottle(m,-8.2+.12*(i%2),.88,-5.05+.1*i,'plastik_biru') for i in range(4)]
    m.box(-5.7,0,-2.3,-5.2,.02,-1.8,'kain_hijau')
    m.pop(); P('kompor',-6.9,y,-6.85,pi); P('makan',-6.5,y,-3.85,pi); P('rak_stok',-7.5,y,-5.5,-pi/2); P('sink',-5.75,y,-6.85,pi); lamp(m,-6.7,H+y,-4.8,.2); P('lampu_dapur',-6.7,2.6,-4.8)
    # teras
    pot(m,-13.4,-.95,1,y); pot(m,-8.75,-.95,1,y); pot(m,-5.3,-.7,1.1,y); pot(m,-15.7,-.9,1.1,y)
    for x,c in((-12.3,'hitam'),(-12.05,'hitam'),(-11.6,'kulit_cokelat'),(-11.35,'kulit_cokelat')): m.box(x-.05,y,-1.15,x+.05,y+.035,-.88,c,.012); m.tube([(x-.045,y+.035,-1.0),(x,y+.08,-1.05),(x+.045,y+.035,-1.0)],.01,c,5)
    m.box(-12.5,y,-1.35,-11.5,y+.012,-1.0-.35+.02,'kain_hijau')
    bench(m,-10.1,-1.05,0,1.5,y)
    P('teras',-9.2,y,-.5,0); P('paket',-10.6,y,-.35); P('spawn',-11.2,y,-5.4,0)
    objs=[m.build()]
    objs+=[door('door_mandi',-15.0,z1+.05,.95,2.12,y),door('door_kamar',-12.5,z1+.05,1.0,2.17,y),door('door_dapur',-8.05,z1+.05,1.0,2.17,y)]
    # furnitur upgrade
    for l in(1,2,3):
        q=M(f'kasur{l}'); bed(q,-12.2,-6.75,[1.0,1.2,1.4][l-1],2.0,0,l,y); objs.append(q.build())
    COL.pop();COL.pop()
    for l,(w,mt) in enumerate(((1.0,'kayu_muda'),(1.5,'kayu')),1):
        q=M(f'lemari{l}'); wardrobe(q,-9.9,-7.6,w,2.0,0,y,mt); objs.append(q.build()); objs+=wardrobe_doors(f'lemari{l}_pintu',-9.9,-7.6,w,2,0,y,mt)
    COL.pop()
    objs+=fan('kipas',-10.6,y,-7.3,.4)
    q=M('kulkas'); fridge(q,-5.45,-6.5,-pi/2,y); objs.append(q.build()); COL.pop()
    q=M('tv'); tv(q,-10.1,-1.85,pi,y); objs.append(q.build()); COL.pop()
    q=M('perabot'); q.box(-12.92,y+1.2,-2.9,-12.7,y+1.23,-2.0,'kayu',.006); [q.box(-12.9,y+1.23,-2.8+i*.07,-12.74,y+1.23+random.Random(i).uniform(.16,.24),-2.75+i*.07,['kain_merah','kain_biru','kain_hijau','kain_krem'][i%4],.004) for i in range(8)]; pot(q,-12.65,-2.15,.8,y); q.box(-10.9,y+.016,-4.4,-10.2,y+.3,-3.8,'kain_biru',.12); objs.append(q.build())
    bake_ao(objs,'kontrakan',2048); export('kontrakan',objs); save_data('kontrakan')

def arch_wall(m,z,x0,x1,H,t,arches,mats,y0=0,spring=.62,trim='genteng_hijau_polos'):
    """dinding dengan lengkung runcing. arches:[(cx,halfw,top)]"""
    c=x0
    def bx(a,b_,u,v,col=True): m.box(a,u,z-t/2,b_,v,z+t/2,mats[0],col=col,mats={'S':mats[1]})
    for cx,w,top in arches:
        bx(c,cx-w,y0,H); sp=y0+(top-y0)*spring; N=9
        pts=[(-w,sp)]+[(-w*math.cos(a)**1.0*(1),sp+(top-sp)*math.sin(a)**.82) for a in [pi/2*i/N for i in range(1,N)]]+[(0,top)]
        pts=pts+[(-x,yy) for x,yy in reversed(pts[:-1])]
        for i in range(len(pts)-1):
            a,b_=pts[i],pts[i+1]; X0,X1=cx+a[0],cx+b_[0]
            for zz,s,mt in((z+t/2,1,mats[1]),(z-t/2,-1,mats[0])):
                q=[(X0,a[1],zz),(X1,b_[1],zz),(X1,H,zz),(X0,H,zz)]
                if s<0:q.reverse()
                m.face(q,[(p[0],p[1]) for p in q],mt)
            q=[(X0,a[1],z-t/2),(X1,b_[1],z-t/2),(X1,b_[1],z+t/2),(X0,a[1],z+t/2)]; m.face(q,[(p[0],p[2]) for p in q],mats[1])
        m.tube([(cx-w,y0,z+t/2)]+[(cx+a,b_,z+t/2) for a,b_ in pts]+[(cx+w,y0,z+t/2)],.05,trim,6)
        c=cx+w
    bx(c,x1,y0,H)
def masjid():
    m=M('masjid'); y=.36; W='plester_putih'; x0,x1,z0,z1=7,18,-21,-12
    plinth(m,6.4,-21.3,18.6,-8.8,y,'beton','marmer'); m.box(6.2,-.05,-8.8,18.8,.24,-8.4,'beton',.01,mats={'T':'marmer'}); m.box(6,-.05,-8.4,19,.12,-8.0,'beton',.01,mats={'T':'marmer'}); F(6.2,-8.8,18.8,-8.4,.24); F(6,-8.4,19,-8,.12)
    m.box(x0+.1,y-.02,z0+.1,x1-.1,y+.008,z1-.1,'marmer',skip='BNSEW')
    # karpet: 1 petak sajadah = .7 x 1.25
    R=6; 
    for r in range(R):
        zz=-19.7+r*1.25; q=[(8,y+.014,zz+1.23),(17.0,y+.014,zz+1.23),(17.0,y+.014,zz),(8,y+.014,zz)]; m.face(q,[(0,0),(6.4,0),(6.4,1),(0,1)],'karpet')
    H=4.2; m.push((0,y,0))
    wall(m,'x',z0,x0,x1,H,.25,(W,W),[(9.2,10.2,1.1,2.9),(14.8,15.8,1.1,2.9),(11.6,13.4,0,3.0)])
    for x,s in((x0,(W,W)),(x1,(W,W))): wall(m,'z',x,z0,z1,H,.25,s,[(-19.8,-18.6,.9,2.9),(-17.4,-16.2,.9,2.9),(-15,-13.8,.9,2.9)])
    arch_wall(m,z1,x0,x1,H,.25,[(9,.75,2.9),(12.5,1.1,3.2),(16,.75,2.9)],(W,W))
    for a,c in((9.2,10.2),(14.8,15.8)): window(m,'x',z0,a,c,1.1,2.9,.3,'kayu_hijau')
    for x in(x0,x1):
        for a,c in((-19.8,-18.6),(-17.4,-16.2),(-15,-13.8)): window(m,'z',x,a,c,.9,2.9,.32,'kayu_hijau')
    # mihrab
    m.box(11.4,0,-22.0,13.6,3.4,-21.9,W); m.box(11.4,0,-22,11.6,3.4,-20.9,W); m.box(13.4,0,-22,13.6,3.4,-20.9,W); m.box(11.4,3.3,-22.0,13.6,3.45,-20.9,W); arch_wall(m,-20.86,11.3,13.7,3.4,.12,[(12.5,.9,3.0)],(W,'marmer_hijau'),trim='kuningan'); F(11.4,-22,13.6,-21,y); m.collide(11.4,-22,13.6,-21.9,0,3)
    q=[(11.6,0,-21.89),(13.4,0,-21.89),(13.4,3.3,-21.89),(11.6,3.3,-21.89)]; m.face(q,[(p[0],p[1]) for p in q],'marmer_hijau'); m.sign(11.75,2.05,-21.88,13.25,2.65,'sign_kaligrafi')
    # mimbar
    m.box(14.2,0,-20.8,15.2,.5,-19.9,'kayu',.02,True); m.box(14.3,.5,-20.75,14.38,2.3,-20.67,'kayu');m.box(15.02,.5,-20.75,15.1,2.3,-20.67,'kayu'); m.box(14.25,.5,-20.05,15.15,1.45,-19.95,'kayu',.02); m.box(14.35,.6,-19.95,15.05,1.35,-19.93,'kayu_gelap',.01); m.box(14.2,2.3,-20.85,15.2,2.42,-20,'kayu',.02)
    # rak mukena & quran
    m.box(7.15,0,-20.7,7.5,1.5,-19.95,'kayu',.01,True); [m.box(7.5,.2+.42*j,-20.65+i*.09,7.53,.42+.42*j,-20.6+i*.09,['kain_hijau','kain_merah','kain_biru'][(i+j)%3]) for i in range(7) for j in range(3)]
    for x in(9.6,15.4):
        for z in(-18.4,-14.6): m.box(x-.16,0,z-.16,x+.16,H,z+.16,W,.03,True); m.box(x-.2,0,z-.2,x+.2,.5,z+.2,'marmer_hijau',.02); m.box(x-.22,H-.3,z-.22,x+.22,H,z+.22,'kuningan',.03)
    m.box(x0,H,z0,x1,H+.06,-8.9,'plafon'); m.pop()
    lamp(m,12.5,4.5,-16.5,.6); m.torus_at(12.5,3.72,-16.5,.7,.03,'kuningan'); [m.ball(12.5+math.cos(a)*.7,3.78,-16.5+math.sin(a)*.7,.06,'lampu',8,6) for a in [i*pi/4 for i in range(8)]]; [m.tube([(12.5+math.cos(a)*.7,3.72,-16.5+math.sin(a)*.7),(12.5,4.4,-16.5)],.01,'kuningan',4) for a in [i*pi/2 for i in range(4)]]; P('lampu_masjid',12.5,3.5,-16.5)
    # serambi: arkade depan & samping
    m.push((0,y,0)); arch_wall(m,-9.1,6.7,18.3,3.5,.28,[(8,.85,2.7),(10.2,.85,2.7),(12.5,1.1,3.0),(14.8,.85,2.7),(17,.85,2.7)],(W,W))
    for x in(6.84,18.16):
        m.box(x-.14,0,-9.2,x+.14,3.5,-8.96,W); m.box(x-.14,2.6,-12,x+.14,3.5,-9,W); m.box(x-.14,0,-12.1,x+.14,3.5,-11.7,W,col=True); m.box(x-.05,.55,-11.7,x+.05,.65,-9.2,'kayu_hijau',col=False); [m.box(x-.02,0,-11.6+i*.2,x+.02,.6,-11.57+i*.2,'kayu_hijau') for i in range(12)]; m.collide(x-.1,-12,x+.1,-9,0,1)
    m.pop()
    m.box(6.5,3.86,-12.2,18.5,4.0,-8.7,'genteng_hijau_polos',.02)
    # papan nama
    m.box(10.5,4.42,-8.26,14.5,5.36,-8.14,'kayu_hijau',.04); m.sign(10.6,4.49,-8.135,14.4,5.29,'sign_masjid'); [m.box(x-.05,4.1,-8.5,x+.05,4.6,-8.2,'kayu_hijau') for x in(11,14)]
    # atap tajug bertingkat (hijau) + mustaka
    m.push((12.5,0,-14.9)); hip(m,-7,7,-7.1,6.6,4.35,7.0,'genteng_hijau',top=.0,trim='plester_putih')
    m.box(-2.6,5.4,-2.85,2.6,7.4,2.35,W); [m.box(-2.2+i*.95,6.55,2.35,-1.6+i*.95,7.2,2.38,'kaca_hijau') for i in range(5)]
    m.push((0,0,-.25)); hip(m,-3.5,3.5,-3.5,3.5,7.35,9.9,'genteng_hijau',top=0,trim='plester_putih')
    m.push((0,9.85,0)); m.lathe([(.5,0),(.42,.14),(.3,.18),(.5,.42),(.55,.72),(.42,1.05),(.16,1.32),(.05,1.45),(.09,1.55),(.05,1.65),(.02,1.95),(0,2.0)],'emas',22); m.push((0,2.2,0)); m.tube([(math.cos(a)*.2,math.sin(a)*.2,0) for a in [-pi*1.32+i*pi*1.64/14 for i in range(15)]],[.008+.03*math.sin(pi*i/14) for i in range(15)],'emas',6); m.pop();m.pop();m.pop();m.pop()
    # speaker
    m.push((17.4,4.6,-9),(-.2,.5,0)); m.lathe([(.03,0),(.05,.2),(.2,.42),(.21,.42)],'putih',14); m.pop()
    pot(m,7,-8.2,1.2,0.12); pot(m,18,-8.2,1.2,.12)
    # wudhu
    m.box(19.6,-.05,-16.3,23,.1,-10.6,'beton',.01,mats={'T':'tegel'}); F(19.6,-16.3,23,-10.6,.1)
    m.box(22.4,0,-16,22.7,2.1,-11,W,.01,True); q=[(22.39,.1,-11.0),(22.39,.1,-16),(22.39,1.5,-16),(22.39,1.5,-11)]; m.face(q,[(p[2],p[1]) for p in q],'keramik_biru'); m.box(21.95,.1,-16,22.4,.22,-11,'beton',.01); m.box(22.02,.215,-15.95,22.36,.225,-11.05,'keramik_biru',skip='BNSEW')
    for i in range(5): faucet(m,22.39,1.0,-15.5+i*1.0,-pi/2); m.box(21.2,.1,-15.7+i,21.5,.42,-15.3+i,'keramik',.02)
    for z in(-16,-11): m.box(19.8,0,z-.06,19.92,2.7,z+.06,'kayu_hijau',.01,True)
    m.push((0,0,0)); q=[(19.3,2.6,-10.6),(22.95,3.1,-10.6),(22.95,3.1,-16.4),(19.3,2.6,-16.4)]; m.face(q,[(p[2],p[0]) for p in q],'genteng_hijau'); q=[(p[0],p[1]-.07,p[2]) for p in reversed(q)]; m.face(q,[(p[2],p[0]) for p in q],'plafon'); m.box(19.25,2.48,-16.4,19.33,2.62,-10.6,'kayu_hijau'); m.pop(); m.box(22.4,2.1,-16.1,22.6,3.05,-15.9,'kayu_hijau');m.box(22.4,2.1,-11.1,22.6,3.05,-10.9,'kayu_hijau')
    m.box(19.95,2.0,-10.98,21.4,2.4,-10.92,'kayu_hijau',.01); m.sign(20,2.03,-10.915,21.35,2.37,'sign_wudhu')
    for i in range(5): P(f'wudhu{i}',21.72,.1,-15.5+i,pi/2)
    P('masjid_pintu',12.5,y,-10.4,pi); P('imam',12.5,y,-20.6,pi)
    for r in range(3):
        for c in range(6): P(f'saf{r}_{c}',9.86+c*1.055+.0,y,-19.05+r*1.25+.35,pi)
    P('kotak_amal',10.6,y,-12.5,pi); m.box(10.45,y,-12.75,10.85,y+.9,-12.42,'kayu',.02,True); m.box(10.55,y+.9,-12.6,10.75,y+.905,-12.57,'hitam'); m.sign(10.48,y+.45,-12.415,10.82,y+.65,'sign_amal')
    o=[m.build()]; bake_ao(o,'masjid',2048,2.2,32); export('masjid',o); save_data('masjid')

def product_rack(m,x,z,ry,w,h,seed,y=0):
    r=random.Random(seed)
    with m.push((x,y,z),(0,ry,0)):
        for u in(-w/2,w/2-.04): m.box(u,0,-.2,u+.04,h,.2,'baja_gelap')
        m.box(-w/2,0,-.2,w/2,h,-.18,'plester_krem'); n=int(h/.42)
        for i in range(n):
            hh=.12+i*(h-.1)/n; m.box(-w/2,hh-.03,-.2,w/2,hh,.22,'papan',.004); u=-w/2+.08
            while u<w/2-.1:
                k=r.choice('bbkkcj'); 
                if k=='b': c=r.choice(['plastik_merah','plastik_biru','plastik_kuning','plastik_hijau','plastik_putih']); [bottle(m,u+.03,hh,dz,c,r.uniform(.9,1.05)) for dz in(.02,.12)]; u+=.085
                elif k=='k': c=r.choice(['kain_merah','plastik_kuning','kain_biru','kain_hijau','plastik_putih','kardus']); ww=r.uniform(.09,.17); hhh=r.uniform(.13,.24); m.box(u,hh,-.02,u+ww,hh+hhh,.16,c,.004); m.box(u+.015,hh+hhh*.45,.16,u+ww-.015,hh+hhh*.75,.162,'plastik_putih'); u+=ww+.015
                elif k=='c': m.cyl(u+.045,hh,.08,.04,.11,'krom',10); m.cyl(u+.045,hh+.015,.08,.0415,.08,r.choice(['plastik_merah','plastik_kuning','plastik_biru']),10); u+=.095
                else: jar(m,u+.06,hh,.06,r.choice(['biji','gula','teh','cabai'])); u+=.14
        m.collide(-w/2,-.2,w/2,.22,0,h)
def toko():
    m=M('toko'); y=.14; x0,x1,z0,z1=-17,-7,11,19; H=3.4; C='plester_kuning'; W='plester_putih'
    plinth(m,x0-.1,z0-1.6,x1+.1,z1+.1,y); m.box(x0+.1,y-.02,z0,x1-.1,y+.006,z1-.1,'keramik',skip='BNSEW')
    m.push((0,y,0)); wall(m,'x',z0,x0,x1,H,.18,(C,W),[(-14.6,-9.4,0,2.75)]); wall(m,'x',z1,x0,x1,H,.18,(W,C)); wall(m,'z',x0,z0,z1,H,.18,(C,W),[(14,15.4,1.4,2.3)]); wall(m,'z',x1,z0,z1,H,.18,(W,C),[(14,15.4,1.4,2.3)]); window(m,'z',x0,14,15.4,1.4,2.3); window(m,'z',x1,14,15.4,1.4,2.3); m.box(x0,H,z0,x1,H+.06,z1,'plafon')
    m.box(-14.75,0,z0-.12,-14.6,2.75,z0+.12,'biru_tua'); m.box(-9.4,0,z0-.12,-9.25,2.75,z0+.12,'biru_tua'); m.box(-14.75,2.75,z0-.2,-9.25,3.05,z0+.12,'logam_biru',.03)
    for i in range(5): m.box(-14.6,2.72-.06*i,z0-.03,-9.4,2.75-.06*i,z0+.03,'logam_biru')
    m.pop()
    m.box(-16.8,3.4,z0-.88,-7.2,4.38,z0-.7,'biru_tua',.03); q=[(-7.3,3.48,z0-.885),(-16.7,3.48,z0-.885),(-16.7,4.31,z0-.885),(-7.3,4.31,z0-.885)]; [m.box(x-.04,3.4,z0-.75,x+.04,3.5,z0,'baja_gelap') for x in(-16,-12,-8)]; m.quad(*q,'sign_toko')
    hip(m,x0-.6,x1+.6,z0-.6,z1+.6,3.62,5.5,top=None)
    # awning
    N=14
    for i in range(N):
        a=-16.6+i*9.2/N;c=a+9.2/N; mt='kanopi_biru' if i%2 else 'kanopi_putih'
        for fl in(0,1):
            q=[(c,3.2-.01*fl,z0-.1),(a,3.2-.01*fl,z0-.1),(a,2.6-.01*fl,z0-1.9),(c,2.6-.01*fl,z0-1.9)]; q=q[::-1] if fl==0 else q; m.face(q,[(p[0],p[2]) for p in q],mt)
        q=[(c,2.6,z0-1.9),(a,2.6,z0-1.9),(a,2.4,z0-1.92),((a+c)/2,2.34,z0-1.92),(c,2.4,z0-1.92)]; m.face(q,[(p[0],p[1]) for p in q],mt)
    for x in(-16.4,-7.6): m.box(x-.04,0,z0-1.6,x+.04,2.68,z0-1.52,'baja_gelap',col=True)
    product_rack(m,-15.5,18.6,pi,2.4,2.3,1,y); product_rack(m,-12.9,18.6,pi,2.4,2.3,2,y); product_rack(m,-10.3,18.6,pi,2.4,2.3,3,y); product_rack(m,-16.65,15.9,pi/2,2.6,2.3,4,y); product_rack(m,-16.65,13.0,pi/2,2.0,2.1,5,y); product_rack(m,-13.6,15.0,-pi/2,2.2,1.5,6,y); product_rack(m,-13.15,15.0,pi/2,2.2,1.5,7,y)
    m.push((0,y,0)); m.box(-9.9,0,14.0,-9.3,1.0,17.2,'papan',.015,True); m.box(-10.0,1.0,13.9,-9.2,1.06,17.3,'granit',.01); m.box(-9.75,1.06,14.3,-9.45,1.2,14.65,'plastik_putih',.02); m.box(-9.78,1.2,14.42,-9.7,1.36,14.62,'hitam'); jar(m,-9.6,1.06,15.4,'permen'); jar(m,-9.6,1.06,15.6,'cabai'); jar(m,-9.6,1.06,15.8,'gula'); m.box(-9.7,1.06,16.4,-9.4,1.1,16.8,'baja',.01); m.box(-9.68,1.1,16.42,-9.42,1.16,16.78,'baja',.01); m.pop()
    for i in range(4): sack(m,-11.3+.55*(i%2),y+(0 if i<2 else .5),18.0-.0,0,k=.8)
    [carton(m,-8.0,y+.4*j,12.2+.55*i,.5,.4,.5) for i in range(3) for j in range(3-i)]; m.collide(-8.3,11.9,-7.7,13.6,0,1.2); m.collide(-11.6,17.7,-10.4,18.4,0,1)
    for i in range(3): gas(m,-15.9+i*.4,z0-.45,y); [m.push((-8.6+.38*i,y,z0-.5)) and (m.lathe([(0,0),(.13,0),(.14,.3),(.05,.38),(.045,.45),(0,.45)],'galon',14),m.pop()) for i in range(3)]
    m.collide(-16.1,10.3,-14.9,10.8,0,.6); m.collide(-8.8,10.3,-7.6,10.8,0,.6)
    P('toko_kasir',-8.6,y,15.6,-pi/2); P('toko_beli',-10.4,y,15.6,pi/2); P('toko_pintu',-12,y,10.2); lamp(m,-12,H+y,15,.3); P('lampu_toko',-12,3,15)
    o=[m.build()]; bake_ao(o,'toko',1024); export('toko',o); save_data('toko')

def bengkel():
    m=M('bengkel'); y=.08; x0,x1,z0,z1=13,22,11.5,18; H=3.3
    plinth(m,x0,z0-1.5,x1,z1,y,'beton','beton'); m.push((0,y,0)); wall(m,'x',z1,x0,x1,H,.18,('plester_putih','bata')); wall(m,'z',x0,z0,z1,H,.18,('bata','plester_putih')); wall(m,'z',x1,z0,z1,H,.18,('plester_putih','bata')); m.box(x0,0,z0-.1,x0+.35,H,z0+.2,'bata',col=True); m.box(x1-.35,0,z0-.1,x1,H,z0+.2,'bata',col=True); m.box(x0,H-.45,z0-.1,x1,H,z0+.1,'plester_putih'); m.pop()
    for a in range(28):
        X=x0-.5+a*10/28; w=10/28
        for k in range(2):
            xa,xb=X+k*w/2,X+(k+1)*w/2; ya,yb=(0,.05) if k==0 else (.05,0)
            q=[(xa,3.25+ya,z0-1.7),(xb,3.25+yb,z0-1.7),(xb,4.3+yb,z1+.4),(xa,4.3+ya,z1+.4)]; m.face(q[::-1],[(p[0],p[2]) for p in q[::-1]],'seng'); m.face([(p[0],p[1]-.01,p[2]) for p in q],[(p[0],p[2]) for p in q],'seng')
    m.box(x0,3.2,z0-1.6,x0+.08,3.3,z0,'baja_gelap');m.box(x1-.08,3.2,z0-1.6,x1,3.3,z0,'baja_gelap')
    m.push((0,0,0)); q=[(x1,H+y,z0),(x0,H+y,z0)]; m.box(x0+.6,2.72,z0-.18,x1-.6,3.32,z0-.12,'kayu_gelap',.02); m.quad((x1-.7,2.76,z0-.185),(x0+.7,2.76,z0-.185),(x0+.7,3.28,z0-.185),(x1-.7,3.28,z0-.185),'sign_bengkel'); m.pop()
    [m.face([(x,H+y,z0),(x,H+y,z1),(x,4.2,z1)][::s],[(0,0),(6,0),(6,1)],'bata') for x in(x0+.05,x1-.05) for s in(1,-1)]
    m.box(x0,H+y,z1-.09,x1,4.2,z1+.09,'bata')
    m.push((0,y,0)); m.box(14,.8,17.2,19,.88,17.85,'papan',.01,True); [m.box(u,0,17.25,u+.08,.8,17.8,'baja_gelap') for u in(14.1,16.4,18.8)]; m.box(14,.25,17.25,19,.28,17.8,'papan'); m.box(14.2,1.15,17.88,18.8,2.3,17.9,'papan')
    r=random.Random(3)
    for i in range(18):
        u=14.4+i*.24; h=r.uniform(.18,.4); m.box(u-.012,2.15-h,17.85,u+.012,2.15,17.87,'krom',.003); m.box(u-.03,2.15-h-.05,17.84,u+.03,2.15-h+.03,17.875,r.choice(['krom','plastik_merah','hitam','plastik_biru']),.006)
    m.box(14.4,.88,17.4,14.95,1.1,17.7,'plastik_merah',.02); m.box(17.8,.88,17.4,18.2,1.08,17.7,'baja_gelap',.02); m.cyl(16.6,.88,17.5,.05,.18,'plastik_kuning')
    for i in range(4):
        with m.push((20.6,.1+.13*i,17.2)): m.torus(.27,.06,'karet',22,8,'y')
    m.collide(20.2,16.8,21,17.6,0,.6)
    for i in range(3):
        with m.push((21.8,1.7,13+i*.9)): m.torus(.3,.035,'karet',24,6,'x')
    with m.push((13.7,.35,16.4),(pi/2,0,0)): m.lathe([(0,-.45),(.16,-.42),(.2,-.35),(.2,.35),(.16,.42),(0,.45)],'plastik_merah',16)
    m.box(13.5,.55,16.2,13.9,.8,16.6,'hitam',.02); m.collide(13.4,15.9,14,16.9,0,.8); stool(m,17.4,14.2,'plastik_biru'); m.pop()
    P('bengkel_orang',16.2,y,14.3,pi); P('bengkel_sepeda',18.6,y,14.2,pi); P('bengkel_pintu',17.5,0,9.6); lamp(m,17.5,3.6,14.5,.3); P('lampu_bengkel',17.5,3.1,14.5)
    pot(m,12.9,9.8,1,0)
    o=[m.build()]; bake_ao(o,'bengkel',1024); export('bengkel',o); save_data('bengkel')

def house(m,cx,cz,w,d,ry,wallm,roof,rm='genteng',seed=1,interior=False):
    """rumah warga, muka ke +z lokal"""
    rot=lambda f:f
    m.push((cx,0,cz),(0,ry,0)); y=.2; H=3.0; x0,x1,z0,z1=-w/2,w/2,-d/2,d/2-1.6; W='plester_putih'
    m.box(x0-.15,-.05,z0-.15,x1+.15,y,d/2,'beton',.012,mats={'T':'tegel'}); q=m.T[-1]; A=q@Vector((x0-.15,0,z0-.15)); B=q@Vector((x1+.15,0,d/2)); F(min(A.x,B.x),min(A.z,B.z),max(A.x,B.x),max(A.z,B.z),y)
    m.box(-1.2,-.05,d/2,1.2,.1,d/2+.32,'beton',.01); A=q@Vector((-1.2,0,d/2)); B=q@Vector((1.2,0,d/2+.32)); F(min(A.x,B.x),min(A.z,B.z),max(A.x,B.x),max(A.z,B.z),.1)
    dx=-.5; wl=[(x0+.7,x0+2.2),(x1-2.4,x1-.8)] 
    m.push((0,y,0)); ops=[(dx,dx+1,0,2.15)]+[(a,c,.9,2.1) for a,c in wl]; wall(m,'x',z1,x0,x1,H,.16,(W,wallm),ops); wall(m,'x',z0,x0,x1,H,.16,(wallm,W),[(x0+1,x0+2,1.2,2.1)]); wall(m,'z',x0,z0,z1,H,.16,(wallm,W),[(z0+1.4,z0+2.6,1,2.1)]); wall(m,'z',x1,z0,z1,H,.16,(W,wallm),[(z0+1.4,z0+2.6,1,2.1)])
    for a,c in wl: window(m,'x',z1,a,c,.9,2.1,.24)
    window(m,'x',z0,x0+1,x0+2,1.2,2.1,.24); window(m,'z',x0,z0+1.4,z0+2.6,1,2.1,.24); window(m,'z',x1,z0+1.4,z0+2.6,1,2.1,.24); frame(m,'x',z1,dx-.02,dx+1.02,0,2.17,.24,'kayu',.07,True)
    for a,c in((x0,dx-.05),(dx+1.05,x1)): m.box(a,0,z1+.08,c,.55,z1+.1,'batu_alam')
    if not interior:
        m.box(dx,0,z1-.03,dx+1,2.15,z1+.03,'kayu',col=True); [m.box(dx+.14,.2+.98*i,z1+.03,dx+.86,1.02+.98*i,z1+.045,'kayu_gelap',.01) for i in range(2)]; m.ball(dx+.9,1.02,z1+.06,.03,'kuningan',8,6)
        for a,c in wl: m.quad((a,.9,z1-.12),(c,.9,z1-.12),(c,2.1,z1-.12),(a,2.1,z1-.12),'kain_krem')
        for xx,s in((x0+.12,1),(x1-.12,-1)):
            q=[(xx,1,z0+2.6),(xx,1,z0+1.4),(xx,2.1,z0+1.4),(xx,2.1,z0+2.6)]; m.face(q if s<0 else q[::-1],[(0,0),(1,0),(1,1),(0,1)],'kain_krem')
        m.quad((x0+2,1.2,z0+.12),(x0+1,1.2,z0+.12),(x0+1,2.1,z0+.12),(x0+2,2.1,z0+.12),'kain_krem')
    m.box(x0,H,z0,x1,H+.05,d/2-.05,'plafon')
    for x in(x0+.1,-1.4,1.4,x1-.1): m.box(x-.09,0,d/2-.25,x+.09,H-.02,d/2-.07,'plester_putih',.02,True); m.box(x-.14,0,d/2-.3,x+.14,.35,d/2-.02,'batu_alam',.015)
    for a,c in((x0+.1,-1.4),(1.4,x1-.1)):
        m.box(a,.62,d/2-.2,c,.68,d/2-.12,'kayu',.01); n=int((c-a)/.18); [m.box(a+i*(c-a)/n-.02,.1,d/2-.18,a+i*(c-a)/n+.02,.62,d/2-.14,'kayu') for i in range(1,n)]; m.collide(a,d/2-.22,c,d/2-.1,0,1)
    m.pop(); 
    if roof=='gable': gable(m,x0-.6,x1+.6,d/2+.6,z0-.7,3.15,5.4,rm,gablemat=wallm,wz=(z0,z1))
    else: hip(m,x0-.6,x1+.6,z0-.7,d/2+.6,3.2,5.6,rm,top=None)
    lamp(m,1.9,3.18,d/2-.8,.15)
    if not interior: chair(m,x1-1.1,z1+.5,0,y=y); chair(m,x1-2.0,z1+.5,0,y=y); table(m,x1-1.55,z1+.45,.35,.35,.5,y=y)
    m.pop()
def warga():
    m=M('warga')
    house(m,-26,-5.5,8.4,7.4,0,'plester_hijau','gable',seed=1); house(m,-26.2,15,8.4,7.6,pi,'plester_biru','hip',seed=2); house(m,29,15,8.4,7.6,pi,'plester_oranye','gable',seed=3); house(m,-26.5,-18.4,8,6.4,pi/2*0,'plester_krem','hip',seed=4)
    # pagar & pernak-pernik halaman
    for x0,x1,z in((-30.6,-27.5,1.6),(-24.5,-21.6,1.6)):
        m.box(x0,0,z-.08,x1,.55,z+.08,'plester_putih',.015,True); [m.box(x0+.1+i*.16,.55,z-.02,x0+.15+i*.16,1.05,z+.02,'kayu_hijau') for i in range(int((x1-x0-.1)/.16))]; m.box(x0,.95,z-.03,x1,1.0,z+.03,'kayu_hijau')
    for x0,x1,z in((-30.6,-27.7,10.4),(-24.7,-21.9,10.4),(24.6,27.5,10.4),(30.5,33.4,10.4)):
        m.box(x0,0,z-.08,x1,.7,z+.08,'bata',.01,True); m.box(x0-.03,.7,z-.12,x1+.03,.77,z+.12,'beton',.01)
    for x,z in((-29.8,-1.1),(-22.2,-1.1),(-29.7,10.9),(-22.6,10.9),(25.2,10.9),(32.8,10.9),(-29.4,.9),(-25,.8)): pot(m,x,z,1.1,.2 if z in(-1.1,) else 0)
    # jemuran
    for x in(-33.4,-30.9): m.tube([(x,0,-14),(x,1.7,-14)],.025,'baja'); 
    m.tube([(-33.4,1.65,-14),(-30.9,1.65,-14)],.006,'hitam',4); [m.box(-33.2+i*.45,1.0+.12*(i%2),-14.01,-32.85+i*.45,1.66,-13.99,['kain_putih','kain_biru','kain_marun','kain_krem','kain_hijau'][i],.006) for i in range(5)]
    P('rumah_a',-26,.2,-2.2); P('rumah_b',-26.2,.2,11.6,pi); P('rumah_c',29,.2,11.6,pi); P('rumah_d',-26.5,.2,-15.6)
    o=[m.build()]; bake_ao(o,'warga',2048,1.6,24); export('warga',o); save_data('warga')

def rumahku():
    m=M('rumahku'); y=.2; cx,cz=29.4,-5; house(m,cx,cz,10,9,0,'plester_putih','hip','genteng',5,True)
    x0,x1,z0,z1=cx-5,cx+5,cz-4.5,cz+2.9; H=3
    m.box(x0+.09,y-.01,z0+.09,x1-.09,y+.006,z1-.09,'keramik',skip='BNSEW')
    m.push((0,y,0))
    # kamar tidur kiri-belakang, kamar mandi kanan-belakang, ruang tamu depan, dapur kanan
    wall(m,'x',cz-.6,x0,cx-.6,H,.12,('plester_krem','plester_putih'),[(x0+2.6,x0+3.6,0,2.15)]); wall(m,'z',cx-.6,z0,cz-.6,H,.12,('plester_krem','plester_putih')); wall(m,'z',cx+2.2,z0,cz-1.6,H,.12,('plester_putih','keramik_biru')); wall(m,'x',cz-1.6,cx+2.2,x1,H,.12,('keramik_biru','plester_putih'),[(cx+2.9,cx+3.8,0,2.15)])
    m.box(cx+2.26,.0,z0+.08,x1-.08,.012,cz-1.66,'keramik_biru',skip='BNSEW'); frame(m,'x',cz-.6,x0+2.58,x0+3.62,0,2.17,.2,'kayu',.06,True); frame(m,'x',cz-1.6,cx+2.88,cx+3.82,0,2.17,.2,'kayu',.06,True)
    m.pop()
    bed(m,x0+1.2,z0+1.2,1.7,2.05,0,3,y); wardrobe(m,cx-1.5,z0+.42,1.5,2.05,0,y); 
    toilet(m,x1-.6,cz-3.6,y,-pi/2); m.push((0,y,0)); m.tube([(cx+2.28,1.1,z0+.8),(cx+2.34,1.1,z0+.8),(cx+2.34,2.1,z0+.8),(cx+2.55,2.2,z0+.8)],.014,'krom'); m.push((cx+2.6,2.12,z0+.8)); m.lathe([(0,0),(.1,0),(.1,.02),(.03,.06),(.015,.09)],'krom',18); m.pop(); m.box(x1-.6,.8,cz-2.4,x1-.1,.88,cz-1.85,'keramik_kloset',.02,True); faucet(m,x1-.1,1.05,cz-2.1,-pi/2)
    m.box(cx-.5,.06,z0+.1,cx+2.1,.8,z0+.7,'papan',.01,True); m.box(cx-.54,.8,z0+.08,cx+2.14,.86,z0+.75,'granit',.01); m.pop(); stove(m,cx+.6,y+.86,z0+.4); sink(m,cx+1.6,y+.86,z0+.42)
    m.push((0,y,0)); m.box(cx-.5,1.6,z0+.09,cx+2.1,2.2,z0+.42,'kayu',.01); [m.box(cx-.46+i*.65,1.63,z0+.42,cx+.15+i*.65,2.17,z0+.44,'kayu_muda',.008) for i in range(4)]; m.pop()
    fridge(m,cx+1.75,z0+1.4,-pi/2,y); table(m,cx+.6,cz-1.9,1.3,.8,.74,y=y); chair(m,cx+.3,cz-1.3,pi,y=y); chair(m,cx+.95,cz-2.5,0,y=y)
    tv(m,x0+2.0,cz-.25,0,y)
    m.push((x0+2.0,y,z1-.65),(0,pi,0)); m.box(-1,.1,-.4,1,.42,.4,'kain_hijau',.06); m.box(-1,.4,-.42,1,.85,-.2,'kain_hijau',.07); m.box(-1.15,.1,-.42,-.95,.62,.4,'kain_hijau',.06); m.box(.95,.1,-.42,1.15,.62,.4,'kain_hijau',.06); m.box(-.7,.42,-.2,-.3,.75,-.08,'kain_krem',.05); m.box(.3,.42,-.2,.7,.75,-.08,'kain_krem',.05); m.collide(-1.15,-.42,1.15,.4,0,.8); m.pop()
    m.box(x0+.9,y+.006,cz+.2,x0+3.1,y+.018,cz+1.9,'kain_marun',.004); table(m,x0+2,cz+1.0,.9,.5,.4,y=y); pot(m,x1-.5,z1-.5,1.2,y); pot(m,x0+.5,z1-.4,1.1,y); pot(m,cx+3,cz+4.0,1.2,y); pot(m,cx-3,cz+4.0,1.2,y); 
    P('r_kasur',x0+1.2,y,z0+1.45,0); P('r_kasur_sisi',x0+2.5,y,z0+1.7,-pi/2); P('r_lemari',cx-1.5,y,z0+1.45,pi); P('r_shower',cx+2.9,y,z0+.85,-pi/2); P('r_wudhu',x1-.85,y,cz-2.1,pi/2); P('r_kompor',cx+.6,y,z0+1.2,pi); P('r_makan',cx+.3,y,cz-1.3,pi); P('r_sajadah',cx-3.6+1.6,y,cz-1.5,pi); P('r_pintu',cx,y,cz+4.0,0); P('r_duduk',x0+2,y,z1-.72,pi); P('r_stok',x1-.9,y,cz-.6,pi/2)
    m.push((x1-.32,y,cz-.4),(0,-pi/2,0)); [m.box(u,0,-.2,u+.04,1.7,.2,'baja_gelap') for u in(-.9,.86)]; [m.box(-.9,h,-.2,.9,h+.03,.2,'papan') for h in(.2,.8,1.4)]; m.collide(-.9,-.2,.9,.2,0,1.7); m.pop(); [carton(m,x1-.32,y+h,cz-.9+.6*i,.34,.3,.42) for h in(.23,.83) for i in range(3)]
    for nm,x,z in(('ruang',x0+2.5,cz+1.2),('kamar',x0+2.3,cz-2.5),('dapur',cx+.8,cz-1.8),('mandi',cx+3.6,cz-3)): lamp(m,x,H+y,z,.15); P('lampu_r_'+nm,x,2.8,z)
    o=[m.build(),door('door_rumahku',cx-.5,z1+.05,1.0,2.12,y),door('door_r_kamar',x0+2.6,cz-.56,1.0,2.12,y),door('door_r_mandi',cx+2.9,cz-1.56,.9,2.12,y)]
    q=M('papan_dijual'); q.box(cx-3.2,0,cz+5.6,cx-3.12,1.6,cz+5.68,'kayu'); q.box(cx-1.98,0,cz+5.6,cx-1.9,1.6,cz+5.68,'kayu'); q.box(cx-3.3,.85,cz+5.68,cx-1.8,1.65,cz+5.72,'kayu_muda',.01); q.sign(cx-3.25,.88,cz+5.725,cx-1.85,1.62,'sign_dijual'); o.append(q.build()); P('papan_dijual',cx-2.55,0,cz+6.4,pi)
    bake_ao(o,'rumahku',2048,1.6,32); export('rumahku',o); save_data('rumahku')
def kios(m,cx,cz,w,d,ry,wallm,roof,sign,stock,seed):
    """kios terbuka: dinding tiga sisi, meja layan di muka (+z lokal), atap seng miring, papan nama"""
    r=random.Random(seed); m.push((cx,0,cz),(0,ry,0)); y=.12; H=2.75; x0,x1,z0,z1=-w/2,w/2,-d/2,d/2; W='plester_putih'
    m.box(x0-.08,-.05,z0-.08,x1+.08,y,z1+.06,'beton',.012,mats={'T':'tegel'}); q=m.T[-1]; A=q@Vector((x0,0,z0)); B=q@Vector((x1,0,z1)); F(min(A.x,B.x),min(A.z,B.z),max(A.x,B.x),max(A.z,B.z),y)
    m.push((0,y,0)); wall(m,'x',z0+.06,x0,x1,H,.12,(wallm,W)); wall(m,'z',x0+.06,z0+.12,z1-.5,H,.12,(wallm,W)); wall(m,'z',x1-.06,z0+.12,z1-.5,H,.12,(W,wallm))
    for x in(x0+.06,x1-.06): m.box(x-.06,0,z1-.12,x+.06,H-.1,z1,'kayu',.01)
    c0,c1=x0+.12,x1-.95; m.box(c0,0,z1-.52,c1,.86,z1-.1,'papan',.012,True); m.box(c0-.04,.86,z1-.58,c1+.06,.92,z1-.04,'kayu',.012)
    u=c0+.2
    while u<c1-.2:
        jar(m,u,.92,z1-.2,r.choice(stock),.065,.19); u+=.2
    m.pop(); product_rack(m,-.1,z0+.34,0,w-.5,1.9,seed,y)
    m.box(x0-.35,H+.02,z0-.3,x1+.35,H+.1,z1+.75,'kayu_gelap',.01); q=[(x0-.4,H+.32,z0-.35),(x0-.4,H+.12,z1+.95),(x1+.4,H+.12,z1+.95),(x1+.4,H+.32,z0-.35)]; m.face(q,[(0,0),(0,d+1.3),(w+.8,d+1.3),(w+.8,0)],'seng'); q2=[(a,b_-.05,c) for a,b_,c in reversed(q)]; m.face(q2,[(a,c) for a,b_,c in q2],'papan')
    for i in range(int((w+.8)/.3)): a=x0-.4+.3*i; k='kain_merah' if i%2 else 'kain_putih'; m.quad((a,H-.16,z1+.94),(a+.3,H-.16,z1+.94),(a+.3,H+.12,z1+.95),(a,H+.12,z1+.95),k)
    m.box(-w/2+.1,H+.2,z1+.6,w/2-.1,H+.78,z1+.66,'kayu',.012); m.quad((-w/2+.14,H+.23,z1+.665),(w/2-.14,H+.23,z1+.665),(w/2-.14,H+.75,z1+.665),(-w/2+.14,H+.75,z1+.665),sign); lamp(m,0,H+.02,.1,.2); m.pop(); return y
def tambahan():
    m=M('tambahan')
    # gudang Juragan Mas Adie (antara rumah Pak RT dan kontrakan), menghadap jalan
    kios(m,-19.2,-2.6,3.3,3.8,0,'plester_biru','seng','sign_adie',['biji','gula','teh'],31)
    for i,(x,z) in enumerate([(-20.5,-.25),(-20.5,-.25),(-17.95,-.2)]): sack(m,x+(i%2)*.04,.0+.22*(i==1),z,.2*i)
    for i in range(3): carton(m,-17.6,.12+.31*i,-3.1,.42,.3,.5)
    # warung Ibu Erna (sebelah barat rumah di timur)
    kios(m,22.05,-2.2,2.9,3.0,0,'plester_hijau','seng','sign_erna',['gula','teh','cabai'],47)
    bench(m,20.75,.25,pi/2,1.1); carton(m,23.15,.12,-1.5,.34,.26,.4)
    # rumah Pak Sriyanto: paling megah di kampung
    house(m,30.2,-17.6,9.6,7.6,0,'plester_krem','hip','genteng_tua',9); 
    for x,z in((27.2,-13.1),(33.4,-13.1)): pot(m,x,z,1.25,0)
    for x0,x1 in((25.3,28.6),(31.0,34.6)):
        m.box(x0,0,-12.25,x1,.6,-12.1,'plester_putih',.015,True); m.box(x0-.03,.6,-12.3,x1+.03,.68,-12.05,'batu_alam',.01); n=int((x1-x0)/.2); [m.box(x0+.06+i*.2,.68,-12.2,x0+.09+i*.2,1.2,-12.16,'baja_gelap') for i in range(n)]; m.box(x0,1.17,-12.2,x1,1.21,-12.16,'kuningan')
    for x in(28.7,30.9): m.box(x-.16,0,-12.34,x+.16,1.5,-12.02,'batu_alam',.02,True); m.ball(x,1.62,-12.18,.13,'kuningan',12,8)
    # kios bibit di ujung gang masjid, menghadap ke barat
    kios(m,3.3,-15.6,2.6,2.3,-pi/2,'plester_oranye','seng','sign_bibit',['teh','biji'],53)
    for i,z in enumerate((-17.4,-16.9,-14.3,-13.8)): pot(m,1.65,z,.62,0)
    # lapak pengepul buah: timbangan dan peti kayu
    m.push((-1.2,0,-20.6)); m.box(-.75,0,-.35,.55,.62,.35,'papan',.012,True); m.box(-.4,.62,-.2,.2,.7,.2,'baja',.01); m.cyl(-.1,.7,-.05,.03,.35,'baja_gelap',8); m.push((-.1,1.1,0),(pi/2,0,0)); m.cyl(0,-.04,0,.16,.07,'krom',18); m.pop(); m.pop()
    for i,(x,z,h) in enumerate([(-2.5,-20.9,0),(-2.5,-20.9,.32),(-2.45,-20.2,0),(.15,-21.2,0)]):
        for k in range(3): m.box(x-.3,h+.02+k*.1,z-.22,x+.3,h+.09+k*.1,z-.2,'kayu_muda'); m.box(x-.3,h+.02+k*.1,z+.2,x+.3,h+.09+k*.1,z+.22,'kayu_muda'); m.box(x-.3,h+.02+k*.1,z-.2,x-.28,h+.09+k*.1,z+.2,'kayu_muda'); m.box(x+.28,h+.02+k*.1,z-.2,x+.3,h+.09+k*.1,z+.2,'kayu_muda')
        m.box(x-.28,h,z-.2,x+.28,h+.03,z+.2,'kayu_muda'); m.collide(x-.3,z-.22,x+.3,z+.22,0,h+.32)
        for j in range(8): m.ball(x-.2+.13*(j%4),h+.24,z-.09+.17*(j//4),.075,['plastik_merah','plastik_hijau','plastik_kuning','plastik_merah'][i],8,6)
    # kebun: papan nama, gentong air, dan pagar bambu
    m.box(-4.86,0,-12.35,-4.78,1.5,-12.27,'kayu'); m.box(-4.86,0,-11.15,-4.78,1.5,-11.07,'kayu'); m.box(-4.79,.8,-12.45,-4.74,1.5,-10.97,'kayu_muda',.01); m.face([(-4.735,.83,-11.0),(-4.735,.83,-12.42),(-4.735,1.47,-12.42),(-4.735,1.47,-11.0)],[(0,0),(1,0),(1,1),(0,1)],'sign_kebun')
    m.push((-6.4,0,-17.6)); m.lathe([(.0,0),(.3,0),(.42,.3),(.44,.6),(.36,.84),(.4,.88),(.37,.88),(.33,.8),(.33,.72),(0,.72)],'tanah_liat',18); m.lathe([(0,.73),(.33,.73)],'air',18); m.collide(-.4,-.4,.4,.4,0,.88); m.pop()
    P('toko_adie',-18.5,.12,-1.7,0); P('beli_adie',-18.5,0,.35,pi); P('toko_erna',22.35,.12,-1.75,0); P('beli_erna',22.35,0,.35,pi)
    P('toko_bibit',3.0,.12,-15.0,-pi/2); P('beli_bibit',1.35,0,-15.2,pi/2); P('pengepul',-1.4,0,-21.35,0); P('jual_panen',-1.3,0,-19.5,pi); P('rumah_sri',30.2,.2,-14.9,0); P('papan_kebun',-4.2,0,-11.7,-pi/2); P('gentong',-5.8,0,-17.2,-pi/2)
    P('lampu_adie',-19.2,2.6,-2.6); P('lampu_erna',22.05,2.6,-2.2); P('lampu_sri',32.1,3,-14.6)
    o=[m.build()]; bake_ao(o,'tambahan',1024,1.6,20); export('tambahan',o); save_data('tambahan')
reset(); globals()[sys.argv[1]]()
