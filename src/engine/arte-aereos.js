// ============================================================================
// DESENHO EM PARTES das aeronaves aliadas: drone (Beija-Flor) e helicóptero
// do apoio aéreo. Mesma linguagem: corpo arredondado azul-claro e branco,
// olho/cabine ciano, rotores com marcas de giro, esquis.
// Peças paradas pré-renderizadas (cache por ficha, ver arte-veiculo.js);
// por quadro só giram/movem — e as pás e o olho são uns poucos traços.
// Cores e tamanhos vêm do bloco "aparencia" da ficha.
// ============================================================================
import { peca, desenharPeca, sombreado, retArred, circulo, contorno } from './arte-veiculo.js';

const ESP = 0.06;   // espessura do contorno (metros, já no tamanho final)

// Rotor visto de lado: pá achatada que "gira" (largura variando) + marcas de giro.
function rotor(ctx, x, y, raio, tempo, vel, cor) {
  const c = Math.cos(tempo * vel);
  const w = Math.abs(c) * raio + raio * 0.12;
  ctx.globalAlpha = 0.45;
  ctx.strokeStyle = contorno();
  ctx.lineWidth = 0.035;
  ctx.beginPath();
  ctx.ellipse(x, y, raio * 1.05, raio * 0.16, 0, Math.PI * 0.15, Math.PI * 0.85);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(x, y, raio * 1.05, raio * 0.16, 0, Math.PI * 1.15, Math.PI * 1.85);
  ctx.stroke();
  ctx.globalAlpha = 1;
  ctx.fillStyle = cor;
  ctx.beginPath();
  ctx.ellipse(x, y, w, Math.min(raio * 0.07, 0.05) + 0.02, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = ESP * 0.8;
  ctx.strokeStyle = contorno();
  ctx.stroke();
}

// ----------------------------------------------------------------- DRONE
export class ArteDrone {
  constructor(ficha) {
    this.ap = ficha.aparencia;
    this.t = this.ap.tamanho;
    this.chave = 'drone|' + ficha.id + '|';
    this.inclina = 0;
    this.xAnt = null;
    this.lado = 1;
  }

  get pecaCorpo() {
    const a = this.ap, t = this.t;
    const rx = t * 1.15, ry = t * 0.88;
    return peca(this.chave + 'corpo', { x0: -rx - 0.3, y0: -t * 1.55, x1: rx + 0.3, y1: t * 1.0 + 0.6 }, (g) => {
      // braços dos rotores (atrás do corpo)
      for (const s of [-1, 1]) {
        g.beginPath();
        g.moveTo(s * t * 0.25, t * 0.55);
        g.lineTo(s * t * 0.82, t * 1.12);
        g.lineWidth = t * 0.16 + ESP * 2; g.strokeStyle = contorno(); g.stroke();
        g.lineWidth = t * 0.16; g.strokeStyle = a.corMetal; g.stroke();
        // cubo do rotor
        sombreado(g, (gg) => retArred(gg, s * t * 0.82 - t * 0.14, t * 1.02, t * 0.28, t * 0.24, t * 0.06), a.corCorpo, a.corClaro, a.corEscuro, t * 1.02, t * 1.26, ESP);
      }
      // esquis
      g.lineCap = 'round';
      for (const s of [-1, 1]) {
        g.beginPath();
        g.moveTo(s * t * 0.45, -ry * 0.7);
        g.quadraticCurveTo(s * t * 0.62, -t * 1.15, s * t * 0.7, -t * 1.38);
        g.lineWidth = t * 0.09 + ESP * 2; g.strokeStyle = contorno(); g.stroke();
        g.lineWidth = t * 0.09; g.strokeStyle = a.corMetal; g.stroke();
      }
      g.beginPath();
      g.moveTo(-t * 1.12, -t * 1.24);
      g.quadraticCurveTo(-t * 1.15, -t * 1.38, -t * 1.0, -t * 1.38);
      g.lineTo(t * 1.0, -t * 1.38);
      g.quadraticCurveTo(t * 1.15, -t * 1.38, t * 1.12, -t * 1.24);
      g.lineWidth = t * 0.1 + ESP * 2; g.strokeStyle = contorno(); g.stroke();
      g.lineWidth = t * 0.1; g.strokeStyle = a.corMetal; g.stroke();
      // corpo: ovo azul atrás, branco na frente
      const ovo = (gg) => { gg.beginPath(); gg.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2); };
      ovo(g); g.fillStyle = a.corClaro; g.fill();
      g.save(); ovo(g); g.clip();
      g.fillStyle = a.corCorpo;
      g.beginPath(); g.ellipse(-rx * 0.75, 0, rx * 0.6, ry * 1.1, 0, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.ellipse(-rx * 0.1, ry * 0.95, rx * 0.8, ry * 0.32, 0, 0, Math.PI * 2); g.fill();   // tampa de cima
      g.fillStyle = a.corEscuro;
      g.fillRect(-rx, -ry, rx * 2, ry * 0.32);                                                            // sombra de baixo
      g.fillStyle = 'rgba(255,255,255,0.45)';
      g.beginPath(); g.ellipse(-rx * 0.2, ry * 0.55, rx * 0.35, ry * 0.12, -0.15, 0, Math.PI * 2); g.fill(); // brilho
      // costuras das placas
      g.strokeStyle = contorno(); g.lineWidth = ESP * 0.6;
      g.beginPath(); g.ellipse(-rx * 0.75, 0, rx * 0.6, ry * 1.1, 0, -Math.PI / 2, Math.PI / 2); g.stroke();
      g.beginPath(); g.moveTo(-rx, -ry * 0.1); g.lineTo(-rx * 0.2, -ry * 0.1); g.stroke();
      g.restore();
      ovo(g); g.lineWidth = ESP; g.strokeStyle = contorno(); g.stroke();
      // marquinhas laranja e antena curtinha atrás
      g.fillStyle = a.corDetalhe;
      retArred(g, -rx * 0.5, ry * 0.25, t * 0.16, t * 0.08, t * 0.03); g.fill(); g.lineWidth = ESP * 0.5; g.stroke();
      retArred(g, -rx * 0.75, -ry * 0.45, t * 0.12, t * 0.16, t * 0.03); g.fill(); g.stroke();
      // soquete da câmera (frente)
      circulo(g, rx * 0.62, ry * 0.02, t * 0.42, a.corMetal, ESP);
      circulo(g, rx * 0.62, ry * 0.02, t * 0.32, '#173543', ESP * 0.7);
    });
  }

  get pecaArma() {
    const a = this.ap, t = this.t;
    return peca(this.chave + 'arma', { x0: -t * 0.2, y0: -t * 0.15, x1: t * 0.95, y1: t * 0.15 }, (g) => {
      sombreado(g, (gg) => retArred(gg, 0, -t * 0.08, t * 0.85, t * 0.16, t * 0.05), a.corArma, a.corMetal, '#3a424a', -t * 0.08, t * 0.08, ESP * 0.9, 0.3, 0.3);
      sombreado(g, (gg) => retArred(gg, -t * 0.15, -t * 0.13, t * 0.36, t * 0.26, t * 0.08), a.corMetal, a.corClaro, a.corArma, -t * 0.13, t * 0.13, ESP * 0.9);
    });
  }

  // Inclinação suave pela velocidade de lado (chamado por quadro de simulação).
  atualizar(d, dt) {
    if (this.xAnt === null) this.xAnt = d.x;
    const vx = dt > 0 ? (d.x - this.xAnt) / dt : 0;
    this.xAnt = d.x;
    const a = this.ap, max = (a.inclinacaoMaxima || 22) * Math.PI / 180;
    const alvo = Math.max(-max, Math.min(max, -vx * (a.inclinacaoPorVelocidade || 2.5) * Math.PI / 180));
    this.inclina += (alvo - this.inclina) * Math.min(1, dt * 6);
    const cx = Math.cos(d.angulo);
    if (Math.abs(cx) > 0.25) this.lado = cx >= 0 ? 1 : -1;     // vira o corpo para onde mira
  }

  desenhar(ctx, d, x, y, tempo, escala) {
    const a = this.ap, t = this.t, lado = this.lado;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(this.inclina);
    if (escala !== 1) ctx.scale(escala, escala);
    // arma embaixo (gira para a mira; coordenadas locais sem espelho)
    const angLocal = d.angulo - this.inclina;
    ctx.save();
    ctx.scale(lado, 1);
    desenharPeca(ctx, this.pecaCorpo, 0, 0, 0, null);
    ctx.restore();
    desenharPeca(ctx, this.pecaArma, 0, -t * 0.86, angLocal, null);
    ctx.scale(lado, 1);
    // rotores
    rotor(ctx, -t * 0.82, t * 1.32, t * 0.75, tempo, 40, a.corHelice);
    rotor(ctx, t * 0.82, t * 1.32, t * 0.75, tempo + 0.7, 43, a.corHelice);
    // olho-câmera: a lente se desloca na direção da mira
    const ex = t * 1.15 * 0.62, ey = t * 0.88 * 0.02;
    const ox = Math.cos(angLocal) * lado * t * 0.08, oy = Math.sin(angLocal) * t * 0.08;
    ctx.globalAlpha = 0.35;
    circulo(ctx, ex + ox, ey + oy, t * 0.3, a.corOlho, 0);
    ctx.globalAlpha = 1;
    circulo(ctx, ex + ox, ey + oy, t * 0.2, a.corOlho, ESP * 0.6);
    circulo(ctx, ex + ox - t * 0.06, ey + oy + t * 0.07, t * 0.06, '#ffffff', 0);
    ctx.restore();
  }
}

// ----------------------------------------------------------------- HELICÓPTERO
export class ArteHelicoptero {
  constructor(def, chave) {
    this.a = def.aparencia;
    this.chave = 'heli|' + chave + '|';
  }

  get pecaCorpo() {
    const a = this.a;
    return peca(this.chave + 'corpo', { x0: -3.7, y0: -1.15, x1: 1.6, y1: 1.05 }, (g) => {
      // cauda
      sombreado(g, (gg) => { gg.beginPath(); gg.moveTo(-0.7, 0.3); gg.lineTo(-3.2, 0.32); gg.quadraticCurveTo(-3.35, 0.2, -3.2, 0.06); gg.lineTo(-0.7, -0.3); gg.closePath(); },
        a.corCorpo, a.corClaro, a.corEscuro, -0.3, 0.32, ESP);
      // deriva
      sombreado(g, (gg) => { gg.beginPath(); gg.moveTo(-2.75, 0.28); gg.lineTo(-3.25, 0.95); gg.lineTo(-3.0, 0.98); gg.lineTo(-2.5, 0.28); gg.closePath(); },
        a.corCorpo, a.corClaro, a.corEscuro, 0.28, 0.98, ESP);
      circulo(g, -3.15, 0.2, 0.12, a.corMetal, ESP * 0.8);
      // esquis
      g.lineCap = 'round';
      const traco = (larg, cor) => { g.lineWidth = larg; g.strokeStyle = cor; g.stroke(); };
      g.beginPath();
      g.moveTo(-0.55, -0.55); g.lineTo(-0.7, -0.95); g.moveTo(0.55, -0.55); g.lineTo(0.7, -0.95);
      g.moveTo(-1.25, -0.95); g.lineTo(1.2, -0.95); g.quadraticCurveTo(1.45, -0.95, 1.45, -0.78);
      traco(0.1 + ESP * 2, contorno()); traco(0.1, a.corMetal);
      // corpo (gota)
      const corpo = (gg) => { gg.beginPath(); gg.ellipse(0, 0, 1.35, 0.68, 0, 0, Math.PI * 2); };
      corpo(g); g.fillStyle = a.corClaro; g.fill();
      g.save(); corpo(g); g.clip();
      g.fillStyle = a.corCorpo;
      g.beginPath(); g.ellipse(-0.8, 0, 1.0, 0.8, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = a.corEscuro; g.fillRect(-1.4, -0.7, 2.8, 0.22);
      g.fillStyle = a.corFaixa; g.fillRect(-1.2, -0.3, 1.3, 0.14);
      g.restore();
      corpo(g); g.lineWidth = ESP; g.strokeStyle = contorno(); g.stroke();
      // cabine (o "olho" grande ciano)
      g.beginPath(); g.ellipse(0.72, 0.12, 0.55, 0.4, 0.2, 0, Math.PI * 2);
      g.fillStyle = a.corMetal; g.fill(); g.lineWidth = ESP; g.stroke();
      g.beginPath(); g.ellipse(0.74, 0.12, 0.44, 0.31, 0.2, 0, Math.PI * 2);
      g.fillStyle = a.corVidro; g.fill(); g.lineWidth = ESP * 0.7; g.stroke();
      g.fillStyle = 'rgba(255,255,255,0.7)';
      g.beginPath(); g.ellipse(0.6, 0.24, 0.14, 0.08, 0.3, 0, Math.PI * 2); g.fill();
      // casulo de mísseis
      sombreado(g, (gg) => retArred(gg, -0.6, -0.72, 1.0, 0.24, 0.1), a.corMetal, a.corClaro, '#5f6a75', -0.72, -0.48, ESP);
      // mastro
      sombreado(g, (gg) => retArred(gg, -0.12, 0.6, 0.24, 0.32, 0.05), a.corMetal, a.corClaro, '#5f6a75', 0.6, 0.92, ESP);
    });
  }

  desenhar(ctx, h, tempo) {
    const a = this.a, s = a.tamanho;
    ctx.save();
    ctx.globalAlpha = a.opacidade;
    ctx.translate(h.x, h.y);
    ctx.scale(h.direcao * s, s);
    ctx.rotate(-0.08);   // nariz levemente para baixo: voando para a frente
    desenharPeca(ctx, this.pecaCorpo, 0, 0, 0, null);
    rotor(ctx, 0, 0.95, 2.6, tempo, 30, a.corRotor);
    // rotor de cauda (de frente: um risco que gira)
    const gc = Math.abs(Math.sin(tempo * 50)) * 0.45 + 0.1;
    ctx.fillStyle = a.corRotor;
    ctx.fillRect(-3.2, 0.2 - gc, 0.09, gc * 2);
    ctx.restore();
    ctx.globalAlpha = 1;
  }
}

// ----------------------------------------------------------------- AVIÕES
// Bombardeiro (hélices, barriga de bombas) e caça (jato com asa delta), em perfil,
// na mesma linguagem do helicóptero: corpo claro com faixas, cabine ciano.
// aparencia: tamanho, opacidade, corCorpo, corClaro, corEscuro, corVidro, corFaixa, corMetal, corHelice
export class ArteAviao {
  constructor(def, chave) {
    this.a = def.aparencia;
    this.tipo = def.aeronave;
    this.chave = 'aviao|' + this.tipo + '|' + chave + '|';
  }

  get pecaCorpo() {
    const a = this.a, bomb = this.tipo === 'bombardeiro';
    const caixa = bomb ? { x0: -3.6, y0: -1.0, x1: 3.0, y1: 1.5 } : { x0: -2.9, y0: -0.7, x1: 2.8, y1: 1.2 };
    return peca(this.chave + 'corpo', caixa, (g) => {
      const corpo = bomb
        ? (gg) => { gg.beginPath(); gg.moveTo(2.7, 0.05); gg.quadraticCurveTo(2.6, 0.55, 1.6, 0.6); gg.lineTo(-2.4, 0.38); gg.lineTo(-3.3, 0.3); gg.lineTo(-3.3, 0.05); gg.lineTo(-2.4, -0.2); gg.lineTo(1.6, -0.5); gg.quadraticCurveTo(2.6, -0.45, 2.7, 0.05); gg.closePath(); }
        : (gg) => { gg.beginPath(); gg.moveTo(2.7, -0.02); gg.quadraticCurveTo(1.6, 0.32, 0.6, 0.36); gg.lineTo(-2.2, 0.3); gg.lineTo(-2.6, 0.14); gg.lineTo(-2.6, -0.16); gg.lineTo(-2.0, -0.25); gg.lineTo(0.6, -0.28); gg.quadraticCurveTo(1.6, -0.24, 2.7, -0.02); gg.closePath(); };
      // deriva (cauda)
      const deriva = bomb ? [-2.3, 0.35, -3.1, 1.35, -3.45, 1.35, -3.25, 0.3] : [-1.5, 0.3, -2.45, 1.1, -2.75, 1.1, -2.55, 0.14];
      sombreado(g, (gg) => { gg.beginPath(); gg.moveTo(deriva[0], deriva[1]); for (let k = 2; k < 8; k += 2) gg.lineTo(deriva[k], deriva[k + 1]); gg.closePath(); },
        a.corCorpo, a.corClaro, a.corEscuro, 0.3, 1.35, ESP);
      sombreado(g, corpo, a.corClaro, '#ffffff', a.corCorpo, -0.5, 0.6, ESP);
      // faixa e barriga
      g.save(); corpo(g); g.clip();
      g.fillStyle = a.corCorpo; g.fillRect(-3.4, bomb ? -0.6 : -0.35, 6.2, bomb ? 0.32 : 0.18);
      g.fillStyle = a.corFaixa; g.fillRect(bomb ? -1.9 : -1.2, -0.1, bomb ? 0.5 : 0.35, 0.8);
      g.restore();
      corpo(g); g.lineWidth = ESP; g.strokeStyle = contorno(); g.stroke();
      // cabine
      g.beginPath();
      if (bomb) g.ellipse(1.9, 0.3, 0.55, 0.3, -0.15, 0, Math.PI * 2);
      else g.ellipse(0.9, 0.36, 0.75, 0.26, -0.05, Math.PI, 0);
      g.fillStyle = a.corVidro; g.fill(); g.lineWidth = ESP * 0.8; g.strokeStyle = contorno(); g.stroke();
      g.fillStyle = 'rgba(255,255,255,0.7)';
      g.beginPath(); g.ellipse(bomb ? 1.8 : 0.75, bomb ? 0.42 : 0.47, 0.16, 0.06, 0, 0, Math.PI * 2); g.fill();
      if (bomb) {
        // asa (perfil grosso) com motor e porta de bombas
        sombreado(g, (gg) => retArred(gg, -0.6, -0.08, 1.9, 0.22, 0.1), a.corCorpo, a.corClaro, a.corEscuro, -0.08, 0.14, ESP);
        sombreado(g, (gg) => retArred(gg, 0.35, -0.3, 1.0, 0.42, 0.18), a.corMetal, '#c4ccd4', '#5f6a75', -0.3, 0.12, ESP);
        sombreado(g, (gg) => retArred(gg, -1.1, -0.68, 1.4, 0.24, 0.08), a.corEscuro, a.corCorpo, a.corEscuro, -0.68, -0.44, ESP);
        for (let k = 0; k < 3; k++) circulo(g, -0.85 + k * 0.45, -0.56, 0.06, a.corMetal, ESP * 0.6);
      } else {
        // asa delta e tomada de ar
        sombreado(g, (gg) => { gg.beginPath(); gg.moveTo(0.4, -0.12); gg.lineTo(-1.6, -0.55); gg.lineTo(-1.9, -0.5); gg.lineTo(-1.3, -0.1); gg.closePath(); },
          a.corCorpo, a.corClaro, a.corEscuro, -0.55, -0.1, ESP);
        sombreado(g, (gg) => retArred(gg, -0.3, -0.24, 0.7, 0.2, 0.08), a.corMetal, '#c4ccd4', '#5f6a75', -0.24, -0.04, ESP);
        circulo(g, -2.6, -0.01, 0.13, a.corMetal, ESP * 0.8);
      }
    });
  }

  desenhar(ctx, h, tempo) {
    const a = this.a, s = a.tamanho, bomb = this.tipo === 'bombardeiro';
    ctx.save();
    ctx.globalAlpha = a.opacidade;
    ctx.translate(h.x, h.y);
    ctx.scale(h.direcao * s, s);
    ctx.rotate(bomb ? 0 : -0.04);
    desenharPeca(ctx, this.pecaCorpo, 0, 0, 0, null);
    if (bomb) {
      // hélice do motor (de lado: um risco que muda de tamanho) + disco borrado
      const gc = Math.abs(Math.sin(tempo * 47)) * 0.55 + 0.12;
      ctx.globalAlpha = 0.3 * a.opacidade;
      ctx.fillStyle = a.corHelice;
      ctx.beginPath(); ctx.ellipse(1.42, -0.09, 0.08, 0.7, 0, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = a.opacidade;
      ctx.fillRect(1.38, -0.09 - gc, 0.09, gc * 2);
      ctx.lineWidth = ESP * 0.7; ctx.strokeStyle = contorno(); ctx.strokeRect(1.38, -0.09 - gc, 0.09, gc * 2);
    } else {
      // chama do jato tremendo
      const L = 0.5 + Math.abs(Math.sin(tempo * 37)) * 0.35;
      ctx.fillStyle = '#ffb347';
      ctx.beginPath(); ctx.moveTo(-2.7, 0.1); ctx.lineTo(-2.7 - L, -0.01); ctx.lineTo(-2.7, -0.12); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#fff3b0';
      ctx.beginPath(); ctx.moveTo(-2.7, 0.05); ctx.lineTo(-2.7 - L * 0.55, -0.01); ctx.lineTo(-2.7, -0.07); ctx.closePath(); ctx.fill();
    }
    ctx.restore();
    ctx.globalAlpha = 1;
  }
}
