# Faz as imagens da abertura (a villa; as outras três propostas ficaram em propostas-hero/). python3 aberturas.py <pasta com os originais do Pexels>   (origens em img/aberturas/FONTES.md)
# Por abertura: N-foto (como acaba), N-antes (como começa), N-mapa (R: hora de acender, G: céu, B: água), -tel (telemóvel), N-ficha (ficha do CRM)
import sys,os,numpy as np
from PIL import Image,ImageDraw,ImageFilter
O=sys.argv[1]; D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../img/aberturas/'); W,H=3000,2000
abre=lambda n:np.asarray(Image.open(f'{O}/{n}.jpg').convert('RGB').resize((W,H),Image.LANCZOS)).astype(np.float32)/255
lum=lambda a:a@np.array([.3,.59,.11],np.float32)
def st(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def desf(m,r,T=None): # desfoque
    i=Image.fromarray((np.clip(m,0,1)*255).astype('uint8')); return np.asarray(i.filter(ImageFilter.GaussianBlur(r))).astype(np.float32)/255
def pol(*ps,r=0,v=None): # polígonos em % da foto
    i=Image.new('L',(W,H)); d=ImageDraw.Draw(i)
    for k,p in enumerate(ps): d.polygon([(x*W/100,y*H/100) for x,y in p],fill=255 if v is None else int(v[k]*255))
    m=np.asarray(i).astype(np.float32)/255; return desf(m,r) if r else m
ret=lambda a,b,c,d:[(a,b),(c,b),(c,d),(a,d)]
sat=lambda a,s:lum(a)[...,None]*(1-s)+a*s
e=lambda m:m[...,None]
def guarda(n,foto,antes,mapa,ficha=True):
    I=lambda a:Image.fromarray((np.clip(a,0,1)*255+.5).astype('uint8'))
    f,a,m=I(foto),I(antes),I(np.stack(mapa,-1))
    f.save(D+f'{n}-foto.webp',quality=85,method=6); f.resize((1800,1200),Image.LANCZOS).save(D+f'{n}-foto-tel.webp',quality=86,method=6)
    a.resize((2400,1600),Image.LANCZOS).save(D+f'{n}-antes.webp',quality=78,method=6)
    m.resize((900,600),Image.BICUBIC).save(D+f'{n}-mapa.webp',lossless=True,method=6)
    if ficha: f.resize((1020,680),Image.LANCZOS).save(D+f'{n}-ficha.webp',quality=80,method=6)
Y,X=np.mgrid[0:H,0:W].astype(np.float32); X=X/W*100; Y=Y/H*100

# 2. Villa ao pôr do sol: da hora azul à luz do sol, que entra pelo horizonte
c=abre('31817157'); c=np.clip(sat(c,.9),0,1)**1.08
y=lum(c); frio=np.stack([y*.34+.012,y*.45+.02,y*.66+.045],-1)*.8+c*.1
h=np.clip(np.hypot(X-4,(Y-42)*.8)/100*.72,0,.66); lamp=st(.18,.4,c[...,0]-c[...,2])*(X>34); h=desf(h*(1-lamp)+.68*lamp,8)
ceu=pol([(0,0),(100,0),(90,0),(68.5,14.5),(61.5,3),(44.5,21.5),(41,20),(33,30.5),(33,38),(18,49),(11,51),(0,54)]); agua=pol([(17.5,59),(30,58),(44,64),(60,71.5),(37,83),(11,100),(14,80),(21,74),(20,60)])*(1-pol([(29.5,73),(36,71),(40,68.5),(48,68),(54,71),(54,74.5),(45.5,80),(44,84.5),(36,87.5),(34,86),(30,77.5)]))
# as nuvens e a água só mexem longe da casa, das espreguiçadeiras e das bordas: sem isto, o telhado ganha um rasto e as pernas das cadeiras entortam
def recua(m,r,b): i=Image.fromarray((m*255).astype('uint8')).resize((900,600)).filter(ImageFilter.MinFilter(2*r+1)).filter(ImageFilter.GaussianBlur(b)); return np.asarray(i.resize((W,H),Image.BICUBIC)).astype(np.float32)/255
ceu=recua(ceu,20,6); agua=recua(agua,7,4)*.35
guarda(2,c,frio,[h,ceu,agua])

