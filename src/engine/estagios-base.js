// ============================================================================
// ESTÁGIOS DA BASE (motor, v0.19.0) — as ilustrações da base, uma por estágio de dano.
// Guarda prontos (pré-pintados na resolução da tela) só os estágios que alguém quer agora:
// o atual e o próximo. Cada um passa por: baixar, abrir (decode, fora do quadro), pintar e
// pintar a versão que pisca. Tudo um pedaço por quadro, e ANTES da hora da troca. Depois de
// pintado, a imagem aberta é solta; quem ninguém quer mais também sai da memória.
// As telas são próprias (fora do atlas de peças), para poderem ser devolvidas.
// Lista, limites, pontos: ficha da base (data/bonus/base-esperanca.js, bloco "imagem").
// ============================================================================
import { resolucao } from './arte-veiculo.js';
import { preRenderizar } from './desenho.js';
import { imagem, soltarImagens } from './imagens.js';

export class EstagiosBase {
  constructor(ficha, neve) {
    this.ficha = ficha;
    this.lista = ficha.imagem.estagios;
    this.neve = neve ? ficha.neve : null;
    this.e = this.lista.map((s) => ({ s, vista: ficha.imagem.vistas[s.vista], img: null, aberta: false, abrindo: false, tela: null, pisca: null }));
    this.quero = [];
  }

  // Índices que devem ficar na memória, do mais urgente ao menos. Os outros são soltos na hora.
  querer(l) {
    this.quero = l.filter((i) => i >= 0 && i < this.e.length);
    for (let i = 0; i < this.e.length; i++) if (!this.quero.includes(i)) this.soltarUm(this.e[i]);
  }

  soltarUm(e) {
    if (e.img) { soltarImagens([e.vista.arquivo]); e.img = null; }
    e.aberta = e.abrindo = false;
    for (const k of ['tela', 'pisca']) if (e[k]) { e[k].canvas.width = e[k].canvas.height = 0; e[k] = null; }
  }

  soltar() { this.querer([]); }

  temTela(i) { return !!(this.e[i] && this.e[i].tela); }
  falhou(i) { const e = this.e[i]; return !!(e && e.img && e.img.erro); }

  // Tudo o que se quer já está pintado (ou falhou)?
  pronto() { return this.quero.every((i) => (this.e[i].tela && this.e[i].pisca) || this.falhou(i)); }

  // Um pedaço de preparo. Chame uma vez por quadro.
  passo() {
    const res = resolucao();
    for (const i of this.quero) {
      const e = this.e[i];
      if (e.tela && e.tela.res === res) {
        if (!e.pisca) { e.pisca = this.pintarPisca(e.tela); return; }
        continue;
      }
      if (!e.img) e.img = imagem(e.vista.arquivo);
      if (e.img.erro) continue;
      if (!e.img.pronta) return;
      if (!e.aberta) {
        if (!e.abrindo) {
          e.abrindo = true;
          const r = e.img, fim = () => { if (e.img === r) e.aberta = true; };
          if (r.img.decode) r.img.decode().then(fim, fim); else fim();
        }
        return;
      }
      const nova = this.pintar(e, res);
      if (e.tela) { e.tela.canvas.width = 0; if (e.pisca) e.pisca.canvas.width = 0; }
      e.tela = nova; e.pisca = null;
      soltarImagens([e.vista.arquivo]); e.img = null; e.aberta = e.abrindo = false;
      return;
    }
  }

  // origem da tela = a âncora do estágio (pé do prédio, no chão)
  pintar(e, res) {
    const im = this.ficha.imagem, k = im.escala * res, v = e.vista, [ax, ay] = e.s.ancora, pad = 4, neve = this.neve, linhas = neve && neve.linhas[e.s.vista];
    const ox = pad + (ax - v.origem[0]) * k, oy = pad + (ay - v.origem[1]) * k + (neve ? neve.espessura * k : 0);
    const canvas = preRenderizar(v.tamanho[0] * k + pad * 2, v.tamanho[1] * k + pad * 2 + (neve ? neve.espessura * k : 0), (g) => {
      g.imageSmoothingQuality = 'high';
      g.translate(ox, oy); g.scale(k, k); g.translate(-ax, -ay);
      g.drawImage(e.img.img, v.origem[0], v.origem[1], v.tamanho[0], v.tamanho[1]);
      if (!linhas) return;
      // montinhos: um traço grosso arredondado (sombra embaixo, neve em cima)
      g.lineCap = 'round'; g.lineJoin = 'round';
      const E = neve.espessura;
      for (const [cor, dy, esp] of [[neve.contorno || neve.sombra, 0, E + 5], [neve.sombra, 0, E], [neve.cor, -2.5, E * 0.62]]) {
        g.strokeStyle = cor; g.lineWidth = esp;
        for (const [xa, ya, xb, yb] of linhas) { g.beginPath(); g.moveTo(xa, ya + dy); g.lineTo(xb, yb + dy); g.stroke(); }
      }
    });
    return { canvas, ox, oy, res };
  }

  pintarPisca(t) {
    const p = this.ficha.piscar || { cor: '#ffffff', alfa: 0.45 };
    return { res: t.res, ox: t.ox, oy: t.oy, canvas: preRenderizar(t.canvas.width, t.canvas.height, (g) => {
      g.drawImage(t.canvas, 0, 0);
      g.globalCompositeOperation = 'source-atop'; g.globalAlpha = p.alfa; g.fillStyle = p.cor;
      g.fillRect(0, 0, t.canvas.width, t.canvas.height);
    }) };
  }

  desenhar(ctx, i, x, y, alfa, pisca) {
    const e = this.e[i], t = e && ((pisca && e.pisca) || e.tela);
    if (!t || !(alfa > 0)) return;
    ctx.save();
    if (alfa < 1) ctx.globalAlpha *= alfa;
    ctx.translate(x, y); ctx.scale(1 / t.res, -1 / t.res);
    ctx.drawImage(t.canvas, -t.ox, -t.oy);
    ctx.restore();
  }

  // Telas guardadas agora (para medir a memória).
  *telas() { for (const e of this.e) { if (e.tela) yield e.tela.canvas; if (e.pisca) yield e.pisca.canvas; } }
}
