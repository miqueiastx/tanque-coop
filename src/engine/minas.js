// ============================================================================
// MINAS (habilidade 'mina'): ficam paradas no chão onde caíram. Armam depois
// de "armar" segundos (luz vermelha piscando) e explodem quando um alvo passa
// por cima (raioGatilho, em metros) ou quando o tempo ("duracao") acaba.
// Limite de minas ativas ("maximo"): soltar mais uma explode a mais antiga.
// Não é corpo físico. Tudo vem da ficha da habilidade (def) e da arma dela.
//
// acoes: explodir(arma, x, y, mult), arma(id), som(id, x)
// ============================================================================
export class Minas {
  constructor() { this.lista = []; }

  limpar() { this.lista.length = 0; }

  soltar(def, x, y, mult, acoes) {
    const doDef = this.lista.filter((m) => m.def === def);
    if (def.maximo && doDef.length >= def.maximo) this.detonar(doDef[0], acoes);
    this.lista.push({ def, x, y, mult, t: 0, armada: false });
  }

  detonar(m, acoes) {
    const i = this.lista.indexOf(m);
    if (i < 0) return;
    this.lista.splice(i, 1);
    acoes.explodir(acoes.arma(m.def.arma), m.x, m.y + 0.2, m.mult);
  }

  // alvos: inimigos vivos (com x, y, hw); alturaEm(x): chão (a mina acompanha o terreno).
  atualizar(dt, alvos, alturaEm, acoes) {
    for (let i = this.lista.length - 1; i >= 0; i--) {
      const m = this.lista[i], d = m.def;
      m.t += dt;
      m.y = alturaEm(m.x);
      if (!m.armada && m.t >= d.armar) { m.armada = true; acoes.som(d.somArmada, m.x); }
      let pisou = false;
      if (m.armada) {
        for (let k = 0; k < alvos.length; k++) {
          const e = alvos[k];
          if (!e.vivo || e.voador) continue;   // quem voa não pisa
          if (Math.abs(e.x - m.x) < d.raioGatilho + (e.hw || 0) && e.y - m.y < (e.hh || 1) * 2 + 2.5) { pisou = true; break; }
        }
      }
      if (pisou || m.t >= d.duracao) this.detonar(m, acoes);
    }
  }

  // Cúpula metálica com pinos e uma luz que pisca quando armada.
  desenhar(ctx, tempo, contorno) {
    for (let i = 0; i < this.lista.length; i++) {
      const m = this.lista[i], ap = m.def.aparencia, r = ap.raio;
      ctx.lineWidth = 0.05;
      ctx.strokeStyle = contorno;
      ctx.fillStyle = ap.cor;
      ctx.beginPath(); ctx.arc(m.x, m.y, r, 0, Math.PI); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = ap.corBase;
      ctx.fillRect(m.x - r * 1.25, m.y - 0.04, r * 2.5, 0.12);
      ctx.strokeRect(m.x - r * 1.25, m.y - 0.04, r * 2.5, 0.12);
      ctx.beginPath();
      for (let k = -1; k <= 1; k++) { ctx.moveTo(m.x + k * r * 0.55, m.y + r * 0.8); ctx.lineTo(m.x + k * r * 0.75, m.y + r * 1.25); }
      ctx.stroke();
      const pisca = m.armada ? (Math.sin(tempo * 12) > 0) : (Math.sin(tempo * 4) > 0.6);
      ctx.fillStyle = m.armada ? (pisca ? ap.corLuz : '#5a1a14') : '#8a7a50';
      ctx.beginPath(); ctx.arc(m.x, m.y + r * 0.55, r * 0.28, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
  }
}
