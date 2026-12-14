// ============================================================================
// APRESENTAÇÃO DO CHEFÃO (motor) — quando o chefe chega: a partida pausa, as
// faixas de cinema entram, a câmera desliza até o chefe, ele faz a pose (canhão
// erguendo, fumaça, tremor), aparece o cartão grande com o nome e o retrato de
// quem apresenta (fala + legenda). A pula; no fim a câmera volta e a luta começa.
//
// Esta classe só cuida do TEMPO e do DESENHO por cima do jogo. Quem chama
// (src/game/partida.js) lê "kCamera", "zoom" e "pose" para mexer na câmera e no
// chefe, e "eventos" para tocar o som da pose. Números: data/historia/reproducao.js
// (bloco apresentacao); fala, legenda e subtítulo: bloco "apresentacao" da ficha
// do chefe (data/chefes/).
// ============================================================================
import { ReprodutorCena } from './cenas.js';
import { texto } from './desenho.js';

const suave = (k) => 0.5 - 0.5 * Math.cos(Math.PI * Math.min(1, Math.max(0, k)));

export class ApresentacaoChefe extends ReprodutorCena {
  // ficha = ficha do chefe; rec = o mesmo de ReprodutorCena (cfg = reproducao inteira)
  constructor(ficha, rec) {
    const ap = ficha.apresentacao || {};
    super({ id: 'apresentacao-' + ficha.id, titulo: ficha.nome, quadros: [{
      imagem: null, fala: ap.fala || null, legenda: ap.legenda || '', quem: ap.quem || null
    }] }, rec);
    this.ficha = ficha;
    this.ap = ap;
    this.a = rec.cfg.apresentacao;
    this.t = 0;
    this.i = 0;
    this.estado = 'tocando';
    this.fase = 'ida';         // ida/pose -> volta -> fim
    this.legendaNoTopo = true; // o chefe fica embaixo: a fala vai para cima e o cartão para o meio
    this.tVolta = 0;
    this.eventos = [];
    this.poseFeita = false;
    const durFala = this.duracaoFala(this.quadro);
    this.duracao = Math.max(this.a.duracao, durFala ? this.a.atrasoFala + durFala + this.a.respiro : 0);
  }

  get terminou() { return this.fase === 'fim'; }

  // Fração do caminho da câmera do tanque (0) até o chefe (1).
  get kCamera() {
    if (this.fase === 'volta') return 1 - suave(this.tVolta / this.a.cameraVolta);
    if (this.fase === 'fim') return 0;
    return suave(this.t / this.a.cameraIda);
  }
  // Pose do chefe: 0 a 1 (sobe) e volta a 0 no fim da pose.
  get pose() {
    const p = this.a.pose, k = (this.t - p.inicio) / p.duracao;
    if (k <= 0 || k >= 1 || this.fase !== 'ida') return 0;
    return Math.sin(Math.PI * k);
  }
  get faixasK() {
    if (this.fase === 'volta') return 1 - suave(this.tVolta / this.a.cameraVolta);
    return suave(this.t / this.cfg.entrada);
  }

  atualizar(dt, ent) {
    if (this.fase === 'fim') return;
    if (this.fase === 'volta') {
      this.tVolta += dt;
      if (this.tVolta >= this.a.cameraVolta) this.fase = 'fim';
      return;
    }
    this.t += dt;
    if (!this.poseFeita && this.t >= this.a.pose.inicio) { this.poseFeita = true; this.eventos.push('pose'); }
    const q = this.quadro;
    if (q.fala && !this.fala && this.t >= this.a.atrasoFala) this.fala = this.r.sons.falar(this.urlFala(q));
    // A (toque) ou segurar A/Menu: pula
    const apertando = ent.segA || ent.segMenu;
    if (this.esperaSoltar) { if (!apertando) this.esperaSoltar = false; }
    else if (apertando && this.t > this.a.travaPular) { this.encerrar(); return; }
    if (this.t >= this.duracao) this.encerrar();
  }

  encerrar() {
    if (this.fala) { this.fala.parar(); this.fala = null; }
    this.r.sons.pararFalas();
    if (!this.poseFeita) { this.poseFeita = true; this.eventos.push('pose'); }
    this.fase = 'volta';
    this.tVolta = 0;
  }

  // Desenha por cima do jogo (modo tela, 1920x1080).
  desenhar(ctx) {
    const { W, H } = this.r, c = this.cfg, e = this.r.estilo, a = this.a;
    const fx = c.faixas * H * this.faixasK;
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, W, fx);
    ctx.fillRect(0, H - fx, W, fx);
    if (this.fase !== 'ida') return;
    // cartão do nome: entra crescendo
    const kc = Math.min(1, Math.max(0, (this.t - a.cartao.inicio) / 0.35));
    const saida = Math.min(1, Math.max(0, (this.duracao - this.t) / 0.3));
    if (kc > 0) {
      const esc = 0.6 + 0.4 * (1 - Math.pow(1 - kc, 3)) + 0.06 * Math.sin(Math.min(1, kc) * Math.PI);
      ctx.save();
      ctx.globalAlpha = kc * saida;
      ctx.translate(W / 2, H * a.cartao.altura);
      ctx.scale(esc, esc);
      texto(ctx, e, this.r.textos.chefaoCartao, 0, -a.cartao.tamanho * 0.78, a.cartao.subtitulo, { cor: '#ffffff', titulo: true });
      texto(ctx, e, this.ficha.nome, 0, 0, a.cartao.tamanho, { cor: this.ap.cor || e.ui.perigo, titulo: true });
      if (this.ap.subtitulo) texto(ctx, e, this.ap.subtitulo, 0, a.cartao.tamanho * 0.72, a.cartao.subtitulo, { cor: e.ui.textoDestaque });
      ctx.restore();
    }
    // fala: legenda com retrato (ou só o retrato, com legendas desligadas)
    const q = this.quadro, ka = Math.min(1, Math.max(0, (this.t - a.atrasoFala * 0.6) / 0.3)) * saida;
    if (ka > 0 && q.quem) {
      if (this.r.legendas && q.legenda) this.desenharLegenda(ctx, q, ka);
      else this.desenharRetrato(ctx, q.quem, c.legenda.margem + c.legenda.retrato / 2, fx + c.legenda.retrato / 2 + 30, ka);
    }
    if (this.t > a.travaPular) {
      ctx.globalAlpha = 0.8 * saida;
      texto(ctx, e, this.r.textos.apresentacaoPular, W - 40, Math.max(34, fx / 2), 30, { alinhamento: 'right', cor: '#ffffff' });
      ctx.globalAlpha = 1;
    }
  }
}
