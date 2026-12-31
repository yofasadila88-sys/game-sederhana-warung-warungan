# ---------------------------------------------------------------- kawasan otomotif: dealer, modifikasi, dan perusahaan transportasi
def lift2(m,x,z,ry=0,y=Y,mt='cat_merah'):
    """lift dua tiang; mobil masuk dari +z"""
    m.push((x,y,z),(0,ry,0))
    for s in(-1,1): m.box(s*1.55-.14,0,-.16,s*1.55+.14,2.9,.16,mt,.02,True); m.box(s*1.55-.3,0,-.3,s*1.55+.3,.03,.3,'baja_gelap'); m.box(s*1.4-.08,.1,-.1,s*1.4+.08,.3,.1,'baja_gelap',.01); [m.tube([(s*1.4,.2,0),(s*.72,.2,q)],.035,'baja_gelap',6) for q in(-.8,.8)]
    m.box(-1.55,2.82,-.08,1.55,2.94,.08,mt,.01); m.pop()
def lacialat(m,x,z,ry=0,y=Y,mt='cat_merah'):
    m.push((x,y,z),(0,ry,0)); m.box(-.5,.1,-.24,.5,1.0,.24,mt,.02,True); [m.box(-.46,.16+q*.16,.24,.46,.29+q*.16,.252,'cat_marun' if mt=='cat_merah' else 'cat_hitam',.004) for q in range(5)]; [m.box(-.2,.215+q*.16,.252,.2,.235+q*.16,.27,'krom') for q in range(5)]; m.box(-.52,1.0,-.26,.52,1.03,.26,'karet',.006); [m.cyl(u,0,v,.06,.1,'karet',10) for u in(-.4,.4) for v in(-.16,.16)]
    m.box(-.3,1.03,-.1,.05,1.2,.08,'baja',.01); m.cyl(.25,1.03,0,.05,.22,'cat_biru',10); m.pop()
def ban_tumpuk(m,x,z,n=4,y=Y,r=.32): [m.lathe([(r*.62,y+q*.2,),(r*.96,y+q*.2),(r,y+q*.2+.04),(r,y+q*.2+.15),(r*.96,y+q*.2+.19),(r*.62,y+q*.2+.19)],'karet',18) if False else (m.push((x,y+q*.2,z)),m.lathe([(r*.6,0),(r*.95,0),(r,.04),(r,.15),(r*.95,.19),(r*.6,.19),(r*.6,0)],'karet',18),m.pop()) for q in range(n)]; m.collide(x-r,z-r,x+r,z+r,0,n*.2)
def rakcadang(m,x,z,ry,w,h=2.2,sd=1):
    """rak suku cadang: kotak, oli, filter"""
    m.push((x,Y,z),(0,ry,0)); r=random.Random(sd*31+7)
    for u in(-w/2,w/2): m.box(u-.03,0,-.22,u+.03,h,.22,'cat_biru')
    for q in range(4):
        yy=.12+q*(h-.2)/4; m.box(-w/2,yy,-.22,w/2,yy+.03,.22,'baja'); u=-w/2+.1
        while u<w/2-.24:
            if (q+sd)%3==0: m.cyl(u+.06,yy+.03,.05,.055,.24,r.choice(['cat_merah','cat_biru','plastik_kuning','cat_hijau']),10); u+=.14
            else: b_=r.uniform(.16,.3); m.box(u,yy+.03,-.16,u+b_,yy+.03+r.uniform(.14,.3),.16,r.choice(['kardus','kertas','cat_merah','cat_biru','plastik_putih']),.006); u+=b_+.03
    m.collide(-w/2,-.22,w/2,.22,0,h); m.pop()
def umbul(m,x,z,mk): m.cyl(x,0,z,.03,4.6,'baja',8); m.cyl(x,0,z,.24,.12,'beton',12); [m.push((x,0,z),(0,q,0)) or m.sign(.03,.95,.012,.86,4.55,'umbul_'+mk) or m.pop() for q in(0,pi)]; m.collide(x-.15,z-.15,x+.15,z+.15,0,3)
def mejasales(k,x,z,nm,mat='kayu_muda',ry=0): 
    m=k.i; meja(m,x,z,1.5,.8,.74,mat); kasir(m,x+.3,Y+.74,z-.08,pi+ry); m.box(x-.4,Y+.74,z-.1,x-.12,Y+.752,z+.24,'kertas'); s=1 if ry==0 else -1
    kursi(k.t,m,nm,x,z-.85*s,0 if s>0 else pi,'kulit_hitam'); kursi(k.t,m,nm+'_tamu0',x-.38,z+.85*s,pi if s>0 else 0,'kulit_hitam'); kursi(k.t,m,nm+'_tamu1',x+.38,z+.85*s,pi if s>0 else 0,'kulit_hitam')
def aula(k,x0,x1,z0,z1,H,W,lantai,bukaan,plf='plafon',bt=()):
    """aula sekat: dinding belakang dan samping penuh, muka diatur bukaan [(a,b,y0,y1,jenis)]"""
    e,i,g=k.e,k.i,k.g; e.box(x0-.2,-.05,z0-.2,x1+.2,Y,z1+.25,'beton',.012,mats={'T':'granit'}); k.F(x0-.2,z0-.2,x1+.2,z1+.25,Y); i.box(x0+.1,Y-.02,z0+.1,x1-.1,Y+.006,z1-.02,lantai,skip='BNSEW'); e.push((0,Y,0))
    wall(e,'x',z0,x0,x1,H,.22,(W,W)); wall(e,'z',x0,z0,z1,H,.22,(W,W)); wall(e,'z',x1,z0,z1,H,.22,(W,W)); wall(e,'x',z1,x0,x1,H,.22,(W,W),[(a,b,y0,y1) for a,b,y0,y1,j in bukaan])
    for a,b,y0,y1,j in bukaan:
        if j=='kaca': kaca(e,g,a,b,z1,y0,y1,max(1,round((b-a)/2.1)),'baja_gelap')
        elif j=='pintu': frame(e,'x',z1,a,b,y0,y1,.3,'baja_gelap',.1,True); [e.box((a if s<0 else b-.06),0,z1-1.2,(a+.06 if s<0 else b),y1-.1,z1-.1,'kaca_buram') for s in(-1,1)]
        elif j=='gulung': frame(e,'x',z1,a,b,y0,y1,.3,'baja_gelap',.09,True); e.box(a,y1-.32,z1-.2,b,y1,z1+.02,'seng_putih',.02)
    e.box(x0-.05,H,z0-.05,x1+.05,H+.18,z1+.05,'beton'); i.box(x0+.1,H-.3,z0+.1,x1-.1,H-.25,z1-.1,plf) if False else i.push((0,0,0)) or i.box(x0+.1,Y+H-.22,z0+.1,x1-.1,Y+H-.16,z1-.1,plf) or i.pop(); e.pop()
    n=max(2,int((x1-x0)/3.4))
    for q in range(n):
        x=x0+(x1-x0)*(q+.5)/n; k.P('lampu%s%d'%(bt or '',q),x,Y+H-.3,(z0+z1)/2)
        for z in(z0+(z1-z0)*.25,z0+(z1-z0)*.68): i.box(x-.8,Y+H-.26,z-.09,x+.8,Y+H-.215,z+.09,'led_putih')
GY5={'toyota':('panel_putih','cat_merah','panel_abu'),'honda':('panel_putih','cat_merah','panel_putih'),'mitsubishi':('cat_hitam','cat_merah','cat_hitam'),'suzuki':('panel_putih','biru_tua','panel_putih')}
def dealer(mk):
    k=K('dl_'+mk); W,L,D=GY5[mk]; e,i,g=k.e,k.i,k.g; H=5.2; f=7; X0,XB,X1=-12,4.4,12
    aula(k,X0,XB,-7,f,H,W,'marmer' if mk!='mitsubishi' else 'granit',[(-11.5,-6.2,.12,4.2,'kaca'),(-5.2,-2.4,0,3.1,'pintu'),(-1.4,4,.12,4.2,'kaca')],bt='a'); aula(k,XB,X1,-7,f,H,W,'lantai_epoksi',[(5,11.4,0,3.9,'gulung')],plf='panel_abu',bt='b')
    # muka: papan nama besar, bingkai pintu, dan lis merek
    e.box(X0-.3,H-.55+Y,f+.05,X1+.3,H+1.35,f+.75,W,.05); e.sign(-10.6,H-.3,f+.765,2.9,H-.3+1.5,'muka_'+mk); e.box(X0-.32,H-.62+Y,f+.04,X1+.32,H-.52+Y,f+.8,L,.015); e.box(X0-.3,H+1.3,-7.2,X1+.3,H+1.42,f+.76,D,.02); e.sign(5.2,H-.15,f+.765,11.2,H+.95,'sign_servis')
    [e.box(x-.2,Y,f+.02,x+.2,H-.4+Y,f+.7,W,.03,True) for x in(X0+.05,XB,X1-.05)]
    for s in(-1,1): e.box(-3.8+s*1.75-.17,Y,f+.1,-3.8+s*1.75+.17,3.7,f+1.5,L,.02,True)
    e.box(-3.8-1.92,3.55,f+.1,-3.8+1.92,3.95,f+1.5,L,.02); e.sign(-3.8-.7,3.6,f+1.51,-3.8+.7,3.92,'sign_kredit4')
    e.box(-3.8-2,-.05,f+.2,-3.8+2,Y,f+1.7,'granit',.01); k.F(-5.8,f+.2,-1.8,f+1.7,Y); e.box(5,-.05,f+.2,11.4,.07,f+1.5,'beton',.02); k.F(5,f+.2,11.4,f+1.5,.07)
    # dalam: panggung mobil, meja sales, kasir, sofa
    for q,(x,z) in enumerate(((-8.6,2.8),(1.2,2.8),(-8.8,-3.2))): i.box(x-1.45,Y,z-2.6,x+1.45,Y+.06,z+2.6,'hitam_kilap' if W!='cat_hitam' else 'panel_abu',.02); i.box(x-1.47,Y,z-2.62,x+1.47,Y+.02,z+2.62,L); k.P('pajang%d'%q,x,Y+.06,z,0)
    loket(k,-3.4,-4.3,3.6,2,W,'hitam_kilap'); i.box(-6.2,Y,-6.75,.2,Y+3.4,-6.65,L); i.sign(-4.9,Y+2.0,-6.64,-1.1,Y+3.1,'logo_'+mk); i.sign(-4.4,Y+1.5,-6.64,-2.4,Y+1.9,'sign_kasir4')
    mejasales(k,2.6,-2.0,'sales0'); mejasales(k,2.6,-5.0,'sales1'); sofa(i,-11.2,-.2,pi/2,1.8,'kulit_hitam'); k.P('duduk0',-11.05,Y,-.6,pi/2); k.P('duduk1',-11.05,Y,.3,pi/2); i.sign(-11.86,Y+1.4,0,-11.86,Y+1.4,'layar_mobil') if False else None
    i.push((X0+.13,Y,-.2),(0,pi/2,0)); i.box(-1.0,1.5,-.02,1.0,2.7,.05,'cat_hitam',.02); i.sign(-.95,1.55,.055,.95,2.65,'baliho_'+mk); i.pop(); tanaman(i,-5.9,6.2,1.0,Y); tanaman(i,-1.6,6.2,1.0,Y)
    # bengkel
    lift2(i,8.2,1.6); k.P('lift',8.2,Y,1.6,pi); lacialat(i,5.2,-1.2,pi/2); lacialat(i,5.2,.1,pi/2); ban_tumpuk(i,11.2,-1.6,5); ban_tumpuk(i,11.2,-.8,4); loket(k,8.2,-4.0,4.2,2,'cat_hitam','baja',dari=2); [rakcadang(i,x,-6.55,0,1.9,2.4,j) for j,x in enumerate((6,8.1,10.2))]; i.sign(6.7,Y+2.75,-6.86,9.7,Y+3.5,'sign_cadang'); k.P('servis',6.4,Y,4.6,pi); k.P('montir',6.5,Y,.9,pi/2)
    k.P('pintu',-3.8,Y,f+1.2,0); k.P('dalam',-3.8,Y,f-1.2,pi); k.done(X0-.3,-7.3,X1+.3,f+1.8,[X0+.1,-6.9,X1-.1,f-.1],H-.2)
GM5={'honda':('panel_putih','cat_merah'),'yamaha':('biru_tua','panel_putih'),'kawasaki':('cat_hitam','cat_hijau'),'suzuki':('panel_putih','biru_tua')}
def dealerm(mk):
    k=K('dm_'+mk); W,L=GM5[mk]; e,i,g=k.e,k.i,k.g; H=4.4; f=5.5; X0,XB,X1=-8,3,8
    aula(k,X0,XB,-5.5,f,H,W,'marmer',[(-7.6,-3.9,.12,3.5,'kaca'),(-3.3,-1.1,0,2.8,'pintu'),(-.5,2.7,.12,3.5,'kaca')],bt='a'); aula(k,XB,X1,-5.5,f,H,W,'lantai_epoksi',[(3.4,7.6,0,3.2,'gulung')],plf='panel_abu',bt='b')
    e.box(X0-.25,H-.55+Y,f+.05,X1+.25,H+1.2,f+.65,W,.05); e.sign(-7.4,H-.3,f+.665,2.4,H-.3+1.35,'mukam_'+mk); e.box(X0-.27,H-.62+Y,f+.04,X1+.27,H-.52+Y,f+.7,L,.015); e.sign(3.6,H-.2,f+.665,7.6,H+.75,'sign_servis'); [e.box(x-.17,Y,f+.02,x+.17,H-.4+Y,f+.6,W,.03,True) for x in(X0+.05,XB,X1-.05)]; e.box(X0-.25,H+1.15,-5.7,X1+.25,H+1.25,f+.66,'beton',.02)
    for s in(-1,1): e.box(-2.2+s*1.4-.14,Y,f+.1,-2.2+s*1.4+.14,3.2,f+1.2,L,.02,True)
    e.box(-2.2-1.54,3.05,f+.1,-2.2+1.54,3.4,f+1.2,L,.02); e.box(-3.9,-.05,f+.2,-.5,Y,f+1.4,'granit',.01); k.F(-3.9,f+.2,-.5,f+1.4,Y); e.box(3.4,-.05,f+.2,7.6,.07,f+1.3,'beton',.02); k.F(3.4,f+.2,7.6,f+1.3,.07)
    for q,(x,z) in enumerate(((-6.4,3.0),(-4.6,3.0),(1.2,3.2),(-6.6,-1.2),(-6.6,-3.6))): i.cyl(x,Y,z,1.12 if q<4 else 1.12,.1,'panel_abu' if W=='cat_hitam' else 'hitam_kilap',28); i.cyl(x,Y,z,1.16,.03,L,28); k.P('pajang%d'%q,x,Y+.1,z,.5)
    loket(k,-2.4,-3.2,2.8,1,W,'hitam_kilap'); i.box(-4.4,Y,-5.28,-.4,Y+3,-5.2,L); i.sign(-3.5,Y+1.9,-5.19,-1.3,Y+2.85,'logo_%sm'%mk); mejasales(k,1.4,-2.2,'sales0'); i.sign(.2,Y+2.0,-5.36,2.6,Y+2.7,'sign_kredit4'); i.push((X0+.13,Y,1),(0,pi/2,0)); i.box(-.9,1.5,-.02,.9,2.6,.05,'cat_hitam',.02); i.sign(-.86,1.54,.055,.86,2.56,'balihom_'+mk); i.pop(); tanaman(i,-3.5,4.7,.8,Y); sofa(i,2.4,.6,-pi/2,1.5,'kulit_hitam'); k.P('duduk0',2.25,Y,.25,-pi/2); k.P('duduk1',2.25,Y,1.0,-pi/2)
    # bengkel motor dan rak aksesori
    i.box(4.8,Y,-.4,5.6,Y+.42,1.9,'cat_merah',.03,True); i.box(4.75,Y+.42,-.5,5.65,Y+.47,2.0,'baja',.01); k.P('lift',5.2,Y+.47,.75,0); lacialat(i,7.5,-.4,-pi/2); ban_tumpuk(i,7.4,1.4,5,Y,.28); loket(k,5.4,-3.0,3,1,'cat_hitam','baja',dari=2); [rakcadang(i,x,-5.05,0,1.8,2.2,j+4) for j,x in enumerate((4.3,6.4))]; i.sign(4.2,Y+2.5,-5.36,6.8,Y+3.2,'sign_aksesori'); k.P('servis',3.9,Y,3.6,pi); k.P('montir',6.3,Y,.7,-pi/2)
    for q in range(6): i.push((3.13,Y+1.35+.42*(q//3),-1.9+.45*(q%3)),(0,pi/2,0)); i.ball(0,0,.12,.13,['cat_merah','hitam_kilap','plastik_putih','cat_biru','cat_hijau','plastik_kuning'][q],14,10); i.box(-.12,-.15,0,.12,-.12,.24,'baja'); i.pop()
    k.P('pintu',-2.2,Y,f+1.0,0); k.P('dalam',-2.2,Y,f-1.1,pi); k.done(X0-.25,-5.8,X1+.25,f+1.5,[X0+.1,-5.4,X1-.1,f-.1],H-.2)
def modif(id_,w,sign,mobil=True):
    k=K(id_); e,i,g=k.e,k.i,k.g; H=5.0 if mobil else 4.2; f=6 if mobil else 5; h=w/2; bk=[(-h+.6,-.4,0,3.7 if mobil else 3.0,'gulung'),(.4,h-.6,0,3.7 if mobil else 3.0,'gulung')]
    aula(k,-h,h,-f,f,H,'cat_hitam','lantai_epoksi',bk,plf='cat_hitam'); e.box(-h-.25,H-.7+Y,f+.05,h+.25,H+1.3,f+.6,'cat_hitam',.04); e.sign(-h+.5,H-.35,f+.615,h-.5,H-.35+(w-1)*.15,sign)
    e.box(-h-.27,H-.8+Y,f+.04,h+.27,H-.72+Y,f+.66,'cat_merah',.01); e.box(-h-.27,H-.72+Y,f+.62,h+.27,H-.68+Y,f+.66,'neon_pink'); [e.box(x-.16,Y,f+.02,x+.16,H-.6+Y,f+.55,'cat_hitam',.02,True) for x in(-h+.1,0,h-.1)]; e.box(-h+.4,-.05,f+.2,h-.4,.07,f+1.5,'beton',.02); k.F(-h+.4,f+.2,h-.4,f+1.5,.07)
    # garis lampu lantai dan langit-langit
    for q,(x) in enumerate((-h/2,h/2)): [i.box(x+s*(1.9 if mobil else 1.2)-.03,Y,-f+3.2,x+s*(1.9 if mobil else 1.2)+.03,Y+.012,f-.8,'neon_ungu' if q else 'neon_biru') for s in(-1,1)]; [i.box(x+s*.9-.04,Y+H-.3,-f+1.4,x+s*.9+.04,Y+H-.24,f-.6,'led_putih') for s in(-1,1)]
    if mobil: lift2(i,-h/2,.6,0,Y,'cat_hitam'); k.P('lift',-h/2,Y,.6,pi); k.P('bay',h/2,Y,.8,pi)
    else: i.cyl(-h/2,Y,.6,1.25,.16,'hitam_kilap',30); i.cyl(-h/2,Y,.6,1.28,.05,'cat_merah',30); k.P('lift',-h/2,Y+.16,.6,0); k.P('bay',h/2,Y,.8,pi)
    # lapisan dinding dalam supaya bengkel terang
    i.box(-h+.1,Y,-f+.1,h-.1,Y+H-.1,-f+.122,'abu_terang'); [i.box(min(a,b),Y,-f+.1,max(a,b),Y+H-.1,f-.6,'abu_terang') for a,b in((-h+.1,-h+.122),(h-.1,h-.122))]; i.box(-h+.12,Y+.95,-f+.12,h-.12,Y+1.05,-f+.128,'cat_merah')
    # velg di dinding belakang
    i.push((0,Y,-f+.13)); n=5 if mobil else 3
    for r_ in range(2):
        for q in range(n):
            x=-h+1+q*.82; y=2.05+r_*.8; i.push((x,y,.06),(pi/2,0,0)); i.lathe([(.19,0),(.33,.0),(.345,.05),(.345,.15),(.31,.17),(.29,.1),(.28,.05),(.0,.05)],'velg' if (q+r_)%2 else 'velg_gelap',22); i.cyl(0,.05,0,.05,.07,'krom',12); [i.push((0,.08,0),(0,2*pi*z/5,0)) or i.box(-.028,-.02,.04,.028,.02,.29,'velg' if (q+r_)%2 else 'velg_gelap',.006) or i.pop() for z in range(5)]; i.pop()
    i.pop(); loket(k,h/2,-f+2.0,3.2,1,'cat_merah','hitam_kilap'); i.sign(h/2-1.6,Y+2.4,-f+.125,h/2+1.6,Y+3.4,'sign_aksesori'); lacialat(i,-h+.5,-1.6,pi/2); lacialat(i,-h+.5,-.4,pi/2); lacialat(i,-.05,-2,pi/2 if mobil else pi/2); ban_tumpuk(i,-h+.6,-f+.9,5); ban_tumpuk(i,-h+1.35,-f+.9,4); rakcadang(i,h-.35,-1.4,-pi/2,2.4,2.2,9); sofa(i,h-.6,2.6 if mobil else 1.8,-pi/2,1.7,'kulit_hitam'); k.P('duduk0',h-.75,Y,2.2 if mobil else 1.4,-pi/2); k.P('duduk1',h-.75,Y,3.0 if mobil else 2.2,-pi/2); k.P('montir',-h/2+2.1,Y,-.4,-pi/2); k.P('servis',.0,Y,f-1.0,pi); k.P('pintu',h/2,Y,f+.8,0); k.P('dalam',h/2,Y,f-1,pi)
    k.done(-h-.3,-f-.3,h+.3,f+1.6,[-h+.1,-f+.1,h-.1,f-.1],H-.2)
def gemati():
    k=K('gemati'); w,d=20,11; f=gedung(k,w,d,3.6,2,atap='datar',sign=None,kacaan=True,Kd='biru_tua',W='plester_putih',lis='biru_tua',pintu=3.0,lantai='granit',teras=3.4); e,i=k.e,k.i
    e.box(-w/2-.3,3.75,f+.1,w/2+.3,5.55,f+1.0,'biru_tua',.06); e.sign(-w/2+.6,3.95,f+1.015,-w/2+.6+7.2*1.35,5.35,'muka_gemati'); e.sign(1.2,3.95,f+1.015,w/2-.4,5.35,'layanan_gemati'); e.extrude([(-w/2-.3,3.62),(w/2+.3,3.62),(w/2+.3,3.78),(0,3.86),(-w/2-.3,3.76)],f+.08,f+1.06,'kanopi_merah' if False else 'plastik_oranye')
    [e.cyl(x,0,f+3.0,.12,3.6,'plastik_putih',14) or e.collide(x-.14,f+2.86,x+.14,f+3.14,0,3) for x in(-4,4)]; e.box(-4.8,3.5,f+.2,4.8,3.72,f+3.3,'biru_tua',.05)
    loket(k,-3.4,-2.0,6,3,'biru_tua','marmer'); i.box(-7,Y,-4.0,.2,Y+2.9,-3.9,'biru_tua'); i.sign(-6.4,Y+1.6,-3.89,-.4,Y+2.6,'muka_gemati'); tunggu(k,-8.6,1.6,pi/2,4,0,'plastik_biru'); tunggu(k,-5.4,3.8,pi,4,4,'plastik_biru'); mejakerja(k,6.6,-2.6,0,'kayu_muda','meja0'); mejakerja(k,6.6,1.4,-pi/2,'kayu_muda','meja1'); lemari(i,8.6,-5.0,0,1.8); lemari(i,5.4,-5.0,0,1.8); tanaman(i,9.2,4.6,.9,Y); i.sign(2.0,Y+1.4,-f+.13,4.6,Y+2.6,'jadwal_kereta') if False else None; k.P('papan',3.2,Y,-1.2,pi); i.box(1.4,Y+1.0,-f+.12,4.6,Y+2.6,-f+.16,'papan_tulis',.01); [i.box(1.6+q*.75,Y+1.2+.4*(q%3),-f+.165,2.1+q*.75,Y+1.55+.4*(q%3),-f+.17,'kertas') for q in range(4)]
    k.done(-w/2-.3,-d/2-.2,w/2+.3,f+3.5,[-w/2+.1,-d/2+.1,w/2-.1,f-.1],3.6)
def terminalg():
    """peron keberangkatan beratap; bus masuk dari sisi depan dan belakang"""
    k=K('terminalg'); e,i=k.e,k.i; e.box(-15,-.05,-2.6,15,.22,2.6,'beton',.02,mats={'T':'tegel_jalan'}); k.F(-15,-2.6,15,2.6,.22); e.box(-15.02,.16,-2.62,15.02,.225,-2.3,'plastik_kuning'); e.box(-15.02,.16,2.3,15.02,.225,2.62,'plastik_kuning')
    for x in(-13,-6.5,0,6.5,13): e.cyl(x,.2,0,.16,4.3,'biru_tua',14); e.collide(x-.18,-.18,x+.18,.18,0,4); [e.tube([(x,3.5,0),(x,4.5,s*2.6)],.06,'biru_tua',6) for s in(-1,1)]
    e.face([(-15.6,4.45,0),(15.6,4.45,0),(15.6,5.0,4.2),(-15.6,5.0,4.2)],[(0,0),(15,0),(15,2),(0,2)],'seng_putih'); e.face([(15.6,4.45,0),(-15.6,4.45,0),(-15.6,5.0,-4.2),(15.6,5.0,-4.2)],[(0,0),(15,0),(15,2),(0,2)],'seng_putih'); e.face([(-15.6,4.43,0),(-15.6,4.98,4.2),(15.6,4.98,4.2),(15.6,4.43,0)],[(0,0),(1,0),(1,1),(0,1)],'plastik_putih'); e.face([(15.6,4.43,0),(15.6,4.98,-4.2),(-15.6,4.98,-4.2),(-15.6,4.43,0)],[(0,0),(1,0),(1,1),(0,1)],'plastik_putih'); [e.box(-15.6,4.7,s*4.2-.05,15.6,5.2,s*4.2+.05,'biru_tua',.02) for s in(-1,1)]; e.sign(-4.5,4.72,4.26,4.5,5.18,'sign_terminal4')
    for j,x in enumerate((-10,-3.4,3.4,10)): e.box(x-.7,3.2,-.05,x+.7,3.9,.05,'cat_hitam',.02); [e.push((0,0,0),(0,q,0)) or e.sign((x if q==0 else -x)-.66,3.23,.056,(x if q==0 else -x)+.66,3.87,'jalur%d'%(j+1)) or e.pop() for q in(0,pi)]; tunggu(k,x,.55,0,4,j*8,'plastik_biru') if False else None
    for j,x in enumerate((-10,-3.4,3.4,10)):
        for s in(-1,1):
            i.push((x,.22,s*.62),(0,0 if s>0 else pi,0)); i.box(-1.3,.38,-.2,1.3,.43,.22,'plastik_biru',.02); i.box(-1.3,.5,-.24,1.3,.86,-.19,'plastik_biru',.02); [i.box(u-.03,0,-.18,u+.03,.38,.18,'baja_gelap') for u in(-1.1,1.1)]; i.collide(-1.3,-.24,1.3,.22,0,.6); i.pop()
            [k.P('duduk%d'%(j*6+(0 if s>0 else 3)+q),x-.86+q*.86,.22,s*.62,0 if s>0 else pi) for q in range(3)]
        k.P('naik%d'%j,x,.22,2.0,0)
    [k.P('lampu%d'%q,-13+q*6.5,4.2,0) for q in range(5)]; k.P('pintu',0,.22,2.0,0); k.done(-15.6,-4.2,15.6,4.2)
def tiketg():
    k=K('tiketg'); w,d=11,7; f=gedung(k,w,d,3.4,1,atap='datar',sign='sign_tiket4',sw=5,sh=.9,kacaan=True,lis='biru_tua',lantai='granit',pintu=2.4); i=k.i; loket(k,-1,-1.2,5,3,'biru_tua'); tunggu(k,-4.6,1.4,pi/2,4,0,'plastik_biru'); tunggu(k,4.6,1.4,-pi/2,4,4,'plastik_biru'); rak(i,k.p,4.6,-2.2,-pi/2,1.6,1.8,['air600','tehmelati','kentang','wafer','isotonik'],3)
    k.done(-w/2-.2,-d/2-.2,w/2+.2,f+1.8,[-w/2+.1,-d/2+.1,w/2-.1,f-.1],3.4)
def poolbus():
    """garasi bus dan truk: atap lebar, empat jalur, bengkel di sisi barat"""
    k=K('poolbus'); e,i=k.e,k.i; X0,X1,Z0,Z1=-15,15,-8,8; e.box(X0,-.05,Z0,X1,.05,Z1,'beton',.01); k.F(X0,Z0,X1,Z1,.05)
    for x in(-15,-7.5,0,7.5,15):
        for z in(-7.8,7.4): e.box(x-.2,0,z-.2,x+.2,6.2,z+.2,'baja',.02,True); e.box(x-.3,0,z-.3,x+.3,.5,z+.3,'plastik_kuning',.02)
        e.box(x-.12,6.0,-8,x+.12,6.35,8,'baja_gelap',.02)
    e.push((0,0,0)); e.face([(-15.8,6.4,9),(15.8,6.4,9),(15.8,7.4,0),(-15.8,7.4,0)],[(0,0),(15,0),(15,4),(0,4)],'seng_biru'); e.face([(15.8,6.4,-9),(-15.8,6.4,-9),(-15.8,7.4,0),(15.8,7.4,0)],[(0,0),(15,0),(15,4),(0,4)],'seng_biru'); e.face([(-15.8,6.37,9),(-15.8,7.37,0),(15.8,7.37,0),(15.8,6.37,9)],[(0,0),(1,0),(1,1),(0,1)],'seng_putih'); e.face([(15.8,6.37,-9),(15.8,7.37,0),(-15.8,7.37,0),(-15.8,6.37,-9)],[(0,0),(1,0),(1,1),(0,1)],'seng_putih'); e.pop(); wall(e,'x',-8,-15,15,3.4,.18,('plester_putih','biru_tua')); e.box(-15.8,5.7,8.96,15.8,6.7,9.1,'biru_tua',.02); e.sign(-5.6,5.76,9.11,5.6,6.64,'sign_pool')
    for x in(-3.75,3.75,11.25): [e.box(x+s*2.1-.06,.05,-7,x+s*2.1+.06,.056,7,'plastik_kuning') for s in(-1,1)]
    for j,x in enumerate((-3.75,3.75,11.25)): k.P('jalur%d'%j,x,.05,0,0)
    lacialat(i,-14.4,-2,pi/2,.05); lacialat(i,-14.4,-.6,pi/2,.05); ban_tumpuk(i,-14.2,1.4,5,.05,.5); ban_tumpuk(i,-13.1,1.4,4,.05,.5); i.box(-14.6,.05,-7.7,-8.4,.95,-7.0,'baja_gelap',.02,True); i.box(-14.6,.95,-7.75,-8.4,1.0,-6.95,'kayu',.01); [rakcadang(i,x,-6.0,0,1.8,2.0,j) for j,x in enumerate(())]; meja(i,-10.6,4.6,1.4,.7,.74,'kayu',y=.05); kursi(k.t,i,'meja0',-10.6,3.8,0,'plastik_biru',y=.05); k.P('meja0_tamu',-10.6,.05,5.6,pi); k.P('montir',-11.4,.05,-6.3,pi); [k.P('lampu%d'%q,-11+q*7.4,5.9,0) for q in range(4)]; k.P('pintu',-10.6,.05,7.2,0); k.done(-15.8,-9,15.8,9.2)
def halte5():
    k=K('halte5'); e=k.e; e.box(-2.4,-.05,-1,2.4,.16,1,'beton',.02,mats={'T':'tegel_jalan'}); k.F(-2.4,-1,2.4,1,.16); [e.box(x-.05,.15,z-.05,x+.05,2.7,z+.05,'biru_tua',.01,True) for x in(-2.2,2.2) for z in(-.8,)]; [e.box(x-.04,.15,z-.04,x+.04,2.7,z+.04,'biru_tua',.01) for x in(-2.2,2.2) for z in(.7,)]; e.box(-2.6,2.7,-1.1,2.6,2.84,1.1,'biru_tua',.03); e.box(-2.2,.5,-.84,2.2,2.3,-.8,'kaca_buram'); e.sign(-1.6,2.86,1.0,1.6,3.3,'sign_halte4'); e.box(-1.64,2.84,.95,1.64,3.33,.99,'cat_hitam',.01); e.box(-1.7,.55,-.68,1.7,.6,-.3,'kayu',.01); [e.box(x-.04,.16,-.6,x+.04,.55,-.36,'baja_gelap') for x in(-1.5,1.5)]; e.collide(-1.7,-.8,1.7,-.3,0,.6); [k.P('duduk%d'%j,-1.1+j*1.1,.16,-.48,0) for j in range(3)]; k.P('tunggu',2.0,.16,.3,0); k.P('lampu0',0,2.6,0); k.done(-2.6,-1.1,2.6,1.1)
def pilon5(id_,sg): k=K(id_); e=k.e; e.box(-1.5,0,-.35,1.5,.4,.35,'granit',.03,True); e.box(-1.3,.3,-.22,1.3,7.2,.22,'panel_abu',.04); [e.push((0,0,0),(0,q,0)) or e.sign(-1.22,.7,.225,1.22,7.1,sg) or e.pop() for q in(0,pi)]; k.done(-1.5,-.4,1.5,.4)
def umbuls():
    for mk in('toyota','honda','mitsubishi','suzuki','yamaha','kawasaki'): k=K('umbul_'+mk); umbul(k.e,0,0,mk); k.done(-.3,-.3,.9,.3)
def rambup(): k=K('rambu_p'); e=k.e; e.cyl(0,0,0,.035,2.6,'baja',8); e.box(-.34,1.95,-.03,.34,2.63,.03,'baja',.02); [e.push((0,0,0),(0,q,0)) or e.sign(-.32,1.97,.036,.32,2.61,'rambu_p') or e.pop() for q in(0,pi)]; e.collide(-.08,-.08,.08,.08,0,2); k.done(-.35,-.1,.35,.1)
def otomotif(): [dealer(m) for m in GY5]; [dealerm(m) for m in GM5]; modif('modmobil',17,'muka_modmobil'); modif('modmotor',12,'muka_modmotor',False); gemati(); terminalg(); tiketg(); poolbus(); halte5(); pilon5('pilon_mobil','pilon_mobil'); pilon5('pilon_motor','pilon_motor'); umbuls(); rambup()
