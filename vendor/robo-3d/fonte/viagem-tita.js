// TITÃ NA VIAGEM PELO MAPA: folha de passos feita do modelo 3D, com as peças compradas, só nas direções que a estrada usa.
// Cada quadro é recortado rente: quadros[direção][fase] = [x, y, largura, altura, ox, oy]; (ox, oy) = canto do recorte a partir do ponto do chão. A última fase é parado.
import {T} from './modelo.js';
import {tita} from './tita.js';
const PI=Math.PI,L=232,A=216,CH=184;
export async function folhaViagemTita(E,{v={},niveis={},direcoes=[...Array(24).keys()],de=24,fases=16,ppu=27},folga=async()=>{},lona=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c}){
 const t=tita(v,{arma:0,lanca:0,blindagem:0,motor:0,...niveis}),SS=2.4,W=Math.round(L*SS),H=Math.round(A*SS),p=30*PI/180,s=ppu/27,cam=new T.OrthographicCamera(-L/54,L/54,A/54,-A/54,.1,60),c0=E.c,l=Math.round(L*s),a=Math.round(A*s);
 // o ponto do chão (0,0,0) cai em (L/2, CH) no quadro
 const y0=(CH-A/2)/27/Math.cos(p);cam.position.set(0,y0+Math.sin(p)*20,Math.cos(p)*20);cam.lookAt(0,y0,0);E.c=cam;
 E.r.setSize(W,H,false);for(const q of[E.A,E.B,E.N])q.setSize(W,H);E.m.uniforms.p.value.set(1/W,1/H);E.m.uniforms.g.value=2.9;
 const u=lona(l,a),ug=u.getContext('2d',{willReadFrequently:true}),larg=Math.min(2040,Math.ceil(Math.sqrt(direcoes.length*(fases+1)*l*a*.5)/8)*8+l),partes=[];ug.imageSmoothingQuality='high';
 let cv,g,x=1,y=1,h=0;const quadros={},FA=Math.max(a+2,1020),abre=()=>{cv=lona(larg,FA);g=cv.getContext('2d');partes.push(cv);x=1;y=1;h=0};abre();const pos=[];
 for(const d of direcoes){quadros[d]=[];for(let f=0;f<=fases;f++){const k=f===fases?0:1;t.anda(k?f/fases:0,k);
   // canhões nos braços: antebraço na horizontal, com um balanço pequeno
   for(const b of t.br){const w=k?Math.cos(f/fases*PI*2+(b.s<0?PI:0)):0;b.o.rotation.set(-.1-w*.13,0,b.s*.12);b.c.rotation.set(-1.25+w*.05,0,-b.s*.06)}
   t.vivo(f*.3);t.g.rotation.y=d/de*PI*2+PI/2;ug.clearRect(0,0,l,a);ug.drawImage(E.foto(t.g),0,0,l,a);
   const D=ug.getImageData(0,0,l,a).data;let x0=l,x1=0,yy=a,y1=0;for(let j=0;j<a;j++)for(let i=0;i<l;i++)if(D[(j*l+i)*4+3]>8){if(i<x0)x0=i;if(i>x1)x1=i;if(j<yy)yy=j;if(j>y1)y1=j}
   const w=x1-x0+1,q=y1-yy+1;if(x+w+1>larg){x=1;y+=h+2;h=0}if(y+q+1>FA)abre();g.drawImage(u,x0,yy,w,q,x,y,w,q);pos.push([partes.length-1,quadros[d].length,d,y+q+1]);quadros[d].push([x,y,w,q,+(x0-L/2*s).toFixed(2),+(yy-CH*s).toFixed(2)]);x+=w+2;h=Math.max(h,q)}await folga()}
 E.c=c0;const alt=partes.map((_,i)=>Math.max(...pos.filter(q=>q[0]===i).map(q=>q[3]))),so=lona(larg,alt.reduce((m,n)=>m+n,0)),sg=so.getContext('2d');let o=0;partes.forEach((q,i)=>{sg.drawImage(q,0,o);for(const r of pos)if(r[0]===i)quadros[r[2]][r[1]][1]+=o;o+=alt[i];q.width=q.height=0});
 return{canvas:so,ficha:{largura:so.width,altura:so.height,direcoes:de,passos:fases,porUnidade:ppu,porVolta:2*t.PASSO/.6,quadros}}}
