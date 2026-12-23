// ============================================================================
// BASE A DEFENDER (fase bônus "Defenda a Base", v0.14.0): estrutura ESTÁTICA no
// chão, da equipe do jogador. Como a torre (src/engine/torre.js), não tem corpo
// físico: os veículos passam por ela; os projéteis inimigos a acertam (contem) e
// as explosões a danificam (receberDano). Não atira.
// Medidas, vida e desenho: ficha de data/bonus/ (ex.: base-esperanca.js).
// v0.19.0: ilustração em ESTÁGIOS (ficha, bloco "imagem.estagios"): cada um vale enquanto a vida
// está acima do limite dele; o último é a ruína (base caída). A troca é curta, coberta por poeira,
// pedaços caindo, um tremor leve e o som (tudo na ficha). Fumaça e foguinhos saem dos pontos de
// cada estágio. Quem guarda e pinta as imagens: src/engine/estagios-base.js (só o atual e o próximo).
// Enquanto a imagem não chega, vale o castelinho por código (bloco "cores").
// ============================================================================
import { peca, desenharPeca, resolucao, sombreado, retArred, poligono, contorno } from './arte-veiculo.js';
import { EstagiosBase } from './estagios-base.js';
import { figuraDaPeca } from './destrocos.js';
import { BRASA, FUMACA, FOGO } from './particulas.js';

export class BaseDefesa {
  // neve = montinhos de neve nos telhados (fase bônus da neve)
  constructor(ficha, x, yChao, equipe, vida, neve = false) {
    this.ficha = ficha;
    this.neve = !!(neve && ficha.neve);
    const im = ficha.imagem;
    this.estagio = 0;           // qual aparece agora (índice em imagem.estagios)
    this.anterior = -1;         // o que está saindo, durante a troca
    this.tTroca = 0;
    this.saidas = null;         // relógios dos pontos de fumaça e fogo do estágio
    this.desdeGolpe = 99;       // segundos desde o último golpe (as barras de vida usam)
    this.arte = im ? new EstagiosBase(ficha, this.neve) : null;
    if (this.arte) { this.arte.querer([0, 1]); this.arte.passo(); }   // começa a baixar já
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
  // A base caída continua desenhada (a ruína), mas sai do jogo.
  destruir() { this.chassi = null; this.vivo = false; this.caida = true; }
  assentar() { /* a base não afunda em crateras */ }
  // Saiu da partida: devolve a memória das imagens.
  soltar() { if (this.arte) this.arte.soltar(); }

  // Estágio que combina com a vida de agora (o último = caída).
  estagioDaVida() {
    const l = this.ficha.imagem.estagios, f = this.vida / this.vidaMax;
    if (!this.vivo) return l.length - 1;
    for (let i = 0; i < l.length - 1; i++) if (f > l[i].acimaDe) return i;
    return l.length - 2;
  }

  // particulas: estoque comum. ef: { tremer(q), som(nome, x), destroco(...) } (da partida).
  atualizar(dt, particulas, ef) {
    this.piscar -= dt;
    if (this.golpes) this.desdeGolpe = 0; else this.desdeGolpe += dt;
    if (this.arte) this.atualizarEstagio(dt, particulas, ef);
    this.tPedacinhos -= dt;
    if (this.golpes && particulas && this.ficha.pedacinhos && this.tPedacinhos <= 0) this.soltarPedacinhos(particulas);
    this.golpes = 0;
  }

  atualizarEstagio(dt, pt, ef) {
    const im = this.ficha.imagem, a = this.arte, alvo = this.estagioDaVida();
    if (this.anterior >= 0) {
      this.tTroca += dt;
      if (this.tTroca >= this.duracaoTroca()) this.anterior = -1;
    } else if (alvo > this.estagio) {
      a.querer([this.estagio, alvo]);
      if (a.temTela(alvo) || a.falhou(alvo)) {   // só troca com o próximo já pintado
        this.anterior = this.estagio; this.estagio = alvo; this.tTroca = 0; this.saidas = null;
        this.efeitosDaTroca(im.troca, pt, ef);
        if (!this.vivo && this.ficha.queda.extra) this.efeitosDaTroca(this.ficha.queda.extra, pt, ef);
      }
    } else if (a.quero[0] !== this.estagio) a.querer([this.estagio, this.estagio + 1]);
    a.passo();
    if (pt) this.soltarFumaca(dt, pt);
  }

  duracaoTroca() { return Math.max(0.01, this.estagio === this.ficha.imagem.estagios.length - 1 ? this.ficha.queda.transicao : this.ficha.imagem.troca.duracao); }

  // Poeira ao longo do prédio, pedaços caindo, tremor e som.
  efeitosDaTroca(t, pt, ef) {
    if (pt && t.poeira) {
      const P = t.poeira, n = Math.max(3, Math.round(P.quantidade * pt.densidade));
      for (let k = 0; k < n; k++) {
        const u = (k + Math.random()) / n;
        pt.emitir(this.x + (u * 2 - 1) * this.hw, this.base + Math.random() * P.altura, (u - 0.5) * 3, 0.6 + Math.random() * 1.6, P.vida * (0.7 + Math.random() * 0.6),
          P.tamanho * (0.7 + Math.random() * 0.6), P.cores[k % P.cores.length], 0.4, FUMACA);
      }
    }
    if (!ef) return;
    if (t.tremor) ef.tremer(t.tremor);
    if (t.som) ef.som(t.som, this.x);
    const D = t.pedacos, figs = D && this.figurasPedacos();
    if (!figs || !figs.length) return;
    const n = Math.max(2, Math.round(D.quantidade * (pt ? pt.densidade : 1)));
    for (let k = 0; k < n; k++) ef.destroco(figs[k % figs.length], this.x + (Math.random() * 1.7 - 0.85) * this.hw, this.base + D.altura[0] + Math.random() * (D.altura[1] - D.altura[0]),
      Math.random() * 6, 1, (Math.random() - 0.4) * D.espalhar, 1 + Math.random() * 2, (Math.random() - 0.5) * 8, D.fisica);
  }

  // Tijolo, laje, tábua... desenhados uma vez (ficha: "pedacos").
  figurasPedacos() {
    const l = this.ficha.pedacos || [];
    return l.map((d, i) => figuraDaPeca(peca('basePedaco|' + this.ficha.id + i, { x0: -0.7, y0: -0.4, x1: 0.7, y1: 0.4 }, (g) =>
      sombreado(g, (gg) => poligono(gg, d.pontos), d.cor, d.clara, d.escura, -0.2, 0.2, 0.06)), resolucao())).filter(Boolean);
  }

  // Fumaça, foguinho e poeira nos pontos do estágio atual (pixels da imagem).
  soltarFumaca(dt, pt) {
    const im = this.ficha.imagem, s = im.estagios[this.estagio], l = s.saidas;
    if (!l || !this.arte.temTela(this.estagio)) return;
    if (!this.saidas) this.saidas = l.map((q, i) => i * 0.13);
    for (let i = 0; i < l.length; i++) {
      this.saidas[i] -= dt;
      if (this.saidas[i] > 0) continue;
      const q = l[i], t = im.tipos[q.tipo], r = Math.random;
      this.saidas[i] = t.intervalo * (0.8 + r() * 0.4) / Math.max(0.2, pt.densidade);
      pt.emitir(this.x + (q.x - s.ancora[0]) * im.escala + (r() - 0.5) * t.largura, this.base + this.ficha.enterrar + (s.ancora[1] - q.y) * im.escala,
        (r() - 0.5) * 0.4 + (t.vento || 0), t.sobe * (0.8 + r() * 0.4), t.vida * (0.8 + r() * 0.4), t.tamanho * (q.forca || 1) * (0.75 + r() * 0.5),
        t.cores[(r() * t.cores.length) | 0], t.empuxo || 0, t.fogo ? FOGO : FUMACA);
    }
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

  // Um pedaço do preparo das imagens; true = o estágio atual e o próximo estão prontos.
  preparar() {
    if (!this.arte) return true;
    if (!this.arte.pronto()) this.arte.passo();
    return this.arte.pronto();
  }

  // Desenhos por código prontos antes do primeiro quadro (o castelinho reserva só se precisar dele).
  peca() { this.figurasPedacos(); return this.arte && !this.arte.falhou(0) ? null : this.pecaCodigo(); }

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
    const f = this.ficha, pisca = this.piscar > 0 && this.vivo, a = this.arte;
    if (!a || !a.temTela(this.estagio)) {
      if (this.chassi && (!a || a.falhou(0))) desenharPeca(ctx, this.pecaCodigo(), this.x, this.base, 0, pisca ? f.piscar || corDano : null);
      return;
    }
    const y = this.base + f.enterrar;
    if (this.anterior < 0) { a.desenhar(ctx, this.estagio, this.x, y, 1, pisca); return; }
    // troca: o novo aparece por cima na primeira metade; o velho some na segunda. O prédio balança um pouco.
    const u = Math.min(1, this.tTroca / this.duracaoTroca()), x = this.x + Math.sin(this.tTroca * 55) * f.imagem.troca.balanco * (1 - u);
    a.desenhar(ctx, this.anterior, x, y, 2 - 2 * u, pisca);
    a.desenhar(ctx, this.estagio, x, y, 2 * u, pisca);
  }
}
