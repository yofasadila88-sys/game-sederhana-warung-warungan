"""Peta campuran tanah: R=paving, G=tanah, B=oklusi dekat bangunan. Cakupan x -40..40, z -26..26."""
import json,os,numpy as np
from PIL import Image,ImageFilter,ImageDraw
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'); W=json.load(open(R+'/src/data/world.json')); w,h=1280,832
X=lambda x:(x+40)/80*w; Z=lambda z:(z+26)/52*h
rng=np.random.default_rng(3)
def noise(b):
    f=np.fft.fft2(rng.normal(size=(h,w))); k=np.sqrt((np.fft.fftfreq(h)[:,None]*h)**2+(np.fft.fftfreq(w)[None]*w)**2); k[0,0]=1; r=np.fft.ifft2(f/k**b).real; r-=r.min(); return r/r.max()
def layer(rects,blur,edge):
    im=Image.new('L',(w,h),0); d=ImageDraw.Draw(im)
    for a in rects:
        if len(a)==4: d.rectangle([X(a[0]),Z(a[1]),X(a[2]),Z(a[3])],fill=255)
        else: d.ellipse([X(a[0]-a[2]),Z(a[1]-a[2]),X(a[0]+a[2]),Z(a[1]+a[2])],fill=255)
    v=np.asarray(im.filter(ImageFilter.GaussianBlur(blur)))/255.; return np.clip((v+(noise(1.1)-.5)*edge-.35)/.3,0,1)
PAV=[(-40,2.8,40,9.2),(-17.5,-1,-3.5,3.5),(5,-9,20.5,3.5),(18,-17,24,-8),(-4.5,8,11,21),(-18,8,-6,12),(12.2,8,23,12),(-2.6,-14,2.6,4),(-27.2,-2.5,-24.8,3),(-27.4,9,-25,12),(27.8,9,30.2,12),(24,-1,34.5,3),(-27.4,-15.5,-25.4,-10),(-20.6,-.9,-17.7,3.2),(20.4,-.9,23.8,3.2),(23.6,-14.2,31.2,-10.4),(28.4,-14.2,31.2,-13)]
DIRT=[(-31,-13.5,-22,-9.6),(-3,-22,5,-13),(3,17,2.4),(-19.5,-14,3),(24.5,-15,2.6),(-19.5,15,2),(-33.5,-6,2),(24,16,1.6),(33.8,-12,2),(-8,-14,3.4),(-17.6,-22,-7.4,-10.8),(-7,-19,-2,-10.5)]
p=layer(PAV,1.6,.22); g=layer(DIRT,9,.8)*(1-p)
im=Image.new('L',(w,h),0); d=ImageDraw.Draw(im)
for c in W['colliders']:
    if c[4]<.4: d.rectangle([X(c[0]),Z(c[1]),X(c[2]),Z(c[3])],fill=int(min(255,90+110*min(1,(c[5]-c[4])/2))))
for f in W['floors']: d.rectangle([X(f[0])+1,Z(f[1])+1,X(f[2])-1,Z(f[3])-1],fill=230)
o=np.maximum(np.asarray(im.filter(ImageFilter.GaussianBlur(5)))/255.,np.asarray(im.filter(ImageFilter.GaussianBlur(12)))/255.*.8)
Image.fromarray((np.dstack([p,g,o])*255).astype('uint8')).save(R+'/public/textures/splat.webp',quality=92)
