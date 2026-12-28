// AURORA COMO GUIA: um balão curto (retrato + 1 frase) na PRIMEIRA visita a cada tela.
// Ligada só por data/ui.js (aurora.guia); não existe opção para o jogador. O que já foi visto
// fica no progresso (dicasVistas: 'guia-<tela>'). Frases: data/textos.js, bloco "guia".
import { imagem } from '../engine/imagens.js';

const TELAS = { inicio: 'entrada', menu: 'menu', fases: 'fases', garagem: 'garagem', opcoes: 'opcoes' };
const MINIMO = 1.2;   // segundos antes de A/B poder fechar (para dar tempo de ver que ela apareceu)

export class Guia {
  constructor(fichas) { this.f = fichas; this.estado = null; this.atual = null; this.saindo = 0; }

  // v0.14.1: retrato da Aurora na expressão pedida ('feliz', 'preocupada'...); sem ela, a padrão.
  // Aceita também o nome de uma situação de data/ui.js (aurora.expressoes: semCura, poder...).
  retrato(expressao) {
    const pe = this.f.historia.personagens.aurora, ex = this.f.ui.aurora.expressoes || {};
    const nome = pe.retratos[ex[expressao] || expressao] || pe.retratos[pe.expressao];
    return imagem(this.f.historia.arquivos.retratos[nome].arquivo);
  }

  atualizar(p, dt) {
    const c = this.f.ui.aurora;
    // a garagem tem uma "sub-tela": EQUIPAR (encaixes e peças, v0.11.0)
    const gm = p.estado === 'garagem' && p.menus.garagem.modo;
    const chave = gm === 'encaixes' || gm === 'pecas' ? 'equipar' : p.estado;
    if (chave !== this.estado) {
      this.estado = chave; this.atual = null;
      const tela = chave === 'equipar' ? 'equipar' : TELAS[p.estado], frase = tela && this.f.textos.guia[tela];
      const pr = p.progresso;
      if (c.guia && frase && pr && !(p.estado === 'opcoes' && p.menus.opcoesDe === 'pausa') && !pr.dicaVista('guia-' + tela)) this.atual = { tela, frase, t: 0, fim: 0 };
    }
    const a = this.atual;
    if (!a) return;
    // na garagem a frase acompanha a página: tanque ou drone (v0.18.2)
    if (a.tela === 'garagem') { const g = p.menus.garagem; const k = g.ehDrone(p) ? 'garagemDrone' : g.oficina.ativa(g, p) ? 'garagemOficina' : 'garagem'; a.frase = this.f.textos.guia[k]; if (a.onde !== k) { a.onde = k; a.cfg = null; } }
    const antes = a.t;
    a.t += dt;
    if (antes < c.atraso && a.t >= c.atraso) p.progresso.marcarDica('guia-' + a.tela);   // só conta como vista se apareceu mesmo
    const e = p.entrada;
    if (!a.fim && (a.t > c.atraso + c.tempo || (a.t > c.atraso + MINIMO && (e.alguemApertou('confirmar') || e.alguemApertou('sair'))))) a.fim = a.t;
    if (a.fim && a.t - a.fim > 0.15) this.atual = null;
  }

  // Toque na tela: fecha o balão, como A ou B.
  tocou() { const a = this.atual; if (a && !a.fim && a.t > this.f.ui.aurora.atraso + MINIMO) a.fim = a.t; }

  desenhar(ctx, ui) {
    const a = this.atual, c = this.f.ui.aurora;
    if (!a) return;
    const u = a.fim ? 1 - (a.t - a.fim) / 0.15 : Math.min(1, (a.t - c.atraso) / 0.22), q = c.posicoes[a.onde] || c.posicoes[a.tela];
    if (!a.cfg) a.cfg = { ...c, ...q };
    ui.balao(ctx, q.retrato === false ? null : this.retrato(q.expressao), a.frase, q.x, q.y, a.cfg, q.lado, u);
  }
}
