# ---------------------------------------------------------------- pabrik, perkantoran, dan kendaraan besar (dijalankan dari build_kit.py)
def tangki(m,x,z,r,h,mt='baja',y=0,kaki=.6,merek=None,col=True):
    m.push((x,y,z)); [m.cyl(r*.75*math.cos(a),0,r*.75*math.sin(a),.07,kaki+.1,'baja_gelap',8) for a in(.8,2.4,3.9,5.5)]; m.push((0,kaki,0)); m.lathe([(0,-.25*r),(r*.6,-.12*r),(r,.1),(r,h),(r*.8,h+.18*r),(0,h+.32*r)],mt,22); [m.lathe([(r+.01,q),(r+.04,q+.03),(r+.01,q+.06)],mt,22) for q in(h*.3,h*.65)]; m.cyl(0,h+.28*r,0,.12,.3,mt,10); m.pop(); m.box(r-.02,kaki+h*.35,-.28,r+.1,kaki+h*.35+.6,.28,'baja_gelap',.05)
    if merek: m.box(-r*.8,kaki+h*.52,r*.93,r*.8,kaki+h*.52+r*.9,r+.03,'plastik_putih',.02); m.sign(-r*.76,kaki+h*.53,r+.036,r*.76,kaki+h*.53+r*.84,merek)
    if col: m.collide(-r,-r,r,r,0,h)
    m.pop()
def panelmesin(k,x,z,ry): m=k.i; m.push((x,Y,z),(0,ry,0)); m.box(-.35,0,-.25,.35,1.1,.25,'baja',.02); m.push((0,1.1,0),(-.5,0,0)); m.box(-.35,-.02,-.3,.35,.35,-.2,'baja_gelap',.02); m.pop(); m.sign(-.28,.75,.256,.28,1.05,'layar_mesin'); [m.box(-.24+.12*j,.55,.25,-.18+.12*j,.61,.27,['plastik_merah','plastik_hijau','plastik_kuning'][j%3]) for j in range(5)]; m.collide(-.35,-.25,.35,.25,0,1.3); m.pop()
def pabrik(id_,lis,dind,krat_,tk,gambar=None,silo=3):
    """pabrik lengkap: lobi, lini produksi, laboratorium, gudang barang jadi, dok muat, gerbang, silo"""
    k=K(id_); e,i,g=k.e,k.i,k.g; w,d,H=32,20,7; f=d/2; e.box(-w/2-.1,-.05,-f-.1,w/2+.1,Y,f+.1,'beton',.01); k.F(-w/2-.1,-f-.1,w/2+.1,f+.1,Y); e.box(-13.2,-.05,f+.1,-4.8,Y,f+2,'beton',.01,mats={'T':'tegel'}); k.F(-13.2,f+.1,-4.8,f+2,Y); i.box(-w/2+.1,Y-.01,-f+.1,w/2-.1,Y+.008,f-.05,'lantai_epoksi',skip='BNSEW')
    e.push((0,Y,0)); wall(e,'x',f,-w/2,w/2,H,.22,('seng_putih',dind),[(-10.2,-7.8,0,2.6),(-12.8,-10.6,.4,2.6),(-7.4,-5.2,.4,2.6),(7,11.6,0,4.2)]); wall(e,'x',-f,-w/2,w/2,H,.22,(dind,'seng_putih')); wall(e,'z',-w/2,-f,f,H,.22,(dind,'seng_putih'),[(j-1.6,j+1.6,4.6,5.5) for j in(-6,0,6)]); wall(e,'z',w/2,-f,f,H,.22,('seng_putih',dind),[(j-1.6,j+1.6,4.6,5.5) for j in(-6,0,6)]); gable_rata(e,w,d,H)
    [window(e,'z',s*w/2,j-1.6,j+1.6,4.6,5.5,.3,'baja_gelap',3) for s in(-1,1) for j in(-6,0,6)]; [kaca(e,g,a,c,f,.4,2.6,2) for a,c in((-12.8,-10.6),(-7.4,-5.2))]; [e.box(a-.05,0,f-.13,a+.05,2.65,f+.13,'baja_gelap') for a in(-10.2,-7.8)]; e.box(-13.4,2.75,f+.05,-4.6,3.1,f+2.1,lis,.03); [e.box(x-.1,0,f+1.8,x+.1,2.8,f+2,'baja',.01,True) for x in(-13,-5)]
    e.box(5.6,4.4,f+.05,13,4.7,f+4.4,lis,.03); [e.box(x-.12,0,f+4,x+.12,4.4,f+4.24,'cat_biru',.01,True) for x in(5.8,12.8)]; e.box(6.95,4.2,f-.16,11.65,4.35,f+.16,'plastik_kuning'); e.box(-w/2-.05,5.9,f+.12,w/2+.05,6.15,f+.18,lis)
    e.sign(-5.2,3.4,f+.13,4.2,5.75,'sign_'+id_)
    if gambar: e.sign(-15.4,3.35,f+.13,-6.2,5.75,gambar)
    e.pop()
    # lobi 9x5 di kiri depan
    P_=('plester_putih','plester_putih'); i.push((0,Y,0)); wall(i,'x',4.4,-w/2+.1,-3.4,3.1,.12,P_,[(-5.6,-4.4,0,2.3),(-13.6,-8.6,.9,2.4)]); wall(i,'z',-3.4,4.4,f-.1,3.1,.12,P_); g.box(-13.6,.9,4.39,-8.6,2.4,4.41,'kaca'); i.box(-w/2+.1,3.1,4.4,-3.4,3.16,f-.1,'plafon'); i.pop(); i.box(-w/2+.15,Y,4.5,-3.5,Y+.015,f-.12,'keramik'); loket(k,-11.4,6.5,3.2,1,lis,antre=True); i.sign(-13.4,Y+2.45,4.47,-9.4,Y+3.02,'sign_'+id_+'_l'); tunggu(k,-6,8.9,pi,3,0); lemari(i,-15.6,7.4,pi/2,1.8); k.P('lampu0',-9,Y+3,7.4)
    # lini: tangki, pengisi, ban berjalan
    for j,x in enumerate((-13.4,-10.2,-7)): tangki(i,x,-7.4,1.25,3.2,tk,Y)
    [i.tube([(x,Y+4.3,-7.4),(x,Y+5.0,-7.4),(x+3.2 if x<-7 else -3.8,Y+5.0,-7.4)],.07,'baja',8) for x in(-13.4,-10.2,-7)]; i.tube([(-3.8,Y+5,-7.4),(-3.8,Y+5,-3),(-3.8,Y+2.3,-3)],.07,'baja',8); i.push((-3.8,Y,-3)); i.box(-1,0,-.8,1,.85,.8,'baja',.03); i.box(-1,1.45,-.8,1,2.3,.8,'baja',.03); [i.box(a-.05,.85,c-.05,a+.05,1.45,c+.05,'baja_gelap') for a in(-.9,.9) for c in(-.7,.7)]; [i.cyl(-.8+.2*q,1.25,0,.03,.2,'krom',8) for q in range(9)]; i.box(-.6,1.6,.8,.6,2.1,.82,lis); i.collide(-1,-.8,1,.8,0,2.3); i.pop()
    i.box(-14.5,Y+.78,-3.22,6.5,Y+.84,-2.78,'karet',.0); [i.box(-14.5,Y+.8,z-.03,6.5,Y+.92,z+.03,'baja') for z in(-3.26,-2.74)]; [i.box(x-.04,Y,z-.04,x+.04,Y+.8,z+.04,'baja') for x in range(-14,7,2) for z in(-3.2,-2.8)]; i.collide(-14.5,-3.3,6.5,-2.7,0,1); k.P('lini0',-14.4,Y+.845,-3,0); k.P('lini1',6.4,Y+.845,-3,0); i.box(1.4,Y+.8,-3.5,2.8,Y+1.9,-2.5,'baja',.03); i.sign(1.6,Y+1.2,-2.49,2.6,Y+1.75,'layar_mesin'); i.push((-9.4,Y,-3)); i.box(-.7,.8,-.55,.7,1.7,.55,'kaca_buram'); i.box(-.75,1.7,-.6,.75,1.8,.6,lis); i.pop()
    panelmesin(k,-11.6,-5.2,0); panelmesin(k,-.4,-5.4,0)
    k.P('op0',-11.6,Y,-4.6,pi); k.P('op1',-7,Y,-2.1,pi); k.P('op2',-.4,Y,-4.8,pi); k.P('op3',4,Y,-2.1,pi); k.P('ambil',7.2,Y,-3,-pi/2)
    # laboratorium kecil
    i.push((0,Y,0)); wall(i,'z',-10.4,-1.0,4.4,3,.1,P_,[(.4,1.5,0,2.2),(2.2,4,.9,2.4)]); wall(i,'x',-1.0,-w/2+.1,-10.4,3,.1,P_,[(-15,-11.6,.9,2.4)]); i.pop(); i.box(-15.7,Y,.2,-15,Y+.9,3.8,'putih',.01,True); [i.lathe_at if False else i.cyl(-15.35,Y+.9,.6+.35*q,.05,.16+.04*(q%3),['kaca_bening','air','kaca_merah'][q%3],8,.03) for q in range(8)]; k.P('lab',-14.4,Y,2,-pi/2); i.sign(-15.88+.0,0,0,-15.88,0,'sign_lab') if False else None
    # gudang barang jadi di kanan
    rakgudang(k,14.6,-3.4,-pi/2,12,isi=(krat_,krat_,'kardus'),seed=2); rakgudang(k,11.0,-8.6,0,6,isi=(krat_,krat_),seed=4); [palet(i,x,Y,z,krat_,2,3,2) for x,z in((10.8,-5.0),(10.8,-2.6),(8.4,.8),(10.8,.8),(8.4,3.2))]; k.P('taruh0',9.5,Y,-5.0,pi/2); k.P('taruh1',9.5,Y,-2.6,pi/2); k.P('taruh2',7.0,Y,.8,pi/2); k.P('taruh3',7.0,Y,3.2,pi/2); k.P('gudang',12.4,Y,-1,pi/2); k.P('dok',9.3,Y,7.6,0); k.P('truk',9.3,0,f+5.4,pi)
    [i.box(x-.9,Y+H-.5,z-.12,x+.9,Y+H-.42,z+.12,'led_putih') for x in(-12,-4,4,12) for z in(-6,0)]; [k.P('lampu%d'%(j+1),x,Y+5.8,z) for j,(x,z) in enumerate(((-9,-4),(2,-4),(11,-2)))]
    # silo luar dan pipa
    for j in range(silo): tangki(e,w/2+2.6,-7.6+j*3.9,1.6,6.2,'baja',0,1.2,'sign_'+id_+'_t' if j<2 else None)
    e.tube([(w/2+2.6,9,-7.6),(w/2+2.6,9,.2)],.12,lis,8); e.tube([(w/2+.2,6.4,-3.7),(w/2+2.6,9,-3.7)],.1,lis,8); 
    if silo>3 or id_=='kriim': [(e.cyl(x,0,-f-2.4,.55,15,'plester_putih',16,.4),[e.cyl(x,q,-f-2.4,.52-.0,.9,'cat_merah',16) for q in(12.4,)],e.collide(x-.5,-f-2.9,x+.5,-f-1.9,0,6)) for x in(-8,3)]
    # papan gerbang batu dan pos satpam
    zg=f+12; e.box(-14.5,0,zg-.35,-7.5,2.5,zg+.35,'batu_alam',.03,True); e.box(-14.1,.45,zg+.35,-7.9,2.25,zg+.4,'cat_hitam',.02); e.sign(-14.0,.5,zg+.41,-8.0,2.2,'sign_'+id_+'_g'); e.box(-4.4,-.02,zg-3.4,-2.2,Y,zg-1.2,'beton'); [e.box(a-.05,0,c-.05,a+.05,2.6,c+.05,'baja',.0,True) for a in(-4.3,-2.3) for c in(zg-3.3,zg-1.3)]; [e.box(-4.3,0,c-.04,-2.3,1.0,c+.04,'plester_putih',0,True) for c in(zg-3.3,)]; e.box(-4.7,2.6,zg-3.7,-1.9,2.75,zg-.9,lis,.02); k.P('satpam',-1.6,0,zg-1.4,0); k.P('pintu',-9,Y,f+1.2,0); k.P('dalam',-9,Y,f-1,pi)
    # pagar depan
    def pagar_(a,c):
        n=int((c-a)/.22); [e.box(a+(c-a)*q/n-.015,.1,zg-.015,a+(c-a)*q/n+.015,2.0,zg+.015,'cat_hitam') for q in range(n+1)]; [e.box(a,yy,zg-.02,c,yy+.05,zg+.02,'cat_hitam') for yy in(.2,1.8)]; e.collide(a,zg-.1,c,zg+.1,0,2)
    pagar_(-w/2-1,-14.6); pagar_(-7.4,-4.6); pagar_(12.4,w/2+4.6); [e.box(x-.35,0,zg-.35,x+.35,2.4,zg+.35,'batu_alam',.02,True) for x in(-4.6,12.4)]
    k.done(-w/2-1,-f-3,w/2+4.6,zg+.5,[-w/2+.1,-f+.1,w/2-.1,f-.1],6.8)
def perkantoran():
    k=K('perkantoran'); f=gedung(k,16,10,3.5,4,atap='datar',sign='sign_perkantoran',sw=7,sh=1.0,kacaan=True,Kd='panel_putih',lis='panel_biru',pintu=2.6); i=k.i; loket(k,0,-1.4,4.2,2,'kayu_gelap'); i.box(-2.8,Y,-3.2,2.8,Y+2.8,-3.1,'panel_biru'); i.sign(-2.4,Y+1.5,-3.09,2.4,Y+2.4,'sign_perkantoran'); tunggu(k,-6.6,1.6,pi/2,4,0,'kulit_hitam'); tunggu(k,6.6,1.6,-pi/2,4,4,'kulit_hitam'); mejakerja(k,-5.6,-3.4,0,'kayu_muda','meja0'); mejakerja(k,5.6,-3.4,0,'kayu_muda','meja1'); k.done(-8.2,-5.2,8.2,6.8,[-7.9,-4.9,7.9,4.9],3.5)
def roda_(m,x,z,r=.46,w=.28): m.push((x,r,z),(0,0,pi/2)); m.lathe([(0,-w/2),(r*.6,-w/2),(r,-w/2+.02),(r,w/2-.02),(r*.6,w/2),(0,w/2)],'karet',18); m.lathe([(r*.55,w/2+.004),(0,w/2+.03)],'baja',12); m.lathe([(0,-w/2-.03),(r*.55,-w/2-.004)],'baja',12); m.pop()
def kendaraan_besar():
    def catat(id_,m): o=m.build(); OBJ.append(o)
    # truk boks: kabin putih, boks bermerek; muka +z
    for id_,mt in(('oxywater','sign_truk_oxywater'),('cimory','sign_truk_cimory'),('kriim','sign_truk_kriim'),('umum',None)):
        m=M('truk_'+id_); m.box(-1.1,.55,2.0,1.1,1.5,4.0,'plastik_putih',.08); m.box(-1.05,1.5,2.05,1.05,2.6,3.75,'plastik_putih',.1); m.box(-.98,1.6,3.6,.98,2.35,3.79,'kaca_mobil',.03); [m.box(s*1.04-.02,1.62,2.5,s*1.04+.03,2.3,3.5,'kaca_mobil',.01) for s in(-1,1)]; m.box(-1.0,.6,4.0,1.0,.95,4.06,'cat_hitam',.02); [m.box(s*.8-.18,.98,3.98,s*.8+.18,1.22,4.05,'lampu_mobil',.02) for s in(-1,1)]; m.box(-.24,.65,4.06,.24,.8,4.07,'plat'); m.box(-.5,.4,-3.6,.5,.75,3,'baja_gelap'); m.box(-1.2,.85,-3.8,1.2,3.3,1.85,'plastik_putih',.03); [m.box(s*.9-.15,.6,-3.84,s*.9+.15,.78,-3.78,'lampu_rem') for s in(-1,1)]
        for s in(-1,1):
            q=[(s*1.205,1.15,1.7),(s*1.205,1.15,-3.6),(s*1.205,3.1,-3.6),(s*1.205,3.1,1.7)]
            if mt: m.face(q if s>0 else [q[1],q[0],q[3],q[2]],[(0,0),(1,0),(1,1),(0,1)],mt)
        [m.box(s*1.25-.06,1.9,3.5,s*1.25+.06,2.35,3.6,'cat_hitam',.02) for s in(-1,1)]; [roda_(m,s*.98,z) for s in(-1,1) for z in(3.0,-1.7,-2.7)]; catat(id_,m)
    m=M('bus'); m.box(-1.2,.45,-5.4,1.2,3.05,5.4,'plastik_putih',.12); m.box(-1.21,.46,-5.3,1.21,1.25,5.3,'cat_biru',.03); [m.box(s*1.19-.02,1.55,-5.0,s*1.19+.04,2.6,4.6,'kaca_mobil') for s in(-1,1)]; m.box(-1.08,1.3,5.3,1.08,2.75,5.43,'kaca_mobil',.03); m.box(-.7,2.78,5.36,.7,3.0,5.44,'cat_hitam'); m.sign(-.68,2.79,5.445,.68,2.99,'papan_bus'); [m.box(s*.9-.2,.65,5.36,s*.9+.2,.9,5.44,'lampu_mobil',.02) for s in(-1,1)]; [m.box(s*.95-.12,.8,-5.44,s*.95+.12,1.3,-5.38,'lampu_rem') for s in(-1,1)]; m.box(-.24,.5,5.43,.24,.64,5.45,'plat'); [m.box(1.2,.5,3.4,1.24,2.5,4.4,'kaca_buram')]; [roda_(m,s*1.05,z,.48) for s in(-1,1) for z in(3.0,-3.0)]; catat('bus',m)
    m=M('forklift'); m.box(-.5,.3,-1.0,.5,.95,.4,'plastik_kuning',.06); m.box(-.52,.3,-1.15,.52,1.1,-.75,'cat_hitam',.06); [m.box(s*.45-.03,.9,z-.03,s*.45+.03,2.1,z+.03,'cat_hitam') for s in(-1,1) for z in(-.7,.35)]; m.box(-.52,2.08,-.8,.52,2.13,.45,'cat_hitam',.01); m.box(-.24,.95,-.55,.24,1.05,-.1,'kulit_hitam',.03); m.box(-.24,1.0,-.62,.24,1.5,-.52,'kulit_hitam',.03); [m.box(s*.3-.05,.1,.55,s*.3+.05,2.5,.65,'baja_gelap') for s in(-1,1)]; [m.box(s*.24-.06,.14,.65,s*.24+.06,.19,1.7,'baja') for s in(-1,1)]; [roda_(m,s*.45,z,.24,.18) for s in(-1,1) for z in(-.75,.3)]; palet(m,0,.19,1.2,'kardus',2,2,2,.45,.4,False); catat('forklift',m)
    m=M('kereta')
    for q in range(3):
        z=-14+q*14; m.box(-1.45,.95,z-6.8,1.45,3.9,z+6.8,'plastik_putih',.14); m.box(-1.46,1.0,z-6.7,1.46,1.6,z+6.7,'cat_biru',.02); m.box(-1.465,1.6,z-6.7,1.465,1.72,z+6.7,'plastik_oranye',.0); [m.box(s*1.44-.02,2.0,z-6.2,s*1.44+.04,3.0,z+6.2,'kaca_mobil') for s in(-1,1)]; [m.box(-1.1,.35,z+a-1,1.1,.95,z+a+1,'baja_gelap',.02) for a in(-4.5,4.5)]; m.box(-.4,1,z+6.7,.4,3,z+7.3,'cat_hitam') if q<2 else None
    m.box(-1.1,2.1,20.7,1.1,3.2,20.86,'kaca_mobil',.02); [m.box(s*.9-.2,1.3,20.7,s*.9+.2,1.55,20.88,'lampu_mobil') for s in(-1,1)]; catat('kereta',m)
    for id_,mt,cap,h in(('oxywater','air','plastik_biru',.24),('cimory','susu','plastik_merah',.2),('kriim','kaca_cokelat','emas',.28)):
        m=M('botol_'+id_); m.lathe([(0,0),(.036,0),(.038,h*.62),(.016,h*.82),(.016,h*.92)],mt,10); m.lathe([(.039,h*.2),(.039,h*.5)],'label_'+id_,10); m.lathe([(.019,h*.9),(.019,h),(0,h+.002)],cap,10); catat('b',m)
def industri():
    pabrik('oxywater','cat_biru','seng_putih','krat_air','baja',None); pabrik('cimory','cat_biru','seng_putih','krat_susu','baja','mural_sapi'); pabrik('kriim','biru_tua','seng_putih','krat_kriim','baja',None,4); perkantoran(); kendaraan_besar()
