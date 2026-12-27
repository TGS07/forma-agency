# Imagens da villa para "Do desenho à casa" e "Boa noite". python3 villa.py <pasta com os originais do Pexels>   (origem em img/aberturas/FONTES.md)
# villa: a fotografia · villa-linhas: o desenho a traço · villa-noite: tudo apagado · villa-acesa: a mesma noite com as divisões acesas
import sys,os,numpy as np
from PIL import Image,ImageDraw,ImageFilter
D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../pagina-inicial/img/'); G='grande' in sys.argv; W,H=(3000,2000) if G else (2000,1333) # python3 villa.py <pasta> grande: as versões -g, para ecrãs grandes
c=np.asarray(Image.open(sys.argv[1]+'/31817157.jpg').convert('RGB').resize((W,H),Image.LANCZOS)).astype(np.float32)/255
lum=lambda a:a@np.array([.3,.59,.11],np.float32)
sat=lambda a,s:lum(a)[...,None]*(1-s)+a*s
e=lambda m:m[...,None]
def st(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def desf(m,r): return np.asarray(Image.fromarray((np.clip(m,0,1)*255).astype('uint8')).filter(ImageFilter.GaussianBlur(r*W/2000))).astype(np.float32)/255
def pol(*ps,r=0):
    i=Image.new('L',(W,H)); d=ImageDraw.Draw(i)
    for p in ps: d.polygon([(x*W/100,y*H/100) for x,y in p],fill=255)
    m=np.asarray(i).astype(np.float32)/255; return desf(m,r) if r else m
def guarda(n,a,q): Image.fromarray((np.clip(a,0,1)*255+.5).astype('uint8')).save(D+n+('-g' if G else '')+'.webp',quality=q,method=6)
c=np.clip(sat(c,.9),0,1)**1.08; guarda('villa',c,78)

if not G:
    # desenho: contornos longos e direitos em 36 direções; as folhas, as pedras e o chão anulam-se
    y=np.log(lum(c)+.06); F=np.fft.rfft2(y); fy=np.fft.fftfreq(H)[:,None]; fx=np.fft.rfftfreq(W)[None]
    def filtro(comp,larg):
        R=np.zeros((H,W),np.float32); T=np.zeros((H,W),np.float32)
        for k in range(36):
            t=np.pi*k/36; u=fx*np.cos(t)+fy*np.sin(t); v=-fx*np.sin(t)+fy*np.cos(t)
            r=np.abs(np.fft.irfft2(F*np.exp(-2*(np.pi*comp*u)**2-2*(np.pi*larg*v)**2)*2j*np.pi*v,s=(H,W))).astype(np.float32); m=r>R; R[m]=r[m]; T[m]=t
        Y,X=np.mgrid[0:H,0:W]; nx,ny=-np.sin(T),np.cos(T); am=lambda d:R[np.clip((Y+ny*d).round().astype(int),0,H-1),np.clip((X+nx*d).round().astype(int),0,W-1)]
        return R*((R>=am(1))&(R>=am(-1))&(R>=am(2))&(R>=am(-2)))
    z=pol([(30,40),(41,19),(62,1),(70,10),(89,-1),(101,-1),(101,75),(92,70),(63,66),(48,59),(30,58)],r=8); agua=pol([(-1,78),(11,58),(30,55),(62,71),(9,101),(-1,101)],r=8)
    L=filtro(13,1.2); L[:6]=0; L[-6:]=0; L[:,:6]=0; L[:,-6:]=0
    s=st(.018,.06,L)*z+st(.045,.10,L)*np.clip(agua-z,0,1)+st(.10,.17,L)*np.clip(1-z-agua,0,1)*.7
    calma=pol([(-1,52),(35,38),(35,60),(16,61),(16,51.5),(-1,76)],[(30,38),(34.6,38),(34.6,60),(30,60)],[(79,47),(90.6,46),(90.6,69),(79,69)],[(72,53),(83,53),(85,64),(71,64)],[(93.5,26),(101,20),(101,74),(94.5,70)],[(37.2,50),(39.8,50),(39.8,57),(37.2,57)],[(12,80),(34,76),(36,86),(11,99)],r=10)
    s=s*(1-.72*calma); a=np.clip(desf(s,1.05)*2.1,0,1); a=np.clip(a+desf(a,5)*.12,0,1)
    Image.fromarray((np.dstack([np.full((H,W),255.),np.full((H,W),250.),np.full((H,W),242.),a*255])).astype('uint8'),'RGBA').save(D+'villa-linhas.webp',quality=60,alpha_quality=80,method=6)

# noite
y=lum(c); noite=np.stack([y*.17+.010,y*.225+.017,y*.35+.036],-1)*.9+c*.035
D1=[[(36.2,38),(39.8,37),(39.8,58.6),(36.2,58.6)],[(44.3,36),(49,33.5),(49,58.4),(44.3,57.6)],[(50.9,31),(63,22.6),(63,38.4),(50.9,41)],[(51,48.9),(63.5,47.8),(63.5,64.2),(51,61)],[(71.2,24.8),(88.2,16.6),(88.2,37.3),(71.2,40.6)],[(69.8,43.8),(74.5,45.5),(90.8,41),(90.8,74),(69.8,74)]]
Y=np.mgrid[0:H,0:W][0]/H*100; q=np.maximum(pol(*D1[:5],r=1.2),pol(D1[5],r=3)*st(73,54,Y)); # no terraço a luz morre no chão
quente=np.array([1.12,.86,.54])
dentro=np.clip((sat(c,.8)*1.02+.05)*quente,0,1)
halo=desf(pol(*D1),22)*.5+desf(pol(*D1),70)*.6
acesa=noite+e(halo*(1-q))*c*quente*.42; acesa=acesa*(1-e(q))+dentro*e(q)
guarda('villa-noite',noite,76); guarda('villa-acesa',acesa,76)
