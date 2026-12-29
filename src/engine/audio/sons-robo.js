// ============================================================================
// SONS DO ROBÔ (v0.42.0; robô de verdade na v0.52.0): tudo sintetizado, sem arquivo. Motorzinho quando ele se mexe, metal quando a
// peça encaixa, bipes em degraus quando ele "fala", e a música da dança. Vale o volume de efeitos das Opções.
//   tocarRobo(mixer, 'cabeca' | 'olho' | 'pad' | 'ades' | 'costas' | 'cor' | 'parte' | 'cutuca' | 'semgrana' | 'surpresa' | 'festa' | 'fala', valor)
//   musicaRobo(mixer) devolve { inicio, parar() }: a música da dança, no compasso de BPM
// ============================================================================
let C=null,saida;
function montar(c,destino){saida=c.createGain();saida.gain.value=.75;const k=c.createDynamicsCompressor();k.threshold.value=-14;saida.connect(k);k.connect(destino);// salinha
 const n=c.sampleRate*.5|0,b=c.createBuffer(1,n,c.sampleRate),d=b.getChannelData(0);let s=7;for(let i=0;i<n;i++){s=(s*16807)%2147483647;d[i]=(s/1073741823-1)*Math.pow(1-i/n,3.2)}const r=c.createConvolver();r.buffer=b;const g=c.createGain();g.gain.value=.16;saida.connect(r);r.connect(g);g.connect(k)}
export function tocarRobo(mixer,nome,valor){
 if(!mixer||!mixer.ativo()||!SOM[nome])return;
 try{if(C!==mixer.ctx){C=mixer.ctx;montar(C,mixer.grupo('interface'))}SOM[nome](valor)}catch(e){console.warn('Som do robô: '+e)}
}
const nota=n=>440*2**((n-69)/12);
// sininho de caixinha de música
function sino(t,f,v=.2,d=.7){for(const[k,a]of[[1,1],[2.76,.35],[5.4,.12]]){const o=C.createOscillator(),g=C.createGain();o.frequency.value=f*k;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v*a,t+.004);g.gain.exponentialRampToValueAtTime(.0005,t+d/k**.5);o.connect(g);g.connect(saida);o.start(t);o.stop(t+d+.05)}}
const PENTA=[72,74,76,79,81,84,86,88];let passo=0;
// ruído curto filtrado: chiado de ar, prato, lata
function chia(t,tipo,f0,f1,v,d,Q=1,dest=saida){const n=Math.max(1,C.sampleRate*d|0),b=C.createBuffer(1,n,C.sampleRate),q=b.getChannelData(0);for(let i=0;i<n;i++)q[i]=Math.random()*2-1;const s=C.createBufferSource();s.buffer=b;const f=C.createBiquadFilter();f.type=tipo;f.Q.value=Q;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+d);const g=C.createGain();g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0008,t+d);s.connect(f);f.connect(g);g.connect(dest);s.start(t)}
// motorzinho: serra grossa com os dentes da engrenagem, sobe, segura e para seco
function servo(t,f0,f1,d,v=.16){const o=C.createOscillator(),o2=C.createOscillator(),l=C.createOscillator(),lg=C.createGain(),am=C.createGain(),b=C.createBiquadFilter(),g=C.createGain();o.type='sawtooth';o2.type='square';o2.detune.value=702;
 for(const q of[o,o2]){q.frequency.setValueAtTime(f0,t);q.frequency.linearRampToValueAtTime(f1,t+d*.35);q.frequency.setValueAtTime(f1,t+d*.8);q.frequency.linearRampToValueAtTime(f0*.8,t+d)}l.type='square';l.frequency.setValueAtTime(38,t);l.frequency.linearRampToValueAtTime(62,t+d*.4);lg.gain.value=.35;am.gain.value=.65;l.connect(lg);lg.connect(am.gain);
 b.type='bandpass';b.Q.value=1.6;b.frequency.setValueAtTime(900,t);b.frequency.linearRampToValueAtTime(2100,t+d*.5);const m=C.createGain();m.gain.value=.4;o.connect(am);o2.connect(m);m.connect(am);am.connect(b);b.connect(g);g.connect(saida);g.gain.setValueAtTime(0,t);v*=3.2;g.gain.linearRampToValueAtTime(v,t+.015);g.gain.setValueAtTime(v,t+d*.85);g.gain.linearRampToValueAtTime(0,t+d);for(const q of[o,o2,l]){q.start(t);q.stop(t+d+.02)}}
// peça de metal encaixando: batida seca e o resto do sino da lata
function metal(t,f=520,v=.3,d=.22){chia(t,'highpass',2600,1500,v*.55,.035);for(const[k,a]of[[1,1],[1.51,.7],[2.32,.5],[3.87,.3]]){const o=C.createOscillator(),g=C.createGain();o.type='triangle';o.frequency.value=f*k;g.gain.setValueAtTime(v*a*.5,t);g.gain.exponentialRampToValueAtTime(.0006,t+d/k**.6);o.connect(g);g.connect(saida);o.start(t);o.stop(t+d+.02)}}
// voz de computador: notas em degraus (nunca deslizam), com um zumbido por baixo. N = [[nota, começo, duração], ...]
function bipes(t,N,v=.2,dest=saida){const o=C.createOscillator(),r=C.createOscillator(),rg=C.createGain(),am=C.createGain(),b=C.createBiquadFilter(),b2=C.createBiquadFilter(),g=C.createGain();o.type='square';r.type='sine';r.frequency.value=74;rg.gain.value=.45;am.gain.value=.55;r.connect(rg);rg.connect(am.gain);b.type='lowpass';b.frequency.value=2600;b.Q.value=2;b2.type='peaking';b2.frequency.value=1250;b2.gain.value=8;b2.Q.value=1.4;
 o.connect(am);am.connect(b);b.connect(b2);b2.connect(g);g.connect(dest);g.gain.value=0;let fim=0;for(const[n,a,d]of N){const x=t+a;o.frequency.setValueAtTime(nota(n),x);g.gain.setValueAtTime(0,x);g.gain.linearRampToValueAtTime(v,x+.006);g.gain.setValueAtTime(v,x+d*.75);g.gain.linearRampToValueAtTime(0,x+d);fim=Math.max(fim,a+d)}for(const q of[o,r]){q.start(t);q.stop(t+fim+.03)}}
// O que ele "diz": poucas falas por humor, sorteadas.
const FALA={
 amou:[[[79,0,.07],[84,.08,.07],[91,.16,.16],[96,.34,.2]],[[84,0,.06],[84,.09,.06],[91,.18,.08],[88,.28,.07],[96,.37,.22]]],
 gostou:[[[79,0,.07],[86,.09,.13]],[[76,0,.06],[79,.07,.06],[84,.14,.12]],[[84,0,.06],[79,.08,.06],[86,.16,.13]]],
 pensa:[[[72,0,.09],[73,.12,.09],[72,.24,.09],[78,.4,.18]],[[76,0,.08],[74,.11,.08],[80,.26,.18]]],
 ri:[[[86,0,.05],[82,.08,.05],[86,.16,.05],[82,.24,.05],[88,.32,.1]],[[91,0,.05],[86,.07,.05],[91,.14,.05],[86,.21,.05],[91,.28,.05],[86,.35,.08]]],
 triste:[[[72,0,.16],[69,.2,.16],[64,.4,.34]]],
 oi:[[[76,0,.09],[83,.11,.09],[79,.22,.18]]]
};
const falar=(t,h,v=.17)=>{const l=FALA[h]||FALA.gostou;bipes(t,l[Math.random()*l.length|0],v)};
export const BPM=116;
// Música da dança (nossa, feita aqui): 16 tempos que se repetem, marcados aos poucos para poder parar na hora.
export function musicaRobo(mixer){
 if(!mixer||!mixer.ativo())return null;
 try{if(C!==mixer.ctx){C=mixer.ctx;montar(C,mixer.grupo('interface'))}}catch(e){return null}
 const g=C.createGain(),T=60/BPM,ini=C.currentTime+.08;g.gain.value=.65;g.connect(saida);let k=0,vivo=true;
 const bumbo=t=>{const o=C.createOscillator(),e=C.createGain();o.frequency.setValueAtTime(150,t);o.frequency.exponentialRampToValueAtTime(46,t+.11);e.gain.setValueAtTime(.62,t);e.gain.exponentialRampToValueAtTime(.001,t+.24);o.connect(e);e.connect(g);o.start(t);o.stop(t+.26)};
 const baixo=(t,n,d)=>{const o=C.createOscillator(),f=C.createBiquadFilter(),e=C.createGain();o.type='sawtooth';o.frequency.value=nota(n);f.type='lowpass';f.Q.value=7;f.frequency.setValueAtTime(1100,t);f.frequency.exponentialRampToValueAtTime(190,t+d);e.gain.setValueAtTime(.26,t);e.gain.setValueAtTime(.26,t+d*.7);e.gain.linearRampToValueAtTime(0,t+d);o.connect(f);f.connect(e);e.connect(g);o.start(t);o.stop(t+d+.01)};
 const acorde=(t,l)=>{for(const n of l){const o=C.createOscillator(),e=C.createGain(),f=C.createBiquadFilter();o.type='sawtooth';o.detune.value=n%2?7:-7;o.frequency.value=nota(n);f.type='lowpass';f.frequency.value=2300;e.gain.setValueAtTime(.05,t);e.gain.exponentialRampToValueAtTime(.001,t+.17);o.connect(f);f.connect(e);e.connect(g);o.start(t);o.stop(t+.19)}};
 const B=[45,45,41,43],A=[[69,72,76],[69,72,76],[65,69,72],[67,71,74]];   // lá menor, fá, sol
 const M=[[[76,0],[79,.5],[81,1],[79,1.5],[76,2.5]],[[76,0],[81,.5],[84,1],[81,2],[79,2.5]],[[77,0],[81,.5],[84,1],[86,2],[84,2.5]],[[83,0],[86,.5],[88,1],[91,2],[88,3]]];
 const compasso=(c,t)=>{const v=c%4;for(let i=0;i<4;i++){bumbo(t+i*T);chia(t+(i+.5)*T,'highpass',8200,7000,.13,.05,1,g);if(i%2)chia(t+i*T,'bandpass',1900,1300,.42,.13,.8,g);acorde(t+(i+.5)*T,A[v]);baixo(t+i*T,B[v]-12,T*.42);baixo(t+(i+.5)*T,B[v],T*.3);baixo(t+(i+.75)*T,B[v],T*.2)}
  chia(t+3.75*T,'highpass',6000,9000,.12,.09,1,g);bipes(t,M[v].map(([n,a])=>[n,a*T,T*.36]),.12,g)};
 const adiante=()=>{if(!vivo)return;while(ini+k*4*T<C.currentTime+1.2){compasso(k,ini+k*4*T);k++}};adiante();const id=setInterval(adiante,250);
 return{inicio:()=>Math.max(0,C.currentTime-ini),parar(){if(!vivo)return;vivo=false;clearInterval(id);const t=C.currentTime;g.gain.cancelScheduledValues(t);g.gain.setValueAtTime(.65,t);g.gain.linearRampToValueAtTime(0,t+.12);setTimeout(()=>g.disconnect(),1800)}}
}
const SOM={
 // troca de peça: motorzinho, o encaixe de cada material e a opinião dele logo depois
 cabeca(d){const t=C.currentTime;passo=(passo+(d<0?-1:1)+8)%8;servo(t,180,d<0?300:420,.17);metal(t+.17,430+passo*28,.3)},
 olho(){const t=C.currentTime;for(let i=0;i<3;i++)metal(t+i*.045,1500+i*260,.09,.06);bipes(t+.15,[[88,0,.04],[93,.05,.04],[98,.1,.06]],.1)},
 pad(){const t=C.currentTime;chia(t,'bandpass',2400,5200,.75,.24,.9);chia(t+.26,'bandpass',3000,5600,.55,.14,.9);servo(t+.05,140,210,.3,.07)},
 ades(){const t=C.currentTime;chia(t,'lowpass',900,300,.5,.05);metal(t+.02,820,.2,.12);bipes(t+.12,[[84,0,.05]],.1)},
 costas(){const t=C.currentTime;servo(t,130,240,.2,.15);chia(t+.18,'highpass',3200,5400,.2,.2);metal(t+.2,300,.34,.3)},
 cor(i=0){const t=C.currentTime;chia(t,'bandpass',2600,4600,.5,.12,1);bipes(t+.05,[[PENTA[i%8]+7,0,.06]],.12)},
 parte(){const t=C.currentTime;servo(t,190,270,.11,.09)},
 fala(h){falar(C.currentTime,h)},
 cutuca(){const t=C.currentTime;metal(t,700,.12,.1);falar(t+.05,'ri')},
 gira(){const t=C.currentTime;servo(t,150,520,.45,.13)},
 semgrana(){const t=C.currentTime;falar(t,'triste',.2);servo(t+.35,260,90,.4,.12)},
 surpresa(){const t=C.currentTime;servo(t,150,620,.42,.13);for(let i=0;i<5;i++)metal(t+.06+i*.075,480+i*130,.14,.09);falar(t+.46,'amou',.18)},
 // compra: fanfarra de robô
 festa(k){const t=C.currentTime;metal(t,360,.35,.35);const M=[[[79,.0,.09],[84,.11,.09],[88,.22,.09],[91,.33,.26]],[[76,0,.07],[76,.1,.07],[83,.2,.1],[88,.34,.28]],[[84,0,.1],[88,.13,.1],[84,.26,.08],[91,.37,.3]],[[72,0,.09],[79,.11,.09],[84,.22,.09],[91,.33,.34]]][k%4];bipes(t+.08,M,.2);[72,76,79,84,88,91].forEach((n,i)=>sino(t+.1+i*.06,nota(n),.09,.8));servo(t+.1,160,480,.5,.08)}
};
