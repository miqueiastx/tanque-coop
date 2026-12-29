// Câmera 2D: segue um alvo com antecipação, tremor ("trauma") e zoom suave.
// Tudo ajustável na ficha (data/ajustes.js, bloco "camera"):
//   pixelsPorMetro = zoom normal; posicaoVertical = onde o alvo fica na altura
//   da tela (0 = topo, 1 = base); o zoom pode mudar devagar (luta de chefe).
//   tremor: multiplicador geral, máximo em pixels, decaimento e limite da soma.
//   rampa (v0.6.0): em subida, sobe o enquadramento para a terra não passar de
//   "chaoMaximo" da altura da tela (média das colunas), sem o alvo descer além
//   de "margemAlvo" da base.
//   manterNaTela (v0.6.1): regra geral — o tanque do jogador NUNCA sai do
//   enquadramento (luta de chefe, combate, empurrões): depois de suavizar, a
//   câmera é corrigida para ele ficar a pelo menos "margem" (fração da tela) das bordas.
import { limitar, suavizar } from './matematica.js';

export class Camera {
  constructor(cfg, largura, altura) {
    this.cfg = cfg;
    this.W = largura;
    this.H = altura;
    this.ppmBase = cfg.pixelsPorMetro;
    this.zoom = 1;          // multiplicador atual do zoom (1 = normal)
    this.zoomAlvo = 1;
    this.x = 0; this.y = 0;
    this.antecipacao = 0;
    this.trauma = 0;
    this.dx = 0; this.dy = 0;
    this.preso = null;      // limite à direita que a câmera respeita com força 0..1 (segurarEm)
    this.forcaPreso = null;
    this.pulso = 0;         // zoom rápido que volta sozinho (ex.: arrancada do nitro)
  }

  get ppm() { return this.ppmBase * this.zoom * (1 + this.pulso); }

  // Metros entre o alvo e o centro da tela (o alvo fica abaixo do centro).
  get acimaDoAlvo() { return (this.cfg.posicaoVertical - 0.5) * this.H / this.ppm; }

  posicionar(x, y) {
    this.zoom = this.zoomAlvo = 1; this.pulso = 0;
    this.x = x; this.y = y + this.acimaDoAlvo; this.antecipacao = 0; this.trauma = 0;
    this.preso = null; this.forcaPreso = null;
  }

  // v0.18.2: o ALVO da câmera não passa de "limite" (x), com "forca" de 0 (solta) a 1 (presa). A
  // força muda aos poucos e age no alvo, não na posição: prende e solta sem pulo.
  segurarEm(limite, forca, suavidade, dt) {
    this.preso = limite;
    if (limite === null) { this.forcaPreso = null; return; }
    const primeira = this.forcaPreso === null;
    this.forcaPreso = primeira ? forca : suavizar(this.forcaPreso, forca, suavidade, dt);
    if (primeira && this.x > limite) this.x += (limite - this.x) * forca;   // começo da fase: já enquadrada
  }

  // Zoom desejado (multiplicador); a câmera chega nele devagar.
  definirZoom(z) { this.zoomAlvo = z; }

  // Fração da altura da tela coberta de terra (média de "amostras" colunas)
  // com a câmera centrada em (cx, cy).
  fracaoChao(cx, cy, alturaEm, n) {
    const mw = this.meiaLargura, mh = this.meiaAltura, base = cy - mh;
    let soma = 0;
    for (let i = 0; i < n; i++) {
      const h = alturaEm(cx - mw + (i + 0.5) * 2 * mw / n);
      soma += limitar((h - base) / (2 * mh), 0, 1);
    }
    return soma / n;
  }

  // Altura do centro para (cx, yAlvo) mostrando no máximo rp.chaoMaximo de terra.
  compensarRampa(cx, yCentro, yAlvo, alturaEm, rp) {
    const n = rp.amostras || 16;
    if (this.fracaoChao(cx, yCentro, alturaEm, n) <= rp.chaoMaximo) return yCentro;
    // o alvo não pode descer além de margemAlvo da base da tela
    const maxY = yAlvo + (0.5 - rp.margemAlvo) * this.H / this.ppm;
    if (maxY <= yCentro) return yCentro;
    if (this.fracaoChao(cx, maxY, alturaEm, n) > rp.chaoMaximo) return maxY;
    let a = yCentro, b = maxY;
    for (let k = 0; k < 10; k++) {
      const m = (a + b) / 2;
      if (this.fracaoChao(cx, m, alturaEm, n) > rp.chaoMaximo) a = m; else b = m;
    }
    return b;
  }

  // Tanque no alto ou descendo: baixa o centro até o ponto mais fundo da pista à vista ficar "margem" (fração da tela) acima da
  // base, para ver os inimigos lá embaixo. O alvo nunca passa de "alvoTopo" (fração a partir do topo da tela).
  mostrarEmbaixo(cx, yCentro, yAlvo, alturaEm, d) {
    const mw = this.meiaLargura * 0.96, mh = this.meiaAltura, n = d.amostras || 24; let fundo = Infinity;
    for (let i = 0; i < n; i++) fundo = Math.min(fundo, alturaEm(cx - mw + (i + 0.5) * 2 * mw / n));
    const quer = fundo + mh * (1 - 2 * d.margem);
    if (quer >= yCentro) return yCentro;
    return Math.max(quer, Math.min(yCentro, yAlvo - (0.5 - d.alvoTopo) * 2 * mh));
  }

  // Segue (x, y) olhando à frente na direção da velocidade vx.
  // alturaEm(x) (opcional) = altura do chão, para a compensação de rampa.
  // obrigatorio (opcional) = { x, y, hw }: veículo que tem de ficar inteiro na tela.
  seguir(x, y, vx, dt, alturaEm, obrigatorio) {
    const c = this.cfg;
    this.zoom = suavizar(this.zoom, this.zoomAlvo, c.suavidadeZoom, dt);
    if (Math.abs(this.zoom - this.zoomAlvo) < 0.001) this.zoom = this.zoomAlvo;
    const alvoAnt = limitar(vx * c.antecipacao, -c.antecipacaoMaxima, c.antecipacaoMaxima);
    this.antecipacao = suavizar(this.antecipacao, alvoAnt, c.suavidadeAntecipacao, dt);
    let xAlvo = x + this.antecipacao;
    if (this.preso !== null && xAlvo > this.preso) xAlvo += (this.preso - xAlvo) * this.forcaPreso;
    this.x = suavizar(this.x, xAlvo, c.suavidade, dt);
    let yAlvo = y + this.acimaDoAlvo;
    if (alturaEm && c.rampa) yAlvo = this.compensarRampa(this.x, yAlvo, y, alturaEm, c.rampa);
    if (alturaEm && c.descida) yAlvo = this.mostrarEmbaixo(this.x, yAlvo, y, alturaEm, c.descida);
    this.y = suavizar(this.y, yAlvo, c.suavidade, dt);
    if (obrigatorio && c.manterNaTela) this.manterNaTela(obrigatorio, c.manterNaTela);
    const tr = c.tremor;
    this.trauma = Math.max(0, this.trauma - tr.decaimento * dt);
    this.pulso = suavizar(this.pulso, 0, c.suavidadePulso || 4, dt);
    const s = this.trauma * this.trauma * tr.maximoPx * tr.geral;
    this.dx = this.semTremor ? 0 : (Math.random() * 2 - 1) * s;   // semTremor: teste de desempenho
    this.dy = this.semTremor ? 0 : (Math.random() * 2 - 1) * s;
  }

  // Corrige o centro para o veículo "o" ficar inteiro na tela, com folga "m.margem"
  // (fração da largura/altura) nas laterais, "m.margemTopo" em cima e "m.margemBase" embaixo.
  manterNaTela(o, m) {
    const k = this.ppm, r = (o.hw || 0) * k;
    const fx = Math.max(0, this.W / 2 - m.margem * this.W - r) / k;
    // margemEsquerda (celular, em alturas de tela): a alavanca fica naquele canto e não pode cobrir o tanque
    const fe = m.margemEsquerda ? Math.max(0, this.W / 2 - m.margemEsquerda * this.H - r) / k : fx;
    this.x = limitar(this.x, o.x - fx, o.x + fe);
    // v0.13.1: em cima vale a altura do desenho (o.alturaTopo: robô alto), nunca menos que a meia largura
    // v0.56.1: quem voa (voo.topoNaTela) usa só a altura do desenho e uma margem própria
    const voo = o.ficha && o.ficha.voo, rt = voo && voo.topoNaTela ? o.alturaTopo * k : Math.max(r, (o.alturaTopo || 0) * k);
    const acima = Math.max(0, this.H / 2 - ((voo && voo.topoNaTela) || m.margemTopo) * this.H - rt) / k;   // tanque até aqui acima do centro
    const abaixo = Math.max(0, this.H / 2 - m.margemBase * this.H) / k;      // e até aqui abaixo
    this.y = limitar(this.y, o.y - acima, o.y + abaixo);
  }

  // Soma um tremor (trauma 0 a 1). Somas param em tremor.limiteSoma, mas um tremor
  // sozinho maior que isso (bomba gigante) ainda vale inteiro.
  tremer(q) {
    if (!(q > 0)) return;
    const lim = this.cfg.tremor.limiteSoma ?? 1;
    this.trauma = Math.min(1, Math.max(q, Math.min(lim, this.trauma + q), this.trauma));
  }

  // Zoom rápido: q < 0 afasta (sensação de velocidade), q > 0 aproxima. Volta sozinho.
  pulsar(q) { this.pulso = q; }

  get meiaLargura() { return this.W / 2 / this.ppm; }
  // Meia largura da visão mais aberta possível (menor zoomMinimo/zoom da ficha):
  // o cenário prepara o chão até aí com antecedência.
  get meiaLarguraMaxima() {
    const c = this.cfg;
    let z = 1;
    for (const k of ['chefe', 'combate']) if (c[k]) z = Math.min(z, c[k].zoomMinimo ?? c[k].zoom ?? 1);
    return this.W / 2 / (this.ppmBase * z);
  }
  get meiaAltura() { return this.H / 2 / this.ppm; }

  // Coloca o contexto em coordenadas de mundo (metros, Y para cima).
  aplicar(ctx, escala) {
    const k = escala * this.ppm;
    ctx.setTransform(k, 0, 0, -k,
      escala * (this.W / 2 - this.x * this.ppm + this.dx),
      escala * (this.H / 2 + this.y * this.ppm + this.dy));
  }

  // Converte ponto do mundo para a tela lógica (para HUD).
  telaX(x) { return this.W / 2 + (x - this.x) * this.ppm + this.dx; }
  telaY(y) { return this.H / 2 - (y - this.y) * this.ppm + this.dy; }
}
