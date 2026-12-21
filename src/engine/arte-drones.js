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

const ESP = 0.06;   // espessura do contorno (metros)

function traco(g, larg, cor) {
  g.lineWidth = larg + ESP * 2; g.strokeStyle = contorno(); g.stroke();
  g.lineWidth = larg; g.strokeStyle = cor; g.stroke();
}

// ----------------------------------------------------------------- CORUJA
class ArteCoruja extends ArteDrone {
  // asa (pivô no ombro = 0,0): leque de penas para trás e para cima, creme com pontas marrons
  get pecaAsa() {
    const a = this.ap, t = this.t;
    return peca(this.chave + 'asa', { x0: -t * 1.9, y0: -t * 0.5, x1: t * 0.35, y1: t * 1.2 }, (g) => {
      const penas = [[-1.75, 0.95], [-1.8, 0.55], [-1.65, 0.15], [-1.35, -0.2]];
      for (let i = 0; i < penas.length; i++) {
        const [px, py] = penas[i];
        const pena = (gg) => {
          gg.beginPath();
          gg.moveTo(-t * 0.1, t * 0.15);
          gg.quadraticCurveTo(px * t * 0.55, (py + 0.25) * t, px * t, py * t);
          gg.quadraticCurveTo(px * t * 0.6, (py - 0.18) * t, -t * 0.05, -t * 0.1);
          gg.closePath();
        };
        sombreado(g, pena, a.corPena, '#f4ead2', a.corCremeEscuro, (py - 0.2) * t, (py + 0.3) * t, ESP * 0.8, 0.3, 0.25);
        // ponta marrom
        g.save(); pena(g); g.clip();
        g.fillStyle = a.corPenaPonta;
        g.beginPath(); g.arc(px * t, py * t, t * 0.42, 0, Math.PI * 2); g.fill();
        g.restore();
        pena(g); g.lineWidth = ESP * 0.8; g.strokeStyle = contorno(); g.stroke();
      }
      // braço mecânico da asa com parafuso
      sombreado(g, (gg) => retArred(gg, -t * 0.55, -t * 0.08, t * 0.75, t * 0.26, t * 0.1), a.corCorpo, a.corClaro, a.corEscuro, -t * 0.08, t * 0.18, ESP);
      circulo(g, 0, t * 0.05, t * 0.13, a.corLatao, ESP * 0.8);
      g.beginPath(); g.moveTo(-t * 0.08, t * 0.05); g.lineTo(t * 0.08, t * 0.05); g.lineWidth = ESP * 0.6; g.strokeStyle = contorno(); g.stroke();
    });
  }

  get pecaCorpo() {
    const a = this.ap, t = this.t;
    return peca(this.chave + 'corpo', { x0: -t * 1.5, y0: -t * 1.45, x1: t * 1.25, y1: t * 1.85 }, (g) => {
      // penas da cauda (atrás, embaixo)
      for (const [x1, y1] of [[-1.3, -1.0], [-1.1, -1.2], [-0.85, -1.3]]) {
        g.beginPath(); g.moveTo(-t * 0.45, -t * 0.55); g.quadraticCurveTo(x1 * t * 0.9, (y1 + 0.35) * t, x1 * t, y1 * t);
        g.quadraticCurveTo(x1 * t * 0.5, (y1 + 0.15) * t, -t * 0.2, -t * 0.75); g.closePath();
        g.fillStyle = a.corPena; g.fill(); g.lineWidth = ESP * 0.8; g.strokeStyle = contorno(); g.stroke();
      }
      // pés com garras (seguram o canhão)
      g.lineCap = 'round';
      for (const fx of [-0.15, 0.3]) {
        g.beginPath(); g.moveTo(fx * t, -t * 0.7); g.lineTo(fx * t, -t * 1.05); traco(g, t * 0.12, '#8e8a86');
        for (const d of [-0.16, 0, 0.16]) { g.beginPath(); g.moveTo(fx * t, -t * 1.05); g.quadraticCurveTo((fx + d * 1.3) * t, -t * 1.2, (fx + d * 1.6) * t, -t * 1.32); traco(g, t * 0.06, '#b9b4ae'); }
      }
      // jatinho do ombro (atrás): bocal de metal com anel de latão
      sombreado(g, (gg) => retArred(gg, -t * 0.98, -t * 0.12, t * 0.42, t * 0.5, t * 0.12), a.corCorpo, a.corClaro, a.corEscuro, -t * 0.12, t * 0.38, ESP);
      sombreado(g, (gg) => retArred(gg, -t * 1.0, -t * 0.22, t * 0.46, t * 0.14, t * 0.05), a.corLatao, '#f3d27a', a.corLataoEscuro, -t * 0.22, -t * 0.08, ESP * 0.8);
      sombreado(g, (gg) => retArred(gg, -t * 0.94, -t * 0.4, t * 0.34, t * 0.2, t * 0.05), '#8d9196', '#c4c8cc', '#5f6368', -t * 0.4, -t * 0.2, ESP * 0.8);
      // corpo: ovo de lata marrom
      const ovo = (gg) => { gg.beginPath(); gg.ellipse(0, -t * 0.05, t * 0.82, t * 0.92, 0, 0, Math.PI * 2); };
      sombreado(g, ovo, a.corCorpo, a.corClaro, a.corEscuro, -t * 0.97, t * 0.87, ESP, 0.22, 0.3);
      // peito creme com friso dourado
      g.save(); ovo(g); g.clip();
      const peito = (gg) => { gg.beginPath(); gg.ellipse(t * 0.28, -t * 0.32, t * 0.55, t * 0.62, 0, 0, Math.PI * 2); };
      sombreado(g, peito, a.corCreme, '#fbf4e2', a.corCremeEscuro, -t * 0.94, t * 0.3, ESP * 0.8);
      g.beginPath(); g.moveTo(-t * 0.25, t * 0.2); g.quadraticCurveTo(t * 0.3, -t * 0.05, t * 0.85, t * 0.25);
      g.lineWidth = t * 0.08; g.strokeStyle = a.corLatao; g.stroke(); g.lineWidth = ESP * 0.5; g.strokeStyle = contorno(); g.stroke();
      // costuras e rebites
      g.strokeStyle = contorno(); g.lineWidth = ESP * 0.5;
      g.beginPath(); g.moveTo(-t * 0.6, t * 0.5); g.quadraticCurveTo(-t * 0.45, -t * 0.2, -t * 0.65, -t * 0.7); g.stroke();
      for (const [rx, ry] of [[-0.45, 0.35], [-0.5, -0.1], [-0.4, -0.5], [0.6, -0.65]]) circulo(g, rx * t, ry * t, t * 0.04, a.corEscuro, ESP * 0.4);
      g.restore();
      // cabeça: redonda, com orelhas
      for (const s of [-1, 1]) {
        const ox = t * (0.05 + s * 0.42);
        g.beginPath(); g.moveTo(ox - t * 0.2, t * 1.25); g.lineTo(ox + s * t * 0.12 + t * 0.02, t * 1.78); g.lineTo(ox + t * 0.22, t * 1.32); g.closePath();
        g.fillStyle = s < 0 ? a.corEscuro : a.corCorpo; g.fill(); g.lineWidth = ESP; g.strokeStyle = contorno(); g.stroke();
      }
      const cab = (gg) => { gg.beginPath(); gg.ellipse(t * 0.12, t * 0.92, t * 0.72, t * 0.62, 0, 0, Math.PI * 2); };
      sombreado(g, cab, a.corCorpo, a.corClaro, a.corEscuro, t * 0.3, t * 1.54, ESP, 0.25, 0.25);
      // disco do rosto creme (dois círculos)
      const rosto = (gg) => { gg.beginPath(); gg.arc(t * 0.2, t * 0.86, t * 0.33, 0, Math.PI * 2); gg.arc(t * 0.66, t * 0.86, t * 0.3, 0, Math.PI * 2); };
      sombreado(g, rosto, a.corCreme, '#fbf4e2', a.corCremeEscuro, t * 0.55, t * 1.19, 0, 0.25, 0.2);
      g.beginPath(); g.arc(t * 0.2, t * 0.86, t * 0.33, 0, Math.PI * 2); g.lineWidth = ESP * 0.7; g.strokeStyle = contorno(); g.stroke();
      g.beginPath(); g.arc(t * 0.66, t * 0.86, t * 0.3, 0, Math.PI * 2); g.stroke();
      // sobrancelhas (penas em "V")
      g.beginPath(); g.moveTo(-t * 0.08, t * 1.22); g.lineTo(t * 0.42, t * 1.1); g.lineTo(t * 0.88, t * 1.2);
      g.lineWidth = t * 0.09; g.strokeStyle = a.corEscuro; g.stroke();
      // bico
      g.beginPath(); g.moveTo(t * 0.36, t * 0.74); g.lineTo(t * 0.5, t * 0.74); g.lineTo(t * 0.44, t * 0.48); g.closePath();
      g.fillStyle = a.corBico; g.fill(); g.lineWidth = ESP * 0.7; g.strokeStyle = contorno(); g.stroke();
      // fundo dos olhos (o olho em si vem por quadro)
      circulo(g, t * 0.2, t * 0.88, t * 0.25, '#fff6dc', ESP * 0.7);
      circulo(g, t * 0.66, t * 0.88, t * 0.23, '#fff6dc', ESP * 0.7);
    });
  }

  // canhão-luneta de latão (pivô = garras): cano escuro, mira em cima e lente âmbar na ponta
  get pecaArma() {
    const a = this.ap, t = this.t;
    return peca(this.chave + 'arma', { x0: -t * 0.35, y0: -t * 0.3, x1: t * 1.35, y1: t * 0.4 }, (g) => {
      sombreado(g, (gg) => retArred(gg, -t * 0.3, -t * 0.13, t * 0.6, t * 0.26, t * 0.08), a.corLatao, '#f3d27a', a.corLataoEscuro, -t * 0.13, t * 0.13, ESP * 0.9);
      sombreado(g, (gg) => retArred(gg, t * 0.28, -t * 0.12, t * 0.72, t * 0.24, t * 0.04), a.corCano, '#6d7076', '#24262a', -t * 0.12, t * 0.12, ESP * 0.9);
      // mira de cima
      sombreado(g, (gg) => retArred(gg, -t * 0.12, t * 0.15, t * 0.5, t * 0.13, t * 0.05), a.corLatao, '#f3d27a', a.corLataoEscuro, t * 0.15, t * 0.28, ESP * 0.7);
      // boca larga de latão com a lente âmbar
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
    // asa de trás (mais escura: por trás do corpo)
    desenharPeca(ctx, this.pecaAsa, -t * 0.4, t * 0.4, 0.2 + bate * 0.35, null);
    desenharPeca(ctx, this.pecaCorpo, 0, 0, 0, null);
    // asa da frente (bate para trás do rosto, sem cobrir os olhos)
    desenharPeca(ctx, this.pecaAsa, -t * 0.35, t * 0.2, 0.2 + bate * 0.4, null);
    // chama do jatinho tremendo (por cima da asa: tem de aparecer)
    const k = 1.1 + 0.3 * Math.sin(tempo * 37) + 0.12 * Math.sin(tempo * 23);
    ctx.save(); ctx.translate(-t * 0.77, -t * 0.4); ctx.scale(1.15, k); desenharPeca(ctx, this.pecaChama, 0, 0, 0, null); ctx.restore();
    // olhos âmbar: a pupila anda para onde a mira aponta
    const ox = Math.cos(angLocal) * lado * t * 0.05, oy = Math.sin(angLocal) * t * 0.05;
    for (const [ex, r] of [[0.2, 0.2], [0.66, 0.185]]) {
      circulo(ctx, ex * t + ox * 0.6, t * 0.88 + oy * 0.6, r * t, a.corOlho, ESP * 0.5);
      circulo(ctx, ex * t + ox, t * 0.88 + oy, r * t * 0.55, a.corPupila, 0);
      circulo(ctx, ex * t + ox - t * 0.04, t * 0.93 + oy, r * t * 0.22, '#ffffff', 0);
    }
    ctx.restore();
    // canhão-luneta nas garras, girando para a mira (sem espelho)
    desenharPeca(ctx, this.pecaArma, lado * t * 0.08, -t * 1.12, angLocal, null);
    ctx.restore();
  }
}

// ----------------------------------------------------------------- ABELHA
// hélice vista de lado (igual à do Beija-flor, aqui com cor própria)
function helice(ctx, x, y, raio, tempo, vel, cor) {
  const c = Math.cos(tempo * vel);
  const w = Math.abs(c) * raio + raio * 0.12;
  ctx.globalAlpha = 0.4;
  ctx.strokeStyle = contorno();
  ctx.lineWidth = 0.035;
  ctx.beginPath(); ctx.ellipse(x, y, raio * 1.05, raio * 0.16, 0, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(x, y, raio * 1.05, raio * 0.16, 0, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
  ctx.globalAlpha = 1;
  ctx.fillStyle = cor;
  ctx.beginPath(); ctx.ellipse(x, y, w, Math.min(raio * 0.07, 0.05) + 0.02, 0, 0, Math.PI * 2); ctx.fill();
  ctx.lineWidth = ESP * 0.8; ctx.strokeStyle = contorno(); ctx.stroke();
}

const HELICES_ABELHA = [[-0.6, 1.42, 0.62, 41], [0.05, 1.58, 0.42, 47], [0.7, 1.42, 0.62, 44]];   // x, y, raio (x tamanho), giro

class ArteAbelha extends ArteDrone {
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
    desenharPeca(ctx, this.pecaArma, lado * t * 0.15, -t * 0.82, angLocal, null);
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
    ctx.restore();
  }
}

guardarPecas(ArteCoruja);
guardarPecas(ArteAbelha);

const DESENHOS = { coruja: ArteCoruja, abelha: ArteAbelha };
// Desenho do drone pela ficha (aparencia.desenho); sem ele, o do Beija-flor.
export function arteDrone(ficha) {
  const C = DESENHOS[ficha.aparencia && ficha.aparencia.desenho] || ArteDrone;
  return new C(ficha);
}
export const DESENHOS_DRONE = Object.keys(DESENHOS);
