# ---------------------------------------------------------------- niaga: toko minuman, KRIIM, sembako grosir, pasar, rumah makan, rumah orang tua (dijalankan dari build_kit.py)
def rakbotol(k,x,z,ry,w,h=2.3,n=5,mat='kayu_gelap',led='led_hangat',nyata=1,col=True):
    """rak botol: barisan belakang bergambar, baris depan botol sungguhan"""
    m=k.i; m.push((x,Y,z),(0,ry,0)); m.box(-w/2,0,-.2,w/2,h,-.16,mat); [m.box(u-.03,0,-.2,u+.03,h,.2,mat) for u in(-w/2,w/2)]; r=random.Random(int(x*13+z*7)+int(w*10)); hh=(h-.1)/n
    for q in range(n+1): m.box(-w/2,.05+q*hh,-.18,w/2,.08+q*hh,.2,mat)
    for q in range(n):
        y=.08+q*hh; m.quad((-w/2+.03,y,-.06),(w/2-.03,y,-.06),(w/2-.03,y+hh-.05,-.06),(-w/2+.03,y+hh-.05,-.06),'rak_botol',[(q*.37,0),(q*.37+w/1.6,0),(q*.37+w/1.6,1),(q*.37,1)]); m.box(-w/2+.05,y+hh-.055,.12,w/2-.05,y+hh-.04,.15,led)
        if q in(1,2,3)[:nyata+1]:
            u=-w/2+.1
            while u<w/2-.1: botol(m,u,y,.08,r.choice(['kaca_cokelat','kaca_cokelat','kaca_hijau_tua','kaca_bening','kaca_merah']),r.uniform(.85,1.05)); u+=r.uniform(.13,.22)
    if col: m.collide(-w/2,-.2,w/2,.2,0,h)
    m.pop()
def botol(m,x,y,z,mt,k=1,n=7): m.push((x,y,z),k=k); m.lathe([(.034,0),(.036,.15),(.014,.2),(.013,.27)],mt,n); m.lathe([(.037,.045),(.037,.12)],'kertas',n); m.lathe([(.015,.25),(.015,.285),(0,.286)],'emas',n); m.pop()
def krat(m,x,y,z,mt,ry=0,isi=True):
    m.push((x,y,z),(0,ry,0)); m.box(-.24,0,-.17,.24,.03,.17,mt); [m.box(*q,mt) for q in((-.24,0,-.17,-.215,.26,.17),(.215,0,-.17,.24,.26,.17),(-.24,0,-.17,.24,.26,-.15),(-.24,0,.15,.24,.26,.17))]; m.box(-.12,.08,.17,.12,.2,.174,'plastik_putih')
    if isi: [m.cyl(-.16+.107*a,.05,-.1+.1*c,.03,.25,'kaca_cokelat',6,.014) for a in range(4) for c in range(3)]
    m.pop()
def bar(k,x,z,w,mat='papan_gelap',top='kayu',n=1,antre=True):
    m=k.i; m.push((x,Y,z)); m.box(-w/2,0,-.28,w/2,1.02,.22,mat,.015); m.box(-w/2-.06,1.02,-.36,w/2+.06,1.08,.36,top,.015); m.collide(-w/2-.06,-.36,w/2+.06,.36,0,1.08); kasir(m,-w/2+.5,1.08,-.05,pi); r=random.Random(int(x*3+w)); [botol(m,w/2-.3-.14*j,1.08,-.18,r.choice(['kaca_cokelat','kaca_hijau_tua','kaca_bening'])) for j in range(5)]; m.pop()
    for j in range(n): u=x-w/2+w*(j+.5)/n; k.P('staf%d'%j,u,Y,z-.85,0); k.P('beli' if not j else 'beli%d'%j,u,Y,z+.8,pi); [k.P('antre%d'%(q+j*2),u+.05,Y,z+1.6+.75*q,pi) for q in range(2)] if antre else None
def tokomiras(id_,w,d,dind,papanm,kan,led,modern,meja_=2,kratn=True):
    """toko minuman beralkohol; empat pesaing dan cabang KRIIM memakai susunan sama dengan rupa berbeda"""
    k=K(id_); e,i,g=k.e,k.i,k.g; f=d/2; H=3.2; e.box(-w/2-.1,-.05,-f-.1,w/2+.1,Y,f+2.6,'beton',.012,mats={'T':'tegel'}); k.F(-w/2-.1,-f-.1,w/2+.1,f+2.6,Y); i.box(-w/2+.1,Y-.02,-f+.1,w/2-.1,Y+.006,f,'papan' if not modern else 'granit',skip='BNSEW')
    e.push((0,Y,0)); W='panel_cokelat' if not modern else 'panel_abu'; wall(e,'x',-f,-w/2,w/2,H+1.1,.16,(dind,W)); wall(e,'z',-w/2,-f,f,H+1.1,.16,(dind,W)); wall(e,'z',w/2,-f,f,H+1.1,.16,(W,dind)); e.box(-w/2,H,-f,w/2,H+.05,f,'plafon_hitam' if modern else 'papan')
    if modern:
        for a,c in((-w/2+.08,-1.1),(1.1,w/2-.08)): kaca(e,g,a,c,f,0,2.8,max(1,round((c-a)/1.3)),'cat_hitam')
        [e.box(u-.05,0,f-.07,u+.05,2.85,f+.07,'cat_hitam') for u in(-1.1,1.1)]; e.box(-w/2,2.8,f-.09,w/2,H+1.1,f+.09,dind)
        for y in(2.95,4.32): e.box(-w/2,y,f+.28,w/2,y+.05,f+.33,led)
    else:
        for u in(-w/2+.1,-w/6,w/6,w/2-.1): e.box(u-.08,0,f-.08,u+.08,2.8,f+.08,'kayu',.01,True)
        e.box(-w/2,2.8,f-.09,w/2,H+1.1,f+.09,dind)
    e.box(-w/2-.05,2.98,f+.09,w/2+.05,4.28,f+.24,papanm,.02); e.sign(-w/2+.05,3.02,f+.25,w/2-.05,4.24,'sign_'+id_)
    if kan: e.face([(-w/2-.1,2.45,f+2.1),(w/2+.1,2.45,f+2.1),(w/2+.1,2.95,f+.1),(-w/2-.1,2.95,f+.1)],[(0,0),(w,0),(w,2),(0,2)],kan); [e.box(u-.04,0,f+2.0,u+.04,2.45,f+2.08,'baja') for u in(-w/2,w/2)]
    e.box(-w/2,H+1.1,-f,w/2,H+1.16,f,'seng'); e.pop()
    n=3 if w>9 else 2; [rakbotol(k,-w/2+w*(j+.5)/n,-f+.32,0,w/n-.15,led=led) for j in range(n)]; [rakbotol(k,s*(w/2-.32),-f+2.6,-s*pi/2,2.4,led=led) for s in(-1,1)]; bar(k,0,-f+1.95,w*.52,'papan_gelap' if not modern else 'cat_hitam','kayu' if not modern else 'granit',2 if w>9 else 1)
    if modern: chiller_botol(k,w/2-.55,f-1.6,-pi/2)
    no=0
    for j in range(meja_):
        x=(-1 if j%2==0 else 1)*(w/2-1.3); z=f+1.35; e.push((x,Y,z)); e.box(-.4,.7,-.35,.4,.74,.35,'kayu',.012); e.cyl(0,0,0,.05,.7,'logam_hitam',8); e.collide(-.38,-.33,.38,.33,0,.74); e.pop(); [botol(i,x-.1+.2*q,Y+.74,z,'kaca_cokelat') for q in range(2)]
        for s in(-1,1): kursi(k.t,e,'duduk%d'%no,x+s*.72,z,-s*pi/2,'kayu'); no+=1
    if kratn: [krat(e,-w/2+.35+.5*(j%2),Y+.27*(j//2),f+.35,['plastik_merah','cat_hijau','plastik_kuning'][j//2]) for j in range(4)]
    k.P('pintu',0,Y,f+.9,0); k.P('dalam',0,Y,f-1.1,pi); k.P('rak0',-w/4,Y,-f+3.6 if w<9 else f-2.2,-pi/2); k.P('rak1',w/4,Y,f-2.0,pi/2); k.P('lampu0',0,Y+H-.1,0); k.P('lampu1',0,Y+2.6,f+1.6); i.box(-1.4,Y+H-.05,-.1,1.4,Y+H-.02,.1,led); k.done(-w/2-.1,-f-.1,w/2+.1,f+2.6,[-w/2+.1,-f+.1,w/2-.1,f-.05],3.2)
def chiller_botol(k,x,z,ry,w=1.0):
    m,g=k.i,k.g; m.push((x,Y,z),(0,ry,0)); g.push((x,Y,z),(0,ry,0)); m.box(-w/2,0,-.35,w/2,2,-.3,'putih'); [m.box(u-.03,0,-.35,u+.03,2,.32,'cat_hitam') for u in(-w/2,w/2)]; m.box(-w/2,1.95,-.35,w/2,2.1,.32,'cat_biru'); m.box(-w/2,0,-.35,w/2,.12,.32,'cat_hitam')
    for q in range(5): y=.14+q*.36; m.box(-w/2,y,-.3,w/2,y+.015,.25,'krom'); [m.cyl(-w/2+.09+.1*j,y+.02,.12,.033,.15,['plastik_merah','plastik_hijau','plastik_kuning'][q%3],8) for j in range(int(w/.1)-1)]
    m.box(-w/2+.05,1.88,.2,w/2-.05,1.92,.24,'led_putih'); g.box(-w/2+.03,.13,.29,w/2-.03,1.94,.3,'kaca'); m.collide(-w/2,-.35,w/2,.33,0,2.1); m.pop(); g.pop()
def rakgudang(k,x,z,ry,w,h=4.2,isi=('krat_kriim','kardus'),seed=1,col=True):
    """rak palet baja biru-oranye"""
    m=k.i; m.push((x,Y,z),(0,ry,0)); r=random.Random(seed); N=max(1,round(w/2.4))
    for j in range(N+1): u=-w/2+w*j/N; [m.box(u-.05,0,v-.05,u+.05,h,v+.05,'cat_biru') for v in(-.5,.5)]
    for q in range(3):
        y=.12+q*(h-.2)/3; [m.box(-w/2,y,v-.04,w/2,y+.1,v+.04,'plastik_oranye') for v in(-.5,.5)]; m.box(-w/2,y+.09,-.5,w/2,y+.11,.5,'papan')
        for j in range(N):
            u=-w/2+w*(j+.5)/N; c=isi[(j+q+seed)%len(isi)]
            for a in range(3):
                for v in range(2 if r.random()<.75 else 1): kotak(m,u-.7+a*.7,y+.11+v*.5,0,.62,.46,.8,c)
    if col: m.collide(-w/2,-.6,w/2,.6,0,h)
    m.pop()
def kotak(m,x,y,z,w,h,d,mt):
    if not mt.startswith('krat_'): m.box(x-w/2,y,z-d/2,x+w/2,y+h,z+d/2,mt,.008); return
    m.box(x-w/2,y,z-d/2,x+w/2,y+h,z+d/2,'kardus',.008); [m.face([(x-s*w/2,y+.02,z+s*(d/2+.003)),(x+s*w/2,y+.02,z+s*(d/2+.003)),(x+s*w/2,y+h-.02,z+s*(d/2+.003)),(x-s*w/2,y+h-.02,z+s*(d/2+.003))],[(0,0),(1,0),(1,1),(0,1)],mt) for s in(-1,1)]
def palet(m,x,y,z,mt,nx=2,ny=3,nz=2,s=.5,h=.4,col=True):
    m.push((x,y,z)); W=nx*s; D=nz*s; m.box(-W/2-.05,0,-D/2-.05,W/2+.05,.12,D/2+.05,'papan'); [kotak(m,-W/2+s*(a+.5),.12+h*b_,-D/2+s*(c+.5),s-.015,h-.01,s-.015,mt) for a in range(nx) for b_ in range(ny) for c in range(nz)]
    if col: m.collide(-W/2-.05,-D/2-.05,W/2+.05,D/2+.05,0,.12+h*ny)
    m.pop()
def gudang(id_,w,d,H,dind,lis,sign,sw,isi,kantor_=True,bays=3,sat='seng_putih'):
    """gudang/pusat distribusi terbuka di depan"""
    k=K(id_); e,i=k.e,k.i; f=d/2; e.box(-w/2-.1,-.05,-f-.1,w/2+.1,Y,f+1.2,'beton',.01); k.F(-w/2-.1,-f-.1,w/2+.1,f+1.2,Y); e.push((0,Y,0)); wall(e,'x',-f,-w/2,w/2,H,.18,(dind,sat)); wall(e,'z',-w/2,-f,f,H,.18,(dind,sat)); wall(e,'z',w/2,-f,f,H,.18,(sat,dind))
    for j in range(bays+1): u=-w/2+w*j/bays; e.box(u-.25,0,f-.25,u+.25,H,f+.25,lis,.02,True)
    e.box(-w/2-.3,H-1.9,f-.12,w/2+.3,H+.7,f+.3,lis,.02); e.box(-w/2-.32,H-1.95,f-.1,w/2+.32,H-1.8,f+.34,'plastik_kuning'); e.sign(-sw/2,H-1.7,f+.31,sw/2,H+.6,sign); gable_rata(e,w,d,H)
    e.pop(); [i.box(-w/2+w*(j+.5)/bays-.8,Y+H-.4,z-.1,-w/2+w*(j+.5)/bays+.8,Y+H-.34,z+.1,'led_putih') for j in range(bays) for z in(-d/4,d/4)]; [k.P('lampu%d'%j,-w/2+w*(j+.5)/bays,Y+H-.5,0) for j in range(bays)]
    n=max(2,int((w-4)/5.2)); 
    for s in(-1,1): rakgudang(k,s*(w/2-.9),-1.2,-s*pi/2,d-4.4,isi=isi,seed=3+s)
    rakgudang(k,0,-f+.9,0,w-5.2,isi=isi,seed=5)
    k.P('pintu',0,Y,f+.8,0); k.P('dalam',0,Y,f-1.4,pi); k.P('stok',-w/2+2.3,Y,-2.6,-pi/2); k.P('rak0',-w/2+2.2,Y,.2,-pi/2); k.P('rak1',w/2-2.2,Y,-1.4,pi/2); k.P('rak2',0,Y,-f+2.2,pi); return k,f
def gable_rata(e,w,d,H): 
    q=[(-w/2-.3,H,d/2+.1),(w/2+.3,H,d/2+.1),(w/2+.3,H+1.2,0),(-w/2-.3,H+1.2,0)]; e.face(q,[(0,0),(w,0),(w,d/2),(0,d/2)],'seng'); e.face([(p[0],p[1]-.05,p[2]) for p in q[::-1]],[(0,0),(w,0),(w,d/2),(0,d/2)],'seng'); q=[(w/2+.3,H,-d/2-.3),(-w/2-.3,H,-d/2-.3),(-w/2-.3,H+1.2,0),(w/2+.3,H+1.2,0)]; e.face(q,[(0,0),(w,0),(w,d/2),(0,d/2)],'seng'); e.face([(p[0],p[1]-.05,p[2]) for p in q[::-1]],[(0,0),(w,0),(w,d/2),(0,d/2)],'seng')
    for s in(-1,1): p=[(s*w/2,H-.02,d/2),(s*w/2,H-.02,-d/2),(s*w/2,H+1.18,0)]; e.face(p if s>0 else p[::-1],[(0,0),(d,0),(d/2,1.2)],'seng_putih'); e.face(p[::-1] if s>0 else p,[(0,0),(d,0),(d/2,1.2)],'seng_putih')
def kriim_pusat():
    k,f=gudang('kriim_pusat',20,14,5.4,'seng_biru','biru_tua','sign_kriim_pusat',14,('krat_kriim','kardus','krat_kriim')); i=k.i; loket(k,-4.6,2.2,3.4,2,'biru_tua'); [palet(i,x,Y,z,'krat_kriim',2,2,2) for x,z in((2.4,.4),(2.4,2.6),(4.6,.4))]; [krat(i,4.2+.5*(q%3),Y+.27*(q//3),2.8,['plastik_merah','cat_hijau','plastik_hijau'][q//3]) for q in range(9)]; i.collide(3.9,2.5,5.5,3.1,0,.8)
    for s in(-1,1): i.box(s*3.6-.9,Y+3.2,-2.05,s*3.6+.9,Y+4.4,-2,'biru_tua'); i.sign(s*3.6-.85,Y+3.25,-1.99,s*3.6+.85,Y+4.35,'rambu_kriim%d'%(1 if s<0 else 2))
    k.done(-10.1,-7.1,10.1,8.2,[-9.9,-6.9,9.9,6.9],5)
def sembako():
    k,f=gudang('sembako',18,12,4.6,'seng_biru','cat_merah','sign_sembako',15,('kardus','krat_air','kardus')); i,p=k.i,k.p; loket(k,-3.6,2.4,3.0,2,'cat_merah'); S=['minyak1','gula1','terigu1','kecap','sambal','garam','tehcelup','kopibubuk','sarden','kental','migoreng','misoto','deterjen','sabun','beras5']
    for j,x in enumerate((-3.6,0,3.6)): rak(i,p,x,-1.9,0,3.0,1.9,S[j*4:j*4+6],11+j,5,True); i.box(x-.9,Y+2.9,-1.2,x+.9,Y+3.5,-1.16,'cat_merah'); i.sign(x-.86,Y+2.93,-1.15,x+.86,Y+3.47,'rambu_sembako%d'%(j+1))
    for a in range(2):
        for q in range(8): sack(k.e,-7.6+a*1.1+(.5 if q%2 else 0),Y+.19*(q//2),f-.2,pi/2,'karung',.95)
    k.e.collide(-8.1,f-.7,-5.6,f+.3,0,.9); [pk(p,'minyak1',5+.14*(q%8),Y+.12+.26*(q//32),f-1.1+.12*(q//8%4)) for q in range(64)]; i.box(4.9,Y,f-1.2,6.2,Y+.12,f-.5,'papan'); i.collide(4.9,f-1.2,6.2,f-.5,0,.7); palet(i,7.2,Y,f-1.0,'krat_air',2,2,2); k.done(-9.1,-6.1,9.1,7.2,[-8.9,-5.9,8.9,5.9],4.4)
def gudang_umum(): k,f=gudang('gudang',16,12,5.2,'seng_putih','cat_biru','sign_gudang',10,('kardus','krat_air','krat_susu')); [palet(k.i,x,Y,.6,['kardus','krat_susu','krat_air'][j],2,2,2) for j,x in enumerate((-2.6,0,2.6))]; mejakerja(k,4.6,3.6,0,'kayu','meja0'); k.done(-8.1,-6.1,8.1,7.2,[-7.9,-5.9,7.9,5.9],5)
def pasar_kit():
    k=K('pasar'); e,i=k.e,k.i; w,d=22,14; e.box(-w/2,-.05,-d/2,w/2,.1,d/2,'beton',.01); k.F(-w/2,-d/2,w/2,d/2,.1)
    for x in(-10.6,-5.3,0,5.3,10.6): [e.box(x-.14,0,z-.14,x+.14,3.6,z+.14,'cat_merah',.01,True) for z in(-6.6,6.6)]; e.tube([(x,3.5,-6.6),(x,3.5,6.6)],.06,'baja',6)
    gable(e,-w/2-.8,w/2+.8,d/2+.8,-d/2-.8,3.6,6.6,'genteng'); e.box(-5,3.0,d/2+.72,5,4.9,d/2+.86,'cat_merah',.02); e.sign(-4.9,3.06,d/2+.87,4.9,4.84,'sign_pasar2')
    for r_,z in enumerate((-3.6,2.0)):
        for c,x in enumerate((-8.4,-4.2,0,4.2,8.4)): kd=['sayur','buah','ikan','ayam','sembako'][(c+r_*2)%5]; lapak(i,x,z,kd,r_*5+c); k.P('jual_%d'%(r_*5+c),x,.1,z-.95,0); k.P('beli_%d'%(r_*5+c),x,.1,z+1.05,pi)
    [k.P('lampu%d'%j,-7+j*7,3.3,0) for j in range(3)]; k.P('pintu',0,.1,d/2+.3,0); k.done(-w/2,-d/2,w/2,d/2+.8)
def resto(id_,papanm,rm,lampur,kursim,aksen):
    """rumah makan terbuka beratap genteng: meja kayu, etalase lauk, dapur aktif di belakang"""
    k=K(id_); e,i,g=k.e,k.i,k.g; w,d=14,11; f=d/2; e.box(-w/2,-.05,-f,w/2,.3,f,'beton',.012,mats={'T':'tegel_terang'}); k.F(-w/2,-f,w/2,f,.3); e.box(-3,-.05,f,3,Y,f+.4,'beton',.01); k.F(-3,f,3,f+.4,Y); y=.3; Z=y-Y
    e.push((0,y,0)); wall(e,'x',-f+.1,-w/2,w/2,3.2,.16,('plester_krem','plester_krem'),[(4.2,5.2,1.2,2.2),(-5.2,-4.2,1.2,2.2)]); [wall(e,'z',s*w/2,-f+.1,-.4,3.2,.16,('plester_krem','plester_krem')) for s in(-1,1)]; wall(i,'x',-2.5,-w/2+.1,w/2-.1,3.0,.12,('plester_putih','plester_krem'),[(-6.2,-5.1,0,2.2),(-2.9,2.9,.95,2.3)])
    for x in(-w/2+.25,-w/6,w/6,w/2-.25):
        for z in((f-.3,.0) if abs(x)>5 else (f-.3,)): e.box(x-.26,0,z-.26,x+.26,.75,z+.26,'bata' if aksen=='bata' else 'batu_alam',.02,True); e.box(x-.12,.75,z-.12,x+.12,3.2,z+.12,'kayu',.02)
    for s in(-1,1): e.box(s*(w/2-.1)-.05,.0,.2,s*(w/2-.1)+.05,.8,f-.5,'papan',.01,True)
    for s in(-1,1): e.box(-w/2+.2 if s<0 else 3.0,0,f-.32,-3.0 if s<0 else w/2-.2,.55,f-.24,'papan',.01,True) if False else None
    e.box(-w/2,3.12,f-.42,w/2,3.32,f-.18,'kayu',.02); e.pop(); hip(e,-w/2-1.1,w/2+1.1,-f-.9,f+1.1,3.55,6.6,rm,top=None); e.box(-4.4,3.75,f+.72,4.4,5.65,f+.84,papanm,.03); e.sign(-4.3,3.82,f+.846,4.3,5.58,'sign_'+id_); [e.tube([(x,5.4,f+.75),(x*.8,5.2,f-1.2)],.03,'baja',5) for x in(-3,3)]
    # spanduk menu berdiri
    e.box(-w/2-1.9,0,f+.55,-w/2-1.82,3.0,f+.62,'kayu'); e.box(-w/2-.5,0,f+.55,-w/2-.42,3.0,f+.62,'kayu'); e.sign(-w/2-1.8,.45,f+.6,-w/2-.52,2.9,'menu_'+id_); e.face([(-w/2-.52,.45,f+.57),(-w/2-1.8,.45,f+.57),(-w/2-1.8,2.9,f+.57),(-w/2-.52,2.9,f+.57)],[(0,0),(1,0),(1,1),(0,1)],'menu_'+id_); e.collide(-w/2-1.9,f+.5,-w/2-.4,f+.66,0,2)
    # etalase lauk dan kasir di depan dapur
    i.push((1.6,y-Y,0)); g.push((1.6,y-Y,0)); q_=etalase(i,g,0,-1.45,0,3.0,1.35,'papan_gelap',.6,2); r=random.Random(5)
    for v,yy in enumerate(q_): [nampan(i,-1.2+.6*j,Y+yy,-1.45,.5,.4,LAUK_[(j+v*5)%8],r) for j in range(5)]
    i.pop(); g.pop(); i.push((-1.5,y,-1.45)); i.box(-1.1,0,-.3,1.1,1.0,.25,'papan_gelap',.01); i.box(-1.15,1.0,-.35,1.15,1.05,.33,'kayu',.01); kasir(i,-.3,1.05,-.05,pi); i.collide(-1.15,-.35,1.15,.33,0,1.05); i.pop(); k.P('staf0',-1.5,y,-2.1,0); k.P('beli',-1.5,y,-.6,pi); [k.P('antre%d'%j,-1.5,y,.2+.8*j,pi) for j in range(2)]; k.P('saji',1.6,y,-2.05,0)
    for j,x in enumerate((-3.4,-1.0,1.4,3.8)): i.box(x-1.0,y,-5.2,x+1.0,y+.85,-4.6,'keramik' if j%2 else 'baja',.01,True); stove(i,x-.3,y+.85,-4.9) if j in(0,2) else nampan(i,x,y+.86,-4.9,.6,.4,LAUK_[j],r)
    for x in(-3.4,1.4): i.push((x-.3,y+.98,-4.9)); i.lathe([(.05,0),(.2,.06),(.26,.14),(.25,.14),(.18,.07),(0,.02)],'baja_gelap',14); i.pop()
    k.P('masak0',-3.4,y,-4.1,pi); k.P('masak1',1.4,y,-4.1,pi); lemari(i,6.4,-3.9,-pi/2,1.6,1.9,'kayu'); k.P('ambil',1.6,y,-3.0,0)
    no=0
    for j,(x,z) in enumerate(((-4.9,.9),(-4.9,3.5),(-1.7,3.6),(1.7,3.6),(4.9,3.5),(4.9,.9))):
        i.push((x,y,z)); i.box(-.75,.7,-.42,.75,.76,.42,'kayu',.012); [i.box(a-.04,0,c-.04,a+.04,.7,c+.04,'kayu_gelap') for a in(-.66,.66) for c in(-.34,.34)]; i.collide(-.7,-.38,.7,.38,0,.76); bottle(i,-.1,.76,0,'saus_hitam',.8,'plastik_merah'); i.box(.08,.76,-.06,.24,.86,.06,'plastik_kuning',.01); i.pop()
        for s in(-1,1):
            kursi(k.t,i,'duduk%d'%no,x-.35 if s<0 else x+.35,z+s*.72,0 if s<0 else pi,kursim,y); no+=1
        k.P('meja%d'%j,x+(1.15 if x<0 else -1.15),y,z,-pi/2 if x<0 else pi/2)
    for x,z in((-4.9,2.2),(0,3.2),(4.9,2.2),(0,.6)):
        i.tube([(x,3.5,z),(x,2.75,z)],.008,'hitam',4)
        if lampur: i.lathe_at=None; i.push((x,2.4,z)); i.lathe([(.26,0),(.3,.1),(.2,.3),(.05,.38)],'anyaman',14); i.lathe([(.05,.38),(.18,.28),(.27,.1),(.24,0)],'anyaman',14); i.ball(0,.14,0,.07,'lampu',8,6); i.pop()
        else: i.ball(x,2.68,z,.07,'lampu',8,6)
    [k.P('lampu%d'%j,x,2.6,z) for j,(x,z) in enumerate(((-4.5,2),(0,2.4),(4.5,2)))]; [pot(e,x,f+.75,1.2) or plant(e,x,.34,f+.75,1.0,n=14) for x in(-5.6,-3.6,3.6,5.8)]; k.P('pintu',0,Y,f+1.0,0); k.P('dalam',0,y,f-1.2,pi); k.done(-w/2-2,-f-.1,w/2+.3,f+1.2,[-w/2+.1,-2.4,w/2-.1,f-.1],3.2)
LAUK_=[('kering',['ayam_goreng'],8,.05),('kuah',['kuah_opor','ayam_goreng'],7,.045),('kering',['ikan_merah'],7,.055),('kering',['tempe','tahu'],14,.034),('kering',['sayur_tua','sayur_muda','wortel'],20,.026),('kuah',['kuah_santan','daging'],10,.035),('kering',['cabai','tomat'],22,.022),('kering',['telur_balado'],9,.036)]
def rumah_ortu():
    """rumah orang tua di Sindanglangu: hijau pucat, keramik hijau tua, pilar putih, garasi motor"""
    k=K('ortu'); e,i=k.e,k.i; y=.3; w=11; x0,x1,z0,z1=-w/2,w/2,-4.5,3.2; Wd='plester_hijaumuda'; e.box(x0-.2,-.05,z0-.2,x1+4.0,y,z1+2.3,'beton',.012,mats={'T':'tegel_merah'}); k.F(x0-.2,z0-.2,x1+4.0,z1+2.3,y); i.box(x0+.1,y-.02,z0+.1,x1-.1,y+.006,z1,'keramik',skip='BNSEW'); e.box(-1.6,-.05,z1+2.3,1.6,Y,z1+2.65,'tegel_merah',.01); k.F(-1.6,z1+2.3,1.6,z1+2.65,Y); H=3.1; W='plester_putih'
    e.push((0,y,0)); jd=[(-4.4,-2.6,.75,2.3),(2.3,4.2,.75,2.3)]; wall(e,'x',z1,x0,x1,H,.16,(W,Wd),[(-.75,.75,0,2.35)]+jd); wall(e,'x',z0,x0,x1,H,.16,(Wd,W),[(-4.3,-3,1,2.2),(-.2,1.2,1.1,2.2),(4,4.7,1.7,2.3)]); wall(e,'z',x0,z0,z1,H,.16,(Wd,W),[(-3.2,-1.8,1,2.2),(.7,2.1,1,2.2)]); wall(e,'z',x1,z0,z1,H,.16,(W,Wd),[(.6,2.0,1,2.2)])
    for a,c,b0,b1 in jd: window(e,'x',z1,a,c,b0,b1,.26,'kayu_gelap',4)
    window(e,'x',z0,-4.3,-3,1,2.2,.24,'kayu_gelap'); window(e,'x',z0,-.2,1.2,1.1,2.2,.24,'kayu_gelap'); window(e,'x',z0,4,4.7,1.7,2.3,.24,'kayu_gelap',1); [window(e,'z',x0,a,c,1,2.2,.24,'kayu_gelap') for a,c in((-3.2,-1.8),(.7,2.1))]; window(e,'z',x1,.6,2.0,1,2.2,.24,'kayu_gelap'); frame(e,'x',z1,-.82,.82,0,2.42,.28,'kayu_gelap',.09,True)
    for s in(-1,1): e.push((s*.74,0,z1-.08),(0,s*1.45,0)); e.box(0 if s<0 else -.72,0,-.03,.72 if s<0 else 0,2.32,.03,'kayu_gelap',.01); [e.box((.12 if s<0 else -.6),a,-.045,(.6 if s<0 else -.12),b_,.045,'kayu',.01) for a,b_ in((.2,1.0),(1.15,2.1))]; e.pop()
    for a,c in((x0,-.85),(.85,x1)): e.box(a,0,z1+.08,c,.7,z1+.1,'keramik_hijau_tua')
    for a in(x0-.1,x1+.08): e.box(a,0,z0,a+.02,.7,z1,'keramik_hijau_tua')
    e.box(x0,H,z0,x1,H+.05,z1+2.1,'plafon')
    for x in(x0+.15,-1.85,1.85,x1-.15): e.box(x-.15,.7,z1+1.8,x+.15,H,z1+2.1,'plester_putih',.02,True); e.box(x-.2,0,z1+1.75,x+.2,.75,z1+2.15,'keramik_hijau_tua',.01); e.box(x-.21,H-.25,z1+1.74,x+.21,H-.1,z1+2.16,'plester_putih',.02)
    e.pop()
    # sekat: ruang tamu, kamar Egi, kamar orang tua, dapur-makan, kamar mandi
    i.push((0,y,0)); P=('plester_putih','plester_putih'); wall(i,'z',1.7,-.6,z1-.1,H,.12,P,[(.1,1.0,0,2.15)]); wall(i,'x',-.6,x0+.1,x1-.1,H,.12,P,[(-3.0,-2.1,0,2.15),(-.4,.9,0,2.3)]); wall(i,'z',-1.6,z0+.1,-.6,H,.12,P); wall(i,'z',3.3,z0+.1,-.6,H,.12,P,[(-1.9,-1.1,0,2.1)])
    for a in((-2.55,-.54),): pass
    i.pop()
    for n_,q in(('lampu0',(-2,.0+3.0,1.4)),('lampu1',(3.6,3.0,1.4)),('lampu2',(-3.6,3.0,-2.6)),('lampu3',(.8,3.0,-2.6))): lamp(i,q[0],q[1]+.35,q[2],.2); k.P(n_,q[0],q[1],q[2])
    # ruang tamu
    sofa(i,-4.7,1.4,pi/2,2.0,'kain_cokelat',y); k.P('duduk0',-4.62,y,1.0,pi/2); k.P('duduk1',-4.62,y,1.75,pi/2); sofa(i,-2.5,2.62,pi,1.7,'kain_cokelat',y); k.P('duduk2',-2.9,y,2.55,pi); k.P('duduk3',-2.15,y,2.55,pi); i.box(-3.2,y,.9,-2.0,y+.42,1.7,'kayu',.02,True); i.lathe_dummy=0; i.push((-2.6,y+.42,1.3)); i.lathe([(0,0),(.12,0),(.14,.02),(0,.02)],'keramik_kloset',14); [cup(i,-.3+.3*q,.0,.18,'keramik_kloset',.8) for q in range(3)]; i.pop(); tv(i,-.9,-.28,0,y) if False else None; i.box(-1.9,y,-.5,-.6,y+.5,-.15,'kayu',.01,True); i.box(-1.75,y+.55,-.42,-.75,y+1.15,-.36,'cat_hitam',.01); i.sign(-1.72,y+.58,-.355,-.78,y+1.12,'layar_tv'); i.box(-3.9,y+1.5,-.53,-3.3,y+2.2,-.5,'kayu'); i.sign(-3.86,y+1.54,-.495,-3.34,y+2.16,'foto_keluarga')
    # kamar Egi
    bed(i,4.5,1.6,1.2,2,pi,1,y); k.P('kasur',4.5,y+.5,1.6,0); k.P('sisi_kasur',3.55,y,1.9,-pi/2); wardrobe(i,2.6,-.28,1.2,2,0,y)
    # kamar orang tua
    bed(i,-4.3,-2.9,1.6,2,0,1,y); wardrobe(i,-2.3,-4.15,1.2,2,0,y)
    # dapur dan meja makan
    i.box(-1.3,y,-4.35,1.6,y+.85,-3.8,'keramik',.01,True); stove(i,-.7,y+.85,-4.08); sink(i,.8,y+.86,-4.08) if False else None; k.P('masak',-.7,y,-3.35,pi); fridge(i,2.7,-4.0,0,y); meja(i,.8,-2.05,1.5,.85,.74,'kayu','kayu',y); no=4
    for x,z,ry in((.4,-2.75,0),(1.2,-2.75,0),(.4,-1.35,pi),(1.2,-1.35,pi)): kursi(k.t,i,'duduk%d'%no,x,z,ry,'kayu',y); no+=1
    k.P('makan',.4,y,-2.75,0)
    # kamar mandi
    i.box(3.4,y-.0,-4.35,5.3,y+.02,-.7,'keramik_biru'); toilet(i,4.9,-3.8,y,0); i.box(3.45,y,-3.0,4.2,y+.75,-2.2,'keramik_biru',.02,True); i.box(3.5,y+.6,-2.95,4.15,y+.7,-2.25,'air'); k.P('mandi',4.7,y,-1.9,-pi/2)
    # teras: bangku kayu panjang dan pot
    for x in(-3.5,3.4): e.box(x-.95,y+.4,z1+.35,x+.95,y+.46,z1+.85,'kayu',.012); e.box(x-.95,y+.46,z1+.32,x+.95,y+1.0,z1+.38,'kayu',.012); [e.box(x+u-.04,y,z1+.4,x+u+.04,y+.46,z1+.8,'kayu') for u in(-.85,.85)]; e.collide(x-.95,z1+.3,x+.95,z1+.85,0,1)
    k.P('teras0',-3.9,y,z1+.62,0); k.P('teras1',-3.1,y,z1+.62,0); k.P('teras2',3.0,y,z1+.62,0); k.P('teras3',3.8,y,z1+.62,0); random.seed(4); [pot(e,x,z1+2.75,1.3) or plant(e,x,.36,z1+2.75,1.0,n=14) for x in(-5,-3.6,-2.2,2.4,4.6)]
    gable(e,x0-.8,x1+.7,z1+2.75,z0-.9,H+y+.12,6.1,'genteng',gablemat=Wd,wz=(z0,z1))
    # garasi di kanan
    e.push((0,y,0)); wall(e,'z',x1+3.7,z0+.6,z1,2.8,.14,(W,Wd)); wall(e,'x',z0+.6,x1,x1+3.7,2.8,.14,(Wd,W)); e.box(x1+.1,2.5,z1-.1,x1+3.7,2.85,z1+.05,Wd); e.pop(); q=[(x1+.4,3.2,z1+1.2),(x1+4.2,3.2,z1+1.2),(x1+4.2,4.3,z0+.2),(x1+.4,4.3,z0+.2)]; e.face(q,[(0,0),(3.8,0),(3.8,7.6),(0,7.6)],'genteng'); e.face([(p[0],p[1]-.08,p[2]) for p in q[::-1]],[(0,0),(3.8,0),(3.8,7.6),(0,7.6)],'papan'); k.P('garasi',x1+1.9,y,.4,0); [e.box(x1+3.2,y+.2*j,-2.4+.5*j,x1+3.6,y+.2+.2*j,-1.8+.4*j,'kardus') for j in range(3)]; lemari(i,x1+.45,-2.2,pi/2,1.4,1.7,'kayu') if False else None
    k.P('pintu',0,y,z1+1.2,0); k.P('dalam',0,y,z1-1,pi); k.done(x0-.8,z0-.9,x1+4.2,z1+2.8,[x0+.1,z0+.1,x1-.1,z1-.1],3.1)
def niaga():
    tokomiras('jono',8,6.4,'seng','cat_marun','seng',  'led_hangat',False); tokomiras('sumberjaya',8.4,6.6,'panel_abu','cat_hitam',None,'led_hangat',False,1); tokomiras('corner',9,6.8,'plester_abu','cat_hitam',None,'neon_ungu',True); tokomiras('depot88',8.8,6.6,'plester_putih','cat_hitam','kanopi_loreng','led_putih',True); tokomiras('kriim_kota',12,8,'seng_putih','biru_tua',None,'led_putih',True,0)
    kriim_pusat(); sembako(); gudang_umum(); pasar_kit(); resto('mergosari','cat_marun','genteng',False,'kayu','bata'); resto('eyang','papan_gelap','genteng_tua',True,'kayu_gelap','batu'); rumah_ortu()
