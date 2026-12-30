"""Kit bangunan wilayah baru (kota, industri, Dayeuhluhur). Tiap bangunan berpusat di (0,0) dengan muka ke +z; tata letaknya diatur di src/world/wilayah."""
import json,os,sys; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from kawasan_lib import *
_s=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'build_world.py')).read().rsplit('reset();',1)[0]; exec(compile(_s,'build_world','exec'),globals())
DATA={}; OBJ=[]
class K:
    """satu bangunan kit: luar, dalam, kaca, beserta titik kegiatan"""
    def __init__(s,id_):
        COL.clear(); FLOORS.clear(); POINTS.clear(); s.id=id_; s.e=M('ext_'+id_); s.i=M('int_'+id_); s.g=M('kaca_'+id_); s.p=M('prod_'+id_); s.t=T(0,0,0)
    def P(s,n,x,y,z,ry=0): s.t.P(n,x,y,z,ry)
    def F(s,*a): s.t.F(*a)
    def done(s,x0,z0,x1,z1,ruang=None,ceil=3.2):
        for m in(s.e,s.i,s.g,s.p):
            if m.f: OBJ.append(m.build())
        DATA[s.id]={'colliders':[list(c) for c in COL],'floors':[list(f) for f in FLOORS],'points':dict(POINTS),'luas':[x0,z0,x1,z1],'ruang':ruang,'ceil':ceil}
def papan(m,x0,y0,z,x1,y1,mat,fr='cat_hitam',t=.08): m.box(x0-.05,y0-.05,z-t,x1+.05,y1+.05,z,fr,.02); m.sign(x0,y0,z+.006,x1,y1,mat)
def tangga(k,x0,x1,z,n=1,mat='granit'):
    for i in range(n): k.e.box(x0,-.05,z+i*.3,x1,Y-.05-(i*.05),z+(i+1)*.3,mat,.01)
def jendela(m,x,z,w,y0,y1,mat='plastik_putih'):
    """jendela luar palsu untuk lantai atas"""
    m.box(x-w/2-.06,y0-.06,z,x+w/2+.06,y1+.06,z+.05,mat,.01); m.box(x-w/2,y0,z+.03,x+w/2,y1,z+.06,'kaca_gelap'); m.box(x-.025,y0,z+.05,x+.025,y1,z+.075,mat); m.box(x-w/2,(y0+y1)/2+.1,z+.05,x+w/2,(y0+y1)/2+.15,z+.075,mat)
def sisi(m,k,w,d):
    """gambar pada dinding: k=0 depan,1 kanan,2 belakang,3 kiri; mengembalikan panjang dinding"""
    m.push((0,0,0),(0,[0,pi/2,pi,-pi/2][k],0)); return (w if k%2==0 else d),(d/2 if k%2==0 else w/2)
def loket(k,x,z,w,n=2,mat='kayu',top='marmer',dari=0,antre=True):
    """meja layanan; petugas di utara, tamu di selatan"""
    m=k.i; m.push((x,Y,z)); m.box(-w/2,0,-.3,w/2,1.0,.25,mat,.015); m.box(-w/2-.05,1.0,-.36,w/2+.05,1.05,.36,top,.01); m.box(-w/2+.04,.1,.25,w/2-.04,.9,.27,'panel_cokelat'); m.collide(-w/2-.05,-.36,w/2+.05,.36,0,1.05)
    for j in range(n):
        u=-w/2+w*(j+.5)/n; kasir(m,u-.35,1.05,-.12,pi); m.box(u+.15,1.05,-.05,u+.42,1.065,.2,'kertas'); k.P('staf%d'%(j+dari),x+u,Y,z-.8,0); k.P('beli%d'%(j+dari) if j+dari else 'beli',x+u,Y,z+.78,pi)
        if antre: k.P('antre%d'%(j*2+dari*2),x+u,Y,z+1.6,pi); k.P('antre%d'%(j*2+1+dari*2),x+u,Y,z+2.35,pi)
    m.pop()
def tunggu(k,x,z,ry,n,no=0,mat='baja'):
    """kursi tunggu berderet"""
    m=k.i; W=n*.56; m.push((x,Y,z),(0,ry,0)); m.box(-W/2,.36,-.04,W/2,.4,.04,'baja_gelap')
    for u in(-W/2+.2,W/2-.2): m.box(u-.03,0,-.2,u+.03,.38,.22,'baja_gelap')
    for j in range(n): u=-W/2+.28+j*.56; m.box(u-.25,.4,-.22,u+.25,.44,.22,mat,.015); m.push((u,.44,-.2),(-.18,0,0)); m.box(-.25,0,-.03,.25,.44,0,mat,.015); m.pop(); v=m.T[-1]@Vector((u,0,0)); k.P('duduk%d'%(no+j),v.x,Y,v.z,ry)
    m.collide(-W/2,-.24,W/2,.22,0,.6); m.pop()
def mejakerja(k,x,z,ry,mat='kayu',nama=None):
    m=k.i; m.push((x,Y,z),(0,ry,0)); m.box(-.75,.7,-.38,.75,.75,.38,mat,.012); m.box(-.72,0,-.34,-.3,.7,.34,mat); m.box(.68,0,-.34,.72,.7,.34,mat); m.box(-.72,.2,.3,.72,.7,.33,mat); kasir(m,.1,.75,-.02,pi); [m.box(-.6+.02*q,.75+.03*q,-.2,-.3+.02*q,.78+.03*q,.1,'kertas') for q in range(3)]; m.collide(-.78,-.4,.78,.4,0,.75); v=m.T[-1]
    if nama: a=v@Vector((0,0,-.8)); c=v@Vector((0,0,.85)); k.P(nama,a.x,Y,a.z,ry); k.P(nama+'_tamu',c.x,Y,c.z,ry+pi)
    m.pop()
def lemari(m,x,z,ry,w=1.4,h=1.9,mat='kayu'):
    m.push((x,Y,z),(0,ry,0)); m.box(-w/2,0,-.2,w/2,h,-.17,mat); [m.box(-w/2,q*h/4,-.2,w/2,q*h/4+.03,.16,mat) for q in range(5)]; [m.box(u-.02,0,-.2,u+.02,h+.03,.16,mat) for u in(-w/2,w/2)]; r=random.Random(int(x*7+z*13))
    for q in range(4):
        u=-w/2+.05
        while u<w/2-.1: b_=r.uniform(.035,.07); m.box(u,q*h/4+.03,-.14,u+b_,q*h/4+.03+r.uniform(.24,.34),.08,r.choice(['kain_biru','kain_merah','kain_hijau','kertas','kardus','biru_tua'])); u+=b_+.004
    m.collide(-w/2,-.2,w/2,.18,0,h); m.pop()
def bendera(m,x,z,h=6.5,y=0): m.cyl(x,y,z,.05,h,'baja',10); m.cyl(x,y,z,.35,.25,'beton',14); m.box(x,y+h-1.0,z-.012,x+1.4,y+h-.52,z+.012,'kain_merah'); m.box(x,y+h-1.48,z-.012,x+1.4,y+h-1.0,z+.012,'kain_putih')
def ac(m,x,y,z): m.box(x-.45,y,z,x+.45,y+.62,z+.32,'plastik_putih',.02); m.push((x-.1,y+.31,z+.325),(pi/2,0,0)); m.cyl(0,0,0,.24,.01,'baja_gelap',16); m.pop()
def gedung(k,w,d,H=3.4,lt=1,W='plester_putih',Kd='plester_putih',dado=None,atap='hip',rm='genteng',sign=None,sw=6,sh=.95,kolom=0,cw=None,pintu=2.4,kacaan=False,lantai='tegel_terang',naik=2.6,lis='plester_putih',pj=(.9,2.35),teras=None,plf='plafon'):
    """gedung satu aula yang bisa dimasuki; lantai atas hanya tampak luar"""
    e,i,g=k.e,k.i,k.g; f=d/2; HT=H*lt; tr=teras or(2.8 if kolom else 1.6); cw=cw or w*.5
    e.box(-w/2-.2,-.05,-f-.2,w/2+.2,Y,f+.2,'beton',.012,mats={'T':'tegel'}); k.F(-w/2-.2,-f-.2,w/2+.2,f+.2,Y); q=cw/2+.6 if kolom else w/2+.2; e.box(-q,-.05,f+.2,q,Y,f+tr,'beton',.012,mats={'T':'tegel'}); k.F(-q,f+.2,q,f+tr,Y); i.box(-w/2+.1,Y-.02,-f+.1,w/2-.1,Y+.006,f-.05,lantai,skip='BNSEW')
    e.push((0,Y,0)); a=w/2-pintu/2-.9; n=max(1,int(a/(2.6 if not kacaan else 3))); xs=[]
    for s in(-1,1):
        for j in range(n): xs.append(s*(pintu/2+.6+a*(j+.5)/n))
    ww=min(1.7,a/n-.6) if not kacaan else a/n-.25; y0,y1=pj if not kacaan else(.35,2.75)
    wall(e,'x',f,-w/2,w/2,HT+.3,.2,(W,Kd),[(-pintu/2,pintu/2,0,2.6)]+[(x-ww/2,x+ww/2,y0,y1) for x in sorted(xs)])
    for x in xs:
        if kacaan: kaca(e,g,x-ww/2,x+ww/2,f,y0,y1,max(1,round(ww/1.2)),'baja_gelap')
        else: frame(e,'x',f,x-ww/2,x+ww/2,y0,y1,.24,'kayu_gelap' if atap=='hip' else 'plastik_putih'); e.box(x-.03,y0,f-.03,x+.03,y1,f+.03,'kayu_gelap' if atap=='hip' else 'plastik_putih'); g.box(x-ww/2+.05,y0+.05,f-.006,x+ww/2-.05,y1-.05,f+.006,'kaca')
    frame(e,'x',f,-pintu/2-.06,pintu/2+.06,0,2.68,.28,'kayu_gelap' if atap=='hip' else 'baja_gelap',.1,True)
    for s in(-1,1): # daun pintu terbuka menempel dinding dalam
        e.box(s*pintu/2-(0 if s>0 else .05),0,f-1.1,s*pintu/2+(.05 if s>0 else 0),2.5,f-.1,'kaca_buram' if kacaan else 'kayu',.01)
    wall(e,'x',-f,-w/2,w/2,HT+.3,.2,(Kd,W)); nd=max(1,int(d/4))
    for s in(-1,1):
        o=[(-f+d*(j+.5)/nd-.7,-f+d*(j+.5)/nd+.7,1.0,2.3) for j in range(nd)]; wall(e,'z',s*w/2,-f,f,HT+.3,.2,(Kd,W) if s<0 else(W,Kd),o)
        for a0,a1,b0,b1 in o: window(e,'z',s*w/2,a0,a1,b0,b1,.26,'kayu_gelap' if atap=='hip' else 'plastik_putih')
    e.box(-w/2+.1,H-.05,-f+.1,w/2-.1,H,f-.1,plf)
    if dado:
        for a0,a1 in((-w/2,-pintu/2-.1),(pintu/2+.1,w/2)): e.box(a0,0,f+.1,a1,.55,f+.12,dado)
        for s in(-1,1): e.box(s*w/2+(.1 if s>0 else -.12),0,-f,s*w/2+(.12 if s>0 else -.1),.55,f,dado)
    for q in range(1,lt):
        yb=H*q
        for kk in range(4):
            L,o=sisi(e,kk,w,d); m_=max(2,int(L/2.7)); [jendela(e,-L/2+L*(j+.5)/m_,o+.1,min(1.7,L/m_-.7),yb+.8,yb+2.3) for j in range(m_)]; e.box(-L/2-.12,yb-.1,o+.08,L/2+.12,yb+.08,o+.16,lis); e.pop()
    if atap=='hip': hip(e,-w/2-.9,w/2+.9,-f-.9,f+.9,HT+.22,HT+.22+naik,rm,top=None)
    else:
        e.box(-w/2-.05,HT+.2,-f-.05,w/2+.05,HT+.32,f+.05,'beton')
        for kk in range(4): L,o=sisi(e,kk,w,d); e.box(-L/2-.12,HT+.1,o+.02,L/2+.12,HT+.85,o+.14,lis,.02); e.pop()
        for q in range(3): e.box(-w/4+q*w/4-.6,HT+.3,-1,-w/4+q*w/4+.6,HT+1.1,0,'baja',.02)
    if kolom:
        z=f+tr-.45; hk=min(HT,H*1.5) if lt>1 else H
        for j in range(kolom): x=-cw/2+cw*j/(kolom-1); e.box(x-.3,0,z-.3,x+.3,.4,z+.3,'batu_alam',.02,True); e.cyl(x,.4,z,.2,hk-.7,'plester_putih',16,.17); e.box(x-.27,hk-.32,z-.27,x+.27,hk-.1,z+.27,'plester_putih',.02)
        e.box(-cw/2-.45,hk-.1,f,cw/2+.45,hk+.75,z+.4,'plester_putih',.02); e.push((0,0,0)); e.extrude([(-cw/2-.6,hk+.75),(cw/2+.6,hk+.75),(0,hk+.75+cw*.15)],f,z+.45,'plester_putih'); e.pop()
        if sign: e.sign(-sw/2,hk-.02,z+.41,sw/2,hk+.68,sign)
    elif sign: papan(e,-sw/2,2.95,f+.2,sw/2,2.95+sh,sign)
    if not kolom: e.box(-pintu/2-1.2,2.74,f+.1,pintu/2+1.2,2.84,f+1.4,lis if atap!='hip' else 'beton',.02)
    e.pop(); k.P('pintu',0,Y,f+.9,0); k.P('dalam',0,Y,f-1,pi); [k.P('lampu%d'%j,-w/2+w*(j+.5)/2,Y+H-.1,0) for j in range(2)]; [i.box(-w/2+w*(j+.5)/3-.6,Y+H-.09,z-.12,-w/2+w*(j+.5)/3+.6,Y+H-.05,z+.12,'led_putih') for j in range(3) for z in(-d/5,d/5)]
    return f
