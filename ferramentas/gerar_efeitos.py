"""Gera as figuras de explosão, fogo, fumaça, poeira e clarão do Steel Fauna.
Tudo é desenhado por conta (numpy + opencv): nenhuma imagem de fora.
Uso: python gerar_efeitos.py [pasta de saída]
Saída: efeitos-explosao.png (2 linhas = variações, 10 colunas = quadros, 256 px cada)
       efeitos-gomos.png    (linhas: fogo, fumaça escura, fumaça clara; 4 colunas, 128 px cada)
       efeitos-clarao.png   (2 clarões em estrela, 256 px cada; o centro da figura é o centro do quadro)"""
import sys,os
import numpy as np,cv2
S=2
def ruido(n,esc,seed,oct=4):
    r=np.random.RandomState(seed);o=np.zeros((n,n),np.float32);a=1;t=0
    for k in range(oct):
        m=max(2,int(esc*2**k));g=r.rand(m+3,m+3).astype(np.float32)
        o+=a*cv2.resize(g,(n,n),interpolation=cv2.INTER_CUBIC);t+=a;a*=.5
    return o/t
def hexc(h):return np.array([int(h[i:i+2],16) for i in(1,3,5)],np.float32)
def rampa(v,pts,mac=.045):
    # pts: [(limiar,cor)] com transição curta: bandas de pintura
    o=np.zeros(v.shape+(3,),np.float32);o[:]=hexc(pts[0][1])
    for lim,cor in pts[1:]:
        w=np.clip((v-lim)/mac+.5,0,1)[...,None];o=o*(1-w)+hexc(cor)*w
    return o
def figura(lobos,N,seed,temp,fogo,cinza,contorno,linha=5.0,ond=None):
    """lobos: x,y,r em fração do quadro. temp 0..1 = quanto é fogo."""
    n=N*S;Y,X=np.mgrid[0:n,0:n].astype(np.float32)
    d1=ruido(n,7,seed)-.5;d2=ruido(n,7,seed+1)-.5;f=ruido(n,14,seed+2,3)-.5
    ond=(.022+.05*min(1,max(0,temp))) if ond is None else ond;X2=X+d1*n*ond;Y2=Y+d2*n*ond
    Z=np.full((n,n),-1.,np.float32);ID=np.full((n,n),-1,np.int32);NX=np.zeros((n,n),np.float32);NY=NX.copy();NZ=NX.copy();RR=NX.copy()
    for i,(x,y,r,z) in enumerate(lobos):
        dx=(X2-x*n)/(r*n);dy=(Y2-y*n)/(r*n);q=1-dx*dx-dy*dy;h=np.where(q>0,np.sqrt(np.maximum(q,0))*r+z,-1)
        m=h>Z;Z[m]=h[m];ID[m]=i;NX[m]=dx[m];NY[m]=dy[m];NZ[m]=np.sqrt(np.maximum(q,0))[m]
    dentro=(ID>=0).astype(np.uint8)
    luz=np.clip(-.45*NX-.72*NY+.42*NZ,-1,1)*.5+.5+f*.09
    # altura no conjunto: centro mais quente
    dist=cv2.distanceTransform(dentro,cv2.DIST_L2,5)/(n*.5)
    cen=np.clip(dist*2.1,0,1)
    corC=rampa(luz,cinza,.13)
    calor=np.clip(cen*.95+NZ*.30-.22+f*.30+(temp-.5)*1.25,0,1)
    corF=rampa(calor,fogo)
    k=np.clip((calor-(1-temp)*.62)/.10,0,1)*(temp>0.02)
    cor=corC*(1-k[...,None])+corF*k[...,None]
    # vincos entre gomos
    ed=np.zeros((n,n),np.uint8)
    for ax in(0,1):
        q=np.roll(ID,1,ax)!=ID;ed|=q.astype(np.uint8)
    zd=cv2.GaussianBlur(Z,(0,0),2.5)-Z
    v=cv2.GaussianBlur(cv2.dilate(ed*(dist>.012).astype(np.uint8),np.ones((3,3),np.uint8)).astype(np.float32),(0,0),1.4)*np.clip(.75-luz,0,1)*1.6
    v=np.clip(v,0,.55)*(1-k*.55);cor=cor*(1-v[...,None])+hexc(contorno)*v[...,None]
    # contorno de fora
    al=cv2.GaussianBlur(dentro.astype(np.float32),(0,0),1.3)
    e=cv2.distanceTransform(1-dentro,cv2.DIST_L2,5);L=linha*S/2*(N/256)*1.6
    fora=np.clip(L-e+.5,0,1);A=np.maximum(fora,al)
    bor=np.clip(1-(dist*n*.5)/(L*.55),0,1)*.75
    cor=cor*(1-bor[...,None])+hexc(contorno)*bor[...,None]
    cor=np.where((dentro>0)[...,None],cor,hexc(contorno))
    P=np.dstack([cor*A[...,None],A*255]);P=cv2.resize(P,(N,N),interpolation=cv2.INTER_AREA)
    a=P[...,3:]/255;c=np.where(a>0,P[...,:3]/np.maximum(a,1e-4),0);return np.dstack([c,P[...,3:]]).clip(0,255).astype(np.uint8)
FOGO=[(0,'#8e2a1c'),(.20,'#d8432a'),(.40,'#f37a2b'),(.60,'#ffb02e'),(.78,'#ffdf5c'),(.92,'#fff6cf')]
CINZA=[(0,'#4a4341'),(.32,'#5f5754'),(.50,'#7a716c'),(.67,'#989089'),(.84,'#bab2aa')]
CLARA=[(0,'#77706a'),(.30,'#938b84'),(.50,'#b0a8a0'),(.68,'#cbc4bc'),(.86,'#e6e1da')]
ESC='#2b1a16';ESF='#3a302d'
def nuvem(r,n,raio,rmin,rmax,ach=.9):
    # gomos espalhados sem padrão: grandes no miolo, menores na borda, sem dois centros colados
    L=[];t=0
    while len(L)<n and t<4000:
        t+=1;a=r.rand()*2*np.pi;d=np.sqrt(r.rand());x=np.cos(a)*d;y=np.sin(a)*d
        rr=(rmax-(rmax-rmin)*d**1.3)*r.uniform(.78,1.2)
        if all(np.hypot((x-l[0]),(y-l[1]))*raio>.62*max(rr,l[2]) for l in L):L.append((x,y,rr,d,r.rand(),r.uniform(-.045,.035)*(1.2-d)+.03*(y<0)))
    return L
def explosao(seed,N=256,Q=10):
    r=np.random.RandomState(seed);G=nuvem(r,21,.25,.062,.125);out=[]
    for q in range(Q):
        t=q/(Q-1);ab=1-(1-t)**3.2;fim=max(0,(t-.5)/.5);L=[]
        esp=.055+.275*ab
        for x,y,rr,d,s,z in G:
            rq=rr*(.72+.60*ab)*(1+.18*max(0,t-.4))*(1-(.18+.80*s)*fim**1.6)
            if rq>.018:L.append((.5+x*esp*(1+.10*t*d),.54+y*esp*.86-(.05+.09*s)*t,rq,z))
        temp=[1.15,1.05,.92,.78,.62,.44,.24,.10,.0,0][q]
        fr=figura(L,N,seed*31,temp,FOGO,CINZA,ESC if temp>.3 else ESF,4.6 if temp>.3 else 3.2)
        fr[...,3]=(fr[...,3]*[1,1,1,1,1,1,.96,.84,.60,.30][q]).astype(np.uint8);out.append(fr)
    return out
def gomo(seed,N=128,temp=0,pal=CINZA,g=9):
    r=np.random.RandomState(seed);L=[(.5+x*.21,.51+y*.18,rr,z) for x,y,rr,d,s,z in nuvem(r,g,.2,.10,.175)]
    return figura(L,N,seed*17,temp,FOGO,pal,ESC if temp>.3 else (ESF if pal is CINZA else '#6b625b'),4.2 if temp>.3 else 2.6)
def clarao(seed,N=256,p=11):
    n=N*S;Y,X=np.mgrid[0:n,0:n].astype(np.float32);r=np.random.RandomState(seed);a=np.arctan2(Y-n/2,X-n/2);d=np.hypot(X-n/2,Y-n/2)/(n/2)
    b=(np.arange(p)+r.uniform(-.25,.25,p))*2*np.pi/p;l=r.uniform(.62,.95,p);R=np.full((n,n),.30,np.float32)
    for i in range(p):
        da=np.abs((a-b[i]+np.pi)%(2*np.pi)-np.pi);R=np.maximum(R,l[i]*np.clip(1-da/.30,0,1)**1.25+.0)
    m=lambda k:np.clip((R*k-d)*n/3,0,1)
    o=np.zeros((n,n,4),np.float32)
    for k,cor in((1,'#f37a2b'),(.84,'#ffc93c'),(.62,'#fff0a0'),(.42,'#fffdf0')):
        w=m(k)[...,None];o=o*(1-w)+np.r_[hexc(cor),255].astype(np.float32)*w
    P=cv2.resize(np.dstack([o[...,:3]*(o[...,3:]/255),o[...,3]]),(N,N),interpolation=cv2.INTER_AREA);aa=P[...,3:]/255
    return np.dstack([np.where(aa>0,P[...,:3]/np.maximum(aa,1e-4),0),P[...,3:]]).clip(0,255).astype(np.uint8)
def folha(linhas):return np.vstack([np.hstack(l) for l in linhas])
if __name__=='__main__':
    p=sys.argv[1] if len(sys.argv)>1 else '.'
    grava=lambda n,a:cv2.imwrite(os.path.join(p,n),cv2.cvtColor(a,cv2.COLOR_RGBA2BGRA))
    grava('efeitos-explosao.png',folha([explosao(3),explosao(8)]))
    grava('efeitos-gomos.png',folha([[gomo(20+i,temp=.95) for i in range(4)],[gomo(40+i) for i in range(4)],[gomo(40+i,pal=CLARA) for i in range(4)]]))
    grava('efeitos-clarao.png',folha([[clarao(1),clarao(5)]]))
