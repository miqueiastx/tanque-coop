// ============================================================================
// MINI-ABELHAS (v0.12.0): abelhinhas que voam em roda do tanque e picam inimigos
// que chegam perto. Duas origens:
//   - o drone Abelha traz algumas a partida toda (ficha do drone, bloco "ajudantes");
//   - o ativo Enxame põe mais algumas durante a habilidade (acao.tipo 'enxame').
// Números (quantas, alcance, intervalo, arma da picada): data/suportes/abelha.js e
// data/equipamentos/drone-ativos.js. A picada usa a explosão comum da partida (dano,
// pontos, diamantes), com o dano do drone (multiplicadorDano: melhoria "Ferrão").
//
// Desempenho (Xbox limitado pela placa de vídeo): cada abelhinha é uma figurinha
// pré-desenhada (2 quadros de asa) copiada do atlas; sem partículas próprias (só a
// explosão pequenina da picada, do estoque comum). Grupo "Drones novos" do modo
// laboratório desliga o desenho.
// ============================================================================
import { preRenderizar } from '../engine/desenho.js';
import { guardar } from '../engine/atlas.js';
import { aoLimparGraficos } from '../engine/graficos.js';

const EQUIPE_JOGADOR = 0;
const TEMPO_ATAQUE = 0.5;     // s de ida e volta até o inimigo (picada na metade)
const figuras = new Map();
let contorno = '#4e3020';

export function configurarMiniAbelhas(estilo) { contorno = estilo.paleta.contorno; }
export function limparFigurasAbelhas() { figuras.clear(); }
aoLimparGraficos(limparFigurasAbelhas);

// Abelhinha de lado (olhando para a direita), y para cima; quadro 0/1 = asas em cima/embaixo.
function figura(cores, quadro) {
  const chave = cores.corpo + '|' + quadro;
  let f = figuras.get(chave);
  if (f) return f;
  const w = 72, h = 64;
  f = guardar(preRenderizar(w, h, (g) => {
    // desenhado com y para cima (o mundo do jogo também tem y para cima: a imagem sai certa)
    g.lineJoin = 'round'; g.lineCap = 'round';
    const cx = 34, cy = 26;
    // asas (atrás)
    g.fillStyle = cores.asa; g.strokeStyle = contorno; g.lineWidth = 3;
    const ang = quadro ? -0.5 : 0.35;
    for (const [dx, s] of [[-6, 1], [4, 0.85]]) {
      g.save(); g.translate(cx + dx, cy + 12); g.rotate(ang);
      g.beginPath(); g.ellipse(0, 12 * s, 8 * s, 14 * s, 0, 0, Math.PI * 2); g.fill(); g.stroke();
      g.restore();
    }
    // ferrão
    g.beginPath(); g.moveTo(cx - 20, cy + 3); g.lineTo(cx - 31, cy - 2); g.lineTo(cx - 20, cy - 6); g.closePath();
    g.fillStyle = cores.listra; g.fill(); g.lineWidth = 2.5; g.stroke();
    // corpo com listras
    g.save(); g.beginPath(); g.ellipse(cx, cy, 22, 15, 0, 0, Math.PI * 2); g.clip();
    g.fillStyle = cores.corpo; g.fillRect(0, 0, w, h);
    g.fillStyle = cores.listra; g.fillRect(cx - 14, 0, 7, h); g.fillRect(cx - 1, 0, 7, h);
    g.fillStyle = 'rgba(255,255,255,0.35)'; g.beginPath(); g.ellipse(cx + 2, cy + 8, 13, 4, 0, 0, Math.PI * 2); g.fill();
    g.restore();
    g.beginPath(); g.ellipse(cx, cy, 22, 15, 0, 0, Math.PI * 2); g.lineWidth = 3.5; g.strokeStyle = contorno; g.stroke();
    // olho ciano e antena
    g.beginPath(); g.arc(cx + 13, cy + 3, 5.5, 0, Math.PI * 2); g.fillStyle = cores.olho; g.fill(); g.lineWidth = 2.5; g.stroke();
    g.beginPath(); g.arc(cx + 12, cy + 5, 1.8, 0, Math.PI * 2); g.fillStyle = '#ffffff'; g.fill();
    g.beginPath(); g.moveTo(cx + 15, cy + 13); g.quadraticCurveTo(cx + 18, cy + 24, cx + 25, cy + 25); g.lineWidth = 2.5; g.stroke();
  }));
  figuras.set(chave, f);
  return f;
}

export class MiniAbelhas {
  constructor() { this.lista = []; this.cores = { corpo: '#f2b52a', listra: '#34302c', olho: '#4fe3ff', asa: '#e3dcff' }; }

  limpar() { this.lista.length = 0; }

  // Abelhinhas da partida toda (drone com bloco "ajudantes").
  preparar(fichaDrone, armas) {
    this.limpar();
    const a = fichaDrone.ajudantes, ap = fichaDrone.aparencia || {};
    if (ap.corCorpo && ap.desenho === 'abelha') this.cores = { corpo: ap.corCorpo, listra: ap.corListra || '#34302c', olho: ap.corOlho || '#4fe3ff', asa: ap.corAsaMini || '#e3dcff' };
    if (!a) return;
    for (let i = 0; i < a.quantidade; i++) this.criar(armas[a.arma], a, Infinity, i / a.quantidade);
  }

  // Abelhinhas a mais por "duracao" s (Enxame). def = { arma, alcance, intervalo, raio }.
  adicionar(n, arma, def, duracao) {
    // usar o Enxame de novo antes de acabar: só renova o tempo das que já estão voando
    let renovadas = 0;
    for (const b of this.lista) if (b.dur !== Infinity && b.def === def) { b.dur = duracao; renovadas++; }
    for (let i = renovadas; i < n; i++) this.criar(arma, def, duracao, Math.random());
  }

  criar(arma, def, dur, fase) {
    this.lista.push({ arma, def, dur, ang: fase * Math.PI * 2, raio: (def.raio || 1.7) * (0.8 + Math.random() * 0.4),
      espera: def.intervalo * (0.3 + Math.random() * 0.7), alvo: null, t: 0, x: 0, y: 0, vx: 0, picou: false, some: 1 });
  }

  // p = partida (tanque, drone, alvos, explodir, terreno). jogando = false: só voam em volta.
  atualizar(p, dt, jogando) {
    const t = p.tanque, l = this.lista, mult = p.drone.ficha.multiplicadorDano || 1;
    for (let i = l.length - 1; i >= 0; i--) {
      const b = l[i];
      if (b.dur !== Infinity) {
        b.dur -= dt;
        if (b.dur <= 0 && !b.alvo) { b.some -= dt * 3; if (b.some <= 0) { l.splice(i, 1); continue; } }
      }
      b.ang += dt * (1.6 + (i % 3) * 0.25);
      const ox = t.x + Math.cos(b.ang) * b.raio, oy = t.y + 1.1 + Math.sin(b.ang * 1.3) * b.raio * 0.45;
      let x = ox, y = oy;
      b.espera -= dt;
      if (b.alvo) {
        b.t += dt;
        const e = b.alvo, ey = e.topo !== undefined ? (e.topo + e.base) / 2 : e.y;
        const k = b.t < TEMPO_ATAQUE / 2 ? b.t / (TEMPO_ATAQUE / 2) : Math.max(0, (TEMPO_ATAQUE - b.t) / (TEMPO_ATAQUE / 2));
        x = ox + (e.x - ox) * k; y = oy + (ey - oy) * k;
        if (!b.picou && b.t >= TEMPO_ATAQUE / 2) {
          b.picou = true;
          if (e.vivo && jogando) p.explodir(b.arma, e.x, ey, EQUIPE_JOGADOR, mult, e);
        }
        if (b.t >= TEMPO_ATAQUE) b.alvo = null;
      } else if (jogando && t.vivo && b.espera <= 0 && b.dur > 0) {
        // o inimigo vivo mais perto do tanque, dentro do alcance
        let melhor = null, md = b.def.alcance;
        for (let k = 0; k < p.alvos.length; k++) {
          const e = p.alvos[k];
          if (!e.vivo) continue;
          const d = Math.abs(e.x - t.x);
          if (d < md) { md = d; melhor = e; }
        }
        if (melhor) { b.alvo = melhor; b.t = 0; b.picou = false; b.espera = b.def.intervalo; }
        else b.espera = 0.2;
      }
      b.vx = dt > 0 ? (x - b.x) / dt : 0;
      b.x = x; b.y = y;
    }
  }

  desenhar(ctx, tempo) {
    const l = this.lista, w = 0.66, h = w * 64 / 72;
    for (let i = 0; i < l.length; i++) {
      const b = l[i], f = figura(this.cores, Math.floor(tempo * 24 + i) & 1);
      ctx.save();
      ctx.translate(b.x, b.y);
      if (b.vx < -0.2) ctx.scale(-1, 1);
      if (b.some < 1) ctx.globalAlpha = Math.max(0, b.some);
      ctx.drawImage(f.canvas, f.x, f.y, f.w, f.h, -w / 2, -h / 2, w, h);
      ctx.restore();
    }
  }

  // Figuras prontas antes da partida (preaquecer).
  preaquecer(ctx) { for (const q of [0, 1]) { const f = figura(this.cores, q); ctx.drawImage(f.canvas, f.x, f.y, 1, 1, 0, 0, 1, 1); } }
}
