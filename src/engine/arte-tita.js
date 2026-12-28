// ============================================================================
// DESENHO EM PARTES do ROBÔ TITÃ (v0.13.0) — visual.desenho = 'tita'.
//
// Referência: imagens/garagem/vitrine-tita.jpeg (visto de lado, olhando para a frente):
// tronco redondo verde-oliva com camuflagem areia, cabine de vidro com o robozinho piloto
// (olhos cianos que piscam), cabeça de capacete com visor ciano e antena, lançador de
// mísseis no ombro de trás (gira com a mira), braço da frente com o punho-foguete, braço de
// trás com canhãozinho, mochila de propulsores nas costas e propulsores nas canelas.
//
// PERNAS: só desenho. A física é a de um tanque (casco + rodas escondidas). Cada pé vai
// para o chão embaixo dele (estimado pela altura das duas rodas, que acompanham o terreno),
// num passo que avança com a distância andada; o joelho sai por cálculo de 2 segmentos
// (coxa e canela). No ar (Pulo a Jato) as pernas encolhem e os propulsores acendem.
//
// Desempenho: todas as peças são pré-desenhadas uma vez (como os tanques); por quadro só
// copiar/girar ~16 peças, os olhos do piloto e as chamas (uma figurinha esticada).
// Medidas e cores: data/veiculos/tita.js (bloco visual.robo).
// ============================================================================
import { ArteVeiculo, registrarDesenho, guardarPecas, peca, desenharPeca, sombreado, retArred, poligono, circulo, rebite,
  contorno, resolucao, resolucaoArte, soltaDe, configVisual } from './arte-veiculo.js';
import { figuraDaPeca, quebrar, ROBO, REDONDO } from './destrocos.js';
import { imagem } from './imagens.js';

// v0.14.1 (TESTE): Titã montado com PEÇAS EM IMAGEM (Nano Banana) no mesmo esqueleto.
// Liga com visual.modo = 'pecas' na ficha ou com a chave "Titã com peças IA" do laboratório
// (titaComPecas). Enquanto o atlas não chega, continua o desenho por código.
let MODO_PECAS = false;
export function titaComPecas(sim) { MODO_PECAS = !!sim; }

// v0.15.0: Titã PINTADO (visual.modo = 'pintado' ou chave "Titã pintado" do laboratório):
// peças recortadas de vistas laterais da arte (src/engine/arte-tita-pintado.js, que se
// registra aqui para não haver importação circular).
let MODO_PINTADO = false, MODO_CODIGO = false, criarPintado = null;
export function titaPintado(sim) { MODO_PINTADO = !!sim; }
// v0.15.1: o pintado é o padrão; a chave "Titã por código" do laboratório volta ao desenho por código.
export function titaPorCodigo(sim) { MODO_CODIGO = !!sim; }
export function registrarPintado(criar) { criarPintado = criar; }
let criar3d = null;
export function registrarTita3d(criar) { criar3d = criar; }   // peças do modelo 3D (src/engine/arte-tita-3d.js)

// Pontos do robô (metros, x para a frente, y para cima, origem no centro do casco).
const OMBRO_F = { x: -0.2, y: 0.38 }, OMBRO_T = { x: -0.42, y: 0.44 };
const QUADRIL_F = { x: 0.2, y: -0.7 }, QUADRIL_T = { x: -0.26, y: -0.7 };
const PESCOCO = { x: 0.22, y: 0.9 }, CABINE = { x: 0.48, y: 0.38, r: 0.36 };
export const PE_ALTURA = 0.15;   // tornozelo acima do chão
const PUNHO = { x: 0.82, y: -0.18 };   // centro do punho no braço (Soco-Foguete sai daqui)

// Manchas de camuflagem (fixas): [x, y, raio x, raio y] dentro do tronco.
const CAMUFLAGEM = [[-0.62, 0.45, 0.26, 0.16], [-0.25, -0.2, 0.3, 0.14], [0.2, 0.72, 0.22, 0.1], [-0.75, -0.25, 0.16, 0.2],
  [0.78, -0.3, 0.18, 0.12], [-0.05, 0.3, 0.12, 0.09]];

export function manchas(g, lista, cor, esc = 1) {
  g.fillStyle = cor;
  for (const [x, y, rx, ry] of lista) {
    g.beginPath();
    for (let k = 0; k < 8; k++) {
      const a = k / 8 * Math.PI * 2, f = 0.75 + 0.3 * Math.sin(k * 2.3 + x * 7);
      const px = x * esc + Math.cos(a) * rx * esc * f, py = y * esc + Math.sin(a) * ry * esc * f;
      if (k) g.lineTo(px, py); else g.moveTo(px, py);
    }
    g.closePath(); g.fill();
  }
}

export class ArteTita extends ArteVeiculo {
  constructor(ficha, estilo) {
    super(ficha, estilo);
    const rb = this.vis.robo;
    this.rb = rb;
    // v0.13.1: visual.robo.escala amplia o desenho. Todas as medidas deste arquivo são do
    // robô em escala 1 ("d" = medidas da ficha divididas pela escala); as peças são
    // pré-desenhadas com mais pixels (nítidas) e o contorno fica igual ao dos tanques.
    const S = this.S = rb.escala || 1;
    this.esp = this.vis.contorno / S;
    this.d = { r: this.r / S, tx: this.tx / S, ty: this.ty / S, cL: this.cL / S, oy: (ficha.canhao.saidaY || 0) / S };
    this.L1 = rb.coxa; this.L2 = rb.canela;
    this.semRodas = true;
    // medidas para a garagem e os menus (caixa do desenho, em metros de verdade)
    this.xTras = -1.3 * S; this.raioMotriz = 0; this.e = 0;
    this.tTopo = (PESCOCO.y + 0.5) * S;
    this.antenaAltura = 0.45 * S;
    this.ps = 0.5 * S;
    this.punho = { x: PUNHO.x * S, y: PUNHO.y * S };   // no mundo (src/game/efeitos-tita.js)
    this.chave = 'tita|' + this.id + '|';
    this.pe = [{ x: 0, y: 0 }, { x: 0, y: 0 }];     // tornozelos (temporário por quadro)
    this.joelho = { x: 0, y: 0 };
    this.pontas = 6;                                 // pontas de míssil no lançador
    this.fichaOrig = ficha; this.estiloOrig = estilo;
    this.design = 'antigo';                          // v0.14.4: visual.robo.design
  }

  // v0.14.4: a folha repintada só serve no design de onde ela foi exportada.
  criarRepintada() { return new ArteTitaRepintada(this.fichaOrig, this.estiloOrig); }

  // Titã pintado em uso? (ficha visual.modo 'pintado' ou chave; as chaves "por código" e "peças IA" mandam mais)
  usaPintado() { return !MODO_CODIGO && !MODO_PECAS && (MODO_PINTADO || this.vis.modo === 'pintado'); }

  // Desenho por peças em imagem, se ligado e pronto; senão null (desenho por código).
  // v0.14.3: com a folha REPINTADA (visual.repintura, gerada pelo script) ela tem a vez;
  // sem ela, as peças do Nano Banana (visual.pecasIA, teste da v0.14.1).
  outra() {
    if (this.usaPintado()) {
      const t3 = this.vis.robo3d && criar3d ? criar3d(this.fichaOrig, this.estiloOrig, this.t3, this.S) : null;
      if (t3) return (this.t3 = t3);
      if (!criarPintado || !this.vis.pintado) return null;
      const a = this.pin || (this.pin = criarPintado(this.fichaOrig, this.estiloOrig));
      return a.pronta() ? a : null;      // enquanto a imagem carrega: desenho por código
    }
    if (!(MODO_PECAS || this.vis.modo === 'pecas')) return null;
    const rp = this.vis.repintura;
    if (rp && rp.pecas && Object.keys(rp.pecas).length && (rp.design || 'antigo') === this.design) {
      const a = this.rep || (this.rep = this.criarRepintada());
      if (a.pronta()) return a;
    }
    if (!this.vis.pecasIA) return null;
    const a = this.ia || (this.ia = new ArteTitaPecas(this.fichaOrig, this.estiloOrig));
    return a.pronta() ? a : null;
  }

  // Peça pré-desenhada com S vezes mais pixels por metro (desenhada depois com dp()).
  pc(nome, caixa, desenhar) {
    const S = this.S, r = resolucao();
    if (S === 1) return peca(this.chave + nome, caixa, desenhar);
    resolucaoArte(r * S);
    try { return peca(this.chave + nome + '*' + S, caixa, desenhar); } finally { resolucaoArte(r); }
  }

  // Desenha uma peça de pc() dentro do desenho já ampliado por S.
  dp(ctx, p, x, y, ang, flash) {
    if (this.S === 1) { desenharPeca(ctx, p, x, y, ang, flash); return; }
    ctx.save(); ctx.translate(x, y); if (ang) ctx.rotate(ang);
    const k = 1 / this.S; ctx.scale(k, k);
    desenharPeca(ctx, p, 0, 0, 0, flash);
    ctx.restore();
  }

  // ---------------------------------------------------------- peças estáticas
  get pecaTronco() {
    const rb = this.rb, esp = this.esp;
    return this.pc('tronco', { x0: -1.35, y0: -1.0, x1: 1.15, y1: 1.05 }, (g) => {
      // mochila de propulsores nas costas
      sombreado(g, (gg) => retArred(gg, -1.24, -0.38, 0.46, 0.95, 0.12), rb.corMetal, rb.corMetalClaro, rb.corMetalEscuro, -0.38, 0.57, esp);
      for (const yy of [-0.2, 0.15, 0.42]) { g.lineWidth = esp * 0.6; g.strokeStyle = contorno(); g.beginPath(); g.moveTo(-1.2, yy); g.lineTo(-0.85, yy); g.stroke(); }
      poligono(g, [-1.16, -0.38, -0.86, -0.38, -0.9, -0.52, -1.12, -0.52]);
      g.fillStyle = rb.corMetalEscuro; g.fill(); g.lineWidth = esp; g.strokeStyle = contorno(); g.stroke();
      // quadril
      sombreado(g, (gg) => retArred(gg, -0.52, -0.9, 0.98, 0.55, 0.14), rb.corVerdeEscuro, rb.corVerde, (rb.corSombra || '#3a4a24'), -0.9, -0.35, esp);
      // tronco (ovo largo) com camuflagem
      const tronco = (gg) => {
        gg.beginPath();
        gg.moveTo(-0.95, 0.1);
        gg.bezierCurveTo(-0.98, 0.72, -0.5, 0.98, 0.05, 0.98);
        gg.bezierCurveTo(0.62, 0.98, 1.02, 0.68, 1.02, 0.12);
        gg.bezierCurveTo(1.02, -0.38, 0.62, -0.62, 0.05, -0.62);
        gg.bezierCurveTo(-0.55, -0.62, -0.93, -0.4, -0.95, 0.1);
        gg.closePath();
      };
      sombreado(g, tronco, rb.corVerde, rb.corVerdeClaro, rb.corVerdeEscuro, -0.62, 0.98, esp, 0.24, 0.26,
        (gg) => { gg.globalAlpha = 0.85; manchas(gg, CAMUFLAGEM, rb.corAreia); gg.globalAlpha = 1; });
      // faixa de placa embaixo da cabine e rebites
      poligono(g, [0.1, -0.22, 0.95, -0.22, 0.86, -0.42, 0.18, -0.42]);
      g.fillStyle = rb.corAreiaEscura; g.fill(); g.lineWidth = esp * 0.8; g.strokeStyle = contorno(); g.stroke();
      for (const [x, y] of [[-0.7, 0.62], [-0.82, 0.05], [-0.55, -0.42], [0.92, 0.42], [0.3, 0.86]]) rebite(g, x, y, 0.035, rb.corMetalClaro);
      // gola do pescoço
      sombreado(g, (gg) => retArred(gg, 0.0, 0.84, 0.46, 0.16, 0.05), rb.corMetal, rb.corMetalClaro, rb.corMetalEscuro, 0.84, 1.0, esp);
      // CABINE: aro de metal, vidro, piloto (corpo e cabeça; os olhos são por quadro)
      const c = CABINE;
      circulo(g, c.x, c.y, c.r, rb.corMetal, esp);
      circulo(g, c.x, c.y, c.r * 0.84, '#24343c', esp * 0.8);
      // piloto: tronco e cabeça brancos, fundo do rosto escuro
      retArred(g, c.x - 0.13, c.y - 0.26, 0.26, 0.16, 0.05); g.fillStyle = rb.corRobo; g.fill(); g.lineWidth = esp * 0.6; g.strokeStyle = contorno(); g.stroke();
      circulo(g, c.x + 0.02, c.y + 0.03, 0.14, rb.corRobo, esp * 0.6);
      retArred(g, c.x - 0.08, c.y - 0.03, 0.2, 0.11, 0.05); g.fillStyle = '#1c2a33'; g.fill();
      g.lineWidth = esp * 0.6; g.beginPath(); g.moveTo(c.x + 0.02, c.y + 0.17); g.lineTo(c.x + 0.02, c.y + 0.24); g.stroke();
      // painel (alavanca) na frente do piloto
      retArred(g, c.x + 0.1, c.y - 0.24, 0.16, 0.08, 0.02); g.fillStyle = rb.corMetalEscuro; g.fill();
      // vidro por cima (azulado translúcido) e reflexo
      g.globalAlpha = 0.3; circulo(g, c.x, c.y, c.r * 0.84, rb.corVidro, 0); g.globalAlpha = 0.75;
      g.strokeStyle = '#ffffff'; g.lineWidth = 0.035; g.beginPath(); g.arc(c.x, c.y, c.r * 0.68, Math.PI * 0.6, Math.PI * 0.95); g.stroke();
      g.globalAlpha = 1;
      for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2 + 0.3; rebite(g, c.x + Math.cos(a) * c.r * 0.92, c.y + Math.sin(a) * c.r * 0.92, 0.025, rb.corMetalClaro); }
    });
  }

  get pecaCabeca() {
    const rb = this.rb, esp = this.esp;
    return this.pc('cabeca', { x0: -0.42, y0: -0.05, x1: 0.42, y1: 0.98 }, (g) => {
      // antena
      g.lineWidth = 0.05; g.strokeStyle = contorno(); g.beginPath(); g.moveTo(-0.16, 0.4); g.lineTo(-0.24, 0.88); g.stroke();
      g.lineWidth = 0.025; g.strokeStyle = rb.corMetalClaro; g.beginPath(); g.moveTo(-0.16, 0.4); g.lineTo(-0.24, 0.88); g.stroke();
      circulo(g, -0.245, 0.9, 0.04, rb.corMetalEscuro, esp * 0.7);
      // capacete
      const cap = (gg) => {
        gg.beginPath(); gg.moveTo(-0.3, 0.02); gg.lineTo(-0.32, 0.26);
        gg.quadraticCurveTo(-0.3, 0.52, 0.0, 0.52); gg.quadraticCurveTo(0.3, 0.52, 0.34, 0.28);
        gg.lineTo(0.34, 0.06); gg.lineTo(0.22, 0.0); gg.closePath();
      };
      sombreado(g, cap, rb.corAreia, '#e0cd94', rb.corAreiaEscura, 0, 0.52, esp, 0.25, 0.3,
        (gg) => { gg.globalAlpha = 0.8; manchas(gg, [[-0.15, 0.36, 0.13, 0.08], [0.12, 0.08, 0.1, 0.07]], rb.corVerde); gg.globalAlpha = 1; });
      // visor (frente)
      poligono(g, [0.02, 0.17, 0.36, 0.17, 0.36, 0.33, 0.06, 0.33]);
      g.fillStyle = '#163c46'; g.fill(); g.lineWidth = esp * 0.8; g.strokeStyle = contorno(); g.stroke();
      poligono(g, [0.08, 0.21, 0.33, 0.21, 0.33, 0.29, 0.1, 0.29]); g.fillStyle = rb.corVisor; g.fill();
      // orelha (disco de metal)
      circulo(g, -0.14, 0.22, 0.11, rb.corMetal, esp); circulo(g, -0.14, 0.22, 0.05, rb.corMetalEscuro, 0);
    });
  }

  // Lançador do ombro (v0.13.1, fiel à vitrine): caixa camuflada atrás e acima da cabeça
  // (canhao.saidaY acima da articulação), com a face da frente em 3/4 mostrando 6 pontas de
  // mísseis (3 linhas x 2 colunas). n = ponta que acabou de sair (0 a 5) ou 6 = todas no lugar.
  // São 7 figuras prontas: trocar de figura não custa nada por quadro.
  // v0.28.0: n = quantas pontas já saíram na salva.
  nomeLancador(fora) { return 'lancador' + this.pontas + (fora ? 'f' + fora : ''); }
  pecaLancador(n) {
    const rb = this.rb, esp = this.esp, L = this.d.cL, OY = this.d.oy, xf = L - 0.2;
    return this.pc(this.nomeLancador(n), { x0: -0.85, y0: Math.min(-0.25, OY - 0.42), x1: L + 0.12, y1: OY + 0.45 }, (g) => {
      // articulação e suporte até a caixa
      if (OY > 0.3) sombreado(g, (gg) => retArred(gg, -0.13, -0.05, 0.24, OY - 0.2, 0.06), rb.corMetal, rb.corMetalClaro, rb.corMetalEscuro, -0.05, OY - 0.25, esp);
      circulo(g, 0, 0, 0.17, rb.corMetalEscuro, esp);
      // lado da caixa
      const caixa = (gg) => retArred(gg, -0.72, OY - 0.33, xf + 0.72, 0.66, 0.1);
      sombreado(g, caixa, rb.corVerde, rb.corVerdeClaro, rb.corVerdeEscuro, OY - 0.33, OY + 0.33, esp, 0.25, 0.28,
        (gg) => { gg.globalAlpha = 0.85; manchas(gg, [[-0.45, OY + 0.12, 0.17, 0.1], [-0.05, OY - 0.15, 0.14, 0.08]], rb.corAreia); gg.globalAlpha = 1; });
      g.lineWidth = esp * 0.7; g.strokeStyle = contorno();
      g.beginPath(); g.moveTo(-0.66, OY - 0.12); g.lineTo(xf - 0.05, OY - 0.12); g.stroke();
      for (const x of [-0.6, -0.15]) rebite(g, x, OY + 0.22, 0.03, rb.corMetalClaro);
      // face da frente (vista de 3/4) com os bocais
      const face = (gg) => poligono(gg, [xf, OY - 0.33, xf + 0.24, OY - 0.28, xf + 0.24, OY + 0.28, xf, OY + 0.33]);
      sombreado(g, face, rb.corMetal, rb.corMetalClaro, rb.corMetalEscuro, OY - 0.33, OY + 0.33, esp, 0.3, 0.25);
      const cores = rb.corMisseis;
      for (let lin = 0; lin < 3; lin++) for (let col = 0; col < 2; col++) {
        const i = lin * 2 + col, [cx, cy, enc] = this.bocal(i);
        this.bocalVazio(g, i);
        if (i < n) continue;                                   // esta já saiu: só o bocal vazio
        g.beginPath(); g.ellipse(cx + 0.005, cy, 0.032 * enc, 0.052, 0, 0, Math.PI * 2);
        g.fillStyle = cores[(lin + col) % cores.length]; g.fill();
        g.beginPath(); g.ellipse(cx - 0.008, cy + 0.02, 0.01, 0.014, 0, 0, Math.PI * 2);
        g.fillStyle = 'rgba(255,255,255,0.75)'; g.fill();
      }
    });
  }

  // v0.14.3: peças que vão para a folha de repintura (ferramentas/exportar-pecas.js), cada uma na
  // pose neutra. Os nomes são os mesmos de pc(): a folha repintada volta para cada peça pelo nome.
  // A chama e o clarão ficam por código (efeitos).
  pecasParaRepintar() {
    return [['tronco', this.pecaTronco], ['cabeca', this.pecaCabeca], ['lancador', this.pecaLancador(0)],
      ['braco0', this.pecaBraco(0)], ['braco1', this.pecaBraco(1)], ['punho', this.pecaPunho],
      ['coxa0', this.pecaCoxa(0)], ['coxa1', this.pecaCoxa(1)], ['canela0', this.pecaCanela(0)], ['canela1', this.pecaCanela(1)],
      ['pe0', this.pecaPe(0)], ['pe1', this.pecaPe(1)], ['junta', this.pecaJunta]];
  }

  // Bocal i (0 a 5) da face do lançador: [x, y, encolhimento da coluna de trás].
  bocal(i) {
    const lin = (i / 2) | 0, col = i % 2, xf = this.d.cL - 0.2, OY = this.d.oy;
    return [xf + 0.07 + col * 0.1, OY + 0.18 - lin * 0.18, col ? 0.85 : 1];
  }
  bocalVazio(g, i) {
    const [cx, cy, enc] = this.bocal(i);
    g.beginPath(); g.ellipse(cx, cy, 0.04 * enc, 0.065, 0, 0, Math.PI * 2);
    g.fillStyle = '#26221f'; g.fill(); g.lineWidth = this.esp * 0.6; g.strokeStyle = contorno(); g.stroke();
  }

  // n = 0: braço da frente (punho); n = 1: braço de trás (canhãozinho, mais escuro)
  pecaBraco(n) {
    const rb = this.rb, esp = this.esp, tras = n === 1;
    const verde = tras ? rb.corVerdeEscuro : rb.corVerde, claro = tras ? rb.corVerde : rb.corVerdeClaro, escuro = tras ? (rb.corSombra || '#3a4a24') : rb.corVerdeEscuro;
    return this.pc('braco' + n, { x0: -0.45, y0: -0.95, x1: 1.0, y1: 0.4 }, (g) => {
      const seg = (x0, y0, x1, y1, r) => {
        const a = Math.atan2(y1 - y0, x1 - x0), L = Math.hypot(x1 - x0, y1 - y0);
        g.save(); g.translate(x0, y0); g.rotate(a);
        sombreado(g, (gg) => retArred(gg, -r * 0.6, -r, L + r * 1.2, r * 2, r * 0.7), verde, claro, escuro, -r, r, esp, 0.3, 0.3);
        g.restore();
      };
      if (!tras) {
        seg(0.05, -0.5, 0.62, -0.56, 0.17);                       // antebraço (horizontal, para a frente)
        retArred(g, 0.2, -0.82, 0.42, 0.12, 0.05); g.fillStyle = rb.corMetalEscuro; g.fill(); g.lineWidth = esp * 0.7; g.strokeStyle = contorno(); g.stroke();
        circulo(g, 0.64, -0.76, 0.06, '#1c1c1c', esp * 0.7);      // canhãozinho embaixo do antebraço
        seg(0, 0, 0.05, -0.5, 0.15);                              // braço
      } else {
        seg(0, 0, -0.08, -0.48, 0.15);
        seg(-0.08, -0.48, 0.25, -0.72, 0.15);
        // canhão do braço de trás
        sombreado(g, (gg) => retArred(gg, 0.05, -0.92, 0.55, 0.2, 0.08), rb.corMetal, rb.corMetalClaro, rb.corMetalEscuro, -0.92, -0.72, esp);
        circulo(g, 0.62, -0.82, 0.07, '#1c1c1c', esp * 0.7);
      }
      circulo(g, tras ? -0.08 : 0.05, -0.49, 0.11, rb.corMetalEscuro, esp);   // cotovelo
      // ombreira
      const omb = (gg) => { gg.beginPath(); gg.moveTo(-0.38, -0.12); gg.quadraticCurveTo(-0.4, 0.34, 0.0, 0.34); gg.quadraticCurveTo(0.38, 0.34, 0.36, -0.12); gg.closePath(); };
      sombreado(g, omb, tras ? rb.corAreiaEscura : rb.corAreia, tras ? rb.corAreia : '#e0cd94', tras ? '#7d6e43' : rb.corAreiaEscura, -0.12, 0.34, esp, 0.25, 0.3);
      rebite(g, 0.0, 0.18, 0.035, rb.corMetalClaro);
    });
  }

  get pecaPunho() {
    const rb = this.rb, esp = this.esp;
    return this.pc('punho', { x0: -0.3, y0: -0.3, x1: 0.32, y1: 0.3 }, (g) => {
      sombreado(g, (gg) => retArred(gg, -0.26, -0.15, 0.16, 0.3, 0.05), rb.corMetal, rb.corMetalClaro, rb.corMetalEscuro, -0.15, 0.15, esp);
      sombreado(g, (gg) => retArred(gg, -0.12, -0.23, 0.4, 0.46, 0.12), rb.corVerde, rb.corVerdeClaro, rb.corVerdeEscuro, -0.23, 0.23, esp, 0.3, 0.3,
        (gg) => { gg.globalAlpha = 0.8; manchas(gg, [[0.0, 0.08, 0.1, 0.07]], rb.corAreia); gg.globalAlpha = 1; });
      g.lineWidth = esp * 0.8; g.strokeStyle = contorno(); g.beginPath();
      for (const y of [-0.11, 0.0, 0.11]) { g.moveTo(0.12, y); g.lineTo(0.27, y); }
      g.stroke();
      retArred(g, -0.06, 0.12, 0.16, 0.12, 0.04); g.fillStyle = rb.corAreia; g.fill(); g.stroke();   // polegar
    });
  }

  // Coxa (n 0 frente / 1 trás), ao longo de +x a partir do quadril.
  pecaCoxa(n) {
    const rb = this.rb, esp = this.esp, L = this.L1, tras = n === 1;
    return this.pc('coxa' + n, { x0: -0.3, y0: -0.3, x1: L + 0.25, y1: 0.3 }, (g) => {
      sombreado(g, (gg) => retArred(gg, -0.16, -0.21, L + 0.24, 0.42, 0.14),
        tras ? rb.corVerdeEscuro : rb.corVerde, tras ? rb.corVerde : rb.corVerdeClaro, tras ? (rb.corSombra || '#3a4a24') : rb.corVerdeEscuro, -0.21, 0.21, esp, 0.28, 0.28,
        (gg) => { gg.globalAlpha = tras ? 0.5 : 0.85; manchas(gg, [[L * 0.45, 0.05, 0.15, 0.09]], rb.corAreia); gg.globalAlpha = 1; });
    });
  }

  // Canela com joelheira e propulsor (na parte de trás da perna: y negativo daqui).
  pecaCanela(n) {
    const rb = this.rb, esp = this.esp, L = this.L2, tras = n === 1;
    return this.pc('canela' + n, { x0: -0.3, y0: -0.4, x1: L + 0.2, y1: 0.32 }, (g) => {
      sombreado(g, (gg) => retArred(gg, L * 0.35, -0.33, L * 0.42, 0.2, 0.06), rb.corMetal, rb.corMetalClaro, rb.corMetalEscuro, -0.33, -0.13, esp);
      const can = (gg) => poligono(gg, [-0.05, -0.18, L + 0.05, -0.25, L + 0.05, 0.25, -0.05, 0.18]);
      sombreado(g, can, tras ? rb.corVerdeEscuro : rb.corVerde, tras ? rb.corVerde : rb.corVerdeClaro, tras ? (rb.corSombra || '#3a4a24') : rb.corVerdeEscuro, -0.25, 0.25, esp, 0.28, 0.28,
        (gg) => { gg.globalAlpha = tras ? 0.5 : 0.85; manchas(gg, [[L * 0.6, -0.05, 0.14, 0.1]], rb.corAreia); gg.globalAlpha = 1; });
      circulo(g, 0, 0, 0.2, tras ? rb.corAreiaEscura : rb.corAreia, esp);       // joelheira
      rebite(g, 0, 0, 0.04, rb.corMetalClaro);
    });
  }

  pecaPe(n) {
    const rb = this.rb, esp = this.esp, tras = n === 1;
    return this.pc('pe' + n, { x0: -0.4, y0: -0.25, x1: 0.5, y1: 0.18 }, (g) => {
      retArred(g, -0.32, -PE_ALTURA, 0.78, 0.07, 0.03); g.fillStyle = '#2e2e2e'; g.fill(); g.lineWidth = esp; g.strokeStyle = contorno(); g.stroke();
      const pe = (gg) => poligono(gg, [-0.3, -0.09, 0.44, -0.09, 0.42, -0.01, 0.16, 0.08, -0.12, 0.08, -0.3, 0.0]);
      sombreado(g, pe, tras ? rb.corAreiaEscura : rb.corAreia, tras ? rb.corAreia : '#e0cd94', tras ? '#7d6e43' : rb.corAreiaEscura, -0.09, 0.08, esp, 0.3, 0.3);
    });
  }

  get pecaJunta() { return this.pc('junta', { x0: -0.16, y0: -0.16, x1: 0.16, y1: 0.16 }, (g) => circulo(g, 0, 0, 0.13, this.rb.corMetalEscuro, this.esp)); }

  // Chama de propulsor ao longo de +x (âncora no bocal).
  get pecaChama() {
    const cs = this.rb.corChama;
    return this.pc('chama', { x0: -0.05, y0: -0.16, x1: 0.85, y1: 0.16 }, (g) => {
      g.beginPath(); g.moveTo(0, -0.13); g.quadraticCurveTo(0.45, -0.12, 0.8, 0); g.quadraticCurveTo(0.45, 0.12, 0, 0.13); g.closePath();
      g.fillStyle = cs[1]; g.fill();
      g.beginPath(); g.moveTo(0, -0.08); g.quadraticCurveTo(0.3, -0.07, 0.55, 0); g.quadraticCurveTo(0.3, 0.07, 0, 0.08); g.closePath();
      g.fillStyle = cs[0]; g.fill();
      g.beginPath(); g.moveTo(0, -0.04); g.quadraticCurveTo(0.15, -0.03, 0.28, 0); g.quadraticCurveTo(0.15, 0.03, 0, 0.04); g.closePath();
      g.fillStyle = cs[2]; g.fill();
    });
  }

  // ---------------------------------------------------------- animação
  atualizar(v, dt) {
    super.atualizar(v, dt);
    const s = v.anim, d = v.dados || {};
    s.passo = (s.passo || 0) + (v.vx || 0) * v.direcao * dt / this.S;   // passo no tamanho do desenho
    const alvo = Math.min(1, Math.abs(v.vx || 0) / 1.2);
    s.ritmo = (s.ritmo || 0) + (alvo - (s.ritmo || 0)) * Math.min(1, dt * 6);
    s.ar = (s.ar || 0) + ((d.noAr ? 1 : 0) - (s.ar || 0)) * Math.min(1, dt * 8);
    s.jato = d.jato > 0 || d.noAr ? 1 : Math.max(0, (s.jato || 0) - dt * 4);
    s.tTiro = (s.tTiro || 0) + dt;
  }

  // Cada tiro tira uma ponta do lançador (na ordem); ela volta quando o tiro recarrega.
  marcarTiro(v) { const s = v.anim; s.tiros = (s.tiros || 0) + 1; s.tTiro = 0; }

  // Joelho (saida) para quadril q e tornozelo p; perna dobra para a frente.
  ik(qx, qy, px, py, saida) {
    const L1 = this.L1, L2 = this.L2;
    let dx = px - qx, dy = py - qy, d = Math.hypot(dx, dy);
    const max = L1 + L2 - 0.01;
    if (d > max) { const k = max / d; dx *= k; dy *= k; d = max; }
    d = Math.max(d, 0.2);
    const a = Math.atan2(dy, dx), cb = (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d);
    const b = Math.acos(Math.max(-1, Math.min(1, cb)));
    saida.x = qx + Math.cos(a + b) * L1; saida.y = qy + Math.sin(a + b) * L1;
    return { px: qx + dx, py: qy + dy };
  }

  desenharPerna(ctx, n, q, alvoX, alvoY, angPe, flash) {
    const j = this.joelho, p = this.ik(q.x, q.y, alvoX, alvoY, j);
    this.dp(ctx, this.pecaCoxa(n), q.x, q.y, Math.atan2(j.y - q.y, j.x - q.x), flash);
    const angC = Math.atan2(p.py - j.y, p.px - j.x);
    this.dp(ctx, this.pecaCanela(n), j.x, j.y, angC, flash);
    this.dp(ctx, this.pecaPe(n), p.px, p.py, angPe, flash);
    this.dp(ctx, this.pecaJunta, q.x, q.y, 0, null);
    // bocal do propulsor da canela (atrás da perna)
    const bx = j.x + Math.cos(angC) * this.L2 * 0.62 + Math.sin(angC) * 0.24, by = j.y + Math.sin(angC) * this.L2 * 0.62 - Math.cos(angC) * 0.24;
    this.pe[n].x = bx; this.pe[n].y = by;
  }

  chama(ctx, x, y, ang, k, tempo, fase) {
    const f = k * (0.8 + 0.25 * Math.sin(tempo * 47 + fase) + 0.15 * Math.sin(tempo * 83 + fase * 2));
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(f, 0.7 + 0.3 * k);
    this.dp(ctx, this.pecaChama, 0, 0, 0, null);
    ctx.restore();
  }

  desenhar(ctx, v, tempo, corDano) { (this.outra() || this).desenharRobo(ctx, v, tempo, corDano); }

  desenharRobo(ctx, v, tempo, corDano) {
    const s = v.anim, dir = v.direcao, co = v.corpo ? v.corpo() : v, ang = co.angulo, x = co.x, y = co.y, rb = this.rb;
    const pd = v.ficha.piscarDano;
    const flash = v.piscar > 0 ? (pd ? { cor: corDano, alfa: pd.intensidade } : corDano) : null;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(ang);
    ctx.scale(dir * this.S, this.S);

    // chão embaixo de cada pé: reta entre o fundo das duas rodas (coordenadas do casco)
    const rl = s.rodasLocais, n = v.rodas.length;
    for (let i = 0; i < n; i++) {
      const p = v.rodas[i].getPosition(), dx = p.x - x, dy = p.y - y;
      rl[i * 2] = (dx * ca + dy * sa) * dir / this.S;
      rl[i * 2 + 1] = (-dx * sa + dy * ca) / this.S;
    }
    let ax = rl[0], ay = rl[1] - this.d.r, bx = rl[2], by = rl[3] - this.d.r;
    if (ax > bx) { let t = ax; ax = bx; bx = t; t = ay; ay = by; by = t; }
    const incl = (by - ay) / Math.max(0.1, bx - ax), angPe = Math.atan(incl) * (1 - (s.ar || 0));
    const chao = (px) => ay + (px - ax) * incl;

    // passo: fase pela distância andada; meio ciclo no chão (pé vai para trás), meio no ar
    const passo = rb.passo, A = passo / 4 * (s.ritmo || 0), h = rb.alturaPasso * (s.ritmo || 0), ar = s.ar || 0;
    const fase0 = ((s.passo || 0) / passo) * Math.PI * 2;
    const alvo = (q, fase, out) => {
      let u = fase % (Math.PI * 2); if (u < 0) u += Math.PI * 2;
      let ox, lev;
      if (u < Math.PI) { ox = A - 2 * A * u / Math.PI; lev = 0; } else { ox = -A + 2 * A * (u - Math.PI) / Math.PI; lev = h * Math.sin(u - Math.PI); }
      const px = q.x + 0.05 + ox, py = chao(px) + PE_ALTURA + lev;
      // no ar: pés encolhidos embaixo do quadril
      out.x = px * (1 - ar) + (q.x + 0.15) * ar;
      out.y = py * (1 - ar) + (q.y - 0.8) * ar;
      return out;
    };
    const pT = alvo(QUADRIL_T, fase0 + Math.PI, { x: 0, y: 0 }), pF = alvo(QUADRIL_F, fase0, { x: 0, y: 0 });
    // balanço do corpo com o passo
    const bob = -Math.abs(Math.sin(fase0)) * 0.035 * (s.ritmo || 0) * (1 - ar);
    const balanco = Math.sin(fase0) * 0.08 * (s.ritmo || 0);
    const jato = s.jato || 0;

    // --- atrás: perna de trás, braço de trás, chama da mochila, lançador
    this.desenharPerna(ctx, 1, QUADRIL_T, pT.x, pT.y, angPe, flash);
    if (jato > 0) this.chama(ctx, this.pe[1].x, this.pe[1].y, -Math.PI / 2 - 0.25, jato * 0.9, tempo, 1.3);
    ctx.save();
    ctx.translate(0, bob);
    this.dp(ctx, this.pecaBraco(1), OMBRO_T.x, OMBRO_T.y, balanco, flash);
    if (jato > 0) this.chama(ctx, -1.01, -0.52, -Math.PI / 2 - 0.3, jato * 1.3, tempo, 0);
    const am = this.vis.animacao || configVisual().animacao;
    const recuo = s.recuo * am.recuo * 0.4;
    const ac = v.anguloCano, cc = Math.cos(ac), sc = Math.sin(ac);
    const turbo = v.visualAtivo('brilho');
    if (turbo) {
      ctx.save(); ctx.translate(this.d.tx, this.d.ty); ctx.rotate(ac);
      ctx.globalAlpha = 0.45 + 0.25 * Math.sin(tempo * 20); ctx.fillStyle = turbo.cor;
      ctx.fillRect(-0.8, this.d.oy - 0.42, this.d.cL + 0.95, 0.84); ctx.globalAlpha = 1; ctx.restore();
    }
    this.dp(ctx, this.pecaLancador((v.dados && v.dados.pontasFora) || 0), this.d.tx - cc * recuo, this.d.ty - sc * recuo, ac, flash);

    // --- tronco, cabeça (acompanha um pouco a mira), olhos do piloto
    this.dp(ctx, this.pecaTronco, 0, 0, 0, flash);
    this.dp(ctx, this.pecaCabeca, PESCOCO.x, PESCOCO.y, (ac + (v.olhar || 0)) * 0.12, flash);
    // brilho do visor (pulsa de leve)
    ctx.globalAlpha = 0.25 + 0.2 * Math.sin(tempo * 3);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(PESCOCO.x + 0.1, PESCOCO.y + 0.23, 0.2, 0.03);
    ctx.globalAlpha = 1;
    this.olhos(ctx, s.piscar < 0, ac);
    ctx.restore();

    // --- frente: perna da frente, braço da frente com o punho
    this.desenharPerna(ctx, 0, QUADRIL_F, pF.x, pF.y, angPe, flash);
    if (jato > 0) this.chama(ctx, this.pe[0].x, this.pe[0].y, -Math.PI / 2 - 0.25, jato * 0.9, tempo, 2.1);
    ctx.save();
    ctx.translate(0, bob);
    ctx.translate(OMBRO_F.x, OMBRO_F.y); ctx.rotate(-balanco * 0.6); ctx.translate(-OMBRO_F.x, -OMBRO_F.y);
    this.dp(ctx, this.pecaBraco(0), OMBRO_F.x, OMBRO_F.y, 0, flash);
    if (v.dados && v.dados.punhoFora > 0) {
      // punho voando: no pulso fica o bocal aceso
      circulo(ctx, PUNHO.x - 0.2, PUNHO.y, 0.1, '#2e2e2e', this.esp);
      ctx.globalAlpha = 0.6 + 0.3 * Math.sin(tempo * 40); circulo(ctx, PUNHO.x - 0.2, PUNHO.y, 0.06, rb.corChama[0], 0); ctx.globalAlpha = 1;
    } else this.dp(ctx, this.pecaPunho, PUNHO.x, PUNHO.y, 0, flash);
    ctx.restore();

    if (s.clarao > 0) {
      const k = s.clarao / configVisual().animacao.tempoClarao;
      ctx.save();
      ctx.translate(this.d.tx + cc * (this.d.cL + 0.05) - sc * this.d.oy, this.d.ty + sc * (this.d.cL + 0.05) + cc * this.d.oy);
      ctx.rotate(ac);
      ctx.scale((0.5 + 0.5 * k) * 0.6, (0.5 + 0.5 * k) * 0.6);   // clarão menor que o de um canhão
      ctx.globalAlpha = Math.min(1, k * 1.6);
      desenharPeca(ctx, this.pecaClarao, 0, 0, 0, null);
      ctx.restore();
    }
    ctx.restore();
  }

  // Olhos do piloto (piscam; olham um pouco para a mira).
  olhos(ctx, fechado, ac) {
    const c = CABINE, ry = fechado ? 0.008 : 0.035;
    ctx.fillStyle = this.rb.corOlhos;
    for (let i = -1; i <= 1; i += 2) {
      const ex = c.x + 0.02 + i * 0.05 + Math.cos(ac) * 0.015, ey = c.y + 0.025 + Math.sin(ac) * 0.012;
      ctx.globalAlpha = 0.35; ctx.beginPath(); ctx.ellipse(ex, ey, 0.045, ry * 1.6, 0, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 1; ctx.beginPath(); ctx.ellipse(ex, ey, 0.026, ry, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  // Caixa do desenho (bolha do Escudo): da mochila ao punho, dos pés ao alto da cabeça.
  caixa() {
    const S = this.S, pt = this.vis.pintado;
    // v0.15.1: Titã pintado: a caixa vem do script (o desenho é maior que o do código)
    if (this.usaPintado() && pt && pt.caixa) return { x0: pt.caixa[0] * S, x1: pt.caixa[2] * S, y0: this.rodaY - this.r, y1: pt.caixa[3] * S };
    return { x0: -1.3 * S, x1: 1.12 * S, y0: this.rodaY - this.r, y1: (PESCOCO.y + 0.98) * S };
  }

  // v0.15.1: boca do lançador no mundo quando o desenho tem a dele (Titã pintado); senão null
  // (src/engine/veiculo.js usa a "torre" e o canhão da ficha).
  // Com os canhões de antebraço, o tiro sai da mão da vez.
  bocaLancador(v, saida) { const o = this.outra(); if (o && o !== this && v.arma && v.arma.antebraco && o.maoNoMundo) return o.maoNoMundo(v, v.dados.mao || 0, saida); return o && o !== this && o.bocaLancador ? o.bocaLancador(v, saida) : null; }

  // v0.28.0: mão n no mundo (o design novo e o pintado calculam pelo braço; aqui, a mão fixa da frente).
  maoNoMundo(v, n, saida) { return this.pontoNoMundo(v, this.punho, saida); }

  // Peças que só aparecem às vezes (src/game/preaquecer.js): ficam prontas antes da partida.
  preaquecer() {
    const o = this.outra(), a = o || this;
    const l = [a.pecaChama, a.pecaPunho, a.pecaClarao]; for (let i = 0; i <= 4; i++) l.push(a.pecaLancador(i));
    return l;
  }

  // Punho do Soco-Foguete voando (src/game/efeitos-tita.js): (x, y) no mundo.
  // v0.28.0: ang = direção do voo no mundo; n = 1: punho de trás (mais escuro); fogo = tamanho da chama; tempo.
  desenharPunhoSolto(ctx, v, x, y, dir, ang = dir === 1 ? 0 : Math.PI, n = 0, fogo = 0, tempo = 0) {
    const a = this.outra() || this;
    ctx.save(); ctx.translate(x, y); ctx.scale(dir, 1); ctx.rotate(dir === 1 ? ang : Math.PI - ang);
    if (fogo > 0) { ctx.save(); ctx.scale(this.S, this.S); a.chama(ctx, -0.2, 0, Math.PI, fogo, tempo, n * 2); ctx.restore(); }
    desenharPeca(ctx, n && a.pecaMao ? a.pecaMao(1) : a.pecaPunho, 0, 0, 0, null);
    ctx.restore();
  }

  // DESTRUIÇÃO: tronco em pedaços, cabeça, lançador, braços, pernas e o piloto pulando fora.
  pecasDoVeiculo(v, cfg) {
    const ia = this.outra();
    if (ia && ia !== this) return ia.pecasDoVeiculo(v, cfg);
    const l = [], a = (v.corpo ? v.corpo() : v).angulo, d = v.direcao, RES = resolucao();
    const por = (nome, p, px, py, ang, modo) => {
      const base = this.pontoNoMundo(v, { x: px * this.S, y: py * this.S }, { x: 0, y: 0 });   // (px, py) do desenho
      soltaDe(l, nome, p && figuraDaPeca(p, RES), base.x, base.y, ang, d, modo);
    };
    const o = this.pontoNoMundo(v, { x: 0, y: 0 }, { x: 0, y: 0 });
    for (const f of quebrar(figuraDaPeca(this.pecaTronco, RES), cfg.pedacos[0], cfg.pedacos[1], RES, 5)) soltaDe(l, 'casco', f, o.x, o.y, a, d);
    por('cabeca', this.pecaCabeca, PESCOCO.x, PESCOCO.y, a);
    por('cano', this.pecaLancador(0), this.d.tx, this.d.ty, a + d * v.anguloCano);
    por('braco', this.pecaBraco(0), OMBRO_F.x, OMBRO_F.y, a);
    por('punho', this.pecaPunho, PUNHO.x, PUNHO.y, a, REDONDO);
    por('coxa', this.pecaCoxa(0), QUADRIL_F.x, QUADRIL_F.y, a - d * Math.PI / 2);
    por('canela', this.pecaCanela(1), QUADRIL_T.x, QUADRIL_T.y - this.L1, a - d * Math.PI / 2);
    if (cfg.piloto) por('piloto', this.pecaPilotoSolto, CABINE.x, CABINE.y + 0.4, a, ROBO);
    return l;
  }
}
guardarPecas(ArteTita);

// ============================================================================
// v0.14.1 (TESTE): o mesmo robô com as peças recortadas da imagem do Nano Banana
// (data/veiculos/partes/tita.js -> atlas). Mesmo esqueleto, animação e efeitos; só as
// figuras mudam. Cada peça é pintada UMA vez (com a resolução do perfil); por quadro só se
// posicionam as peças, como no desenho por código.
// ============================================================================
class ArteTitaPecas extends ArteTita {
  constructor(ficha, estilo) {
    super(ficha, estilo);
    const ia = this.vis.pecasIA;
    this.P = ia.partes; this.A = ia.atlas.pecas;
    this.img = imagem(ia.atlas.arquivo);
    this.chave = 'titaIA|' + this.id + '|';
    this.pontas = (this.P.lancador.pontas || []).length / 2 || 6;
    this.escuro = ia.escurecerTras ?? 0.28;     // perna e braço de trás um pouco mais escuros
  }
  outra() { return null; }
  pronta() { return this.img.pronta; }
  get pecaJunta() { return this.pc('junta', { x0: -0.01, y0: -0.01, x1: 0.01, y1: 0.01 }, () => {}); }   // as juntas já estão na imagem

  // Cola a peça "nome": o ponto "ancora" da imagem vai em (x, y) (metros), a direção
  // ancora -> ponta vira o ângulo "ang" (sem ponta: a peça fica como na imagem, girada "ang"),
  // com "esc" metros por pixel; "k" engorda/afina na direção de lado.
  colar(g, nome, x, y, ang, esc, k = 1, escurecer = 0) {
    const p = this.P[nome], a = this.A[nome], [ax, ay] = p.ancora;
    const phi = p.ponta ? Math.atan2(-(p.ponta[1] - ay), p.ponta[0] - ax) : 0;
    g.save(); g.translate(x, y); g.rotate(ang); g.scale(esc, esc * k); g.rotate(-phi); g.scale(1, -1); g.translate(-ax, -ay);
    if (escurecer) g.filter = 'brightness(' + (1 - escurecer) + ')';
    g.drawImage(this.img.img, a.atlas[0], a.atlas[1], a.atlas[2], a.atlas[3], a.origem[0], a.origem[1], a.atlas[2], a.atlas[3]);
    g.restore();
  }
  // Membro de (x0, y0) a (x1, y1): estica a peça para ir de uma junta à outra.
  membro(g, nome, x0, y0, x1, y1, escurecer = 0) {
    const m = this.medidaMembro(nome, x0, y0, x1, y1);
    this.colar(g, nome, x0, y0, m.ang, m.esc, this.P[nome].largura || 1, escurecer);
  }
  medidaMembro(nome, x0, y0, x1, y1) {
    const p = this.P[nome], L = Math.hypot(x1 - x0, y1 - y0), Lpx = Math.hypot(p.ponta[0] - p.ancora[0], p.ponta[1] - p.ancora[1]);
    return { ang: Math.atan2(y1 - y0, x1 - x0), esc: L / Lpx };
  }
  // ponto (px, py) da imagem da peça "nome" colada em (x, y) com "esc" (sem giro), em metros
  ponto(nome, px, py, x, y, esc) { const [ax, ay] = this.P[nome].ancora; return { x: x + (px - ax) * esc, y: y - (py - ay) * esc }; }

  get pecaTronco() {
    const P = this.P, c = CABINE, et = P.tronco.escala, ep = P.piloto.escala;
    return this.pc('tronco', { x0: -1.75, y0: -1.3, x1: 1.5, y1: 1.45 }, (g) => {
      this.colar(g, 'mochila', -1.05, -0.45, 0, P.mochila.escala);
      this.colar(g, 'tronco', c.x, c.y, 0, et);
      // piloto atrás do vidro: recorta no vidro, cola o piloto e pinta o vidro de novo, translúcido
      const v = P.tronco.vidro, vidro = () => {
        g.beginPath();
        for (let i = 0; i < v.length; i += 2) { const q = this.ponto('tronco', v[i], v[i + 1], c.x, c.y, et); if (i) g.lineTo(q.x, q.y); else g.moveTo(q.x, q.y); }
        g.closePath();
      };
      g.save(); vidro(); g.clip();
      g.fillStyle = '#1d2a31'; g.fill();
      this.colar(g, 'piloto', this.pilotoX, this.pilotoY, 0, ep);
      g.globalAlpha = 0.35; this.colar(g, 'tronco', c.x, c.y, 0, et); g.globalAlpha = 1;
      g.restore();
    });
  }
  get pilotoX() { return CABINE.x + 0.03; }
  get pilotoY() { return CABINE.y - 0.1; }

  olhos(ctx, fechado, ac) {
    const P = this.P.piloto, o = P.olhos;
    for (let i = 0; i < o.length; i += 2) {
      const q = this.ponto('piloto', o[i], o[i + 1], this.pilotoX, this.pilotoY, P.escala);
      const ex = q.x + Math.cos(ac) * 0.01, ey = q.y + Math.sin(ac) * 0.008;
      if (fechado) { ctx.fillStyle = '#1c2a33'; ctx.fillRect(ex - 0.035, ey - 0.04, 0.07, 0.08); ctx.fillStyle = this.rb.corOlhos; ctx.fillRect(ex - 0.03, ey - 0.005, 0.06, 0.01); }
      else { ctx.globalAlpha = 0.3; ctx.fillStyle = this.rb.corOlhos; ctx.beginPath(); ctx.ellipse(ex, ey, 0.05, 0.06, 0, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1; }
    }
  }

  get pecaCabeca() {
    return this.pc('cabeca', { x0: -0.55, y0: -0.15, x1: 0.5, y1: 0.85 }, (g) => this.colar(g, 'cabeca', 0, 0, 0, this.P.cabeca.escala));
  }

  // Lançador: a caixa da imagem fica do tamanho da do desenho por código (do suporte à boca);
  // n = ponta que acabou de sair (fica escura) ou this.pontas = todas no lugar.
  medidaLancador() {
    const p = this.P.lancador, [x0, , x1] = p.caixa, L = this.d.cL, xf = L - 0.2;
    const esc = (xf + 0.24 + 0.72) / (x1 - x0), cy = (p.caixa[1] + p.caixa[3]) / 2;
    return { esc, x: -0.72 + (p.ancora[0] - x0) * esc, y: this.d.oy - (p.ancora[1] - cy) * esc };
  }
  pecaLancador(n) {
    const rb = this.rb, esp = this.esp, OY = this.d.oy, L = this.d.cL, m = this.medidaLancador(), p = this.P.lancador;
    return this.pc(this.nomeLancador(n), { x0: -1.0, y0: Math.min(-0.3, OY - 0.6), x1: L + 0.4, y1: OY + 0.6 }, (g) => {
      if (m.y > 0.15) sombreado(g, (gg) => retArred(gg, -0.13, -0.05, 0.24, m.y + 0.1, 0.06), rb.corMetal, rb.corMetalClaro, rb.corMetalEscuro, -0.05, m.y, esp);
      circulo(g, 0, 0, 0.17, rb.corMetalEscuro, esp);
      this.colar(g, 'lancador', m.x, m.y, 0, m.esc);
      for (let i = 0; i < Math.min(n, this.pontas); i++) {
        const q = this.ponto('lancador', p.pontas[i * 2], p.pontas[i * 2 + 1], m.x, m.y, m.esc), r = (p.raioPonta || 8) * m.esc;
        g.beginPath(); g.ellipse(q.x, q.y, r, r * 1.1, 0, 0, Math.PI * 2); g.fillStyle = '#26221f'; g.fill();
      }
    });
  }

  // Braços: n = 0 frente (antebraço até o punho), 1 trás (antebraço com o canhãozinho).
  pecaBraco(n) {
    const pu = { x: PUNHO.x - OMBRO_F.x, y: PUNHO.y - OMBRO_F.y }, e = this.escuro;
    return this.pc('braco' + n, { x0: -1.1, y0: -1.6, x1: 1.7, y1: 0.8 }, (g) => {
      if (n === 0) { this.membro(g, 'antebracoFrente', 0.05, -0.5, pu.x, pu.y); this.membro(g, 'bracoFrente', 0, 0, 0.05, -0.5); }
      else { this.membro(g, 'antebracoTras', -0.08, -0.48, 0.62, -0.82, e); this.membro(g, 'bracoTras', 0, 0, -0.08, -0.48, e); }
    });
  }
  // Punho solto: mesmo giro e tamanho que tem no antebraço.
  get pecaPunho() {
    const pu = { x: PUNHO.x - OMBRO_F.x, y: PUNHO.y - OMBRO_F.y }, m = this.medidaMembro('antebracoFrente', 0.05, -0.5, pu.x, pu.y);
    const p = this.P.antebracoFrente, phi = Math.atan2(-(p.ponta[1] - p.ancora[1]), p.ponta[0] - p.ancora[0]);
    return this.pc('punho', { x0: -0.6, y0: -0.6, x1: 0.6, y1: 0.6 }, (g) => this.colar(g, 'punho', 0, 0, m.ang - phi, m.esc));
  }
  pecaCoxa(n) { return this.pc('coxa' + n, { x0: -0.9, y0: -0.9, x1: this.L1 + 0.9, y1: 0.9 }, (g) => this.membro(g, 'coxa', 0, 0, this.L1, 0, n ? this.escuro : 0)); }
  pecaCanela(n) { return this.pc('canela' + n, { x0: -0.9, y0: -0.9, x1: this.L2 + 0.9, y1: 0.9 }, (g) => this.membro(g, 'canela', 0, 0, this.L2, 0, n ? this.escuro : 0)); }
  pecaPe(n) { return this.pc('pe' + n, { x0: -0.6, y0: -0.4, x1: 0.6, y1: 0.4 }, (g) => this.colar(g, 'pe', 0, 0, 0, this.P.pe.escala, 1, n ? this.escuro : 0)); }
}
guardarPecas(ArteTitaPecas);

// ============================================================================
// v0.14.3: o Titã com a FOLHA REPINTADA. A folha foi exportada das peças por código
// (ferramentas/exportar_pecas.py) e repintada fora do jogo; o script de volta
// (python ferramentas/processar_cenario.py repintura tita) recortou cada peça com a
// forma ORIGINAL como molde e gerou o atlas + data/veiculos/pecas-repintadas.js.
// Aqui cada peça é a mesma do desenho por código (mesma caixa em metros, mesmo
// esqueleto e animação), só que pintada com a imagem. Peça que faltar na folha
// continua por código. O lançador sem uma ponta = a peça repintada + o bocal vazio.
// ============================================================================
export const comRepintura = (Base) => class extends Base {
  constructor(ficha, estilo) {
    super(ficha, estilo);
    this.R = this.vis.repintura;
    this.img = imagem(this.R.arquivo);
    this.chave = 'titaRep|' + this.design + '|' + this.id + '|';
  }
  outra() { return null; }
  pronta() { return this.img.pronta; }

  pc(nome, caixa, desenhar) {
    let chave = nome, fora = 0;
    if (nome.startsWith('lancador')) { chave = 'lancador'; const m = /f(\d+)$/.exec(nome); if (m) fora = +m[1]; }
    const r = this.R.pecas[chave];
    if (!r || !this.img.pronta) return super.pc(nome, caixa, desenhar);
    const m = r.metros, [ax, ay, w, h] = r.atlas;
    const cx = { x0: Math.min(caixa.x0, m.x0), y0: Math.min(caixa.y0, m.y0), x1: Math.max(caixa.x1, m.x1), y1: Math.max(caixa.y1, m.y1) };
    return super.pc(nome, cx, (g) => {
      g.save(); g.translate(m.x0, m.y1); g.scale((m.x1 - m.x0) / w, -(m.y1 - m.y0) / h);
      g.drawImage(this.img.img, ax, ay, w, h, 0, 0, w, h);
      g.restore();
      for (let i = 0; i < fora; i++) this.bocalVazio(g, i);
    });
  }
};
const ArteTitaRepintada = comRepintura(ArteTita);
guardarPecas(ArteTitaRepintada);

// O design novo (v0.14.4, src/engine/arte-tita-novo.js) registra de novo o desenho 'tita'
// e escolhe entre os dois pela ficha (visual.robo.design).
registrarDesenho('tita', (ficha, estilo) => new ArteTita(ficha, estilo));
