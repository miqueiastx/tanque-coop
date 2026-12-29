// ============================================================================
// PROJÉTEIS balísticos com memória pré-alocada. Cada projétil leva a ficha da
// arma que o disparou. Ao tocar o chão ou um veículo de outra equipe, chama
// aoImpactar(arma, x, y, equipe, mult, alvoDireto).
// Projétil GUIADO (míssil): recebe um alvo (qualquer objeto com x, y e vivo) e
// uma curva máxima (rad/s); a cada passo vira em direção ao alvo sem mudar a
// velocidade. Alvo destruído = segue reto. Projétil com projetil.forma
// 'missil' é desenhado como um míssil apontando para onde vai.
//
// Desenho (projetil.forma na ficha da arma):
//   (nenhuma)  granada de canhão: corpo ogival com cinta de latão + brilho atrás
//   'bala'     traçante de metralhadora: risco luminoso
//   'missil'   corpo, ponta, aletas, chama tremendo e rastro de fumaça
//              (projetil.fumacaCada = segundos entre baforadas)
//   'bomba'    bomba redonda com aletas, girando, pavio soltando faíscas
//   'bola'     bolinha redonda com brilho (v0.11.2: chiclete, estalinho, bexiga);
//              projetil.detalhe: 'no' (nó de bexiga) ou 'papel' (rabinho torcido),
//              na cor projetil.corDetalhe
// As formas são pré-desenhadas uma vez por arma (cache) e só giradas.
// v0.12.0: arma.perfura = N -> o projétil ATRAVESSA até N inimigos depois do primeiro
// (cada um leva o dano uma vez; no chão ele para).

// ============================================================================
import { peca, desenharPeca, sombreado, retArred, circulo, contorno } from './arte-veiculo.js';
import { FUMACA, FAISCA, BOLHA } from './particulas.js';

const ESP = 0.035, raioBolha = (pj) => pj.raio * 0.5 * Math.random();

function pecaGranada(id, p) {
  const r = p.raio;
  return peca('proj|' + id, { x0: -1.7 * r, y0: -1.1 * r, x1: 1.8 * r, y1: 1.1 * r }, (g) => {
    const corpo = (gg) => {
      gg.beginPath();
      gg.moveTo(-1.5 * r, -0.8 * r);
      gg.lineTo(0.4 * r, -0.8 * r);
      gg.quadraticCurveTo(1.5 * r, -0.7 * r, 1.65 * r, 0);
      gg.quadraticCurveTo(1.5 * r, 0.7 * r, 0.4 * r, 0.8 * r);
      gg.lineTo(-1.5 * r, 0.8 * r);
      gg.closePath();
    };
    sombreado(g, corpo, p.cor, 'rgba(255,255,255,0.35)', 'rgba(0,0,0,0.3)', -0.8 * r, 0.8 * r, Math.min(ESP, r * 0.25), 0.3, 0.3);
    g.fillStyle = '#d9a441';
    g.fillRect(-1.2 * r, -0.8 * r, 0.35 * r, 1.6 * r);
    g.lineWidth = Math.min(ESP, r * 0.25) * 0.7; g.strokeStyle = contorno();
    g.strokeRect(-1.2 * r, -0.8 * r, 0.35 * r, 1.6 * r);
  });
}

function pecaMissil(id, p) {
  const r = p.raio, L = p.comprimento || r * 5;
  return peca('proj|' + id, { x0: -0.55 * L, y0: -2.2 * r, x1: 0.55 * L, y1: 2.2 * r }, (g) => {
    const e = Math.min(ESP, r * 0.3);
    // aletas
    for (const s of [-1, 1]) {
      g.beginPath();
      g.moveTo(-0.5 * L, s * r * 0.8); g.lineTo(-0.52 * L, s * r * 2.0); g.lineTo(-0.3 * L, s * r * 0.8); g.closePath();
      g.fillStyle = p.corPonta || p.cor; g.fill(); g.lineWidth = e; g.strokeStyle = contorno(); g.stroke();
    }
    // corpo
    sombreado(g, (gg) => retArred(gg, -0.5 * L, -r, 0.82 * L, 2 * r, r * 0.4), p.cor, '#ffffff', 'rgba(0,0,0,0.25)', -r, r, e, 0.3, 0.3);
    // ponta
    g.beginPath();
    g.moveTo(0.3 * L, -r); g.quadraticCurveTo(0.5 * L, -r * 0.6, 0.52 * L, 0); g.quadraticCurveTo(0.5 * L, r * 0.6, 0.3 * L, r); g.closePath();
    g.fillStyle = p.corPonta || p.cor; g.fill(); g.lineWidth = e; g.strokeStyle = contorno(); g.stroke();
    // faixa
    g.fillStyle = contorno(); g.fillRect(0.05 * L, -r, 0.04 * L, 2 * r);
  });
}

function pecaBomba(id, p) {
  const r = p.raio;
  return peca('proj|' + id, { x0: -2.0 * r, y0: -1.2 * r, x1: 1.2 * r, y1: 1.2 * r }, (g) => {
    const e = Math.min(ESP * 1.4, r * 0.2);
    // aletas da cauda
    retArred(g, -1.9 * r, -0.75 * r, 0.5 * r, 1.5 * r, 0.1 * r);
    g.fillStyle = p.cor; g.fill(); g.lineWidth = e; g.strokeStyle = contorno(); g.stroke();
    g.fillRect(-1.5 * r, -0.2 * r, 0.6 * r, 0.4 * r); g.strokeRect(-1.5 * r, -0.2 * r, 0.6 * r, 0.4 * r);
    // corpo redondo
    g.beginPath(); g.ellipse(0, 0, 1.1 * r, r, 0, 0, Math.PI * 2);
    g.fillStyle = p.cor; g.fill();
    g.save(); g.clip();
    g.fillStyle = p.corRastro; g.fillRect(-0.35 * r, -r, 0.25 * r, 2 * r);           // faixa colorida
    g.fillStyle = 'rgba(255,255,255,0.25)';
    g.beginPath(); g.ellipse(0.2 * r, 0.45 * r, 0.5 * r, 0.22 * r, -0.2, 0, Math.PI * 2); g.fill();
    g.restore();
    g.beginPath(); g.ellipse(0, 0, 1.1 * r, r, 0, 0, Math.PI * 2); g.lineWidth = e; g.strokeStyle = contorno(); g.stroke();
    circulo(g, 1.0 * r, 0, 0.18 * r, '#8d8580', e * 0.7);
  });
}

function pecaBola(id, p) {
  const r = p.raio;
  return peca('proj|' + id, { x0: -1.9 * r, y0: -1.15 * r, x1: 1.15 * r, y1: 1.15 * r }, (g) => {
    const e = Math.min(ESP * 1.2, r * 0.18);
    if (p.detalhe === 'no' || p.detalhe === 'papel') {
      g.beginPath();
      if (p.detalhe === 'no') { g.moveTo(-0.85 * r, 0); g.lineTo(-1.4 * r, -0.35 * r); g.lineTo(-1.4 * r, 0.35 * r); }
      else { g.moveTo(-0.7 * r, 0); g.lineTo(-1.8 * r, -0.5 * r); g.lineTo(-1.5 * r, 0); g.lineTo(-1.8 * r, 0.5 * r); }
      g.closePath(); g.fillStyle = p.corDetalhe || p.cor; g.fill(); g.lineWidth = e; g.strokeStyle = contorno(); g.stroke();
    }
    g.beginPath(); g.ellipse(0, 0, 1.05 * r, r, 0, 0, Math.PI * 2);
    g.fillStyle = p.cor; g.fill();
    g.fillStyle = 'rgba(255,255,255,0.45)';
    g.beginPath(); g.ellipse(0.25 * r, 0.4 * r, 0.38 * r, 0.22 * r, -0.4, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.ellipse(0, 0, 1.05 * r, r, 0, 0, Math.PI * 2); g.lineWidth = e; g.strokeStyle = contorno(); g.stroke();
  });
}

export class Projeteis {
  constructor(limite) {
    this.n = limite;
    this.ativo = new Uint8Array(limite);
    this.x = new Float32Array(limite); this.y = new Float32Array(limite);
    this.vx = new Float32Array(limite); this.vy = new Float32Array(limite);
    this.px = new Float32Array(limite); this.py = new Float32Array(limite); // posição anterior (rastro)
    this.vida = new Float32Array(limite);
    this.mult = new Float32Array(limite);
    this.equipe = new Int8Array(limite);
    this.arma = new Array(limite).fill(null);
    this.alvo = new Array(limite).fill(null);
    this.curva = new Float32Array(limite);
    this.idade = new Float32Array(limite);    // segundos desde o disparo: o rastro nunca passa da boca do cano (v0.18.2)
    this.fumaca = new Float32Array(limite);   // relógio do rastro de fumaça (mísseis)
    this.atingidos = new Array(limite).fill(null);   // quem um tiro que atravessa já acertou (v0.12.0)
    this.cursor = 0;
    this.particulas = null;                    // definido pela partida (rastros)
    this.meio = null;                          // v0.55.0: debaixo d'água { tiros, rastro } (src/game/agua.js)
    this.pecas = new Map();                    // arma -> forma pré-desenhada
  }

  // Debaixo d'água: velocidade x k, gravidade x k² e vida / k dão o MESMO caminho, só que mais devagar (a mira continua certa).
  // Arma feita para a água (naAgua) já vem com os números dela.
  ritmo(arma) { return this.meio && !arma.naAgua ? this.meio.tiros : 1; }

  disparar(arma, x, y, vx, vy, equipe, mult, alvo, curva) {
    const lento = this.ritmo(arma); vx *= lento; vy *= lento;
    for (let k = 0; k < this.n; k++) {
      const i = (this.cursor + k) % this.n;
      if (this.ativo[i]) continue;
      this.cursor = (i + 1) % this.n;
      this.ativo[i] = 1;
      this.x[i] = x; this.y[i] = y; this.px[i] = x; this.py[i] = y;
      this.vx[i] = vx; this.vy[i] = vy;
      this.vida[i] = arma.tempoVida / lento;
      this.mult[i] = mult;
      this.equipe[i] = equipe;
      this.arma[i] = arma;
      this.alvo[i] = alvo || null;
      this.curva[i] = curva || 0;
      this.fumaca[i] = 0; this.idade[i] = 0;
      if (arma.perfura) { const l = this.atingidos[i] || (this.atingidos[i] = []); l.length = 0; }
      return true;
    }
    return false; // sem espaço: tiro ignorado
  }

  atualizar(dt, gravidade, terreno, alvos, aoImpactar) {
    for (let i = 0; i < this.n; i++) {
      if (!this.ativo[i]) continue;
      const arma = this.arma[i];
      this.vida[i] -= dt; this.idade[i] += dt;
      if (this.vida[i] <= 0) { this.ativo[i] = 0; continue; }
      this.px[i] = this.x[i]; this.py[i] = this.y[i];
      const lento = this.ritmo(arma);
      this.vy[i] -= gravidade * arma.gravidadeMult * lento * lento * dt;
      const alvo = this.alvo[i];
      if (alvo !== null) {
        if (!alvo.vivo) this.alvo[i] = null;
        else {
          const vel = Math.hypot(this.vx[i], this.vy[i]);
          const atual = Math.atan2(this.vy[i], this.vx[i]);
          let d = Math.atan2(alvo.y - this.y[i], alvo.x - this.x[i]) - atual;
          d = Math.atan2(Math.sin(d), Math.cos(d));
          const max = this.curva[i] * dt;
          const novo = atual + (d > max ? max : (d < -max ? -max : d));
          this.vx[i] = Math.cos(novo) * vel; this.vy[i] = Math.sin(novo) * vel;
        }
      }
      // Rastro de fumaça dos mísseis e faíscas do pavio das bombas.
      const pj = arma.projetil, pt = this.particulas;
      if (pt && (pj.forma === 'missil' || pj.forma === 'bomba')) {
        this.fumaca[i] -= dt;
        if (this.fumaca[i] <= 0) {
          if (pj.forma === 'missil') {
            this.fumaca[i] = pj.fumacaCada || 0.03;
            const vel = Math.hypot(this.vx[i], this.vy[i]) || 1, L = (pj.comprimento || pj.raio * 5) * 0.55;
            pt.emitir(this.x[i] - this.vx[i] / vel * L, this.y[i] - this.vy[i] / vel * L, (Math.random() - 0.5) * 0.6, (Math.random() - 0.5) * 0.6 + 0.3,
              0.4 + Math.random() * 0.2, pj.raio * 1.2, pj.corRastro, 0.4, FUMACA);
          } else {
            this.fumaca[i] = 0.05;
            pt.emitir(this.x[i], this.y[i] + pj.raio, (Math.random() - 0.5) * 3, 2 + Math.random() * 2, 0.25, 0.05, '#ffd23f', -8, FAISCA);
          }
        }
      }
      if (this.meio && pt && pj.forma !== 'missil' && pj.forma !== 'bomba') {   // rastro de bolhas
        this.fumaca[i] -= dt;
        if (this.fumaca[i] <= 0) { this.fumaca[i] = this.meio.rastro[pj.forma === 'bala' ? 'bala' : 'tiro']; pt.emitir(this.x[i], this.y[i], (Math.random() - 0.5) * 0.5, 0.2, 0.45 + Math.random() * 0.4, 0.05 + Math.min(0.12, raioBolha(pj)), '#ffffff', 1.4, BOLHA); }
      }
      // Subpassos para não atravessar veículos finos em alta velocidade.
      const dist = Math.hypot(this.vx[i], this.vy[i]) * dt;
      const sub = Math.max(1, Math.ceil(dist / 0.4));
      const h = dt / sub;
      const raio = arma.projetil.raio;
      for (let s = 0; s < sub && this.ativo[i]; s++) {
        this.x[i] += this.vx[i] * h;
        this.y[i] += this.vy[i] * h;
        const x = this.x[i], y = this.y[i];
        if (x < 0 || x > terreno.comprimento) { this.ativo[i] = 0; break; }
        if (y <= terreno.alturaEm(x)) {
          this.ativo[i] = 0;
          aoImpactar(arma, x, terreno.alturaEm(x), this.equipe[i], this.mult[i], null);
          break;
        }
        for (let a = 0; a < alvos.length; a++) {
          const v = alvos[a];
          if (!v.vivo || v.equipe === this.equipe[i]) continue;
          if (v.contem(x, y, raio)) {
            if (arma.perfura) {
              const l = this.atingidos[i];
              if (l.includes(v)) continue;
              l.push(v);
              if (l.length > arma.perfura) this.ativo[i] = 0;
              aoImpactar(arma, x, y, this.equipe[i], this.mult[i], v);
              if (!this.ativo[i]) break;
              continue;
            }
            this.ativo[i] = 0;
            aoImpactar(arma, x, y, this.equipe[i], this.mult[i], v);
            break;
          }
        }
      }
    }
  }

  forma(arma) {
    let f = this.pecas.get(arma);
    if (!f) {
      const p = arma.projetil, id = arma.nome + '|' + (p.forma || 'granada') + '|' + p.raio;
      f = p.forma === 'missil' ? pecaMissil(id, p) : p.forma === 'bomba' ? pecaBomba(id, p) : p.forma === 'bola' ? pecaBola(id, p) : pecaGranada(id, p);
      this.pecas.set(arma, f);
    }
    return f;
  }

  desenhar(ctx) {
    ctx.lineCap = 'round';
    for (let i = 0; i < this.n; i++) {
      if (!this.ativo[i]) continue;
      const arma = this.arma[i], p = arma.projetil, x = this.x[i], y = this.y[i];
      const vx = this.vx[i], vy = this.vy[i];
      if (p.forma === 'bala') {
        // traçante: brilho largo + miolo claro
        const r1 = Math.min(0.03, this.idade[i]), r2 = Math.min(0.02, this.idade[i]);
        ctx.globalAlpha = 0.5;
        ctx.strokeStyle = p.corRastro;
        ctx.lineWidth = p.raio * 2.4;
        ctx.beginPath(); ctx.moveTo(x - vx * r1, y - vy * r1); ctx.lineTo(x, y); ctx.stroke();
        ctx.globalAlpha = 1;
        ctx.strokeStyle = p.cor;
        ctx.lineWidth = p.raio * 1.1;
        ctx.beginPath(); ctx.moveTo(x - vx * r2, y - vy * r2); ctx.lineTo(x, y); ctx.stroke();
        continue;
      }
      const ang = Math.atan2(vy, vx);
      if (p.forma === 'missil') {
        const L = p.comprimento || p.raio * 5, c = Math.cos(ang), s = Math.sin(ang);
        // chama tremendo atrás
        const fl = L * (0.25 + Math.random() * 0.2);
        ctx.fillStyle = p.corChama || '#ffb347';
        ctx.beginPath();
        ctx.moveTo(x - c * L * 0.5 - s * p.raio * 0.8, y - s * L * 0.5 + c * p.raio * 0.8);
        ctx.lineTo(x - c * (L * 0.5 + fl), y - s * (L * 0.5 + fl));
        ctx.lineTo(x - c * L * 0.5 + s * p.raio * 0.8, y - s * L * 0.5 - c * p.raio * 0.8);
        ctx.fill();
        ctx.fillStyle = '#fff3b0';
        ctx.beginPath(); ctx.arc(x - c * L * 0.52, y - s * L * 0.52, p.raio * 0.6, 0, Math.PI * 2); ctx.fill();
        desenharPeca(ctx, this.forma(arma), x, y, ang, null);
        continue;
      }
      if (p.forma === 'bomba' || p.forma === 'bola') {
        desenharPeca(ctx, this.forma(arma), x, y, ang, null);
        continue;
      }
      // granada: brilho curto atrás e o corpo apontando para onde vai
      ctx.globalAlpha = 0.6;
      ctx.strokeStyle = p.corRastro;
      ctx.lineWidth = p.raio * 1.3;
      const r0 = Math.min(0.035, this.idade[i]);
      ctx.beginPath(); ctx.moveTo(x - vx * r0, y - vy * r0); ctx.lineTo(x, y); ctx.stroke();
      ctx.globalAlpha = 1;
      desenharPeca(ctx, this.forma(arma), x, y, ang, null);
    }
  }

  limpar() { this.ativo.fill(0); this.alvo.fill(null); }

  // Apaga só os projéteis de uma equipe (ex.: tiros inimigos no ar quando o chefe cai).
  limparEquipe(equipe) {
    for (let i = 0; i < this.ativo.length; i++) if (this.equipe[i] === equipe) this.ativo[i] = 0;
  }
}
