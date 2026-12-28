// TITÃ EM 3D para a viagem no mapa. Frente = +z, 1 unidade = 100 px de tita-turnaround.jpeg.
import * as T from 'three';
import {malha as malha0,material,sup,elip,robo,PADRAO_ROBO,Estudio} from './modelo.js';
const PI=Math.PI,TAU=PI*2;
// ---------------------------------------------------------------- a pintura original vestida no modelo + metal com reflexo
export const PELE={value:null};
export const usaPele=i=>{const t=new T.Texture(i);t.flipY=false;t.anisotropy=8;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.needsUpdate=true;PELE.value=t;return t};
export const carregaPele=u=>new Promise((ok,er)=>{const i=new Image();i.onload=()=>ok(usaPele(i));i.onerror=er;i.src=u});
const RU=`float hs(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float ru(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(hs(i),hs(i+vec3(1,0,0)),f.x),mix(hs(i+vec3(0,1,0)),hs(i+vec3(1,1,0)),f.x),f.y),mix(mix(hs(i+vec3(0,0,1)),hs(i+vec3(1,0,1)),f.x),mix(hs(i+vec3(0,1,1)),hs(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
function extra(m,chave,vs,vm,fc,fm,fim){const ant=m.onBeforeCompile;m.onBeforeCompile=q=>{ant(q);q.uniforms.pele=PELE;q.vertexShader=q.vertexShader.replace('#include <common>','#include <common>\n'+vs).replace('#include <begin_vertex>','#include <begin_vertex>\n'+vm);
 q.fragmentShader=q.fragmentShader.replace('#include <common>','#include <common>\n'+RU+fc).replace('#include <map_fragment>','#include <map_fragment>\n'+fm).replace('#include <opaque_fragment>',fim+'\n#include <opaque_fragment>')};m.customProgramCacheKey=()=>chave;return m}
let mPele;const pele=()=>mPele||(mPele=extra(material({cor:'#ffffff',brilho:.22,borda:.35}),'pele','attribute vec2 aF,aS,aB;attribute vec3 aN;varying vec2 vF,vS,vB;varying vec3 vN,vP;','vF=aF;vS=aS;vB=aB;vN=aN;vP=position;',
 'uniform sampler2D pele;varying vec2 vF,vS,vB;varying vec3 vN,vP;vec3 oP;',`vec3 nn=normalize(vN),w=pow(abs(nn),vec3(4.));w.z+=w.y*.6;w.x+=w.y*.4;if(vS.x<0.){w.z+=w.x;w.x=0.;}w/=w.x+w.z;vec3 fr=nn.z>=0.||vB.x<0.?texture2D(pele,vF).rgb:texture2D(pele,vB).rgb;float mx=smoothstep(.35,.65,w.x);oP=mix(fr,vS.x<0.?fr:texture2D(pele,vS).rgb,mx);diffuseColor.rgb=oP;`,
 `outgoingLight=mix(oP*1.06,outgoingLight*1.08,.62);outgoingLight+=vec3(1.,.93,.78)*pow(clamp(dot(normal,normalize(vec3(-.35,.75,.55))),0.,1.),9.)*.13;`));
// metal pintado: reflexo de galpão (céu claro em cima, faixa escura no meio, chão quente), riscos e fuligem
const RC={};const rico=(cor,k)=>RC[cor+k]||(RC[cor+k]=extra(material({cor,brilho:.3+.35*k,borda:.45}),'rico'+(k>.5?1:0),'varying vec3 vP;','vP=position;','varying vec3 vP;',
 `float g1=ru(vP*3.1),g2=ru(vP*vec3(37.,5.,37.)+3.),g3=ru(vP*7.)*.65+ru(vP*19.)*.35;diffuseColor.rgb*=.84+.3*smoothstep(.2,.8,g1);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.62,.5,.42),smoothstep(.62,.86,g3)*.55);diffuseColor.rgb+=smoothstep(.8,.9,g2)*.09;`,
 k>.5?`float e_=normal.y*.75+normal.x*.3;vec3 rf=mix(vec3(.30,.24,.20),vec3(.12,.12,.15),smoothstep(-.7,-.08,e_));rf=mix(rf,vec3(1.,.98,.92),smoothstep(-.02,.42,e_));rf=mix(rf,vec3(.62,.76,.95),smoothstep(.5,.9,e_));outgoingLight=mix(outgoingLight,diffuseColor.rgb*(rf*1.45+.16),.5);outgoingLight+=vec3(1.,.96,.86)*smoothstep(.93,.99,dot(normal,normalize(vec3(-.42,.6,.68))))*.55;`:`outgoingLight*=1.04;`));
const MET={'#c98d38':1,'#8d949c':1,'#6f6c69':.6,'#e9edf0':1,'#a9a498':1,'#e8c274':1,'#f0d08a':1,'#4b4947':.3};
const malha=(g,m,...r)=>malha0(g,typeof m==='string'?rico(m,MET[m]||0):m,...r);
// veste: cada peça recebe o pedaço dela na pintura (px da folha de frente, lado e costas), pela caixa que ela ocupa em pé
function veste(raiz,L){raiz.updateMatrixWorld(true);const inv=raiz.matrixWorld.clone().invert(),M=new T.Matrix4(),v=new T.Vector3(),n=new T.Vector3(),N3=new T.Matrix3();
 for(const[m,F,S,B]of L){M.multiplyMatrices(inv,m.matrixWorld);N3.getNormalMatrix(M);const g=m.geometry=m.geometry.clone(),p=g.attributes.position,q=g.attributes.normal,c=p.count,P=[],Nn=new Float32Array(c*3),b=[1e9,1e9,1e9,-1e9,-1e9,-1e9];for(let i=0;i<c;i++){v.fromBufferAttribute(p,i).applyMatrix4(M);P.push([v.x,v.y,v.z]);b[0]=Math.min(b[0],v.x);b[1]=Math.min(b[1],v.y);b[2]=Math.min(b[2],v.z);b[3]=Math.max(b[3],v.x);b[4]=Math.max(b[4],v.y);b[5]=Math.max(b[5],v.z);n.fromBufferAttribute(q,i).applyMatrix3(N3).normalize();Nn.set([n.x,n.y,n.z],i*3)}
  const uv=(R,ex,inverte)=>{const a=new Float32Array(c*2);if(!R){a.fill(-1);return a}const f=.045,w=R[2]-R[0],h=R[3]-R[1];for(let i=0;i<c;i++){let x=(P[i][ex]-b[ex])/(b[ex+3]-b[ex]||1),y=1-(P[i][1]-b[1])/(b[4]-b[1]||1);if(inverte)x=1-x;x=f+x*(1-2*f);y=f+y*(1-2*f);a[i*2]=(R[0]+x*w)/1344;a[i*2+1]=(R[1]+y*h)/756}return a};
  g.setAttribute('aF',new T.BufferAttribute(uv(F||B,0,!F),2));g.setAttribute('aS',new T.BufferAttribute(uv(S,2,0),2));g.setAttribute('aB',new T.BufferAttribute(uv(B,0,1),2));g.setAttribute('aN',new T.BufferAttribute(Nn,3));m.material=pele()}}
const V='#7f9147',A='#c2a76a',ACO='#6f6c69',ESC='#4b4947',CIANO='#5cf0ff';
const fenda=(p,x,r)=>{const m=malha0(new T.BoxGeometry(.03,r*1.5,.07),ESC,p,x,0,0);m.rotation.x=.7;m.userData.semTraco=true;return m};
const sorte=s=>()=>(s=(s*16807)%2147483647)/2147483647;
function camo(seed,base=V){const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d'),R=sorte(seed*733);g.fillStyle=base;g.fillRect(0,0,256,256);
 for(const [q,n] of [['#c2a76a',5],['#5d7034',4],['#a9b56a',2]])for(let i=0;i<n;i++){const x=R()*256,y=R()*256,r=20+R()*26;g.fillStyle=g.strokeStyle=q;for(const dx of[-256,0,256]){g.beginPath();for(let a=0;a<9;a++){const t=a/9*TAU,k=r*(.7+((i*37+a*53)%10)/14);g[a?'lineTo':'moveTo'](x+dx+Math.cos(t)*k*1.35,y+Math.sin(t)*k)}g.closePath();g.lineJoin='round';g.lineWidth=9;g.stroke();g.fill()}}
 for(let i=0;i<16;i++){g.fillStyle=i%2?'rgba(120,84,50,.35)':'rgba(255,248,220,.25)';g.beginPath();g.ellipse(R()*256,R()*256,2+R()*4,3+R()*8,R()*3,0,TAU);g.fill()}
 const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;return material({mapa:t,brilho:.22,borda:.3})}
const torno=(p,n=28)=>{let q=0;for(let i=1;i<p.length;i++)q+=(p[i][0]+p[i-1][0])*(p[i][1]-p[i-1][1]);if(q<0)p=[...p].reverse();return new T.LatheGeometry(p.map(([x,y])=>new T.Vector2(x,y)),n)};
const cil=(r,h,r2=r,q=.05)=>torno([[0,-h/2],[r-q,-h/2],[r,-h/2+q],[r2,h/2-q],[r2-q,h/2],[0,h/2]]);
const cx=(w,h,d,n=5,af)=>sup(elip(w/2,h/2,d/2,n,af),40,24);
const no=(p,x=0,y=0,z=0)=>{const g=new T.Group();g.position.set(x,y,z);p&&p.add(g);return g};
const vira=(m,x=0,y=0,z=0)=>{m.rotation.set(x,y,z);return m};
const mang=(p,r,pai,cor=ESC)=>malha(new T.TubeGeometry(new T.CatmullRomCurve3(p.map(q=>new T.Vector3(...q))),20,r,10),cor,pai);
const LAT='#c98d38',ACOC='#8d949c',BR='#ff8a2a';
const reb=(p,L,r=.035,c='#a9a498')=>{for(const q of L)malha(new T.SphereGeometry(r,10,8),c,p,...q)};
const sulco=(p,w,h,x,y,z,rz=0,ry=0)=>{const m=malha(new T.BoxGeometry(w,h,.02),'#4d5a2a',p,x,y,z);m.rotation.set(0,ry,rz);m.userData.semTraco=true;return m};
const brilho=c=>{const m=new T.MeshBasicMaterial({color:c});return m};
const cone=(r,h,c='#c9ced4')=>torno([[0,h],[r*.18,h*.93],[r,0],[0,0]],16);
export function tita(visual={},ev=null){const VS=[],vs=(m,F,S,B)=>{VS.push([m,F,S,B]);return m};const g=no(),C=[1,2,3,4,5,6,7,8].map(i=>camo(i)),CA=camo(11,A);
 const tronco=no(g,0,3.05,0),t=no(tronco,0,-3.05,0);
 // cintura e bacia
 malha(cil(.52,.7,.62),ESC,t,0,3.12,0);const bac=no(g,0,2.72,0);vs(malha(cx(1.35,.5,.95,4),C[0],bac,0,.1,0),[190,382,340,425],[700,372,775,425],[1008,385,1165,425]);vs(malha(cx(.62,.95,.8,4,y=>y<0?1+.35*y:1),C[1],bac,0,-.18,.08),[228,402,302,482],0,[1045,402,1127,482]);
 // tronco
 vs(malha(cx(2.2,2.15,2.1,3.3,y=>1-.14*Math.max(0,-y)-.12*Math.max(0,y)),C[2],t,0,4.2,0),[160,175,372,378],[1016,176,1158,268],[985,168,1190,380]);
 for(const s of[-1,1]){vs(malha(cx(.42,1.5,.5,4),CA,t,s*.86,4.28,.72),s<0?[162,182,207,300]:[329,182,372,300]).rotation.set(0,s*.55,s*-.04);malha(cx(.22,.13,.12,4),CIANO,t,s*.82,4.93,.86);vs(malha(cx(.44,.6,.5,4),C[3],t,s*.72,5.0,.35),s<0?[166,174,214,236]:[318,174,366,236])}
 vs(malha(cx(.8,.42,.5,4),CA,t,0,3.36,.8),[232,349,297,379]);
 for(const s of[-1,1]){vira(malha(cil(.21,.26,.19),ACO,t,s*.78,3.5,.88),PI/2,0,-s*.5);vira(malha(cil(.12,.05),ESC,t,s*.85,3.5,1.02),PI/2,0,-s*.5)}
 // cabine: moldura, interior, piloto e bolha
 const cab=no(t,0,4.32,1.0);vira(malha(new T.TorusGeometry(.72,.11,10,8),ACO,cab),0,0,PI/8).scale.set(1,.86,1.2);vira(malha(new T.CircleGeometry(.7,24),material({cor:'#2f6170',brilho:0,borda:0}),cab,0,0,.07),0,0,0).scale.set(1,.86,1);
 const pil=robo({...PADRAO_ROBO,...visual});pil.g.scale.setScalar(.17);pil.g.position.set(0,-.86,.3);cab.add(pil.g);for(const q of pil.pn)q.o.visible=false;
 const vid=material({cor:'#9fe2f2',brilho:1.2,borda:.1});vid.transparent=true;vid.opacity=.2;vid.depthWrite=false;const bo=malha(new T.SphereGeometry(.7,30,20,0,TAU,0,PI/2),vid,cab,0,0,.02);bo.rotation.x=PI/2;bo.scale.set(1,.95,.86);bo.castShadow=false;bo.renderOrder=5;
 // cabeça
 const cb=no(t,0,5.42,.28);malha(cil(.3,.3,.34),ESC,t,0,5.1,.15);vs(malha(cx(.8,.86,.92,3),C[4],cb),[230,105,302,188],[668,105,766,190],[1042,105,1128,165]);malha(cx(.62,.2,.3,4),CIANO,cb,0,-.02,.37);vs(malha(cx(.66,.12,.34,4),C[5],cb,0,.12,.37),[236,126,297,143]);vs(malha(cx(.46,.3,.3,4),CA,cb,0,-.27,.34),[242,163,290,190]);
 for(const s of[-1,1]){vira(malha(cil(.2,.16),ACO,cb,s*.42,-.05,-.05),0,0,PI/2)}mang([[-.42,.1,-.1],[-.5,.6,-.2],[-.52,1.0,-.26]],.035,cb,ESC);
 // mochila e propulsores
 const moch=vs(malha(cx(1.5,1.7,.8,4),C[6],t,0,4.45,-1.15),0,[540,192,602,322],[1013,170,1162,345]);malha(cx(.6,.75,.3,4),ACO,t,0,4.0,-1.52);for(const y of[4.15,4.0,3.85])malha(cx(.42,.06,.08,4),ESC,t,0,y,-1.68);
 const fogo=[],prop0=no(t);for(const s of[-1,1]){malha(torno([[0,.3],[.2,.3],[.24,.1],[.33,-.35],[.27,-.35],[.18,0],[0,0]]),ACO,prop0,s*.42,3.45,-1.28);mang([[s*.55,5.1,-1.2],[s*.7,5.5,-.9],[s*.62,5.2,-.4]],.1,t);mang([[s*.75,4.4,-1.2],[s*1.0,3.9,-1.15],[s*.8,3.4,-.8]],.08,t)}
 // lança-mísseis no ombro direito dele
 const la=no(t,-1.12,5.55,-.75);la.rotation.x=-.12;const la0=no(la);vs(malha(cx(.86,.88,1.45,6),C[7],la0),[113,92,197,178],[507,90,650,188],[1158,93,1237,185]);malha(cx(.76,.78,.2,6),ESC,la0,0,0,.68);for(let i=0;i<9;i++)malha(new T.SphereGeometry(.105,14,10),'#d8492f',la0,(i%3-1)*.23,((i/3|0)-1)*.23,.79);malha(cx(.4,.6,.4,4),ACO,t,-1.02,5.02,-.7);
 // braços
 const br=[-1,1].map(s=>{const o=no(t,s*1.22,4.7,-.12);vira(malha(cil(.3,.5),ACO,o,s*.02,-.05,0),0,0,PI/2);const omb=no(o,s*.42,.06,0);vs(malha(cx(1.0,.95,1.2,3.2,y=>1+.1*-y),C[s<0?1:3],omb,0,.02,0),s<0?[68,182,165,262]:[368,182,465,262],[603,180,717,262],s<0?[1195,183,1278,262]:[893,183,975,262]).rotation.z=-s*.16;vs(malha(cx(.95,.24,1.1,4),CA,omb,s*.1,-.4,0),s<0?[68,248,150,287]:[382,248,465,287],[603,248,717,287]).rotation.z=-s*.16;
  vs(malha(cx(.56,.85,.62,4),C[s<0?4:5],o,s*.42,-.78,0),s<0?[86,285,140,345]:[388,285,444,345],[618,282,690,345]);const c=no(o,s*.45,-1.22,0);vira(malha(cil(.24,.74),ACO,c),0,0,PI/2);fenda(c,s*.375,.17);fenda(c,-s*.375,.17);vs(malha(cx(.72,1.05,.78,4,y=>1+.1*y),C[s<0?6:2],c,s*.04,-.62,0),s<0?[68,340,137,434]:[392,340,460,434],s<0?[68,340,137,434]:[392,340,460,434],s<0?[1214,332,1284,440]:[887,332,957,440]);vs(malha(cx(.78,.2,.84,5),CA,c,s*.04,-1.05,0),s<0?[68,406,136,436]:[393,406,460,436],s<0?[68,406,136,436]:[393,406,460,436]);
  const m=no(c,s*.04,-1.36,.02),lat=no(c);malha(cx(.56,.55,.64,3.4),C[0],m);malha(cx(.6,.24,.5,3),ESC,m,0,-.14,.08);
  malha(cil(.17,.85),ACO,lat,s*.55,-.62,-.05);malha(cil(.13,.24,.17),ESC,lat,s*.55,-1.14,-.05);malha(cil(.09,.5),'#c96a35',lat,s*.42,-.62,.3);mang([[s*.55,-.2,-.05],[s*.7,.25,-.15],[s*.35,.45,-.2]],.07,lat);return{o,c,m,s,omb,lat}});
 // pernas: quadril, joelho, tornozelo
 const pn=[-1,1].map(s=>{const o=no(g,s*.72,2.75,0);vira(malha(cil(.33,.86),ACO,o,0,0,0),0,0,PI/2);fenda(o,s*.435,.24);vs(malha(cx(.78,1.2,.86,4,y=>1-.08*y*-1),C[s<0?3:6],o,0,-.52,.03),s<0?[150,405,237,517]:[298,405,385,517],[690,400,775,520],s<0?[1118,405,1197,520]:[973,405,1055,520]);const j=no(o,0,-1.2,0);vira(malha(cil(.28,.86),ACO,j),0,0,PI/2);fenda(j,s*.435,.2);vs(malha(cx(.68,.72,.5,4),C[s<0?2:4],j,0,.03,.3),s<0?[142,503,215,575]:[320,503,390,575],[690,505,748,580]);
  vs(malha(cx(.86,1.1,.92,3.6,y=>1-.12*y),C[s<0?7:1],j,0,-.6,0),s<0?[128,548,222,660]:[306,548,402,660],[622,548,745,660],s<0?[1128,548,1215,660]:[965,548,1045,660]);malha(cil(.15,.2,.12),ACO,j,0,-.45,-.5).rotation.x=PI/2.4;const p=no(j,0,-1.18,0);vira(malha(cil(.24,.92),ACO,p),0,0,PI/2);fenda(p,s*.465,.17);malha(cx(.8,.34,.8,4),ACO,p,0,-.02,.22);vs(malha(cx(1.06,.44,1.6,4,y=>1-.1*y),C[s<0?5:0],p,0,-.17,.22),s<0?[107,636,225,696]:[305,636,424,696],[668,638,776,696],s<0?[1132,638,1242,696]:[928,638,1033,696]);return{o,j,p,s}});
 const L1=1.2,L2=1.18,PASSO=1.05;
 // fase 0..1; k = 0 parado, 1 andando. Pé de apoio fica preso no chão: cada volta anda 4*PASSO*k... (2 passos)
 function anda(f,k=1){const incl=.06*k,sob=Math.cos(f*TAU*2)*.075*k,bal=Math.sin(f*TAU)*.07*k;const hy=2.66-.05*k+sob*.6;
  for(const q of pn){let u=(f+(q.s<0?0:.5))%1,z,y;if(u<.6){z=PASSO*(1-2*u/.6);y=0}else{const w=(u-.6)/.4;z=-PASSO*Math.cos(w*PI);y=Math.sin(w*PI)*.52}z*=k;y*=k;const dy=.39+y-hy,D=Math.min(L1+L2-.002,Math.hypot(z,dy)),a=Math.atan2(z,-dy),b=Math.acos((L1*L1+D*D-L2*L2)/(2*L1*D)),c=Math.acos((L1*L1+L2*L2-D*D)/(2*L1*L2));
   q.o.position.y=hy;q.o.rotation.x=-(a+b);q.j.rotation.x=PI-c;const pe=u>.6?-.35*Math.sin((u-.6)/.4*PI)*k*(u<.8?-1:1):0;q.p.rotation.x=-(q.o.rotation.x+q.j.rotation.x)+pe}
  bac.position.y=hy+.02;tronco.position.set(bal*.5,3.0+(hy-2.66)+sob*.25,0);tronco.rotation.set(incl,Math.sin(f*TAU+.3)*-.09*k,-bal*.35);
  for(const q of br){const w=Math.cos(f*TAU+(q.s<0?PI:0));q.o.rotation.set(-w*.42*k,0,q.s*.1);q.c.rotation.x=-.28-.22*k-Math.max(0,w)*.2*k}
  cb.rotation.set(-incl,Math.sin(f*TAU+.3)*.09*k,0)}
 if(PELE.value){for(const q of br){q.o.rotation.set(0,0,0);q.c.rotation.set(0,0,0)}for(const q of pn){q.o.rotation.set(0,0,0);q.j.rotation.set(0,0,0);q.p.rotation.set(0,0,0)}la.rotation.x=0;tronco.rotation.set(0,0,0);veste(g,VS);la.rotation.x=-.12}
 // detalhes de chapa (só de perto)
 if(ev&&!PELE.value){for(const s of[-1,1]){reb(t,[[s*.9,3.75,.93],[s*1.0,4.95,.55],[s*.62,3.42,1.03]]);const q=br.find(b=>b.s===s);reb(q.omb,[[s*.3,.28,.45],[-s*.28,.3,.42],[s*.42,.05,.3]]);reb(q.c,[[s*.3,-.3,.36],[-s*.22,-.3,.38],[s*.3,-.86,.4],[-s*.22,-.86,.42]]);const l=pn.find(b=>b.s===s);reb(l.o,[[.26,-.2,.42],[-.26,-.2,.42],[.28,-.85,.42],[-.28,-.85,.42]]);reb(l.j,[[.24,.22,.53],[-.24,.22,.53],[.3,-.35,.42],[-.3,-.35,.42]]);sulco(l.o,.5,.025,0,-.5,.465);sulco(l.j,.5,.025,0,-.72,.47)}
  reb(cb,[[.24,.3,.3],[-.24,.3,.3]],.028);reb(t,[[.55,5.05,-1.5],[-.55,5.05,-1.5],[.6,3.8,-1.5],[-.6,3.8,-1.5]]);
  sulco(t,.03,1.0,.32,4.75,-1.56);sulco(t,.03,1.0,-.32,4.75,-1.56)}
 const K={};if(ev){const pc=(k,pai,f,x=0,y=0,z=0)=>{const o=no(pai,x,y,z);f(o);(K[k]=K[k]||[]).push(o);return o};
  const mis=(p,nx,ny,d,z,cor='#d8492f',r=.1)=>{for(let i=0;i<nx*ny;i++){malha(cil(r*1.25,.08),ESC,p,((i%nx)-(nx-1)/2)*d,((i/nx|0)-(ny-1)/2)*d,z-.02).rotation.x=PI/2;malha(cone(r,.2),cor,p,((i%nx)-(nx-1)/2)*d,((i/nx|0)-(ny-1)/2)*d,z).rotation.x=PI/2}};
  // LANÇA-MÍSSEIS
  pc('lanca-1',t,o=>{vs(malha(cx(.5,.5,.9,6),C[2],o),[113,92,197,178],[507,90,650,188],[1158,93,1237,185]);malha(cx(.44,.44,.12,6),ESC,o,0,0,.42);mis(o,2,2,.2,.48);malha(cil(.12,.3),ACO,o,0,-.35,-.1);reb(o,[[.255,.12,.2],[.255,-.12,.2],[.255,.12,-.25],[.255,-.12,-.25]],.028)},1.0,5.55,-.62);
  pc('lanca-2',la,o=>{for(const z of[-.42,.3]){malha(cx(.98,.1,.16,8),ACOC,o,0,.46,z);malha(cx(.98,.1,.16,8),ACOC,o,0,-.46,z);for(const s of[-1,1])malha(cx(.1,1.0,.16,8),ACOC,o,s*.45,0,z);reb(o,[[.35,.52,z],[-.35,.52,z],[-.51,.3,z],[-.51,-.3,z],[.51,.3,z],[.51,-.3,z]],.04)}});
  pc('lanca-3',la,o=>{vs(malha(cx(1.12,1.1,1.75,7),C[0],o,-.06,.08,0),[113,92,197,178],[507,90,650,188],[1158,93,1237,185]);malha(cx(1.16,.16,1.5,8),LAT,o,-.06,.56,0);malha(cx(1.02,1.0,.2,7),ESC,o,-.06,.08,.84);const q=no(o,-.06,.08,0);mis(q,4,4,.235,.93,'#d8492f',.09);for(const y of[-.3,.45])reb(o,[[-.63,y,.55],[-.63,y,0],[-.63,y,-.55]],.045,'#e8c274');malha(cx(.06,.5,.7,6),LAT,o,-.64,.08,-.1)});
  pc('lanca-4',t,o=>{malha(cil(.09,.55),ACO,o,0,.1,0);const d=no(o,0,.5,.05);d.rotation.set(-.55,.35,0);malha(new T.SphereGeometry(.42,28,12,0,TAU,0,PI*.36),material({cor:'#cfd4d8',lado:T.DoubleSide}),d,0,-.36,0).rotation.x=PI;d.children[0].position.y=.1;d.rotation.x=.9;malha(cil(.025,.42),ESC,d,0,.02,0);malha(new T.SphereGeometry(.07,14,10),'#d8492f',d,0,.24,0)},.42,5.95,-.75);
  pc('lanca-5',la,o=>{malha(cx(1.24,.2,.5,6),LAT,o,-.06,.7,.5);malha(cil(.17,.34),ESC,o,-.06,.86,.5).rotation.x=PI/2;const l=malha(new T.SphereGeometry(.13,18,12),brilho('#ff3b2a'),o,-.06,.86,.68);l.castShadow=false;for(const s of[-1,1]){const a=malha(cx(.1,.7,1.0,6),LAT,o,-.06+s*.66,.08,-.35);a.rotation.z=s*.12;malha(cone(.09,.3),'#e9edf0',o,-.06+s*.72,.45,.1).rotation.z=-s*.9}});
  // MOTOR
  pc('motor-1',t,o=>{for(const s of[-1,1])for(const k of[0,1]){malha(new T.TubeGeometry(new T.CatmullRomCurve3([[0,0,0],[s*.02,.4,-.05],[s*.12,.75,-.22]].map(p=>new T.Vector3(...p))),16,.1,12),ACOC,o,s*(.2+k*.27),5.1-k*.12,-1.32);malha(cil(.13,.12),ESC,o,s*(.32+k*.27),5.86-k*.12,-1.55).rotation.x=-.3}});
  pc('motor-2',t,o=>{for(const s of[-1,1]){malha(torno([[0,.42],[.26,.42],[.32,.2],[.3,.12],[.46,-.5],[.38,-.5],[.24,-.05],[0,-.05]]),LAT,o,s*.45,3.4,-1.34);malha(cil(.34,.1),ESC,o,s*.45,3.62,-1.34);reb(o,[0,1,2,3,4,5].map(i=>[s*.45+Math.cos(i*PI/3)*.33,3.52,-1.34+Math.sin(i*PI/3)*.33]),.035)}});
  for(const q of pn)pc('motor-3',q.j,o=>{malha(cx(.42,.62,.3,5),ACOC,o,0,-.42,-.55);malha(torno([[0,.2],[.17,.2],[.2,.05],[.27,-.3],[.21,-.3],[.12,0],[0,0]]),LAT,o,0,-.82,-.62);reb(o,[[.13,-.24,-.71],[-.13,-.24,-.71]],.03)});
  pc('motor-4',t,o=>{malha(cil(.56,.34),ACOC,o,0,4.5,-1.66).rotation.x=PI/2;malha(new T.TorusGeometry(.5,.09,12,36),LAT,o,0,4.5,-1.84);const n=malha(new T.CircleGeometry(.42,32),brilho('#ff9b2e'),o,0,4.5,-1.845);n.rotation.y=PI;n.castShadow=false;const h=no(o,0,4.5,-1.87);o.userData.gira=h;for(let i=0;i<8;i++){const b=malha(new T.BoxGeometry(.1,.4,.03),ESC,h,Math.sin(i*PI/4)*.21,Math.cos(i*PI/4)*.21,0);b.rotation.set(0,.5,-i*PI/4)}malha(new T.SphereGeometry(.12,16,10),LAT,h)});
  pc('motor-5',t,o=>{for(const s of[-1,1]){const a=no(o,s*.72,4.75,-1.3);a.rotation.set(0,s*.45,0);malha(cx(.3,.5,.4,5),ACO,a);for(let i=0;i<3;i++){const w=malha(cx(1.5-i*.3,.3,.09,5),i==1?ACOC:C[3+i],a,s*(.75-i*.12),.42-i*.34,-.08*i);w.rotation.z=s*(.5-i*.28)}malha(torno([[0,.24],[.2,.24],[.24,.1],[.2,-.42],[.15,-.42],[0,-.1]]),LAT,a,s*.62,-.5,-.12);const f=no(a,s*.62,-.95,-.12);(o.userData.fogo=o.userData.fogo||[]).push(f);for(const[c,r,l]of[['#ff7a1f',.16,.8],['#ffd84a',.1,.5]]){const m=malha(torno([[0,0],[r,-.05],[r*.8,-l*.4],[0,-l]],14),brilho(c),f);m.castShadow=false}}});
  // BLINDAGEM
  for(const q of pn)pc('blindagem-1',q.j,o=>{malha(cx(.8,.8,.22,5),ACOC,o,0,.04,.52);malha(cone(.12,.34),'#e9edf0',o,0,.06,.6).rotation.x=PI/2;malha(cx(.74,.86,.16,5),ACOC,o,0,-.68,.46);reb(o,[[.28,.28,.63],[-.28,.28,.63],[.28,-.2,.63],[-.28,-.2,.63],[.26,-.4,.55],[-.26,-.4,.55],[.26,-.96,.55],[-.26,-.96,.55]],.04)});
  pc('blindagem-2',bac,o=>{for(const s of[-1,1]){const a=malha(cx(.56,.78,.12,6),ACOC,o,s*.62,-.28,.56);a.rotation.set(-.16,0,s*.1);const b=malha(cx(.12,.86,.8,6),ACOC,o,s*1.18,-.22,0);b.rotation.z=s*.18;const c=malha(cx(.56,.7,.12,6),ACOC,o,s*.6,-.24,-.58);c.rotation.x=.16;reb(o,[[s*.45,-.02,.64],[s*.8,-.02,.63],[s*.45,-.55,.7],[s*.8,-.55,.69],[s*1.21,.06,.25],[s*1.21,.06,-.25],[s*1.32,-.5,.25],[s*1.32,-.5,-.25]],.04)}malha(cx(1.7,.2,1.08,6),LAT,o,0,.2,0)});
  pc('blindagem-3',t,o=>{for(const s of[-1,1]){const a=malha(cx(.5,1.55,.26,5),LAT,o,s*1.0,4.3,.86);a.rotation.set(0,s*.62,s*-.05);reb(o,[[s*.92,4.92,1.05],[s*1.12,4.86,.9],[s*.9,3.7,1.04],[s*1.1,3.74,.9]],.045,'#f0d08a')}malha(cx(1.05,.3,.3,5),LAT,o,0,3.42,1.06);malha(cx(1.0,.2,.34,5),LAT,o,0,5.02,.95);for(const s of[-1,1])malha(new T.TorusGeometry(.86,.05,10,26,1.15),ACOC,o,0,4.32,1.24).rotation.set(0,0,s>0?-.57:PI-.57)});
  for(const q of br)pc('blindagem-4',q.omb,o=>{const s=q.s;const a=malha(cx(1.2,.86,1.36,3.2,y=>y<0?1+.12*-y:1),LAT,o,s*.03,.16,0);a.rotation.z=-s*.16;malha(cx(1.24,.18,1.42,4),ACOC,o,s*.1,-.24,0).rotation.z=-s*.16;for(const z of[-.38,0,.38])malha(cone(.13,.42),'#e9edf0',o,s*.36,.42,z).rotation.z=-s*.75;reb(o,[[s*.5,-.02,.5],[-s*.35,.12,.6],[s*.1,.05,.68]],.045,'#f0d08a')});
  pc('blindagem-5',t,o=>{const f=(u,v)=>{const a=(u-.5)*PI*1.5+PI,r=.72+.12*v;return[Math.sin(a)*r*1.12,5.0+v*.62,Math.cos(a)*r+.12]};malha(sup(f,40,8,{pv:0,fixo:1}),material({cor:ACOC,lado:T.DoubleSide}),o);malha(sup((u,v)=>{const a=(u-.5)*PI*1.5+PI,q=v*TAU,r=.84+Math.cos(q)*.05;return[Math.sin(a)*r*1.12,5.62+Math.sin(q)*.05,Math.cos(a)*r+.12]},40,8,{pv:0}),LAT,o);for(const s of[-1,1])malha(cone(.1,.36),'#e9edf0',o,s*.8,5.55,-.25).rotation.z=-s*.6});
  for(const q of pn)pc('blindagem-5',q.p,o=>{malha(cx(1.16,.32,.8,4),ACOC,o,0,-.16,.7);for(const x of[-.34,0,.34])malha(cone(.1,.34),'#e9edf0',o,x,-.16,1.06).rotation.x=PI/2;reb(o,[[.42,.0,.75],[-.42,.0,.75]],.045)});
  // CANHÕES DE ANTEBRAÇO: nascem na luva do antebraço e apontam para -y do cotovelo
  for(const q of br){const s=q.s;q.m.visible=false;q.lat.visible=false;const base=(k,f)=>pc(k,q.c,f,s*.04,-1.12,.02);
   base('arma-0',o=>{malha(cil(.36,.3,.38),ACO,o,0,-.02,0);malha(cil(.26,.2),ESC,o,0,-.22,0);malha(cil(.19,.75),C[4],o,0,-.62,0);malha(cil(.25,.24),ACO,o,0,-1.02,0);malha(cil(.13,.03),'#14100e',o,0,-1.15,0)});
   base('arma-1',o=>{malha(cil(.31,.16),ACOC,o,0,-.4,0);malha(cil(.31,.16),ACOC,o,0,-.72,0);malha(cx(.12,.5,.12,6),ACOC,o,0,-.55,.27);malha(cil(.06,.26),ESC,o,0,-.5,.4);reb(o,[0,1,2,3,4,5].flatMap(i=>[-.4,-.72].map(y=>[Math.cos(i*PI/3)*.31,y,Math.sin(i*PI/3)*.31])),.035)});
   base('arma-2',o=>{malha(cil(.2,.5),C[4],o,0,-1.2,0);malha(cil(.29,.14),ESC,o,0,-1.4,0);malha(cil(.3,.5,.34),ACOC,o,0,-1.7,0);for(const a of[0,PI/2])for(const y of[-1.62,-1.78]){const b=malha(new T.BoxGeometry(.7,.08,.22),'#1d1917',o,0,y,0);b.rotation.y=a}malha(cil(.17,.03),'#14100e',o,0,-1.96,0)});
   base('arma-3',o=>{const x=-s*.1;malha(cil(.1,1.0),ACOC,o,x,-.6,-.42);malha(cil(.14,.5),LAT,o,x,-.3,-.42);malha(cx(.3,.12,.5,5),ACO,o,x,-1.05,-.22);malha(cil(.34,.34),LAT,o,s*.52,-.1,0).rotation.x=PI/2;malha(cil(.12,.4),ESC,o,s*.52,-.1,0).rotation.x=PI/2;reb(o,[0,1,2,3,4,5].map(i=>[s*.52+Math.cos(i*PI/3)*.24,-.1+Math.sin(i*PI/3)*.24,.18]),.035,'#f0d08a')});
   base('arma-4',o=>{for(const z of[.33]){malha(cil(.13,1.35),ACO,o,0,-.85,z);malha(cil(.17,.2),LAT,o,0,-1.5,z);malha(cil(.08,.03),'#14100e',o,0,-1.61,z);malha(cx(.24,.14,.5,6),LAT,o,0,-.95,z*.5)}});
   base('arma-5',o=>{malha(cil(.34,1.1,.36),ACO,o,0,-.95,0);for(let i=0;i<6;i++){const a=i*PI/3;const m=malha(cx(.1,.62,.06,4),brilho('#ff7a1f'),o,Math.sin(a)*.345,-.95,Math.cos(a)*.345);m.rotation.y=a;m.castShadow=false}for(const y of[-.42,-1.42])malha(cil(.42,.18),LAT,o,0,y,0);malha(cil(.42,.62,.36),ACOC,o,0,-1.85,0);for(const a of[0,PI/2])for(const y of[-1.75,-1.95]){const b=malha(new T.BoxGeometry(.92,.1,.24),'#ff6a1a',o,0,y,0);b.material=brilho('#c8441a');b.rotation.y=a}malha(cil(.24,.03),'#2a0f06',o,0,-2.17,0)})}
 }
 if(PELE.value){const n0=la.rotation.x;la.rotation.x=0;veste(g,VS.filter(v=>!v[0].geometry.attributes.aF));la.rotation.x=n0}
 // o que fica visível em cada nível
 const VE={lanca:n=>[n<3?'base':0,n>0&&'lanca-1',n>1&&n<3&&'lanca-2',n>2&&'lanca-3',n>3&&'lanca-4',n>4&&'lanca-5'],motor:n=>[n<2?'base':0,...[1,2,3,4,5].map(i=>n>=i&&'motor-'+i)],blindagem:n=>[1,2,3,4,5].map(i=>n>=i&&'blindagem-'+i),
  arma:n=>[n<5&&'arma-0',n>0&&n<5&&'arma-1',n>1&&n<5&&'arma-2',n>2&&'arma-3',n>3&&'arma-4',n>4&&'arma-5']};
 function nivel(p,n){const v=VE[p](n);if(p==='lanca')la0.visible=v.includes('base');if(p==='motor')prop0.visible=v.includes('base');for(const k in K)if(k.startsWith(p+'-'))for(const o of K[k])o.visible=v.includes(k)}
 if(ev)for(const p in VE)nivel(p,ev[p]||0);
 const vivo=(tp)=>{for(const k in K)for(const o of K[k]){if(o.userData.gira)o.userData.gira.rotation.z=tp*5;for(const f of o.userData.fogo||[])f.scale.set(1,.85+.25*Math.sin(tp*31+f.position.x*9),1)}};
 // postura de combate: antebraços na horizontal, canhões para a frente
 function posa(tp=0,mira=0){anda(0,0);const r=Math.sin(tp*1.7);tronco.position.y=3.0+r*.012;for(const q of br){q.o.rotation.set(-.12+mira*.4,0,q.s*.13);q.c.rotation.set(-1.32-mira*.4+r*.012,0,-q.s*.06)}pn.forEach(q=>{q.o.rotation.y=q.s*.12});cb.rotation.set(0,Math.sin(tp*.6)*.12,0);vivo(tp)}
 anda(0,0);return{g,anda,pil,PASSO,K,VE,cb,bac,moch,prop0,cab,la0,nivel,posa,br,pn,vivo,t,la}}
export{Estudio,T,robo};
