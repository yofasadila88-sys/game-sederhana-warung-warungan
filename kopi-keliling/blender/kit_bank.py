"""Lima bank (kantor cabang utama dan cabang pembantu) serta bilik ATM. Dipanggil dari build_kit.py kit4|atm"""
from math import cos,sin
MB={'bri':('bank_bri','bank_bri2'),'mandiri':('bank_mandiri','bank_mandiri2'),'bca':('bank_bca','bank_bca2'),'bni':('bank_bni2','bank_bni'),'bsi':('bank_bsi','bank_bsi2')}
def mesin_atm(m,x,z,b,y=Y):
    """mesin ATM menghadap +z"""
    c=MB[b][0]; m.push((x,y,z)); m.box(-.36,0,-.32,.36,1.72,.22,'plastik_putih',.03,True); m.box(-.37,1.36,-.3,.37,1.74,.26,c,.02); m.sign(-.3,1.42,.265,.3,1.68,'atm_'+b); m.box(-.3,.98,.2,.3,1.33,.225,'hitam_kilap'); m.sign(-.21,1.02,.228,.13,1.3,'layar_atm')
    m.box(.17,1.2,.22,.27,1.23,.24,'led_hijau'); m.box(.16,1.1,.22,.28,1.16,.24,'baja_gelap'); m.push((0,.86,.2),(.5,0,0)); m.box(-.3,-.02,-.02,.3,.02,.2,'baja',.01); [m.box(-.13+.055*i,.02,.02+.045*j,-.09+.055*i,.035,.055+.045*j,'plastik_putih' if i<3 else ['plastik_merah','plastik_kuning','plastik_hijau'][j%3]) for i in range(4) for j in range(3)]; m.pop()
    m.box(-.2,.66,.2,.2,.74,.25,'hitam_kilap',.01); m.box(-.36,.1,.215,.36,.5,.23,c); m.pop()
def bilik(b):
    k=K('atm_'+b); e,i,g=k.e,k.i,k.g; c,c2=MB[b]; w,d,h=1.9,1.8,2.55
    e.box(-w/2-.08,-.05,-d/2-.08,w/2+.08,Y,d/2+.35,'granit',.012); k.F(-w/2-.08,-d/2-.08,w/2+.08,d/2+.35,Y); e.push((0,Y,0)); e.box(-w/2,0,-d/2,w/2,h,-d/2+.1,'panel_putih',.01,True)
    for s in(-1,1): e.box(s*w/2-(0.1 if s>0 else 0),0,-d/2,s*w/2+(0 if s>0 else .1),h,-d/2+.5,'panel_putih',.01); e.box(s*w/2-(0.1 if s>0 else 0),0,d/2-.14,s*w/2+(0 if s>0 else .1),h,d/2,c,.01); g.box(s*(w/2-.05)-.01,.1,-d/2+.5,s*(w/2-.05)+.01,h-.1,d/2-.14,'kaca'); e.box(s*(w/2-.05)-.03,0,-d/2+.5,s*(w/2-.05)+.03,.1,d/2-.14,'baja'); e.collide(s*w/2-.06,-d/2,s*w/2+.06,d/2,0,h)
    e.box(-w/2-.12,h,-d/2-.05,w/2+.12,h+.6,d/2+.2,c,.03); e.sign(-w/2-.1,h+.03,d/2+.205,w/2+.1,h+.57,'papan_atm_'+b); [e.push((0,0,0),(0,r,0)) or e.sign(-d/2+.05,h+.03,w/2+.125,d/2-.02,h+.57,'papan_atm_'+b) or e.pop() for r in(pi/2,-pi/2)]
    i.box(-w/2+.15,h-.05,-d/2+.15,w/2-.15,h,d/2-.1,'plafon'); i.box(-.5,h-.08,-.1,.5,h-.05,.1,'led_putih'); i.sign(-.8,.2,-d/2+.105,.8,2.3,'motif_'+b); mesin_atm(i,-.28,-d/2+.42,b,0); i.box(.42,0,-d/2+.2,.72,.62,-d/2+.45,'baja',.02,True); i.sign(.3,1.2,-d/2+.112,.85,1.95,'poster_'+b); e.pop()
    k.P('atm',-.28,Y,.55,pi); k.P('lampu0',0,Y+h-.1,0); k.done(-w/2-.1,-d/2-.1,w/2+.1,d/2+.35)
def kursi_staf(m,x,z,ry,mat='kulit_hitam'):
    m.push((x,Y,z),(0,ry,0)); m.cyl(0,.02,0,.24,.05,'baja_gelap',10); m.cyl(0,.06,0,.03,.36,'baja',8); m.box(-.23,.42,-.22,.23,.48,.22,mat,.02); m.box(-.21,.56,-.25,.21,1.0,-.19,mat,.03); m.box(-.02,.4,-.25,.02,.7,-.2,'baja_gelap'); m.pop()
def layanan(k,x,z,ry,c,no):
    """meja layanan nasabah: petugas duduk, dua kursi tamu, monitor, dan sekat"""
    m=k.i; m.push((x,Y,z),(0,ry,0)); m.box(-.85,.71,-.36,.85,.75,.4,'putih',.012); m.box(-.85,0,.34,.85,.71,.38,c,.01); [m.box(u-.02,0,-.34,u+.02,.71,.38,'putih') for u in(-.83,.83)]; m.box(-.8,.32,-.1,-.4,.7,.34,'putih'); kasir(m,-.38,.75,-.05,pi); m.box(.1,.75,-.12,.34,.765,.2,'kertas'); m.box(.5,.75,.1,.72,.9,.16,c,.01); m.collide(-.88,-.36,.88,.42,0,.76); m.pop()
    v=T0(x,z,ry); a=v(0,-.82); kursi_staf(m,a[0],a[1],ry); k.P('cs%d'%no,a[0],Y,a[1],ry)
    for j,u in enumerate((-.42,.42)): q=v(u,.98); kursi_staf(m,q[0],q[1],ry+pi,'kain_abu'); k.P('tamu%d_%d'%(no,j),q[0],Y,q[1],ry+pi)
def T0(x,z,ry):
    c_,s_=cos(ry),sin(ry); return lambda u,v:(x+u*c_+v*s_,z-u*s_+v*c_)
def garis_antre(k,x0,x1,z,c):
    m=k.i
    for x in(x0,x1): m.cyl(x,Y,z,.13,.03,'baja_gelap',12); m.cyl(x,Y+.03,z,.025,.9,'krom',8); m.collide(x-.05,z-.05,x+.05,z+.05,0,.9)
    m.box(x0,Y+.82,z-.004,x1,Y+.88,z+.004,c)
def poster(e,x,y0,z,w,h,mat): e.box(x-w/2-.03,y0-.03,z-.02,x+w/2+.03,y0+h+.03,z,'plastik_putih'); e.sign(x-w/2,y0,z+.004,x+w/2,y0+h,mat)
def bankb(b,utama=True):
    c,c2=MB[b]; k=K(('bank_' if utama else 'kcp_')+b); w,d=(13,10.4) if utama else(9.4,8.8); lt=2 if utama else 1; H=3.6
    f=gedung(k,w,d,H,lt,W='dinding_bank',Kd='panel_putih',plf='plafon_bank',atap='datar',kacaan=True,lis={'bni':'panel_kelabu','bsi':c}.get(b,'panel_putih'),teras=2.3,lantai='marmer' if utama else 'tegel_terang'); e,i,g=k.e,k.i,k.g
    # ---- muka bangunan
    y0,y1=2.92,4.56; W=w/2+.25; zf=f+.95; e.push((0,Y,0)); e.box(-W+.1,2.84,f+.05,W-.1,2.93,zf-.03,'panel_kelabu'); [e.box(x-.2,2.825,f+.5,x+.2,2.845,f+.62,'led_putih') for x in(-w/3,0,w/3)]
    if b=='bca':
        e.box(-W,y0+.05,f+.05,W,y1-.3,zf-.12,c,.02); e.box(-w*.29,y0-.02,f+.05,w*.29,y1+.12,zf+.05,'panel_putih',.02); e.sign(-w*.285,y0,zf+.056,w*.285,y1+.1,'sign_bca')
        for s in(-1,1): e.box(s*1.72-.2,0,f+.1,s*1.72+.2,2.86,f+.42,c,.02,True)
        if utama: [e.cyl(x,0,f+2.0,.06,.75,'bank_bca2',10) or e.cyl(x,.6,f+2.0,.065,.06,'plastik_kuning',10) or e.collide(x-.08,f+1.92,x+.08,f+2.08,0,.75) for x in(-2.7,2.7)]
    elif b=='bni':
        X=w*.16; e.box(-W,y0,f+.05,X,y1,zf,'panel_kelabu',.02); e.box(X,y0+.12,f+.05,W,y1-.12,zf-.12,c2,.02); e.sign(-W+.03,y0+.02,zf+.006,X-.03,y1-.02,'sign_bni'); e.box(1.44,0,f+.1,1.86,2.86,f+.3,c2,.02,True); e.sign(1.48,.9,f+.306,1.82,2.2,'tiang_bni')
        for x in(-w/2+.2,w/2-.2): e.box(x-.22,0,f+.05,x+.22,2.86,f+.4,'panel_kelabu',.02)
    else:
        e.box(-W,y0,f+.05,W,y1,zf,'panel_putih' if b=='bsi' else c,.02); e.sign(-W+.02,y0+.02,zf+.006,W-.02,y1-.02,'sign_'+b)
        for s in(-1,1): e.push((s*W,0,(f+zf)/2),(0,s*pi/2,0)); e.box(-.44,y0+.02,-.0,.44,y1-.02,.012,'panel_putih' if b=='bsi' else c); e.pop()
        xs=(-w/2+.3,-2.05,2.05,w/2-.3)
        for x in xs: e.box(x-.26,0,f+.06,x+.26,2.86,f+.4,'panel_putih',.02)
    if b in('bri','mandiri'): # bingkai pintu warna bank
        for s in(-1,1): e.box(s*1.46-.17,0,f+.12,s*1.46+.17,2.72,f+.46,c,.02)
        e.box(-1.63,2.46,f+.12,1.63,2.78,f+.46,c,.02)
    if b=='bsi' and utama: e.box(-W+.4,4.7,f+.1,-W+2.6,HTOP(H,lt),f+.2,c,.01); e.box(w/2-2.4,4.7,f+.1,w/2-1.6,HTOP(H,lt),f+.24,c2,.01)
    if b=='mandiri' and utama: e.box(-w/2,4.75,f+.09,w/2,4.95,f+.2,c); [e.box(-w/2+.3+j*2.5,5.0,f+.09,-w/2+2.6+j*2.5,6.9,f+.13,c2) for j in range(5)]
    # stiker buram pada kaca, poster, dan jam layanan
    for x in(-(w/2+1.7)/2-.1,(w/2+1.7)/2+.1): g.box(x-(w/2-2.4)/2,.95,f+.012,x+(w/2-2.4)/2,1.45,f+.016,'kaca_buram')
    poster(e,-w/2+1.35,1.5,f+.05,.62,.86,'poster_'+b); poster(e,w/2-1.5,1.55,f+.05,.42,.6,'jam_bank'); e.pop()
    # taman kecil dan mesin ATM di teras
    zt=f+1.8
    for x in((-w/2+.7,-w/2+1.7) if utama else(-w/2+.6,)): tanaman(e,x,zt,.75,Y,'panel_putih')
    n=2 if utama else 1
    for j in range(n): x=w/2-.95-j*1.0; mesin_atm(e,x,f+.55,b); k.P('atm' if j==0 else 'atm1',x,Y,f+1.55,pi)
    if utama: tanaman(e,-2.35,f+.95,.55,Y,'hitam')
    if b=='bri' and utama: # totem ATM
        x,z=-w/2-.55,f+1.2; e.box(x-.55,0,z-.22,x+.55,1.1,z+.22,'panel_putih',.02,True); e.box(x-.62,1.1,z-.26,x+.62,6.2,z+.26,c,.03,True); [(e.push((x,0,z),(0,r,0)),e.sign(-.6,1.14,.266,.6,6.16,'totem_bri'),e.pop()) for r in(0,pi)]; e.box(x-.3,6.2,z-.2,x+.3,6.55,z+.2,'beton')
    # ---- ruang dalam
    z0=-d/2+2.75; nt=2; wl=3.9 if utama else 3.1; xl=-w/2+.55+wl/2+(.5 if utama else 0); i.box(-w/2+.1,Y,-d/2+1.05,xl+wl/2+.35,Y+2.75,-d/2+1.13,c,.01,True); i.sign(xl-1.5,Y+1.75,-d/2+1.136,xl+1.5,Y+2.45,'logo_'+b)
    loket(k,xl,z0,wl,nt,c if b!='bni' else c,'marmer'); g.box(xl-wl/2,Y+1.32,z0+.1,xl+wl/2,Y+2.0,z0+.115,'kaca'); [i.box(u-.02,Y+1.05,z0+.08,u+.02,Y+2.0,z0+.13,'baja') for u in(xl-wl/2,xl,xl+wl/2)]; i.sign(xl-.5,Y+2.05,z0+.12,xl+.5,Y+2.3,'papan_teller')
    [i.box(xl-wl/2+wl*(j+.5)/nt-.03,Y+2.0,z0+.09,xl-wl/2+wl*(j+.5)/nt+.03,Y+2.06,z0+.12,'baja') for j in range(nt)]; garis_antre(k,xl-.05,xl+.0501,z0+1.5,c2) if 0 else None
    nc=2 if utama else 1
    for j in range(nc): layanan(k,w/2-3.2+(0 if utama else .6)-j*0,-d/2+1.75+j*2.75,0,c,j)
    if utama: i.box(w/2-4.4,Y,-d/2+3.35,w/2-.2,Y+1.25,-d/2+3.41,'kaca_buram')
    i.box(w/2-4.3 if utama else w/2-3.8,Y+2.3,-d/2+.12,w/2-.5,Y+2.75,-d/2+.16,c); i.sign(w/2-3.6 if utama else w/2-3.3,Y+2.33,-d/2+.165,w/2-1.2 if utama else w/2-1,Y+2.72,'papan_cs')
    i.box(w/2-1.05,Y,-d/2+.14,w/2-.35,Y+1.9,-d/2+.5,'kayu_muda',.01,True)
    tunggu(k,-w/2+.75,.95 if utama else 1.3,pi/2,4 if utama else 3,0,'kain_abu'); 
    if utama: tunggu(k,w/2-.75,2.2,-pi/2,4,4,'kain_abu')
    # mesin nomor antrean, brosur, layar antrean
    i.push((1.75,Y,f-1.55)); i.box(-.2,0,-.16,.2,1.25,.16,c,.02,True); i.box(-.17,1.0,.15,.17,1.22,.17,'hitam_kilap'); i.sign(-.15,1.02,.172,.15,1.2,'layar_antre'); i.pop(); i.push((xl+wl/2+.02,Y,-d/2+1.14)); i.pop()
    i.box(xl-.55,Y+2.42,z0+.02,xl+.55,Y+2.95,z0+.1,'hitam_kilap',.02) if utama else None; i.sign(xl-.52,Y+2.45,z0+.103,xl+.52,Y+2.92,'layar_antre') if utama else None
    i.box(-w/2+.12,Y+1.2,.2 if utama else .5,-w/2+.15,Y+2.3,1.7 if utama else 1.9,'kayu_gelap'); i.push((-w/2+.16,Y,.95 if utama else 1.2),(0,pi/2,0)); i.sign(-.7,1.25,0,.7,2.25,'poster2_'+b); i.pop(); tanaman(i,-w/2+.6,f-.7,.55,Y,'putih'); tanaman(i,w/2-.6,f-.7,.55,Y,'putih'); i.box(-1.15,Y+.006,f-1.3,1.15,Y+.014,f-.25,'karpet_abu'); ac(i,xl,Y+2.95,-d/2+.12) if not utama else None
    k.P('satpam',-1.72,Y,f-.75,0); k.P('satpam2',-1.72 if utama else -1.72,Y,f+1.25,0)
    k.done(-w/2-(1.2 if b=='bri' and utama else .3),-d/2-.2,w/2+.3,f+2.4,[-w/2+.1,-d/2+.1,w/2-.1,f-.1],H)
def HTOP(H,lt): return H*lt+.05
