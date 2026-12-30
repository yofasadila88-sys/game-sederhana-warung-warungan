"""Lima kendaraan kopi. Muka = +z. Node anak: *_steer, *_wf, *_wl, *_wr, *_crank, *_pl, *_pr, *_hias{1,2}, *_mesin{1,2}, *_grinder"""
import sys; sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from lib import *; from furniture import *
DATA={}
def wheel(name,at,R,parent,tire=.022,spokes=28,rim='krom'):
    m=M(name,at,parent); m.torus(R-tire,tire,'karet',36,8,'x'); m.torus(R-tire*2.1,tire*.55,rim,36,6,'x')
    with m.push(r=(0,0,pi/2)): m.lathe([(0,-.045),(.018,-.045),(.018,-.03),(.03,-.028),(.03,-.022),(.016,-.02),(.016,.02),(.03,.022),(.03,.028),(.018,.03),(.018,.045),(0,.045)],'krom',10)
    for i in range(spokes):
        a=i*2*pi/spokes; o=a+(.35 if i%4<2 else -.35); s=.025 if i%2 else -.025; m.tube([(s,math.cos(o)*.028,math.sin(o)*.028),(0,math.cos(a)*(R-tire*2.4),math.sin(a)*(R-tire*2.4))],.0017,'krom',3,cap=False)
    return m.build()
def fatwheel(name,at,R,W,parent,rim='krom',n=30):
    m=M(name,at,parent)
    with m.push(r=(0,0,pi/2)):
        m.lathe([(R*.62,-W/2),(R*.9,-W/2),(R,-W*.32),(R,W*.32),(R*.9,W/2),(R*.62,W/2)],'karet',n); m.lathe([(0,-W*.3),(R*.2,-W*.32),(R*.25,-W*.2),(R*.55,-W*.22),(R*.63,-W*.42),(R*.63,W*.42),(R*.55,W*.22),(R*.25,W*.2),(R*.2,W*.32),(0,W*.3)],rim,n)
        for i in range(5):
            a=i*2*pi/5
            for s in(-1,1): m.push((math.cos(a)*R*.4,s*W*.22,math.sin(a)*R*.4),k=(1,1,1)); m.cyl(0,-.004,0,R*.09,.008,'hitam',8); m.pop()
    return m.build()
def curve(pts,n=8):
    P=[Vector(p) for p in pts]; o=[]
    for i in range(len(P)-1):
        a,b_,c,d=P[max(i-1,0)],P[i],P[i+1],P[min(i+2,len(P)-1)]
        for k in range(n):
            t=k/n; o.append(tuple(.5*((2*b_)+(c-a)*t+(2*a-5*b_+4*c-d)*t*t+(3*b_-a-3*c+d)*t**3)))
    return o+[tuple(P[-1])]
def scallop(m,x0,z0,x1,z1,y,drop,mat,out,n):
    """rumbai kanopi bergelombang"""
    a=Vector((x0,0,z0));c=Vector((x1,0,z1)); K=6
    for i in range(n):
        for k in range(K):
            u=(i+k/K)/n;v=(i+(k+1)/K)/n; f=lambda t:drop*(.62+.38*abs(math.sin(t*n*pi))); p=a.lerp(c,u);q=a.lerp(c,v); o=Vector(out)*.03
            F_=[(p.x+o.x,y-f(u),p.z+o.z),(q.x+o.x,y-f(v),q.z+o.z),(q.x,y,q.z),(p.x,y,p.z)]; m.face(F_,[(u*3,0),(v*3,0),(v*3,.2),(u*3,.2)],mat)
        u=[(i+k/K)/n for k in range(K+1)]; m.tube([(a.lerp(c,t).x+Vector(out).x*.03,y-drop*(.62+.38*abs(math.sin(t*n*pi))),a.lerp(c,t).z+Vector(out).z*.03) for t in u],.004,'kain_krem',4,cap=False)
def grinder(m,x,y,z,k=1):
    with m.push((x,y,z),k=k): m.box(-.09,0,-.09,.09,.1,.09,'kayu',.01); m.box(-.07,.02,.09,.07,.075,.096,'kayu_gelap'); m.lathe([(.055,.1),(.055,.2),(.065,.21),(.065,.3),(.05,.31)],'hitam',14); m.lathe([(.05,.31),(.095,.45),(.095,.46)],'kaca',14); m.lathe([(0,.315),(.045,.315),(.075,.4),(0,.41)],'biji',12); m.lathe([(.1,.46),(.1,.475),(0,.48)],'hitam',14)
def machine(m,x,y,z,lvl,ry=0):
    with m.push((x,y,z),(0,ry,0)):
        w=.17 if lvl==1 else .26; c='baja' if lvl==1 else 'merah_mesin'
        m.box(-w,.02,-.16,w,.09,.16,'baja_gelap',.012); m.box(-w,.09,-.16,w,.3,-.02,c,.02); m.box(-w,.28,-.16,w,.4,.15,c,.03); m.box(-w+.02,.09,0,w-.02,.095,.15,'krom')
        for s in ([0] if lvl==1 else [-.12,.12]): m.cyl(s,.2,.07,.035,.08,'krom',12); m.tube([(s,.22,.09),(s,.215,.21)],.012,'hitam',6); m.cyl(s,.096,.07,.03,.05,'keramik_kloset',10)
        for i in range(3): m.push((-w*.6+i*w*.6,.34,.152),(pi/2,0,0)); m.cyl(0,0,0,.016,.012,'krom',10); m.pop()
        if lvl>1: [m.cyl(-.18+i*.09,.4,-.02,.03,.05,'keramik_kloset',10) for i in range(5)]
def counter_stuff(m,x0,x1,z0,z1,y,shelf,axis='z',rich=1):
    """isi gerobak: stok di rak atas & meja. rak di sisi x0"""
    L=z1-z0
    for i in range(3+rich): jar(m,x0+.12,shelf+.02,z0+.18+i*.15,['biji','biji','gula','teh','biji'][i%5],.058,.18)
    m.box(x0+.04,shelf+.02,z1-.3,x0+.22,shelf+.2,z1-.1,'kaca'); 
    for i in range(4):
        for k in range(9 if i<2 else 7): cup(m,x0+.1+.09*(i//2),y+.018*k,z0+.55+.095*(i%2),'kertas' if i%2 else 'kertas_cokelat',.98)
    for i,c in enumerate(['saus_hitam','saus_aren','plastik_putih']):
        with m.push((x0+.12,y,z0+.84+i*.085)): m.lathe([(0,0),(.034,0),(.034,.14),(.03,.15),(.008,.2),(0,.21)],c if i<2 else 'susu',12); m.lathe([(.035,.13),(.03,.152),(.008,.2)],'plastik_putih',12)
    with m.push((x0+.36,y,z0+.2)): m.lathe([(0,0),(.055,0),(.06,.05),(.05,.2),(.035,.24),(.04,.26),(0,.28)],'baja',16); m.tube([(0,.2,.05),(0,.18,.1),(0,.08,.1),(0,.05,.055)],.009,'hitam',6)
    with m.push((x0+.3,y,z0+.4)): m.lathe([(0,0),(.04,0),(.043,.1),(.04,.1),(.037,.01),(0,.01)],'krom',14); m.tube([(0,.085,.04),(0,.08,.07),(0,.03,.07),(0,.02,.04)],.006,'krom',5)
    stove_s(m,x0+.18,y,z0+.36)
def stove_s(m,x,y,z):
    with m.push((x,y,z)): m.box(-.11,0,-.11,.11,.05,.11,'hitam',.01); m.torus_at(0,.06,0,.07,.006); m.lathe([(0,.07),(.07,.07),(.08,.12),(.07,.17),(.02,.19),(0,.2)],'baja',14); m.tube([(0,.13,.075),(0,.17,.13)],.01,'baja',6)
def cart(m,x0,x1,z0,z1,yb,yc,yt,par,name,side=1,kan='kanopi_marun',wide=.16,signs=True,rich=1,hl=1):
    """gerobak kayu: sisi pelanggan di +x, penjual di -x."""
    e=.022
    m.box(x0,yb,z0,x1,yc-.03,z1,'papan',.004,rot=True)
    for x in(x0,x1):
        for z in(z0,z1): m.box(x-e,yb-.03,z-e,x+e,yt,z+e,'logam_hitam',.004)
        m.box(x-e,yb-.035,z0,x+e,yb+.015,z1,'logam_hitam',.004); m.box(x-e,yc-.06,z0,x+e,yc-.02,z1,'logam_hitam',.004); m.box(x-e*.8,yt-.03,z0,x+e*.8,yt+.01,z1,'logam_hitam')
    for z in(z0,z1): m.box(x0,yb-.035,z-e,x1,yb+.015,z+e,'logam_hitam',.004); m.box(x0,yc-.06,z-e,x1,yc-.02,z+e,'logam_hitam',.004); m.box(x0,yt-.03,z-e,x1,yt+.01,z+e,'logam_hitam')
    m.box(x0-.03,yc-.02,z0-.03,x1+.05,yc+.012,z1+.03,'meja_hitam',.006)
    # rak lipat pelanggan
    m.box(x1+.05,yc-.03,z0+.06,x1+.3,yc-.008,z1-.06,'kayu',.006); [m.tube([(x1+.02,yc-.26,z),(x1+.24,yc-.04,z)],.009,'logam_hitam',5) for z in(z0+.2,z1-.2)]
    sh=yc+.52 if yt-yc>.8 else yc+.42
    m.box(x0,sh,z0+.02,x0+.24,sh+.018,z1-.02,'kayu',.005); [m.tube([(x0,sh-.14,z),(x0+.17,sh,z)],.007,'logam_hitam',5) for z in(z0+.1,z1-.1)]
    counter_stuff(m,x0,x1,z0,z1,yc+.012,sh,rich=rich)
    if signs:
        zc=(z0+z1)/2; h=(yc-yb)*.84; w=min(h*2.0,(z1-z0)*.94); yy=(yb+yc)/2-.015
        m.quad((x1+.004+.0,yy-h/2,zc+w/2),(x1+.004,yy-h/2,zc-w/2),(x1+.004,yy+h/2,zc-w/2),(x1+.004,yy+h/2,zc+w/2),'sign_kopi')
        m.quad((x0-.004,yy-h/2,zc-w/2),(x0-.004,yy-h/2,zc+w/2),(x0-.004,yy+h/2,zc+w/2),(x0-.004,yy+h/2,zc-w/2),'sign_kopi')
    # papan menu menggantung di sisi pelanggan bagian depan
    m.box(x1-.02,yt-.68,z1-.42,x1+.01,yt-.06,z1-.02,'kayu',.006); m.quad((x1+.013,yt-.65,z1-.05),(x1+.013,yt-.65,z1-.39),(x1+.013,yt-.09,z1-.39),(x1+.013,yt-.09,z1-.05),'sign_menu')
    # kanopi
    o=.17; X0,X1,Z0,Z1=x0-o,x1+o+wide,z0-o,z1+o; yp=yt+.2; zr=(Z0+Z1)/2; xm=(X0+X1)/2; ins=.1
    top=[(xm-ins*1.3,yp,Z0+ins*2),(xm+ins*1.3,yp,Z0+ins*2),(xm+ins*1.3,yp,Z1-ins*2),(xm-ins*1.3,yp,Z1-ins*2)]; ed=[(X0,yt+.02,Z0),(X1,yt+.02,Z0),(X1,yt+.02,Z1),(X0,yt+.02,Z1)]
    def q(a,c,d,e_): 
        P=[a,c,d,e_]; m.face(P,[(p[2]*1.2,p[0]*1.2) for p in P],kan)
    q(top[0],top[3],top[2],top[1]); q(ed[0],ed[3],top[3],top[0]); q(ed[2],ed[1],top[1],top[2]); q(ed[1],ed[0],top[0],top[1]); q(ed[3],ed[2],top[2],top[3])
    n=max(6,int((Z1-Z0)/.17)); k=max(5,int((X1-X0)/.17)); d=.13
    scallop(m,X1,Z1,X1,Z0,yt+.02,d,kan,(1,0,0),n); scallop(m,X0,Z0,X0,Z1,yt+.02,d,kan,(-1,0,0),n); scallop(m,X0,Z1,X1,Z1,yt+.02,d,kan,(0,0,1),k); scallop(m,X1,Z0,X0,Z0,yt+.02,d,kan,(0,0,-1),k)
    [m.tube([(x1,yt-.2,z),(X1-.03,yt+.01,z)],.008,'logam_hitam',5) for z in(z0,z1)]
    # lampu
    lx,lz=x1-.02,zr-.1; m.tube([(lx,yt,lz),(lx,yt-.12,lz)],.006,'hitam',5); m.cyl(lx,yt-.18,lz,.022,.06,'hitam',10); m.ball(lx,yt-.22,lz,(.034,.045,.034),'lampu',10,8); [m.tube([(lx+math.cos(a)*.022,yt-.17,lz+math.sin(a)*.022),(lx+math.cos(a)*.05,yt-.21,lz+math.sin(a)*.05),(lx+math.cos(a)*.04,yt-.27,lz+math.sin(a)*.04)],.0022,'kuningan',4) for a in [i*pi/3 for i in range(6)]]
    objs=[]
    g=M(name+'_grinder',(0,0,0),par); grinder(g,x1-.14,yc+.012,z0+.16); objs.append(g.build())
    for l in(1,2): g=M(f'{name}_mesin{l}',(0,0,0),par); machine(g,x1-.2,yc+.012,(z0+z1)/2-.1,l,pi/2*-1); objs.append(g.build())
    # hiasan: 1 lampu tumbler, 2 bendera & bunga
    g=M(name+'_hias1',(0,0,0),par)
    for a,c in(((X1+.03,Z1),(X1+.03,Z0)),((X1,Z1+.03),(X0,Z1+.03))):
        N=int(math.dist(a,c)/.13); [g.ball(a[0]+(c[0]-a[0])*i/N,yt-.1-.03*math.sin(i*1.6)**2,a[1]+(c[1]-a[1])*i/N,.016,'lampu',6,5) for i in range(N+1)]
    objs.append(g.build())
    g=M(name+'_hias2',(0,0,0),par)
    g.box(x1+.02,yc-.02,z0-.0,x1+.045,yc+.02,z1,'kuningan',.004)
    for z in(z0+.02,z1-.02): 
        g.box(x1+.0,yt-.02,z-.05,x1+.1,yt+.06,z+.05,'tanah_liat',.01); random.seed(int(z*50)); [leafcard(g,x1+.05,yt+.05,z,i*1.1,random.uniform(.3,1.6),.2,'daun_lebar') for i in range(9)]
    for i in range(int((Z1-Z0)/.16)):
        z=Z0+.1+i*.16; g.face([(X1+.045,yt-.12,z),(X1+.045,yt-.24,z-.055),(X1+.045,yt-.12,z-.11)],[(0,0),(.5,1),(1,0)],['kain_merah','kain_putih2'][i%2])
    objs.append(g.build()); DATA[name]={'x0':x0,'x1':x1,'z0':z0,'z1':z1,'yc':yc}
    return objs
def bicycle(m,name,par,big=0):
    """rangka sepeda onthel; roda depan ikut node steer"""
    F='cat_hitam' if not big else 'cat_hijau'; hz=.72; bb=(0,.31,-.02); seat=(0,.88,-.3); head=(0,.86,.43); headb=(0,.66,.5)
    m.tube([head,headb],.021,F,10); m.tube([(0,.8,.44),(0,.8,-.27)],.014,F,8); m.tube([(0,.71,.47),(0,.71,-.24)],.014,F,8); m.tube([(0,.68,.485),bb],.018,F,8); m.tube([bb,seat],.017,F,8); m.tube([seat,(0,.97,-.33)],.012,'krom',8)
    for s in(-1,1): m.tube([bb,(s*.05,.33,-.3),(s*.12,.4,-.72)],.012,F,7); m.tube([(0,.78,-.27),(s*.1,.55,-.72)],.011,F,7)
    m.push(bb,(0,0,pi/2)); m.cyl(0,-.05,0,.028,.1,'krom',12); m.pop()
    # penutup rantai
    m.push((.055,.31,-.02),(0,0,-pi/2)); m.cyl(0,0,0,.115,.012,'cat_hitam',22); m.pop(); m.box(.052,.26,-.68,.066,.38,-.05,'cat_hitam',.006)
    # sadel kulit
    R=[]
    for t in [i/9 for i in range(10)]:
        z=-.17-.27*t; w=.028+.085*max(0,(t-.35)/.65)**1.1; h=1.02+.016*math.sin(t*pi*1.6+.5)+.01*t; k=1 if 0<t<1 else .55
        R.append([(math.cos(a)*w*k,h-(.0 if math.sin(a)>0 else .035)+math.sin(a)*.02*k,z) for a in [-2*pi*i/12 for i in range(12)]])
    m.grid(R,'kulit_cokelat',capa=True,capb=True); [m.tube([(s*.05,.97,-.40),(s*.05,.93,-.38),(s*.05,.97,-.35)],.006,'krom',5) for s in(-1,1)]
    st=M(name+'_steer',(0,.86,.43),par); st.push((0,-.86,-.43)); 
    for s in(-1,1): st.tube(curve([(0,.66,.5),(s*.045,.63,.51),(s*.05,.5,.565),(s*.05,.35,.71)],5),.011,F,7)
    st.tube([(0,.86,.43),(0,1.02,.385)],.013,'krom',8); st.tube([(0,1.02,.385),(0,1.03,.44)],.013,'krom',8)
    bar=curve([(-.3,1.06,.17),(-.27,1.08,.28),(-.17,1.09,.4),(0,1.03,.44),(.17,1.09,.4),(.27,1.08,.28),(.3,1.06,.17)],5); st.tube(bar,.011,'krom',8)
    for s in(-1,1): st.tube([(s*.296,1.063,.19),(s*.302,1.058,.08)],.017,'karet',8); st.tube([(s*.27,1.06,.27),(s*.31,1.02,.16),(s*.315,1.02,.1)],.005,'krom',5)
    with st.push((0,.93,.53),(pi/2-.05,0,0)): st.lathe([(0,-.09),(.03,-.085),(.055,-.04),(.066,.02),(.06,.024)],'krom',16); st.lathe([(.06,.018),(0,.03)],'kaca_lampu',16)
    st.tube([(0,.93,.5),(0,.9,.44)],.008,'krom',5); st.ball(.09,1.09,.42,(.028,.022,.028),'krom',10,6)
    st.tube([(math.sin(0),.35+math.sin(a)*.385,.72+math.cos(a)*.385) for a in [.35*pi+i*.72*pi/12 for i in range(13)]],.004,F,4)
    G=[[(x,.35+math.sin(a)*(.375-.006*abs(x)*50*.2),.72+math.cos(a)*.375) for x in(-.03,-.015,0,.015,.03)] for a in [.3*pi+i*.78*pi/14 for i in range(15)]]; st.grid(G,F,closeu=False); st.grid([[(p[0],p[1]*.999,p[2]*.999) for p in r][::-1] for r in G],F,closeu=False); st.pop(); so=st.build()
    w=wheel(name+'_wf',(0,.35,.72),.35,so)
    c=M(name+'_crank',bb,par)
    for s in(-1,1): c.tube([(s*.075,0,0),(s*.085,s*.165,0)],.011,'krom',6)
    c.push(r=(0,0,pi/2)); c.cyl(0,-.08,0,.013,.16,'krom',8); c.pop(); co=c.build(); o=[so,w,co]
    for s,n in((1,'_pl'),(-1,'_pr')): p=M(name+n,(bb[0]+s*.085,bb[1]+s*.165,bb[2]),co); p.box(s*.01,-.012,-.045,s*.1,.012,.045,'karet',.006); o.append(p.build())
    return o
def sepeda(lvl):
    n=f'sepeda{lvl}'; r=empty(n); m=M(n+'_body',(0,0,0),r); o=[r]+bicycle(m,n,r,lvl-1)
    if lvl==1: x0,x1,z0,z1=-.4,.4,-2.0,-.66; yb,yc,yt=.56,1.06,2.02
    else: x0,x1,z0,z1=-.46,.46,-2.35,-.66; yb,yc,yt=.56,1.08,2.1
    o+=cart(m,x0,x1,z0,z1,yb,yc,yt,r,n,kan='kanopi_marun' if lvl==1 else 'kanopi_hijau',rich=lvl)
    wz=(z0+z1)/2-.05
    for s in(-1,1): m.tube([(s*.12,.4,-.7),(s*.2,.5,-.8),(s*.2,.52,z0+.05)],.014,'logam_hitam',6)
    m.push((0,.35,wz),(0,0,pi/2)); m.cyl(0,-(x1-.06),0,.013,2*(x1-.06),'logam_hitam',8); m.pop(); [m.box(s*.25-.015,.35,wz-.015,s*.25+.015,.56,wz+.015,'logam_hitam') for s in(-1,1)]
    [m.box(s*.3-.012,.02,z0+.12,s*.3+.012,.54,z0+.145,'logam_hitam') for s in(-1,1)]
    xw=x1-.09
    # ceruk roda: roda berada di bawah kotak
    for s,k in((1,'_wl'),(-1,'_wr')): o.append(wheel(n+k,(s*xw,.35-.045,wz),.305,r))
    o.append(m.build()); DATA[n].update(seat=[0,1.03,-.34],hand=[.3,1.06,.13],bb=[0,.31,-.02],wheel=.35,len=[-2.4,1.1],width=.55,pedal=True); return o
def motor():
    n='motor'; r=empty(n); m=M(n+'_body',(0,0,0),r); C='cat_merah'
    def loft(prof,mat,k=12):
        R=[]
        for z,y,w,h in prof: R.append([(math.copysign(abs(math.cos(a))**.7,math.cos(a))*w,y+math.copysign(abs(math.sin(a))**.7,math.sin(a))*h,z) for a in [-2*pi*i/k for i in range(k)]])
        m.grid(R[::-1],mat,capa=True,capb=True)
    loft([(.42,.62,.05,.2),(.36,.6,.17,.24),(.28,.52,.19,.22),(.2,.4,.12,.12)],C); m.box(-.15,.27,-.12,.15,.33,.3,'hitam',.02); loft([(-.02,.52,.1,.1),(-.15,.58,.13,.15),(-.5,.62,.14,.13),(-.8,.68,.1,.08),(-.92,.7,.04,.03)],C); loft([(.02,.7,.08,.03),(-.1,.735,.13,.045),(-.5,.76,.14,.05),(-.75,.79,.1,.03)],'kulit_hitam'); m.box(-.09,.2,-.45,.09,.42,-.05,'baja_gelap',.03); m.tube([(-.13,.3,-.1),(-.14,.24,-.4),(-.15,.34,-1.0)],[.02,.025,.045],'krom',8); m.box(-.05,.66,-.95,.05,.72,-.9,'plastik_merah',.01)
    for s in(-1,1): m.tube([(s*.08,.33,-.2),(s*.09,.3,-.68)],.018,'hitam',6); m.tube([(s*.1,.33,-.66),(s*.11,.62,-.55)],.014,'krom',6)
    o=[r]; st=M(n+'_steer',(0,.8,.42),r); st.push((0,-.8,-.42)); [st.tube([(s*.06,.66,.48),(s*.06,.28,.66)],.018,'krom',7) for s in(-1,1)]; st.tube([(0,.86,.4),(0,.6,.5)],.03,'hitam',8); st.box(-.12,.84,.38,.12,1.0,.52,C,.04); st.push((0,.92,.52),(pi/2,0,0)); st.lathe([(.07,0),(.055,.02),(0,.03)],'kaca_lampu',14); st.pop(); st.tube(curve([(-.34,.98,.24),(-.22,1.0,.36),(0,.98,.42),(.22,1.0,.36),(.34,.98,.24)],4),.012,'hitam',7); [st.tube([(s*.31,.985,.27),(s*.36,.975,.19)],.018,'karet',7) for s in(-1,1)]; [(st.tube([(s*.24,1.0,.34),(s*.3,1.16,.33)],.005,'hitam',5),st.box(s*.3-.05,1.14,.32,s*.3+.05,1.21,.335,'hitam',.008)) for s in(-1,1)]
    G=[[(x,.28+math.sin(a)*.32,.66+math.cos(a)*.32) for x in(-.06,-.03,0,.03,.06)] for a in [.2*pi+i*.7*pi/10 for i in range(11)]]; st.grid(G,C,closeu=False); st.grid([q[::-1] for q in G],C,closeu=False); st.pop(); so=st.build(); o+=[so,fatwheel(n+'_wf',(0,.28,.66),.28,.08,so),fatwheel(n+'_wr',(0,.28,-.68),.28,.1,r)]
    # gerobak kopi samping-belakang: boks di jok belakang
    o+=cart(m,-.46,.46,-1.72,-.5,.78,1.16,2.06,r,n,kan='kanopi_marun',rich=0)
    m.box(-.3,.7,-1.5,.3,.77,-.5,'logam_hitam',.01); [m.box(s*.4-.013,.02,-1.6,s*.4+.013,.76,-1.57,'logam_hitam') for s in(-1,1)]
    o.append(m.build()); DATA[n].update(seat=[0,.79,-.18],hand=[.34,.985,.22],foot=[.14,.36,.18],wheel=.28,len=[-1.9,1.0],width=.6); return o
def roda3():
    n='roda3'; r=empty(n); m=M(n+'_body',(0,0,0),r); C='cat_biru'
    def loft(prof,mat,k=12):
        R=[]
        for z,y,w,h in prof: R.append([(math.copysign(abs(math.cos(a))**.6,math.cos(a))*w,y+math.copysign(abs(math.sin(a))**.6,math.sin(a))*h,z) for a in [-2*pi*i/k for i in range(k)]])
        m.grid(R[::-1],mat,capa=True,capb=True)
    loft([(.75,.68,.06,.2),(.68,.66,.26,.28),(.56,.56,.28,.28),(.48,.42,.2,.14)],C); m.box(-.22,.3,-.1,.22,.36,.52,'hitam',.02); m.box(-.2,.3,-.45,.2,.62,-.02,C,.05); loft([(0,.68,.12,.04),(-.12,.7,.17,.05),(-.45,.7,.17,.05)],'kulit_hitam'); m.box(-.25,.72,-.52,.25,1.05,-.45,'kulit_hitam',.04)
    q=[(-.26,.92,.72),(.26,.92,.72),(.3,1.5,.5),(-.3,1.5,.5)]; m.face(q,[(0,0)]*4,'kaca'); m.face(q[::-1],[(0,0)]*4,'kaca'); m.tube([q[0],q[3],q[2],q[1]],.014,'krom',6)
    for s in(-1,1): m.tube([(s*.3,1.5,.5),(s*.4,1.86,-.0),(s*.5,1.95,-.55)],.014,'logam_hitam',6)
    m.box(-.45,1.86,-.55,.45,1.89,.25,'kanopi_biru',.012)
    o=[r]; st=M(n+'_steer',(0,.8,.6),r); st.push((0,-.8,-.6)); [st.tube([(s*.07,.7,.64),(s*.07,.29,.84)],.02,'krom',7) for s in(-1,1)]; st.push((0,.9,.71),(pi/2,0,0)); st.lathe([(0,-.09),(.07,-.05),(.09,.01),(.075,.03),(0,.045)],'kaca_lampu',14); st.pop(); st.tube(curve([(-.36,1.03,.32),(-.22,1.04,.46),(0,1.0,.54),(.22,1.04,.46),(.36,1.03,.32)],4),.013,'hitam',7); [st.tube([(s*.33,1.033,.36),(s*.38,1.02,.26)],.019,'karet',7) for s in(-1,1)]; G=[[(x,.29+math.sin(a)*.33,.84+math.cos(a)*.33) for x in(-.07,-.035,0,.035,.07)] for a in [.12*pi+i*.75*pi/10 for i in range(11)]]; st.grid(G,C,closeu=False); st.grid([q[::-1] for q in G],C,closeu=False); st.pop(); so=st.build()
    o+=[so,fatwheel(n+'_wf',(0,.29,.84),.29,.1,so)]+[fatwheel(n+k,(s*.6,.29,-1.45),.29,.12,r) for s,k in((1,'_wl'),(-1,'_wr'))]
    o+=cart(m,-.62,.62,-2.5,-.62,.62,1.12,2.12,r,n,kan='kanopi_biru',rich=2)
    m.box(-.35,.42,-2.4,.35,.6,-.5,'logam_hitam',.02); [m.box(s*.6-.09,.56,-1.8,s*.6+.09,.62,-1.1,'hitam',.02) for s in(-1,1)]
    o.append(m.build()); DATA[n].update(seat=[0,.74,-.2],hand=[.36,1.025,.29],foot=[.16,.37,.3],wheel=.29,len=[-2.7,1.2],width=.75); return o
def truk():
    n='truk'; r=empty(n); m=M(n+'_body',(0,0,0),r); C='cat_krem'; D='cat_cokelat'
    def prof(P,x0,x1,mat):
        m.push(r=(0,pi/2,0)); m.extrude([(-z,y) for z,y in P][::-1],x0,x1,mat); m.pop()
    W=.85
    # sasis & kabin depan
    m.box(-.6,.3,-2.6,.6,.45,1.7,'hitam',.02)
    prof([(.72,.42),(1.9,.42),(1.93,.8),(1.8,1.05),(.72,1.05)],-W,W,D); prof([(.72,1.05),(1.8,1.05),(1.72,1.12),(.72,1.12)],-W,W,C)
    m.box(-W,1.9,.6,W,2.0,1.42,C,.04)
    for x in(-W+.04,W-.04): m.box(x-.04,1.1,.66,x+.04,1.92,.76,C,.01); m.tube([(x,1.1,1.72),(x,1.92,1.36)],.035,C,6)
    q=[(-W+.06,1.12,1.7),(W-.06,1.12,1.7),(W-.06,1.9,1.38),(-W+.06,1.9,1.38)]; m.face(q,[(0,0)]*4,'kaca'); m.face(q[::-1],[(0,0)]*4,'kaca')
    for s in(-1,1): m.ball(s*.58,.78,1.9,(.12,.12,.05),'kaca_lampu',14,8); m.push((s*.58,.78,1.91),(pi/2,0,0)); m.torus(.125,.016,'krom',18,6,'y'); m.pop(); m.box(s*.92-.05,1.25,1.4,s*.92+.05,1.45,1.44,'hitam',.02)
    m.box(-.35,.62,1.9,.35,.86,1.94,'krom',.01); m.box(-W-.03,.38,1.86,W+.03,.52,2.0,'krom',.03); m.box(-.3,.4,2.0,.3,.51,2.005,'hitam')
    m.box(-.7,.45,.7,.7,.5,1.7,'hitam'); m.box(.12,.5,.76,.62,.82,1.2,'kulit_cokelat',.05); m.box(.12,.8,.72,.62,1.35,.84,'kulit_cokelat',.05); m.box(-.62,.5,.76,-.12,.82,1.2,'kulit_cokelat',.05); m.box(-.62,.8,.72,-.12,1.35,.84,'kulit_cokelat',.05); m.box(-W+.03,1.02,1.4,W-.03,1.12,1.66,'hitam',.02)
    # boks belakang: jendela saji sisi +x
    zb,zf,yb,yt=-2.7,.62,.45,2.5
    m.box(-W,yb,zb,-W+.05,yt,zf,C,.008,mats={'E':'plester_putih'}); m.box(-W,yb,zf-.05,W,yt,zf,C,.01); m.box(-W,yb,zb,W,yt,zb+.05,C,.01); m.box(-W-.02,yt-.02,zb-.02,W+.02,yt+.06,zf+.02,D,.03); m.box(-W,yb,zb,W,yb+.05,zf,'papan')
    m.box(W-.05,yb,zb,W,1.22,zf,C,.008); m.box(W-.05,2.2,zb,W,yt,zf,C,.008); m.box(W-.05,1.22,zb,W,2.2,-2.3,C,.008); m.box(W-.05,1.22,.1,W,2.2,zf,C,.008)
    m.box(W-.004,yb+.02,zb+.02,W+.008,.66,zf-.02,D); m.box(-W-.008,yb+.02,zb+.02,-W+.004,.66,zf-.02,D)
    zc=-1.04; m.box(W+.0,.67,zc-.62,W+.007,1.19,zc+.62,D); m.box(-W-.005,.9,zc-1.2,-W+.001,2.1,zc+1.2,D); m.quad((W+.009,.68,zc+.55),(W+.009,.68,zc-.55),(W+.009,1.2,zc-.55),(W+.009,1.2,zc+.55),'sign_kopi'); m.quad((-W-.008,.95,zc-1.1),(-W-.008,.95,zc+1.1),(-W-.008,2.05,zc+1.1),(-W-.008,2.05,zc-1.1),'sign_kopi')
    m.box(W+.0,1.2,-2.3,W+.32,1.235,.1,'kayu',.01); m.box(.3,1.18,-2.3,W-.04,1.22,.1,'meja_hitam',.01); m.box(-W+.06,1.0,-2.6,-W+.45,1.04,.4,'meja_hitam'); m.box(-W+.06,.5,-2.6,-W+.43,1.0,.4,'papan',.01)
    m.box(W+.0,1.5,.16,W+.025,2.15,.55,'kayu',.006); m.quad((W+.028,1.53,.52),(W+.028,1.53,.19),(W+.028,2.12,.19),(W+.028,2.12,.52),'sign_menu')
    N=12
    for i in range(N):
        a=-2.35+i*2.5/N;c=a+2.5/N; mt='kanopi_marun' if i%2 else 'kanopi_putih'; m.face([(W,2.24,c),(W,2.24,a),(W+.75,2.02,a),(W+.75,2.02,c)][::-1],[(0,0),(1,0),(1,1),(0,1)],mt); m.face([(W+.75,2.02,c),(W+.75,2.02,a),(W+.76,1.9,a),(W+.76,1.87,(a+c)/2),(W+.76,1.9,c)][::-1],[(0,0)]*5,mt)
    [m.tube([(W,1.75,z),(W+.73,2.02,z)],.01,'logam_hitam',5) for z in(-2.33,.13)]
    m.push((.95,0,0)); counter_stuff(m,-W+.04-.95,0,-2.2,.2,1.05,1.7,rich=2); m.pop(); m.box(-W+.05,1.68,-2.3,-W+.3,1.7,.2,'kayu')
    for z in(-1.8,-.4): m.tube([(.5,yt,z),(.5,2.3,z)],.006,'hitam',5); m.ball(.5,2.26,z,.045,'lampu',10,8)
    o=[r]
    for l in(1,2): g=M(f'{n}_mesin{l}',(0,0,0),r); machine(g,.55,1.22,-.35,l,-pi/2); o.append(g.build())
    g=M(n+'_grinder',(0,0,0),r); grinder(g,.6,1.22,-1.95); o.append(g.build())
    g=M(n+'_hias1',(0,0,0),r); [g.ball(W+.77,1.88-.03*(i%2),-2.35+i*.125,.017,'lampu',6,5) for i in range(21)]; [g.ball(x,yt+.08,z,.02,'lampu',6,5) for x in(-W,W) for z in [zb+i*.2 for i in range(17)]]; o.append(g.build())
    g=M(n+'_hias2',(0,0,0),r); g.box(-.3,yt+.06,-1.3,.3,yt+.12,-.7,D,.02); g.push((0,yt+.12,-1.0)); g.lathe([(0,0),(.16,0),(.24,.34),(.25,.36),(.22,.35),(0,.33)],'keramik_kloset',20); g.tube([(0,.28,.23),(0,.29,.35),(0,.13,.34),(0,.1,.2)],.026,'keramik_kloset',8); g.lathe([(0,.335),(.22,.345)][::-1],'kopi_cair',18); g.pop(); o.append(g.build())
    for k,x,z in(('_wfl',.72,1.3),('_wfr',-.72,1.3)): s=empty(n+k[:3]+'steer'+k[3:],(x,.33,z),r); o+=[s,fatwheel(n+k,(x,.33,z),.33,.2,s)]
    for k,x in(('_wl',.72),('_wr',-.72)): o.append(fatwheel(n+k,(x,.33,-1.8),.33,.2,r))
    for z in(1.3,-1.8):
        for s in(-1,1): m.tube([(s*(W+.0),.36+math.sin(a)*.4,z+math.cos(a)*.4) for a in [i*pi/10 for i in range(11)]],.035,'hitam',6)
    o.append(m.build()); DATA[n]={'x0':.3,'x1':W,'z0':-2.3,'z1':.1,'yc':1.22,'seat':[.37,.84,.98],'hand':[.2,1.12,1.42],'foot':[.12,.55,1.5],'wheel':.33,'len':[-2.8,2.1],'width':.95,'inside':True}; return o
reset()
for f in (lambda:sepeda(1),lambda:sepeda(2),motor,roda3,truk): f()
export('kendaraan'); json.dump(DATA,open(os.path.join(ROOT,'blender','data_kendaraan.json'),'w'),indent=0)
