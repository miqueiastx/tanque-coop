// ============================================================================
// AVISOS NO CHÃO — marcadores de "vai cair algo aqui" (ex.: bomba de chefão).
// Cada aviso aparece em "inicio" e some em "fim" (tempo do jogo, segundos).
// Desenho: círculo pulsando, centrado no ponto do chão, do tamanho do raio de
// dano. Memória pré-alocada (sem lixo por quadro).
// ============================================================================
export class AvisosSolo {
  constructor(limite) {
    this.lista = [];
    for (let i = 0; i < limite; i++) this.lista.push({ ativo: false, visto: false, x: 0, y: 0, raio: 0, inicio: 0, fim: 0, cor: '', som: null });
  }

  adicionar(x, y, raio, inicio, fim, cor, som) {
    let a = null;
    for (let i = 0; i < this.lista.length; i++) if (!this.lista[i].ativo) { a = this.lista[i]; break; }
    if (!a) return false;
    a.ativo = true; a.visto = false;
    a.x = x; a.y = y; a.raio = raio; a.inicio = inicio; a.fim = fim; a.cor = cor; a.som = som || null;
    return true;
  }

  // aoAparecer(aviso) é chamado uma vez, quando o aviso começa a aparecer.
  atualizar(tempo, aoAparecer) {
    for (let i = 0; i < this.lista.length; i++) {
      const a = this.lista[i];
      if (!a.ativo) continue;
      if (tempo >= a.fim) { a.ativo = false; continue; }
      if (!a.visto && tempo >= a.inicio) { a.visto = true; if (aoAparecer) aoAparecer(a); }
    }
  }

  get quantos() { let n = 0; for (const a of this.lista) if (a.ativo && a.visto) n++; return n; }

  desenhar(ctx, tempo) {
    for (let i = 0; i < this.lista.length; i++) {
      const a = this.lista[i];
      if (!a.ativo || tempo < a.inicio) continue;
      // Pulsa mais rápido perto do impacto.
      const falta = Math.max(0, a.fim - tempo);
      const total = Math.max(0.01, a.fim - a.inicio);
      const k = 1 - falta / total;
      const pulso = 0.5 + 0.5 * Math.sin(tempo * (8 + k * 16));
      ctx.globalAlpha = 0.12 + 0.18 * pulso;
      ctx.fillStyle = a.cor;
      ctx.beginPath();
      ctx.arc(a.x, a.y, a.raio, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 0.55 + 0.45 * pulso;
      ctx.strokeStyle = a.cor;
      ctx.lineWidth = 0.18;
      ctx.stroke();
      // Anel interno fechando: mostra quanto falta.
      ctx.globalAlpha = 0.8;
      ctx.lineWidth = 0.12;
      ctx.beginPath();
      ctx.arc(a.x, a.y, Math.max(0.2, a.raio * (1 - k)), 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
  }

  limpar() { for (const a of this.lista) a.ativo = false; }
}
