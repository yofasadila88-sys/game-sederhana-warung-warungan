"""Armada: mobil dan motor dealer, bus, angkot, travel, taksi, dan truk. Muka = +z, dasar ban y=0, sopir di kanan (-x).
Anak: *_wfl *_wfr *_wl *_wr (poros roda mobil), *_steer *_wf *_wl (motor), *_setir, *_bk (body kit), *_audio, *_kn0/_kn1 (knalpot), *_aks. Rodanya sendiri: roda_*, rodam_*."""
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from lib import *
DATA={}; OUT=[]
def lerp(a,b,t): return a+(b-a)*t
def prof(P,z):
    """P: (z,y) dari belakang ke depan"""
    if z<=P[0][0]: return P[0][1]
    for a,c in zip(P,P[1:]):
        if z<=c[0]: t=(z-a[0])/max(1e-6,c[0]-a[0]); return lerp(a[1],c[1],t)
    return P[-1][1]
def se(m,st,mat,n=14,capa=True,capb=True,p=2.6):
    """selongsong: (z,x,y,rx,ry) belakang ke depan, irisan superelips"""
    R=[]
    for q in st:
        z,x,y,rx,ry=q[:5]; r=[]
        for k in range(n):
            a=2*pi*k/n; c,s=math.cos(a),math.sin(a); r.append((x+rx*math.copysign(abs(c)**(2/p),c),y+ry*math.copysign(abs(s)**(2/p),s),z))
        R.append(r)
    m.grid(R,mat,capa=capa,capb=capb)
# ------------------------------------------------------------------ roda
def roda(n,des,rim='velg',lebar=.34,prof_=.66):
    """roda jari-jari 1 pada sumbu x; sisi luar +x"""
    m=M(n); w=lebar/2; r=prof_
    with m.push(r=(0,0,-pi/2)):
        m.lathe([(r,-w),(.9,-w*1.05),(.985,-w*.8),(1,-w*.5),(1,w*.5),(.985,w*.8),(.9,w*1.05),(r,w)],'karet',40)
        for k in(-.45,0,.45): m.lathe([(1.004,w*k-.012),(1.004,w*k+.012)],'cat_hitam',40)
        m.lathe([(0,-w*.5),(r*.96,-w*.6),(r,-w)],'velg_gelap',32); m.lathe([(r,w),(r*.95,w*.92),(r*.93,w*.2),(r*.9,-w*.2),(0,-w*.2)],rim if des!='baja' else 'velg_gelap',36)
        m.cyl(0,-w*.2,0,r*.62,w*.18,'baja',28); m.cyl(0,-w*.2,0,r*.2,w*.95,rim,18); m.cyl(0,w*.75,0,r*.13,w*.08,'cat_hitam',14)
        def jari(a,r0,r1,b0,b1,y0,y1,t=.05,mt=rim):
            m.push(r=(0,a,0)); q=[(-b0,y0,r0),(b0,y0,r0),(b1,y1,r1),(-b1,y1,r1)]; m.face(q[::-1] if 0 else q,[(0,0)]*4,mt); d=[(x,y-t,z) for x,y,z in q]; m.face([q[1],q[0],d[0],d[1]][::-1],[(0,0)]*4,mt); m.face([q[0],q[3],d[3],d[0]],[(0,0)]*4,mt)if 0 else None
            for i,j in((0,3),(2,1)): m.face([q[i],q[j],d[j],d[i]],[(0,0)]*4,mt)
            for i,j in((3,0),(1,2)): m.face([q[i],q[j],d[j],d[i]],[(0,0)]*4,mt) if 0 else None
            m.pop()
        N={'std':5,'palang':5,'jala':10,'turbin':12,'offroad':6,'baja':8}[des]
        for i in range(N):
            a=2*pi*i/N
            if des=='std':
                for s in(-1,1): jari(a+s*.17,r*.15,r*.95,r*.07,r*.06,w*.72,w*.8,.09)
            elif des=='palang': jari(a,r*.12,r*.96,r*.17,r*.11,w*.62,w*.9,.12)
            elif des=='jala':
                for s in(-1,1): jari(a+s*.09,r*.15,r*.95,r*.045,r*.04,w*.7,w*.86,.07)
            elif des=='turbin': jari(a,r*.15,r*.96,r*.035,r*.1,w*.75,w*.82,.05)
            elif des=='offroad': jari(a,r*.15,r*.95,r*.2,r*.16,w*.5,w*.7,.1,'velg_gelap'); m.cyl(r*.86*math.sin(a+.5),w*.8,r*.86*math.cos(a+.5),r*.04,w*.14,'krom',6)
            else: jari(a,r*.3,r*.94,r*.14,r*.14,w*.45,w*.5,.05,'baja')
        for i in range(5): a=2*pi*i/5+.3; m.cyl(r*.27*math.sin(a),w*.55,r*.27*math.cos(a),r*.03,w*.2,'baja_gelap',6)
        if des=='baja': m.lathe([(0,w*.75),(r*.55,w*.72),(r*.9,w*.6)][::-1],'velg',28)
        if des in('palang','turbin'): m.lathe([(r*.97,w*1.0),(r*.93,w*.98)],'krom',36)
    m.smooth=35; OUT.append(m.build())
def rodam(n,des,w=.17,r=.72):
    m=M(n)
    with m.push(r=(0,0,-pi/2)):
        h=w; m.lathe([(r,-h*.8),(.86,-h),(.96,-h*.7),(1,-h*.25),(1,h*.25),(.96,h*.7),(.86,h),(r,h*.8)],'karet',36); m.lathe([(r,h*.8),(r*.93,h*.62),(r*.9,h*.2),(r*.9,-h*.2),(r*.93,-h*.62),(r,-h*.8)],'velg',34)
        m.lathe([(0,-h*1.1),(r*.2,-h*1.1),(r*.2,h*1.1),(0,h*1.1)],'velg',14); m.lathe([(r*.32,h*.98),(r*.58,h*.98),(r*.58,h*1.06),(r*.32,h*1.06)],'krom',26); m.lathe([(r*.32,-h*1.06),(r*.58,-h*1.06),(r*.58,-h*.98),(r*.32,-h*.98)],'krom',26)
    if des=='jari':
        for i in range(28): a=2*pi*i/28; s=.6*w if i%2 else -.6*w; o=a+(.35 if i%4<2 else -.35); m.tube([(s,math.cos(o)*r*.18,math.sin(o)*r*.18),(0,math.cos(a)*r*.92,math.sin(a)*r*.92)],.008,'krom',3,cap=False)
    else:
        N={'std':5,'racing':3,'tapak':7}[des]
        for i in range(N):
            a=2*pi*i/N
            for s in((-1,1) if des!='tapak' else (0,)):
                b_=a+s*(.2 if des=='racing' else .13); m.push(r=(b_,0,0)); m.box(-w*.42,r*.12,-.045,w*.42,r*.95,.045,'velg',.015); m.pop()
    OUT.append(m.build())
# ------------------------------------------------------------------ bodi mobil
def bodi(m,L,W,T,g,R,ax,yb,win,kaca,wf=.15,wr=.08,ty=.16,sill=None,lis='cat_hitam',arch=.055,atap=None,noglass=False,ujung=.55):
    """T: garis atap (z,y) belakang→depan; ax: poros roda; yb(z): garis sabuk; win: [(z0,z1)] kaca samping; kaca: [(z0,z1)] kaca depan/belakang"""
    h=L/2; Ra=R+arch; Z=set([-h,-h+.03,-h+.1,-h+.25,h-.25,h-.1,h-.03,h]+[z for z,_ in T]+[q for a in win+kaca for q in a])
    for z in ax: Z|={z+Ra*math.sin(a) for a in [(-pi/2+pi*i/12) for i in range(13)]}|{z-Ra-.004,z+Ra+.004}
    s=-h
    while s<h: Z.add(round(s,3)); s+=.3
    Z=sorted(Z); Q=[Z[0]]
    for z in Z[1:]:
        if z-Q[-1]>.0035: Q.append(z)
    Z=[z for z in Q if -h<=z<=h]
    def low(z):
        y=g; e=(h-abs(z))
        if e<.12: y=g+(.12-e)*.5
        for a in ax:
            d=abs(z-a)
            if d<=Ra+.0005: y=max(y,R+math.sqrt(max(0,Ra*Ra-d*d)))
        return y
    def hw(z):
        e=h-abs(z); k=wf if z>0 else wr; t=max(0,1-e/ujung); return W/2*(1-k*t**2.6)
    S=[]
    for z in Z:
        w=hw(z); yl=low(z); b_=yb(z); t=max(prof(T,z),b_+.03); c=t-b_; f=min(1,c/.55); b_=max(b_,yl+.06); x5=w*(.95-ty*f); y5=t-.02-.06*f
        S.append([(w*.955,yl),(w*.995,yl+(b_-yl)*.22),(w,yl+(b_-yl)*.62),(w*.982,b_),(w*(.965 if f>.2 else .95),b_+.018),(x5,y5),(x5*.86,t-.006),(0,t)])
    n=len(S[0]); inn=lambda z0,z1,L_:any(z0>=a-.002 and z1<=b_+.002 for a,b_ in L_)
    for i in range(len(Z)-1):
        z0,z1=Z[i],Z[i+1]
        for k in range(n-1):
            mt='cat_mobil'
            if k==3: mt=lis
            if k==0 and sill: mt=sill
            if k==4 and inn(z0,z1,win): mt='kaca_film'
            if k==6 and inn(z0,z1,kaca): mt='kaca_film'
            if atap and k>=5 and prof(T,z0)>yb(z0)+.4 and not inn(z0,z1,kaca): mt=atap
            if noglass and mt=='kaca_film': mt='kaca_gelap'
            for s in(1,-1):
                q=[(s*S[i][k][0],S[i][k][1],z0),(s*S[i][k+1][0],S[i][k+1][1],z0),(s*S[i+1][k+1][0],S[i+1][k+1][1],z1),(s*S[i+1][k][0],S[i+1][k][1],z1)]; q=q if s>0 else q[::-1]; m.face(q,[(p[2]*.4,p[1]*.4) for p in q],mt)
    for i,s in((0,-1),(-1,1)):
        P=[(x,y,Z[i]) for x,y in S[i]]+[(-x,y,Z[i]) for x,y in S[i][-2::-1]]; P=P if s>0 else P[::-1]; m.face(P,[(p[0]*.4,p[1]*.4) for p in P],'cat_mobil')
    for a in ax: # rumah roda
        A=[a_ for a_ in [i*pi/12 for i in range(13)]]
        for s in(-1,1):
            w=hw(a); G=[[(s*w*.95,R+math.sin(t)*Ra,a+math.cos(t)*Ra),(s*(w-.3),R+math.sin(t)*Ra,a+math.cos(t)*Ra)] for t in A]; G=G if s<0 else [r[::-1] for r in G]; m.grid(G,'cat_hitam',closeu=False); m.grid([r[::-1] for r in G],'cat_hitam',closeu=False); m.box(s*(w-.3)-.01,g,a-Ra,s*(w-.3)+.01,R+Ra,a+Ra,'cat_hitam')
            m.tube([(s*(w-.004),R+math.sin(t)*(Ra+.012),a+math.cos(t)*(Ra+.012)) for t in A],.016 if sill else .008,'cat_hitam' if sill else 'cat_mobil',6)
    m.box(-W/2+.1,g+.01,-h+.12,W/2-.1,g+.05,h-.12,'cat_hitam'); return hw,S,Z
def interior(m,n,W,g,H,ys,rows,zd,rz,cap=5,wy=0,panjang=.0):
    """lantai, jok, dasbor. rows: [(z, jumlah)] baris jok; pertama = depan"""
    fl=g+.09; w=W/2-.09; m.box(-w,fl-.03,rz,w,fl,zd+.35,'karpet_abu'); D=[]
    def jok(x,z,wd):
        m.box(x-wd/2,fl+.02,z-.2,x+wd/2,ys,z+.3,'jok_mobil',.045); m.push((x,ys-.05,z-.19),(-.2,0,0)); m.box(-wd/2,0,-.09,wd/2,.6,.05,'jok_mobil',.05); m.pop()
    def kep(x,z): m.push((x,ys-.05,z-.19),(-.2,0,0)); m.box(-.13,.61,-.07,.13,.8,.03,'jok_mobil',.04); m.pop()
    for i,(z,c) in enumerate(rows):
        if i==0:
            for s in(-1,1): jok(s*W*.215,z,.5); kep(s*W*.215,z); D.append([round(s*W*.215,3),round(ys,3),round(z,3)])
        else:
            q=W*.74; jok(0,z,q); xs=[-W*.24,W*.24]+([0] if c>2 else []); [kep(x,z) for x in xs[:2]]; D+=[[round(x,3),round(ys,3),round(z,3)] for x in xs]
    m.box(-w,fl+.3,zd-.02,w,ys+.32,zd+.3,'plastik_dasbor',.05); m.box(-w,fl,zd+.1,w,fl+.34,zd+.32,'plastik_dasbor'); m.box(-.16,fl,rows[0][0]-.1,.16,ys-.02,zd+.02,'plastik_dasbor',.03); m.box(-.13,ys+.12,zd-.035,.13,ys+.29,zd-.018,'layar_mobil'); m.box(-W*.215-.14,ys+.27,zd-.03,-W*.215+.14,ys+.38,zd+.06,'plastik_dasbor',.02)
    for s in(-1,1): m.face([(s*(w+.02),fl,rz),(s*(w+.02),fl,zd+.3),(s*(w+.02),ys+.34,zd+.3),(s*(w+.02),ys+.34,rz)][::s],[(0,0)]*4,'plastik_dasbor')
    st=M(n+'_setir',(-W*.215,ys+.3,zd-.17)); st.push(r=(-.42,0,0)); st.torus(.175,.014,'cat_hitam',24,7,'z'); st.box(-.17,-.015,-.01,.17,.015,.01,'cat_hitam',.004); st.box(-.015,-.17,-.01,.015,0,.01,'cat_hitam',.004); st.cyl(0,0,0,.001,.001,'cat_hitam',4); st.box(-.06,-.045,-.02,.06,.045,.025,'cat_hitam',.015); st.pop(); return st,D
def muka(m,mk,L,W,yn,g,kind,hw,yb,lw=None):
    """wajah menurut merek: kisi-kisi, lampu, bemper, plat, dan logo"""
    z=L/2; w=hw(z); yl=yn-.13; big=kind in('suv','mpv'); hy=.17 if big else .14
    def bx(x0,y0,x1,y1,mat,d=.012,b_=.008,z0=z,back=.12): m.box(x0,y0,z0-back,x1,y1,z0+d,mat,b_)
    lx=w*.99
    if mk=='toyota': bx(-w*.62,g+.2,w*.62,yn-.2,'cat_hitam',.014); [bx(-w*.6,y,w*.6,y+.016,'baja_gelap',.024) for y in [g+.25+.055*i for i in range(int((yn-.25-g-.25)/.055))]]; bx(-w*.66,yn-.2,w*.66,yn-.165,'krom',.028); bx(-w*.55,yn-.15,w*.55,yn-.11,'cat_hitam',.012)
    elif mk=='honda': bx(-w*.6,yn-.33,w*.6,yn-.06,'cat_hitam',.014); [bx(-w*.57,yn-.31+.05*i,w*.57,yn-.296+.05*i,'baja_gelap',.024) for i in range(5)]; bx(-w*.62,yn-.075,w*.62,yn-.045,'krom',.03); bx(-w*.7,g+.12,w*.7,g+.27,'cat_hitam',.016)
    elif mk=='mitsubishi':
        bx(-w*.42,g+.22,w*.42,yn-.07,'cat_hitam',.014); [bx(-w*.4,yn-.15-.07*i,w*.4,yn-.13-.07*i,'krom',.026) for i in range(3)]
        for s in(-1,1): m.tube([(s*w*.45,yn-.05,z+.016),(s*w*.5,yn-.2,z+.02),(s*w*.72,g+.26,z+.0),(s*w*.6,g+.16,z+.014)],.02,'krom',7)
    else: bx(-w*.52,yn-.3,w*.52,yn-.07,'cat_hitam',.014); [bx(-w*.5+w*.1*i-.01,yn-.29,-w*.5+w*.1*i+.01,yn-.08,'krom',.026) for i in range(11)]; bx(-w*.56,yn-.315,w*.56,yn-.29,'krom',.03); bx(-w*.62,g+.13,w*.62,g+.26,'cat_hitam',.014)
    for s in(-1,1): # lampu depan membungkus sudut
        y1=yn-.07; y0=y1-hy*(.8 if mk!='mitsubishi' else .55); Q=[(s*w*.62,z+.014,.02,0)]+[(s*(hw(z-d)+.012),z-d+(.014 if d==0 else 0),0 if d<.2 else (d-.2)*.35,(d-.1)*.12 if d>.1 else 0) for d in(0,.05,.11,.18,.26,.34)]
        for p,q in zip(Q,Q[1:]):
            f=[(p[0],y0+p[2],p[1]),(q[0],y0+q[2],q[1]),(q[0],y1+q[3]*.3,q[1]),(p[0],y1+p[3]*.3,p[1])]; m.face(f if s>0 else f[::-1],[(0,0),(1,0),(1,1),(0,1)],'lampu_mobil')
        m.tube([(p[0],y0+p[2],p[1]) for p in Q],.009,'krom',5); m.tube([(p[0],y1+p[3]*.3,p[1]) for p in Q],.008,'cat_hitam',5)
        if mk=='mitsubishi': bx(s*w*.62,g+.3,s*w*.94,g+.5,'cat_hitam',.0,.02); [m.ball(s*w*.78,g+.35+.1*k_,z+.004,(.05,.045,.02),'lampu_mobil',10,6) for k_ in(0,1)]
        else: bx(s*w*.7,g+.1,s*w*.93,g+.2,'cat_hitam',.004,.02); m.ball(s*w*.82,g+.15,z+.006,(.045,.035,.015),'lampu_mobil',10,6)
    bx(-w*.9,g+.02,w*.9,g+.085,'cat_hitam' if not big else 'baja_gelap',.02); m.sign(-.2,g+.13,z+.034,.2,g+.24,'plat'); k=.085 if mk!='toyota' else .1; yy=yn-.12 if mk!='honda' else yn-.17; m.sign(-k,yy-k*.62,z+.034,k,yy+k*.62,'logo_'+mk)
def buntut(m,mk,L,W,yt,g,kind,hw,tegak):
    z=-L/2; w=hw(z)
    for s in(-1,1):
        y1=yt-.03; y0=y1-(.36 if tegak else .15); Q=[(s*w*(.74 if tegak else .5),z-.014)]+[(s*(hw(z+d)+.012),z+d-(.014 if d==0 else 0)) for d in(0,.05,.12,.2)]
        for p,q in zip(Q,Q[1:]):
            f=[(p[0],y0,p[1]),(q[0],y0,q[1]),(q[0],y1,q[1]),(p[0],y1,p[1])]; m.face(f[::-1] if s>0 else f,[(0,0),(1,0),(1,1),(0,1)],'lampu_rem')
        for y in(y0,y1): m.tube([(p[0],y,p[1]) for p in Q],.007,'cat_hitam',5)
    m.box(-w*.5,yt-.17,z-.018,w*.5,yt-.14,z+.05,'krom' if kind!='kecil' else 'cat_hitam',.006); m.box(-w*.92,g+.03,z-.035,w*.92,g+.16,z+.1,'cat_hitam',.03); m.box(-.24,yt-.36,z-.012,.24,yt-.22,z+.05,'cat_hitam',.01)
    m.push((0,0,z-.02),(0,pi,0)); m.sign(-.2,yt-.345,0,.2,yt-.235,'plat'); m.sign(-.075,yt-.13,.004,.075,yt-.03,'logo_'+mk); m.pop()
def mobil(n,mk,kind,L,W,H,wb,R,g,yh,zc,zrf,zrr,zt,ytb,rows,roof=None,pil=(),rail=False,ban=False,lis='cat_hitam',tegak=True,muat=5,pick=False):
    """satu mobil penumpang lengkap"""
    h=L/2; r=empty(n); m=M(n+'_bodi',(0,0,0),r); zf=h-(L-wb)*.46; zr=zf-wb; yn=yh-.13
    T=[(-h,ytb-.04),(-h+.05,ytb),(zt,ytb+.02),(zrr,H-.035),(lerp(zrr,zrf,.5),H),(zrf,H-.03),(zc,yh+.02),(h-.35,yh-.045),(h-.1,yn-.01),(h,yn-.04)]
    yb=lambda z: prof([(-h,ytb-.1),(zr,ytb-.09),(zc-.2,yh-.04),(zc,yh-.03),(h-.3,yh-.085),(h,yn-.1)],z)
    a=[zt+.12]+[p for p in pil]+[zc-.22]; win=[(a[i]+(.045 if i else 0),a[i+1]-(.045 if i<len(a)-2 else 0)) for i in range(len(a)-1)]
    hw,S,Z=bodi(m,L,W,T,g,R,(zf,zr),yb,win,[(zrf,zc),(zt,zrr)],sill='cat_hitam' if kind=='suv' else None,atap=roof)
    ys=min(.74,max(.47,H-1.1)); st,D=interior(m,n,W,g,H,ys,rows,zc-.42,-h+.35); st.parent=r; OUT.append(r); OUT.append(st.build())
    muka(m,mk,L,W,yn,g,kind,hw,yb); buntut(m,mk,L,W,ytb-.02,g,kind,hw,tegak)
    # garis pintu, gagang, spion, talang
    for s in(-1,1):
        for z in [zc-.12]+[p for p in pil[1 if len(pil)>2 else 0:]]: w=hw(z); m.tube([(s*w*.995,g+.12,z-.04),(s*w*1.001,g+(yb(z)-g)*.5,z),(s*w*.984,yb(z),z)],.004,'cat_hitam',4)
        for z in pil[-2:]: m.box(s*hw(z)*1.0-.012,yb(z)-.13,z+.05,s*hw(z)+.02,yb(z)-.1,z+.23,'krom' if kind!='kecil' else 'cat_mobil',.006)
        z=zc-.3; x=hw(z); m.box(s*(x-.03),yh+.0,z-.02,s*(x+.08),yh+.035,z+.03,'cat_hitam',.008); se(m,[(z-.02,s*(x+.15),yh+.07,.105,.075),(z+.05,s*(x+.15),yh+.07,.1,.07),(z+.1,s*(x+.14),yh+.065,.06,.045)],'cat_mobil',12); m.box(s*(x+.15)-.085,yh+.015,z-.026,s*(x+.15)+.085,yh+.125,z-.018,'cermin')
        if rail: m.tube([(s*W*.355,H-.02,zrr+.1),(s*W*.36,H+.045,zrr+.25),(s*W*.36,H+.045,zrf-.25),(s*W*.355,H-.02,zrf-.1)],.018,'baja',6)
        m.box(s*(hw(0)-.03),g-.01,zr+R+.12,s*(hw(0)+.012),g+.07,zf-R-.12,'cat_hitam',.015)
        m.box(s*(hw(0)*.99),g+.2,zr+R+.15,s*(hw(0)+.014),g+.24,zf-R-.15,'krom' if kind=='suv' else 'cat_mobil',.006)
    m.tube([(.12,H-.01,zrr+.12),(.12,H+.05,zrr+.02)],.02,'cat_hitam',6); m.tube([(-.5,yh+.035,zc-.0),(.1,yh+.06,zc-.03)],.008,'cat_hitam',4)
    if ban: # ban cadangan di belakang
        pass
    m.box(-W*.36,H-.075,zrr-.12,W*.36,H-.045,zrr+.12,'cat_mobil',.012) # spoiler atap bawaan
    m.tube([(W*.28,g+.02,-h+.4),(W*.28,g+.02,-h-.02)],.028,'krom',8)
    m.smooth=38; OUT.append(m.build())
    # body kit
    k=M(n+'_bk',(0,0,0),r); w=hw(h-.05); k.box(-w*1.0,g-.05,h-.3,w*1.0,g+.03,h+.055,'cat_mobil',.02); k.box(-w*.96,g-.065,h-.28,w*.96,g-.045,h+.085,'cat_hitam',.006); w=hw(-h+.05); k.box(-w,g-.03,-h-.05,w,g+.05,-h+.25,'cat_mobil',.02); [k.box(x-.012,g-.06,-h-.055,x+.012,g+.06,-h+.1,'cat_hitam') for x in(-.45,-.22,.22,.45)]; [k.tube([(s*w*.62,g+.03,-h+.2),(s*w*.62,g+.03,-h-.07)],.042,'krom',10) for s in(-1,1)]
    for s in(-1,1): k.box(s*(W/2-.05),g-.06,zr+R+.08,s*(W/2+.045),g+.04,zf-R-.08,'cat_mobil',.02)
    for s in(-1,1): k.box(s*W*.34-.02,H-.05,zrr-.13,s*W*.34+.02,H+.075,zrr+.03,'cat_mobil',.008)
    k.box(-W*.42,H+.06,zrr-.2,W*.42,H+.09,zrr+.05,'cat_mobil',.012); OUT.append(k.build())
    k=M(n+'_audio',(0,0,0),r); z=zt+.1 if len(rows)<3 else -h+.32; k.box(-W*.34,g+.1,z-.02,W*.34,g+.5,z+.24,'cat_hitam',.02); [k.push((s*W*.17,g+.3,z-.02),(-pi/2,0,0)) and k.lathe([(0,.0),(.04,.02),(.12,-.02),(.15,.015),(.155,.0)],'velg_gelap',20) and k.pop() for s in(-1,1)]; [(k.push((s*W*.17,g+.3,z-.035)),k.torus(.15,.014,'neon_biru',22,6,'z'),k.pop()) for s in(-1,1)]; OUT.append(k.build())
    for nm,x,z in(('_wfl',1,zf),('_wfr',-1,zf),('_wl',1,zr),('_wr',-1,zr)): OUT.append(empty(n+nm,(x*(W/2-.125),R,z),r))
    DATA[n]=dict(x0=0,x1=0,z0=-.5,z1=0,yc=1,seat=D[0],hand=[.16,round(ys+.33,3),round(zc-.6,3)],foot=[.12,round(g+.12,3),round(zc-.35,3)],inside=True,wheel=R,wb=wb,len=[round(-h,3),round(h,3)],width=round(W/2,3),H=H,kursi=D,setir=-.42)
# ------------------------------------------------------------------ kendaraan besar
def besar(n,L,W,H,g,R,zf,zr,rows,cols,yf,kac0,dua=False,muka_='bus',liv=None,pnp=True,mk=None,pintu=None,dbl=False,moncong=0,papan='papan_tujuan'):
    """bus, angkot, travel: badan kotak membulat dengan jok penumpang"""
    h=L/2; r=empty(n); m=M(n+'_bodi',(0,0,0),r); vy=kac0; T=[(-h,H-.25),(-h+.08,H-.06),(-h+.3,H),(h-.9-moncong,H),(h-.45-moncong,H-.07),(h-.12-moncong*.9,vy+.1),(h-moncong*.5,vy-.02),(h,vy-.08-moncong*.2)]
    yb=lambda z:prof([(-h,vy),(h-.3-moncong,vy),(h,vy-.12-moncong*.25)],z); zw=h-.5-moncong; a=-h+.35; q=[]; k=max(2,round((zw-a)/(1.25 if L>6 else .95))); q=[(a+(zw-a)*i/k+.04,a+(zw-a)*(i+1)/k-.04) for i in range(k)]
    hw,S,Z=bodi(m,L,W,T,g,R,(zf,zr),yb,q,[(h-.45-moncong,h-.12-moncong*.9)],wf=.07 if L>6 else .1,wr=.03,ty=.05,ujung=.4)
    fl=yf; w=W/2-.07; m.box(-w,fl-.04,-h+.15,w,fl,h-.25-moncong*.6,'karpet_abu'); ys=fl+.44; D=[]; dz=rows[1]
    def jok(x,z,wd,ry=0):
        m.push((x,fl,z),(0,ry,0)); m.box(-wd/2,.1,-.2,wd/2,.44,.24,'jok_bus',.04); m.push((0,.4,-.19),(-.16,0,0)); m.box(-wd/2,0,-.07,wd/2,.62,.04,'jok_bus',.04); m.box(-wd/2+.04,.56,-.075,wd/2-.04,.66,.045,'kain_putih',.03); m.pop(); m.pop()
    zd=h-.75-moncong; dx=-W*.26; jok(dx,zd-.2,.48); D.append([round(dx,3),round(ys,3),round(zd-.2,3)])
    if muka_!='bus': jok(-dx,zd-.2,.48); D.append([round(-dx,3),round(ys,3),round(zd-.2,3)])
    kursi=[]
    if cols=='hadap': # angkot: dua bangku memanjang berhadapan
        for s in(-1,1):
            z0,z1=-h+.3,(.75 if s<0 else .15); m.box(s*(w-.42),fl,z0,s*(w-.02),fl+.42,z1,'jok_bus',.03); m.box(s*(w-.08),fl+.42,z0,s*(w-.0),fl+.85,z1,'jok_bus',.03); c=int((z1-z0)/.46)
            for i in range(c): kursi.append([round(s*(w-.24),3),round(fl+.42,3),round(z0+.24+i*.46,3),round(-s*pi/2,4)])
    else:
        z=zd-.2-rows[0]
        while z>-h+.35:
            for x in cols:
                if pintu and x>0 and abs(z-pintu)<.75: continue
                jok(x,z,.42); kursi.append([x,round(ys,3),round(z,3)])
            z-=dz
    m.box(-w,fl,zd+.32,w,ys+.3,zd+.6,'plastik_dasbor',.05); st=M(n+'_setir',(dx,ys+.33,zd+.24),r); st.push(r=(-1.0 if L>6 else -.7,0,0)); st.torus(.22 if L>6 else .18,.016,'cat_hitam',24,7,'z'); st.box(-.2 if L>6 else -.16,-.015,-.01,.2 if L>6 else .16,.015,.01,'cat_hitam'); st.pop(); OUT.append(r); OUT.append(st.build())
    for s in(-1,1): m.face([(s*(w+.03),fl,-h+.15),(s*(w+.03),fl,zd+.5),(s*(w+.03),vy,zd+.5),(s*(w+.03),vy,-h+.15)][::s],[(0,0)]*4,'plastik_dasbor')
    m.face([(-w,H-.09,-h+.2),(w,H-.09,-h+.2),(w,H-.09,zd+.2),(-w,H-.09,zd+.2)],[(0,0)]*4,'plafon') 
    z=h; wn=hw(z)
    for s in(-1,1):
        m.box(s*wn*.58,g+.28,z-.1,s*wn*.95,g+.5,z+.014,'lampu_mobil',.03); m.box(s*wn*.56,g+.25,z-.1,s*wn*.97,g+.53,z+.006,'cat_hitam',.03); m.box(s*hw(-h)*.78,vy-.5,-h-.014,s*hw(-h)*.95,vy-.1,-h+.05,'lampu_rem',.02)
        x=hw(h-.4); zz=h-.42-moncong; m.tube([(s*x*.98,vy+.35*(1 if L>6 else .2),zz),(s*(x+.16),vy+.3*(1 if L>6 else .2),zz+.12)],.014,'cat_hitam',5); m.box(s*(x+.08),vy+(.0 if L>6 else -.02),zz+.09,s*(x+.24),vy+(.34 if L>6 else .2),zz+.15,'cat_hitam',.03)
    m.box(-wn*.93,g+.02,z-.1,wn*.93,g+.2,z+.03,'cat_hitam',.03); m.sign(-.24,g+.06,z+.035,.24,g+.18,'plat'); m.box(-wn*.5,g+.32,z-.05,wn*.5,g+.5,z+.012,'cat_hitam',.01); m.box(-hw(-h)*.93,g,-h-.03,hw(-h)*.93,g+.22,-h+.1,'cat_hitam',.03); m.push((0,0,-h-.02),(0,pi,0)); m.sign(-.24,g+.3,0,.24,g+.42,'plat'); m.pop()
    if L>6: m.box(-W*.34,H-.42,h-.62,W*.34,H-.1,h-.36,'cat_hitam',.02); m.sign(-W*.32,H-.4,h-.352,W*.32,H-.14,papan); m.box(-.7,H-.02,-1.8,.7,H+.2,.6,'plastik_putih',.06); m.box(-hw(-h)*.6,vy+.1,-h-.012,hw(-h)*.6,H-.35,-h+.1,'kaca_gelap',.03)
    else: m.box(-.42,H-.02,h-1.25-moncong,.42,H+.2,h-1.13-moncong,'plastik_putih',.02); m.sign(-.4,H,h-1.127-moncong,.4,H+.18,papan); m.box(-hw(-h)*.72,vy+.08,-h-.012,hw(-h)*.72,H-.3,-h+.1,'kaca_gelap',.03)
    if mk: m.sign(-.09,g+.35,z+.016,.09,g+.46,'logo_'+mk)
    # pintu penumpang di kiri (+x)
    zp=pintu if pintu is not None else h-1.1
    for o in((.5,-.5) if L>6 else (.42,-.48)): m.tube([(W/2*.996,g+.1,zp+o),(W/2*1.002,vy*.6,zp+o),(W/2*.985,vy,zp+o)],.007,'cat_hitam',4)
    m.box(W/2-.01,vy-.2,zp-.35,W/2+.02,vy-.16,zp-.15,'krom',.005)
    if liv:
        for s in(-1,1): y0,y1=g+.12,vy-.02; x=s*(W/2+.008); q=[(x,y0,-s*(-h+.3)),(x,y0,-s*(h-.42)),(x,y1,-s*(h-.42)),(x,y1,-s*(-h+.3))]; q=[(x,y0,h-.42),(x,y0,-h+.3),(x,y1,-h+.3),(x,y1,h-.42)] if s>0 else [(x,y0,-h+.3),(x,y0,h-.42),(x,y1,h-.42),(x,y1,-h+.3)]; m.face(q,[(0,0),(1,0),(1,1),(0,1)],liv)
        # lubang lepas di atas roda ditutup bentuk setengah lingkaran spatbor
        for z_ in(zf,zr):
            for s in(-1,1): A=[i*pi/12 for i in range(13)]; P=[(s*(W/2+.011),R+math.sin(t)*(R+.055),z_+math.cos(t)*(R+.055)) for t in A]; m.face(P if s<0 else P[::-1],[(0,0)]*13,'cat_hitam'); m.tube([(s*(W/2+.012),R+math.sin(t)*(R+.075),z_+math.cos(t)*(R+.075)) for t in A],.02,'cat_mobil',5)
    m.smooth=38; OUT.append(m.build()); mm=W/2-.17
    for nm,x,z_ in(('_wfl',1,zf),('_wfr',-1,zf),('_wl',1,zr),('_wr',-1,zr)): OUT.append(empty(n+nm,(x*mm,R,z_),r))
    DATA[n]=dict(x0=0,x1=0,z0=-.5,z1=0,yc=1,seat=D[0],hand=[.17,round(ys+.36,3),round(zd+.12,3)],foot=[.13,round(fl+.03,3),round(zd+.4,3)],inside=True,wheel=R,wb=round(zf-zr,3),len=[round(-h,3),round(h,3)],width=round(W/2,3),H=H,kursi=D+kursi,setir=-.7,pintu=[round(W/2,3),0,round(zp,3)])
def truk(n,L=6,W=2.0,H=2.95):
    h=L/2; r=empty(n); m=M(n+'_bodi',(0,0,0),r); R=.4; g=.5; zf,zr=h-1.05,-h+1.35; hc=2.2
    T=[(h-1.75,hc-.02),(h-1.6,hc),(h-.75,hc-.02),(h-.5,hc-.1),(h-.16,1.36),(h,1.2)]; m.push((0,0,0)); m2=m
    # kabin: potongan depan saja
    CL=1.75; c0=h-CL/2; T=[(z-c0,y) for z,y in T]; m.push((0,0,c0)); hw,S,Z=bodi(m,CL,W*.96,T,g,R,(zf-c0,),lambda z:1.3 if z<.55 else 1.22,[(-.72,.36)],[(CL/2-.5,CL/2-.16)],wf=.08,wr=0,ty=.06,ujung=.35); m.pop(); m.pop()
    w=W*.48; fl=.78; ys=1.12; m.box(-w+.06,fl-.04,h-1.7,w-.06,fl,h-.25,'karpet_abu')
    for s in(-1,1): m.box(s*.48-.26,fl,h-1.45,s*.48+.26,ys,h-.95,'jok_mobil',.04); m.box(s*.48-.26,ys-.04,h-1.56,s*.48+.26,ys+.66,h-1.42,'jok_mobil',.05); m.box(s*w*.6,.72,h-.08,s*w*.94,.92,h+.012,'lampu_mobil',.03); m.box(s*(w+.04),1.35,h-.36,s*(w+.2),1.75,h-.3,'cat_hitam',.03); m.tube([(s*w*.97,1.62,h-.42),(s*(w+.12),1.66,h-.33)],.014,'cat_hitam',5); m.box(s*.75-.09,.7,-h-.03,s*.75+.09,.85,-h+.02,'lampu_rem',.01)
    m.box(-w+.05,fl+.2,h-.62,w-.05,1.38,h-.3,'plastik_dasbor',.05); m.box(-w*.94,.42,h-.1,w*.94,.62,h+.03,'cat_hitam',.03); m.sign(-.24,.46,h+.034,.24,.58,'plat'); m.box(-w*.5,.74,h-.06,w*.5,.92,h+.012,'cat_hitam',.01); m.box(-.45,.5,-h,.45,.66,h-.4,'baja_gelap',.02)
    zb,zt=-h,h-1.9; m.box(-W/2,.78,zb,W/2,H,zt,'panel_putih',.03); [m.box(s*(W/2+.0)-.012,.8,zb+.02,s*(W/2)+.012,.88,zt-.02,'baja') for s in(-1,1)]; [m.box(-.012+x,.9,zb-.018,.012+x,H-.1,zb,'baja') for x in(-.9,0,.9)]; m.push((0,0,-h-.012),(0,pi,0)); m.sign(-.24,.52,0,.24,.64,'plat'); m.pop()
    for s in(-1,1): x=s*(W/2+.008); q=[(x,1.05,zt-.15),(x,1.05,zb+.15),(x,H-.2,zb+.15),(x,H-.2,zt-.15)]; m.face(q if s>0 else [q[1],q[0],q[3],q[2]],[(0,0),(1,0),(1,1),(0,1)],'liv_logistik')
    st=M(n+'_setir',(-.48,1.45,h-.72),r); st.push(r=(-.95,0,0)); st.torus(.2,.016,'cat_hitam',24,7,'z'); st.box(-.18,-.015,-.01,.18,.015,.01,'cat_hitam'); st.pop(); OUT.extend([r,st.build()]); m.smooth=38; OUT.append(m.build())
    for nm,x,z_ in(('_wfl',1,zf),('_wfr',-1,zf),('_wl',1,zr),('_wr',-1,zr)): OUT.append(empty(n+nm,(x*(W/2-.19),R,z_),r))
    DATA[n]=dict(x0=0,x1=0,z0=-.5,z1=0,yc=1,seat=[-.48,ys,h-1.2],hand=[.17,1.5,h-.86],foot=[.13,fl+.03,h-.6],inside=True,wheel=R,wb=round(zf-zr,3),len=[-h,h],width=W/2,H=H,kursi=[[-.48,ys,h-1.2],[.48,ys,h-1.2]],setir=-.95)
# ------------------------------------------------------------------ motor
def motor(n,mk,jenis,R=.29,wb=1.3,seat=.77,o=None):
    o=o or{}; r=empty(n); m=M(n+'_bodi',(0,0,0),r); zf,zr=wb*.52,-wb*.48; C='cat_mobil'; A='cat_aks'; H_='cat_hitam'; by=o.get('stang',1.03); bz=o.get('sz',.3); hx=o.get('hx',.34); ay=.62 if jenis!='sport' else .74; az=.42
    s_=M(n+'_steer',(0,.8,az),r); s_.push((0,-.8,-az))
    def st(*q): return s_
    fx=.075
    for s in(-1,1): st().tube([(s*fx,R,zf),(s*fx,R+.3,lerp(zf,az,.42))],.028 if jenis in('trail','sport') else .024,'krom',8); st().tube([(s*fx,R+.26,lerp(zf,az,.36)),(s*fx,by-.1,az-.02)] if jenis not in('matic','bebek') else [(s*fx,R+.26,lerp(zf,az,.36)),(s*fx,.66,.47)],.022,'baja_gelap' if jenis!='sport' else 'emas',8)
    st().tube([(-.09,R,zf),(.09,R,zf)],.014,'baja',6)
    B=[(-hx,by,bz-.03),(-hx*.6,by+.015,bz+.05),(-.07,by-.02,bz+.1),(.07,by-.02,bz+.1),(hx*.6,by+.015,bz+.05),(hx,by,bz-.03)]; st().tube(B,.012,H_,7)
    for s in(-1,1): st().tube([(s*(hx-.12),by+.003,bz-.0),(s*(hx+.01),by,bz-.035)],.018,'karet',8); st().tube([(s*(hx-.14),by+.02,bz+.035),(s*(hx-.02),by-.005,bz+.045)],.006,'baja',4); st().tube([(s*(hx-.14),by+.02,bz+.02),(s*(hx-.09),by+.19,bz+.03)],.006,H_,4); se(s_,[(bz+.015,s*(hx-.08),by+.22,.062,.036),(bz+.045,s*(hx-.08),by+.22,.05,.028)],H_,10); st().box(s*(hx-.08)-.05,by+.19,bz+.012,s*(hx-.08)+.05,by+.25,bz+.016,'cermin')
    AR=lambda R_,w,a0,a1,mt,k=9:s_.grid([[(x,R+math.sin(a)*(R_+(.02 if abs(x)<w*.6 else 0)),zf+math.cos(a)*(R_+(.02 if abs(x)<w*.6 else 0))) for x in(-w,-w*.55,0,w*.55,w)] for a in [lerp(a0,a1,i/k) for i in range(k+1)]],mt,closeu=False) and s_.grid([[(x,R+math.sin(a)*R_*.99,zf+math.cos(a)*R_*.99) for x in(w,w*.55,0,-w*.55,-w)] for a in [lerp(a0,a1,i/k) for i in range(k+1)]],H_,closeu=False)
    if jenis=='trail': se(s_,[(az-.1,0,ay+.24,.06,.012),(az+.1,0,ay+.26,.085,.016),(zf+.05,0,ay+.2,.075,.014),(zf+.32,0,ay+.12,.045,.01)],C,10)
    else: AR(R+.045,.075,.05*pi,.92*pi,C)
    lamp=lambda M_,x0,y0,x1,y1,z:M_.box(x0,y0,z-.06,x1,y1,z+.012,'lampu_mobil',.015)
    kn=[]; ek=o.get('ek',0)
    if jenis=='matic':
        k=o.get('k',1); # bodi belakang, dek, tameng depan
        se(m,[(-.86*k,0,seat-.03,.05,.03),(-.72*k,0,seat-.07,.115,.075),(-.42,0,seat-.13,.165*k,.125),(-.16,0,seat-.18,.15*k,.15),(-.02,0,.46,.115,.13)],C,16); se(m,[(-.62,0,.46,.1,.11),(-.4,0,.42,.13,.15),(-.1,0,.37,.12,.1)],H_,12); m.box(-.15*k,.27,-.12,.15*k,.36,.34,H_,.03); m.box(-.17*k,.3,-.1,-.13*k,.42,.32,A,.02); m.box(.13*k,.3,-.1,.17*k,.42,.32,A,.02)
        if k>1: se(m,[(-.1,0,.5,.075,.12),(.12,0,.52,.07,.13),(.34,0,.6,.09,.18)],C,12)
        G=[]
        for y,w,z in((.34,.13,.36),(.5,.165*k,.41),(.68,.19*k,.44),(.84,.175*k,.43),(.94,.12*k,.4)): G.append([(-w,y,z-.06),(-w*.7,y,z+.035),(0,y,z+.075),(w*.7,y,z+.035),(w,y,z-.06)])
        m.grid(G,C,closeu=False); m.grid([[(x,y,z-.02) for x,y,z in g_[::-1]] for g_ in G],H_,closeu=False); m.box(-.14*k,.36,.33,.14*k,.86,.38,H_,.03)
        for s in(-1,1): q=[(s*.03,.66,.525),(s*.15*k,.7,.475),(s*.165*k,.8,.462),(s*.04,.76,.515)]; m.face(q if s>0 else q[::-1],[(0,0),(1,0),(1,1),(0,1)],'lampu_mobil'); m.box(s*.02,.5,.478,s*.1*k,.56,.49,A,.006)
        m.sign(-.045,.58,.512,.045,.64,'logo_'+mk+'m'); st().box(-.1,by-.09,bz+.04,.1,by+.0,bz+.17,C,.04); st().box(-.07,by-.02,bz+.03,.07,by+.02,bz+.1,'layar_mobil',.01)
        if k>1: st_=[(-.12,.94,.4),(.12,.94,.4),(.095,1.2,.27),(-.095,1.2,.27)]; m.face(st_,[(0,0)]*4,'kaca_film'); m.face(st_[::-1],[(0,0)]*4,'kaca_film')
        se(m,[(-.76*k,0,seat+.02,.07,.03),(-.6,0,seat+.035,.12,.045),(-.32,0,seat+.01,.14,.05),(-.28,0,seat-.02,.15,.045),(.02,0,seat-.05,.1,.035)],'jok_mobil',14); m.box(-.09,seat-.09,-.875*k,.09,seat-.03,-.82*k,'lampu_rem',.015); m.tube([(-.12,seat-.02,-.62),(-.12,seat+.03,-.86*k),(.12,seat+.03,-.86*k),(.12,seat-.02,-.62)],.014,'baja',6)
        se(m,[(-.8,.0,.32,.03,.05),(-.66,.05,.3,.06,.085),(-.3,.06,.31,.07,.1)],'baja_gelap',10); m.box(-.1,.4,zr-.33,.1,.47,zr-.28,H_,.01); ek=1
    elif jenis=='bebek':
        se(m,[(-.86,0,seat+.03,.04,.03),(-.66,0,seat-.02,.085,.06),(-.3,0,seat-.08,.11,.09),(-.05,0,.64,.085,.1),(.2,0,.62,.075,.11),(.36,0,.7,.07,.12)],C,14); m.box(-.09,.3,-.16,.09,.56,.2,'baja_gelap',.03); m.push((0,.42,.12),(.5,0,0)); [m.box(-.085,-.02+.035*i,.0,.085,-.0+.035*i,.2,'baja',.004) for i in range(6)]; m.pop()
        G=[]
        for y,w,z in((.4,.1,.36),(.56,.15,.42),(.74,.165,.45),(.9,.13,.42)): G.append([(-w,y,z-.12),(-w*.7,y,z+.0),(0,y,z+.04),(w*.7,y,z+.0),(w,y,z-.12)])
        m.grid(G,C,closeu=False); m.grid([[(x*.97,y,z-.012) for x,y,z in g_[::-1]] for g_ in G],H_,closeu=False); m.box(-.075,.6,.44,.075,.68,.488,A,.01); m.sign(-.04,.7,.496,.04,.76,'logo_'+mk+'m'); lamp(s_,-.09,by-.12,.09,by-.03,bz+.2); st().box(-.105,by-.14,bz+.06,.105,by-.01,bz+.19,C,.04)
        se(m,[(-.76,0,seat+.06,.06,.025),(-.5,0,seat+.03,.1,.04),(-.18,0,seat-.01,.11,.045),(.02,0,seat-.03,.07,.03)],'jok_mobil',12); m.box(-.07,seat-.04,-.9,.07,seat+.02,-.85,'lampu_rem',.012); ek=1
    elif jenis=='sport':
        se(m,[(-.18,0,.84,.09,.05),(-.02,0,.89,.15,.09),(.16,0,.92,.165,.1),(.32,0,.88,.12,.09),(.4,0,.86,.07,.06)],C,16) # tangki
        se(m,[(-.84,0,.98,.03,.02),(-.66,0,.94,.075,.045),(-.4,0,.87,.11,.065),(-.2,0,.8,.12,.08)],C,12); se(m,[(-.7,0,.995,.055,.02),(-.44,0,.965,.095,.03),(-.4,0,.86,.12,.035),(-.14,0,.82,.12,.03),(-.02,0,.84,.08,.025)],'jok_mobil',12)
        for s in(-1,1): # panel samping
            P=[[(s*.1,.98,.44),(s*.17,.93,.36),(s*.19,.82,.16),(s*.15,.74,-.06)],[(s*.13,.84,.58),(s*.205,.76,.42),(s*.215,.62,.18),(s*.17,.58,-.04)],[(s*.12,.62,.54),(s*.19,.5,.4),(s*.2,.4,.16),(s*.15,.42,-.06)],[(s*.05,.4,.42),(s*.1,.3,.32),(s*.11,.25,.1),(s*.09,.3,-.14)]]
            for i in range(3):
                for j_ in range(3): q=[P[i][j_],P[i+1][j_],P[i+1][j_+1],P[i][j_+1]]; q=q if s>0 else q[::-1]; q=q[::-1]; mt=A if i==1 and j_==1 and o.get('strip',1) else C; m.face(q[::-1],[(0,0)]*4,mt); m.face(q,[(0,0)]*4,H_)
        G=[]
        for y,w,z in((.62,.09,.6),(.74,.145,.68),(.86,.15,.69),(.96,.12,.62)): G.append([(-w,y,z-.2),(-w*.75,y,z-.03),(0,y,z+.04),(w*.75,y,z-.03),(w,y,z-.2)])
        m.grid(G,C,closeu=False); m.grid([[(x*.96,y,z-.014) for x,y,z in g_[::-1]] for g_ in G],H_,closeu=False)
        for s in(-1,1): q=[(s*.025,.76,.728),(s*.115,.79,.665),(s*.118,.86,.668),(s*.03,.82,.735)]; m.face(q if s>0 else q[::-1],[(0,0),(1,0),(1,1),(0,1)],'lampu_mobil')
        q=[(-.105,.955,.6),(.105,.955,.6),(.07,1.13,.4),(-.07,1.13,.4)]; m.face(q,[(0,0)]*4,'kaca_film'); m.face(q[::-1],[(0,0)]*4,'kaca_film'); m.box(-.1,.3,-.2,.1,.62,.3,'baja_gelap',.04); m.sign(-.04,.67,.708,.04,.73,'logo_'+mk+'m'); m.box(-.06,.94,-.865,.06,.97,-.82,'lampu_rem',.01); m.tube([(0,.93,-.7),(0,.7,-.9)],.012,H_,5); m.sign(-.001,.7,-.9,.001,.71,H_)
        ek=2
    elif jenis=='trail':
        se(m,[(-.1,0,.88,.05,.05),(.08,0,.91,.115,.085),(.26,0,.89,.12,.09),(.36,0,.83,.08,.07)],C,14); se(m,[(-.86,0,1.0,.05,.014),(-.6,0,.955,.07,.03),(-.3,0,.85,.075,.05)],C,10); se(m,[(-.68,0,.985,.06,.03),(-.3,0,.94,.085,.045),(.02,0,.935,.075,.045),(.14,0,.95,.055,.03)],'jok_mobil',12)
        for s in(-1,1): q=[(s*.13,.92,.34),(s*.15,.62,.38),(s*.13,.6,.18),(s*.11,.8,.04)]; m.face(q if s<0 else q[::-1],[(0,0)]*4,A); m.face(q[::-1] if s<0 else q,[(0,0)]*4,A); q=[(s*.1,.86,-.12),(s*.105,.64,-.1),(s*.09,.7,-.42),(s*.08,.9,-.5)]; m.face(q if s<0 else q[::-1],[(0,0)]*4,C); m.face(q[::-1] if s<0 else q,[(0,0)]*4,C)
        st().box(-.1,by-.2,bz+.17,.1,by+.02,bz+.2,C,.02); lamp(s_,-.06,by-.17,.06,by-.08,bz+.21); m.box(-.1,.32,-.18,.1,.62,.14,'baja_gelap',.04); [m.box(-.095,.62+.03*i,-.02,.095,.64+.03*i,.14,'baja',.004) for i in range(6)]; m.tube([(0,.78,.36),(0,.42,.3),(0,.3,.05),(0,.34,-.26),(0,.72,-.26),(0,.82,.3)],.022,H_,6); m.box(-.04,.96,-.88,.04,.98,-.85,'lampu_rem',.005); ek=2
    else: # klasik
        se(m,[(-.16,0,.83,.07,.05),(0,0,.87,.125,.085),(.2,0,.89,.14,.095),(.34,0,.87,.09,.075),(.4,0,.86,.04,.04)],C,16); [m.box(s*.142-.003,.84,.06,s*.142+.003,.92,.26,A) for s in(-1,1)]; se(m,[(-.8,0,.86,.07,.03),(-.74,0,.87,.105,.045),(-.2,0,.86,.115,.05),(-.12,0,.84,.09,.03)],'jok_mobil',12)
        AR2=[[(x,R+math.sin(a)*(R+.05),zr+math.cos(a)*(R+.05)) for x in(-.075,0,.075)] for a in [lerp(.35*pi,1.0*pi,i/8) for i in range(9)]]; m.grid(AR2,C,closeu=False); m.grid([q[::-1] for q in AR2],C,closeu=False); st().push((0,by-.12,bz+.17),(pi/2,0,0)); s_.lathe([(0,-.1),(.06,-.08),(.095,.0),(.095,.02)],H_,18); s_.lathe([(.095,.02),(.05,.035),(0,.04)],'lampu_mobil',18); s_.torus(.095,.01,'krom',20,6,'y'); st().pop()
        m.box(-.09,.34,-.16,.09,.56,.12,'baja',.04); [m.lathe and m.box(-.09,.56+.03*i,-.02,.09,.58+.03*i,.13,'baja_gelap',.004) for i in range(6)]; m.tube([(0,.8,.36),(0,.4,.28),(0,.3,.02),(0,.34,-.24),(0,.8,-.26)],.02,H_,6); [m.box(s*.1-.02,.56,-.32,s*.1+.02,.76,-.14,C,.02) for s in(-1,1)]; m.box(-.05,.78,-.88,.05,.83,-.83,'lampu_rem',.01); ek=1
    # lengan ayun, sok, standar, pijakan, plat
    for s in(-1,1): m.tube([(s*.09,.36,-.14),(s*.09,R,zr)],.022,'baja_gelap',6)
    m.tube([(-.11,R,zr),(.11,R,zr)],.014,'baja',6)
    if jenis in('matic','bebek','klasik'):
        for s in(-1,1): m.tube([(s*.115,R+.03,zr),(s*.105,seat-.12,zr+.1)],.012,'baja',6); m.tube([(s*.113,R+.1,zr+.02),(s*.107,seat-.2,zr+.08)],.026,o.get('sok','merah_mesin'),8)
    else: m.tube([(0,.4,-.2),(0,.76,-.12)],.032,o.get('sok','merah_mesin'),8)
    m.sign and (m.push((0,0,min(-.86,zr-.2)-.02),(0,pi,0)),m.sign(-.1,.5,0,.1,.58,'plat'),m.pop()); m.tube([(0,.62,-.7),(0,.56,min(-.86,zr-.2))],.01,H_,4)
    for s in(-1,1): m.tube([(s*.08,.33,-.05),(s*.2,.33,-.05)],.012,'karet' if jenis!='matic' else H_,6)
    m.tube([(.1,.3,-.08),(.2,.02,-.02)],.011,H_,5); m.smooth=42; OUT.append(r); OUT.append(m.build()); s_.pop(); so=s_; so.smooth=42; ob=so.build(); OUT.append(ob); OUT.append(empty(n+'_wf',(0,R-.8,zf-az),ob)); OUT.append(empty(n+'_wl',(0,R,zr),r))
    x=-.15 # knalpot di kanan
    k=M(n+'_kn0',(0,0,0),r); k.tube([(-.05,.36,.1),(-.11,.3,-.05),(x,.3,-.3)],.017,'baja_gelap',7); Y0,Y1=(.33,.38) if ek==1 else (.36,.55) if jenis=='sport' else (.52,.72); k.tube([(x,.3,-.3),(x-.01,Y0,-.42),(x-.02,Y1,-.86)],[.03,.055,.052],H_,12); k.box(x-.08,Y0+.0,-.7,x-.065,Y0+.09,-.48,'krom',.01); OUT.append(k.build())
    k=M(n+'_kn1',(0,0,0),r); k.tube([(-.05,.36,.1),(-.11,.28,-.05),(x,.3,-.3)],.022,'crf_titan',8); k.tube([(x,.3,-.3),(x-.01,Y0+.05,-.42)],.026,'crf_titan',8); k.tube([(x-.01,Y0+.05,-.42),(x-.02,Y1+.12,-.8)],.05,'baja',14); k.tube([(x-.02,Y1+.105,-.765),(x-.021,Y1+.13,-.84)],[.053,.044],'emas',14); k.tube([(x-.021,Y1+.13,-.842),(x-.021,Y1+.131,-.848)],.034,'cat_hitam',12); OUT.append(k.build())
    k=M(n+'_aks',(0,0,0),r); zb=-.78 if jenis in('matic','bebek') else -.74; yb=seat+(.08 if jenis!='sport' else .24)+(.16 if jenis=='trail' else 0); k.box(-.19,yb,zb-.36,.19,yb+.29,zb,H_,.06); k.box(-.195,yb+.13,zb-.365,.195,yb+.15,zb+.005,'lampu_rem',.004); k.box(-.1,yb-.04,zb-.3,.1,yb,zb-.05,'baja',.01); [k.ball(s*.13,.5,wb*.52-.12,(.032,.032,.04),'lampu_mobil',10,6) for s in(-1,1)]; [k.tube([(s*.1,.5,.4),(s*.13,.5,wb*.52-.16)],.008,'baja',5) for s in(-1,1)]; OUT.append(k.build())
    ln=[round(min(-.9,zr-R),3),round(zf+R,3)]; ft=[.15 if jenis=='matic' else .17,.37 if jenis=='matic' else .35,.14 if jenis=='matic' else -.05]
    if jenis=='sport': ft=[.17,.35,-.16]
    ps=seat+(.17 if jenis=='sport' else .04)
    DATA[n]=dict(x0=0,x1=0,z0=-.5,z1=-.3,yc=.8,seat=[0,round((seat+.06 if jenis!='sport' else .85) if jenis!='trail' else .97,3),-.12],hand=[round(hx-.05,3),by,round(bz-.035,3)],foot=ft,wheel=R,wb=wb,len=ln,width=.38,kursi=[[0,seat,-.12],[0,round(ps+.02 if jenis!='trail' else .985,3),-.5]],motor=True)
if __name__=='__main__':
    reset()
    for d in('std','palang','jala','turbin','offroad','baja'): roda('roda_'+d,d)
    for d in('std','racing','tapak','jari'): rodam('rodam_'+d,d)
    S3=lambda a,b_,c:[(a,2),(b_,3),(c,2)]; S2=lambda a,b_:[(a,2),(b_,3)]
    # nama, merek, jenis, L, W, H, sumbu, jari roda, kolong, kap, pangkal kaca, atap depan, atap belakang, kaca belakang, tinggi buntut
    mobil('zenix','toyota','mpv',4.76,1.85,1.8,2.85,.35,.21,1.03,1.22,.42,-1.75,-2.22,1.1,S3(.3,-.62,-1.5),roof=None,pil=(-1.55,-.62,.25),rail=True)
    mobil('avanza','toyota','mpv',4.4,1.73,1.7,2.75,.32,.2,.98,1.12,.35,-1.62,-2.05,1.04,S3(.22,-.66,-1.45),pil=(-1.42,-.6,.2))
    mobil('fortuner','toyota','suv',4.8,1.86,1.84,2.75,.39,.29,1.14,1.02,.3,-1.7,-2.22,1.16,S3(.18,-.7,-1.5),pil=(-1.55,-.66,.12),rail=True)
    mobil('agya','toyota','kecil',3.76,1.67,1.51,2.53,.29,.17,.92,.98,.25,-1.25,-1.7,1.0,S2(.12,-.72),pil=(-1.1,-.42),tegak=False)
    mobil('crv','honda','suv',4.69,1.87,1.69,2.7,.37,.22,1.07,1.05,.28,-1.55,-2.12,1.14,S2(.15,-.78),pil=(-1.45,-.62,.08),rail=True)
    mobil('hrv','honda','suv',4.39,1.79,1.6,2.61,.35,.21,1.02,.98,.18,-1.25,-1.98,1.12,S2(.08,-.78),pil=(-1.25,-.55),tegak=False,roof='cat_hitam')
    mobil('brio','honda','kecil',3.8,1.68,1.49,2.41,.29,.16,.92,.95,.22,-1.2,-1.66,1.0,S2(.1,-.7),pil=(-1.05,-.42))
    mobil('pajero','mitsubishi','suv',4.83,1.82,1.84,2.8,.39,.3,1.15,1.05,.3,-1.7,-2.24,1.17,S3(.18,-.7,-1.5),pil=(-1.55,-.66,.12),rail=True)
    mobil('xpander','mitsubishi','mpv',4.6,1.75,1.74,2.78,.34,.24,1.04,1.18,.36,-1.68,-2.14,1.08,S3(.24,-.66,-1.48),pil=(-1.48,-.6,.2),tegak=False,rail=True)
    mobil('ertiga','suzuki','mpv',4.4,1.74,1.69,2.74,.32,.19,.98,1.14,.36,-1.62,-2.05,1.04,S3(.22,-.66,-1.45),pil=(-1.42,-.6,.2))
    mobil('xl7','suzuki','suv',4.45,1.78,1.72,2.74,.34,.24,1.02,1.12,.34,-1.62,-2.06,1.06,S3(.22,-.66,-1.45),pil=(-1.42,-.6,.2),rail=True)
    besar('angkot',4.0,1.62,1.9,.24,.3,1.3,-1.15,(1,1),'hadap',.42,1.05,muka_='van',mk=None,pintu=.45,papan='papan_angkot',moncong=.12)
    besar('hiace',5.4,1.9,2.28,.24,.35,1.75,-1.35,(1.0,.84),(-.6,-.12,.55),.5,1.18,muka_='van',mk='toyota',liv='liv_travel',pintu=.45,papan='papan_travel',moncong=.28)
    besar('bus1',10.8,2.5,3.35,.34,.48,3.3,-2.6,(1.1,.88),(-.92,-.46,.46,.92),.95,1.62,liv='liv_bus1',papan='papan_bus1'); besar('bus2',10.8,2.5,3.35,.34,.48,3.3,-2.6,(1.1,.88),(-.92,-.46,.46,.92),.95,1.62,liv='liv_bus2',papan='papan_bus2'); besar('bus3',10.8,2.5,3.35,.34,.48,3.3,-2.6,(1.1,.88),(-.92,-.46,.46,.92),.95,1.62,liv='liv_bus3',papan='papan_bus3')
    truk('truk_box')
    motor('beat','honda','matic',.27,1.25,.75,dict(k=.94)); motor('pcx','honda','matic',.29,1.32,.77,dict(k=1.14)); motor('adv','honda','matic',.3,1.32,.79,dict(k=1.12,stang=1.09,hx=.37)); motor('nmax','yamaha','matic',.285,1.34,.77,dict(k=1.18)); motor('aerox','yamaha','matic',.3,1.33,.79,dict(k=1.08,sok='emas'))
    motor('r15','yamaha','sport',.3,1.34,.8,dict(stang=.94,sz=.36,hx=.3)); motor('ninja','kawasaki','sport',.31,1.37,.8,dict(stang=.96,sz=.36,hx=.31)); motor('klx','kawasaki','trail',.33,1.35,.88,dict(stang=1.13,sz=.24,hx=.37)); motor('w175','kawasaki','klasik',.3,1.31,.8,dict(stang=1.05,sz=.2,hx=.36)); motor('satria','suzuki','bebek',.285,1.27,.78,dict(stang=.99,sz=.3,hx=.3)); motor('gsx','suzuki','sport',.3,1.32,.79,dict(stang=.93,sz=.36,hx=.29)); motor('nex','suzuki','matic',.27,1.24,.74,dict(k=.92))
    export('armada',OUT); json.dump(DATA,open(os.path.join(ROOT,'blender','data_armada.json'),'w')); print(len(OUT),{o.name:len(o.data.polygons) for o in OUT if o.type=='MESH' and o.name.endswith('_bodi')})
