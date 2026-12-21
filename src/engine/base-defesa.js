// ============================================================================
// BASE A DEFENDER (fase bônus "Defenda a Base", v0.14.0): estrutura ESTÁTICA no
// chão, da equipe do jogador. Como a torre (src/engine/torre.js), não tem corpo
// físico: os veículos passam por ela; os projéteis inimigos a acertam (contem) e
// as explosões a danificam (receberDano). Não atira.
// Medidas, vida e desenho: ficha de data/bonus/ (ex.: base-esperanca.js).
// v0.14.2: desenho pela ILUSTRAÇÃO da ficha (bloco "imagem": vistas intacta e danificada
// de um atlas), cada vista pré-pintada UMA vez por resolução (e a escurecida da queda).
// Por quadro: no máximo duas cópias da peça (durante a troca suave) e a versão piscando
// (também pré-pintada). Pedacinhos/poeira do dano saem do estoque comum de partículas.
// Enquanto a imagem não chega, vale o castelinho por código (bloco "cores").
// ============================================================================
import { peca, desenharPeca, sombreado, retArred, poligono, contorno } from './arte-veiculo.js';
import { imagem } from './imagens.js';
import { BRASA, FUMACA } from './particulas.js';

export class BaseDefesa {
  // neve = montinhos de neve nos telhados (fase bônus da neve)
  constructor(ficha, x, yChao, equipe, vida, neve = false) {
    this.ficha = ficha;
    this.neve = !!(neve && ficha.neve);
    const im = ficha.imagem;
    this.img = im ? imagem(im.atlas.arquivo) : null;   // começa a baixar já
    this.dano = 0;              // 0 = intacta, 1 = danificada (vai suave até o alvo)
    this.queda = 0;             // 0..1: escurecendo depois de cair
    this.tPedacinhos = 0;       // espera até a próxima leva de pedacinhos
    this.golpes = 0;            // golpes recebidos desde o último quadro
    this.baseDefesa = true;
    this.torre = true;          // desenhada à parte (não entra no laço dos veículos)
    this.equipe = equipe;
    this.x = x;
    this.hw = ficha.largura / 2;
    this.hh = ficha.altura / 2;
    this.base = yChao - ficha.enterrar;
    this.topo = this.base + ficha.altura;
    this.y = this.base + this.hh;
    this.vidaMax = this.vida = vida || ficha.vida;
    this.vivo = true;
    this.chassi = true;
    this.mods = [];
    this.dados = { semPontos: true };
    this.multDano = 1;
    this.piscar = 0;
    this.direcao = 1;
    this.vx = 0; this.vy = 0;
  }

  contem(px, py, m) {
    return px > this.x - this.hw - m && px < this.x + this.hw + m && py > this.base - m && py < this.topo + m;
  }

  receberDano(d) {
    if (!this.vivo) return 0;
    this.vida -= d;
    this.piscar = this.ficha.piscar ? this.ficha.piscar.duracao : 0.12;
    this.golpes++;
    if (this.vida <= 0) { this.vida = 0; this.vivo = false; }
    return d;
  }

  aplicarImpulso() { /* presa no chão */ }
  empurrar() { /* presa no chão */ }
  // A base caída continua desenhada (danificada e escurecida), mas sai do jogo.
  destruir() { this.chassi = null; this.vivo = false; this.caida = true; }
  assentar() { /* a base não afunda em crateras */ }

  // particulas: estoque comum (pedacinhos e poeira ao levar dano)
  atualizar(dt, particulas) {
    this.piscar -= dt;
    const f = this.ficha, im = f.imagem;
    if (im) {
      const alvo = this.vida / this.vidaMax < im.trocaAbaixo || !this.vivo ? 1 : 0, v = dt / Math.max(0.01, im.transicao);
      this.dano = alvo > this.dano ? Math.min(alvo, this.dano + v) : Math.max(alvo, this.dano - v);
    }
    if (this.caida && f.queda) this.queda = Math.min(1, this.queda + dt / Math.max(0.01, f.queda.transicao));
    this.tPedacinhos -= dt;
    if (this.golpes && particulas && f.pedacinhos && this.tPedacinhos <= 0) this.soltarPedacinhos(particulas);
    this.golpes = 0;
  }

  // Pedacinhos e poeira num ponto qualquer da frente da base (o dano não diz onde acertou).
  soltarPedacinhos(pt) {
    const pd = this.ficha.pedacinhos, n = Math.max(1, Math.round(pd.quantidade * pt.densidade));
    const x = this.x + (Math.random() * 1.4 - 0.4) * this.hw, y = this.base + (0.3 + Math.random() * 0.55) * (this.topo - this.base);
    for (let k = 0; k < n; k++) {
      const cor = pd.cores[k % pd.cores.length];
      if (k % 3 === 2) pt.emitir(x, y, 0.6 + Math.random(), 0.4 + Math.random() * 0.6, 0.7 + Math.random() * 0.4, 0.35 + Math.random() * 0.2, cor, 1, FUMACA);
      else pt.emitir(x, y, 1 + Math.random() * 3, 1.5 + Math.random() * 3, 0.5 + Math.random() * 0.4, 0.07 + Math.random() * 0.07, cor, -14, BRASA);
    }
    this.tPedacinhos = pd.intervalo;
  }

  // Peça de uma vista da ilustração (origem = âncora da vista, no chão). escuro = 0..1 (queda).
  pecaImagem(vista, escuro = 0) {
    const f = this.ficha, im = f.imagem, a = im.atlas.vistas[vista], [ax, ay] = im[vista].ancora, e = im.escala;
    const x0 = (a.origem[0] - ax) * e, x1 = (a.origem[0] + a.atlas[2] - ax) * e;
    const y1 = (ay - a.origem[1]) * e, y0 = (ay - a.origem[1] - a.atlas[3]) * e;
    const neve = this.neve ? f.neve : null;
    return peca('baseImg|' + f.id + '|' + vista + '|' + escuro + (neve ? '|neve' : ''), { x0, y0, x1, y1 }, (g) => {
      g.save(); g.scale(e, -e); g.translate(-ax, -ay);
      if (escuro) g.filter = 'brightness(' + (1 - escuro) + ')';
      g.drawImage(this.img.img, a.atlas[0], a.atlas[1], a.atlas[2], a.atlas[3], a.origem[0], a.origem[1], a.atlas[2], a.atlas[3]);
      g.filter = 'none';
      if (neve) {
        // montinhos: um traço grosso arredondado (sombra embaixo, neve em cima)
        g.lineCap = 'round'; g.lineJoin = 'round';
        const E = neve.espessura;
        for (const [cor, dy, esp] of [[neve.contorno || neve.sombra, 0, E + 5], [neve.sombra, 0, E], [neve.cor, -2.5, E * 0.62]]) {
          g.strokeStyle = escuro ? '#5b636b' : cor; g.lineWidth = esp;
          for (const [xa, ya, xb, yb] of neve[vista]) { g.beginPath(); g.moveTo(xa, ya + dy); g.lineTo(xb, yb + dy); g.stroke(); }
        }
      }
      g.restore();
    });
  }

  imagemPronta() { return !!(this.img && this.img.pronta); }

  // Peça pronta (uma vez por resolução): origem no meio do pé. Com a ilustração pronta, prepara as vistas.
  peca() {
    if (this.imagemPronta()) {
      this.pecaImagem('intacta'); this.pecaImagem('danificada');
      if (this.ficha.queda) this.pecaImagem('danificada', this.ficha.queda.escurecer);
    }
    return this.pecaCodigo();
  }

  pecaCodigo() {
    const f = this.ficha, w = f.largura, h = f.altura, c = f.cores;
    return peca('base|' + f.id, { x0: -w / 2 - 0.3, y0: -0.2, x1: w / 2 + 0.3, y1: h + 1.9 }, (g) => {
      const esp = 0.1, K = contorno(), hp = h * 0.64;
      g.lineWidth = esp; g.strokeStyle = K;
      // paredes (com ameias) e rodapé de sacos de areia
      const ameias = [];
      const n = 5, la = w / (n * 2 - 1);
      ameias.push(-w / 2, 0, w / 2, 0, w / 2, hp);
      for (let i = n - 1; i >= 0; i--) {
        const x1 = -w / 2 + (i * 2 + 1) * la, x0 = x1 - la;
        ameias.push(x1, hp, x1, hp + 0.42, x0, hp + 0.42, x0, hp);
        if (i > 0) ameias.push(x0 - la, hp);
      }
      sombreado(g, (gg) => poligono(gg, ameias), c.parede, c.paredeClara, c.paredeEscura, 0, hp + 0.42, esp);
      // telhado da torre do meio
      sombreado(g, (gg) => poligono(gg, [-w * 0.24, hp + 0.42, w * 0.24, hp + 0.42, w * 0.16, h, -w * 0.16, h]), c.telhado, c.telhadoClaro, c.telhadoEscuro, hp, h, esp);
      // porta e janelas
      sombreado(g, (gg) => retArred(gg, -0.6, 0, 1.2, 1.7, 0.5), c.porta, c.porta, c.porta, 0, 1.7, esp);
      for (const jx of [-w * 0.32, w * 0.32]) sombreado(g, (gg) => retArred(gg, jx - 0.42, hp * 0.5, 0.84, 0.72, 0.12), c.janela, '#fff6c8', c.janela, hp * 0.5, hp * 0.5 + 0.72, esp);
      sombreado(g, (gg) => retArred(gg, -0.36, hp + 0.62, 0.72, 0.5, 0.25), c.janela, '#fff6c8', c.janela, hp + 0.6, hp + 1.1, esp);
      // sacos de areia no pé
      for (let i = 0; i < 6; i++) {
        const sx = -w / 2 - 0.1 + i * (w + 0.2) / 6;
        sombreado(g, (gg) => retArred(gg, sx, -0.1, (w + 0.2) / 6 - 0.05, 0.55, 0.22), c.paredeEscura, c.parede, c.paredeEscura, -0.1, 0.45, esp);
      }
      // mastro e bandeira
      g.lineWidth = 0.14; g.strokeStyle = K; g.beginPath(); g.moveTo(0, h); g.lineTo(0, h + 1.8); g.stroke();
      g.lineWidth = 0.07; g.strokeStyle = c.mastro; g.beginPath(); g.moveTo(0, h); g.lineTo(0, h + 1.8); g.stroke();
      sombreado(g, (gg) => poligono(gg, [0.05, h + 1.75, 1.3, h + 1.5, 0.05, h + 1.15]), c.bandeira, '#fff3a0', '#d9a800', h + 1.1, h + 1.8, esp);
    });
  }

  desenhar(ctx, tempo, corDano) {
    const f = this.ficha, pisca = this.piscar > 0 && this.vivo ? (f.piscar || corDano) : null;
    if (!this.imagemPronta()) {
      if (this.chassi) desenharPeca(ctx, this.pecaCodigo(), this.x, this.base, 0, pisca);
      return;
    }
    const y = this.base + f.enterrar, d = this.dano;
    if (this.queda > 0) {
      desenharPeca(ctx, this.pecaImagem('danificada'), this.x, y, 0, null);
      ctx.save(); ctx.globalAlpha = this.queda;
      desenharPeca(ctx, this.pecaImagem('danificada', f.queda.escurecer), this.x, y, 0, null);
      ctx.restore();
      return;
    }
    if (d < 1) desenharPeca(ctx, this.pecaImagem('intacta'), this.x, y, 0, pisca);
    if (d > 0) {
      if (d < 1) { ctx.save(); ctx.globalAlpha = d; }
      desenharPeca(ctx, this.pecaImagem('danificada'), this.x, y, 0, pisca);
      if (d < 1) ctx.restore();
    }
  }
}
