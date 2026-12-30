"""Peta campuran tanah: R=paving, G=tanah, B=oklusi dekat bangunan. Cakupan x -134..96, z -26..32."""
import json,os,numpy as np
from PIL import Image,ImageFilter,ImageDraw
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'); W=json.load(open(R+'/src/data/world.json')); w,h=3680,928
X=lambda x:(x+134)/230*w; Z=lambda z:(z+26)/58*h
def layer(rects,blur):
    im=Image.new('L',(w*2,h*2),0); d=ImageDraw.Draw(im)
    for a in rects: d.rectangle([X(a[0])*2,Z(a[1])*2,X(a[2])*2-1,Z(a[3])*2-1],fill=255)
    return np.asarray(im.filter(ImageFilter.GaussianBlur(blur*2)).resize((w,h),Image.BOX))/255.
# Paving tersusun dari bidang lurus yang saling menyambung; tepinya diberi kanstin oleh shader.
PAV=[(-41,2.8,97,9.2),          # jalan utama
 (-21.4,-1,-2.7,3),(2.7,-1,24.2,3),(-2.7,-19,2.7,3),   # teras utara dan gang
 (-18,9,23.4,11),(-4.5,9,11.9,21),                      # teras selatan dan halaman lapak
 (5,-9,20.4,0),(18,-17,24,-8.6),(20.4,-9,23.7,-4.2),(4.9,-9,20.4,-8),   # halaman masjid dan tempat wudhu
 (-27.6,-11.3,-2.7,-9.9),(-27.6,-15.5,-25.2,-9.9),      # jalan setapak belakang
 (-5.2,-5.8,-2.7,-4.2),(-4.9,-14.9,-2.7,-13.1),(-3.6,-22.6,1.7,-18.6),   # pintu dapur, gerbang kebun, pengepul
 (-27.2,-2.5,-24.8,3),(-27.4,9,-25,12),(27.8,9,30.2,12),(24.2,-1,34.6,3),(23.6,-14.2,35,-10.2),
 (39.8,-1.2,56.2,3),(58,-11.7,60.4,3),(58,-11.7,86.6,-9.3),   # halaman pasar, gang perumahan, jalan kavling
 (62.6,-.4,65.4,3),(72.1,-.4,74.9,3),(81.6,-.4,84.4,3),(64.6,-13,68.4,-11),(78.1,-13,81.9,-11),
 (67.8,9,70.2,13.6),(73.7,9,77.1,10.4),(80.4,9,84,11.4),(48.6,9,51,11.5),
 (-54,-26,-40,32),(-131,0,-40,12),(-131,-6.6,-55,0),(-131,12,-56,17.8),(-131,-8.4,-109,-6),(-131,17,-119,23.5)]   # jalan raya, jalan kawasan, dan parkirannya
DIRT=[(x-1.35,z-1.35,x+1.35,z+1.35) for z in(-14.2,-17.8) for x in(-15,-11.5,-8)]
DIRT+=[(x-1.35,z-1.35,x+1.35,z+1.35) for z in(15.4,19.4,23.4) for x in(82.6,86,89.4)]+[(37.4,11,63.2,27.6),(63.4,13.2,64.7,27),(78.3,13.2,79.6,27)]   # enam bedeng kebun
p=layer(PAV,2.2); g=layer(DIRT,1.6)*(1-p)
im=Image.new('L',(w,h),0); d=ImageDraw.Draw(im)
for c in W['colliders']:
    if c[4]<.4: d.rectangle([X(c[0]),Z(c[1]),X(c[2]),Z(c[3])],fill=int(min(255,90+110*min(1,(c[5]-c[4])/2))))
for f in W['floors']: d.rectangle([X(f[0])+1,Z(f[1])+1,X(f[2])-1,Z(f[3])-1],fill=230)
o=np.maximum(np.asarray(im.filter(ImageFilter.GaussianBlur(5)))/255.,np.asarray(im.filter(ImageFilter.GaussianBlur(12)))/255.*.8)
Image.fromarray((np.dstack([p,g,o])*255).astype('uint8')).save(R+'/public/textures/splat.webp',lossless=True)
