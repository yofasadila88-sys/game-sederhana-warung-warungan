"""Tekstur prosedural (tileable) untuk Kopi Keliling Simulator. Jalankan: python textures.py"""
import numpy as np, os, math, random
from PIL import Image, ImageDraw, ImageFilter
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','public','textures'); os.makedirs(OUT,exist_ok=True)
rng=np.random.default_rng(7)
def noise(n,beta=1.6,sx=1,sy=1):
    f=np.fft.fft2(rng.normal(size=(n,n))); ky=np.fft.fftfreq(n)[:,None]*n*sy; kx=np.fft.fftfreq(n)[None]*n*sx
    k=np.sqrt(kx**2+ky**2); k[0,0]=1; r=np.fft.ifft2(f/k**beta).real; r-=r.min(); return r/r.max()
def save(name,rgb,h=None,s=2.0):
    Image.fromarray((np.clip(rgb,0,1)*255).astype('uint8')).save(f'{OUT}/{name}.webp',quality=82)
    if h is not None:
        dx=(np.roll(h,-1,1)-np.roll(h,1,1))*s; dy=(np.roll(h,-1,0)-np.roll(h,1,0))*s
        n=np.dstack([-dx,dy,np.ones_like(h)]); n/=np.linalg.norm(n,axis=2,keepdims=True)
        Image.fromarray(((n*.5+.5)*255).astype('uint8')).save(f'{OUT}/{name}_n.webp',quality=88)
def col(c): return np.array([int(c[i:i+2],16)/255 for i in (1,3,5)])
def mix(a,b,t): return a*(1-t[...,None])+b*t[...,None]
def grid(n): y,x=np.mgrid[0:n,0:n]/n; return x,y
def smooth(e0,e1,v): t=np.clip((v-e0)/(e1-e0),0,1); return t*t*(3-2*t)

# conblock / paving: susunan herringbone 2:1
def paving(n=1024):
    c=n//8; ids=np.zeros((n,n),int); edge=np.zeros((n,n)); 
    im=np.full((n,n),1e9)
    for j in range(-2,10):
        for i in range(-2,10):
            k=(i-j)%4
            if k==0: w,h=2,1
            elif k==3: w,h=1,2
            else: continue
            x0,y0=i*c,j*c

            ys=np.arange(y0,y0+h*c); xs=np.arange(x0,x0+w*c)
            d=np.minimum(np.minimum.outer(ys-y0,np.full(len(xs),1e9)),1e9)
            D=np.minimum(np.minimum((ys-y0)[:,None],(y0+h*c-1-ys)[:,None]),np.minimum((xs-x0)[None],(x0+w*c-1-xs)[None]))
            Y,X=np.meshgrid(ys%n,xs%n,indexing='ij'); edge[Y,X]=D; ids[Y,X]=((i%8)*8+(j%8))+1
    tone=rng.uniform(.0,1,80)[ids]; ns=noise(n,1.1); big=noise(n,2)
    base=mix(col('#8d8379'),col('#b3a698'),tone*.75+ns*.25); base*= (.82+.3*big)[...,None]*(.86+.24*noise(n,.35))[...,None]
    g=smooth(1,7,edge); rgb=mix(col('#544c43')*(.8+.4*ns)[...,None],base,g)
    save('paving',rgb,smooth(0,14,edge)*.9+ns*.12+noise(n,.4)*.12,5)
paving()
def genteng(n=512):
    x,y=grid(n); cols,rows=4,4
    fx=(x*cols)%1; fy=(y*rows)%1; idx=(np.floor(x*cols)*7+np.floor(y*rows)*13).astype(int)%97
    prof=np.sin(fx*2*math.pi)*.5+.5; h=prof*.7+(fy)*.55
    lip=smooth(.9,1,fy); tone=rng.uniform(0,1,97)[idx]; ns=noise(n,1.4)
    rgb=mix(col('#8e4630'),col('#b9694a'),tone*.6+ns*.4)*(.55+.5*prof)[...,None]
    rgb*=(1-.55*smooth(.0,.14,.14-fy))[...,None]; rgb=mix(rgb,col('#4b3a30'),smooth(.62,.9,noise(n,1.8))*.45)
    save('genteng',rgb,h,9); g=rgb.mean(2,keepdims=True); save('genteng_abu',np.repeat(g/g.max()*1.15,3,2))
genteng()
def kayu(name,c1,c2,planks,n=512):
    x,y=grid(n); g=noise(n,1.25,1,9); g2=noise(n,.9,1,30); w=np.sin((x*26+g*9)*2*math.pi)*.5+.5
    t=g*.55+g2*.3+w*.15; rgb=mix(col(c1),col(c2),t); h=t*.35
    if planks:
        fx=(x*planks)%1; tone=rng.uniform(.8,1.12,planks)[np.floor(x*planks).astype(int)%planks]; rgb*=tone[...,None]
        e=np.minimum(fx,1-fx); k=smooth(.0,.035,e); rgb*=(.35+.65*k)[...,None]; h=h+k*.8
    save(name,rgb,h,3.5)
    if name=='kayu': g=rgb.mean(2,keepdims=True); save('kayu_abu',np.repeat(.55+.5*g/g.max(),3,2))
kayu('kayu','#4a2616','#935432',0); kayu('papan','#4e2817','#96573a',4); kayu('kayu_muda','#a9774a','#d6a875',0)
def plester(n=512):
    a=noise(n,1.8); b=noise(n,.8); rgb=np.ones((n,n,3))*(.90+.1*a)[...,None]*(.95+.07*b)[...,None]
    rgb=mix(rgb,np.array([.78,.74,.66]),smooth(.7,1,noise(n,2.1))*.13); save('plester',rgb,b*.35+a*.5,1.4)
plester()
def ubin(name,c,g,k,var,n=512,gl=.02):
    x,y=grid(n); fx=(x*k)%1; fy=(y*k)%1; idx=(np.floor(x*k)*k+np.floor(y*k)).astype(int)
    e=np.minimum(np.minimum(fx,1-fx),np.minimum(fy,1-fy)); m=smooth(gl*.4,gl,e)
    tone=1+rng.uniform(-var,var,k*k)[idx]; body=col(c)*tone[...,None]*(.94+.1*noise(n,1.6))[...,None]
    save(name,mix(col(g)*np.ones((n,n,1)),body,m),m*.8,3)
ubin('keramik','#e3d8c5','#a99e8c',2,.03); ubin('keramik_biru','#8fbfd4','#dbe8ec',5,.10,gl=.05); ubin('marmer','#eef0ea','#c3c9c0',2,.02,gl=.012); ubin('tegel','#c98d62','#7c5a42',3,.07)
def rumput(n=1024):
    a=noise(n,1.5); b=noise(n,.55); rgb=mix(col('#3f6424'),col('#86a047'),b*.6+a*.4); rgb=mix(rgb,col('#8a7347'),smooth(.62,.86,noise(n,1.9))*.6)
    im=Image.fromarray((np.clip(rgb,0,1)*255).astype('uint8')); d=ImageDraw.Draw(im); random.seed(3)
    for _ in range(9000):
        px,py=random.random()*n,random.random()*n; l=random.uniform(6,17); t=random.uniform(-2.4,-.7); s=random.uniform(.7,1.35)
        cc=tuple(int(v*s) for v in random.choice([(82,124,48),(110,142,62),(66,104,42),(134,152,74)])); 
        for ox in (-n,0,n):
            if -20<px+ox<n+20: d.line([px+ox,py,px+ox+math.cos(t)*l,(py+math.sin(t)*l)],fill=cc,width=1)
    save('rumput',np.asarray(im)/255.,b,3)
rumput()
def polos(name,c1,c2,b1,b2,s=3,n=512):
    a=noise(n,b1); b=noise(n,b2); save(name,mix(col(c1),col(c2),a*.6+b*.4),a*.4+b*.6,s)
polos('tanah','#6d5338','#9c7d57',1.5,.6,4); polos('beton','#8c8d8c','#b9b9b5',1.7,.7,2.5)
def bata(n=512):
    x,y=grid(n); r=np.floor(y*8); fx=(x*4+(r%2)*.5)%1; fy=(y*8)%1; idx=((np.floor(x*4+(r%2)*.5)%4)*8+r).astype(int)
    m=smooth(.02,.05,np.minimum(fx,1-fx))*smooth(.05,.12,np.minimum(fy,1-fy)); t=rng.uniform(0,1,40)[idx]
    save('bata',mix(col('#a59a8a')*(.8+.3*noise(n,.8))[...,None],mix(col('#94452f'),col('#c47150'),t*.7+noise(n,1)*.3),m),m+noise(n,.8)*.3,3)
bata()
def karpet(n=512):
    im=Image.new('RGB',(n,n),'#1d6b4c'); d=ImageDraw.Draw(im)
    for i in range(2):
        x=i*n//2; w=n//2
        d.rectangle([x,0,x+w-1,n],outline='#c9a64a',width=5); d.rectangle([x+16,16,x+w-17,n-17],outline='#0f4a34',width=6)
        pts=[(x+40,n-40),(x+40,190),(x+58,130),(x+w//2-24,84),(x+w//2,46),(x+w//2+24,84),(x+w-58,130),(x+w-40,190),(x+w-40,n-40)]
        d.polygon(pts,fill='#24805b',outline='#dcbf6a'); d.line(pts+[pts[0]],fill='#dcbf6a',width=5)
        d.ellipse([x+w//2-16,150,x+w//2+16,182],outline='#dcbf6a',width=4); d.line([x+w//2,84,x+w//2,150],fill='#dcbf6a',width=3)
        for yy in range(230,n-60,44):
            d.regular_polygon((x+w//2,yy,14),4,rotation=45,outline='#dcbf6a')
    a=np.asarray(im)/255.; f=noise(n,.3); save('karpet',a*(.8+.35*f)[...,None],f,2.5)
karpet()
def kain(n=256):
    x,y=grid(n); h=(np.sin(x*64*2*math.pi)*np.sin(y*64*2*math.pi))*.5+.5; save('kain',np.ones((n,n,3))*(.86+.12*h+.06*noise(n,1.5))[...,None],h,1.6)
kain()
def sarung(n=512):
    im=np.ones((n,n,3))*col('#3b2a55'); x,y=grid(n)
    for f,w,c in ((4,.16,'#6e3b57'),(4,.05,'#d8b35c'),(8,.03,'#93a7c4')):
        for a in (x,y): im=mix(im,col(c),((np.abs((a*f)%1-.5)<w/1)*.55).astype(float))
    save('sarung',im*(.85+.2*noise(n,.4))[...,None])
sarung()
def logam(n=256):
    a=noise(n,1.2,1,14); save('logam',np.ones((n,n,3))*(.82+.18*a)[...,None])
logam()
# daun: 4 ranting per atlas, alpha
def daun(name,shape,pal,n=1024):
    S=2; im=Image.new('RGBA',(n*S//2,n*S//2),(0,0,0,0)); W=n*S//2; random.seed(5)
    for q in range(4):
        ox,oy=(q%2)*W//2,(q//2)*W//2; w=W//2; lay=Image.new('RGBA',(w,w),(0,0,0,0)); d=ImageDraw.Draw(lay)
        leaves=[]
        for k in range(shape['n']):
            t=k/(shape['n']-1); bx,by=w*.5+math.sin(t*3+q)*w*.03,w*(.95-.62*t); side=-1 if k%2 else 1
            leaves.append((bx,by,-math.pi/2+side*(shape['a']*(1-t*.75))+random.uniform(-.2,.2),w*shape['l']*random.uniform(.8,1.1)))
        d.line([w*.5,w*.99,w*.5,w*.35],fill=(92,70,42,255),width=max(3,w//110))
        random.shuffle(leaves)
        for (bx,by,a,l) in leaves:
            c=random.choice(pal); wd=l*shape['w']; L=[];R=[]
            for i in range(13):
                u=i/12; r=math.sin(math.pi*u**.8)*wd*.5; bend=a+(u-.3)*.5*(1 if math.cos(a)>0 else -1)
                px,py=bx+math.cos(bend)*l*u,by+math.sin(bend)*l*u; nx,ny=-math.sin(bend),math.cos(bend); L.append((px+nx*r,py+ny*r)); R.append((px-nx*r,py-ny*r))
            d.polygon(L+R[::-1],fill=c+(255,)); dk=tuple(int(v*.8) for v in c); lt=tuple(min(255,int(v*1.25)) for v in c)
            d.polygon(L+[((a1[0]+b1[0])/2,(a1[1]+b1[1])/2) for a1,b1 in zip(L,R)][::-1],fill=dk+(255,))
            d.line([((a1[0]+b1[0])/2,(a1[1]+b1[1])/2) for a1,b1 in zip(L,R)],fill=lt+(255,),width=max(2,w//220))
        im.paste(lay,(ox,oy))
    im=im.resize((n//2,n//2),Image.LANCZOS); a=np.asarray(im).astype(float); al=a[...,3]
    blur=np.asarray(im.convert('RGBa').filter(ImageFilter.GaussianBlur(7)).convert('RGBA')).astype(float); rgb=np.where(al[...,None]>8,a[...,:3],np.where(blur[...,3:]>1,blur[...,:3],np.array(pal[0])))
    Image.fromarray(np.dstack([rgb,al]).astype('uint8')).save(f'{OUT}/{name}.webp',quality=85,exact=True)
daun('daun',{'n':15,'a':1.15,'l':.36,'w':.33},[(74,112,44),(94,134,54),(60,95,40),(116,150,64),(84,122,46)])
daun('daun_lebar',{'n':9,'a':1.0,'l':.46,'w':.5},[(66,128,58),(88,150,66),(52,108,52),(110,166,78)])
# bilah tunggal: pisang & kelapa
def bilah(name,feather,n=512):
    im=Image.new('RGBA',(n,n//2),(0,0,0,0)); d=ImageDraw.Draw(im); m=n//4; random.seed(2)
    if feather:
        for i in range(60):
            u=i/60; x=20+u*(n-60); l=m*.95*math.sin(math.pi*(u*.86+.1))**.6
            for s in(-1,1):
                c=random.choice([(84,128,52),(104,148,60),(66,108,44)]); x2=x+l*.55; d.polygon([(x-3,m),(x+5,m),(x2+2,m+s*l)],fill=c+(255,))
        d.line([0,m,n-20,m],fill=(150,150,80,255),width=6)
    else:
        L=[];R=[]
        for i in range(60):
            u=i/59; r=m*.86*math.sin(math.pi*min(1,u*.93+.05))**.45; x=8+u*(n-16); L.append((x,m-r));R.append((x,m+r))
        d.polygon(L+R[::-1],fill=(104,158,62,255))
        for i in range(70):
            x=10+i*7.1; 
            for s in(-1,1): d.line([x,m,x+36,m+s*m],fill=random.choice([(88,140,54),(122,174,76),(96,150,58)])+(255,),width=2)
        mask=Image.new('L',(n,n//2),0); md=ImageDraw.Draw(mask); md.polygon(L+R[::-1],fill=255)
        for i in range(12):
            x=random.uniform(40,n-60); s=random.choice([0,n//2]); md.polygon([(x,s),(x+random.uniform(5,14),s),(x-16,m+(s-m)*.35)],fill=0)
        im.putalpha(mask); d.line([0,m,n-14,m],fill=(176,196,110,255),width=9)
    im.save(f'{OUT}/{name}.webp',quality=85)
bilah('daun_pisang',False); bilah('daun_kelapa',True)
