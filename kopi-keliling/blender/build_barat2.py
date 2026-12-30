"""Kawasan bisnis, sisi selatan: warteg, kedai kopi, toko roti, deretan ruko, lapak; isi ruko per konsep; kendaraan jalan raya."""
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from kawasan_lib import *
LAUK=[('kuah',['kuah_santan','sayur_muda','wortel'],16,.022),('kering',['ayam_goreng'],9,.05),('kering',['telur_balado','telur_balado','cabai'],10,.036),('kering',['tempe','tahu'],16,.034),('kering',['sayur_tua','sayur_muda'],22,.026),('kering',['mi_kuning'],20,.03),('kuah',['kuah_opor','ayam_goreng','ayam_goreng'],7,.045),('kering',['cabai','ikan_merah'],14,.03),('kering',['tempe','kacang'],26,.018),('kering',['ayam_goreng','cabai'],8,.045)]
def piring(m,x,y,z,isi=True):
    m.push((x,y,z)); m.lathe([(0,.004),(.06,.004),(.11,.018),(.112,.022),(.06,.012),(0,.012)],'keramik_kloset',14)
    if isi: m.ball(-.02,.018,0,(.055,.032,.05),'nasi',9,5); m.ball(.045,.02,.02,(.03,.018,.026),'ayam_goreng',7,4); m.ball(.03,.018,-.035,(.026,.014,.022),'sayur_tua',7,4)
    m.pop()
def warteg(cx,cz):
    e,i,g=M('ext_warteg'),M('int_warteg'),M('kaca_warteg'); w,d,H=8,7,3.1; f=d/2; t=T(cx,cz,pi); t.on(e,i,g); K='plester_kuning'; W='plester_putih'
    e.box(-w/2-.1,-.05,-d/2-.1,w/2+.1,Y,f+1.6,'beton',.012,mats={'T':'tegel'}); t.F(-w/2-.1,-d/2-.1,w/2+.1,f+1.6,Y); i.box(-w/2+.1,Y-.02,-d/2+.1,w/2-.1,Y+.006,f,'keramik',skip='BNSEW')
    e.push((0,Y,0)); wall(e,'x',-d/2,-w/2,w/2,H+.5,.16,(K,W)); wall(e,'z',-w/2,-d/2,f,H+.5,.16,(K,W)); wall(e,'z',w/2,-d/2,f,H+.5,.16,(W,K)); e.box(-w/2,H,-d/2,w/2,H+.05,f,'plafon'); wall(e,'x',f,-w/2,w/2,H+.5,.16,(W,K),[(-3.7,3.7,0,2.75)])
    for u in(-3.7,-1.25,1.25,3.7): e.box(u-.07,0,f-.09,u+.07,2.75,f+.09,'cat_hijau',.01,True)
    for a,c in((-3.63,-1.32),(1.32,3.63)): e.box(a,0,f-.06,c,.75,f+.06,'keramik_hijau',.01,True); e.box(a,.75,f-.09,c,.8,f+.09,'cat_hijau',.01); [e.box(a+(c-a)*k/6-.012,2.3,f-.02,a+(c-a)*k/6+.012,2.75,f+.02,'cat_hijau') for k in range(1,6)]; e.box(a,2.28,f-.03,c,2.32,f+.03,'cat_hijau')
    e.pop(); gable(e,-w/2-.5,w/2+.5,f+1.5,-d/2-.5,3.35+Y,5.0,'genteng',gablemat=K,wz=(-d/2,f))
    for u in(-3.9,3.9): e.box(u-.07,Y,f+1.3,u+.07,3.45,f+1.44,'cat_hijau',.01,True)
    e.box(-3.4,2.7,f+1.44,3.4,3.75,f+1.54,'cat_hijau',.02); e.sign(-3.33,2.76,f+1.545,3.33,3.69,'sign_warteg')
    # etalase lauk: kaca di sisi pembeli
    i.push((-.6,Y,.35)); g.push((-.6,Y,.35)); i.box(-2.3,0,-.34,2.3,.78,.3,'keramik_hijau',.01,True); i.box(-2.36,.78,-.38,2.36,.83,.62,'kayu',.012); r=random.Random(3)
    for a,c in((0,.92),(1,1.24)): i.box(-2.25,c-.02,-.3,2.25,c,.22,'kaca_buram'); [nampan(i,-2.0+k*.5,c,-.06,.44,.36,LAUK[(k+a*5)%10],r) for k in range(9)]
    for u in(-2.27,2.27): i.box(u-.015,.83,-.32,u+.015,1.62,-.29,'krom'); i.box(u-.015,.83,.24,u+.015,1.62,.27,'krom')
    i.box(-2.3,1.62,-.33,2.3,1.65,.28,'cat_hijau'); g.box(-2.27,.84,.25,2.27,1.62,.26,'kaca'); i.box(-2.2,1.59,-.05,2.2,1.61,0,'led_hangat'); [piring(i,-1.9+k*.02,1.655+k*.012,-.1,False) for k in range(9)]
    i.pop(); g.pop()
    # bangku panjang menghadap etalase dan dua meja
    for k in range(4): bangku(t,i,'warteg_duduk%d'%k,-2.35+k*1.12,1.4,'plastik_hijau',Y,pi)
    for k,x in enumerate((-2.55,2.55)):
        meja(i,x,2.55,1.0,.7,.72,'kayu_muda','cat_hijau'); i.push((x,Y+.72,2.55)); i.lathe([(0,0),(.04,0),(.045,.1),(0,.1)],'plastik_hijau',10); bottle(i,.14,0,.05,'saus_hitam',.8,'plastik_merah'); bottle(i,-.14,0,.02,'cabai',.8); i.pop()
    for k,(x,z,ry) in enumerate(((-1.7,2.6,-pi/2),(1.72,2.6,pi/2))): bangku(t,i,'warteg_duduk%d'%(4+k),x,z,'plastik_hijau',Y,ry)
    # dapur belakang: kompor, wajan, rak bumbu, papan menu
    i.push((-1.6,Y,-d/2+.45)); i.box(-1.6,0,-.32,1.6,.8,.3,'keramik_hijau',.01,True); i.box(-1.62,.8,-.34,1.62,.84,.32,'baja',.006); stove(i,-.7,.84,0); i.push((-.87,1.0,0)); i.lathe([(0,0),(.1,.01),(.2,.09),(.21,.1),(.19,.09),(0,.02)],'hitam',16); i.pop(); i.push((-.53,1.0,0)); i.lathe([(0,0),(.12,0),(.13,.18),(.12,.18),(.11,.02),(0,.02)],'baja',16); i.pop(); sink(i,.9,.84,0); i.pop()
    i.box(.6,Y+1.5,-d/2+.1,3.7,Y+2.75,-d/2+.15,'cat_hijau',.01); i.sign(.68,Y+1.55,-d/2+.155,3.62,Y+2.7,'menu_warteg'); i.box(-3.5,Y+1.55,-d/2+.1,-.2,Y+1.6,-d/2+.38,'kayu'); [bottle(i,-3.3+k*.16,Y+1.6,-d/2+.22,['minyak','saus_hitam','cabai','gula'][k%4]) for k in range(17)]
    fridge(i,3.45,-2.9,0,Y); i.push((2.6,Y,-1.2)); i.lathe([(0,0),(.22,0),(.24,.5),(.2,.56),(0,.58)],'baja',18); i.ball(0,.5,0,(.2,.1,.2),'nasi',10,5); i.collide(-.24,-.24,.24,.24,0,.6); i.pop()
    lamp(i,-1.6,H+Y,.9,.35); lamp(i,1.6,H+Y,1.8,.35); fan('kipas_warteg',0,0,0) if 0 else None
    t.P('warteg_kasir',-1.3,Y,-.5,0); t.P('warteg_masak',-2.35,Y,-2.35,pi); t.P('warteg_beli',.75,Y,1.75,pi+.3); t.P('warteg_bungkus',2.2,Y,1.1,-pi/2); t.P('warteg_saji',.2,Y,-.5,0); t.P('warteg_pintu',0,0,f+2.4,pi); t.P('lampu_warteg',-1.5,2.7,.9); t.P('lampu_warteg2',1.6,2.7,1.8); t.off(e,i,g); return [e,i],[g],[]
def kopi_isi(i,g,p,t,n,seat=True,bw=4.6,menu='menu_kopi',bx=0,bz=0,led='led_hangat'):
    """meja bar kopi lengkap: mesin espresso, penggiling, etalase kue, papan menu (di dinding belakang bila diminta)"""
    i.push((bx,Y,bz)); g.push((bx,Y,bz)); i.box(-bw/2,0,-.36,bw/2,.98,.3,'papan_gelap',.012,True); i.box(-bw/2-.04,.98,-.42,bw/2+.04,1.03,.36,'kayu',.012,rot=True); i.box(-bw/2+.05,.05,.3,bw/2-.05,.08,.315,led)
    # mesin espresso dua kepala
    i.push((-bw/2+.62,1.03,-.06)); i.box(-.38,.05,-.24,.38,.42,.2,'krom',.03); i.box(-.36,0,-.2,.36,.06,.22,'cat_hitam',.01); i.box(-.38,.42,-.22,.38,.46,.18,'cat_hitam'); [ (i.cyl(s,.24,-.27,.04,.06,'baja_gelap',10),i.box(s-.012,.25,-.42,s+.012,.275,-.28,'kayu_gelap',.004)) for s in(-.17,.17)]; [cup(i,-.28+k*.09,.46,.0,'keramik_kloset',.8) for k in range(7)]; i.pop()
    i.push((-bw/2+1.25,1.03,-.05)); i.box(-.09,0,-.13,.09,.3,.1,'cat_hitam',.02); i.lathe([(.04,.3),(.1,.5),(0,.5)],'biji',10); i.pop(); kasir(i,bw/2-.35,1.03,-.08,pi)
    i.pop(); g.pop()
def kafe(cx,cz):
    e,i,p,g=M('ext_kafe'),M('int_kafe'),M('prod_kafe'),M('kaca_kafe'); w,d,H=9,9,3.4; f=d/2; t=T(cx,cz,pi); t.on(e,i,p,g); K='panel_hitam'; W='plester_krem'
    e.box(-w/2-.1,-.05,-d/2-.1,w/2+.1,Y,f+1.6,'beton',.012,mats={'T':'papan'}); t.F(-w/2-.1,-d/2-.1,w/2+.1,f+1.6,Y); i.box(-w/2+.1,Y-.02,-d/2+.1,w/2-.1,Y+.006,f,'papan',skip='BNSEW')
    e.push((0,Y,0)); wall(e,'x',-d/2,-w/2,w/2,H+.9,.18,(K,'bata')); wall(e,'z',-w/2,-d/2,f,H+.9,.18,(K,W)); wall(e,'z',w/2,-d/2,f,H+.9,.18,(W,K)); e.box(-w/2,H,-d/2,w/2,H+.05,f,'papan_gelap'); e.box(-w/2,H+.9,-d/2,w/2,H+.94,f,'beton'); wall(e,'x',f,-w/2,w/2,H+.9,.18,(K,K),[(-4.1,4.1,0,2.8)])
    kaca(e,g,-4.1,.9,f,.05,2.8,4,'kayu_gelap',2.2); kaca(e,g,2.1,4.1,f,.05,2.8,2,'kayu_gelap',2.2); e.box(.9,2.3,f-.05,2.1,2.37,f+.05,'kayu_gelap'); g.box(.9,2.37,f-.005,2.1,2.8,f+.005,'kaca'); e.pop()
    for k in range(24): e.box(-4.4+k*.37,3.0,f+.1,-4.3+k*.37,4.2,f+.16,'kayu')
    e.box(-3.3,3.05,f+.16,3.3,4.15,f+.26,'cat_hitam',.02); e.sign(-3.22,3.1,f+.265,3.22,4.1,'sign_kafe'); [ (e.tube([(x,4.4,f+.2),(x,4.45,f+.75),(x,4.3,f+.8)],.012,'cat_hitam',5),e.lathe) for x in(-2.4,0,2.4)]
    # teras: meja kayu
    for k,x in enumerate((-3.1,-1.1)):
        meja(e,x,f+.95,.75,.75,.74,'kayu_muda'); [kursi(t,e,'kafe_duduk%d'%(8+k*2+j),x+s*.68,f+.95,-s*pi/2,'kayu_muda') for j,s in enumerate((-1,1))]
    tanaman(e,3.6,f+1.1,1,Y,'kayu'); tanaman(e,.4,f+1.2,.8,Y,'kayu')
    kopi_isi(i,g,p,t,'kafe',bw=5.0,bx=-1.6,bz=-1.4); ys=etalase(i,g,2.0,-1.45,0,1.7,1.2,'papan_gelap',.62,2); i.push((2.0,Y,-1.45)); [roti(i,-.66+.22*q,yy,-.12+.2*b_,(q+b_*2+l)%8 if (q+b_*2+l)%8 not in(5,6,7) else 1) for l,yy in enumerate(ys) for q in range(7) for b_ in range(2)]; i.pop()
    i.push((-1.2,Y,-d/2+.3)); i.box(-2.6,0,-.2,2.6,.86,.3,'papan_gelap',.01,True); i.box(-2.62,.86,-.2,2.62,.9,.33,'kayu',.008); [i.box(-2.5,1.35+a_*.45,-.2,.2,1.38+a_*.45,.1,'kayu') for a_ in range(2)]; [jar(i,-2.35+k*.21,1.38,-.03,['biji','teh','gula','biji'][k%4]) for k in range(12)]; [cup(i,-2.35+k*.13,1.83,-.03,'keramik_kloset',.9) for k in range(18)]; [bottle(i,.5+k*.11,.9,-.02,['saus_aren','saus_hitam','susu','cat_hijau'][k%4]) for k in range(9)]; i.box(1.6,.9,-.12,2.1,1.3,.22,'krom',.02); i.pop()
    i.box(.3-1.2,Y+1.55,-d/2+.1,3.0,Y+2.95,-d/2+.15,'cat_hitam',.01); i.sign(-.82,Y+1.6,-d/2+.155,2.92,Y+2.9,'menu_kafe')
    for k,(x,z) in enumerate(((-3.2,1.2),(-3.2,3.2),(-.6,3.2),(3.3,2.6))): meja(i,x,z,.72,.72,.74,'kayu'); [kursi(t,i,'kafe_duduk%d'%(k*2+j),x+(0 if k==3 else s*.66),z+(s*.66 if k==3 else 0),(-s*pi/2 if k!=3 else (pi if s>0 else 0)),'kayu') for j,s in enumerate((-1,1))]; i.push((x,Y+.74,z)); i.lathe([(0,0),(.035,0),(.045,.09),(.03,.11),(0,.11)],'keramik_kloset',10); i.pop(); random.seed(k); plant(i,x,Y+.84,z,.2,n=6)
    for x,z in((-3.2,2.2),(-.6,3.0),(-1.6,-1.2),(1.6,-1.2),(3.2,2.2)): lamp(i,x,H+Y,z,.75)
    t.P('kafe_kasir',.55,Y,-2.25,0); t.P('kafe_barista',-3.2,Y,-2.25,0); t.P('kafe_beli',.55,Y,-.45,pi); [t.P('kafe_antre%d'%k,.55+.1*k,Y,.45+k*.85,pi) for k in range(3)]; t.P('kafe_ambil',-1.3,Y,-.5,pi); t.P('kafe_sapu',-1.4,Y,1.6,1); t.P('kafe_pintu',1.5,0,f+2.3,pi); t.P('lampu_kafe',-2,2.7,2); t.P('lampu_kafe2',1.2,2.7,-.6)
    D=[ayun('kafe',t,.93,f,1.14,2.28,0,'kayu_gelap',True)]; t.off(e,i,p,g); return [e,i],[g],D
def rakroti(i,x,z,ry,w,seed,j0=0,h=1.9):
    r=random.Random(seed); i.push((x,Y,z),(0,ry,0)); [i.box(u-.025,0,-.2,u+.025,h,.24,'kayu_gelap') for u in(-w/2,w/2)]; i.box(-w/2,0,-.22,w/2,h,-.2,'papan')
    for a in range(4):
        y=.35+a*(h-.35)/4; i.box(-w/2,y-.03,-.2,w/2,y,.26,'kayu',.006); k=(a+j0)%8; sp=[.13,.15,.11,.12,.13,.4,.27,.26][k]; n=int((w-.1)/sp)
        for q in range(n):
            for b_ in range(1 if k>4 else 2): roti(i,-w/2+.08+sp*(q+.5),y,-.06+.17*b_ if k<=4 else .03,k,r.uniform(-.2,.2))
        i.box(-w/2+.1,y-.028,.26,-w/2+.32,y+.03,.265,'kertas')
    i.collide(-w/2,-.22,w/2,.26,0,h); i.pop()
def bakery(cx,cz):
    e,i,g=M('ext_roti'),M('int_roti'),M('kaca_roti'); w,d,H=7.5,8,3.3; f=d/2; t=T(cx,cz,pi); t.on(e,i,g); K='plester_krem'; C='panel_cokelat'
    e.box(-w/2-.1,-.05,-d/2-.1,w/2+.1,Y,f+1.6,'beton',.012,mats={'T':'tegel'}); t.F(-w/2-.1,-d/2-.1,w/2+.1,f+1.6,Y); i.box(-w/2+.1,Y-.02,-d/2+.1,w/2-.1,Y+.006,f,'tegel_terang',skip='BNSEW')
    e.push((0,Y,0)); wall(e,'x',-d/2,-w/2,w/2,H+.9,.18,(K,K)); wall(e,'z',-w/2,-d/2,f,H+.9,.18,(C,K)); wall(e,'z',w/2,-d/2,f,H+.9,.18,(K,C)); e.box(-w/2,H,-d/2,w/2,H+.05,f,'plafon'); e.box(-w/2,H+.9,-d/2,w/2,H+.94,f,'beton'); wall(e,'x',f,-w/2,w/2,H+.9,.18,(K,C),[(-3.3,3.3,0,2.7)])
    kaca(e,g,-3.3,-1.7,f,.55,2.7,1,'kayu',2.2); e.box(-3.3,0,f-.08,-1.7,.55,f+.08,'papan',.01,True); kaca(e,g,-.5,3.3,f,.55,2.7,3,'kayu',2.2); e.box(-.5,0,f-.08,3.3,.55,f+.08,'papan',.01,True); e.box(-1.7,2.28,f-.05,-.5,2.35,f+.05,'kayu'); e.pop()
    N=13
    for k in range(N):
        a=-3.6+k*7.2/N;c=a+7.2/N; mt='kanopi_cokelat' if k%2 else 'kanopi_putih'
        for fl in(0,1): q=[(a,3.15-.01*fl,f+.1),(c,3.15-.01*fl,f+.1),(c,2.72-.01*fl,f+1.35),(a,2.72-.01*fl,f+1.35)]; e.face(q[::-1] if fl==0 else q,[(v[0],v[2]) for v in q],mt)
        q=[(a,2.72,f+1.35),(c,2.72,f+1.35),(c,2.56,f+1.36),((a+c)/2,2.5,f+1.36),(a,2.56,f+1.36)]; e.face(q,[(v[0],v[1]) for v in q],mt)
    e.box(-3.1,3.25,f+.09,3.1,4.2,f+.2,'panel_cokelat',.02); e.sign(-3.02,3.3,f+.206,3.02,4.15,'sign_roti'); tanaman(e,2.9,f+.5,.8,Y,'kayu'); e.push((-2.6,Y,f+.7)); e.box(-.28,0,-.02,.28,.95,.02,'papan_gelap',.01); e.sign(-.24,.12,.022,.24,.9,'papan_roti'); e.pop()
    ys=etalase(i,g,-1.0,-.9,0,3.6,1.25,'papan',.7,2)
    i.push((-1.0,Y,-.9)); [roti(i,-1.62+.2*q,yy,-.16+.22*b_,[2,3,4,1][(q//4+l)%4]) for l,yy in enumerate(ys) for q in range(17) for b_ in range(2)]; [roti(i,-1.2+.5*k,1.28,0,7) for k in range(3)]; i.pop(); i.push((1.65,Y,-.9)); i.box(-.75,0,-.35,.75,.95,.33,'papan',.012,True); i.box(-.78,.95,-.38,.78,1.0,.36,'marmer',.008); kasir(i,-.1,1.0,-.05,pi); [i.box(.35,1.0+k*.012,-.2,.65,1.01+k*.012,.1,'kertas_cokelat') for k in range(8)]; i.pop()
    rakroti(i,-w/2+.35,1.3,pi/2,2.6,1,5); rakroti(i,w/2-.35,1.6,-pi/2,2.6,2,0); rakroti(i,1.0,1.9,pi,1.7,3,1,1.45); rakroti(i,1.0,2.4,0,1.7,4,6,1.45)
    # dapur panggang di belakang
    i.push((-2.2,Y,-d/2+.6)); i.box(-1.1,0,-.45,1.1,1.75,.42,'baja',.02,True); [ (i.box(-.95,.25+a_*.72,.42,.6,.8+a_*.72,.45,'baja_gelap',.01),i.box(-.85,.36+a_*.72,.45,.5,.7+a_*.72,.455,'oven'),i.box(-.9,.82+a_*.72,.45,.55,.85+a_*.72,.49,'krom'),i.box(.68,.3+a_*.72,.42,1.0,.75+a_*.72,.43,'layar_kasir')) for a_ in range(2)]; i.pop()
    i.push((1.4,Y,-d/2+.55)); i.box(-1.3,0,-.38,1.3,.84,.36,'baja',.01,True); i.box(-1.32,.84,-.4,1.32,.87,.38,'papan',.006); i.ball(-.6,.93,0,(.14,.09,.12),'adonan',10,6); [i.ball(.1+.2*k,.9,-.05,(.06,.045,.06),'adonan',8,5) for k in range(5)]; i.push((-.2,.92,.2),(0,0,pi/2)); i.cyl(0,-.2,0,.03,.4,'kayu_muda',10); i.pop(); i.pop()
    i.box(-1.6,Y+1.9,-d/2+.1,1.6,Y+2.95,-d/2+.14,'papan_gelap',.01) if 0 else None; i.box(.2,Y+1.7,-d/2+.1,3.2,Y+2.9,-d/2+.15,'panel_cokelat',.01); i.sign(.27,Y+1.75,-d/2+.155,3.13,Y+2.85,'menu_roti')
    for x,z in((-2,1.6),(1.2,.2),(-1,-.9),(2.2,2.8)): lamp(i,x,H+Y,z,.6)
    t.P('roti_kasir',1.55,Y,-1.6,0); t.P('roti_panggang',-1.9,Y,-2.65,pi); t.P('roti_adonan',1.2,Y,-2.7,pi); t.P('roti_layan',-1.2,Y,-1.6,0); t.P('roti_beli',1.55,Y,-.15,pi); [t.P('roti_antre%d'%k,.5-.8*k,Y,.25+.06*k,pi+.3) for k in range(3)]; [t.P('roti_rak%d'%k,*q) for k,q in enumerate(((-2.65,Y,1.3,-pi/2),(-.6,Y,2.35,pi/2),(1.0,Y,1.25,0),(2.55,Y,1.6,pi/2),(1.1,Y,3.05,pi)))]; t.P('roti_pintu',-1.1,0,f+2.3,pi); t.P('lampu_roti',-1.4,2.7,1.4); t.P('lampu_roti2',1.6,2.7,0)
    D=[ayun('roti',t,-1.67,f,1.14,2.26,0,'kayu',True)]; t.off(e,i,g); return [e,i],[g],D
def ruko(cz):
    """enam unit dua lantai; unit 0 kantor pemasaran, unit 1 grosir, sisanya disewakan/dijual"""
    O,N,D=[],[],[]; e=M('ext_ruko'); g=M('kaca_ruko'); it=M('int_ruko'); pr=M('prod_ruko'); w,d=5,10; f=5; H=3.3; z0=-3.2
    for k in range(6):
        cx=-90.5-5*k; t=T(cx,cz,pi); t.on(e,g,it,pr); K=['plester_putih','plester_terang'][k%2]; W='plester_putih'
        e.box(-w/2,-.05,-d/2,w/2,Y,f+1.6,'beton',.012,mats={'T':'tegel'}); t.F(-w/2,-d/2,w/2,f+1.6,Y); e.box(-w/2+.08,Y-.02,z0,w/2-.08,Y+.006,f,'keramik',skip='BNSEW')
        e.push((0,Y,0)); wall(e,'z',-w/2,-d/2,f,7.0,.16,(K,W)); 
        if k==5: wall(e,'z',w/2,-d/2,f,7.0,.16,(W,K))
        wall(e,'x',z0,-w/2+.08,w/2-.08,H,.12,(W,W)); e.box(-w/2+.08,-.0,-d/2,w/2-.08,7.0,-d/2+.16,K,.0,True); e.box(-w/2,H,-d/2,w/2,H+.25,f,'plafon',mats={'S':K}); e.box(-w/2,7.0,-d/2,w/2,7.08,f+.25,'beton',.01)
        for s in(-1,1): e.box(s*(w/2-.21)-.21,0,f-.16,s*(w/2-.21)+.21,H,f+.12,K,.01,True)
        e.box(-w/2,2.85,f-.14,w/2,H+.25,f+.08,K); e.box(-2.1,2.78,f-.1,2.1,2.86,f+.02,'baja_gelap')
        # lantai dua: jendela lebar dan balkon tipis
        wall(e,'x',f-.02,-w/2,w/2,7.0,.16,(W,K),[(-1.9,1.9,4.7,6.3)],y0=H+.25); kaca(e,g,-1.9,1.9,f-.02,4.7,6.3,3,'baja_gelap'); e.box(-1.95,4.68,f-.16,1.95,6.32,f-.13,'kain_krem'); e.box(-w/2+.05,3.55,f+.05,w/2-.05,3.63,f+1.1,'beton',.01); e.box(-w/2+.1,6.45,f+.05,w/2-.1,6.6,f+.5,'beton',.01)
        e.box(-w/2+.3,3.75,f+.07,w/2-.3,4.6,f+.16,'cat_hitam' if k>1 else 'biru_tua',.015); e.box(-w/2+.02,0,f+.12,-w/2+.12,7,f+.2,'panel_abu'); e.push((1.7,3.63,f+.7)); e.box(-.4,0,-.16,.4,.55,.16,'putih',.02); e.push((0,.28,.165),(pi/2,0,0)); e.cyl(0,0,0,.2,.01,'baja_gelap',14); e.pop(); e.pop(); e.pop()
        if k<2: e.sign(-w/2+.35,3.79,f+.166,w/2-.35,4.56,['sign_pemasaran','sign_grosir'][k])
        lamp(it,0,H+Y,1.6,.3); lamp(it,0,H+Y,-1.4,.3); n='ruko%d_'%k; t.P(n+'papan',0,4.325,f+.166,0); t.P(n+'pusat',0,0,0,0); t.P(n+'pintu',0,0,f+2.4,pi); t.P('lampu_ruko%d'%k,0,2.9,1.2); t.P(n+'spanduk',0,5.5,f+.12,0)
        # pintu gulung: satu lembar yang naik saat buka
        q=M('gulung_%d'%k,t.at(0,Y,f-.05)); q.push((0,0,0),(0,t.r,0)); [q.box(-2.08,y_*.14,-.02,2.08,y_*.14+.128,.02,'seng',.006) for y_ in range(20)]; q.box(-2.08,0,-.03,2.08,.07,.03,'baja_gelap'); q.pop(); D.append(q.build())
        if k==0:
            it.push((0,Y,.4)); it.box(-1.6,0,-.35,.9,.76,.35,'papan',.015,True); it.box(-1.65,.76,-.4,.95,.8,.4,'kayu',.01); kasir(it,-.9,.8,-.1,pi); it.box(0,.8,-.15,.3,.82,.1,'kertas'); it.box(.35,.8,-.1,.62,.83,.12,'plastik_biru'); it.pop()
            it.box(-1.9,Y+1.2,z0+.07,1.9,Y+2.6,z0+.11,'papan_gelap',.01); it.sign(-1.83,Y+1.25,z0+.115,1.83,Y+2.55,'denah_ruko'); [kursi(t,it,'ruko0_duduk%d'%j,-.9+j*1.1,1.6,pi,'kulit_hitam') for j in range(2)]; chair(it,-.4,-.55,0,'kulit_hitam',Y,col=False); sofa(it,1.95,3.0,-pi/2,1.6); tanaman(it,-2.0,4.2,.8,Y,'granit'); it.push((-1.9,Y,-1.6)); it.box(-.3,0,-1.0,.25,1.8,1.0,'papan',.01,True); [it.box(.2,.2+a_*.4,-.9+b_*.22,.26,.5+a_*.4,-.76+b_*.22,['plastik_biru','plastik_merah','plastik_hijau','kertas_cokelat'][(a_+b_)%4]) for a_ in range(4) for b_ in range(8)]; it.pop()
            t.P('ruko0_agen',-.4,Y,-.42,0); t.P('ruko0_beli',.35,Y,1.15,pi)
        if k==1:
            it.push((0,Y,1.6)); it.box(-2.3,0,-.32,.7,.9,.32,'papan',.015,True); it.box(-2.34,.9,-.37,.74,.95,.37,'kayu',.01); kasir(it,-1.6,.95,-.05,pi); it.box(-.6,.95,-.2,-.2,1.08,.15,'cat_hijau',.02); it.cyl(-.4,1.08,0,.15,.02,'baja',16); it.pop()
            for a_,(x,z,ry,L_) in enumerate(((-2.2,-1.2,pi/2,3.4),(2.2,-1.2,-pi/2,3.4),(0,z0+.25,0,3.4))): rak(it,pr,x,z,ry,L_,2.4,[p_['id'] for p_ in PR if p_['cat'] in('minum','sembako','mi')] if a_<2 else [p_['id'] for p_ in PR if p_['cat'] in('camilan','rumah')],90+a_,4,False,'logam_biru')
            for a_ in range(4):
                for b_ in range(3-a_//2): carton(it,-.9+a_*.62,Y+b_*.36,-1.0,.5,.34,.4)
            it.collide(-1.2,-1.25,1.2,-.75,0,1); [sack(it,1.7,Y+.2*b_,3.6+.4*(b_%2),.2*b_,'karung',.9) for b_ in range(4)]; it.collide(1.4,3.4,2.0,4.3,0,.8); t.P('ruko1_kasir',-1.0,Y,.95,0); t.P('ruko1_beli',-.4,Y,2.5,pi); t.P('ruko1_angkut',.2,Y,-.2,pi)
        if k>1: t.P(n+'urus',1.55,Y,2.2,0)
        t.off(e,g,it,pr)
    return [e,it],[g,pr],D
def lapakt():
    e=M('ext_lapak')
    for k,x in enumerate((-122.6,-127.2)):
        t=T(x,20.4,pi); t.on(e); mt=['kanopi_merah','kanopi_biru'][k]; e.box(-1.7,-.02,-1.6,1.7,.06,1.5,'beton',.01); t.F(-1.7,-1.6,1.7,1.5,.06)
        for a in(-1.55,1.55):
            for b_ in(-1.4,1.3): e.box(a-.04,0,b_-.04,a+.04,2.45,b_+.04,'putih',.006,True)
        for j in range(8):
            a=-1.75+j*3.5/8;c=a+3.5/8; mm=mt if j%2 else 'kanopi_putih'
            for z_,yy in((1.55,2.42),(-1.6,2.42)): q=[(a,yy,z_),(c,yy,z_),(c,2.95,-.05),(a,2.95,-.05)]; e.face(q if z_>0 else q[::-1],[(v[0],v[2]) for v in q],mm)
            e.face([(a,2.2,1.56),(c,2.2,1.56),(c,2.42,1.55),(a,2.42,1.55)],[(0,0),(1,0),(1,1),(0,1)],mm)
        n='lapakb%d_'%k; t.P(n+'pusat',0,0,0,0); t.P(n+'papan',0,2.02,1.6,0); t.P(n+'urus',1.95,0,.4,-pi/2); t.P(n+'pintu',0,0,3.4,pi); t.P('lampu_lapakb%d'%k,0,2.3,.2); lamp(e,0,2.85,.1,.25); t.off(e)
    return [e]
def isi():
    """perabot tiap konsep usaha, disusun di titik nol; disalin ke unit milik pemain"""
    out=[]; G={}
    def mulai(k): COL.clear(); FLOORS.clear(); POINTS.clear(); return M('isi_'+k),M('isip_'+k),M('isik_'+k),T(0,0,0)
    def selesai(k,*ms): out.extend(ms); G[k]=dict(colliders=[c[:] for c in COL],points={n:v[:] for n,v in POINTS.items()})
    STD=lambda t,s2=(1.3,-1.9,pi):(t.P('staf0',-.9,Y,-1.15,0),t.P('staf1',*(s2[0],Y,s2[1],s2[2])),t.P('beli',-.9,Y,.65,pi),[t.P('antre%d'%k,-.9+.05*k,Y,1.5+.85*k,pi) for k in range(3)],t.P('ambil',.5,Y,.6,pi))
    def tempat(i,t,mat,n=4):
        for k,(x,z) in enumerate(((1.75,2.1),(1.75,3.8))): meja(i,x,z,.62,.62,.74,mat); [kursi(t,i,'duduk%d'%(k*2+j),x,z+s*.6,pi if s>0 else 0,mat) for j,s in enumerate((-1,1))]
    i,p,g,t=mulai('kopi'); kopi_isi(i,g,p,t,'',bw=3.6,bx=-.5,bz=-.35); ys=etalase(i,g,1.85,-.35,0,.95,1.2,'papan_gelap',.6,2); i.push((1.85,Y,-.35)); [roti(i,-.33+.22*q,yy,-.1+.2*b_,(q+b_)%5) for yy in ys for q in range(4) for b_ in range(2)]; i.pop(); i.push((-.3,Y,-2.85)); i.box(-1.9,0,-.25,1.9,.86,.25,'papan_gelap',.01,True); i.box(-1.95,.86,-.27,1.95,.9,.28,'kayu'); [jar(i,-1.7+k*.2,.9,0,['biji','teh','gula'][k%3]) for k in range(8)]; i.box(.2,.9,-.2,.7,1.3,.2,'krom',.02); [bottle(i,.9+k*.11,.9,0,['saus_aren','saus_hitam','susu'][k%3]) for k in range(8)]; i.pop(); i.box(-1.6,Y+1.55,-3.12,1.6,Y+2.7,-3.08,'cat_hitam'); i.sign(-1.55,Y+1.6,-3.075,1.55,Y+2.65,'menu_kafe'); tempat(i,t,'kayu'); STD(t); selesai('kopi',i,g)
    i,p,g,t=mulai('makan'); r=random.Random(9); i.push((-.4,Y,-.35)); g.push((-.4,Y,-.35)); i.box(-1.9,0,-.32,1.9,.78,.28,'keramik_hijau',.01,True); i.box(-1.94,.78,-.36,1.94,.82,.42,'kayu',.01); [ (i.box(-1.85,c-.02,-.28,1.85,c,.2,'kaca_buram'),[nampan(i,-1.6+k*.46,c,-.05,.42,.34,LAUK[(k+a*4)%10],r) for k in range(8)]) for a,c in((0,.92),(1,1.22))]; i.box(-1.9,1.58,-.32,1.9,1.61,.26,'cat_hijau'); [i.box(u-.012,.82,.22,u+.012,1.6,.25,'krom') for u in(-1.86,1.86)]; g.box(-1.86,.83,.23,1.86,1.58,.24,'kaca'); i.pop(); g.pop(); i.push((-.3,Y,-2.8)); i.box(-1.9,0,-.3,1.9,.8,.28,'keramik_hijau',.01,True); i.box(-1.92,.8,-.32,1.92,.84,.3,'baja'); stove(i,.9,.84,0); i.push((.73,1,0)); i.lathe([(0,0),(.1,.01),(.2,.09),(.19,.09),(0,.02)],'hitam',14); i.pop(); sink(i,-.9,.84,0); i.pop(); i.box(-1.6,Y+1.55,-3.12,1.6,Y+2.7,-3.08,'cat_hijau'); i.sign(-1.55,Y+1.6,-3.075,1.55,Y+2.65,'menu_warteg'); tempat(i,t,'kayu_muda'); STD(t); selesai('makan',i,g)
    i,p,g,t=mulai('roti'); ys=etalase(i,g,-.6,-.35,0,3.4,1.2,'papan',.66,2); i.push((-.6,Y,-.35)); [roti(i,-1.5+.2*q,yy,-.14+.22*b_,[2,3,4,1][(q//4+l)%4]) for l,yy in enumerate(ys) for q in range(16) for b_ in range(2)]; kasir(i,.9,1.23,-.02,pi); i.pop(); i.push((.9,Y,-2.75)); i.box(-1.2,0,-.35,1.2,1.7,.34,'baja',.02,True); [ (i.box(-1.0,.22+a_*.7,.34,.6,.78+a_*.7,.37,'baja_gelap',.01),i.box(-.9,.33+a_*.7,.37,.5,.68+a_*.7,.375,'oven')) for a_ in range(2)]; i.pop(); i.push((-1.3,Y,-2.8)); i.box(-.9,0,-.3,.8,.84,.3,'baja',.01,True); i.ball(-.3,.92,0,(.14,.09,.12),'adonan',10,6); [i.ball(.1+.2*k,.88,0,(.06,.045,.06),'adonan',8,5) for k in range(4)]; i.pop(); rakroti(i,-2.05,2.6,pi/2,2.4,11,5); rakroti(i,2.05,2.6,-pi/2,2.4,12,0); STD(t,(.6,-2.1,pi)); [t.P('rak%d'%k,x,Y,z,ry) for k,(x,z,ry) in enumerate(((-1.2,2.2,-pi/2),(1.2,2.2,pi/2),(-1.2,3.3,-pi/2),(1.2,3.3,pi/2)))]; selesai('roti',i,g)
    i,p,g,t=mulai('mart'); i.push((-.8,Y,-.35)); i.box(-1.4,0,-.3,1.4,.92,.3,'cat_hijau',.015,True); i.box(-1.45,.92,-.35,1.45,.97,.35,'putih'); kasir(i,-.7,.97,0,pi); i.pop(); al=lambda *c:[q['id'] for q in PR if q['cat'] in c]; rak(i,p,-2.2,2.4,pi/2,3.6,2.1,al('camilan','mi','roti'),101,5,False,'cat_hijau'); rak(i,p,2.2,2.4,-pi/2,3.6,2.1,al('sembako','rumah'),102,5,False,'cat_hijau'); chiller(i,p,g,.6,-2.7,0,3.0,al('minum'),103,2.0); STD(t,(-1.7,-1.9,pi)); [t.P('rak%d'%k,x,Y,z,ry) for k,(x,z,ry) in enumerate(((-1.2,1.7,-pi/2),(1.2,1.7,pi/2),(-1.2,3.2,-pi/2),(1.2,3.2,pi/2)))]; selesai('mart',i,p,g)
    LS=lambda t:(t.P('staf0',-.45,.06,-.75,0),t.P('staf1',.6,.06,-.8,0),t.P('beli',-.45,.0,1.75,pi),[t.P('antre%d'%k,-.45+.9*(k+1),0,1.85+.1*k,pi) for k in range(2)],t.P('antre2',-1.4,0,1.9,pi),t.P('ambil',.5,0,1.75,pi))
    def gerobak(i,g,c): i.push((0,.06,.25)); i.box(-1.3,0,-.4,1.3,.8,.4,c,.02,True); i.box(-1.36,.8,-.46,1.36,.84,.46,'baja',.008); i.box(-1.3,.05,.4,1.3,.1,.41,'plastik_kuning')
    i,p,g,t=mulai('gorengan'); gerobak(i,g,'cat_merah'); g.push((0,.06,.25)); r=random.Random(4); [nampan(i,.15+k*.42,.86,.05,.4,.6,('kering',[['tempe'],['tahu','tempe'],['gorengan']][k],22,.045),r) for k in range(3)]; g.box(-.1,.84,.42,1.3,1.3,.43,'kaca'); stove(i,-.75,.84,0); i.push((-.75,1.0,0)); i.lathe([(0,0),(.14,.01),(.3,.12),(.31,.13),(.28,.12),(.2,.06),(0,.06)],'hitam',18); i.lathe([(0,.075),(.22,.075)],'minyak',18); [i.ball(.12*math.cos(q),.085,.12*math.sin(q),.035,'gorengan',7,5) for q in range(6)]; i.pop(); i.pop(); g.pop(); gas(i,-1.1,-1.0,.06); LS(t); selesai('gorengan',i,g)
    i,p,g,t=mulai('esbuah'); gerobak(i,g,'cat_biru'); g.push((0,.06,.25)); [ (i.push((-1.05+k*.36,.84,.1)),i.lathe([(0,0),(.13,0),(.14,.26),(.13,.26),(.12,.02),(0,.02)],'kaca_buram',14),[i.ball(.06*math.cos(q),.05+.035*(q%5),.06*math.sin(q),.034,['naga','alpukat','jeruk_buah','apel','pisang','jambu'][k],7,5) for q in range(11)],i.pop()) for k in range(6)]; i.box(1.0,.84,-.2,1.28,1.2,.1,'es'); [cup(i,-1.0+k*.12,.84,-.3,'kaca_buram',1.3) for k in range(9)]; i.pop(); g.pop(); LS(t); selesai('esbuah',i,g)
    i,p,g,t=mulai('martabak'); gerobak(i,g,'cat_hijau'); [ (i.push((-.85+k*.62,.84,.02)),i.lathe([(0,0),(.24,0),(.25,.03),(.22,.03),(0,.02)],'hitam',20),i.lathe([(0,.022),(.2,.022),(.2,.035),(0,.045)],['roti_muda','mi_kuning'][k%2],18),i.pop()) for k in range(3)]; [bottle(i,.95+k*.1,.84,.2,['cokelat_leleh','susu','kacang'][k]) for k in range(3)]; [i.box(.85,.84+k*.05,-.3,1.2,.885+k*.05,-.05,'kertas') for k in range(5)]; i.pop(); gas(i,1.1,-1.0,.06); LS(t); selesai('martabak',i,g)
    exec(compile(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'kit_niaga.py')).read(),'kit_niaga','exec'),globals())
    class Kk:
        def __init__(s,i,g): s.i=i; s.g=g
    i,p,g,t=mulai('miras'); kk=Kk(i,g); i.push((-.6,Y,-.35)); i.box(-1.5,0,-.3,1.5,1.0,.3,'cat_hitam',.015,True); i.box(-1.56,1.0,-.36,1.56,1.05,.36,'granit',.01); i.box(-1.5,.12,.3,1.5,.15,.32,'led_hangat'); kasir(i,-.9,1.05,-.05,pi); [botol(i,.5+.16*q,1.05,-.1,['kaca_cokelat','kaca_hijau_tua','kaca_merah','kaca_bening'][q%4]) for q in range(5)]; i.pop(); [rakbotol(kk,x_,-2.92,0,2.1,2.4) for x_ in(-1.12,1.12)]; rakbotol(kk,-2.12,2.4,pi/2,2.6,2.2); rakbotol(kk,2.12,2.9,-pi/2,1.9,2.2); chiller_botol(kk,1.95,1.1,-pi/2,1.1); [krat(i,1.75,Y+.27*q,-1.75,['plastik_merah','cat_hijau','plastik_kuning'][q]) for q in range(3)]; STD(t); [t.P('rak%d'%k,x,Y,z,ry) for k,(x,z,ry) in enumerate(((-1.25,1.9,-pi/2),(1.2,2.5,pi/2),(-1.25,3.0,-pi/2),(1.2,3.4,pi/2)))]; selesai('miras',i,g)
    i,p,g,t=mulai('karaoke'); i.push((-.8,Y,-.35)); i.box(-1.3,0,-.3,1.3,1.0,.3,'marmer_hitam',.015,True); i.box(-1.36,1.0,-.36,1.36,1.05,.36,'granit',.01); i.box(-1.3,.1,.3,1.3,.13,.32,'neon_ungu'); kasir(i,-.7,1.05,-.05,pi); i.pop(); i.box(-2.3,Y,-3.14,2.3,Y+2.9,-3.08,'cat_hitam'); [i.box(u-.02,Y,-3.08,u+.02,Y+2.9,-3.05,'neon_ungu' if k%2 else 'neon_pink') for k,u in enumerate((-2.2,-1.35,1.35,2.2))]; i.push((0,Y,-3.05)); i.box(-1.1,1.2,-.02,1.1,2.5,.05,'cat_hitam',.015); i.sign(-1.05,1.25,.054,1.05,2.45,'layar_karaoke'); i.pop(); [(i.push((u,Y,-2.75)),i.box(-.22,0,-.2,.22,1.1,.2,'cat_hitam',.02,True),i.cyl(0,.35,.2,.14,.02,'baja_gelap',14),i.cyl(0,.75,.2,.09,.02,'baja_gelap',14),i.pop()) for u in(-1.85,1.85)]; sofa(i,1.92,2.75,-pi/2,3.0); i.push((1.0,Y,2.75)); i.box(-.28,.34,-.7,.28,.4,.7,'marmer_hitam',.01); i.box(-.2,0,-.6,.2,.34,.6,'cat_hitam',.01); i.collide(-.28,-.7,.28,.7,0,.42); i.pop(); STD(t); [t.P('duduk%d'%k,1.92,Y,1.75+.67*k,-pi/2) for k in range(4)]; i.box(-1.6,Y+2.96,1.2,1.6,Y+2.99,1.3,'neon_ungu'); selesai('karaoke',i,g)
    COL.clear(); FLOORS.clear(); POINTS.clear(); return out,G
def mobil():
    """kendaraan lalu lintas; muka di +z, dasar ban di y=0"""
    out=[]; 
    def roda(m,x,z,r=.31,w=.2): m.push((x,r,z),(0,0,pi/2)); m.lathe([(0,-w/2),(r*.6,-w/2),(r*.92,-w/2),(r,-w/2+.03),(r,w/2-.03),(r*.92,w/2),(r*.6,w/2),(0,w/2)],'karet',18); [m.lathe([(0,s*(w/2+.004)),(r*.62,s*(w/2+.004))] if s<0 else [(r*.62,w/2+.004),(0,w/2+.004)],'baja',14) for s in(-1,1)]; [ (m.push((0,s*(w/2+.006),0),(0,q*2*pi/5,0)),m.box(-.02,-.004,0,.02,.004,r*.58,'baja_gelap'),m.pop()) for s in(-1,1) for q in range(5)]; m.pop()
    def badan(n,L,W,prof,cab,rz,gar=.3,cat='cat_mobil'):
        """prof: (z, y kap) bawah; cab: (z,y) lengkung kaca-atap"""
        m=M(n); h=W/2; R=lambda z,yt,yb,k:[(-h*k,yb,z),(h*k,yb,z),(h,yb+.12,z),(h,yt-.1,z),(h*.94,yt-.01,z),(h*.8,yt,z),(-h*.8,yt,z),(-h*.94,yt-.01,z),(-h,yt-.1,z),(-h,yb+.12,z)]
        rs=[[(x*(.86 if i in(0,len(prof)-1) else .96 if i in(1,len(prof)-2) else 1),y,z) for x,y,z in R(z,y,gar*(1.25 if i in(0,len(prof)-1) else 1),.93)] for i,(z,y) in enumerate(prof)]; m.grid(rs,cat,capa=False,capb=False); m.face(rs[0][::-1],[(0,0)]*10,cat) ; m.face(rs[-1],[(0,0)]*10,cat)
        # kabin: tiang dan kaca
        hb,ht=h*.93,h*.74; yb=[y for z,y in prof]
        base=lambda z:next(prof[i][1]+(prof[i+1][1]-prof[i][1])*(z-prof[i][0])/(prof[i+1][0]-prof[i][0]) for i in range(len(prof)-1) if prof[i][0]<=z<=prof[i+1][0])-.03
        (z0,z1,z2,z3),yt=cab; A=[(z0,base(z0)),(z1,yt-.03),(z2,yt),(z3,base(z3))]
        q=lambda s,zz,yy,hh:(s*hh,yy,zz)
        for a,c in(((z0,A[0][1],hb*.9),(z1,yt-.06,ht)),((z3,A[3][1],hb*.9),(z2,yt-.04,ht))):
            Q=[q(-1,*a),q(1,*a),q(1,*c),q(-1,*c)]; Q=Q if a[0]==z3 else Q[::-1]; m.face(Q,[(0,0),(1,0),(1,1),(0,1)],'kaca_mobil')
        m.box(-ht-.02,yt-.07,z1-.02,ht+.02,yt+.01,z2+.02,cat,.04)
        for s in(-1,1):
            P=[(s*hb,A[0][1],z0),(s*hb,base((z0+z3)/2),(z0+z3)/2),(s*hb,A[3][1],z3),(s*ht,yt-.05,z2),(s*ht,yt-.05,z1)]; m.face(P[::-1] if s>0 else P,[(v[2],v[1]) for v in P],'kaca_mobil')
            for (za,ya),(zc,yc) in(((z0,A[0][1]),(z1,yt-.03)),((z3,A[3][1]),(z2,yt-.03)),(((z1+z2)/2,base((z0+z3)/2)),((z1+z2)/2,yt-.03))): m.tube([(s*hb*.98,ya,za),(s*ht,yc,zc)],.035,cat,6)
            m.box(s*(h+.0),.62,z3-.35,s*(h+.13),.78,z3-.2,cat,.02); [m.box(s*(h-.005),.72,z_,s*(h+.012),.75,z_+.14,'krom') for z_ in(.1,-.95)]
        zf,zb=prof[-1][0],prof[0][0]; yf,ybk=prof[-1][1],prof[0][1]
        for s in(-1,1): m.box(s*h*.52,yf-.2,zf-.06,s*h*.86,yf-.04,zf+.012,'lampu_mobil',.02); m.box(s*h*.6,ybk-.26,zb-.012,s*h*.86,ybk-.06,zb+.05,'lampu_rem',.015)
        m.box(-h*.5,gar+.08,zf-.02,h*.5,gar+.26,zf+.012,'cat_hitam',.01); m.box(-.24,gar+.1,zf+.012,.24,gar+.21,zf+.02,'plat'); m.box(-.24,gar+.12,zb-.02,.24,gar+.23,zb-.01,'plat')
        for z in rz:
            for x in(-h+.1,h-.1): m.box(x-.12,gar-.02,z-.36,x+.12,gar+.24,z+.36,'cat_hitam',.04); roda(m,x+(.02 if x>0 else -.02),z)
        return m
    out.append(badan('mobil_mpv',4.2,1.72,[(-2.1,.92),(-1.9,1.0),(-.6,1.0),(.85,.98),(1.75,.86),(2.08,.7)],((-2.0,-1.75,.45,1.15),1.66),(-1.3,1.32)))
    out.append(badan('mobil_kecil',3.6,1.6,[(-1.8,.85),(-1.65,.93),(-.5,.93),(.7,.9),(1.5,.8),(1.78,.66)],((-1.72,-1.25,.25,.98),1.5),(-1.15,1.15),.27))
    out.append(badan('mobil_sedan',4.4,1.72,[(-2.2,.82),(-2.0,.9),(-1.2,.92),(.75,.9),(1.75,.8),(2.18,.64)],((-1.5,-.85,.2,1.05),1.42),(-1.35,1.4),.25))
    a=badan('mobil_angkot',3.9,1.6,[(-1.95,1.05),(-1.85,1.1),(-.6,1.1),(.8,1.08),(1.6,1.0),(1.92,.8)],((-1.92,-1.8,1.05,1.72),1.86),(-1.2,1.3),.3,'cat_angkot'); a.box(-.35,1.87,.7,.35,2.05,.8,'putih',.01); a.face([(-.33,1.88,.805),(.33,1.88,.805),(.33,2.04,.805),(-.33,2.04,.805)],[(0,0),(1,0),(1,1),(0,1)],'papan_angkot'); out.append(a)
    b_=badan('mobil_bak',4.3,1.66,[(-2.15,.72),(-2.0,.76),(-.6,.76),(.4,.95),(1.6,.95),(2.08,.72)],((.15,.3,.95,1.75),1.72),(-1.25,1.35),.32); [b_.box(*q_,'cat_mobil',.01) for q_ in((-.8,.76,-2.1,-.76,1.12,.1),(.76,.76,-2.1,.8,1.12,.1),(-.8,.76,-2.14,.8,1.12,-2.1))]; [carton(b_,-.4+.42*(k%3),.78+.34*(k//3),-1.6+.5*(k%2),.4,.34,.42) for k in range(6)]; out.append(b_)
    m=M('motor_matic')
    for z,s in((-.6,1),(.62,1)): m.push((0,.28,z),(0,0,pi/2)); m.lathe([(.17,-.05),(.27,-.05),(.28,-.02),(.28,.02),(.27,.05),(.17,.05)],'karet',18); m.lathe([(0,-.03),(.18,-.045)][::-1],'baja',14); m.lathe([(.18,.045),(0,.03)],'baja',14); m.pop()
    m.grid([[(-.11*k,yb_,z),(.11*k,yb_,z),(.13*k,(yb_+yt_)/2,z),(.08*k,yt_,z),(-.08*k,yt_,z),(-.13*k,(yb_+yt_)/2,z)][::-1] for z,yb_,yt_,k in((-.98,.66,.72,.5),(-.7,.5,.76,1.1),(-.3,.36,.74,1.25),(-.02,.3,.5,1.2))],'cat_mobil',capa=True,capb=True); m.box(-.15,.24,-.05,.15,.33,.36,'cat_hitam',.03); m.box(-.17,.3,.34,.17,.88,.46,'cat_mobil',.05); m.box(-.12,.62,.44,.12,.8,.52,'cat_mobil',.04); m.box(-.09,.64,.51,.09,.76,.535,'lampu_mobil',.01); m.box(-.12,.72,-.78,.12,.81,.04,'kulit_hitam',.04); m.tube([(0,.28,.66),(0,.6,.56),(0,.98,.4)],.03,'baja',7); m.tube([(-.32,1.0,.32),(0,.98,.4),(.32,1.0,.32)],.016,'cat_hitam',6); m.box(-.12,.9,.36,.12,1.02,.5,'cat_mobil',.04); m.box(-.09,.42,.5,.09,.5,.86,'cat_mobil',.03); m.box(-.05,.6,-1.0,.05,.68,-.95,'lampu_rem'); m.box(-.1,.5,-1.0,.1,.6,-.985,'plat')
    for s in(-1,1): m.tube([(s*.27,1.0,.35),(s*.32,1.2,.33)],.006,'baja',4); m.box(s*.32-.05,1.18,.32,s*.32+.05,1.25,.335,'cat_hitam',.01)
    m.tube([(.13,.3,-.1),(.16,.28,-.6),(.16,.34,-.92)],.035,'baja_gelap',8); m.box(-.13,.08,-.2,-.1,.26,-.16,'baja'); out.append(m); return out
def tiang():
    """gawang rambu di ujung jalan raya, halte kecil, pembatas"""
    m=M('jalan_raya')
    for z,s in((-22.6,1),(29.4,-1)):
        for x in(-53,-41): m.box(x-.14,0,z-.14,x+.14,6.4,z+.14,'baja',.02,True)
        m.tube([(-53,6.2,z),(-41,6.2,z)],.09,'baja',8); m.tube([(-53,5.5,z),(-41,5.5,z)],.05,'baja',8); m.box(-50.6,4.7,z-.06,-44.2,6.5,z+.06,'rambu_hijau',.02); q=[(-50.5,4.78,z+s*.065),(-44.3,4.78,z+s*.065),(-44.3,6.42,z+s*.065),(-50.5,6.42,z+s*.065)]; q=q if s>0 else [q[1],q[0],q[3],q[2]]; m.face(q,[(0,0),(1,0),(1,1),(0,1)],'rambu%d'%(1 if s>0 else 2))
    # gerbang kawasan
    for z in(.2,11.8): m.box(-56.6,0,z-.5,-55.6,4.6,z+.5,'batu_alam',.03,True); m.box(-56.7,4.6,z-.6,-55.5,4.8,z+.6,'granit',.02)
    m.box(-56.35,4.0,.6,-55.85,5.2,11.4,'cat_hitam',.03); m.face([(-55.84,4.05,11.3),(-55.84,4.05,.7),(-55.84,5.15,.7),(-55.84,5.15,11.3)],[(0,0),(1,0),(1,1),(0,1)],'sign_kawasan'); m.face([(-56.36,4.05,.7),(-56.36,4.05,11.3),(-56.36,5.15,11.3),(-56.36,5.15,.7)],[(0,0),(1,0),(1,1),(0,1)],'sign_kawasan2')
    # halte di tepi jalan raya sisi kampung
    m.box(-40.6,0,-10,-40.5,2.5,-9.9,'baja',.01,True); m.box(-40.6,0,-6.1,-40.5,2.5,-6,'baja',.01,True); m.box(-42.0,2.45,-10.3,-40.3,2.55,-5.7,'cat_biru',.02); m.box(-40.62,.9,-9.9,-40.56,2.2,-6.1,'kaca_buram'); bench(m,-41.0,-8,-pi/2,2.6,0,'baja'); m.box(-41.9,2.2,-8.9,-41.86,2.44,-7.1,'cat_biru'); m.face([(-41.905,2.22,-8.85),(-41.905,2.22,-7.15),(-41.905,2.42,-7.15),(-41.905,2.42,-8.85)],[(0,0),(1,0),(1,1),(0,1)],'sign_halte')
    POINTS['halte1']=[-41.02,0,-8.6,-pi/2]; POINTS['halte2']=[-41.02,0,-7.5,-pi/2]; return m
if __name__=='__main__':
    reset(); mode=sys.argv[1]
    if mode=='barat2':
        A,N,D=[],[],[]
        for a,n,dd in(warteg(-61,22.5),kafe(-71,23.5),bakery(-81,23),ruko(24)): A+=a; N+=n; D+=dd
        A+=lapakt()+[tiang()]; o=[m.build() for m in A]; n=[m.build() for m in N if m.v]; bake_ao(o,'barat2',2048,1.4,16); export('barat2',o+n+D); save_data('barat2')
    elif mode=='isi':
        ms,G=isi(); o=[m.build() for m in ms if m.v]; export('isi',o); json.dump(G,open(os.path.join(ROOT,'blender','data_isi.json'),'w'))
    else: o=[m.build() for m in mobil()]; export('mobil',o)
