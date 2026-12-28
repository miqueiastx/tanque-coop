import * as T from './node_modules/three/build/three.module.js';
import {RoundedBoxGeometry as RB} from './node_modules/three/examples/jsm/geometries/RoundedBoxGeometry.js';
const passos=new T.DataTexture(new Uint8Array([120,120,120,255, 190,190,190,255, 235,235,235,255, 255,255,255,255]),4,1,T.RGBAFormat);passos.minFilter=passos.magFilter=T.NearestFilter;passos.needsUpdate=true;
let nid=1;const mt={};const mat=c=>mt[c]||(mt[c]=new T.MeshToonMaterial({color:c,gradientMap:passos}));
export function malha(geo,cor,x=0,y=0,z=0,pai){const m=new T.Mesh(geo,mat(cor));m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;const i=nid++;m.userData.id=new T.MeshBasicMaterial({color:new T.Color(((i*67)%255)/255,((i*131)%255)/255,((i*29)%255)/255)});pai&&pai.add(m);return m}
const cx=(w,h,d,r=.05)=>new RB(w,h,d,3,r),cil=(r,h,n=24,r2=r)=>new T.CylinderGeometry(r,r2,h,n);
const V='#74873c',VE='#5a6b2e',VC='#839848',ACO='#77746c',ESC='#3a3733',LAT='#c8922f',CREME='#d9d4c2';

// remendo de superfície em cima da cabeça: serve para visor, olhos e brilhos
function remendo(cor,u0,v0,du,dv,r,n=2.6,luz){const N=40,K=8,p=[],ix=[],P=(u,v)=>{const a=u0+u*du,b=v0+v*dv;p.push(Math.cos(b)*Math.cos(a)*r*1.03,Math.sin(b)*r*.93,Math.cos(b)*Math.sin(a)*r)};
 P(0,0);for(let k=1;k<=K;k++)for(let i=0;i<N;i++){const a=i/N*Math.PI*2,c=Math.cos(a),s=Math.sin(a);P(k/K*Math.sign(c)*Math.abs(c)**(2/n),k/K*Math.sign(s)*Math.abs(s)**(2/n))}
 for(let i=0;i<N;i++)ix.push(0,1+(i+1)%N,1+i);for(let k=0;k<K-1;k++)for(let i=0;i<N;i++){const a=1+k*N+i,b=1+k*N+(i+1)%N;ix.push(a,b,a+N,b,b+N,a+N)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();const m=malha(g,cor);m.castShadow=false;if(luz)m.material=new T.MeshBasicMaterial({color:cor,side:2});return m}
export const LOOK={cor:'#d9d3c0',det:'#8d877a',olho:'#55eaff',forma:0,chapeu:0,extra:0};
export function robo(L=LOOK){const g=new T.Group(),h=malha(new T.SphereGeometry(.44,40,28),L.cor,0,0,0,g);h.scale.set(1.03,.93,1);
 g.add(remendo('#262b36',0,-.05,.86,.50,.449,3.4));
 for(const s of[-1,1]){const f=[[.15,.25,2],[.17,.13,4],[.2,.2,2],[.19,.24,1.1]][L.forma];g.add(remendo(L.olho,s*.36,-.04,f[0],f[1],.456,f[2],1));if(L.forma!=1)g.add(remendo('#eaffff',s*.36+.05,.06,.045,.06,.459,2,1));
  const o=malha(cil(.17,.1,28),L.det,-.03,-.03,s*.43,g);o.rotation.x=Math.PI/2;const q=malha(cil(.1,.13,24),L.cor,-.03,-.03,s*.44,g);q.rotation.x=Math.PI/2}
 const b=remendo('#ffffff',.9,.85,.2,.1,.445,2,1);g.add(b);
 const c=L.chapeu;if(c==0||c==4){malha(cil(.07,.05,20,.1),L.det,0,.42,0,g);const a=malha(cil(.018,.24),ESC,-.03,.54,0,g);a.rotation.z=.2;malha(new T.SphereGeometry(.055,16,12),L.olho,-.055,.68,0,g)}
 if(c==1){const m=malha(new T.SphereGeometry(.47,36,16,0,6.3,0,1.15),'#d63b2f',0,.02,0,g);m.scale.set(1.03,.95,1);const a=malha(cil(.3,.035,32),'#b52c22',.42,.2,0,g);a.scale.set(1.0,1,1.1);a.rotation.z=-.12;malha(new T.SphereGeometry(.045,12,8),'#b52c22',0,.47,0,g)}
 if(c==2){const m=malha(new T.SphereGeometry(.5,36,16,0,6.3,0,1.3),'#5f7a2c',0,.03,0,g);m.scale.set(1.04,.95,1);malha(cil(.54,.05,36),'#4a6121',0,.155,0,g);const e=malha(cil(.09,.03,5),'#ffd23f',.46,.3,0,g);e.rotation.z=-1.05}
 if(c==3){const n=5;malha(cil(.3,.12,30),'#f2b51d',0,.42,0,g);for(let i=0;i<n;i++){const a=i/n*6.283;malha(new T.ConeGeometry(.09,.22,4),'#f2b51d',Math.cos(a)*.23,.6,Math.sin(a)*.23,g);malha(new T.SphereGeometry(.04,10,8),'#e23b5a',Math.cos(a)*.23,.72,Math.sin(a)*.23,g)}}
 if(c==4){g.add(remendo('#e23b2f',0,.95,.22,.6,.452,3))}
 return g}
export function tatu(L=LOOK){const g=new T.Group(),W=1.9;
 // casco: perfil de lado extrudado
 const p=new T.Shape();[[-1.55,.62],[-1.45,1.02],[-1.1,1.28],[.75,1.28],[1.55,.78],[1.5,.5],[-1.5,.5]].forEach(([x,y],i)=>i?p.lineTo(x,y):p.moveTo(x,y));
 const hg=new T.ExtrudeGeometry(p,{depth:1.25,bevelEnabled:true,bevelSize:.04,bevelThickness:.04,bevelSegments:2});hg.translate(0,0,-.625);malha(hg,V,0,0,0,g);
 malha(cx(2.7,.5,1.1),VE,0,.42,0,g);
 g.elos=[];g.rodas=[];
 const pts=[[-1.45,.62,.27],[1.45,.62,.27],[1.0,.3,.26],[-1.0,.3,.26]];
 for(const s of[-1,1]){const z=s*.86;malha(cx(3.5,.09,.62,.04),V,0,1.0,z,g);for(const e of[-1,1]){const a=malha(cx(.42,.08,.62,.035),V,e*1.86,.88,z,g);a.rotation.z=-e*.65}
  malha(cx(2.5,.42,.3),VE,0,.55,z,g);
  const R=(x,y,r,c,c2)=>{const w=malha(cil(r,.42),c,x,y,z,g);w.rotation.x=Math.PI/2;const k=malha(cil(r*.55,.47),c2,x,y,z,g);k.rotation.x=Math.PI/2;for(let i=0;i<6;i++){const b=malha(cil(.028,.5,8),ESC,0,0,0,k);b.position.set(Math.cos(i*1.047)*r*.38,0,Math.sin(i*1.047)*r*.38)}g.rodas.push([k,r])};
  R(-1.45,.62,.23,ESC,'#8b8468');R(1.45,.62,.23,ESC,'#8b8468');for(let i=0;i<5;i++)R(-1.0+i*.5,.31,.235,ESC,'#8b8468');
  // esteira: elos de verdade num caminho fechado
  const cam=[];const arc=(x,y,r,a0,a1)=>{for(let i=0;i<=14;i++){const a=a0+(a1-a0)*i/14;cam.push([x+r*Math.cos(a),y+r*Math.sin(a)])}};
  arc(1.45,.62,.29,Math.PI/2,-.75);arc(1.0,.31,.29,-.75,-Math.PI/2);arc(-1.0,.31,.29,-Math.PI/2,-Math.PI+.75);arc(-1.45,.62,.29,-Math.PI+.75,-Math.PI*1.5);cam.push(cam[0]);
  const L=[0];for(let i=1;i<cam.length;i++)L.push(L[i-1]+Math.hypot(cam[i][0]-cam[i-1][0],cam[i][1]-cam[i-1][1]));
  const n=46,le=[];for(let i=0;i<n;i++){const e=malha(cx(.135,.06,.56,.02),i%1?ESC:'#4a4640',0,0,z,g);malha(cx(.05,.05,.5,.015),'#5d584f',0,.045,0,e);le.push(e)}g.elos.push({cam,L,le,tot:L[L.length-1]})}
 g.anda=d=>{for(const q of g.elos)q.le.forEach((e,i)=>{let s=((i/q.le.length*q.tot+d)%q.tot+q.tot)%q.tot,k=1;while(q.L[k]<s)k++;const a=q.cam[k-1],b=q.cam[k],u=(s-q.L[k-1])/(q.L[k]-q.L[k-1]||1);e.position.x=a[0]+(b[0]-a[0])*u;e.position.y=a[1]+(b[1]-a[1])*u;e.rotation.z=Math.atan2(b[1]-a[1],b[0]-a[0])+Math.PI});for(const[w,r]of g.rodas)w.rotation.y=-d/r};
 // torre
 const t=new T.Group();t.position.set(-.1,1.3,0);g.add(t);g.torre=t;malha(cil(.62,.1,32),VE,0,.03,0,t);
 const ts=new T.Shape();[[-.92,-.36],[-.98,.1],[-.7,.46],[.35,.5],[.86,.2],[.86,-.22],[.5,-.48],[-.6,-.5]].forEach(([x,y],i)=>i?ts.lineTo(x,y):ts.moveTo(x,y));
 const tb=new T.CylinderGeometry(.78,1.0,.56,10,1);tb.scale(1.0,1,.72);const tm=malha(tb,V,0,.36,0,t);
 malha(cx(.42,.34,.8,.08),V,-.92,.38,0,t);const man=malha(new T.SphereGeometry(.33,24,18),VC,.82,.36,0,t);man.scale.set(.8,.9,1.1);
 const can=new T.Group();can.position.set(.95,.38,0);t.add(can);g.cano=can;const deit=(r,h,c,x,r2)=>{const m=malha(cil(r,h,24,r2),c,x,0,0,can);m.rotation.z=-Math.PI/2;return m};
 deit(.27,.16,VE,.08);deit(.17,.42,V,.34);deit(.13,.7,V,.88);deit(.11,.6,VC,1.45);const bf=malha(cx(.26,.24,.3,.03),V,1.84,0,0,can);malha(cx(.1,.13,.34,.02),ESC,1.84,0,0,can);
 malha(cil(.36,.08,28),VC,-.22,.68,0,t);const tp=malha(cil(.36,.06,28),V,-.62,.98,0,t);tp.rotation.z=1.25;
  const an=malha(cil(.012,.9),ESC,-.95,1.0,.28,t);an.rotation.z=.12;
 const r=robo(L);r.position.set(-.22,1.3,0);t.add(r);g.robo=r;malha(cil(.2,.35,20,.26),'#b9b4a3',-.22,.82,0,t);for(const s of[-1,1]){const b=malha(new T.CapsuleGeometry(.06,.26,6,12),'#8f8b80',.02,.78,s*.22,t);b.rotation.z=1.2}
 // escapamentos, farol, detalhes
 for(const s of[-.18,.18]){const e=malha(cil(.085,.5),ACO,-1.62,1.2,s,g);e.rotation.z=.25;malha(cil(.1,.05),ESC,-1.69,1.46,s,g)}
 for(const s of[-1,1]){const f=malha(cil(.11,.12),'#fff1b8',1.32,1.05,s*.45,g);f.rotation.z=-1.2;const c=malha(cil(.12,.55),VC,-.75,1.22,s*.52,g);c.rotation.z=Math.PI/2}
 malha(cx(.7,.03,.7,.01),VC,.75,1.12,0,g).rotation.z=-.56;
 return g}
export function boneco(L=LOOK){const g=new T.Group(),c=new T.Group();g.add(c);g.corpo=c;const h=robo(L);h.scale.setScalar(1.12);h.position.y=1.42;c.add(h);g.cabeca=h;
 const t=malha(new T.SphereGeometry(.29,28,20),L.cor,0,.73,0,c);t.scale.set(.86,1,1);malha(cil(.1,.12),ESC,0,1.0,0,c);const pe=malha(cx(.05,.15,.2,.02),L.olho,.245,.78,0,c);pe.rotation.z=.12;const ci=malha(cil(.235,.09,28),L.det,0,.53,0,c);
 if(L.extra==1){const k=malha(new T.TorusGeometry(.2,.075,12,28),'#e0442f',0,.99,0,c);k.rotation.x=Math.PI/2;const p=malha(cx(.05,.4,.16,.02),'#e0442f',-.27,.8,.1,c);p.rotation.z=-.25}
 if(L.extra==2){malha(cx(.24,.44,.42,.07),'#c8922f',-.33,.76,0,c);for(const s of[-1,1]){malha(cil(.07,.3),ACO,-.36,.5,s*.12,c);malha(new T.ConeGeometry(.08,.16,14),'#ff8a2a',-.36,.28,s*.12,c).rotation.x=Math.PI}}
 if(L.extra==3){const k=malha(cx(.03,.72,.62,.015),'#7a3fc4',-.3,.62,0,c);k.rotation.z=-.22}
 g.pernas=[];g.bracos=[];for(const s of[-1,1]){const l=new T.Group();l.position.set(0,.5,s*.13);g.add(l);malha(cil(.06,.3),ESC,0,-.17,0,l);malha(cx(.32,.15,.22,.06),L.det,.05,-.4,0,l);g.pernas.push(l);const b=new T.Group();b.position.set(0,.88,s*.29);c.add(b);malha(new T.SphereGeometry(.09,16,12),L.det,0,0,0,b);malha(cil(.055,.3),L.cor,0,-.18,0,b);malha(new T.SphereGeometry(.09,16,12),ESC,0,-.37,0,b);g.bracos.push(b)}
 return g}
// ---------- palco: cor + traço a tinta
export class Palco{constructor(w,h,ppm,pitch=32){this.w=w;this.h=h;const r=this.r=new T.WebGLRenderer({alpha:true,antialias:false,preserveDrawingBuffer:true});r.setSize(w,h,false);r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;r.outputColorSpace=T.LinearSRGBColorSpace;T.ColorManagement.enabled=false;
 this.s=new T.Scene();this.l=new T.DirectionalLight('#fff4dc',2.5);this.l.position.set(-3,8,5);this.l.castShadow=true;this.l.shadow.mapSize.set(1024,1024);const q=this.l.shadow.camera;q.left=q.bottom=-4;q.right=q.top=4;this.l.shadow.bias=-.002;this.l.shadow.normalBias=.03;this.s.add(this.l,new T.AmbientLight('#b9c4e0',1.15));
 this.ppm=ppm;const a=w/2/ppm,b=h/2/ppm;this.c=new T.OrthographicCamera(-a,a,b,-b,.1,60);const p=pitch*Math.PI/180;this.c.position.set(0,Math.sin(p)*20,Math.cos(p)*20);this.c.lookAt(0,0,0);
 const o={type:T.UnsignedByteType,minFilter:T.NearestFilter,magFilter:T.NearestFilter};this.A=new T.WebGLRenderTarget(w,h,{...o,minFilter:T.LinearFilter,magFilter:T.LinearFilter});this.B=new T.WebGLRenderTarget(w,h,o);this.N=new T.WebGLRenderTarget(w,h,o);this.nm=new T.MeshNormalMaterial();
 this.q=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({transparent:true,uniforms:{a:{value:this.A.texture},b:{value:this.B.texture},n:{value:this.N.texture},p:{value:new T.Vector2(1/w,1/h)},g:{value:2.6}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`varying vec2 u;uniform sampler2D a,b,n;uniform vec2 p;uniform float g;
 void main(){vec4 c=texture2D(a,u);vec4 i=texture2D(b,u);vec3 m=texture2D(n,u).xyz;float e=0.,f=0.,al=i.a;for(int k=0;k<12;k++){float t=float(k)*.5236;vec2 d=vec2(cos(t),sin(t))*p*g;vec4 j=texture2D(b,u+d*(i.a<.5||texture2D(b,u+d*1.6).a<.5?1.6:.75));al=max(al,j.a);if(abs(j.a-i.a)>.5)f=1.;if(distance(j.rgb,i.rgb)>.02)e=1.;if(distance(texture2D(n,u+d*.5).xyz,m)>.55)e=max(e,.6);}
 float k=max(e*.92,f);gl_FragColor=vec4(mix(c.rgb/max(c.a,.001),vec3(.16,.10,.07),k),al);if(al<.5)gl_FragColor=vec4(0.);else gl_FragColor.rgb*=gl_FragColor.a;}`}));this.qs=new T.Scene();this.qs.add(this.q);this.qc=new T.Camera()}
 foto(obj){this.s.add(obj);const r=this.r;r.setClearColor(0,0);r.setRenderTarget(this.A);r.clear();r.render(this.s,this.c);const g=[];obj.traverse(m=>{if(m.isMesh){g.push([m,m.material]);m.material=m.userData.id}});r.setRenderTarget(this.B);r.clear();r.shadowMap.autoUpdate=false;r.render(this.s,this.c);this.s.overrideMaterial=this.nm;r.setRenderTarget(this.N);r.clear();r.render(this.s,this.c);this.s.overrideMaterial=null;r.shadowMap.autoUpdate=true;for(const[m,k]of g)m.material=k;r.setRenderTarget(null);r.clear();r.render(this.qs,this.qc);this.s.remove(obj);return r.domElement}}
