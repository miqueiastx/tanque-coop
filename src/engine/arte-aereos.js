// ============================================================================
// DESENHO EM PARTES das aeronaves aliadas: drone (Beija-Flor) e helicóptero
// do apoio aéreo. Mesma linguagem: corpo arredondado azul-claro e branco,
// olho/cabine ciano, rotores com marcas de giro, esquis.
// Peças paradas pré-renderizadas (cache por ficha, ver arte-veiculo.js);
// por quadro só giram/movem — e as pás e o olho são uns poucos traços.
// Cores e tamanhos vêm do bloco "aparencia" da ficha.
// ============================================================================
import { guardarPecas, peca, desenharPeca, sombreado, retArred, circulo, contorno } from './arte-veiculo.js';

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

// Clarão do tiro do drone: gota de luz de pontas macias, pintada uma vez por cor e tamanho.
function pecaClarao(d) {
  const R = d.raio;
  return peca('clarao-drone|' + d.cor + '|' + d.miolo + '|' + R, { x0: -R * 0.5, y0: -R * 0.8, x1: R * 1.7, y1: R * 0.8 }, (g) => {
    for (const [k, cor] of [[1, d.cor], [0.55, d.miolo]]) {
      g.fillStyle = cor;
      g.beginPath();
      g.moveTo(R * 1.55 * k, 0);
      g.quadraticCurveTo(R * 0.55 * k, R * 0.2 * k, R * 0.45 * k, R * 0.7 * k);
      g.quadraticCurveTo(R * 0.1 * k, R * 0.35 * k, -R * 0.3 * k, 0);
      g.quadraticCurveTo(R * 0.1 * k, -R * 0.35 * k, R * 0.45 * k, -R * 0.7 * k);
      g.quadraticCurveTo(R * 0.55 * k, -R * 0.2 * k, R * 1.55 * k, 0);
      g.fill();
    }
  });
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
    // v0.18.2: onde a arma gira, comprimento do cano e recuo (ficha: aparencia.arma, em x tamanho)
    const w = this.ap.arma, t = this.t;
    this.arma = { x: w.pivo[0] * t, y: w.pivo[1] * t, cano: w.cano * t, recuo: (w.recuo || 0) * t, tempoRecuo: w.tempoRecuo || 0.1 };
    this.recuo = 0; this.clarao = 0; this.defClarao = null;
    this.portinha = this.ap.portinha ? { x: this.ap.portinha[0] * t, y: this.ap.portinha[1] * t } : null;   // de onde saem as mini-abelhas
  }

  // v0.19.0: continua do ponto em que o outro desenho do mesmo drone estava (pintado x código).
  continuar(o) {
    this.inclina = o.inclina; this.lado = o.lado; this.xAnt = o.xAnt;
    this.recuo = o.recuo; this.clarao = o.clarao; this.defClarao = o.defClarao;
  }

  // Um tiro saiu: cano para trás e clarão na boca (arma.disparo.clarao).
  marcarTiro(arma) {
    this.recuo = 1;
    this.defClarao = arma.disparo.clarao || null;
    this.clarao = this.defClarao ? this.defClarao.tempo : 0;
  }

  // Arma girando para a mira, com o recuo e o clarão (coordenadas do corpo, sem espelho).
  desenharArma(ctx, lado, angLocal) {
    const w = this.arma, r = w.recuo * this.recuo, c = Math.cos(angLocal), s = Math.sin(angLocal), x = lado * w.x, y = w.y;
    desenharPeca(ctx, this.pecaArma, x - c * r, y - s * r, angLocal, null);
    this.desenharClarao(ctx, x + c * w.cano, y + s * w.cano, angLocal);
  }
  desenharClarao(ctx, x, y, ang) {
    const d = this.defClarao;
    if (d && this.clarao > 0) desenharPeca(ctx, pecaClarao(d), x, y, ang, null);
  }

  // Até onde o desenho vai, em metros, a partir do centro (v0.12.1): a partida usa isto para
  // manter o drone inteiro na tela. hw = meia largura (os dois lados), cima/baixo.
  get extensao() { const t = this.t; return { hw: t * 1.6, cima: t * 1.5, baixo: t * 1.5 }; }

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
    if (this.recuo > 0) this.recuo = Math.max(0, this.recuo - dt / this.arma.tempoRecuo);
    if (this.clarao > 0) this.clarao -= dt;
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
    this.desenharArma(ctx, lado, angLocal);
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
// Helicóptero de guerra do especial do Tatu (v0.7.1, a partir de imagens/referencias/
// helicoptero.jpeg), em perfil puro e no mesmo sistema de partes dos tanques:
// peças paradas pré-renderizadas (fuselagem camuflada com motor e cauda, interior da
// cabine, bolha de vidro, asa curta com casulo de foguetes, patins, metralhadora no
// queixo, cabeça e corpo do robô piloto) e, por quadro, só o que se mexe: rotor
// principal de 4 pás, rotor de cauda, olhos do piloto (piscam) e o braço que acena.
// Medidas em metros (x para a frente, y para cima), antes de "tamanho".
// aparencia: tamanho, opacidade, corCorpo (oliva), corAreia (camuflagem), corClaro,
//   corEscuro, corVidro, corMetal, corMetalEscuro, corRotor, corPontaPa, corRobo,
//   corOlhos, corFuro, corMissil; casulo {x, y} = boca do casulo (de onde saem os mísseis)
const HELI = {
  fuselagem(g) {
    g.beginPath();
    g.moveTo(-1.15, 0.42);
    g.lineTo(-0.1, 0.7);
    g.quadraticCurveTo(0.85, 0.82, 1.3, 0.5);
    g.quadraticCurveTo(2.05, 0.1, 1.92, -0.28);
    g.quadraticCurveTo(1.75, -0.64, 1.1, -0.66);
    g.lineTo(-0.55, -0.64);
    g.quadraticCurveTo(-1.15, -0.58, -1.3, -0.18);
    g.closePath();
  },
  cauda(g) {
    g.beginPath();
    g.moveTo(-1.0, 0.4); g.lineTo(-3.55, 0.3); g.quadraticCurveTo(-3.7, 0.18, -3.55, 0.06);
    g.lineTo(-1.1, -0.22); g.closePath();
  },
  deriva(g) {
    g.beginPath();
    g.moveTo(-3.05, 0.28); g.lineTo(-3.62, 1.08); g.quadraticCurveTo(-3.78, 1.12, -3.86, 1.02);
    g.lineTo(-3.62, 0.2); g.closePath();
  },
  ventral(g) {
    g.beginPath();
    g.moveTo(-3.25, 0.1); g.lineTo(-3.55, -0.36); g.lineTo(-3.7, -0.32); g.lineTo(-3.55, 0.08); g.closePath();
  },
  motor(g) { retArred(g, -0.85, 0.6, 1.35, 0.46, 0.21); },
  cabine(g) {
    g.beginPath();
    g.moveTo(0.42, 0.66);
    g.quadraticCurveTo(1.05, 0.98, 1.62, 0.42);
    g.quadraticCurveTo(1.84, 0.12, 1.66, -0.02);
    g.lineTo(0.5, -0.02);
    g.closePath();
  }
};

export class ArteHelicoptero {
  constructor(def, chave) {
    this.a = def.aparencia;
    this.chave = 'heli2|' + chave + '|';
  }

  // Fuselagem, cauda, deriva, estabilizador, motor, camuflagem, painéis, rebites e o
  // interior escuro da cabine (o piloto e o vidro vêm por cima).
  get pecaCorpo() {
    const a = this.a;
    return peca(this.chave + 'corpo', { x0: -4.0, y0: -0.8, x1: 2.1, y1: 1.25 }, (g) => {
      // manchas de camuflagem (areia e oliva escuro) recortadas dentro de uma forma
      const manchas = [[-2.9, 0.22, 0.45, 0.16, a.corAreia], [-1.7, 0.12, 0.5, 0.2, a.corAreia], [-0.75, -0.25, 0.5, 0.28, a.corAreia],
        [0.25, 0.5, 0.4, 0.2, a.corAreia], [1.5, -0.3, 0.42, 0.24, a.corAreia], [-3.55, 0.75, 0.22, 0.18, a.corAreia],
        [-2.3, 0.3, 0.35, 0.12, a.corEscuro], [-0.15, 0.05, 0.38, 0.2, a.corEscuro], [0.95, -0.35, 0.32, 0.16, a.corEscuro]];
      const camuflar = (forma) => {
        g.save(); forma(g); g.clip();
        g.globalAlpha = 0.85;
        for (const [x, y, rx, ry, cor] of manchas) { g.beginPath(); g.ellipse(x, y, rx, ry, 0.3, 0, Math.PI * 2); g.fillStyle = cor; g.fill(); }
        g.globalAlpha = 1;
        g.restore();
      };
      // cada parte: tons + camuflagem por baixo da luz e do brilho (volume)
      const parte = (forma, y0, y1) => sombreado(g, forma, a.corCorpo, a.corClaro, a.corEscuro, y0, y1, ESP, 0.2, 0.24, () => camuflar(forma));
      // aleta de baixo, deriva, cauda e, por cima, a fuselagem
      sombreado(g, HELI.ventral, a.corEscuro, a.corCorpo, a.corEscuro, -0.36, 0.1, ESP);
      parte(HELI.deriva, 0.2, 1.1);
      parte(HELI.cauda, -0.22, 0.4);
      parte(HELI.fuselagem, -0.66, 0.8);
      // estabilizador horizontal (lado de cá)
      sombreado(g, (gg) => retArred(gg, -3.5, 0.1, 0.95, 0.13, 0.06), a.corAreia, a.corClaro, a.corEscuro, 0.1, 0.23, ESP);
      // motor em cima, com entrada de ar e escape
      sombreado(g, HELI.motor, a.corCorpo, a.corClaro, a.corEscuro, 0.6, 1.06, ESP);
      g.save(); HELI.motor(g); g.clip();
      g.fillStyle = a.corAreia; g.globalAlpha = 0.85;
      g.beginPath(); g.ellipse(-0.25, 0.86, 0.35, 0.14, 0, 0, Math.PI * 2); g.fill();
      g.globalAlpha = 1; g.restore();
      circulo(g, 0.5, 0.83, 0.18, a.corMetalEscuro, ESP);
      circulo(g, 0.53, 0.83, 0.09, '#1f2326', 0);
      sombreado(g, (gg) => retArred(gg, -1.02, 0.7, 0.22, 0.26, 0.06), a.corMetal, a.corClaro, a.corMetalEscuro, 0.7, 0.96, ESP);
      // grelha do motor
      g.strokeStyle = contorno(); g.lineWidth = ESP * 0.6;
      for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(-0.55 + k * 0.12, 0.72); g.lineTo(-0.55 + k * 0.12, 0.92); g.stroke(); }
      // mastro do rotor
      sombreado(g, (gg) => retArred(gg, -0.04, 1.0, 0.18, 0.24, 0.04), a.corMetal, a.corClaro, a.corMetalEscuro, 1.0, 1.24, ESP);
      // antena e luz da cauda
      g.lineWidth = 0.05; g.strokeStyle = contorno(); g.beginPath(); g.moveTo(-1.6, 0.36); g.lineTo(-1.75, 0.72); g.stroke();
      circulo(g, -3.7, 1.0, 0.06, '#e0463a', ESP * 0.6);
      // linhas de painel e rebites
      g.strokeStyle = contorno(); g.lineWidth = ESP * 0.5; g.globalAlpha = 0.55;
      g.beginPath();
      g.moveTo(-0.35, 0.62); g.lineTo(-0.45, -0.6);
      g.moveTo(-1.95, 0.36); g.lineTo(-1.95, -0.06);
      g.moveTo(0.4, -0.05); g.lineTo(0.35, -0.62);
      g.stroke();
      g.globalAlpha = 1;
      for (const [x, y] of [[-0.9, 0.3], [-0.9, -0.35], [-0.6, 0.45], [0.2, -0.5], [0.8, -0.5], [1.4, -0.45], [-2.4, 0.25], [-2.8, 0.22], [-1.5, 0.3]]) {
        circulo(g, x, y, 0.035, a.corMetalEscuro, 0);
      }
      // portinhola lateral
      g.lineWidth = ESP * 0.6; g.strokeStyle = contorno();
      retArred(g, -0.25, -0.35, 0.45, 0.5, 0.06); g.stroke();
      // interior da cabine (escuro) e banco
      HELI.cabine(g); g.fillStyle = '#2c3538'; g.fill();
      sombreado(g, (gg) => retArred(gg, 0.62, 0.0, 0.22, 0.55, 0.08), '#7a5a3a', '#9a7650', '#5a4128', 0, 0.55, ESP * 0.6);
    });
  }

  // Bolha de vidro da cabine (transparente, com reflexo e moldura).
  get pecaVidro() {
    const a = this.a;
    return peca(this.chave + 'vidro', { x0: 0.3, y0: -0.1, x1: 1.9, y1: 1.05 }, (g) => {
      HELI.cabine(g);
      g.globalAlpha = 0.38; g.fillStyle = a.corVidro; g.fill(); g.globalAlpha = 1;
      g.save(); HELI.cabine(g); g.clip();
      g.globalAlpha = 0.75; g.fillStyle = '#ffffff';
      g.beginPath(); g.ellipse(0.85, 0.72, 0.32, 0.07, -0.25, 0, Math.PI * 2); g.fill();
      g.globalAlpha = 0.4;
      g.beginPath(); g.ellipse(1.45, 0.42, 0.05, 0.18, 0.5, 0, Math.PI * 2); g.fill();
      g.globalAlpha = 1; g.restore();
      HELI.cabine(g); g.lineWidth = ESP * 1.1; g.strokeStyle = contorno(); g.stroke();
      // moldura do meio
      g.beginPath(); g.moveTo(1.18, 0.74); g.quadraticCurveTo(1.25, 0.35, 1.2, -0.02);
      g.lineWidth = ESP * 1.4; g.strokeStyle = a.corCorpo; g.stroke();
      g.lineWidth = ESP * 0.5; g.strokeStyle = contorno(); g.stroke();
    });
  }

  // Asa curta com o casulo de foguetes (bocas vermelhas e pontas dos foguetes).
  get pecaCasulo() {
    const a = this.a, c = a.casulo;
    return peca(this.chave + 'casulo', { x0: -0.95, y0: -0.7, x1: c.x + 0.35, y1: 0.12 }, (g) => {
      sombreado(g, (gg) => { gg.beginPath(); gg.moveTo(-0.7, 0.02); gg.lineTo(0.5, 0.06); gg.lineTo(0.62, -0.06); gg.lineTo(-0.75, -0.14); gg.closePath(); },
        a.corAreia, a.corClaro, a.corEscuro, -0.14, 0.06, ESP);
      sombreado(g, (gg) => retArred(gg, -0.18, -0.3, 0.2, 0.22, 0.04), a.corMetalEscuro, a.corMetal, '#2f3438', -0.3, -0.08, ESP);
      // foguetes saindo da boca
      for (const dy of [-0.12, 0.0, 0.12]) {
        g.beginPath(); g.moveTo(c.x - 0.02, c.y + dy - 0.045); g.lineTo(c.x + 0.2, c.y + dy); g.lineTo(c.x - 0.02, c.y + dy + 0.045); g.closePath();
        g.fillStyle = a.corMissil; g.fill(); g.lineWidth = ESP * 0.5; g.strokeStyle = contorno(); g.stroke();
      }
      const corpo = (gg) => retArred(gg, -0.85, c.y - 0.2, c.x + 0.85, 0.4, 0.18);
      sombreado(g, corpo, a.corMetal, a.corClaro, a.corMetalEscuro, c.y - 0.2, c.y + 0.2, ESP);
      g.fillStyle = a.corMetalEscuro;
      for (const x of [-0.45, 0.0]) g.fillRect(x, c.y - 0.2, 0.05, 0.4);
      // boca do casulo com os furos
      g.beginPath(); g.ellipse(c.x, c.y, 0.07, 0.2, 0, 0, Math.PI * 2);
      g.fillStyle = a.corMetalEscuro; g.fill(); g.lineWidth = ESP * 0.7; g.strokeStyle = contorno(); g.stroke();
      for (const dy of [-0.12, 0.0, 0.12]) circulo(g, c.x + 0.01, c.y + dy, 0.035, a.corFuro, 0);
    });
  }

  // Patins (o de lá mais escuro e um pouco recuado, o de cá na frente).
  get pecaPatins() {
    const a = this.a;
    return peca(this.chave + 'patins', { x0: -1.5, y0: -1.15, x1: 1.85, y1: -0.45 }, (g) => {
      g.lineCap = 'round'; g.lineJoin = 'round';
      const patim = (dx, dy, cor) => {
        g.beginPath();
        g.moveTo(-0.5 + dx, -0.6 + dy); g.lineTo(-0.68 + dx, -1.0 + dy);
        g.moveTo(0.78 + dx, -0.62 + dy); g.lineTo(0.9 + dx, -1.0 + dy);
        g.moveTo(-1.3 + dx, -1.0 + dy); g.lineTo(1.35 + dx, -1.0 + dy); g.quadraticCurveTo(1.62 + dx, -1.0 + dy, 1.66 + dx, -0.82 + dy);
        g.lineWidth = 0.11 + ESP * 2; g.strokeStyle = contorno(); g.stroke();
        g.lineWidth = 0.11; g.strokeStyle = cor; g.stroke();
      };
      patim(0.16, 0.06, a.corMetalEscuro);
      patim(0, 0, a.corMetal);
    });
  }

  // Metralhadora no queixo: torreta redonda e cano com quebra-chamas.
  get pecaMetralhadora() {
    const a = this.a;
    return peca(this.chave + 'metralhadora', { x0: -0.2, y0: -0.2, x1: 0.85, y1: 0.2 }, (g) => {
      sombreado(g, (gg) => retArred(gg, 0.05, -0.05, 0.68, 0.1, 0.03), a.corMetalEscuro, a.corMetal, '#2f3438', -0.05, 0.05, ESP * 0.8);
      sombreado(g, (gg) => retArred(gg, 0.58, -0.08, 0.16, 0.16, 0.03), a.corMetalEscuro, a.corMetal, '#2f3438', -0.08, 0.08, ESP * 0.8);
      sombreado(g, (gg) => { gg.beginPath(); gg.arc(0, 0, 0.15, 0, Math.PI * 2); }, a.corMetal, a.corClaro, a.corMetalEscuro, -0.15, 0.15, ESP);
    });
  }

  // Robô piloto: corpo e cabeça (olhos e braço são desenhados por quadro).
  get pecaPilotoCorpo() {
    const a = this.a;
    return peca(this.chave + 'pcorpo', { x0: -0.2, y0: -0.2, x1: 0.2, y1: 0.2 }, (g) => {
      sombreado(g, (gg) => retArred(gg, -0.15, -0.15, 0.3, 0.3, 0.1), a.corRobo, '#ffffff', '#b9c4cc', -0.15, 0.15, ESP * 0.8);
      circulo(g, 0.02, 0.02, 0.05, a.corOlhos, ESP * 0.4);
    });
  }

  get pecaPilotoCabeca() {
    const a = this.a;
    return peca(this.chave + 'pcabeca', { x0: -0.25, y0: -0.25, x1: 0.25, y1: 0.3 }, (g) => {
      sombreado(g, (gg) => { gg.beginPath(); gg.ellipse(0, 0, 0.22, 0.2, 0, 0, Math.PI * 2); }, a.corRobo, '#ffffff', '#b9c4cc', -0.2, 0.2, ESP * 0.8);
      // visor escuro onde ficam os olhos
      g.beginPath(); g.ellipse(0.07, 0.0, 0.14, 0.1, 0, 0, Math.PI * 2);
      g.fillStyle = '#1f2a33'; g.fill();
      g.lineWidth = ESP * 0.6; g.strokeStyle = '#7f8c96'; g.beginPath(); g.moveTo(-0.05, 0.19); g.lineTo(-0.08, 0.28); g.stroke();
      circulo(g, -0.08, 0.28, 0.03, a.corOlhos, 0);
    });
  }

  desenharPiloto(ctx, tempo, fase, x = 1.0, y = 0.2) {
    const a = this.a;
    desenharPeca(ctx, this.pecaPilotoCorpo, x, y, 0, null);
    // braço: acena de vez em quando (2 s a cada ~6 s), senão segura o manche
    const ciclo = (tempo + fase) % 6, acena = ciclo < 2;
    const ang = acena ? 1.2 + Math.sin(tempo * 12) * 0.45 : -0.35;
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x + 0.08, y + 0.04); ctx.lineTo(x + 0.08 + Math.cos(ang) * 0.24, y + 0.04 + Math.sin(ang) * 0.24);
    ctx.lineWidth = 0.1; ctx.strokeStyle = contorno(); ctx.stroke();
    ctx.lineWidth = 0.065; ctx.strokeStyle = a.corRobo; ctx.stroke();
    // cabeça olha de leve para baixo/para a frente
    const hy = y + 0.3, olhar = Math.sin(tempo * 0.9 + fase) * 0.06;
    desenharPeca(ctx, this.pecaPilotoCabeca, x + 0.02, hy, olhar, null);
    // olhos ciano (piscam)
    const pisca = (tempo + fase * 1.7) % 3.4 < 0.12 ? 0.2 : 1;
    ctx.fillStyle = a.corOlhos;
    for (const ex of [0.03, 0.13]) {
      ctx.beginPath(); ctx.ellipse(x + 0.02 + ex, hy + olhar * 0.5, 0.035, 0.05 * pisca, 0, 0, Math.PI * 2); ctx.fill();
    }
  }

  // Rotor principal visto de lado: 4 pás que "giram" (comprimento aparente variando),
  // pontas cor de areia e marcas de giro claras.
  rotorPrincipal(ctx, tempo, vel) {
    const a = this.a, R = a.raioRotor || 2.9, y = 1.3;
    ctx.globalAlpha = 0.35;
    ctx.strokeStyle = contorno(); ctx.lineWidth = 0.03;
    ctx.beginPath(); ctx.ellipse(0.05, y + 0.05, R * 1.03, 0.18, 0, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke();
    ctx.globalAlpha = 1;
    for (let k = 0; k < 4; k++) {
      const c = Math.cos(tempo * vel + k * Math.PI / 2), L = c * R, dy = Math.sin(tempo * vel + k * Math.PI / 2) * 0.05;
      const x0 = Math.min(0.05, 0.05 + L), w = Math.abs(L);
      if (w < 0.05) continue;
      ctx.fillStyle = contorno(); ctx.fillRect(x0 - 0.02, y + dy - 0.055, w + 0.04, 0.11);
      ctx.fillStyle = a.corRotor; ctx.fillRect(x0, y + dy - 0.035, w, 0.07);
      ctx.fillStyle = a.corPontaPa; ctx.fillRect(L > 0 ? x0 + w - Math.min(0.35, w * 0.25) : x0, y + dy - 0.035, Math.min(0.35, w * 0.25), 0.07);
    }
    circulo(ctx, 0.05, y, 0.12, a.corMetal, ESP);
  }

  // Rotor de cauda (de frente para a câmera: gira inteiro).
  rotorCauda(ctx, tempo, vel) {
    const a = this.a, x = -3.62, y = 0.6, R = 0.48, ang = tempo * vel;
    ctx.globalAlpha = 0.3; ctx.strokeStyle = contorno(); ctx.lineWidth = 0.025;
    ctx.beginPath(); ctx.arc(x, y, R * 1.05, 0, Math.PI * 2); ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.lineCap = 'round';
    for (let k = 0; k < 2; k++) {
      const c = Math.cos(ang + k * Math.PI / 2), s = Math.sin(ang + k * Math.PI / 2);
      ctx.beginPath(); ctx.moveTo(x - c * R, y - s * R); ctx.lineTo(x + c * R, y + s * R);
      ctx.lineWidth = 0.12; ctx.strokeStyle = contorno(); ctx.stroke();
      ctx.lineWidth = 0.07; ctx.strokeStyle = a.corRotor; ctx.stroke();
    }
    circulo(ctx, x, y, 0.08, a.corMetal, ESP * 0.8);
  }

  desenhar(ctx, h, tempo) {
    const a = this.a, s = a.tamanho, c = a.casulo;
    ctx.save();
    ctx.globalAlpha = a.opacidade;
    ctx.translate(h.x, h.y);
    ctx.scale(h.direcao * s, s);
    ctx.rotate(-0.08);   // nariz levemente para baixo: voando para a frente
    desenharPeca(ctx, this.pecaCorpo, 0, 0, 0, null);
    this.desenharPiloto(ctx, tempo, h.x * 0.01);
    desenharPeca(ctx, this.pecaVidro, 0, 0, 0, null);
    desenharPeca(ctx, this.pecaPatins, 0, 0, 0, null);
    desenharPeca(ctx, this.pecaCasulo, 0, 0, 0, null);
    // clarão na boca do casulo logo depois de cada disparo
    if (h.clarao > 0) {
      ctx.globalAlpha = Math.min(1, h.clarao * 8) * a.opacidade;
      circulo(ctx, c.x + 0.25, c.y, 0.22, '#ffe27a', 0);
      circulo(ctx, c.x + 0.2, c.y, 0.12, '#ffffff', 0);
      ctx.globalAlpha = a.opacidade;
    }
    desenharPeca(ctx, this.pecaMetralhadora, 1.55, -0.62, -0.12, null);
    this.rotorPrincipal(ctx, tempo, a.velocidadeRotor || 22);
    this.rotorCauda(ctx, tempo, (a.velocidadeRotor || 22) * 1.6);
    ctx.restore();
    ctx.globalAlpha = 1;
  }
}

// ----------------------------------------------------------------- AVIÕES
// v0.8.2: refeitos a partir de imagens/referencias/bombardeiro.jpeg e jatos.jpeg,
// em perfil puro e no mesmo sistema de partes do helicóptero (peças paradas
// pré-renderizadas com volume; por quadro só o que se mexe) e com o mesmo robô piloto.
// Medidas em metros (x para a frente, y para cima), antes de "tamanho".

// Valores padrão das cores que as fichas antigas não tinham.
const PADRAO_AVIAO = { corRobo: '#e9eef2', corOlhos: '#5ff3ff', corMetalEscuro: '#5f6a75' };

// Robô piloto dentro da bolha: o mesmo do helicóptero, numa escala menor.
function pilotoNaCabine(arte, ctx, tempo, fase, x, y, k) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(k, k);
  arte.desenharPiloto(ctx, tempo, fase, 0, 0);
  ctx.restore();
}

// --- BOMBARDEIRO (especial do Jabuti) ---------------------------------------
// Blindado oliva com camuflagem areia, nariz de vidro, bolha com o robô, cauda dupla,
// dois motores com hélice (giram) e a porta de bombas embaixo, que ABRE quando o
// avião vai soltar as bombas (as bombas saem dela: aparencia.baia).
// aparencia: tamanho, opacidade, corCorpo (oliva), corAreia, corClaro, corEscuro,
//   corVidro, corMetal, corMetalEscuro, corHelice, corBomba, corFaixa, corRobo, corOlhos,
//   baia {x, y} = boca da porta de bombas
const BOMB = {
  fuselagem(g) {
    g.beginPath();
    g.moveTo(3.05, 0.0);
    g.quadraticCurveTo(3.05, 0.46, 2.45, 0.52);
    g.lineTo(0.6, 0.6);
    g.quadraticCurveTo(-1.0, 0.6, -2.4, 0.4);
    g.lineTo(-3.35, 0.34);
    g.quadraticCurveTo(-3.52, 0.22, -3.35, 0.1);
    g.lineTo(-2.4, -0.04);
    g.quadraticCurveTo(-1.0, -0.46, 0.6, -0.52);
    g.lineTo(2.4, -0.44);
    g.quadraticCurveTo(3.05, -0.4, 3.05, 0.0);
    g.closePath();
  },
  deriva(g, dx) {   // deriva arredondada (cauda dupla: uma atrás da outra)
    g.beginPath();
    g.moveTo(-2.6 + dx, 0.36);
    g.quadraticCurveTo(-2.75 + dx, 1.2, -3.05 + dx, 1.42);
    g.quadraticCurveTo(-3.35 + dx, 1.5, -3.5 + dx, 1.3);
    g.lineTo(-3.55 + dx, 0.3);
    g.closePath();
  },
  asa(g) {
    g.beginPath();
    g.moveTo(1.05, 0.1); g.quadraticCurveTo(-0.4, 0.26, -1.85, 0.34);
    g.quadraticCurveTo(-2.1, 0.28, -1.92, 0.16);
    g.lineTo(1.0, -0.24); g.closePath();
  },
  nacela(g, dx, dy) { retArred(g, 0.3 + dx, -0.44 + dy, 0.95, 0.44, 0.2); },
  nariz(g) { g.beginPath(); g.ellipse(2.78, 0.0, 0.3, 0.38, 0, 0, Math.PI * 2); },
  bolha(g) { g.beginPath(); g.ellipse(1.72, 0.5, 0.62, 0.46, 0, 0, Math.PI); g.closePath(); },   // metade de cima (y para cima)
  BAIA: [-1.25, 0.25, -0.46]     // porta de bombas: x de trás, x da frente, y da barriga
};

export class ArteBombardeiro extends ArteHelicoptero {
  constructor(def, chave) {
    super(def, chave);
    this.a = { ...PADRAO_AVIAO, corAreia: '#c9b57a', corBomba: '#4f5a2e', ...def.aparencia };
    this.chave = 'bomb2|' + chave + '|';
  }

  get pecaCorpo() {
    const a = this.a;
    return peca(this.chave + 'corpo', { x0: -3.75, y0: -0.75, x1: 3.2, y1: 1.6 }, (g) => {
      const manchas = [[-3.0, 0.25, 0.5, 0.16, a.corAreia], [-1.8, 0.35, 0.6, 0.18, a.corAreia], [-0.6, -0.2, 0.55, 0.22, a.corAreia],
        [0.6, 0.35, 0.5, 0.18, a.corAreia], [2.0, -0.2, 0.45, 0.2, a.corAreia], [-2.3, -0.05, 0.4, 0.12, a.corEscuro],
        [0.1, 0.05, 0.45, 0.16, a.corEscuro], [1.3, -0.35, 0.35, 0.12, a.corEscuro], [-3.2, 1.0, 0.25, 0.3, a.corAreia]];
      const camuflar = (forma) => {
        g.save(); forma(g); g.clip();
        g.globalAlpha = 0.85;
        for (const [x, y, rx, ry, cor] of manchas) { g.beginPath(); g.ellipse(x, y, rx, ry, 0.25, 0, Math.PI * 2); g.fillStyle = cor; g.fill(); }
        g.globalAlpha = 1; g.restore();
      };
      const parte = (forma, y0, y1) => sombreado(g, forma, a.corCorpo, a.corClaro, a.corEscuro, y0, y1, ESP, 0.2, 0.26, () => camuflar(forma));
      // deriva de lá (mais escura), estabilizador, deriva de cá
      sombreado(g, (gg) => BOMB.deriva(gg, 0.95), a.corEscuro, a.corCorpo, a.corEscuro, 0.3, 1.45, ESP);
      parte((gg) => retArred(gg, -3.7, 0.2, 1.45, 0.16, 0.08), 0.2, 0.36);
      parte((gg) => BOMB.deriva(gg, 0), 0.3, 1.5);
      g.strokeStyle = contorno(); g.lineWidth = ESP * 0.5; g.globalAlpha = 0.5;
      g.beginPath(); g.moveTo(-2.85, 0.75); g.lineTo(-3.2, 0.75); g.moveTo(-2.95, 1.1); g.lineTo(-3.3, 1.1); g.stroke();
      g.globalAlpha = 1;
      // fuselagem
      parte(BOMB.fuselagem, -0.52, 0.6);
      // nariz de vidro (com moldura) e janelinha lateral
      sombreado(g, BOMB.nariz, a.corVidro, '#ffffff', '#2f8fa0', -0.38, 0.38, ESP, 0.3, 0.3);
      g.strokeStyle = contorno(); g.lineWidth = ESP * 0.6;
      g.beginPath(); g.moveTo(2.62, 0.36); g.lineTo(2.62, -0.36); g.moveTo(2.52, 0.0); g.lineTo(3.06, 0.0); g.stroke();
      g.globalAlpha = 0.7; g.fillStyle = '#ffffff';
      g.beginPath(); g.ellipse(2.75, 0.2, 0.1, 0.05, -0.4, 0, Math.PI * 2); g.fill(); g.globalAlpha = 1;
      retArred(g, 2.05, 0.05, 0.22, 0.17, 0.04); g.fillStyle = '#2c3538'; g.fill(); g.lineWidth = ESP * 0.6; g.stroke();
      // interior escuro da bolha (o robô e o vidro vêm por cima)
      BOMB.bolha(g); g.fillStyle = '#2c3538'; g.fill();
      // emblema (casco de jabuti) na lateral, atrás da asa
      circulo(g, -2.45, 0.19, 0.15, a.corClaro, ESP * 0.7);
      g.beginPath();
      for (let k = 0; k < 6; k++) { const an = k * Math.PI / 3; g.lineTo(-2.45 + Math.cos(an) * 0.085, 0.19 + Math.sin(an) * 0.085); }
      g.closePath(); g.fillStyle = a.corFaixa; g.fill(); g.lineWidth = ESP * 0.5; g.strokeStyle = contorno(); g.stroke();
      // grade de ar, antena, linhas de painel e rebites (recortados dentro da fuselagem)
      g.save(); BOMB.fuselagem(g); g.clip();
      g.strokeStyle = contorno(); g.lineWidth = ESP * 0.6;
      for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(-0.15 + k * 0.08, 0.38); g.lineTo(-0.15 + k * 0.08, 0.5); g.stroke(); }
      g.lineWidth = ESP * 0.5; g.globalAlpha = 0.5;
      g.beginPath();
      for (const x of [-2.1, -0.95, 0.45, 2.45]) { g.moveTo(x, 0.62); g.lineTo(x - 0.03, -0.5); }
      g.stroke(); g.globalAlpha = 1;
      for (let x = -2.3; x < 2.3; x += 0.28) { circulo(g, x, 0.46 - Math.max(0, -x) * 0.05, 0.025, a.corEscuro, 0); circulo(g, x + 0.1, -0.38 + Math.max(0, -x) * 0.12, 0.025, a.corEscuro, 0); }
      g.restore();
      g.lineWidth = 0.05; g.strokeStyle = contorno(); g.beginPath(); g.moveTo(-0.6, 0.58); g.lineTo(-0.85, 0.95); g.stroke();
      circulo(g, -0.86, 0.96, 0.05, a.corMetal, ESP * 0.5);
      // motor de lá (mais escuro e à frente), asa, motor de cá
      this.motor(g, 0.55, 0.08, true);
      parte(BOMB.asa, -0.2, 0.3);
      this.motor(g, 0, 0, false);
    });
  }

  // Nacela com o anel do capô (areia), escapamentos e o cone da hélice.
  motor(g, dx, dy, longe) {
    const a = this.a, esc = longe ? a.corEscuro : a.corCorpo;
    sombreado(g, (gg) => BOMB.nacela(gg, dx, dy), esc, a.corClaro, a.corEscuro, -0.44 + dy, dy, ESP);
    sombreado(g, (gg) => retArred(gg, 0.98 + dx, -0.47 + dy, 0.27, 0.5, 0.12), longe ? '#a89660' : a.corAreia, '#efe3b8', '#8f7c48', -0.47 + dy, 0.03 + dy, ESP);
    for (const ex of [0.45, 0.7]) sombreado(g, (gg) => retArred(gg, ex + dx - 0.2, -0.52 + dy, 0.3, 0.09, 0.04), a.corMetalEscuro, a.corMetal, '#2f3438', -0.52 + dy, -0.43 + dy, ESP * 0.6);
    // cone (spinner)
    sombreado(g, (gg) => { gg.beginPath(); gg.moveTo(1.25 + dx, -0.36 + dy); gg.quadraticCurveTo(1.62 + dx, -0.24 + dy, 1.66 + dx, -0.21 + dy);
      gg.quadraticCurveTo(1.62 + dx, -0.17 + dy, 1.25 + dx, -0.06 + dy); gg.closePath(); }, a.corMetal, '#e6ecf0', a.corMetalEscuro, -0.36 + dy, -0.06 + dy, ESP);
  }

  // Interior da porta de bombas (escuro) com as bombas penduradas.
  get pecaBaia() {
    const a = this.a, [x0, x1, y] = BOMB.BAIA;
    return peca(this.chave + 'baia', { x0: x0 - 0.1, y0: y - 0.35, x1: x1 + 0.1, y1: y + 0.1 }, (g) => {
      retArred(g, x0, y - 0.14, x1 - x0, 0.2, 0.05); g.fillStyle = '#1f2326'; g.fill();
      g.lineWidth = ESP * 0.6; g.strokeStyle = contorno(); g.stroke();
    });
  }
  get pecaBomba() {
    const a = this.a;
    return peca(this.chave + 'bomba', { x0: -0.45, y0: -0.16, x1: 0.45, y1: 0.16 }, (g) => {
      sombreado(g, (gg) => { gg.beginPath(); gg.ellipse(0, 0, 0.36, 0.12, 0, 0, Math.PI * 2); }, a.corBomba, '#8a9a5b', '#2f3a1e', -0.12, 0.12, ESP * 0.7);
      g.fillStyle = '#f2c230'; g.fillRect(0.12, -0.11, 0.05, 0.22);
      g.fillStyle = '#d8452f'; g.fillRect(-0.2, -0.115, 0.05, 0.23);
      g.beginPath(); g.moveTo(-0.32, 0.0); g.lineTo(-0.44, 0.1); g.lineTo(-0.44, -0.1); g.closePath();
      g.fillStyle = a.corMetalEscuro; g.fill(); g.lineWidth = ESP * 0.5; g.strokeStyle = contorno(); g.stroke();
    });
  }
  get pecaVidro() {
    const a = this.a;
    return peca(this.chave + 'vidro', { x0: 1.0, y0: 0.4, x1: 2.45, y1: 1.05 }, (g) => {
      BOMB.bolha(g); g.globalAlpha = 0.38; g.fillStyle = a.corVidro; g.fill(); g.globalAlpha = 1;
      g.save(); BOMB.bolha(g); g.clip();
      g.globalAlpha = 0.75; g.fillStyle = '#ffffff';
      g.beginPath(); g.ellipse(1.55, 0.86, 0.28, 0.06, -0.2, 0, Math.PI * 2); g.fill();
      g.globalAlpha = 1; g.restore();
      BOMB.bolha(g); g.lineWidth = ESP * 1.1; g.strokeStyle = contorno(); g.stroke();
      g.beginPath(); g.moveTo(1.98, 0.92); g.quadraticCurveTo(2.02, 0.7, 1.98, 0.5);
      g.lineWidth = ESP * 1.3; g.strokeStyle = a.corCorpo; g.stroke(); g.lineWidth = ESP * 0.5; g.strokeStyle = contorno(); g.stroke();
    });
  }

  // Hélice vista de lado: disco borrado + 3 pás que "giram" (comprimento aparente) + marcas de giro.
  helice(ctx, x, y, tempo, vel, R) {
    const a = this.a;
    ctx.globalAlpha = 0.22 * a.opacidade;
    ctx.fillStyle = a.corHelice;
    ctx.beginPath(); ctx.ellipse(x, y, 0.07, R, 0, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 0.5 * a.opacidade; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 0.025;
    ctx.beginPath(); ctx.ellipse(x + 0.08, y, 0.12, R * 0.95, 0, -1.2, 1.2); ctx.stroke();
    ctx.globalAlpha = a.opacidade;
    for (let k = 0; k < 3; k++) {
      const L = Math.cos(tempo * vel + k * 2.094) * R;
      if (Math.abs(L) < 0.06) continue;
      const y0 = Math.min(y, y + L);
      ctx.fillStyle = contorno(); ctx.fillRect(x - 0.05, y0 - 0.02, 0.1, Math.abs(L) + 0.04);
      ctx.fillStyle = a.corMetalEscuro; ctx.fillRect(x - 0.03, y0, 0.06, Math.abs(L));
    }
  }

  desenhar(ctx, h, tempo) {
    const a = this.a, s = a.tamanho, [bx0, bx1, by] = BOMB.BAIA;
    const aberta = Math.max(0, Math.min(1, h.baia || 0));
    ctx.save();
    ctx.globalAlpha = a.opacidade;
    ctx.translate(h.x, h.y);
    ctx.scale(h.direcao * s, s);
    ctx.rotate(Math.sin(tempo * 1.3) * 0.015);   // balança de leve no ar
    // hélice do motor de lá fica atrás do corpo
    this.helice(ctx, 2.22, -0.13, tempo, 41, 0.46);
    desenharPeca(ctx, this.pecaCorpo, 0, 0, 0, null);
    pilotoNaCabine(this, ctx, tempo, h.x * 0.01, 1.72, 0.5, 0.95);
    desenharPeca(ctx, this.pecaVidro, 0, 0, 0, null);
    this.helice(ctx, 1.67, -0.21, tempo, 38, 0.46);
    // porta de bombas: abre para baixo; com ela aberta aparecem as bombas que faltam cair
    if (aberta > 0.02) {
      desenharPeca(ctx, this.pecaBaia, 0, 0, 0, null);
      const restam = h.def ? Math.min(3, h.def.misseis - (h.disparados || 0)) : 3;
      for (let k = 0; k < restam; k++) desenharPeca(ctx, this.pecaBomba, bx0 + 0.35 + k * 0.42, by - 0.1 - 0.08 * aberta, 0, null);
    }
    const ang = aberta * 1.1, meio = (bx1 - bx0) / 2 * 0.62;   // duas portas curtas, uma em cada ponta
    ctx.lineCap = 'round';
    for (const [hx, sentido] of [[bx0, 1], [bx1, -1]]) {
      const ex = hx + Math.cos(ang) * meio * sentido, ey = by - Math.sin(ang) * meio;
      ctx.beginPath(); ctx.moveTo(hx, by); ctx.lineTo(ex, ey);
      ctx.lineWidth = 0.1; ctx.strokeStyle = contorno(); ctx.stroke();
      ctx.lineWidth = 0.055; ctx.strokeStyle = aberta > 0.02 ? a.corEscuro : a.corCorpo; ctx.stroke();
    }
    ctx.restore();
    ctx.globalAlpha = 1;
  }
}

// --- CAÇA (especial da Lebre) -----------------------------------------------
// Azul e branco com faixas, nariz claro com pitô, bolha grande com o robô, deriva
// enflechada, asa delta com mísseis de ponta vermelha, tomada de ar com aro dourado
// e a chama do motor (laranja por fora, amarela, miolo ciano) tremendo.
// aparencia: tamanho, opacidade, corCorpo (azul), corClaro, corEscuro, corFaixa (branco),
//   corDourado, corVidro, corMetal, corMetalEscuro, corMissil, corRobo, corOlhos
const JATO = {
  corpo(g) {
    g.beginPath();
    g.moveTo(3.05, -0.06);
    g.quadraticCurveTo(2.3, 0.24, 1.55, 0.3);
    g.lineTo(-1.6, 0.32);
    g.lineTo(-2.45, 0.28);
    g.lineTo(-2.52, -0.2);
    g.lineTo(-1.6, -0.3);
    g.lineTo(1.2, -0.33);
    g.quadraticCurveTo(2.3, -0.3, 3.05, -0.06);
    g.closePath();
  },
  deriva(g) {
    g.beginPath();
    g.moveTo(-0.95, 0.3); g.lineTo(-1.95, 1.38); g.lineTo(-2.45, 1.4);
    g.quadraticCurveTo(-2.55, 1.36, -2.5, 1.25); g.lineTo(-2.3, 0.28); g.closePath();
  },
  asa(g) {
    g.beginPath();
    g.moveTo(0.85, -0.1); g.lineTo(-1.55, -0.52); g.quadraticCurveTo(-1.85, -0.55, -1.9, -0.46);
    g.lineTo(-1.3, -0.06); g.closePath();
  },
  profundor(g) {
    g.beginPath();
    g.moveTo(-1.75, -0.12); g.lineTo(-2.55, -0.45); g.quadraticCurveTo(-2.75, -0.46, -2.7, -0.36); g.lineTo(-2.3, -0.06); g.closePath();
  },
  bolha(g) { g.beginPath(); g.ellipse(1.0, 0.3, 0.95, 0.42, 0, 0, Math.PI); g.closePath(); }   // metade de cima
};

export class ArteJato extends ArteHelicoptero {
  constructor(def, chave) {
    super(def, chave);
    this.a = { ...PADRAO_AVIAO, corDourado: '#e3b341', corMissil: '#e8ecef', ...def.aparencia };
    this.chave = 'jato2|' + chave + '|';
  }

  get pecaCorpo() {
    const a = this.a;
    return peca(this.chave + 'corpo', { x0: -2.85, y0: -0.8, x1: 3.35, y1: 1.5 }, (g) => {
      // profundor de lá, deriva (azul com painel branco e friso dourado)
      sombreado(g, JATO.profundor, a.corEscuro, a.corCorpo, a.corEscuro, -0.46, -0.06, ESP);
      sombreado(g, JATO.deriva, a.corCorpo, a.corClaro, a.corEscuro, 0.28, 1.4, ESP, 0.15, 0.2, () => {
        g.beginPath(); g.moveTo(-1.55, 0.45); g.lineTo(-2.15, 1.15); g.lineTo(-2.3, 1.12); g.lineTo(-2.05, 0.45); g.closePath();
        g.fillStyle = a.corFaixa; g.fill(); g.lineWidth = ESP * 0.7; g.strokeStyle = a.corDourado; g.stroke();
      });
      // bocal do motor atrás
      sombreado(g, (gg) => { gg.beginPath(); gg.moveTo(-2.4, 0.24); gg.lineTo(-2.78, 0.18); gg.lineTo(-2.78, -0.14); gg.lineTo(-2.4, -0.2); gg.closePath(); },
        '#4a4f55', '#8d99a6', '#2a2e33', -0.2, 0.24, ESP);
      g.beginPath(); g.ellipse(-2.78, 0.02, 0.05, 0.16, 0, 0, Math.PI * 2); g.fillStyle = '#ff9a3c'; g.fill();
      // corpo azul com a barriga clara, faixas brancas em chevron e nariz claro
      sombreado(g, JATO.corpo, a.corCorpo, '#7fb6ff', a.corEscuro, -0.33, 0.32, ESP, 0.2, 0.24, () => {
        g.fillStyle = a.corClaro; g.fillRect(-2.6, -0.4, 6, 0.16);
        g.strokeStyle = a.corFaixa; g.lineJoin = 'round';
        for (const [dy, w] of [[0.12, 0.07], [-0.02, 0.05]]) {
          g.lineWidth = w; g.beginPath(); g.moveTo(-1.9, dy); g.lineTo(0.2, dy); g.lineTo(0.55, dy + 0.18); g.lineTo(1.7, dy + 0.18); g.stroke();
        }
        g.fillStyle = a.corClaro; g.beginPath(); g.moveTo(2.25, 0.4); g.quadraticCurveTo(2.15, -0.05, 2.25, -0.45); g.lineTo(3.2, -0.45); g.lineTo(3.2, 0.4); g.closePath(); g.fill();
        g.strokeStyle = a.corEscuro; g.lineWidth = 0.04; g.beginPath(); g.moveTo(2.25, 0.4); g.quadraticCurveTo(2.15, -0.05, 2.25, -0.45); g.stroke();
      });
      // pitô na ponta
      g.lineWidth = 0.035; g.strokeStyle = contorno(); g.beginPath(); g.moveTo(3.0, -0.06); g.lineTo(3.3, -0.06); g.stroke();
      // interior escuro da bolha (robô e vidro por cima)
      JATO.bolha(g); g.fillStyle = '#2c3538'; g.fill();
      sombreado(g, (gg) => retArred(gg, 0.55, 0.3, 0.2, 0.48, 0.06), '#55606a', '#8d99a6', '#3a4249', 0.3, 0.78, ESP * 0.6);
      // tomada de ar com aro dourado
      sombreado(g, (gg) => retArred(gg, 0.15, -0.34, 0.55, 0.3, 0.08), '#2c3538', '#4a555c', '#1c2226', -0.34, -0.04, ESP);
      g.lineWidth = 0.05; g.strokeStyle = a.corDourado; retArred(g, 0.15, -0.34, 0.55, 0.3, 0.08); g.stroke();
      // aleta pequena sobre o dorso, linhas e rebites
      sombreado(g, (gg) => { gg.beginPath(); gg.moveTo(-0.25, 0.3); gg.lineTo(-0.45, 0.5); gg.lineTo(-0.52, 0.48); gg.lineTo(-0.45, 0.3); gg.closePath(); },
        a.corMetal, '#e6ecf0', a.corMetalEscuro, 0.3, 0.5, ESP * 0.7);
      g.strokeStyle = contorno(); g.lineWidth = ESP * 0.5; g.globalAlpha = 0.45;
      g.beginPath(); for (const x of [-1.4, -0.6, 1.95]) { g.moveTo(x, 0.31); g.lineTo(x, -0.32); } g.stroke();
      g.globalAlpha = 1;
      for (let x = -2.2; x < 2.0; x += 0.35) circulo(g, x, 0.25, 0.02, a.corEscuro, 0);
      // profundor de cá e asa delta com o friso dourado
      sombreado(g, (gg) => { gg.save(); gg.translate(0.12, -0.04); JATO.profundor(gg); gg.restore(); }, a.corCorpo, a.corClaro, a.corEscuro, -0.5, -0.1, ESP);
      sombreado(g, JATO.asa, a.corCorpo, a.corClaro, a.corEscuro, -0.55, -0.06, ESP, 0.25, 0.2, () => {
        g.strokeStyle = a.corFaixa; g.lineWidth = 0.05; g.beginPath(); g.moveTo(0.4, -0.13); g.lineTo(-1.4, -0.43); g.stroke();
      });
      g.lineWidth = 0.04; g.strokeStyle = a.corDourado; g.beginPath(); g.moveTo(-1.55, -0.52); g.quadraticCurveTo(-1.85, -0.55, -1.9, -0.46); g.stroke();
      circulo(g, -1.0, -0.4, 0.045, a.corVidro, ESP * 0.4);
      // mísseis debaixo da asa (ponta vermelha, faixa dourada)
      for (const [mx, my] of [[-0.35, -0.6], [0.15, -0.5]]) {
        sombreado(g, (gg) => retArred(gg, mx - 0.5, my - 0.06, 0.9, 0.12, 0.06), a.corMissil, '#ffffff', '#9aa4ad', my - 0.06, my + 0.06, ESP * 0.7);
        g.beginPath(); g.moveTo(mx + 0.4, my - 0.06); g.quadraticCurveTo(mx + 0.62, my, mx + 0.4, my + 0.06); g.closePath();
        g.fillStyle = '#d8452f'; g.fill(); g.lineWidth = ESP * 0.6; g.strokeStyle = contorno(); g.stroke();
        g.fillStyle = a.corDourado; g.fillRect(mx + 0.22, my - 0.06, 0.06, 0.12);
        g.beginPath(); g.moveTo(mx - 0.5, my + 0.06); g.lineTo(mx - 0.62, my + 0.13); g.lineTo(mx - 0.4, my + 0.06); g.closePath();
        g.fillStyle = a.corMetal; g.fill(); g.stroke();
      }
    });
  }

  get pecaVidro() {
    const a = this.a;
    return peca(this.chave + 'vidro', { x0: -0.05, y0: 0.2, x1: 2.05, y1: 0.8 }, (g) => {
      JATO.bolha(g); g.globalAlpha = 0.36; g.fillStyle = a.corVidro; g.fill(); g.globalAlpha = 1;
      g.save(); JATO.bolha(g); g.clip();
      g.globalAlpha = 0.75; g.fillStyle = '#ffffff';
      g.beginPath(); g.ellipse(0.75, 0.62, 0.42, 0.06, -0.08, 0, Math.PI * 2); g.fill();
      g.globalAlpha = 1; g.restore();
      JATO.bolha(g); g.lineWidth = ESP * 1.1; g.strokeStyle = contorno(); g.stroke();
      g.beginPath(); g.moveTo(1.45, 0.66); g.quadraticCurveTo(1.52, 0.48, 1.5, 0.32);
      g.lineWidth = ESP * 1.3; g.strokeStyle = a.corCorpo; g.stroke(); g.lineWidth = ESP * 0.5; g.strokeStyle = contorno(); g.stroke();
    });
  }

  // Chama do motor: três camadas (laranja, amarela, miolo ciano) que tremem.
  chama(ctx, tempo) {
    const tr = Math.sin(tempo * 37) * 0.5 + Math.sin(tempo * 23 + 1) * 0.5;
    const L = 0.75 + tr * 0.22, x = -2.78, y = 0.02;
    const camada = (comp, alt, cor) => {
      ctx.fillStyle = cor;
      ctx.beginPath();
      ctx.moveTo(x, y + alt);
      ctx.quadraticCurveTo(x - comp * 0.55, y + alt * 1.2, x - comp, y + Math.sin(tempo * 31) * 0.04);
      ctx.quadraticCurveTo(x - comp * 0.55, y - alt * 1.2, x, y - alt);
      ctx.closePath(); ctx.fill();
    };
    camada(L, 0.17, '#ff7b39');
    camada(L * 0.72, 0.12, '#ffd23f');
    camada(L * 0.4, 0.07, '#bff6ff');
  }

  desenhar(ctx, h, tempo) {
    const a = this.a, s = a.tamanho;
    ctx.save();
    ctx.globalAlpha = a.opacidade;
    ctx.translate(h.x, h.y);
    ctx.scale(h.direcao * s, s);
    ctx.rotate(-0.04 + Math.sin(tempo * 1.7) * 0.012);
    this.chama(ctx, tempo);
    desenharPeca(ctx, this.pecaCorpo, 0, 0, 0, null);
    pilotoNaCabine(this, ctx, tempo, h.x * 0.01, 1.05, 0.34, 0.9);
    desenharPeca(ctx, this.pecaVidro, 0, 0, 0, null);
    ctx.restore();
    ctx.globalAlpha = 1;
  }
}

// Fábrica usada pelo apoio aéreo (src/engine/apoio.js).
export function arteAviao(def, chave) {
  return def.aeronave === 'bombardeiro' ? new ArteBombardeiro(def, chave) : new ArteJato(def, chave);
}

guardarPecas(ArteDrone);
guardarPecas(ArteHelicoptero);
guardarPecas(ArteBombardeiro);
guardarPecas(ArteJato);
