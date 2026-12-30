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
# ---------- spatbor depan: dua bilah (belakang & depan) dengan takik di antaranya ----------
_F=[0,.16,.30,.35,.55,.74,.88,.96,1]; _G=[0,.01,.02,.09,.15,.26,.46,.76,1]
_S1=[(.500,.774,.560,.690,.078),(.560,.774,.610,.700,.082),(.620,.771,.665,.706,.085),(.680,.762,.720,.706,.086),(.735,.740,.768,.700,.086)]
_S2=[(.738,.738,.752,.683,.089),(.785,.709,.797,.662,.088),(.835,.671,.845,.642,.083),(.875,.633,.876,.626,.074),(.909,.592,.888,.608,.060)]
def _halus(S,n=3):
    o=[]
    for i in range(len(S)-1):
        a,b,c,d=S[max(i-1,0)],S[i],S[i+1],S[min(i+2,len(S)-1)]
        for k in range(n): t=k/n; o.append(tuple(.5*(2*q+(r-p)*t+(2*p-5*q+4*r-w)*t*t+(3*q-p-3*r+w)*t**3) for p,q,r,w in zip(a,b,c,d)))
    return o+[S[-1]]
_K=len(_F)-1; _A=[0]
for _i in range(_K): _A.append(_A[-1]+math.hypot((_F[_i+1]-_F[_i])*.085,(_G[_i+1]-_G[_i])*.06))
def _bilah(S,v0,v1):
    """baris-baris [(titik,(u,v))] dari sisi kanan (x-) ke kiri; tengah berpunggung timbul"""
    o=[]; H_=_halus(S)
    for i,(z,y,ze,ye,w) in enumerate(H_):
        v=v0+(v1-v0)*i/(len(H_)-1); r=[]
        for k in list(range(_K,0,-1))+list(range(_K+1)):
            s=-1 if len(r)<_K else 1; f,g=_F[k],_G[k]
            if i==len(H_)-1 and v1==1: g=f
            r.append(((s*w*f,y+(ye-y)*g,z+(ze-z)*g),(.5+s*.5*_A[k]/_A[-1],v)))
        o.append(r)
    return o
SPAT=[_bilah(_S1,0,.5),_bilah(_S2,.5,1)]
for _k in range(3,2*_K-2): SPAT[0][-1][_k]=SPAT[1][0][_k]   # bagian atas menyambung; takik hanya di sisi
def px(v): v=Vector(v)-C; d=v.dot(D); return (W/2+F*v.dot(R)/d,H/2-F*v.dot(U)/d)
def spat_uv(a,b):
    """titik foto -> (u,v) spatbor (separuh kanan sampai garis tengah); di luar permukaan: titik terdekat"""
    best=None
    for B in SPAT:
        for i in range(len(B)-1):
            for k in range(_K+2):
                q=[B[i][k],B[i][k+1],B[i+1][k+1],B[i+1][k]]
                for t in((0,1,2),(0,2,3)):
                    P_=[px(q[j][0]) for j in t]; UV=[q[j][1] for j in t]; d=(P_[1][0]-P_[0][0])*(P_[2][1]-P_[0][1])-(P_[2][0]-P_[0][0])*(P_[1][1]-P_[0][1])
                    if abs(d)<1e-6: continue
                    m=((a-P_[0][0])*(P_[2][1]-P_[0][1])-(P_[2][0]-P_[0][0])*(b-P_[0][1]))/d; n=((P_[1][0]-P_[0][0])*(b-P_[0][1])-(a-P_[0][0])*(P_[1][1]-P_[0][1]))/d; w=[1-m-n,m,n]; out=-min(0,*w)
                    if out>0: w=[max(0,x) for x in w]; s=sum(w); w=[x/s for x in w]
                    qx=sum(x*p[0] for x,p in zip(w,P_))-a; qy=sum(x*p[1] for x,p in zip(w,P_))-b; e=math.hypot(qx,qy)
                    if best is None or e<best[0]-1e-9: best=(e,sum(x*u[0] for x,u in zip(w,UV)),sum(x*u[1] for x,u in zip(w,UV)))
    return best[1],best[2]
__all__+=['SPAT','px','spat_uv']
