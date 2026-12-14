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
      const parte = (forma, y0, y1) => {
        forma(g); g.fillStyle = a.corCorpo; g.fill();
        camuflar(forma);
        g.save(); forma(g); g.clip();
        const h = y1 - y0;
        g.globalAlpha = 0.35; g.fillStyle = a.corClaro; g.fillRect(-5, y1 - h * 0.25, 10, h * 0.25 + 0.1);
        g.globalAlpha = 0.45; g.fillStyle = a.corEscuro; g.fillRect(-5, y0 - 0.1, 10, h * 0.28 + 0.1);
        g.globalAlpha = 1; g.restore();
        forma(g); g.lineWidth = ESP; g.strokeStyle = contorno(); g.stroke();
      };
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

  desenharPiloto(ctx, tempo, fase) {
    const a = this.a, x = 1.0, y = 0.2;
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
