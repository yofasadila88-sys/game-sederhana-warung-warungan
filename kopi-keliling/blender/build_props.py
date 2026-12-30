"""Pohon, properti lepas, panda maskot."""
import sys; sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from lib import *; from furniture import *
def tree(name,seed,h=5.5,r=2.3,leaf='daun',n=420,size=.95,trunk=.17):
    R=random.Random(seed); m=M(name); tips=[]
    def grow(p,d,l,rad,lv):
        pts=[p];rs=[rad]; q=Vector(p); v=Vector(d).normalized()
        for i in range(4): v=(v+Vector((R.uniform(-.2,.2),R.uniform(-.05,.18),R.uniform(-.2,.2)))).normalized(); q=q+v*l/4; pts.append(tuple(q)); rs.append(rad*(1-.12*(i+1)))
        m.tube(pts,rs,'kulit_pohon',8 if lv<2 else 5,cap=False)
        if lv>=2: tips.append(q); 
        if lv<3:
            for k in range(3 if lv<2 else 2): a=R.uniform(0,2*pi)+k*2.1; t=R.uniform(.5,.95); grow(tuple(q),v*(1-t*.45)+Vector((math.cos(a)*t,R.uniform(.05,.4),math.sin(a)*t)),l*R.uniform(.62,.8),rs[-1]*.68,lv+1)
    grow((0,-.1,0),(R.uniform(-.08,.08),1,R.uniform(-.08,.08)),h*.38,trunk,0); o=[m.build()]
    c=Vector((0,0,0)); 
    for t in tips:c+=t
    c/=len(tips); L=M(name+'_daun'); L.smooth=180; cn=[]
    for i in range(n):
        t=R.choice(tips); g=Vector((R.gauss(0,.42),R.gauss(0,.34),R.gauss(0,.42)))*r*.42; p=t+g; d=(p-c); s=size*R.uniform(.7,1.2); u,v=R.choice(((0,0),(.5,0),(0,.5),(.5,.5)))
        dn=(d.normalized()+Vector((R.uniform(-.7,.7),R.uniform(-.7,.4),R.uniform(-.7,.7)))).normalized(); up=dn; sd=up.cross(Vector((R.uniform(-1,1),R.uniform(-1,1),R.uniform(-1,1)))).normalized(); w=s*.5
        q=[p-sd*w-up*s*.35,p+sd*w-up*s*.35,p+sd*w+up*s*.65,p-sd*w+up*s*.65]; L.face([tuple(x) for x in q],[(u,v),(u+.5,v),(u+.5,v+.5),(u,v+.5)],leaf); cn+= [((x-c).normalized()*.8+Vector((0,.45,0))).normalized() for x in q]
    ob=L.build(); 
    # normal menghadap keluar tajuk supaya pencahayaan lembut
    me=ob.data; import numpy as np
    N=[]
    for lp in me.loops: x=Vector(me.vertices[lp.vertex_index].co); x=Vector((x.x,x.z,-x.y)); d=((x-c).normalized()*.8+Vector((0,.45,0))).normalized(); N.append(b(d))
    me.normals_split_custom_set(N); return o+[ob]
def palm(name,seed,h=6.5):
    R=random.Random(seed); m=M(name); pts=[(math.sin(i/9*1.1)*.9*(i/9),h*i/9-.1,0) for i in range(10)]; m.tube(pts,[.17-.07*i/9 for i in range(10)],'kulit_pohon',9); t=pts[-1]; L=M(name+'_daun')
    for i in range(15):
        a=i*2.4; e=R.uniform(-.1,1.0); ln=R.uniform(2.0,2.6); prev=None
        for k in range(6):
            u=k/6;v=(k+1)/6; f=lambda s:(math.cos(a)*ln*s*(.55+.45*math.cos(e)),math.sin(e)*ln*s*.9-1.35*ln*s*s*.75,math.sin(a)*ln*s*(.55+.45*math.cos(e))); p,q=Vector(f(u)),Vector(f(v)); sd=Vector((-math.sin(a),0,math.cos(a)))*.5; dr=Vector((0,-.18,0)); T=Vector(t)
            for s in(-1,1):
                F=[T+p,T+q,T+q+sd*s+dr,T+p+sd*s+dr]; L.face([tuple(x) for x in F],[(u,.5),(v,.5),(v,.5+.5*s),(u,.5+.5*s)],'daun_kelapa')
    for i in range(6): a=i*1.05; m.ball(t[0]+math.cos(a)*.2,t[1]-.18,t[2]+math.sin(a)*.2,(.12,.15,.12),'kelapa_hijau',10,8)
    return [m.build(),L.build()]
def banana(name,seed):
    R=random.Random(seed); m=M(name); L=M(name+'_daun')
    for (x,z,h) in((0,0,2.3),(.5,.3,1.7),(-.35,.45,1.3)):
        m.tube([(x,-.05,z),(x+.03,h*.5,z),(x+.02,h,z)],[.13,.1,.06],'batang_pisang',9)
        for i in range(8):
            a=i*2.35+x*5; e=R.uniform(.45,1.25); ln=h*.75*R.uniform(.8,1.1)
            for k in range(5):
                f=lambda s:Vector((x+math.cos(a)*ln*s*math.cos(e),h+math.sin(e)*ln*s-ln*s*s*.75,z+math.sin(a)*ln*s*math.cos(e))); u,v=k/5,(k+1)/5; p,q=f(u),f(v); sd=Vector((-math.sin(a),0,math.cos(a)))*.26*h/2.0
                for s in(-1,1): L.face([tuple(y) for y in(p,q,q+sd*s+Vector((0,.05,0)),p+sd*s+Vector((0,.05,0)))],[(u,.5),(v,.5),(v,.5+.5*s),(u,.5+.5*s)],'daun_pisang')
    return [m.build(),L.build()]
def bush(name,seed,leaf='daun',k=.62,n=70):
    random.seed(seed); L=M(name+'_daun')
    for i in range(n): a=random.random()*2*pi;rr=random.random()**.5*.34*k; leafcard(L,math.cos(a)*rr,-.04,math.sin(a)*rr,a,random.uniform(-.1,1.1),k*random.uniform(.7,1.25),leaf)
    return [L.build()]
def nature():
    tree('pohon_a',1); tree('pohon_b',9,4.6,2.0,'daun',340,.9,.13); tree('pohon_c',23,6.4,2.7,'daun_lebar',420,1.05,.2); palm('kelapa',3); banana('pisang',4); bush('semak_a',1); bush('semak_b',2,'daun_lebar',.55,46); export('alam')
def props():
    def one(n,f): m=M(n); f(m); return m.build()
    one('bangku',lambda m:bench(m,0,0,col=False)); one('meja_lipat',lambda m:table(m,0,0,.75,.75,.62,mat='kayu_muda',leg=.03,col=False)); one('stool_merah',lambda m:stool(m,0,0)); one('stool_biru',lambda m:stool(m,0,0,'plastik_biru'))
    def payung(m):
        m.cyl(0,0,0,.22,.07,'beton',14); m.cyl(0,.07,0,.02,2.3,'krom',8); K=8;R=1.35
        for i in range(K):
            a,c=2*pi*i/K,2*pi*(i+1)/K; A=(math.cos(a)*R,2.0,math.sin(a)*R);C_=(math.cos(c)*R,2.0,math.sin(c)*R);T=(0,2.5,0); mt=['kanopi_marun','kanopi_putih'][i%2]; m.face([A,T,C_],[(0,0),(.5,1),(1,0)],mt); d=lambda p:(p[0]*1.01,1.86,p[2]*1.01); m.face([C_,d(C_),d(A),A],[(0,0),(0,.2),(1,.2),(1,0)],mt)
    one('payung',payung); one('kardus',lambda m:carton(m,0,0,0,.42,.32,.36))
    def tiang(m): m.cyl(0,0,0,.07,.4,'beton',10); m.cyl(0,.4,0,.045,3.2,'cat_hijau_tua',10); m.tube([(0,3.5,0),(0,3.8,.15),(0,3.85,.5),(0,3.7,.7)],.028,'cat_hijau_tua',7); m.push((0,3.5,.7)); m.lathe([(.14,0),(.15,.04),(.05,.18),(0,.2)],'cat_hijau_tua',14); m.ball(0,.03,0,(.1,.07,.1),'lampu_jalan',12,8); m.pop()
    one('lampu_jalan',tiang)
    def pagar(m): m.box(-1.5,0,-.1,1.5,.5,.1,'beton',.015); m.box(-1.55,0,-.14,-1.3,2.0,.14,'plester_abu',.02); m.box(-1.6,2.0,-.18,-1.25,2.08,.18,'beton',.015); [m.box(-1.24+i*.232,.5,-.03,-1.09+i*.232,1.78,.03,'papan_gelap',.006) for i in range(12)]; m.box(-1.3,.7,-.05,1.5,.78,-.03,'logam_hitam'); m.box(-1.3,1.55,-.05,1.5,1.63,-.03,'logam_hitam')
    one('pagar',pagar)
    def tembok(m): m.box(-2,0,-.09,2,2.0,.09,'plester_krem',.01); m.box(-2,0,-.12,2,.4,.12,'batu_alam',.01); m.box(-2,2.0,-.14,2,2.1,.14,'genteng_polos',.02); m.box(-2.02,0,-.15,-1.75,2.2,.15,'plester_putih',.02)
    one('tembok',tembok)
    def gapura(m):
        for s in(-1,1): m.box(s*3.5-.4,0,-.4,s*3.5+.4,.6,.4,'batu_alam',.03); m.box(s*3.5-.3,.6,-.3,s*3.5+.3,3.4,.3,'bata',.02); m.box(s*3.5-.38,3.4,-.38,s*3.5+.38,3.55,.38,'beton',.02); m.lathe_at(s*3.5,3.55)
        m.box(-3.3,3.5,-.18,3.3,4.25,.18,'kayu',.03); m.sign(-3.0,3.58,.185,3.0,4.18,'sign_gapura'); m.quad((3.0,3.58,-.185),(-3.0,3.58,-.185),(-3.0,4.18,-.185),(3.0,4.18,-.185),'sign_gapura'); gable(m,-3.9,3.9,.75,-.75,4.3,4.95)
    M.lathe_at=lambda s,x,y:(s.push((x,y,0)),s.lathe([(.2,0),(.26,.12),(.14,.3),(.05,.5),(0,.55)],'emas',12),s.pop())
    one('gapura',gapura)
    def portal(m): [m.box(s*2.95-.08,0,-.08,s*2.95+.08,1.1,.08,'cat_merah',.01) for s in(-1,1)]; [m.box(-2.9+i*.725,.82,-.05,-2.9+(i+1)*.725,.96,.05,['kain_merah','plastik_putih'][i%2]) for i in range(8)]
    one('portal',portal)
    one('sampah',lambda m:(m.lathe([(0,0),(.2,0),(.25,.6),(.27,.6),(.27,.64),(.2,.7),(0,.72)],'plastik_hijau',16)))
    def pos(m): # pos ronda
        m.box(-1.1,0,-.9,1.1,.45,.9,'papan',.02); [m.box(a-.05,.45,c-.05,a+.05,2.3,c+.05,'kayu') for a in(-1,1) for c in(-.8,.8)]; m.box(-1.0,.45,-.85,1.0,1.2,-.8,'anyaman',.01); m.box(-1.05,.45,-.8,-1.0,1.2,.8,'anyaman'); gable(m,-1.5,1.5,1.3,-1.3,2.3,3.0); m.push((.9,1.7,.95)); m.lathe([(0,0),(.05,0),(.06,.35),(.05,.4),(0,.41)],'kayu_muda',10); m.pop(); m.box(-.55,1.75,.82,.55,2.05,.86,'kayu'); m.sign(-.5,1.77,.865,.5,2.03,'sign_ronda')
    one('pos_ronda',pos)
    def bangkupohon(m):
        K=8
        for i in range(K):
            a,c=2*pi*i/K,2*pi*(i+1)/K; q=lambda r,t,y:(math.cos(t)*r,y,math.sin(t)*r); m.face([q(1.35,c,.44),q(1.35,a,.44),q(.85,a,.44),q(.85,c,.44)],[(0,0),(1,0),(1,.5),(0,.5)],'papan'); m.face([q(1.35,a,.38),q(1.35,a,.44),q(1.35,c,.44),q(1.35,c,.38)],[(0,0),(0,.1),(1,.1),(1,0)],'kayu'); m.face([q(1.2,a,0),q(1.2,a,.4),q(1.2,c,.4),q(1.2,c,0)],[(0,0),(0,.4),(1,.4),(1,0)],'batu_alam')
        m.lathe([(.0,.36),(.86,.36)][::-1],'tanah',8)
    one('bangku_pohon',bangkupohon)
    # barang yang dipegang / dipakai saat aktivitas
    one('gelas_kertas',lambda m:cup(m,0,0,0)); one('gelas_plastik',lambda m:m.lathe([(0,0),(.027,0),(.04,.12),(.042,.12)],'kaca',14)); one('sedotan',lambda m:m.tube([(0,.01,0),(.012,.17,0)],.004,'plastik_merah',6)); one('kopi_isi',lambda m:m.lathe([(0,0),(.68,0),(1,1),(0,1)],'putih',14))
    one('piring',lambda m:(m.lathe([(0,0),(.06,0),(.12,.02),(.118,.024),(0,.008)],'keramik_kloset',18),m.lathe([(.075,.012),(.05,.05),(0,.062)],'nasi',12),m.push((.05,.03,.04),(.4,.5,0)),m.lathe([(0,0),(.045,.004),(.03,.016),(0,.02)],'telur',10),m.pop(),m.box(-.08,.018,.02,-.03,.035,.06,'tempe',.006),m.ball(.0,.028,-.065,(.03,.015,.02),'cabai',8,5)))
    one('sendok',lambda m:(m.tube([(0,0,0),(0,.0,.13)],.004,'krom',5),m.ball(0,0,.15,(.016,.005,.024),'krom',8,5))); one('spatula',lambda m:(m.tube([(0,0,0),(0,0,.22)],.007,'kayu_muda',6),m.box(-.03,-.003,.22,.03,.003,.31,'baja',.002)))
    one('wajan',lambda m:(m.lathe([(0,0),(.08,.004),(.15,.06),(.155,.06),(.08,.01),(0,.008)],'hitam',18),m.box(.14,.045,-.015,.32,.062,.015,'kayu',.006)))
    one('sajadah',lambda m:(m.box(-.35,0,-.6,.35,.012,.6,'kain_hijau',.003),m.quad((-.34,.0135,.59),(.34,.0135,.59),(.34,.0135,-.59),(-.34,.0135,-.59),'sajadah',[(0,0),(.5,0),(.5,1),(0,1)])))
    one('uang',lambda m:(m.box(-.035,0,-.07,.035,.002,.07,'uang'),)); one('handuk',lambda m:m.box(-.12,-.5,-.012,.12,.02,.012,'kain_putih',.01)); one('sabun',lambda m:m.box(-.035,-.012,-.022,.035,.012,.022,'plastik_kuning',.01)); one('sapu',lambda m:(m.tube([(0,0,0),(0,1.1,0)],.012,'kayu_muda',6),m.lathe([(.03,-.02),(.11,-.32),(0,-.32)][::-1],'ijuk',12))); one('daun_kering',lambda m:[leafcard(m,random.uniform(-.25,.25),.01,random.uniform(-.25,.25),random.random()*6,-pi/2+random.uniform(-.15,.15)+pi,.2,'daun_kering') for i in range(12)]); one('galon_air',lambda m:m.lathe([(0,0),(.13,0),(.14,.3),(.05,.38),(.045,.45),(0,.45)],'galon',16)); one('kunci_inggris',lambda m:m.box(-.012,-.1,-.006,.012,.1,.006,'krom',.004))
    one('kucing',lambda m:(m.ball(0,.17,0,(.075,.08,.16),'bulu_oranye',12,8),m.ball(0,.27,.17,(.07,.062,.065),'bulu_oranye',12,8),m.ball(0,.25,.23,(.035,.025,.02),'putih',8,6),[m.face([(s*.06,.3,.17),(s*.045,.375,.17),(s*.015,.32,.19)][::s],[(0,0)]*3,'bulu_oranye') for s in(-1,1)],[m.ball(s*.028,.28,.23,.011,'hitam_kilap',6,5) for s in(-1,1)],[m.tube([(a,.12,c),(a,0,c+.01)],[.028,.022],'bulu_oranye',7) for a in(-.045,.045) for c in(-.1,.1)],m.tube([(0,.2,-.14),(0,.28,-.24),(.02,.4,-.26),(.05,.46,-.22)],[.022,.02,.018,.012],'bulu_oranye',7)))
    export('properti')
def panda():
    r=empty('panda'); W,B='panda_putih','panda_hitam'
    m=M('panda_badan',(0,.0,0),r); m.push((0,.82,0)); m.lathe([(0,-.52),(.22,-.5),(.42,-.36),(.52,-.1),(.5,.14),(.4,.34),(.26,.46),(0,.5)],W,32); m.pop(); m.push((0,.86,.02),k=(1,1,1.02)); m.lathe([(.505,.1),(.46,.24),(.38,.36),(.27,.46),(0,.51)],B,32); m.pop()
    # celemek kopi
    m.push((0,.82,.0)); A=[[(math.sin(a)*rr*1.03,y,math.cos(a)*rr*1.03) for a in [-.85+i*1.7/12 for i in range(13)]] for rr,y in((.33,-.44),(.45,-.33),(.525,-.1),(.51,.08))]; m.grid(A,'kain_celemek',closeu=False); m.pop(); m.box(-.14,.74,.52,.14,.92,.56,'kain_celemek2',.02)
    m.ball(0,.62,-.5,.1,B,12,8)
    for s in(-1,1): m.ball(s*.27,.28,.22,(.2,.2,.3),B,18,12); m.ball(s*.27,.3,.5,(.13,.13,.04),'panda_pink',14,8)
    m.build(); h=M('panda_kepala',(0,1.3,.02),r); h.ball(0,.33,0,(.5,.43,.44),W,32,22)
    for s in(-1,1):
        h.ball(s*.36,.68,-.02,(.16,.16,.09),B,16,10); h.ball(s*.36,.67,.05,(.09,.09,.04),'panda_pink',12,8)
        with h.push((s*.2,.36,.385),(0,s*.42,s*.5)): h.ball(0,0,0,(.095,.13,.06),B,16,12)
        h.ball(s*.185,.375,.43,(.052,.056,.03),'hitam_kilap',14,10); h.ball(s*.185+.018,.395,.456,.014,'putih',8,6); h.ball(s*.3,.22,.34,(.06,.035,.03),'panda_pink',12,8)
    h.ball(0,.25,.41,(.15,.11,.08),W,18,12); h.ball(0,.295,.485,(.05,.034,.028),'hitam_kilap',14,8); h.tube([(0,.27,.492),(0,.235,.49)],.006,B,5); h.tube([(math.sin(a)*.075,.255-math.cos(a)*.045,.487) for a in [-1.2+i*2.4/10 for i in range(11)]],.008,B,5)
    # topi peci/blangkon barista
    h.push((0,.7,-.02),(-.12,0,0)); h.lathe([(.27,-.04),(.29,.0),(.29,.09),(.25,.13),(0,.15)],'kain_celemek',24); h.lathe([(.292,.0),(.295,.02),(.292,.04)],'emas',24); h.pop(); h.build()
    for s,n in((1,'L'),(-1,'R')):
        a=M('panda_tangan'+n,(s*.4,1.14,.04),r); a.tube([(0,0,0),(s*.12,-.16,.04),(s*.15,-.36,.1),(s*.1,-.5,.17)],[.13,.145,.14,.13],B,14); a.ball(s*.1,-.52,.18,.135,B,14,10); a.ball(0,0,0,.13,B,14,10); a.build()
    c=M('panda_gelas',(0,0,0),r); c.lathe([(0,0),(.075,0),(.105,.24),(.11,.245),(.105,.25),(0,.25)],'kertas',18); c.lathe([(.092,.07),(.1,.17)],'kain_celemek',18); c.build(); export('panda')
reset(); globals()[sys.argv[1]]()
