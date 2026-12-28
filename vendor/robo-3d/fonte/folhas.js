// QUADROS PRONTOS para a partida e os menus: o 3D roda uma vez (visual novo), vira imagem e o WebGL é solto.
import {robo,Estudio,PADRAO_ROBO} from './modelo.js';
// Vista de lado, sentado na escotilha, no MESMO sistema de px do desenho 'l' de src/engine/robo.js:
// quadro de 1050x760 com o robô deslocado 300 px; centro da cabeça em (602, 397); 140 px por unidade do modelo.
// f.quadro(olhar, olhos) -> [x, y, l, a] na folha. olhar 0 = para a frente do tanque ... 5 = para quem joga. olhos: 'aberto', 'fechado', 'feliz'.
export function folhaTanque(visual,escala=.5){const L=1050*escala,A=760*escala,N=6,OL=['aberto','fechado','feliz'],E=new Estudio(L*2,A*2,{traco:3.4}),b=robo({...PADRAO_ROBO,...visual}),c=document.createElement('canvas');c.width=L*N;c.height=A*3;const g=c.getContext('2d');g.imageSmoothingQuality='high';
 for(const q of b.br){q.o.rotation.set(-.95,0,q.s*.05);q.c.rotation.set(-.55,0,0);q.m.rotation.set(.3,0,0)}for(const q of b.pn)q.o.visible=false;b.g.rotation.y=Math.PI/2-.1;b.anda(.4);
 const alt=760/140,T10=Math.tan(10*Math.PI/180),cy=4.58-(380-397)/140*-1,cx=(525-602)/140;const d=alt/(2*T10);E.c.position.set(cx,cy,d);E.c.lookAt(cx,cy,0);
 OL.forEach((o,j)=>{b.olhos({pisca:o==='fechado'?1:0,...(o==='feliz'&&!['coracao','estrela'].includes(b.L.olho)?{forma:'felizes'}:{})});for(let i=0;i<N;i++){const k=i/(N-1);b.cab.rotation.set(-.02,-1.18*k,.07*k);g.drawImage(E.foto(b.g),i*L,j*A,L,A)}});
 E.r.dispose();E.r.forceContextLoss();return{canvas:c,larg:L,alt:A,escala,olhares:N,olhos:OL,quadro:(i,o)=>[i*L,OL.indexOf(o)*A,L,A]}}
// Uma foto só (menus, história, retrato). giro em radianos; 0 = de frente.
export function retrato(visual,{larg=420,alt=700,giro=0,y=3.3,altura=7.4,forma}={}){const E=new Estudio(larg*2,alt*2,{traco:4}),b=robo({...PADRAO_ROBO,...visual});b.anda(.4);b.g.rotation.y=giro;if(forma)b.olhos({forma});const d=altura/(2*Math.tan(10*Math.PI/180));E.c.position.set(0,y+.05*d,d);E.c.lookAt(0,y,0);const c=document.createElement('canvas');c.width=larg;c.height=alt;const g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(E.foto(b.g),0,0,larg,alt);E.r.dispose();E.r.forceContextLoss();return c}
