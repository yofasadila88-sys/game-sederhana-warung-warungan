"""Katalog produk kawasan bisnis. Merek di sini rekaan. Menghasilkan src/data/produk.json dan atlas kemasan public/textures/produk.webp."""
import json,os,math
from PIL import Image,ImageDraw,ImageFont
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..')
# id, merek, nama, isi, kategori, harga, bentuk, (lebar,tinggi,tebal cm), warna dasar, warna aksen, gambar
L=[l.split('|') for l in '''air600|Sagara|Air Mineral|600 ml|minum|3500|botol|6.5,22,6.5|#d7efff|#1c6fc4|tetes
air1500|Sagara|Air Mineral|1,5 L|minum|6500|botol|8.6,31,8.6|#d7efff|#1550a0|tetes
tehmelati|Teh Rimba|Teh Melati|350 ml|minum|4500|botol|6.2,20,6.2|#7a3d14|#f3b72c|daun
tehhijau|Teh Rimba|Teh Hijau Madu|350 ml|minum|5500|botol|6.2,20,6.2|#5d8f2b|#fff2a8|daun
cola|Borneo Cola|Minuman Soda|330 ml|minum|7500|kaleng|6.4,12,6.4|#b3121b|#ffffff|gelembung
jeruksoda|Fizora|Soda Jeruk|330 ml|minum|7000|kaleng|6.4,12,6.4|#f07c12|#fff3cf|jeruk
isotonik|Hidra+|Minuman Isotonik|500 ml|minum|7500|botol|6.6,21,6.6|#eaf4fb|#0a7bd0|petir
kopikaleng|Arunika|Kopi Susu Kaleng|240 ml|minum|8500|kaleng|5.4,13,5.4|#3b2015|#e8bd6d|kopi
susucokelat|Lembah Susu|Susu Cokelat|250 ml|minum|7000|kotak|6,13,4.4|#6b3a1d|#fff1d8|susu
susu1l|Lembah Susu|Susu UHT Full Cream|1 L|minum|19500|kotak|8.6,20,7|#f7fbff|#1f5fb8|susu
jusjambu|Buahari|Jus Jambu|250 ml|minum|6500|kotak|6,13,4.4|#e2557a|#fff|jeruk
energi|Banteng Api|Minuman Energi|250 ml|minum|9000|kaleng|5.4,13.4,5.4|#14161c|#f2c016|petir
kentang|Kriukku|Keripik Kentang BBQ|68 g|camilan|11500|plastik|15,21,5|#7b1a14|#ffc83a|keripik
singkong|Kriukku|Singkong Balado|100 g|camilan|9500|plastik|15,21,5|#d4491a|#ffe9a8|keripik
kacang|Kacang Eyang|Kacang Panggang|100 g|camilan|9000|plastik|13,18,4|#c98a1b|#5c2a0c|kacang
kelapa|Kelapaku|Biskuit Kelapa|300 g|camilan|10500|kotak|20,7,6|#f4e2b4|#8a1f1f|biskuit
wafer|Wafello|Wafer Cokelat|120 g|camilan|9000|kotak|17,6,5|#5a2b12|#ffd66b|biskuit
cokelat|Cokelora|Cokelat Batang|65 g|camilan|15500|kotak|15,7,1.6|#3c1a5e|#f0c869|biskuit
permen|Mintara|Permen Mint|120 g|camilan|7500|plastik|12,16,3|#0c8f7c|#eafff9|gelembung
tawar|Sari Pagi|Roti Tawar|370 g|roti|16500|plastik|12,13,24|#fdf3dc|#c4531c|roti
sobek|Sari Pagi|Roti Sobek Cokelat|216 g|roti|14000|plastik|17,8,14|#e9b56b|#7a2f10|roti
migoreng|Mi Juara|Mi Goreng|85 g|mi|3500|plastik|13,9.5,3.4|#f3c81e|#c51f1f|mi
misoto|Mi Juara|Mi Kuah Soto|75 g|mi|3300|plastik|13,9.5,3.4|#2f8f3e|#fff3b8|mi
micup|Mi Juara|Mi Cup Ayam Bawang|70 g|mi|6500|gelas|9.6,11,9.6|#f7f3e6|#d3261f|mi
beras5|Padi Mulia|Beras Pulen|5 kg|sembako|77500|karung|28,40,10|#f3f0df|#1d7a3a|padi
minyak1|Kelapa Mas|Minyak Goreng|1 L|sembako|20500|botol|8,25,8|#f0bb2d|#0f7a45|tetes
gula1|Manis Raja|Gula Pasir|1 kg|sembako|18500|plastik|12,17,7|#ffffff|#d2222d|kristal
terigu1|Tepung Kembar|Tepung Terigu|1 kg|sembako|13500|plastik|12,17,7|#e8f1fb|#22509b|padi
telur10|Telur Negeri|Telur Ayam|10 butir|sembako|29000|kotak|24,7,10|#e6d3b4|#7a4a1f|telur
kecap|Kecap Nusa|Kecap Manis|520 ml|sembako|23500|botol|7,24,7|#23100a|#e7b13a|kopi
sambal|Mak Ijah|Saus Sambal|335 ml|sembako|14500|botol|6,20,6|#c21c14|#ffe08a|cabai
garam|Laut Bening|Garam Beryodium|250 g|sembako|4500|plastik|9,13,4|#eef6fb|#0e6aa8|kristal
tehcelup|Teh Rimba|Teh Celup|25 kantong|sembako|9500|kotak|14,8,7|#8f1f1a|#ffd877|daun
kopibubuk|Arunika|Kopi Bubuk|165 g|sembako|16500|plastik|10,17,5|#4a2412|#f2c26a|kopi
sarden|Samudra|Sarden Saus Tomat|155 g|sembako|12500|kaleng|5.6,9,5.6|#c3261c|#ffe9b0|ikan
kental|Lembah Susu|Kental Manis|370 g|sembako|13500|kaleng|7.4,8.4,7.4|#f8fbff|#2a67b9|susu
sabun|Segarasa|Sabun Mandi|75 g|rumah|4500|kotak|9,6,3.4|#cdeccf|#1b8a4c|bunga
sampo|Rambut Indah|Sampo Lidah Buaya|170 ml|rumah|24500|botol|6.4,18,5|#1f9a63|#f3ffe9|bunga
pastagigi|Putihdent|Pasta Gigi|190 g|rumah|15500|kotak|20,5,4.2|#ffffff|#d11f2f|gigi
sikatgigi|Putihdent|Sikat Gigi|1 pcs|rumah|9500|kotak|5,21,2.4|#e5f4ff|#1468c0|gigi
deterjen|Bersihku|Deterjen Bubuk|770 g|rumah|21500|plastik|16,22,7|#1b4fb5|#ffde2e|gelembung
cucipiring|Kinclong|Sabun Cuci Piring|650 ml|rumah|14000|botol|7.5,21,6|#9fd43a|#0d6b34|jeruk
tisu|Lembuta|Tisu Wajah|250 lembar|rumah|15500|kotak|22,8,11|#f8d9e4|#c2457b|bunga
popok|Popok Bobo|Popok Bayi M|30 pcs|rumah|62000|plastik|26,32,13|#bfe6f7|#1b76bd|bunga
jamu|Jamu Waras|Jamu Masuk Angin|5 saset|sehat|18000|kotak|12,9,4|#f4d21f|#1c6b36|daun
vitamin|Vitasera|Vitamin C 500 mg|10 tablet|sehat|12500|kotak|9,12,3|#ff9a1c|#ffffff|jeruk
baterai|Volta|Baterai AA|2 pcs|rumah|13500|kotak|8,12,2|#15171c|#ff7a1a|petir
eskrim|Eskimola|Es Krim Cokelat|60 ml|camilan|8000|kotak|7,16,3.4|#7fcbe8|#4a1f12|es'''.split('\n')]
K=192; A=Image.new('RGB',(8*K,6*K)); F='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
if not os.path.exists(F):
    import glob; F=[f for f in glob.glob('/usr/share/fonts/**/*.ttf',recursive=True) if 'Bold' in f][0]
def fit(d,t,w,s):
    while s>8 and d.textlength(t,font=ImageFont.truetype(F,s))>w: s-=1
    return ImageFont.truetype(F,s)
def art(d,k,x,y,r,a,b):
    e=lambda cx,cy,rx,ry,c:d.ellipse([x+cx*r-rx*r,y+cy*r-ry*r,x+cx*r+rx*r,y+cy*r+ry*r],fill=c); P=lambda q,c:d.polygon([(x+u*r,y+v*r) for u,v in q],fill=c)
    if k=='tetes': P([(0,-1),(.62,.2),(-.62,.2)],'#3aa3e8'); e(0,.32,.62,.62,'#3aa3e8'); e(-.2,.35,.14,.24,'#dff3ff')
    elif k=='daun':
        for s in(-1,1): P([(0,.8),(s*.9,.1),(s*.95,-.6),(s*.3,-.3)],'#3f8f2f'); P([(0,.8),(s*.8,0),(s*.4,.1)],'#66b545')
        e(0,-.35,.3,.3,'#fffbe8'); e(0,-.35,.12,.12,'#f0c23a')
    elif k=='gelembung': [e(cx,cy,q,q,c) for cx,cy,q,c in((-.5,.3,.36,b),(.35,-.1,.5,b),(.0,.65,.22,b),(-.35,-.55,.2,b),(.35,-.1,.3,a))]
    elif k=='jeruk': e(0,0,.8,.8,'#f58a1c'); e(0,0,.66,.66,'#ffe0a0'); [P([(0,0),(.6*math.cos(t),.6*math.sin(t)),(.6*math.cos(t+.6),.6*math.sin(t+.6))],'#ff9d2e') for t in [i*math.pi/4 for i in range(8)]]
    elif k=='petir': P([(.2,-1),(-.6,.15),(-.05,.15),(-.25,1),(.6,-.2),(.08,-.2)],b)
    elif k=='kopi': [ (e(cx,cy,.42,.56,'#5a2b12'),e(cx,cy,.06,.5,'#2a1207')) for cx,cy in((-.45,.1),(.45,-.1),(0,.45))]
    elif k=='susu': P([(-.5,-.7),(.5,-.7),(.62,.8),(-.62,.8)],'#ffffff'); P([(-.56,-.1),(.56,-.1),(.62,.8),(-.62,.8)],'#fff7e6'); e(0,-.7,.5,.14,'#e8eef4'); e(.1,.25,.2,.2,b)
    elif k=='keripik': [e(cx,cy,.5,.36,c) for cx,cy,c in((-.4,.35,'#e9a92c'),(.4,.3,'#f2bb42'),(0,-.15,'#ffd05a'),(.1,.62,'#e39a20'))]
    elif k=='kacang': [ (e(cx-.18,cy,.3,.26,'#c98b45'),e(cx+.2,cy,.32,.28,'#d89a52')) for cx,cy in((-.35,.3),(.35,-.1),(.1,.65))]
    elif k=='biskuit': [ (d.rounded_rectangle([x+(cx-.5)*r,y+(cy-.32)*r,x+(cx+.5)*r,y+(cy+.32)*r],r*.12,fill='#c98a45'),[e(cx+u,cy+v,.05,.05,'#8a5320') for u in(-.25,0,.25) for v in(-.12,.12)]) for cx,cy in((-.35,.25),(.35,-.15))]
    elif k=='roti': d.rounded_rectangle([x-.8*r,y-.5*r,x+.8*r,y+.6*r],r*.3,fill='#b86a2a'); d.rounded_rectangle([x-.66*r,y-.36*r,x+.66*r,y+.5*r],r*.2,fill='#fbe3b0')
    elif k=='mi': e(0,.3,.9,.5,'#ffffff'); [d.arc([x+(-.6+i*.18)*r,y-.45*r,x+(0+i*.18)*r,y+.45*r],180,360,fill='#e8a92c',width=max(2,int(r*.09))) for i in range(5)]; e(.35,.05,.2,.16,'#d9442a'); e(-.3,.12,.22,.14,'#5aa23a')
    elif k=='padi': [ (d.line([(x+s*.15*r,y+.9*r),(x+s*.5*r,y-.6*r)],fill='#c79a2b',width=3),[e(s*(.2+.06*j),.5-.24*j,.1,.15,'#e6b93c') for j in range(6)]) for s in(-1,1)]
    elif k=='kristal': [P([(cx,cy-q),(cx+q,cy),(cx,cy+q),(cx-q,cy)],'#cfe3f2') for cx,cy,q in((-.4,.2,.34),(.35,.3,.4),(0,-.3,.36))]
    elif k=='telur': [e(cx,cy,.3,.4,'#c78f5c') for cx,cy in((-.55,.2),(0,.05),(.55,.2))]
    elif k=='cabai': [P([(-.1+s*.1,-.6),(.18+s*.1,-.6),(s*.55,.7)],'#ff4a2a') for s in(-1,0,1)]; [e(s*.1+.04,-.66,.14,.1,'#3f8f2f') for s in(-1,0,1)]
    elif k=='ikan': e(-.1,0,.7,.34,'#8fb3c4'); P([(.5,0),(1,-.4),(1,.4)],'#8fb3c4'); e(-.5,-.06,.06,.06,'#10202a')
    elif k=='bunga': [e(.42*math.cos(t),.42*math.sin(t),.32,.32,'#ffffff' if a!='#ffffff' else '#f3a9c6') for t in [i*math.pi*2/5 for i in range(5)]]; e(0,0,.22,.22,'#f3c33a')
    elif k=='gigi': d.rounded_rectangle([x-.55*r,y-.6*r,x+.55*r,y+.1*r],r*.3,fill='#ffffff',outline='#9ec4e8',width=2); P([(-.5,-.1),(-.05,-.1),(-.3,.7)],'#ffffff'); P([(.5,-.1),(.05,-.1),(.3,.7)],'#ffffff'); P([(.5,-.7),(.6,-.45),(.85,-.35),(.6,-.25),(.5,0),(.4,-.25),(.15,-.35),(.4,-.45)],'#ffe26a')
    elif k=='es': d.rounded_rectangle([x-.42*r,y-.9*r,x+.42*r,y+.5*r],r*.4,fill='#4a1f12'); d.rectangle([x-.1*r,y+.5*r,x+.1*r,y+1*r],fill='#e3c48f')
out=[]
for i,(id_,br,nm,isi,cat,hg,sh,dim,c1,c2,k) in enumerate(L):
    im=Image.new('RGB',(K,K),c1); d=ImageDraw.Draw(im); lum=lambda c:sum(int(c[j:j+2],16)*w for j,w in((1,.3),(3,.59),(5,.11))); c2=c2 if len(c2)>4 else '#ffffff'
    tx='#ffffff' if lum(c2)<140 else '#1d1d1d'
    d.polygon([(0,14),(K,4),(K,70),(0,80)],fill=c2); f=fit(d,br.upper(),K-22,40); d.text((K/2,42),br.upper(),font=f,fill=tx,anchor='mm')
    art(d,k,K/2,112,30,c1,c2); t2='#ffffff' if lum(c1)<140 else '#1d1d1d'
    f=fit(d,nm,K-20,20); d.text((K/2,156),nm,font=f,fill=t2,anchor='mm'); f=ImageFont.truetype(F,13); d.text((K-10,K-10),isi,font=f,fill=t2,anchor='rs')
    d.rectangle([0,K-14,13,K],fill=c1); A.paste(im,((i%8)*K,(i//8)*K)); out.append(dict(id=id_,merek=br,nama=nm,isi=isi,cat=cat,harga=int(hg),bentuk=sh,dim=[float(v) for v in dim.split(',')],warna=c1))
A.save(R+'/public/textures/produk.webp',quality=86); json.dump(out,open(R+'/src/data/produk.json','w'),ensure_ascii=False,indent=0); print(len(out),os.path.getsize(R+'/public/textures/produk.webp')//1024,'KB')
