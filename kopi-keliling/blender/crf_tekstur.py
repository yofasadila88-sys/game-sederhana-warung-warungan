"""Stiker motor supermoto. Hasil: public/textures/crf.webp (atlas) dan crf_ban.webp. Jalankan: python blender/crf_tekstur.py"""
import sys, os, math; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from crf_foto import *; from PIL import Image, ImageDraw, ImageFont, ImageFilter
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','public','textures'); N=2048; S=2; A=Image.new('RGB',(N*S,N*S),'#0f1013')
I='/usr/share/fonts/opentype/inter/'; FN={'k':I+'Inter-BlackItalic.otf','b':I+'Inter-Black.otf','e':I+'InterDisplay-ExtraBold.otf','c':'/usr/share/fonts/truetype/crosextra/Carlito-BoldItalic.ttf','t':'/usr/share/fonts/truetype/crosextra/Carlito-Bold.ttf'}
# sisi motor: z -.82....56, y .50....90
Z0,Z1,Y0,Y1=-.82,.56,.5,.9; PX=N/(Z1-Z0); SH=round((Y1-Y0)*PX)
def side(zy,left): z,y=zy; return ((Z1-z if left else z-Z0)*PX*S,((Y1-y)*PX+(SH if left else 0))*S)
def warp(im,quad):
    """tempel gambar RGBA ke segiempat (kiri-atas, kanan-atas, kanan-bawah, kiri-bawah)"""
    import numpy as np
    w,h=im.size; src=[(0,0),(w,0),(w,h),(0,h)]; M=[];B=[]
    for (X,Y),(x,y) in zip(quad,src): M+= [[X,Y,1,0,0,0,-x*X,-x*Y],[0,0,0,X,Y,1,-y*X,-y*Y]]; B+=[x,y]
    x0,y0=max(0,int(min(q[0] for q in quad))-2),max(0,int(min(q[1] for q in quad))-2); x1,y1=min(A.width,int(max(q[0] for q in quad))+3),min(A.height,int(max(q[1] for q in quad))+3)
    Q=[(a-x0,b-y0) for a,b in quad]; M=[];B=[]
    for (X,Y),(x,y) in zip(Q,src): M+= [[X,Y,1,0,0,0,-x*X,-x*Y],[0,0,0,X,Y,1,-y*X,-y*Y]]; B+=[x,y]
    o=im.transform((x1-x0,y1-y0),Image.PERSPECTIVE,np.linalg.solve(np.array(M,float),np.array(B,float)).tolist(),Image.BICUBIC); A.paste(o,(x0,y0),o)
def label(s,fg,font='k',bg=None,pad=(8,4),edge=None,ew=0,sq=1,outline=None):
    f=ImageFont.truetype(FN[font],150); b=f.getbbox(s,stroke_width=ew); w,h=b[2]-b[0]+pad[0]*2,b[3]-b[1]+pad[1]*2; im=Image.new('RGBA',(w,h),bg or (0,0,0,0)); d=ImageDraw.Draw(im); d.text((pad[0]-b[0],pad[1]-b[1]),s,font=f,fill=fg,stroke_width=ew,stroke_fill=edge)
    if outline: d.rectangle((0,0,w-1,h-1),outline=outline,width=10)
    return im
def on_side(im,a,b_,h,x):
    """a,b_: ujung garis dasar di foto; h: tinggi huruf (m). Terbaca benar di kedua sisi."""
    p,q=bp(*a,x),bp(*b_,x)
    for left in (False,True):
        s,e=(q,p) if left else (p,q); dz,dy=e[0]-s[0],e[1]-s[1]; L=math.hypot(dz,dy); n=(-dy/L*h,dz/L*h) if not left else (dy/L*h,-dz/L*h)
        t0=(s[0]+n[0],s[1]+n[1]); t1=(e[0]+n[0],e[1]+n[1]); warp(im,[side(t0,left),side(t1,left),side(e,left),side(s,left)])
def poly(pts,x,c):
    d=ImageDraw.Draw(A)
    for left in (False,True): d.polygon([side(bp(a,b_,x),left) for a,b_ in pts],fill=c)
def line(pts,x,c,w):
    d=ImageDraw.Draw(A)
    for left in (False,True): d.line([side(bp(a,b_,x),left) for a,b_ in pts],fill=c,width=round(w*PX*S),joint='curve')
W_='#f3f4f6'
# rangka samping
poly(RANGKA,XR,'#15161a'); poly([(420,245),(470,300),(540,345),(600,322),(640,318),(610,362),(560,352),(545,352),(515,340),(470,310)],XR,'#3b3f49'); poly([(395,190),(440,240),(520,305),(520,318),(440,262)],XR,'#2a2d34')
poly([(596,318),(650,291),(700,264),(740,248),(802,276),(800,286),(750,262),(700,275),(664,296),(636,318),(606,326)],XR,W_)
poly([(396,196),(410,206),(505,296),(542,338),(556,340),(588,331),(602,316),(613,328),(592,352),(577,376),(568,368),(576,352),(545,356),(528,342),(486,292),(430,238)],XR,W_)
poly([(536,368),(580,384),(616,386),(568,408)],XR,W_); poly([(592,352),(640,330),(664,322),(655,345),(612,363),(585,372)],XR,'#24262c'); poly([(583,376),(612,346),(640,336),(618,352),(600,372)],XR,W_)
on_side(label('CRF',W_),(634,333),(664,331),.017,XR)
# panel nomor
poly(NOMOR_PANEL,XN,'#0d0e11'); poly([(335,222),(345,219),(400,250),(490,320),(505,372),(461,341),(373,263),(345,250)],XN,'#23262d'); poly([(490,320),(512,400),(527,462),(515,455),(480,400),(470,345)],XN,'#4b4f58'); poly(NOMOR,XN,W_)
on_side(label('30','#101114','k',sq=1),(375,353),(432,386),.074,XN); on_side(label('SUPERMOTO','#101114'),(392,376),(424,396),.011,XN); on_side(label('SUPERMOTO',W_),(430,424),(471,449),.015,XN)
# sayap tangki
poly(SAYAP,XS,'#0d0e11'); poly([(655,286),(700,255),(745,215),(777,187),(800,212),(822,262),(800,284),(750,255),(700,263)],XS,'#4a4442'); poly([(655,286),(700,255),(728,232),(735,248),(700,262)],XS,'#857a72'); poly([(777,187),(817,173),(803,192),(829,256),(877,297),(868,300),(826,268),(800,285),(797,279),(820,262)],XS,W_)
on_side(label('ORCA',W_,'e'),(752,241),(794,259),.034,XS); on_side(label('ORCA',W_,'e'),(787,306),(821,321),.017,XS); on_side(label('MAXXIS',W_),(775,322),(807,338),.018,XS)
on_side(label('DID','#d0202a','b',W_,(22,12),outline='#d0202a'),(768,351),(790,360),.021,XS); on_side(label('MAXXIS','#101114','b',W_,(30,26)),(741,367),(784,400),.036,XS)
# ekor
poly(EKOR,XE,'#111216'); poly([(291,158),(300,152),(391,186),(395,204),(318,168)],XE,W_)
# ---- stiker lepas (baris bawah atlas) ----
B={}; X=0; Y=2*SH+6
def cell(n,w,h,bg):
    global X,Y,RH
    if X+w>N: X=0; Y+=RH+6; RH=0
    B[n]=(X,Y,w,h); RH=max(RH,h); ImageDraw.Draw(A).rectangle((X*S,Y*S,(X+w)*S,(Y+h)*S),fill=bg); X+=w+6; return B[n]
RH=0
def put(n,im,cx,cy,w,h,rot=0):
    x,y,cw,ch=B[n]; c,s=math.cos(rot),math.sin(rot); q=[]
    for a,b_ in((-1,-1),(1,-1),(1,1),(-1,1)): a*=w/2; b_*=h/2; q.append(((x+cx*cw+a*c-b_*s)*S,(y+cy*ch+a*s+b_*c)*S))
    warp(im,q)
def pg(n,pts,c): x,y,w,h=B[n]; ImageDraw.Draw(A).polygon([((x+a*w)*S,(y+b_*h)*S) for a,b_ in pts],fill=c)
sym=lambda pts: pts+[(1-a,b_) for a,b_ in reversed(pts)]
cell('muka',500,360,'#24262c')   # papan nomor depan
pg('muka',sym([(0,0),(.12,.0),(.2,.2),(.1,.55),(.0,.7)]),'#2f323a'); pg('muka',sym([(.13,.2),(.3,.60),(.42,.76)]),W_); pg('muka',sym([(.5,.17),(.13,.2),(.12,.3),(.3,.60),(.40,.76)]),W_)
put('muka',label('30','#101114'),.5,.38,200,132); put('muka',label('SUPERMOTO','#101114'),.5,.605,140,22); put('muka',label('CRF',W_,'k','#101114',(26,8)),.5,.68,62,20); put('muka',label('ORCA',W_,'e'),.8,.10,84,22)
cell('spatbor',300,500,'#0d0e11')  # atas = pangkal, bawah = ujung depan
pg('spatbor',[(0,0),(.17,0),(.2,.55),(.0,.55)],'#3a3e48'); pg('spatbor',[(1,0),(.83,0),(.8,.55),(1,.55)],'#3a3e48'); [pg('spatbor',[(a if k else 1-a,b_) for a,b_ in [(.13,0),(.27,0),(.26,.4),(.18,.80),(.5,.85),(.5,1),(0,1),(0,.80),(.05,.62),(.14,.4)]],W_) for k in(0,1)]
for i,(t,h) in enumerate([('MAXXIS',25),('MAXXIS',25)]): put('spatbor',label(t,W_),.5,.60+i*.065,130,h)
put('spatbor',label('DID','#d0202a','b',W_,(22,12)),.5,.735,62,26); put('spatbor',label('ORCA',W_,'e'),.5,.52,100,28); put('spatbor',label('ORCA','#101114','e'),.5,.91,110,28); put('spatbor',label('CRF',W_,'k'),.5,.14,90,30)
cell('nopol',520,204,'#08090a'); x,y,w,h=B['nopol']; ImageDraw.Draw(A).rounded_rectangle(((x+5)*S,(y+5)*S,(x+w-5)*S,(y+h-5)*S),18*S,outline='#dfe2e4',width=7*S)
for t,cx,cw in(('R',.2,56),('17',.46,92),('QY',.765,124)): put('nopol',label(t,'#e9ebec','t'),cx,.5,cw,118)
cell('ayun',560,96,'#0d0e11'); put('ayun',label('RENTHAL',W_,'k',None,(20,16),'#c8202a',12),.38,.5,270,62); put('ayun',label('SUPERMOTO','#d0202a','k',W_,(20,14)),.84,.5,140,40)
cell('garpu',330,72,'#111216'); put('garpu',label('FASTHOUSE',W_,'k'),.5,.5,310,54); cell('garpu2',150,72,'#111216'); put('garpu2',label('DID','#101114','b','#e9c21c',(20,14)),.27,.5,60,48); put('garpu2',label('RK',W_,'b','#33363d',(20,14)),.73,.5,60,48)
cell('tabung',210,72,'#111216'); put('tabung',label('M',W_,'k'),.36,.5,76,60); put('tabung',label('R','#101114','k','#d0202a',(26,10)),.80,.5,64,66); cell('tuas',180,48,'#111216'); put('tuas',label('ORCA',W_,'e'),.5,.5,120,32)
cell('blok',260,260,'#34363b'); put('blok',label('HONDA','#7d8188','e'),.5,.5,200,40)
cell('lampu',300,300,'#0c0d0f'); x,y,w,h=B['lampu']; g=ImageDraw.Draw(A); g.rounded_rectangle(((x+52)*S,(y+40)*S,(x+248)*S,(y+262)*S),20*S,fill='#70767a')
for i in range(3):
    for k,yy in((0,88),(1,212)):
        cx,cy=x+88+62*i,y+yy
        for rr,cc in((31,'#5a6065'),(27,'#d7dcdf'),(20,'#f6f8f9'),(11,'#b9c0c5'),(6,'#ffffff')): g.ellipse(((cx-rr)*S,(cy-rr)*S,(cx+rr)*S,(cy+rr)*S),fill=cc)
g.rectangle(((x+60)*S,(y+128)*S,(x+240)*S,(y+172)*S),fill='#6d7378'); g.rectangle(((x+60)*S,(y+134)*S,(x+240)*S,(y+138)*S),fill='#c5cacd'); g.rectangle(((x+60)*S,(y+162)*S,(x+240)*S,(y+166)*S),fill='#c5cacd')
cell('knalpot',160,72,'#9a948d'); put('knalpot',label('MR','#d0202a','k'),.5,.5,110,46)
assert Y+RH<=N,(Y+RH)
A=A.resize((N,N),Image.LANCZOS)
if __name__=='__main__':
    A.save(OUT+'/crf.webp',quality=90)
    # ban: alur menyapu dari tengah ke bahu, berulang tiap 1/12 keliling
    w,h=256,512; T=Image.new('L',(w*2,h*2),84); d=ImageDraw.Draw(T)
    for k in range(-1,3):
        for s in(0,1):
            o=k*w+(w//2 if s else 0); f=lambda t:(o*2+(t**1.5)*w*1.25,(h/2+(1 if s else -1)*(h*.035+t*h*.30))*2); P_=[f(i/14) for i in range(15)]; d.line(P_,fill=8,width=17,joint='curve'); f2=lambda t:(o*2+w*.55+(t)*w*.5,(h/2+(1 if s else -1)*(h*.2+t*h*.16))*2); d.line([f2(i/8) for i in range(9)],fill=10,width=12,joint='curve')
    T=T.resize((w,h),Image.LANCZOS); Image.merge('RGB',[T.point(lambda v:v*.62+4),T.point(lambda v:v*.62+4),T.point(lambda v:v*.64+4)]).save(OUT+'/crf_ban.webp',quality=86)
    print(B, os.path.getsize(OUT+'/crf.webp')//1024,'KB'); A.resize((1024,1024)).save(sys.argv[1]) if len(sys.argv)>1 else None
