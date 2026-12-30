"""Kawasan bisnis, sisi utara: Alfamart, Indomaret, supermarket, Karaoke Premium."""
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from kawasan_lib import *
MIN=['air600','tehmelati','tehhijau','isotonik','cola','jeruksoda','kopikaleng','energi','susucokelat','jusjambu','air1500','susu1l']; CAM=['kentang','singkong','kacang','kelapa','wafer','cokelat','permen']; SEM=['minyak1','gula1','terigu1','kecap','sambal','garam','tehcelup','kopibubuk','sarden','kental','telur10']; MI=['migoreng','misoto','micup']; RMH=['sabun','sampo','pastagigi','sikatgigi','deterjen','cucipiring','tisu','baterai','popok']; SEH=['jamu','vitamin']; ROTI=['tawar','sobek']
def minimarket(id_,cx,cz,trim,cap,mir):
    e,i,p,g=M('ext_'+id_),M('int_'+id_),M('prod_'+id_),M('kaca_'+id_); w,d,H=11,9.5,3.5; t=T(cx,cz); t.on(e,i,p,g); X=lambda v:-v if mir else v; f=d/2
    e.box(-w/2-.15,-.05,-d/2-.1,w/2+.15,Y,f+1.5,'beton',.012,mats={'T':'tegel'}); t.F(-w/2-.15,-d/2-.1,w/2+.15,f+1.5,Y); i.box(-w/2+.1,Y-.02,-d/2+.1,w/2-.1,Y+.006,f-.02,'keramik',skip='BNSEW')
    e.push((0,Y,0)); W='plester_putih'; wall(e,'x',-d/2,-w/2,w/2,H+.7,.18,(W,W)); wall(e,'z',-w/2,-d/2,f,H+.7,.18,(W,W)); wall(e,'z',w/2,-d/2,f,H+.7,.18,(W,W)); e.box(-w/2,H,-d/2,w/2,H+.06,f,'plafon'); e.box(-w/2,H+.7,-d/2,w/2,H+.74,f,'beton')
    dx=X(2.6); a,c=sorted((X(1.6),X(3.6)))
    L=[(-w/2+.09,a),(c,w/2-.09)]
    for u0,u1 in L: e.box(u0,0,f-.07,u1,.35,f+.07,trim[0],.01,True); kaca(e,g,u0,u1,f,.35,2.75,max(1,round((u1-u0)/1.5)),'plastik_putih')
    e.box(-w/2,2.75,f-.09,w/2,H+.7,f+.09,W); e.box(a,2.3,f-.05,c,2.36,f+.05,'plastik_putih'); g.box(a,2.36,f-.005,c,2.75,f+.005,'kaca')
    for u in(a,c): e.box(u-.04,0,f-.06,u+.04,2.75,f+.06,'plastik_putih')
    e.pop()
    # lisplang merek: bidang panjang di muka dan kedua sisi
    z1=f+.75; e.box(-w/2-.25,3.0,f+.05,w/2+.25,4.15,z1,'plastik_putih',.02); e.sign(-w/2-.24,3.02,z1+.004,w/2+.24,4.13,'sign_'+id_)
    for s in(-1,1):
        q=[(s*(w/2+.255),3.02,z1-.01),(s*(w/2+.255),3.02,-1.2),(s*(w/2+.255),4.13,-1.2),(s*(w/2+.255),4.13,z1-.01)]; e.box(s*(w/2+.02),3.0,-1.2,s*(w/2+.25),4.15,f+.1,'plastik_putih'); e.face(q if s>0 else [q[1],q[0],q[3],q[2]],[(0,0),(1,0),(1,1),(0,1)],'sign_'+id_+'_p')
    for k in range(5): e.box(-w/2+.8+k*(w-1.6)/4-.25,2.985,f+.3,-w/2+.8+k*(w-1.6)/4+.25,3.0,f+.5,'led_putih')
    for u0,u1 in L:
        n=max(1,round((u1-u0)/1.5))
        for k in range(n):
            if (u1-u0)/n<.8: continue
            q=u0+(u1-u0)*(k+.5)/n; e.face([(q-.36,.6,f+.012),(q+.36,.6,f+.012),(q+.36,1.62,f+.012),(q-.36,1.62,f+.012)],[(.25*((k+mir)%4),0),(.25*((k+mir)%4)+.25,0),(.25*((k+mir)%4)+.25,1),(.25*((k+mir)%4),1)],'poster_promo'); e.box(q-.37,.59,f+.004,q+.37,1.63,f+.011,'plastik_putih')
    # tiang papan merek di tepi jalan
    px=X(-w/2+.5); e.box(px-.09,0,f+7.0,px+.09,4.4,f+7.18,trim[0],.02,True); e.box(px-.62,3.1,f+6.98,px+.62,5.4,f+7.2,trim[0],.04)
    for s in(-1,1): z=f+7.09+s*.115; q=[(px-s*.56,3.16,z),(px+s*.56,3.16,z),(px+s*.56,5.34,z),(px-s*.56,5.34,z)]; e.face(q,[(0,0),(1,0),(1,1),(0,1)],'sign_'+id_+'_t')
    for k in range(2): u=X(-w/2+1.2+k*.5); e.push((u,Y,f+.5)); e.lathe([(0,0),(.17,0),(.2,.6),(.21,.62),(0,.66)],['plastik_hijau','plastik_kuning'][k],14); e.collide(-.2,-.2,.2,.2,0,.66); e.pop()
    bench(e,X(-2.6),f+.55,0,1.5,Y,'baja')
    # isi toko
    for k in range(3): lampu_baris(i,-w/2+.8,w/2-.8,-3.2+k*2.6,H+Y)
    R=X(-3.25); i.box(R-1.6,Y,2.35,R+1.6,Y+.92,2.95,cap,.015,True); i.box(R-1.65,Y+.92,2.28,R+1.65,Y+.97,3.02,'putih',.008); i.box(R-1.6,Y+.28,2.33,R+1.6,Y+.5,2.35,trim[1]); kasir(i,R-.55,Y+.97,2.62,pi); kasir(i,R+.75,Y+.97,2.62,pi)
    p.push((R,Y+.97,2.42)); [pk(p,q,-1.35+k*.13,0,0,pi) for k,q in enumerate(('permen','permen','cokelat','baterai'))]; p.pop()
    i.box(R-1.6,Y,f-.62,R+1.6,Y+.85,f-.25,'putih',.01,True); i.push((R-1.1,Y+.85,f-.44)); i.box(-.2,0,-.15,.2,.5,.14,'cat_hitam',.02); i.box(-.12,.1,-.17,.12,.3,-.15,'baja'); i.pop()
    chiller(i,p,g,X(-.9),-d/2+.55,0,7.2,MIN,7+mir); K=[(CAM,cap),(SEM+MI,cap),(RMH+SEH,cap)]
    for k,x in enumerate((-2.9,-.35,2.2)): rak(i,p,X(x),-1.35,pi/2,3.4,1.5,K[k][0],20+k+mir*7,4,True,cap)
    rak(i,p,X(-w/2+.16),-1.2,pi/2 if not mir else -pi/2,3.6,2.1,SEM,31+mir,5,False,cap); rak(i,p,X(w/2-.16),-.8,-pi/2 if not mir else pi/2,4.8,2.1,RMH+CAM,37+mir,5,False,cap)
    rak(i,p,X(4.05),-d/2+.16,0,1.7,1.7,ROTI,41,4,False,cap)
    # lemari es krim dan mesin ATM
    i.push((X(.15),Y,3.75)); i.box(-.65,0,-.33,.65,.82,.33,'putih',.03,True); g.push((X(.15),Y,3.75)); g.box(-.6,.82,-.28,.6,.835,.28,'kaca'); g.pop(); i.box(-.6,.55,-.28,.6,.56,.28,'es'); i.sign(-.55,.2,.335,.55,.65,'sign_es'); i.pop(); p.push((X(.15),Y+.57,3.75)); [pk(p,'eskrim',-.5+a_*.11,0,-.2+b_*.13,0) for a_ in range(10) for b_ in range(3)]; p.pop()
    i.push((X(w/2-.45),Y,3.1),(0,-pi/2 if not mir else pi/2,0)); i.box(-.32,0,-.3,.32,1.5,.3,'biru_tua',.03,True); i.box(-.22,.85,.3,.22,1.2,.31,'layar_kasir'); i.box(-.25,.68,.3,.25,.74,.42,'baja'); i.pop()
    s=-1 if mir else 1; q=lambda n,x,z,ry:t.P(f'{id_}_{n}',X(x),Y,z,ry*s)
    q('kasir',-3.8,3.55,pi); q('staf2',-2.5,3.55,pi); q('beli',-3.8,1.65,0); q('beli2',-2.5,1.65,0)
    for k,(x,z,ry) in enumerate(((-1.7,-2.2,pi/2),(-1.6,.2,-pi/2),(.9,-1.8,pi/2),(.95,.1,-pi/2),(3.4,-1.0,pi/2),(3.5,.9,pi/2),(-.4,-3.7,pi),(-3.2,-3.7,pi),(1.6,2.3,pi/2))): q('rak%d'%k,x,z,ry)
    q('stok',3.45,-2.4,-pi/2); q('sapu',.2,1.6,pi/2); t.P('lampu_'+id_,0,3.2,1.6); t.P('lampu_'+id_+'2',0,3.2,-2); t.P(id_+'_pintu',dx,0,f+2.2,pi); D=geser(id_,t,dx,f,2.0,2.3,'plastik_putih'); t.off(e,i,p,g); return [e,i],[p,g],D
def supermarket(cx,cz):
    e,i,p,g=M('ext_super'),M('int_super'),M('prod_super'),M('kaca_super'); w,d,H=22,14,4.6; f=d/2; t=T(cx,cz); t.on(e,i,p,g)
    e.box(-w/2-.15,-.05,-d/2-.1,w/2+.15,Y,f+1.5,'beton',.012,mats={'T':'tegel'}); t.F(-w/2-.15,-d/2-.1,w/2+.15,f+1.5,Y); i.box(-w/2+.1,Y-.02,-d/2+.1,w/2-.1,Y+.006,f-.02,'tegel_terang',skip='BNSEW'); G='panel_abu'
    e.push((0,Y,0)); wall(e,'x',-d/2,-w/2,w/2,6.6,.2,(G,'plester_putih')); wall(e,'z',-w/2,-d/2,f,6.6,.2,(G,'plester_putih')); wall(e,'z',w/2,-d/2,f,6.6,.2,('plester_putih',G)); e.box(-w/2,H,-d/2,w/2,H+.06,f,'plafon'); e.box(-w/2,6.5,-d/2,w/2,6.6,f,'beton')
    for u0,u1,n in((-9.6,-1.6,5),(1.6,9.6,5)): kaca(e,g,u0,u1,f,.1,3.1,n,'baja_gelap',2.2)
    for u0,u1 in((-w/2,-9.6),(9.6,w/2)): e.box(u0,0,f-.1,u1,3.1,f+.1,G,.01,True)
    e.box(-w/2,3.1,f-.1,w/2,6.6,f+.12,G,.01); e.box(-1.6,2.55,f-.05,1.6,2.62,f+.05,'baja_gelap'); g.box(-1.6,2.62,f-.005,1.6,3.1,f+.005,'kaca'); [e.box(u-.05,0,f-.07,u+.05,3.1,f+.07,'baja_gelap') for u in(-1.6,1.6)]
    for k in range(12): e.box(-w/2+k*2,3.1,f+.12,-w/2+k*2+.02,6.6,f+.13,'baja_gelap')
    e.pop()
    e.box(-6.2,4.1,f+.14,6.2,6.35,f+.3,'cat_hitam',.03); e.sign(-6.1,4.16,f+.305,6.1,6.29,'sign_super'); e.box(-w/2+.4,3.28,f+.1,w/2-.4,3.5,f+1.6,'cat_merah',.03); e.box(-w/2+.4,3.26,f+.2,w/2-.4,3.28,f+1.5,'plafon'); [e.box(-9+k*3-.3,3.25,f+.7,-9+k*3+.3,3.262,f+.95,'led_putih') for k in range(7)]
    for u in(-9,-3.4,3.4,9): e.box(u-.08,Y,f+1.35,u+.08,3.3,f+1.5,'cat_merah',.01,True)
    e.box(-w/2+1,4.2,f+.14,-7,6.2,f+.2,'putih',.01); e.sign(-w/2+1.05,4.25,f+.205,-7.05,6.15,'poster_super'); e.box(7,4.2,f+.14,w/2-1,6.2,f+.2,'putih',.01); e.sign(7.05,4.25,f+.205,w/2-1.05,6.15,'poster_super')
    # troli berjajar di teras
    for k in range(6):
        e.push((-8.2+k*.34,Y,f+.75),(0,pi/2,0)); [e.tube(q,.012,'krom',5) for q in([(-.22,.12,-.35),(.22,.12,-.35),(.22,.12,.3),(-.22,.12,.3),(-.22,.12,-.35)],[(-.25,.95,-.42),(.25,.95,-.42)],[(-.22,.12,-.35),(-.25,.95,-.42)],[(.22,.12,-.35),(.25,.95,-.42)],[(-.24,.85,-.36),(.24,.85,-.36),(.2,.8,.42),(-.2,.8,.42),(-.24,.85,-.36)],[(-.2,.45,-.33),(.2,.45,-.33),(.17,.48,.38),(-.17,.48,.38),(-.2,.45,-.33)])]
        [e.tube([(a_*.23,.47,-.34+.72*b_/5),(a_*.23,.82,-.36+.76*b_/5)],.005,'krom',4) for a_ in(-1,1) for b_ in range(6)]; e.box(-.24,.93,-.44,.24,.97,-.4,'cat_merah',.01); [e.ball(a_*.2,.05,b_,.05,'karet',7,5) for a_ in(-1,1) for b_ in(-.33,.28)]; e.pop()
    e.collide(-8.6,f+.3,-5.9,f+1.2,0,1)
    for k in range(5): lampu_baris(i,-w/2+1,w/2-1,-5.6+k*2.5,H+Y)
    # tiga meja kasir dengan ban berjalan
    for k in range(3):
        x=-5.6+k*2.6; i.push((x,Y,3.4)); i.box(-.42,0,-1.1,.3,.86,1.1,'cat_merah',.02,True); i.box(-.45,.86,-1.15,.33,.9,1.15,'putih',.008); i.box(-.32,.9,-1.05,.2,.915,.2,'karet'); kasir(i,-.05,.9,.62,pi/2); i.box(-.38,.9,-1.0,-.34,1.35,-.96,'krom'); i.box(-.5,1.35,-1.1,-.2,1.62,-1.06,'putih'); i.sign(-.49,1.36,-1.055,-.21,1.61,'angka%d'%(k+1)); i.pop()
        t.P('super_kasir%d'%k,x+.72,Y,3.75,-pi/2); t.P('super_beli%d'%k,x-.85,Y,3.75,pi/2); t.P('super_antre%d'%k,x-.85,Y,2.45,0)
    chiller(i,p,g,-2.4,-d/2+.55,0,12,MIN+['susu1l','air1500'],51,2.2)
    ids=[CAM,MI+SEM,SEM,RMH,RMH+SEH]
    for k in range(5): rak(i,p,-6.6+k*2.35,-2.1,pi/2,6.2,1.75,ids[k],60+k,5,True,'cat_merah')
    rak(i,p,-w/2+.17,-1.9,pi/2,7.5,2.2,SEM+MI,71,5,False,'cat_merah')
    # beras bertumpuk dan promosi ujung lorong
    for k in range(3):
        for j in range(3): p.push((-9.9+k*.34,Y+j*.12,2.4),(-pi/2+.0,0,0)); pk(p,'beras5',0,0,0); p.pop()
    i.collide(-10.2,2.0,-9,2.6,0,.6)
    # pulau buah dan sayur
    for k,(x,z,it) in enumerate(((6.6,1.6,[('jeruk_buah',.05),('apel',.045),('alpukat',.055)]),(6.6,-1.2,[('pisang',.04),('jambu',.055),('naga',.065)]),(9.0,-4.9,[('cabai',.035),('tomat',.042),('wortel',.04),('sayur_muda',.075),('kentang',.05)]))):
        L=2.6 if k<2 else 2.8; i.push((x,Y,z)); i.box(-L/2,0,-.6,L/2,.62,.6,'papan',.01,True); r=random.Random(k); n=len(it)
        for q,(mt,rr) in enumerate(it):
            a=-L/2+L*q/n+.03; c=a+L/n-.06; i.box(a,.62,-.56,c,.7,.56,'papan_gelap'); 
            for ly in range(2):
                nx=int((c-a-.06)/(rr*2))-ly; nz=int(1.04/(rr*2))-ly
                for u in range(max(1,nx)):
                    for v in range(max(1,nz)): i.ball((a+c)/2+(u-(nx-1)/2)*rr*2,.7+rr*.9+ly*rr*1.5,(v-(nz-1)/2)*rr*2,(rr,rr*.95,rr),mt,7,4)
            i.box((a+c)/2-.09,.72,.57,(a+c)/2+.09,.84,.585,'cat_merah'); i.box((a+c)/2-.08,.73,.585,(a+c)/2+.08,.83,.59,'kertas')
        i.pop()
    # etalase daging dan ikan
    ys=etalase(i,g,8.9,-1.0,-pi/2,3.0,1.15,'cat_merah',.8,1); i.push((8.9,Y+ys[0],-1.0),(0,-pi/2,0)); i.box(-1.45,0,-.36,1.45,.03,.34,'es',skip='B'); [i.ball(-1.3+.2*a_,.06,-.18+b_*.22,(.08,.035,.07),['daging','daging','ayam'][b_%3],8,4) for a_ in range(6) for b_ in range(3)]; [i.ball(.15+.3*a_,.05,-.2+b_*.2,(.14,.04,.045),['ikan_perak','ikan_merah'][a_%2],9,5) for a_ in range(4) for b_ in range(3)]; i.pop()
    for k,(n_,x,z) in enumerate((('SEGAR',7,3.0),('MINUM',-2.4,-5.4))): i.box(x-1.2,3.2,z-.02,x+1.2,3.75,z+.02,'cat_merah',.01); i.sign(x-1.15,3.23,z+.024,x+1.15,3.72,'papan_'+n_.lower())
    for k,(x,z,ry) in enumerate(((-7.75,-1,pi/2),(-7.8,-3.6,-pi/2),(-5.4,-.4,pi/2),(-5.4,-3.5,-pi/2),(-3.05,-1.4,pi/2),(-3.1,-4,-pi/2),(-.7,-.6,pi/2),(1.6,-2.4,-pi/2),(5.0,1.6,pi/2),(6.6,-2.5,0),(6.6,.3,0),(8.9,-3.6,pi),(-4,-5.7,pi),(0,-5.7,pi),(8.0,-.9,pi/2),(8.2,1.7,-pi/2))): t.P('super_rak%d'%k,x,Y,z,ry)
    t.P('super_daging',9.75,Y,-1.0,-pi/2); t.P('super_stok',3.7,Y,-3.4,-pi/2); t.P('super_satpam',2.6,Y,5.9,0); t.P('super_sapu',4.6,Y,3.6,-pi/2); t.P('super_beli',.9,Y,4.2,-pi/2); t.P('super_pintu',0,0,f+2.3,pi); [t.P('lampu_super%d'%k,x,4.2,z) for k,(x,z) in enumerate(((-6,2),(3,2),(-3,-3),(7,-2)))]
    D=geser('super',t,0,f,3.2,2.55); t.off(e,i,p,g); return [e,i],[p,g],D
def karaoke(cx,cz):
    e,i,g=M('ext_karaoke'),M('int_karaoke'),M('kaca_karaoke'); w,d,H=20,14,3.7; f=d/2; t=T(cx,cz); t.on(e,i,g); B='panel_hitam'; NU='neon_ungu'; Dn=[]
    e.box(-w/2-.15,-.05,-d/2-.1,w/2+.15,Y,f+1.6,'granit',.012,mats={'T':'lantai_hitam'}); t.F(-w/2-.15,-d/2-.1,w/2+.15,f+1.6,Y); e.box(-2.6,-.05,f+1.6,2.6,.08,f+2.1,'granit',.01); t.F(-2.6,f+1.6,2.6,f+2.1,.08); i.box(-w/2+.1,Y-.02,-1.6,w/2-.1,Y+.006,f-.02,'lantai_hitam',skip='BNSEW')
    e.push((0,Y,0)); I='panel_hitam'; wall(e,'x',-d/2,-w/2,w/2,7.4,.2,(B,I)); wall(e,'z',-w/2,-d/2,f,7.4,.2,(B,I)); wall(e,'z',w/2,-d/2,f,7.4,.2,(I,B)); e.box(-w/2,H,-d/2,w/2,H+.06,f,'plafon_hitam'); e.box(-w/2,7.3,-d/2,w/2,7.4,f,'beton')
    wall(e,'x',f,-w/2,w/2,7.4,.24,(I,B),[(-1.5,1.5,0,2.6)]); e.pop()
    # muka: bilah tegak, alur neon, kanopi
    for s in(-1,1):
        for k in range(22): u=s*(3.4+k*.3); e.box(u-.05,Y,f+.12,u+.05,7.2,f+.3,'cat_hitam')
        for u in(3.05,10.0): e.box(s*u-.035,Y,f+.2,s*u+.035,7.3,f+.32,NU)
        for yy in(3.6,5.5): e.box(s*3.3,yy,f+.3,s*9.9,yy+.05,f+.34,NU)
        for k in range(8): h=[.5,1.1,.8,1.6,1.3,.7,1.0,.4][k]; u=s*(5.0+k*.42); e.box(u-.1,4.55-h/2,f+.3,u+.1,4.55+h/2,f+.35,['neon_pink',NU][k%2])
        e.push((s*7.4,Y,f+.32)); e.box(-1.0,.7,0,1.0,2.7,.05,'emas',.01); e.sign(-.95,.75,.054,.95,2.65,'poster_karaoke'); e.pop()
    e.box(-3.0,3.05,f+.12,3.0,3.45,f+2.2,'cat_hitam',.03); e.box(-3.02,3.2,f+2.2,3.02,3.27,f+2.22,NU); e.box(-2.8,3.03,f+.2,2.8,3.05,f+2.1,'plafon_hitam'); [e.box(-2+k*1.0-.06,3.02,f+1.1,-2+k*1.0+.06,3.032,f+1.22,'led_hangat') for k in range(5)]
    for u in(-2.8,2.8): e.box(u-.07,Y,f+1.95,u+.07,3.05,f+2.09,'emas',.01,True)
    e.box(-2.9,3.9,f+.12,2.9,6.9,f+.3,'cat_hitam',.03); e.sign(-2.8,3.95,f+.306,2.8,6.85,'sign_karaoke')
    e.box(-1.1,Y+.001,f+.15,1.1,Y+.012,f+1.55,'karpet_merah')
    for s in(-1,1):
        for k in range(3): x=s*(4.2+k*2.1); e.box(x-.7,Y,f+.65,x+.7,Y+.5,f+1.2,'granit',.02,True); e.box(x-.62,Y+.48,f+.72,x+.62,Y+.51,f+1.13,'tanah'); [plant(e,x-.45+q*.3,Y+.5,f+.92,.62,n=7) for q in range(4)]; e.box(x-.7,Y+.05,f+1.2,x+.7,Y+.08,f+1.21,'led_hangat')
        for k in range(2): x,z=s*1.5,f+.5+k*1.0; e.push((x,Y,z)); e.lathe([(0,0),(.15,0),(.15,.03),(.025,.05),(.025,.9),(.05,.92),(.05,.97),(0,1)],'emas',12); e.pop()
        e.tube([(s*1.5,Y+.9,f+.5),(s*1.5,Y+.68,f+.8),(s*1.5,Y+.64,f+1.0),(s*1.5,Y+.68,f+1.2),(s*1.5,Y+.9,f+1.5)],.025,'karpet_merah',7); e.collide(s*1.5-.08,f+.4,s*1.5+.08,f+1.6,0,1)
    # lobi: z -1.5..7
    i.push((0,Y,0)); 
    for k in range(4): xa=-w/2+.1+k*4.95; i.box(xa+.6,H-.02,-.6,xa+4.3,H-.005,-.52,NU); i.box(xa+.6,H-.02,5.6,xa+4.3,H-.005,5.68,NU)
    for u in(-8.6,8.6): i.box(u-.04,H-.02,-.6,u+.04,H-.005,5.6,NU)
    for R_,yy in((1.15,2.95),(.8,2.7),(.5,2.5)): i.torus_at(0,yy,3.0,R_,.03,'emas'); i.torus_at(0,yy-.025,3.0,R_,.018,'led_hangat')
    [i.tube([(math.cos(a_)*1.1,H,3+math.sin(a_)*1.1),(math.cos(a_)*1.1,2.95,3+math.sin(a_)*1.1)],.004,'emas',4) for a_ in(0,2.1,4.2)]
    # resepsionis di kiri
    i.push((-7.6,0,2.6),(0,pi/2,0)); i.box(-2.1,0,-.3,2.1,1.06,.34,'marmer_hitam',.02,True); i.box(-2.2,1.06,-.36,2.2,1.12,.42,'marmer_hitam',.01); i.box(-2.05,.06,.34,2.05,.1,.36,NU); i.box(-2.05,.98,.34,2.05,1.0,.36,'emas'); i.sign(-.95,.4,.346,.95,.74,'sign_resepsionis'); kasir(i,-.7,1.12,-.02,pi); kasir(i,.9,1.12,-.02,pi); i.push((1.75,1.12,.1)); i.lathe([(0,0),(.07,0),(.09,.16),(.06,.2),(0,.2)],'keramik_kloset',12); i.pop(); i.pop(); random.seed(5); plant(i,-7.5,1.3,.85,.42,n=9)
    i.box(-w/2+.1,.5,.9,-w/2+.16,3.2,4.3,'marmer_hitam'); i.face([(-w/2+.165,1.5,3.9),(-w/2+.165,1.5,1.3),(-w/2+.165,2.9,1.3),(-w/2+.165,2.9,3.9)],[(0,0),(1,0),(1,1),(0,1)],'sign_karaoke2')
    # meja operator di kanan
    i.push((7.9,0,1.6),(0,-pi/2,0)); i.box(-1.6,0,-.2,1.6,.76,.36,'cat_hitam',.02,True); i.box(-1.65,.76,-.36,1.65,.8,.42,'marmer_hitam',.01); i.box(-1.55,.06,.36,1.55,.1,.375,'neon_biru')
    for k in range(3): i.push((-1.0+k*.95,.8,.12)); i.box(-.05,0,-.05,.05,.16,.03,'cat_hitam'); i.box(-.4,.14,-.02,.4,.62,.02,'cat_hitam',.008); q=[(.38,.17,-.022),(-.38,.17,-.022),(-.38,.59,-.022),(.38,.59,-.022)]; i.face(q,[(0,0),(1,0),(1,1),(0,1)],'layar_mixer'); i.pop()
    i.box(-.55,.8,-.32,.55,.86,-.06,'baja_gelap',.01); [i.box(-.5+k*.085,.86,-.28+.08*(k%3),-.47+k*.085,.885,-.25+.08*(k%3),['plastik_merah','putih','neon_biru'][k%3]) for k in range(12)]; i.pop()
    i.box(9.25,0,3.6,9.85,1.9,4.4,'cat_hitam',.02,True); [i.box(9.24,.2+k*.28,3.68,9.25,.38+k*.28,4.32,'layar_mixer' if k%2 else 'baja_gelap') for k in range(6)]
    i.pop(); sofa(i,5.6,5.9,pi,2.6); sofa(i,-4.7,5.95,pi,2.6); [ (i.push((x,Y,4.7)),i.box(-.55,.3,-.3,.55,.36,.3,'marmer_hitam',.01),i.box(-.5,.27,-.25,.5,.3,.25,NU),i.box(-.4,0,-.2,.4,.27,.2,'cat_hitam',.01),i.collide(-.55,-.3,.55,.3,0,.4),i.pop()) for x in(5.6,-4.7)]
    tanaman(i,8.9,6.2,1.1,Y,'granit'); tanaman(i,-8.9,6.2,1.1,Y,'granit')
    # empat ruang VIP di belakang lobi: lebar 4.95, z -7..-1.5
    for k in range(4):
        xc=-7.425+k*4.95; a,c=xc-2.475,xc+2.475; dr=(xc+.9,xc+1.95); i.push((0,Y,0)); cw=['panel_hitam','panel_marun','panel_biru','panel_hitam'][k]
        wall(i,'x',-1.5,a+(.1 if k==0 else 0),c-(.1 if k==3 else 0),H,.14,(cw,'panel_hitam'),[(dr[0],dr[1],0,2.25)])
        if k<3: wall(i,'z',c,-d/2+.1,-1.5,H,.12,(cw,['panel_hitam','panel_marun','panel_biru','panel_hitam'][k+1]))
        i.box(a+.08,Y*-.0-.001,-d/2+.1,c-.06,.012,-1.57,'karpet_ruang',skip='BNSEW'); i.box(a+.08,H-.05,-d/2+.1,c-.06,H-.03,-1.6,'langit_bintang',skip='TNSEW')
        frame(i,'x',-1.5,dr[0]-.04,dr[1]+.04,0,2.3,.2,'cat_hitam',.06,True); i.box(dr[0]-.16,.1,-1.42,dr[0]-.12,2.6,-1.405,['neon_ungu','neon_pink','neon_biru','led_hangat'][k]); i.box(xc-1.3,1.25,-1.425,xc-.1,2.1,-1.405,'cat_hitam',.01); i.sign(xc-1.24,1.29,-1.4,xc-.16,2.06,'vip%d'%(k+1))
        nm=['neon_ungu','neon_pink','neon_biru','led_hangat'][k]
        for zz in(-d/2+.14,-1.62): i.box(a+.12,H-.12,zz-.02,c-.12,H-.08,zz+.02,nm)
        i.box(a+.1,H-.12,-d/2+.12,a+.14,H-.08,-1.6,nm); i.box(c-.12,H-.12,-d/2+.12,c-.08,H-.08,-1.6,nm)
        for j in range(5): i.box(a+.55+j*.85,.9,-d/2+.1,a+1.3+j*.85,2.7,-d/2+.15,['busa_ungu','busa_marun','busa_biru','busa_cokelat'][k],.03)
        i.pop(); sofa(i,xc-.1,-d/2+.62,0,4.0); sofa(i,a+.62,-3.9,pi/2,2.3)
        for zz in(-5.0,): i.push((xc-.05,Y,zz)); i.box(-.95,.36,-.36,.95,.42,.36,'marmer_hitam',.012); i.box(-.9,.33,-.32,.9,.36,.32,nm); i.box(-.7,0,-.22,.7,.33,.22,'cat_hitam',.01); i.collide(-.95,-.36,.95,.36,0,.42); i.push((.35,.42,.12),(0,.4,0)); i.push((0,.03,0),(pi/2,0,0)); i.cyl(0,-.1,0,.018,.16,'cat_hitam',8); i.ball(0,.1,0,.034,'krom',9,6); i.pop(); i.pop(); i.push((-.45,.42,-.1)); i.lathe([(0,0),(.11,0),(.14,.04),(.12,.05),(0,.03)],'keramik_kloset',14); [i.ball(.045*math.cos(q),.07,.045*math.sin(q),.034,['apel','jeruk_buah','jambu'][q%3],7,5) for q in range(5)]; i.pop(); i.pop()
        # layar di dinding kanan, pengeras suara, tablet lagu
        i.push((c-.1,Y,-4.15),(0,-pi/2,0)); i.box(-1.05,1.05,-.02,1.05,2.3,.05,'cat_hitam',.015); i.sign(-1.0,1.1,.054,1.0,2.25,'layar_karaoke'); i.box(-1.15,.0,-.02,1.15,.5,.34,'cat_hitam',.02); i.box(-1.1,.06,.34,1.1,.09,.35,nm)
        for s in(-1,1): i.box(s*1.42-.2,.0,-.02,s*1.42+.2,1.15,.32,'cat_hitam',.02); [(i.push((s*1.42,yy,.325),(pi/2,0,0)),i.lathe([(0,.0),(rr*.4,.01),(rr*.9,-.02),(rr,.012)][::-1],'baja_gelap',14),i.pop()) for yy,rr in((.32,.15),(.68,.13),(.96,.06))]
        i.collide(-1.62,-.05,1.62,.36,0,2.3); i.pop()
        i.push((c-.55,Y,-6.0)); i.cyl(0,0,0,.14,.02,'cat_hitam',12); i.cyl(0,0,0,.018,1.0,'krom',7); i.push((0,1.05,0),(-.5,-pi/2-.4,0)); i.box(-.16,-.11,-.012,.16,.11,.012,'cat_hitam',.006); i.sign(-.145,-.095,.014,.145,.095,'layar_lagu'); i.pop(); i.collide(-.14,-.14,.14,.14,0,1.1); i.pop()
        i.box(xc-1.7,Y+2.95,-1.98,xc-.6,Y+3.25,-1.62,'putih',.03)
        Dn.append(ayun('vip%d'%(k+1),t,dr[0],-1.5,1.05,2.25)); n='kar%d_'%(k+1)
        t.P(n+'pintu',(dr[0]+dr[1])/2,Y,-.6,pi); t.P(n+'masuk',(dr[0]+dr[1])/2,Y,-2.3,pi); t.P(n+'duduk1',xc-.95,Y,-d/2+.62,0); t.P(n+'duduk2',xc-.1,Y,-d/2+.62,0); t.P(n+'duduk3',xc+.75,Y,-d/2+.62,0); t.P(n+'duduk4',a+.62,Y,-3.9,pi/2); t.P(n+'nyanyi',xc+.55,Y,-3.5,pi/2-.35); t.P(n+'temani',xc-.35,Y,-3.0,pi/2-.1); t.P(n+'pesan',(dr[0]+dr[1])/2-.7,Y,-2.6,-2.6); t.P(n+'layar',c-.1,Y+1.7,-4.15,-pi/2); t.P('lampu_kar%d'%(k+1),xc,3.2,-4.3)
    t.P('kar_resepsi',-8.5,Y,3.3,pi/2); t.P('kar_resepsi2',-8.5,Y,1.7,pi/2); t.P('kar_tamu',-6.45,Y,3.3,-pi/2); t.P('kar_tamu2',-6.45,Y,1.8,-pi/2); t.P('kar_operator',8.65,Y,1.6,-pi/2); t.P('kar_satpam',1.95,Y,f+.75,0); t.P('kar_satpam2',2.1,Y,5.9,pi+.5); [t.P('kar_lc%d'%(k+1),x,Y,z,r_) for k,(x,z,r_) in enumerate(((-2.3,.55,.35),(-1.2,.35,.1),(-.1,.55,-.2)))]; t.P('kar_manajer',3.3,Y,1.2,-.6); t.P('kar_manajer2',6.2,Y,3.0,pi/2)
    for k,(x,z,r_) in enumerate(((4.9,5.9,pi),(6.3,5.9,pi),(-5.4,5.95,pi),(-4.0,5.95,pi))): t.P('kar_sofa%d'%k,x,Y,z,r_)
    t.P('kar_pintu',0,0,f+3,pi); t.P('lampu_kar_lobi',0,3.3,3.0); t.P('lampu_kar_a',-6.5,3.2,2.6); t.P('lampu_kar_b',6.8,3.2,2.2); t.P('lampu_kar_luar',0,2.9,f+1.2)
    Dn+=geser('karaoke',t,0,f,3.0,2.6,'emas'); t.off(e,i,g); return [e,i],[g],Dn
reset(); A,N,D=[],[],[]
for a,n,dd in(minimarket('alfa',-63,-12.75,('cat_merah','plastik_kuning'),'cat_merah',False),minimarket('indo',-76.5,-12.75,('logam_biru','plastik_kuning'),'logam_biru',True),supermarket(-96,-15),karaoke(-119.5,-15)): A+=a; N+=n; D+=dd
o=[m.build() for m in A]; n=[m.build() for m in N if m.v]; bake_ao(o,'barat',2048,1.4,16); export('barat',o+n+D); save_data('barat')
