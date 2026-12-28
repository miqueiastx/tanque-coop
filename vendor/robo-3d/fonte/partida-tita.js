// TITÃ NA PARTIDA: o modelo 3D vira peças soltas (mesmo formato de data/veiculos/pecas-pintadas.js), só com as peças do nível comprado.
import {T,elip} from './modelo.js';
import {tita} from './tita.js';
const PI=Math.PI;
export const GIRO=1.02;           // de lado, virado um pouco para quem joga (1.57 = de lado puro)
export const ESCALA=.68;          // metros do desenho por unidade do 3D
const PE_Y=-2.021;                // altura da sola no desenho
// v = visual do robô; niveis = {blindagem, arma, motor, lanca}; ppm = pixels por metro do desenho; quadros = [[olhar 0..5, olhos]]
export async function pecasTita(E,{v={},niveis={},ppm=90,quadros=[[0,'aberto']],olhares=6},folga=async()=>{},lona=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c}){
 const t=tita(v,{arma:0,lanca:0,blindagem:0,motor:0,...niveis}),g=t.g,U=ESCALA*ppm,cam=new T.OrthographicCamera(-1,1,1,-1,.1,80),c0=E.c;E.c=cam;
 for(const q of t.pn){q.o.rotation.set(0,0,0);q.j.rotation.set(0,0,0);q.p.rotation.set(0,0,0);q.o.position.y=2.75}for(const q of t.br){q.o.rotation.set(0,0,0);q.c.rotation.set(-PI/2,0,0)}
 t.bac.position.y=2.72;t.g.children[0].position.set(0,3.05,0);t.g.children[0].rotation.set(0,0,0);t.cb.rotation.set(0,0,0);t.la.rotation.x=0;t.vivo(0);g.rotation.y=GIRO;g.position.set(0,0,0);g.updateMatrixWorld(true);
 const malhas=[];g.traverse(m=>m.isMesh&&malhas.push(m));
 const vis=m=>{for(let o=m;o;o=o.parent)if(!o.visible)return false;return true},vivas=malhas.filter(vis);
 const dentro=(...L)=>{const s=new Set();for(const o of L)o.traverse(m=>m.isMesh&&s.add(m));return s},menos=(a,...L)=>{const s=new Set(a);for(const b of L)for(const m of b)s.delete(m);return s};
 const P3=(o,x=0,y=0,z=0)=>o.localToWorld(new T.Vector3(x,y,z)),px=p=>[p.x*U,-p.y*U],met=p=>[+(p.x*ESCALA).toFixed(4),+(p.y*ESCALA+PE_Y).toFixed(4)];
 const F=t.br.find(b=>b.s<0),R=t.br.find(b=>b.s>0),pF=t.pn.find(b=>b.s<0),pT=t.pn.find(b=>b.s>0),piloto=dentro(t.pil.g),torre=dentro(t.cb,t.la),tronco=menos(dentro(t.t),torre,piloto,dentro(F.o),dentro(R.o));
 const abas=dentro(t.bac),saia=new Set(),bacia=new Set();for(const m of abas)(m.parent!==t.bac&&m.position.x<-.3?saia:bacia).add(m);
 const L=[];const add=(nome,conj,pivo,o={})=>vivas.some(m=>conj.has(m))&&L.push({nome,conj,pivo:px(pivo),...o});
 const pes=[[pF,0],[pT,1]];for(const[q,n]of pes){add('pe'+n,dentro(q.p),P3(q.p));add('canela'+n,menos(dentro(q.j),dentro(q.p)),P3(q.j));add('coxa'+n,menos(dentro(q.o),dentro(q.j)),P3(q.o))}
 for(const[q,n]of[[F,0],[R,1]]){add('antebraco'+n,dentro(q.c),P3(q.c,q.s*.04));add('braco'+n,menos(dentro(q.o),dentro(q.c),dentro(q.omb)),P3(q.o));add('ombreira'+n,dentro(q.omb),P3(q.o))}
 const c3=new T.Vector3(0,(0-PE_Y)/ESCALA,0);   // centro do casco
 add('quadril',bacia,c3);if(saia.size)add('saia',saia,P3(t.bac,-.62));add('cabeca',dentro(t.cb),P3(t.cb,0,-.3));add('lancador',dentro(t.la),P3(t.la));add('tronco',tronco,c3);
 const cabine=dentro(t.cab);quadros.forEach(([a,e])=>add('cabine'+a+e,menos(new Set([...tronco,...piloto]),[]),c3,{caixa:menos(cabine,piloto),olhar:[a,e]}));
 // caixa de cada peça na tela (vértices de verdade)
 const w=new T.Vector3();for(const q of L){const b=[1e9,1e9,-1e9,-1e9];for(const m of q.caixa||q.conj){if(!vivas.includes(m))continue;const p=m.geometry.attributes.position;for(let i=0;i<p.count;i+=1){w.fromBufferAttribute(p,i).applyMatrix4(m.matrixWorld);b[0]=Math.min(b[0],w.x);b[1]=Math.min(b[1],w.y);b[2]=Math.max(b[2],w.x);b[3]=Math.max(b[3],w.y)}}
  const M=q.caixa?.02:.07;q.x0=Math.floor((b[0]-M)*U);q.w=Math.ceil((b[2]+M)*U)-q.x0;q.y0=Math.floor(-(b[3]+M)*U);q.h=Math.ceil(-(b[1]-M)*U)-q.y0}
 // arruma no atlas em prateleiras
 const larg=Math.max(512,Math.ceil(Math.sqrt(L.reduce((a,q)=>a+(q.w+3)*(q.h+3),0))*1.15)),ord=[...L].sort((a,b)=>b.h-a.h);let x=2,y=2,al=0;for(const q of ord){if(x+q.w+2>larg){x=2;y+=al+3;al=0}q.x=x;q.y=y;x+=q.w+3;al=Math.max(al,q.h)}
 const cv=lona(larg,y+al+2),d=cv.getContext('2d');d.imageSmoothingQuality='high';const pecas={},SS=2;
 for(const q of L){for(const m of malhas)m.layers.disableAll();for(const m of malhas){m.userData.v0=m.visible;if(!q.conj.has(m))m.visible=false}
  if(q.olhar){const k=q.olhar[0]/(olhares-1);t.pil.olhos({pisca:q.olhar[1]==='fechado'?1:0,...(q.olhar[1]==='feliz'?{forma:'felizes'}:{})});t.pil.g.rotation.y=.08-.1*k;t.pil.cab.rotation.set(-.02,.28-(.28+GIRO)*k,0)}
  for(const m of malhas)m.layers.set(0);const W=q.w*SS,H=q.h*SS;E.r.setSize(W,H,false);for(const a of[E.A,E.B,E.N])a.setSize(W,H);E.m.uniforms.p.value.set(1/W,1/H);E.m.uniforms.g.value=Math.max(2.2,.019*ppm*SS);
  cam.left=q.x0/U;cam.right=(q.x0+q.w)/U;cam.top=-q.y0/U;cam.bottom=-(q.y0+q.h)/U;cam.position.set(0,0,30);cam.updateProjectionMatrix();cam.updateMatrixWorld();
  d.drawImage(E.foto(g),q.x,q.y,q.w,q.h);for(const m of malhas)m.visible=m.userData.v0;
  pecas[q.nome]={atlas:[q.x,q.y,q.w,q.h],origem:[q.x0,q.y0],pivo:q.pivo.map(a=>+a.toFixed(2)),giro:0};await folga()}
 E.c=c0;
 const O=met(P3(F.o)),mu=(b,y)=>met(P3(b.c,b.s*.04,-1.12+y,.02)),na=niveis.arma||0,bo=na>4?-2.2:na>1?-1.98:-1.18;
 const cot=t.br.map(()=>0),e={ombroF:met(P3(F.o)),ombroT:met(P3(R.o)),quadrilF:met(P3(pF.o)),quadrilT:met(P3(pT.o)),pescoco:met(P3(t.cb,0,-.3)),giroTronco:[0,met(new T.Vector3(0,3.05,0))[1]],
  braco:+(1.22*ESCALA).toFixed(4),coxa:+(1.2*ESCALA).toFixed(4),canela:+(1.18*ESCALA).toFixed(4),peAltura:+(.385*ESCALA).toFixed(4),
  // boca do canhão a partir do cotovelo, com o antebraço na horizontal
  boca:t.br.sort((a,b)=>a.s-b.s).map(b=>{const c=met(P3(b.c,b.s*.04)),m=mu(b,bo);return[+(m[0]-c[0]).toFixed(4),+(m[1]-c[1]).toFixed(4)]}),desloc:t.br.map(b=>{const o=met(P3(b.o)),c=met(P3(b.c,b.s*.04));return[+(c[0]-o[0]).toFixed(4),+(c[1]-o[1]+1.22*ESCALA).toFixed(4)]}),
  quadrilSaia:met(P3(t.bac,-.62)),lancador:met(P3(t.la)),bocaLancador:met(P3(t.la,-.06,.06,(niveis.lanca||0)>2?1.05:.95)),
  pontas:[0,1,2,3,4,5,6,7,8].map(i=>met((niveis.lanca||0)>2?P3(t.la,-.06+(i%4-1.5)*.235,.08+(1.5-(i>>2))*.235,.98):P3(t.la,(i%3-1)*.23,(1-(i/3|0))*.23,.84))),raioPonta:+(((niveis.lanca||0)>2?.1:.125)*ESCALA).toFixed(4),
  bocaisMochila:[-1,1].map(s=>met(P3(t.t,s*.45,(niveis.motor||0)>1?2.95:3.08,-1.3))),asas:(niveis.motor||0)>4?[-1,1].map(s=>met(P3(t.t,s*1.35,3.8,-1.65))):[],
  propulsorCanela:[met(P3(pF.j,0,-1.1,-.64))[0]-met(P3(pF.j))[0],-1.1*ESCALA].map(a=>+a.toFixed(4)),angCanela:-PI/2-.15,olho:[...met(P3(t.cab,0,0,.4)),.05,.05]};
 return{canvas:cv,ficha:{largura:cv.width,altura:cv.height,escala:1/ppm,origem:[0,0],esqueleto:e,caixa:[-1.35,-2.02,1.35,2.5],pecas}}}
export{tita,T};
