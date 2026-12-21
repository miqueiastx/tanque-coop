// ============================================================================
// BASE A DEFENDER (fase bônus "Defenda a Base", v0.14.0): estrutura ESTÁTICA no
// chão, da equipe do jogador. Como a torre (src/engine/torre.js), não tem corpo
// físico: os veículos passam por ela; os projéteis inimigos a acertam (contem) e
// as explosões a danificam (receberDano). Não atira.
// Medidas, vida e cores: ficha de data/bonus/ (ex.: base-esperanca.js). O desenho
// é pré-pintado uma vez (peça), no estilo do jogo: contorno grosso e cores chapadas.
// ============================================================================
import { peca, desenharPeca, sombreado, retArred, poligono, contorno } from './arte-veiculo.js';

export class BaseDefesa {
  constructor(ficha, x, yChao, equipe, vida) {
    this.ficha = ficha;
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
    this.piscar = 0.12;
    if (this.vida <= 0) { this.vida = 0; this.vivo = false; }
    return d;
  }

  aplicarImpulso() { /* presa no chão */ }
  empurrar() { /* presa no chão */ }
  destruir() { this.chassi = null; this.vivo = false; }
  assentar() { /* a base não afunda em crateras */ }
  atualizar(dt) { this.piscar -= dt; }

  // Peça pronta (uma vez por resolução): origem no meio do pé.
  peca() {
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
    if (!this.chassi) return;
    desenharPeca(ctx, this.peca(), this.x, this.base, 0, this.piscar > 0 ? corDano : null);
  }
}
