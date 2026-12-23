// ============================================================================
// DESENHO EM PARTES dos drones Coruja e Abelha (v0.12.0), no mesmo sistema do
// Beija-flor (src/engine/arte-aereos.js): peças paradas pré-desenhadas uma vez
// (volume com 3 tons, contorno, cache no atlas) e, por quadro, só o que se mexe:
//   Coruja — asas batendo (uma peça girada), olhos que seguem a mira, chama dos
//            jatinhos tremendo e o canhão-luneta girando para a mira;
//   Abelha — 3 hélices girando, olhos que seguem a mira e o bico de cura girando.
// Escolha do desenho: aparencia.desenho na ficha ('coruja', 'abelha'; sem ele, Beija-flor).
// Cores e tamanhos: bloco "aparencia" das fichas (data/suportes/).
// Medidas em metros, x para a frente (para onde o drone olha), y para cima.
// ============================================================================
import { guardarPecas, peca, desenharPeca, sombreado, retArred, circulo, contorno } from './arte-veiculo.js';
import { ArteDrone } from './arte-aereos.js';
import { ArteDronePintado } from './arte-drone-pintado.js';

const ESP = 0.06;   // espessura do contorno (metros)

function traco(g, larg, cor) {
  g.lineWidth = larg + ESP * 2; g.strokeStyle = contorno(); g.stroke();
  g.lineWidth = larg; g.strokeStyle = cor; g.stroke();
}

// ----------------------------------------------------------------- CORUJA
// v0.12.1: de FRENTE (3/4), como a vitrine — na v0.12.0, de perfil, parecia um gato. O que faz
// ler "coruja" no tamanho de jogo: cabeça larga e redonda, DISCO FACIAL claro com dois olhos
// grandes âmbar, BICO curvo escuro bem no meio, tufos CURTOS e largos, asas abertas para cima.
// Medidas em t (tamanho da ficha); centro do corpo em 0,0.
const OLHOS_CORUJA = [[-0.2, 0.56], [0.44, 0.56]];   // centros dos olhos (x, y)
class ArteCoruja extends ArteDrone {
  // asas abertas e luneta embaixo (ver ArteDrone.extensao)
  get extensao() { const t = this.t; return { hw: t * 2.0, cima: t * 1.5, baixo: t * 1.4 }; }

  // asa (pivô no ombro = 0,0), aberta para -x: penas de metal creme com pontas marrons
  get pecaAsa() {
    const a = this.ap, t = this.t;
    return peca(this.chave + 'asa', { x0: -t * 1.6, y0: -t * 0.55, x1: t * 0.3, y1: t * 0.75 }, (g) => {
      const penas = [[-1.5, 0.55], [-1.5, 0.22], [-1.35, -0.1], [-1.05, -0.38]];
      for (let i = 0; i < penas.length; i++) {
        const [px, py] = penas[i];
        const pena = (gg) => {
          gg.beginPath();
          gg.moveTo(-t * 0.15, t * 0.16);
          gg.quadraticCurveTo(px * t * 0.5, (py + 0.2) * t, px * t, py * t);
          gg.quadraticCurveTo(px * t * 0.55, (py - 0.22) * t, -t * 0.1, -t * 0.12);
          gg.closePath();
        };
        sombreado(g, pena, a.corPena, '#f4ead2', a.corCremeEscuro, (py - 0.2) * t, (py + 0.25) * t, ESP * 0.8, 0.3, 0.25);
        g.save(); pena(g); g.clip();
        g.fillStyle = a.corPenaPonta;
        g.beginPath(); g.arc(px * t, py * t, t * 0.36, 0, Math.PI * 2); g.fill();
        g.restore();
        pena(g); g.lineWidth = ESP * 0.8; g.strokeStyle = contorno(); g.stroke();
      }
      // braço da asa (marrom) com parafuso de latão
      sombreado(g, (gg) => retArred(gg, -t * 0.6, -t * 0.1, t * 0.78, t * 0.26, t * 0.11), a.corCorpo, a.corClaro, a.corEscuro, -t * 0.1, t * 0.16, ESP);
      circulo(g, 0, t * 0.03, t * 0.12, a.corLatao, ESP * 0.8);
    });
  }

  get pecaCorpo() {
    const a = this.ap, t = this.t;
    return peca(this.chave + 'corpo', { x0: -t * 1.15, y0: -t * 1.4, x1: t * 1.35, y1: t * 1.5 }, (g) => {
      g.lineCap = 'round'; g.lineJoin = 'round';
      // pés com garras (seguram a luneta)
      for (const fx of [-0.12, 0.34]) {
        g.beginPath(); g.moveTo(fx * t, -t * 0.62); g.lineTo(fx * t, -t * 0.98); traco(g, t * 0.12, '#8e8a86');
        for (const d of [-0.15, 0, 0.15]) { g.beginPath(); g.moveTo(fx * t, -t * 0.98); g.quadraticCurveTo((fx + d * 1.3) * t, -t * 1.12, (fx + d * 1.5) * t, -t * 1.24); traco(g, t * 0.06, '#b9b4ae'); }
      }
      // bocais dos jatinhos (embaixo dos ombros)
      for (const jx of [-0.72, 0.92]) {
        sombreado(g, (gg) => retArred(gg, (jx - 0.17) * t, -t * 0.32, t * 0.34, t * 0.42, t * 0.1), a.corCorpo, a.corClaro, a.corEscuro, -t * 0.32, t * 0.1, ESP);
        sombreado(g, (gg) => retArred(gg, (jx - 0.19) * t, -t * 0.42, t * 0.38, t * 0.13, t * 0.05), a.corLatao, '#f3d27a', a.corLataoEscuro, -t * 0.42, -t * 0.29, ESP * 0.8);
      }
      // corpo: redondo e gordinho
      const corpo = (gg) => { gg.beginPath(); gg.ellipse(t * 0.12, -t * 0.18, t * 0.78, t * 0.66, 0, 0, Math.PI * 2); };
      sombreado(g, corpo, a.corCorpo, a.corClaro, a.corEscuro, -t * 0.84, t * 0.48, ESP, 0.22, 0.3);
      g.save(); corpo(g); g.clip();
      // peito creme
      sombreado(g, (gg) => { gg.beginPath(); gg.ellipse(t * 0.12, -t * 0.42, t * 0.52, t * 0.5, 0, 0, Math.PI * 2); }, a.corCreme, '#fbf4e2', a.corCremeEscuro, -t * 0.92, t * 0.08, ESP * 0.8);
      // placa dourada no alto do peito (escudo de latão)
      sombreado(g, (gg) => { gg.beginPath(); gg.moveTo(-t * 0.42, t * 0.06); gg.lineTo(t * 0.66, t * 0.06); gg.lineTo(t * 0.54, -t * 0.14); gg.lineTo(t * 0.12, -t * 0.3); gg.lineTo(-t * 0.3, -t * 0.14); gg.closePath(); },
        a.corLatao, '#f3d27a', a.corLataoEscuro, -t * 0.3, t * 0.06, ESP * 0.8);
      for (const rx of [-0.22, 0.12, 0.46]) circulo(g, rx * t, -t * 0.04, t * 0.035, a.corLataoEscuro, 0);
      g.restore();
      // tufos CURTOS e largos (penas, não orelhas): base larga, ponta baixa e arredondada
      for (const [b0, b1, px, py] of [[-0.62, -0.12, -0.6, 1.3], [0.36, 0.86, 0.88, 1.3]]) {
        g.beginPath(); g.moveTo(b0 * t, t * 1.0); g.quadraticCurveTo(px * t, t * 1.16, px * t, py * t);
        g.quadraticCurveTo((b0 + b1) / 2 * t, t * 1.24, b1 * t, t * 1.12); g.closePath();
        g.fillStyle = a.corEscuro; g.fill(); g.lineWidth = ESP; g.strokeStyle = contorno(); g.stroke();
      }
      // cabeça larga e redonda
      const cab = (gg) => { gg.beginPath(); gg.ellipse(t * 0.12, t * 0.6, t * 0.84, t * 0.66, 0, 0, Math.PI * 2); };
      sombreado(g, cab, a.corCorpo, a.corClaro, a.corEscuro, -t * 0.06, t * 1.26, ESP, 0.25, 0.25);
      // DISCO FACIAL claro: dois círculos + a ponta de baixo (coração). Primeiro o contorno grosso
      // de todas as partes, depois cada parte preenchida (assim só sobra o contorno de fora).
      const partes = [
        ...OLHOS_CORUJA.map(([ex, ey]) => (gg) => { gg.beginPath(); gg.arc(ex * t, ey * t, t * 0.37, 0, Math.PI * 2); }),
        (gg) => { gg.beginPath(); gg.moveTo(-t * 0.44, t * 0.46); gg.lineTo(t * 0.68, t * 0.46); gg.lineTo(t * 0.12, -t * 0.04); gg.closePath(); }
      ];
      g.lineWidth = ESP * 2; g.strokeStyle = contorno();
      for (const f of partes) { f(g); g.stroke(); }
      // (contorno quase zero: com 0 o canvas mantém a espessura anterior e o traço cobriria o disco)
      for (const f of partes) sombreado(g, f, a.corCreme, '#fdf8ea', a.corCremeEscuro, -t * 0.04, t * 0.93, 0.001, 0.3, 0.2);
      // aro de latão em volta de cada olho (lente) e fundo escuro
      for (const [ex, ey] of OLHOS_CORUJA) circulo(g, ex * t, ey * t, t * 0.27, a.corLatao, ESP * 0.9);
      // BICO curvo, bem no meio, descendo entre os olhos
      g.beginPath();
      g.moveTo(-t * 0.0, t * 0.5); g.quadraticCurveTo(t * 0.12, t * 0.6, t * 0.24, t * 0.5);
      g.quadraticCurveTo(t * 0.23, t * 0.22, t * 0.1, t * 0.06);
      g.quadraticCurveTo(t * 0.06, t * 0.22, -t * 0.0, t * 0.5); g.closePath();
      g.fillStyle = a.corBico; g.fill(); g.lineWidth = ESP; g.strokeStyle = contorno(); g.stroke();
      g.fillStyle = 'rgba(255,255,255,0.4)'; g.beginPath(); g.ellipse(t * 0.07, t * 0.4, t * 0.03, t * 0.08, 0, 0, Math.PI * 2); g.fill();
    });
  }

  // canhão-luneta de latão (pivô = garras): cano escuro, mira em cima e lente âmbar na ponta
  get pecaArma() {
    const a = this.ap, t = this.t;
    return peca(this.chave + 'arma', { x0: -t * 0.35, y0: -t * 0.3, x1: t * 1.35, y1: t * 0.4 }, (g) => {
      sombreado(g, (gg) => retArred(gg, -t * 0.3, -t * 0.13, t * 0.6, t * 0.26, t * 0.08), a.corLatao, '#f3d27a', a.corLataoEscuro, -t * 0.13, t * 0.13, ESP * 0.9);
      sombreado(g, (gg) => retArred(gg, t * 0.28, -t * 0.12, t * 0.72, t * 0.24, t * 0.04), a.corCano, '#6d7076', '#24262a', -t * 0.12, t * 0.12, ESP * 0.9);
      sombreado(g, (gg) => retArred(gg, -t * 0.12, t * 0.15, t * 0.5, t * 0.13, t * 0.05), a.corLatao, '#f3d27a', a.corLataoEscuro, t * 0.15, t * 0.28, ESP * 0.7);
      sombreado(g, (gg) => retArred(gg, t * 0.95, -t * 0.22, t * 0.2, t * 0.44, t * 0.06), a.corLatao, '#f3d27a', a.corLataoEscuro, -t * 0.22, t * 0.22, ESP * 0.9);
      g.beginPath(); g.ellipse(t * 1.17, 0, t * 0.08, t * 0.19, 0, 0, Math.PI * 2);
      g.fillStyle = a.corLente; g.fill(); g.lineWidth = ESP * 0.7; g.strokeStyle = contorno(); g.stroke();
      g.fillStyle = 'rgba(255,255,255,0.7)'; g.beginPath(); g.ellipse(t * 1.17, t * 0.07, t * 0.03, t * 0.06, 0, 0, Math.PI * 2); g.fill();
    });
  }

  // chama do jatinho (para baixo), desenhada uma vez e esticada por quadro
  get pecaChama() {
    const a = this.ap, t = this.t;
    return peca(this.chave + 'chama', { x0: -t * 0.22, y0: -t * 0.7, x1: t * 0.22, y1: 0 }, (g) => {
      g.beginPath(); g.moveTo(-t * 0.17, 0); g.quadraticCurveTo(-t * 0.15, -t * 0.4, 0, -t * 0.68); g.quadraticCurveTo(t * 0.15, -t * 0.4, t * 0.17, 0); g.closePath();
      g.fillStyle = '#ff9f2a'; g.fill();
      g.beginPath(); g.moveTo(-t * 0.1, 0); g.quadraticCurveTo(-t * 0.08, -t * 0.25, 0, -t * 0.42); g.quadraticCurveTo(t * 0.08, -t * 0.25, t * 0.1, 0); g.closePath();
      g.fillStyle = a.corJato; g.fill();
      g.beginPath(); g.ellipse(0, -t * 0.06, t * 0.05, t * 0.1, 0, 0, Math.PI * 2); g.fillStyle = '#fffbe6'; g.fill();
    });
  }

  desenhar(ctx, d, x, y, tempo, escala) {
    const a = this.ap, t = this.t, lado = this.lado;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(this.inclina);
    if (escala !== 1) ctx.scale(escala, escala);
    const angLocal = d.angulo - this.inclina;
    ctx.save();
    ctx.scale(lado, 1);
    const bate = Math.sin(tempo * (a.batidaAsas || 7) * Math.PI * 2);
    // asas abertas para cima, uma de cada lado (a de trás espelhada), batendo
    desenharPeca(ctx, this.pecaAsa, -t * 0.55, t * 0.08, -0.5 + bate * 0.35, null);
    ctx.save(); ctx.translate(t * 0.8, t * 0.08); ctx.scale(-1, 1);
    desenharPeca(ctx, this.pecaAsa, 0, 0, -0.5 + bate * 0.35, null);
    ctx.restore();
    desenharPeca(ctx, this.pecaCorpo, 0, 0, 0, null);
    // chamas dos jatinhos tremendo
    const k = 1.05 + 0.3 * Math.sin(tempo * 37) + 0.12 * Math.sin(tempo * 23);
    for (const jx of [-0.72, 0.92]) { ctx.save(); ctx.translate(jx * t, -t * 0.42); ctx.scale(1, k); desenharPeca(ctx, this.pecaChama, 0, 0, 0, null); ctx.restore(); }
    // olhos âmbar grandes: a pupila anda para onde a mira aponta
    const ox = Math.cos(angLocal) * lado * t * 0.06, oy = Math.sin(angLocal) * t * 0.06;
    for (const [ex, ey] of OLHOS_CORUJA) {
      circulo(ctx, ex * t, ey * t, t * 0.22, a.corOlho, ESP * 0.6);
      circulo(ctx, ex * t + ox, ey * t + oy, t * 0.11, a.corPupila, 0);
      circulo(ctx, ex * t + ox - t * 0.04, ey * t + oy + t * 0.05, t * 0.045, '#ffffff', 0);
    }
    ctx.restore();
    // canhão-luneta nas garras, girando para a mira (sem espelho)
    this.desenharArma(ctx, lado, angLocal);
    ctx.restore();
  }
}

// ----------------------------------------------------------------- ABELHA
// hélice vista de lado. v0.12.1: cada rotor tem o seu disco de giro (borrão claro e transparente),
// a pá que gira e um cubo por cima — na v0.12.0 as três se encostavam e pareciam uma barra só.
function helice(ctx, x, y, raio, tempo, vel, cor) {
  const c = Math.cos(tempo * vel);
  const w = Math.abs(c) * raio + raio * 0.12;
  const alto = Math.min(raio * 0.2, 0.09);
  // borrão do giro
  ctx.globalAlpha = 0.28;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.ellipse(x, y, raio * 1.05, alto, 0, 0, Math.PI * 2); ctx.fill();
  ctx.globalAlpha = 0.55;
  ctx.strokeStyle = contorno();
  ctx.lineWidth = 0.03;
  ctx.beginPath(); ctx.ellipse(x, y, raio * 1.05, alto, 0, Math.PI * 0.1, Math.PI * 0.9); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(x, y, raio * 1.05, alto, 0, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
  ctx.globalAlpha = 1;
  // pá
  ctx.fillStyle = cor;
  ctx.beginPath(); ctx.ellipse(x + c * raio * 0.08, y, w, Math.min(raio * 0.07, 0.05) + 0.02, 0, 0, Math.PI * 2); ctx.fill();
  ctx.lineWidth = ESP * 0.8; ctx.strokeStyle = contorno(); ctx.stroke();
  // cubo
  circulo(ctx, x, y + 0.02, Math.max(raio * 0.16, 0.04), cor, ESP * 0.7);
}

// x, y, raio (x tamanho), giro. Separadas: um vão entre cada disco; a do meio mais alta.
const HELICES_ABELHA = [[-0.88, 1.36, 0.44, 41], [0.08, 1.66, 0.36, 47], [1.0, 1.36, 0.44, 44]];

class ArteAbelha extends ArteDrone {
  // ferrão atrás, hélices em cima (ver ArteDrone.extensao)
  get extensao() { const t = this.t; return { hw: t * 1.8, cima: t * 1.85, baixo: t * 1.2 }; }

  get pecaCorpo() {
    const a = this.ap, t = this.t;
    return peca(this.chave + 'corpo', { x0: -t * 1.75, y0: -t * 1.0, x1: t * 1.35, y1: t * 1.85 }, (g) => {
      g.lineCap = 'round';
      // braços das hélices (atrás do corpo) e cubos
      for (const [hx, hy] of HELICES_ABELHA) {
        g.beginPath(); g.moveTo(hx * t * 0.6, t * 0.5); g.lineTo(hx * t, (hy - 0.18) * t); traco(g, t * 0.1, a.corMetal);
        sombreado(g, (gg) => retArred(gg, hx * t - t * 0.12, (hy - 0.3) * t, t * 0.24, t * 0.24, t * 0.06), a.corCorpo, a.corClaro, a.corEscuro, (hy - 0.3) * t, (hy - 0.06) * t, ESP * 0.8);
      }
      // aletas da cauda e ferrão
      for (const s of [-1, 1]) {
        g.beginPath(); g.moveTo(-t * 1.0, s * t * 0.2); g.lineTo(-t * 1.45, s * t * 0.72); g.lineTo(-t * 1.25, s * t * 0.25); g.closePath();
        g.fillStyle = a.corCorpo; g.fill(); g.lineWidth = ESP; g.strokeStyle = contorno(); g.stroke();
      }
      sombreado(g, (gg) => { gg.beginPath(); gg.moveTo(-t * 1.05, -t * 0.28); gg.lineTo(-t * 1.68, 0); gg.lineTo(-t * 1.05, t * 0.28); gg.closePath(); },
        a.corListra, '#5a5550', '#1e1b18', -t * 0.28, t * 0.28, ESP);
      // corpo-ovo amarelo com listras pretas
      const ovo = (gg) => { gg.beginPath(); gg.ellipse(0, 0, t * 1.15, t * 0.86, 0, 0, Math.PI * 2); };
      sombreado(g, ovo, a.corCorpo, a.corClaro, a.corEscuro, -t * 0.86, t * 0.86, ESP, 0.24, 0.28);
      g.save(); ovo(g); g.clip();
      for (const [sx, sw] of [[-0.82, 0.24], [-0.36, 0.26]]) {
        sombreado(g, (gg) => { gg.beginPath(); gg.ellipse((sx + sw / 2) * t, 0, sw / 2 * t, t * 0.95, 0, 0, Math.PI * 2); }, a.corListra, '#55504a', '#1e1b18', -t * 0.86, t * 0.86, 0, 0.24, 0.28);
      }
      // portinha das mini-abelhas
      sombreado(g, (gg) => retArred(gg, -t * 0.12, -t * 0.35, t * 0.32, t * 0.36, t * 0.05), '#3a3530', '#4d4842', '#24201c', -t * 0.35, t * 0.01, ESP * 0.7);
      g.fillStyle = a.corClaro; g.fillRect(-t * 0.16, t * 0.02, t * 0.4, t * 0.06);
      g.restore();
      ovo(g); g.lineWidth = ESP; g.strokeStyle = contorno(); g.stroke();
      // rosto creme
      const rosto = (gg) => { gg.beginPath(); gg.ellipse(t * 0.6, t * 0.02, t * 0.56, t * 0.6, 0, 0, Math.PI * 2); };
      sombreado(g, rosto, a.corCreme, '#fdf6e6', a.corCremeEscuro, -t * 0.53, t * 0.57, ESP * 0.9, 0.25, 0.25);
      // friso amarelo em volta do rosto (capacete)
      g.beginPath(); g.ellipse(t * 0.6, t * 0.02, t * 0.56, t * 0.6, 0, Math.PI * 0.55, Math.PI * 1.45);
      g.lineWidth = t * 0.07; g.strokeStyle = a.corEscuro; g.stroke();
      // sorriso
      g.beginPath(); g.arc(t * 0.7, -t * 0.12, t * 0.2, Math.PI * 0.15, Math.PI * 0.85);
      g.lineWidth = ESP * 0.9; g.strokeStyle = contorno(); g.stroke();
      // fundos dos olhos (o brilho vem por quadro)
      circulo(g, t * 0.46, t * 0.18, t * 0.2, a.corMetalEscuro, ESP * 0.7);
      circulo(g, t * 0.88, t * 0.18, t * 0.18, a.corMetalEscuro, ESP * 0.7);
      // antenas com bolinhas
      for (const [x0, x1, y1] of [[0.35, 0.55, 1.35], [0.62, 1.0, 1.22]]) {
        g.beginPath(); g.moveTo(x0 * t, t * 0.52); g.quadraticCurveTo(x0 * t, y1 * t, x1 * t, y1 * t); traco(g, t * 0.05, a.corMetal);
        circulo(g, x1 * t, y1 * t, t * 0.1, a.corCorpo, ESP * 0.8);
      }
    });
  }

  // bico de cura (pivô embaixo do corpo): tubo cinza com a ponta verde
  get pecaArma() {
    const a = this.ap, t = this.t;
    return peca(this.chave + 'arma', { x0: -t * 0.3, y0: -t * 0.22, x1: t * 1.05, y1: t * 0.22 }, (g) => {
      sombreado(g, (gg) => retArred(gg, -t * 0.25, -t * 0.12, t * 0.5, t * 0.24, t * 0.07), a.corCorpo, a.corClaro, a.corEscuro, -t * 0.12, t * 0.12, ESP * 0.9);
      sombreado(g, (gg) => retArred(gg, t * 0.2, -t * 0.09, t * 0.6, t * 0.18, t * 0.04), a.corMetal, '#c9d0d6', a.corMetalEscuro, -t * 0.09, t * 0.09, ESP * 0.9);
      sombreado(g, (gg) => retArred(gg, t * 0.74, -t * 0.15, t * 0.2, t * 0.3, t * 0.06), a.corMetal, '#c9d0d6', a.corMetalEscuro, -t * 0.15, t * 0.15, ESP * 0.9);
      g.beginPath(); g.ellipse(t * 0.95, 0, t * 0.06, t * 0.12, 0, 0, Math.PI * 2);
      g.fillStyle = a.corBico; g.fill(); g.lineWidth = ESP * 0.6; g.strokeStyle = contorno(); g.stroke();
      g.fillStyle = 'rgba(255,255,255,0.75)'; g.beginPath(); g.ellipse(t * 0.95, t * 0.03, t * 0.025, t * 0.05, 0, 0, Math.PI * 2); g.fill();
    });
  }

  desenhar(ctx, d, x, y, tempo, escala) {
    const a = this.ap, t = this.t, lado = this.lado;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(this.inclina);
    if (escala !== 1) ctx.scale(escala, escala);
    const angLocal = d.angulo - this.inclina;
    ctx.scale(lado, 1);
    desenharPeca(ctx, this.pecaCorpo, 0, 0, 0, null);
    for (let i = 0; i < HELICES_ABELHA.length; i++) {
      const [hx, hy, r, vel] = HELICES_ABELHA[i];
      helice(ctx, hx * t, hy * t, r * t, tempo + i * 0.5, vel, a.corHelice);
    }
    // olhos cianos brilhando, deslocados para a mira
    const ox = Math.cos(angLocal) * lado * t * 0.04, oy = Math.sin(angLocal) * t * 0.04;
    for (const [ex, r] of [[0.46, 0.15], [0.88, 0.135]]) {
      circulo(ctx, ex * t + ox, t * 0.18 + oy, r * t, a.corOlho, ESP * 0.4);
      circulo(ctx, ex * t + ox - t * 0.04, t * 0.22 + oy, r * t * 0.35, '#ffffff', 0);
    }
    // v0.18.2: a arma por cima do corpo: mirando para cima, o cano aparece e o tiro não parece sair do rosto
    ctx.scale(lado, 1);
    this.desenharArma(ctx, lado, angLocal);
    ctx.restore();
  }
}

guardarPecas(ArteCoruja);
guardarPecas(ArteAbelha);

const DESENHOS = { coruja: ArteCoruja, abelha: ArteAbelha };
// Desenho do drone pela ficha (aparencia.desenho); sem ele, o do Beija-flor.
function arteDrone(ficha) {
  const C = DESENHOS[ficha.aparencia && ficha.aparencia.desenho] || ArteDrone;
  return new C(ficha);
}

// v0.19.0: DRONE PINTADO (aparencia.modo 'pintado' + aparencia.pintado, gerado pelo script). O desenho
// por código fica de reserva: enquanto a imagem não chega, com aparencia.modo 'codigo' ou com a chave
// "Drones por código" do laboratório.
let DRONES_CODIGO = false;
export function dronesPorCodigo(sim) { DRONES_CODIGO = !!sim; }
export class ArtesDrone {
  constructor(ficha) {
    const ap = ficha.aparencia;
    this.codigo = arteDrone(ficha);
    this.pintado = ap.modo === 'pintado' && ap.pintado ? new ArteDronePintado(ficha) : null;
    this.atual = this.codigo;
  }
  // o desenho em uso agora
  get uso() {
    const a = this.pintado && !DRONES_CODIGO && this.pintado.pronta() ? this.pintado : this.codigo;
    if (a !== this.atual) { a.continuar(this.atual); this.atual = a; }
    return a;
  }
  esperando() { return !!this.pintado && !this.pintado.pronta() && !this.pintado.img.erro; }
}
export const DESENHOS_DRONE = Object.keys(DESENHOS);
