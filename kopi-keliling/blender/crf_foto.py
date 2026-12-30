"""Kamera hasil pencocokan foto motor. bp(px,py,x): titik foto -> (z,y) pada bidang x=-|x| (sisi kanan motor)."""
import json, os, math
import bpy; from mathutils import Vector
__all__=["bp","tr","NOMOR_PANEL","NOMOR","SAYAP","RANGKA","EKOR","SPATBOR","XN","XS","XR","XE","WB","RR","RF","P","C","D","R","U","F"]
P=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'crf_kamera.json'))); W,H=1536,1024
C=Vector(P[:3]); D=(Vector(P[3:6])-C).normalized(); _r=D.cross(Vector((0,1,0))).normalized(); _u=_r.cross(D); _c,_s=math.cos(P[7]),math.sin(P[7]); R=_r*_c+_u*_s; U=_u*_c-_r*_s; F=P[6]
WB,RR,RF=P[8],P[11],P[12]
def bp(px,py,x):
    v=D+R*((px-W/2)/F)+U*((H/2-py)/F); t=(-abs(x)-C.x)/v.x; q=C+v*t; return (q.z,q.y)
def tr(pts,x): return [bp(a,b,x) for a,b in pts]
# ---- garis panel (piksel foto) ----
NOMOR_PANEL=[(335,222),(345,219),(400,250),(490,320),(512,400),(527,462),(518,470),(470,462),(410,420),(352,350),(330,280),(326,245)]
NOMOR=[(350,262),(373,263),(461,341),(470,410),(416,401),(357,346)]
SAYAP=[(700,255),(745,215),(780,187),(815,175),(803,192),(829,256),(876,297),(845,340),(800,400),(775,450),(744,482),(741,430),(740,340),(755,310),(797,280),(750,253),(700,262),(655,285)]
RANGKA=[(395,192),(440,252),(520,312),(555,324),(600,317),(650,292),(700,257),(745,218),(790,205),(800,282),(750,263),(690,300),(655,345),(610,365),(555,430),(530,436),(515,380),(470,310),(420,245)]
EKOR=[(289,157),(300,150),(312,149),(420,180),(395,190),(402,215),(425,245),(315,190),(300,170)]
SPATBOR=[(960,290),(975,285),(1080,300),(1160,360),(1220,430),(1234,465),(1205,480),(1155,462),(1100,415),(1010,360),(957,357)]
XN,XS,XR,XE=.15,.17,.12,.07
