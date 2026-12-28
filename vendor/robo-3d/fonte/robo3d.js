// Robô 3D do mapa de fases: gera UMA folha de quadros em canvas 2D e solta o WebGL.
// Uso: const { gerarFolha } = await import('.../robo-3d.min.js'); const f = gerarFolha(visual);
// visual = { cor:'#ece4d0', detalhe:'#7f7a6e', luz:'#5cf0ff', olho:0..4, cabeca:'antena|bone|capacete|moicano|coroa', costas:'nada|cachecol|capa|jato' }
// f = { canvas, larg, alt, direcoes:16, passos:8, peX, peY }  coluna = passo (0..7; 8 = parado), linha = direção.
// direção d: rumo no chão = d*22,5 graus, sentido anti-horário visto de cima; 0 = direita, 4 = para o fundo, 12 = para quem joga.
import {boneco,Palco} from './modelo.js';
export function gerarFolha(v){const L={cor:v.cor,det:v.detalhe||'#7f7a6e',olho:v.luz,forma:[0,1,2,1,1][v.olho|0],chapeu:{antena:0,bone:1,capacete:2,coroa:3,moicano:4}[v.cabeca]||0,extra:{nada:0,cachecol:1,jato:2,capa:3}[v.costas]||0};
 const W=112,H=140,D=16,N=8,P=new Palco(W*2,H*2,96),b=boneco(L),c=document.createElement('canvas');c.width=W*(N+1);c.height=H*D;const g=c.getContext('2d');g.imageSmoothingQuality='high';b.position.y=-1.02;
 for(let d=0;d<D;d++)for(let p=0;p<=N;p++){const a=p<N?p/N*Math.PI*2:0,m=p<N?1:0,w=Math.sin(a);b.rotation.y=d/D*Math.PI*2;b.pernas[0].rotation.z=w*.75*m;b.pernas[1].rotation.z=-w*.75*m;b.bracos[0].rotation.z=-w*.8*m;b.bracos[1].rotation.z=w*.8*m;b.corpo.position.y=Math.abs(Math.cos(a))*.07*m;b.corpo.rotation.z=-.1*m;g.drawImage(P.foto(b),p*W,d*H,W,H)}
 P.r.dispose();P.r.forceContextLoss();return{canvas:c,larg:W,alt:H,direcoes:D,passos:N,peX:W/2,peY:H/2+1.02*Math.cos(32*Math.PI/180)*48}}
