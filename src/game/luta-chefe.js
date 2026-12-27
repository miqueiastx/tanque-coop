// ============================================================================
// LUTA ESPECIAL DE CHEFE (v0.36.0) — o que as lutas do Polvo (tentaculos.js) e da Arara (arara.js) têm em comum.
// A partida só conhece esta forma: iniciar, atualizar, derrubarTodos, limpar, "lista" (alvos extras do chefe),
// desenharAtras, desenharSombras e desenharFrente. Quem escolhe a luta: Partida.surgirChefe, pela ficha do chefe.
// ============================================================================
import { FAISCA } from '../engine/particulas.js';

export class LutaChefe {
  constructor() { this.lista = []; this.limpar(); }
  limpar() { this.lista.length = 0; this.c = null; this.faisca = 0; this.relogio = 0; }
  get ativo() { return !!this.c; }
  get visivel() { return this.lista.length > 0; }   // tem o que desenhar?
  get vivos() { let n = 0; for (const t of this.lista) if (t.vivo) n++; return n; }

  // Valor do estágio atual (o mais recente que tiver o campo) ou o da ficha.
  valor(nome, padrao) {
    const c = this.c, e = c.ficha.estagios || [];
    for (let i = c.estagio; i > 0; i--) if (e[i - 1][nome] !== undefined) return e[i - 1][nome];
    return padrao;
  }

  // Tiro na parte blindada: faísca e som de metal onde bateu (p.ultimoImpacto = lugar da última explosão).
  blindado(p, c) {
    c.bateuNaBlindagem = false;
    if (this.relogio - this.faisca < 0.12) return;
    this.faisca = this.relogio;
    const q = p.ultimoImpacto || c;
    this.faiscas(p, q.x, q.y, 9, '#fff3b0', 8);
    p.sons.tocar(c.ficha.sons.blindado, q.x);
  }

  faiscas(p, x, y, n, cor, vel) {
    n = Math.ceil(n * p.particulas.densidade);
    for (let k = 0; k < n; k++) {
      const a = Math.random() * Math.PI, v = vel * (0.4 + Math.random());
      p.particulas.emitir(x, y, Math.cos(a) * v, Math.sin(a) * v, 0.3 + Math.random() * 0.35, 0.1, k % 3 ? cor : '#ffffff', -12, FAISCA);
    }
  }
}
