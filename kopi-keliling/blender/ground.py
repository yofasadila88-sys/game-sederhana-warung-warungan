"""Peta campuran tanah: R=paving, G=tanah, B=oklusi dekat bangunan. Cakupan x -40..40, z -26..26."""
import json,os,numpy as np
from PIL import Image,ImageFilter,ImageDraw
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'); W=json.load(open(R+'/src/data/world.json')); w,h=1280,832
X=lambda x:(x+40)/80*w; Z=lambda z:(z+26)/52*h
def layer(rects,blur):
    im=Image.new('L',(w*2,h*2),0); d=ImageDraw.Draw(im)
    for a in rects: d.rectangle([X(a[0])*2,Z(a[1])*2,X(a[2])*2-1,Z(a[3])*2-1],fill=255)
    return np.asarray(im.filter(ImageFilter.GaussianBlur(blur*2)).resize((w,h),Image.BOX))/255.
# Paving tersusun dari bidang lurus yang saling menyambung; tepinya diberi kanstin oleh shader.
PAV=[(-41,2.8,41,9.2),          # jalan utama
 (-21.4,-1,-2.7,3),(2.7,-1,24.2,3),(-2.7,-19,2.7,3),   # teras utara dan gang
 (-18,9,23.4,11),(-4.5,9,11.9,21),                      # teras selatan dan halaman lapak
 (5,-9,20.4,0),(18,-17,24,-8.6),(20.4,-9,23.7,-4.2),(4.9,-9,20.4,-8),   # halaman masjid dan tempat wudhu
 (-27.6,-11.3,-2.7,-9.9),(-27.6,-15.5,-25.2,-9.9),      # jalan setapak belakang
 (-5.2,-5.8,-2.7,-4.2),(-4.9,-14.9,-2.7,-13.1),(-3.6,-22.6,1.7,-18.6),   # pintu dapur, gerbang kebun, pengepul
 (-27.2,-2.5,-24.8,3),(-27.4,9,-25,12),(27.8,9,30.2,12),(24.2,-1,34.6,3),(23.6,-14.2,35,-10.2)]
DIRT=[(x-1.35,z-1.35,x+1.35,z+1.35) for z in(-14.2,-17.8) for x in(-15,-11.5,-8)]   # enam bedeng kebun
p=layer(PAV,2.2); g=layer(DIRT,1.6)*(1-p)
im=Image.new('L',(w,h),0); d=ImageDraw.Draw(im)
for c in W['colliders']:
    if c[4]<.4: d.rectangle([X(c[0]),Z(c[1]),X(c[2]),Z(c[3])],fill=int(min(255,90+110*min(1,(c[5]-c[4])/2))))
for f in W['floors']: d.rectangle([X(f[0])+1,Z(f[1])+1,X(f[2])-1,Z(f[3])-1],fill=230)
o=np.maximum(np.asarray(im.filter(ImageFilter.GaussianBlur(5)))/255.,np.asarray(im.filter(ImageFilter.GaussianBlur(12)))/255.*.8)
Image.fromarray((np.dstack([p,g,o])*255).astype('uint8')).save(R+'/public/textures/splat.webp',lossless=True)
