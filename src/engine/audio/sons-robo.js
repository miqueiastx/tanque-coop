// ============================================================================
// SONS DO ROBÔ (v0.42.0): tudo sintetizado, sem arquivo. A voz é um "bip" com vibrato e filtro de vogal; cada tipo de peça
// tem um timbre. Do pacote do robô 3D, ligado aqui à mesa de som do jogo: vale o volume de efeitos das Opções.
//   tocarRobo(mixer, 'cabeca' | 'olho' | 'pad' | 'ades' | 'costas' | 'cor' | 'parte' | 'cutuca' | 'semgrana' | 'surpresa' | 'festa', valor)
// ============================================================================
let C=null,saida;
function montar(c,destino){saida=c.createGain();saida.gain.value=.75;const k=c.createDynamicsCompressor();k.threshold.value=-14;saida.connect(k);k.connect(destino);// salinha
 const n=c.sampleRate*.5|0,b=c.createBuffer(1,n,c.sampleRate),d=b.getChannelData(0);let s=7;for(let i=0;i<n;i++){s=(s*16807)%2147483647;d[i]=(s/1073741823-1)*Math.pow(1-i/n,3.2)}const r=c.createConvolver();r.buffer=b;const g=c.createGain();g.gain.value=.16;saida.connect(r);r.connect(g);g.connect(k)}
export function tocarRobo(mixer,nome,valor){
 if(!mixer||!mixer.ativo()||!SOM[nome])return;
 try{if(C!==mixer.ctx){C=mixer.ctx;montar(C,mixer.grupo('interface'))}SOM[nome](valor)}catch(e){console.warn('Som do robô: '+e)}
}
const nota=n=>440*2**((n-69)/12);
// voz do robô: desliza de f0 para f1; vogal 0 = "u", 1 = "a", 2 = "i"
function voz(t,f0,f1,dur,{v=.3,vog0=0,vog1=1,vib=0}={}){v*=2;const c=C,o=c.createOscillator(),o2=c.createOscillator(),m=c.createGain(),g=c.createGain(),F=[[340,800],[820,1300],[330,2500]];o.type='triangle';o2.type='square';o2.detune.value=6;const s=c.createGain();s.gain.value=.2;
 for(const q of[o,o2]){q.frequency.setValueAtTime(f0,t);q.frequency.exponentialRampToValueAtTime(f1,t+dur*.75)}if(vib){const l=c.createOscillator(),lg=c.createGain();l.frequency.value=13;lg.gain.value=f1*vib;l.connect(lg);lg.connect(o.frequency);lg.connect(o2.frequency);l.start(t);l.stop(t+dur+.1)}
 o.connect(m);o2.connect(s);s.connect(m);for(let i=0;i<2;i++){const b=c.createBiquadFilter();b.type='bandpass';b.Q.value=i?5:3;b.frequency.setValueAtTime(F[vog0][i],t);b.frequency.linearRampToValueAtTime(F[vog1][i],t+dur*.7);const bg=c.createGain();bg.gain.value=i?1.3:1.7;m.connect(b);b.connect(bg);bg.connect(g)}const dir=c.createGain();dir.gain.value=.3;m.connect(dir);dir.connect(g);
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.012);g.gain.setValueAtTime(v,t+dur*.6);g.gain.exponentialRampToValueAtTime(.001,t+dur);g.connect(saida);for(const q of[o,o2]){q.start(t);q.stop(t+dur+.05)}}
// "plop" de bolha
function plop(t,f,v=.45,d=.13){const o=C.createOscillator(),g=C.createGain();o.type='sine';o.frequency.setValueAtTime(f*.5,t);o.frequency.exponentialRampToValueAtTime(f*1.7,t+d*.7);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.006);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(saida);o.start(t);o.stop(t+d+.02)}
// sininho de caixinha de música
function sino(t,f,v=.2,d=.7){for(const[k,a]of[[1,1],[2.76,.35],[5.4,.12]]){const o=C.createOscillator(),g=C.createGain();o.frequency.value=f*k;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v*a,t+.004);g.gain.exponentialRampToValueAtTime(.0005,t+d/k**.5);o.connect(g);g.connect(saida);o.start(t);o.stop(t+d+.05)}}
// mola "boing"
function mola(t,f=220,v=.3){const o=C.createOscillator(),l=C.createOscillator(),lg=C.createGain(),g=C.createGain();o.type='triangle';o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*2.2,t+.32);l.frequency.setValueAtTime(26,t);l.frequency.linearRampToValueAtTime(11,t+.35);lg.gain.value=f*.28;l.connect(lg);lg.connect(o.frequency);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.01);g.gain.exponentialRampToValueAtTime(.001,t+.4);o.connect(g);g.connect(saida);o.start(t);l.start(t);o.stop(t+.45);l.stop(t+.45)}
function pano(t,f0,f1,v=.25,d=.2){const n=C.sampleRate*d|0,b=C.createBuffer(1,n,C.sampleRate),q=b.getChannelData(0);for(let i=0;i<n;i++)q[i]=(Math.random()*2-1)*Math.sin(i/n*Math.PI);const s=C.createBufferSource();s.buffer=b;const f=C.createBiquadFilter();f.type='bandpass';f.Q.value=1.2;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+d);const g=C.createGain();g.gain.value=v;s.connect(f);f.connect(g);g.connect(saida);s.start(t)}
const PENTA=[72,74,76,79,81,84,86,88];let passo=0;
const SOM={
 // troca de peça: cada parte com o seu jeito, subindo ou descendo com a direção
 cabeca(d){const t=C.currentTime;passo=(passo+(d<0?-1:1)+8)%8;plop(t,nota(PENTA[passo]-12));voz(t+.07,nota(PENTA[passo]-3),nota(PENTA[passo]+2),.13,{v:.2,vog0:0,vog1:2})},
 olho(){const t=C.currentTime;sino(t,nota(88),.12,.25);voz(t+.03,nota(76),nota(83),.09,{v:.2,vog0:2,vog1:2});voz(t+.14,nota(83),nota(79),.1,{v:.2,vog0:2,vog1:1})},
 pad(){const t=C.currentTime;pano(t,900,4200,.3,.22);for(let i=0;i<4;i++)plop(t+.05+i*.045,nota(74+i*3),.16,.08)},
 ades(){const t=C.currentTime;plop(t,nota(69),.5,.09);plop(t+.09,nota(81),.35,.07)},
 costas(){const t=C.currentTime;pano(t,500,1900,.22,.16);mola(t+.08,nota(60),.34)},
 cor(i=0){const t=C.currentTime;sino(t,nota(PENTA[i%8]),.34,.4);plop(t,nota(PENTA[i%8]-12),.4,.08)},
 parte(){const t=C.currentTime;voz(t,nota(74),nota(77),.07,{v:.13,vog0:0,vog1:0})},
 cutuca(){const t=C.currentTime,k=Math.random()*3|0;[()=>{voz(t,nota(79),nota(86),.1,{v:.26,vog0:0,vog1:2});voz(t+.12,nota(86),nota(82),.14,{v:.26,vog0:2,vog1:1})},()=>{for(let i=0;i<4;i++)voz(t+i*.075,nota(84-i%2*4),nota(86-i%2*4),.06,{v:.22,vog0:2,vog1:2})},()=>voz(t,nota(72),nota(84),.3,{v:.26,vog0:0,vog1:1,vib:.03})][k]()},
 gira(){const t=C.currentTime;voz(t,nota(67),nota(91),.42,{v:.2,vog0:0,vog1:2,vib:.02})},
 semgrana(){const t=C.currentTime;voz(t,nota(76),nota(71),.2,{v:.26,vog0:1,vog1:0});voz(t+.24,nota(71),nota(63),.36,{v:.26,vog0:1,vog1:0,vib:.03})},
 surpresa(){const t=C.currentTime;for(let i=0;i<7;i++)plop(t+i*.055,nota(64+i*3),.25,.09);voz(t+.42,nota(79),nota(88),.18,{v:.28,vog0:0,vog1:1})},
 // compra: quatro comemorações
 festa(k){const t=C.currentTime;const M=[[[79,.0,.1],[84,.11,.1],[88,.22,.24]],[[76,0,.08],[76,.1,.08],[83,.2,.12],[88,.34,.26]],[[84,0,.12],[88,.13,.12],[84,.26,.1],[91,.37,.28]],[[72,0,.1],[79,.11,.1],[84,.22,.1],[91,.33,.34]]][k%4];
  for(const[n,a,d]of M)voz(t+.06+a,nota(n-1),nota(n+1.5),d,{v:.3,vog0:0,vog1:d>.2?1:2,vib:d>.2?.025:0});[72,76,79,84,88,91].forEach((n,i)=>sino(t+i*.06,nota(n),.13,.9));mola(t,nota(55),.2);for(let i=0;i<6;i++)sino(t+.55+i*.07,nota(96+[0,4,7,3,9,12][i]),.05,.5)}
};
