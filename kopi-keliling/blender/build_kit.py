"""Bangunan kota, desa, niaga, dan industri. python build_kit.py kit1|kit2|kit3|kit4|atm"""
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from kit_lib import *
# ---------------------------------------------------------------- pemerintahan dan layanan
def bupati():
    k=K('bupati'); w,d=24,13; f=gedung(k,w,d,3.6,2,atap='hip',rm='genteng',sign='sign_bupati',sw=9,kolom=6,cw=12,naik=3.4,pintu=2.8); e,i=k.e,k.i
    loket(k,0,-1.6,6.4,3,'kayu_gelap'); i.box(-4,Y,-3.6,4,Y+2.9,-3.5,'panel_cokelat'); i.sign(-2.6,Y+1.7,-3.49,2.6,Y+2.4,'sign_pelayanan'); [bendera(i,x,-3.1,2.6,Y) for x in(-3.7,3.7)]
    i.box(-1.4,Y,-1,1.4,Y+.012,f-.3,'karpet_merah'); tunggu(k,-6.8,2.2,pi/2,4,0,'kulit_cokelat'); tunggu(k,6.8,2.2,-pi/2,4,4,'kulit_cokelat'); mejakerja(k,-8.5,-3.6,0,nama='meja0'); mejakerja(k,8.5,-3.6,0,nama='meja1'); [lemari(i,x,-6.1,0,1.8) for x in(-9.5,-6.5,6.5,9.5)]
    for x in(-11,11): tanaman(i,x,5.6,.8,Y)
    k.done(-12.2,-6.7,12.2,9.6,[-11.9,-6.4,11.9,6.4],3.6)
def kecamatan():
    k=K('kecamatan'); w,d=18,10; f=gedung(k,w,d,3.4,2,atap='hip',rm='genteng',sign='sign_kecamatan',sw=6.6,kolom=4,cw=7.4,naik=2.8,Kd='plester_krem'); i=k.i
    loket(k,0,-1.4,5,2,'kayu'); i.box(-3,Y,-3.1,3,Y+2.6,-3.0,'panel_cokelat'); i.sign(-2.2,Y+1.6,-2.99,2.2,Y+2.2,'sign_pelayanan'); tunggu(k,-5.4,1.6,pi/2,4,0); tunggu(k,5.4,1.6,-pi/2,4,4); mejakerja(k,-6.4,-2.8,0,nama='meja0'); mejakerja(k,6.4,-2.8,0,nama='meja1'); [lemari(i,x,-4.7,0,1.6) for x in(-7,7)]
    k.done(-9.2,-5.2,9.2,8.1,[-8.9,-4.9,8.9,4.9],3.4)
def kantor(id_,w,d,Kd,rm,sign,dado,naik=2.2,trim='kayu'):
    k=K(id_); f=gedung(k,w,d,3.2,1,atap='hip',rm=rm,sign=sign,sw=4.6,sh=.72,kolom=2,cw=4.6,naik=naik,Kd=Kd,dado=dado,pintu=1.9); i=k.i
    loket(k,0,-1.1,3.6,2,'kayu_gelap'); i.sign(-1.6,Y+1.8,-d/2+.12,1.6,Y+2.4,sign); tunggu(k,-w/2+1.1,1.1,pi/2,3,0); tunggu(k,w/2-1.1,1.1,-pi/2,3,3); mejakerja(k,-w/2+1.6,-d/2+1.8,0,nama='meja0'); lemari(i,w/2-1.4,-d/2+.35,0); bendera(k.e,w/2-1,f+3.6)
    k.done(-w/2-.2,-d/2-.2,w/2+.2,f+4,[-w/2+.1,-d/2+.1,w/2-.1,f-.1],3.2)
def bank():
    k=K('bank'); w,d=13,10; f=gedung(k,w,d,3.5,2,atap='datar',sign='sign_bank',sw=6.4,sh=1.1,kacaan=True,Kd='panel_putih',lis='biru_tua'); i=k.i
    loket(k,-1.2,-1.6,5.4,3,'biru_tua'); i.box(-4.5,Y,-3.4,2.1,Y+2.8,-3.3,'biru_tua'); i.sign(-3.4,Y+1.6,-3.29,1,Y+2.4,'sign_bank'); mejakerja(k,4.6,-1.2,-pi/2,'kayu_muda','meja0'); tunggu(k,-5.2,1.7,pi/2,4,0,'kulit_hitam'); tunggu(k,4.9,2.4,-pi/2,3,4,'kulit_hitam')
    for j in range(2): i.box(-5.9+j*.95,Y,-4.7,-5.1+j*.95,Y+1.6,-4.2,'biru_tua',.03,True); i.sign(-5.8+j*.95,Y+.95,-4.19,-5.2+j*.95,Y+1.4,'layar_kasir')
    k.done(-6.7,-5.2,6.7,6.7,[-6.4,-4.9,6.4,4.9],3.5)
def rs(id_='rs',w=22,d=13,lt=3,sign='sign_rs',lis='panel_teal'):
    k=K(id_); f=gedung(k,w,d,3.4,lt,atap='datar',sign=sign,sw=min(8,w*.42),sh=1.0,kacaan=lt>1,lis=lis,dado=lis if lt==1 else None,lantai='keramik',pintu=2.6); i=k.i; loket(k,0,-1,4.6,2,'putih','marmer'); i.box(-2.6,Y,-2.6,2.6,Y+2.6,-2.5,lis); i.sign(-2.0,Y+1.5,-2.49,2.0,Y+2.15,'sign_daftar')
    tunggu(k,-w/4,f-2.2,pi,4,0,'plastik_biru'); tunggu(k,w/4,f-2.2,pi,4,4,'plastik_biru'); n=3 if w>18 else 2
    for s in(-1,1): # bangsal
        for j in range(n):
            x=s*(w/2-1.4-j*2.6); z=-f+1.5
            if abs(x)<2.9: continue
            i.push((x,Y,z)); i.box(-.45,.45,-1,.45,.62,1,'kain_putih',.03); i.box(-.45,.3,-1,.45,.45,1,'baja',.01); [i.box(u-.03,0,v-.03,u+.03,.9 if v<0 else .7,v+.03,'baja') for u in(-.42,.42) for v in(-.95,.95)]; i.box(-.3,.62,-.9,.3,.74,-.5,'kain_putih',.05); i.box(-.46,.6,-.2,.46,.66,.98,'kain_biru',.02); i.box(1.0,0,-1.3,1.03,2.1,1,'kain_hijau'); i.collide(-.5,-1,.5,1,0,.7); i.pop(); k.P('ranjang%d'%(j+(0 if s<0 else 3)),x,Y+.62,z,0)
    mejakerja(k,-w/2+1.8,.8,pi/2,'putih','meja0'); mejakerja(k,w/2-1.8,.8,-pi/2,'putih','meja1'); lemari(i,-w/2+.4,2.6,pi/2,1.4,1.9,'putih')
    k.done(-w/2-.2,-d/2-.2,w/2+.2,f+1.8,[-w/2+.1,-d/2+.1,w/2-.1,f-.1],3.4)
def kampus():
    k=K('kampus'); w,d=20,11; f=gedung(k,w,d,3.4,3,atap='datar',sign='sign_kampus',sw=8,sh=1.0,lis='biru_tua',Kd='plester_putih',pintu=2.6); e,i=k.e,k.i
    loket(k,-5.4,-1.6,3.4,1,'kayu'); lemari(i,-5.4,-5.1,0,2.4); tunggu(k,-9.2,1.5,pi/2,3,20)
    wall(i,'z',-1.6,-5.3,1.6,3.3,.12,('plester_putih','plester_putih')); i.box(1.6,Y+.9,-5.34,6.6,Y+2.2,-5.28,'papan_tulis'); i.sign(1.7,Y+.95,-5.27,6.5,Y+2.15,'papan_kuliah'); i.box(3.4,Y,-4.0,4.8,Y+.95,-3.5,'kayu',.01,True); k.P('dosen',4.1,Y,-4.45,0)
    for r_ in range(3):
        for c in range(4): x=1.2+c*1.9; z=-1.9+r_*1.55; i.box(x-.55,Y+.68,z-.62,x+.55,Y+.72,z-.22,'kayu_muda',.01); [i.box(x+u-.02,Y,z-.45,x+u+.02,Y+.68,z-.4,'logam_hitam') for u in(-.5,.5)]; i.collide(x-.55,z-.62,x+.55,z-.22,0,.72); kursi(k.t,i,'duduk%d'%(r_*4+c),x,z+.1,pi,'plastik_biru')
    k.done(-10.2,-5.7,10.2,7.2,[-9.9,-5.4,9.9,5.4],3.4)
def stasiun():
    k=K('stasiun'); w,d=18,8; f=gedung(k,w,d,3.6,1,atap='hip',rm='genteng',sign='sign_stasiun',sw=6.6,sh=.85,naik=2.6,Kd='plester_krem',dado='biru_tua',pintu=3.2); e,i=k.e,k.i
    loket(k,-5,-.9,3.8,2,'biru_tua'); i.sign(-6.8,Y+1.8,-3.88,-3.2,Y+2.6,'jadwal_kereta'); tunggu(k,3.6,1,0,4,0); tunggu(k,6.6,1,0,4,4)
    # peron di belakang, jalur rel di utara
    e.box(-20,-.05,-f-5.2,20,.55,-f-1.6,'beton',.02,mats={'T':'tegel'}); k.F(-20,-f-5.2,20,-f-1.6,.55); e.box(-20,.55,-f-5.2,20,.56,-f-4.9,'plastik_kuning'); [e.box(-20,-.05,-f-5.2+.0,-19.9,.55,-f-1.6,'beton') for _ in(0,)]
    for q in range(2): e.box(9.4,-.05,-f-1.6+.35*q,12,.4-.2*q,-f-1.25+.35*q,'beton',.01); k.F(9.4,-f-1.6+.35*q,12,-f-1.25+.35*q,.4-.2*q)
    for x in range(-18,19,6): e.box(x-.1,.55,-f-2.6,x+.1,4.1,-f-2.4,'cat_biru',.01,True)
    e.box(-19.6,4.1,-f-5.0,19.6,4.25,-f-1.2,'seng'); [e.box(x-1,.95,-f-2.2,x+1,1.0,-f-1.8,'kayu',.01,True) for x in(-15,-3)]
    for z in(-f-6.3,-f-7.75): e.box(-60,.12,z-.04,60,.27,z+.04,'baja')
    for x in range(-59,60,1): e.box(x-.12,.02,-f-8.2,x+.12,.12,-f-5.85,'beton') if x%2 else None
    k.P('peron',0,.55,-f-3.4,pi); k.P('naik',2,.55,-f-4.6,pi); k.done(-20,-13,20,5.8,[-8.9,-3.9,8.9,3.9],3.6)
def terminal():
    k=K('terminal'); w,d=12,7; f=gedung(k,w,d,3.4,1,atap='datar',sign='sign_terminal',sw=6,sh=.9,Kd='plester_putih',lis='cat_biru',pintu=2.6,kacaan=True); e,i=k.e,k.i
    loket(k,0,-1,4.4,2,'cat_biru'); i.sign(-2.4,Y+1.6,-3.38,2.4,Y+2.5,'jadwal_bus'); tunggu(k,-4.8,.8,pi/2,3,0); tunggu(k,4.8,.8,-pi/2,3,3)
    for x in(7.2,12.6,18): e.box(x-.12,0,-3.2,x+.12,4.6,-2.96,'cat_biru',.01,True); e.box(x-.12,0,8,x+.12,4.6,8.24,'cat_biru',.01,True)
    e.box(6.6,4.6,-3.8,18.8,4.78,8.8,'seng'); e.box(6.6,4.4,8.7,18.8,5.1,8.85,'cat_biru'); e.sign(9.4,4.45,8.86,16,5.05,'sign_pemberangkatan'); k.P('naik',9.9,0,6.6,0); k.P('bus0',9.9,0,2,0); k.P('bus1',15.3,0,2,0); k.done(-6.2,-3.9,19,9,[-5.9,-3.4,5.9,3.4],3.4)
def spbu():
    k=K('spbu'); e,i,g=k.e,k.i,k.g
    for x in(-5,5):
        for z in(-1.4,3.4): e.box(x-.28,0,z-.28,x+.28,4.7,z+.28,'plastik_putih',.02,True); e.box(x-.3,0,z-.3,x+.3,1.1,z+.3,'cat_merah',.02)
    e.box(-8,4.7,-3.6,8,5.5,5.6,'plastik_putih',.03); [e.box(-8.02,4.75,zz,8.02,5.15,zz+.04,'cat_merah') for zz in(-3.64,5.6)]; [e.box(xx,4.75,-3.6,xx+.04,5.15,5.6,'cat_merah') for xx in(-8.04,8)]; e.sign(-3.4,4.72,5.66,3.4,5.48,'sign_spbu'); [i.box(x-.8,4.66,1-.12,x+.8,4.7,1.12,'led_putih') for x in(-4,0,4)]
    for x in(-3,3):
        e.box(x-.7,0,-2,x+.7,.18,4,'beton',.03,True)
        for z in(-.6,2.6): e.box(x-.35,.18,z-.28,x+.35,1.75,z+.28,'plastik_putih',.03,True); [e.sign(x-.3,1.15,z+.29,x+.3,1.6,'layar_pompa')]; e.box(x-.36,.5,z-.29,x+.36,.95,z+.29,'cat_merah',.01); [e.tube([(x+s*.36,1.4,z),(x+s*.55,1.1,z+.06),(x+s*.5,.6,z+.1),(x+s*.4,.95,z+.14)],.02,'karet',6) for s in(-1,1)]
        k.P('op%d'%(0 if x<0 else 1),x+(1.1 if x<0 else -1.1),0,1,pi/2 if x<0 else -pi/2)
    k.P('isi',0,0,1.4,0)
    e.box(-3.2,-.05,-9.2,3.2,Y,-5.4,'beton',.01,mats={'T':'tegel'}); k.F(-3.2,-9.2,3.2,-5.4,Y); e.push((0,Y,-7.6)); wall(e,'x',-1.5,-3,3,3.4,.15,('plastik_putih','plastik_putih')); [wall(e,'z',x,-1.5,1.5,3.4,.15,('plastik_putih','plastik_putih')) for x in(-3,3)]; kaca(e,g,-3,-1,1.5,0,2.7,2); kaca(e,g,1,3,1.5,0,2.7,2); e.box(-3.2,2.7,1.35,3.2,3.5,1.75,'cat_merah',.02); e.sign(-2,2.75,1.76,2,3.45,'sign_spbu2'); e.box(-3,3.4,-1.6,3,3.5,1.6,'beton'); e.pop()
    loket(k,0,-8,2.6,1,'cat_merah',antre=False); rak(i,k.p,-2.7,-7.7,pi/2,1.6,1.8,['air600','tehmelati','kentang','wafer','isotonik'],3); k.P('pintu',0,Y,-5.6,0)
    e.box(9.2,0,6.8,9.5,6,7.1,'baja'); e.box(8.2,3.4,6.85,10.5,6.6,7.05,'cat_merah',.03); e.sign(8.3,3.5,7.06,10.4,6.5,'harga_bbm'); k.done(-8,-9.3,10.5,7.2,[-2.9,-9,2.9,-6.2],3.3)
# ---------------------------------------------------------------- penanda dan jalan
def airmancur():
    k=K('airmancur'); e=k.e
    e.lathe([(0,0),(6.2,0),(6.2,.5),(5.7,.55),(5.7,.2),(0,.2)],'marmer',40); e.lathe([(0,.38),(5.7,.38)][::-1] if False else [(5.7,.40),(0,.40)],'air',40); e.lathe([(0,.2),(1.0,.2),(.55,1.5),(2.3,1.7),(2.4,1.95),(2.2,1.9),(.4,1.75),(.35,2.8),(1.2,2.95),(1.25,3.12),(.3,3.05),(.12,3.7),(0,3.8)],'marmer',24)
    n=16
    for j in range(n): a=2*pi*j/n; e.collide(math.cos(a)*5.0-1.15,math.sin(a)*5.0-1.15,math.cos(a)*5.0+1.15,math.sin(a)*5.0+1.15,0,.55)
    e.collide(-4.6,-4.6,4.6,4.6,0,.55); k.done(-6.2,-6.2,6.2,6.2)
def tugu():
    k=K('tugu'); e=k.e; e.lathe([(0,0),(5.4,0),(5.4,.25),(5.1,.28),(0,.28)],'beton',36); e.lathe([(5.0,.285),(0,.30)],'pematang',30); e.lathe([(0,.28),(2.4,.28),(2.4,.7),(0,.7)],'cat_merah',24); e.lathe([(0,.7),(1.8,.7),(1.8,1.2),(0,1.2)],'plester_putih',24)
    e.push((0,1.2,0),(0,pi/4,0)); e.lathe([(0,0),(1.0,0),(.9,1.8),(.62,5.4),(0,6.4)],'plester_putih',4); e.pop(); e.ball(0,7.75,0,.2,'emas',12,8)
    for s in range(4): e.push((0,0,0),(0,s*pi/2,0)); e.sign(-.52,1.65,.71,.52,2.5,'sign_tugu'); e.pop()
    n=12
    for j in range(n): a=2*pi*j/n; e.collide(math.cos(a)*4.3-1.1,math.sin(a)*4.3-1.1,math.cos(a)*4.3+1.1,math.sin(a)*4.3+1.1,0,.6)
    e.collide(-4,-4,4,4,0,3); k.done(-5.4,-5.4,5.4,5.4)
def gapura(id_,sign,w=11):
    k=K(id_); e=k.e; h=w/2
    for s in(-1,1): e.box(s*h-.6,0,-.5,s*h+.6,4.6,.5,'plester_putih',.03,True); e.box(s*h-.68,0,-.58,s*h+.68,1.0,.58,'cat_merah',.02)
    P=[(-h-.7,4.4)]+[(math.cos(pi-pi*j/14)*(h-.6),4.0+math.sin(pi*j/14)*.9) for j in range(15)]+[(h+.7,4.4),(h+.7,5.2)]+[(math.cos(pi*j/14)*(h+.7),5.2+math.sin(pi*j/14)*2.1) for j in range(1,14)]+[(-h-.7,5.2)]
    e.extrude(P,-.35,.35,'plester_putih'); 
    for z,s in((.36,1),(-.36,-1)): q=[(-h*.72,5.15,z),(h*.72,5.15,z),(h*.72,6.75,z),(-h*.72,6.75,z)]; e.face(q if s>0 else [q[1],q[0],q[3],q[2]],[(0,0),(1,0),(1,1),(0,1)],sign)
    k.done(-h-.7,-.6,h+.7,.6)
def jembatan():
    k=K('jembatan'); e=k.e; e.box(-7,-.5,-5.4,7,.04,5.4,'aspal_jembatan'); e.box(-7,-1.2,-5.6,-6.2,-.02,5.6,'beton'); e.box(6.2,-1.2,-5.6,7,-.02,5.6,'beton')
    for z in(-5.2,5.2):
        e.box(-7,0,z-.12,7,.22,z+.12,'beton',.01); [e.box(x-.12,.2,z-.12,x+.12,1.15,z+.12,'plester_putih',.02) for x in range(-7,8,2)]; e.box(-7,1.0,z-.06,7,1.14,z+.06,'cat_merah',.01); e.box(-7,.58,z-.05,7,.68,z+.05,'plester_putih',.01); e.collide(-7,z-.15,7,z+.15,0,1.2)
    k.done(-7,-5.4,7,5.4)
def tower():
    k=K('tower'); e=k.e; H=26
    f=lambda y:1.6*(1-y/H)+.35
    for a in(-1,1):
        for c in(-1,1): e.tube([(a*f(0),0,c*f(0)),(a*f(H),H,c*f(H))],.07,'cat_merah',5)
    for j in range(13):
        y0,y1=H*j/13,H*(j+1)/13; mt='cat_merah' if j%2==0 else 'plastik_putih'; A,B=f(y0),f(y1)
        for q in range(4): e.push((0,0,0),(0,q*pi/2,0)); e.tube([(-A,y0,A),(B,y1,B)],.035,mt,4); e.tube([(A,y0,A),(-B,y1,B)],.035,mt,4); e.tube([(-B,y1,B),(B,y1,B)],.035,mt,4); e.pop()
    e.cyl(0,H,0,.04,3,'baja',6); e.ball(0,H+3,0,.14,'lampu_rem',8,6); [e.cyl(.5*math.cos(a),H-3,.5*math.sin(a),.16,1.6,'plastik_putih',10) for a in(0,2.1,4.2)]; e.collide(-1.9,-1.9,1.9,1.9,0,6); k.done(-2,-2,2,2)
def rumah(id_,w,d,wm,atap,rm):
    k=K(id_); house(k.e,0,0,w,d,0,wm,atap,rm); k.P('pintu',0,.2,d/2-.9,0); k.P('teras',w/2-2,.2,d/2-.9,0); k.done(-w/2-.3,-d/2-.3,w/2+.3,d/2+.5)
def gazebo():
    k=K('gazebo'); e=k.e; e.box(-1.9,-.05,-1.6,1.9,.32,1.6,'beton',.02,mats={'T':'tegel'}); k.F(-1.9,-1.6,1.9,1.6,.32); [e.box(x-.07,.3,z-.07,x+.07,2.7,z+.07,'kayu',.01,True) for x in(-1.7,1.7) for z in(-1.4,1.4)]; hip(e,-2.3,2.3,-2,2,2.7,3.9,'genteng')
    e.box(-1.6,.7,-1.35,1.6,.76,-.95,'kayu',.01,True); [k.P('duduk%d'%j,-1+j,.32,-1.1,0) for j in range(3)]; k.done(-1.9,-1.6,1.9,1.6)
def kioskaki(id_,sign,kanopi,isi):
    """gerobak/kios kaki lima dengan payung terpal"""
    k=K(id_); e,i=k.e,k.i; e.box(-1.2,.0,-.4,1.2,.85,.4,'papan',.02,True); e.box(-1.3,.85,-.5,1.3,.9,.5,'kayu_muda',.01); [e.box(x-.03,.9,z-.03,x+.03,2.3,z+.03,'kayu') for x in(-1.2,1.2) for z in(-.4,.4)]; e.face([(-1.7,2.2,1.2),(1.7,2.2,1.2),(1.7,2.7,-.7),(-1.7,2.7,-.7)],[(0,0),(3.4,0),(3.4,2),(0,2)],kanopi); e.sign(-1.1,.2,.41,1.1,.75,sign); r=random.Random(4)
    for j in range(7): roti(i,-1+j*.33,.9,.1,(j+isi)%7) if isi<9 else i.ball(-1+j*.33,1.0,.1,.1,['alpukat','jeruk_buah','apel','naga'][j%4],10,7)
    [bottle(i,-1+.16*j,.9,-.25,['minyak','susu','kopi_cair','cabai'][j%4],.9) for j in range(6)]; k.P('staf0',0,0,-.95,0); k.P('beli',0,0,1.0,pi); k.P('antre0',.0,0,1.8,pi); k.done(-1.7,-.8,1.7,1.2)
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'kit_niaga.py')).read())
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'kit_industri.py')).read())
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'kit_bank.py')).read())
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'kit_otomotif.py')).read())
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'kit_alam.py')).read())
if __name__=='__main__':
    reset(); mode=sys.argv[1]
    if mode=='kit1':
        bupati(); kecamatan(); rs(); rs('puskesmas',13,9,1,'sign_puskesmas','panel_teal'); kampus(); stasiun(); terminal(); spbu(); airmancur(); tugu(); gapura('gapura_desa','sign_gapura_desa'); gapura('gapura_kota','sign_gapura_kota',13); jembatan(); tower(); gazebo()
        kantor('polres',14,9.5,'plester_krem','genteng_tua','sign_polres','cat_cokelat'); kantor('polsek',12,8.5,'plester_krem','genteng_tua','sign_polsek','cat_cokelat'); kantor('koramil',11,8,'plester_hijau','genteng_hijau','sign_koramil','cat_hijau_tua')
        rumah('rmh1',8,8,'plester_krem','gable','genteng'); rumah('rmh2',8.5,8.4,'plester_biru','hip','genteng_tua'); rumah('rmh3',7.6,7.8,'plester_putih','hip','genteng'); rumah('rmh4',7.4,7.6,'plester_oranye','gable','genteng_tua')
        kioskaki('kios_roti','sign_kaki1','kanopi_merah',0); kioskaki('kios_buah','sign_kaki2','kanopi_hijau',9)
    elif mode=='kit2': niaga()
    elif mode=='kit3': industri()
    elif mode=='kit4': [bankb(b) for b in MB]; [bankb(b,False) for b in('bri','mandiri','bca')]
    elif mode=='kit5': otomotif()
    elif mode=='kit6': wisata6()
    elif mode=='kit7': pantai7()
    elif mode=='makam': makam8()
    elif mode=='atm': [bilik(b) for b in MB]
    ob=[o for o in OBJ if not o.name.startswith(('kaca_',))]; ao=[o for o in ob if o.name.startswith(('ext_','int_'))]
    bake_ao(ao,mode,512 if mode=='atm' else 1024 if mode=='makam' else 2048,1.8,10); export(mode,OBJ); json.dump(DATA,open(os.path.join(ROOT,'blender','data_'+mode+'.json'),'w')); print({n:len(v['colliders']) for n,v in DATA.items()})
