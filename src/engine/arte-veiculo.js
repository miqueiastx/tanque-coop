// ============================================================================
// DESENHO EM PARTES dos veículos (tanques, chefes), torres, drone e helicóptero.
//
// Cada veículo é montado com PEÇAS separadas, cada uma com sua âncora:
//   casco, esteira (elos animados), rodas (girando), roda motriz e roda-guia,
//   torre, cano (com recuo e clarão), mantelete, tampa da escotilha, piloto
//   robô (corpo, cabeça e olhos), antena (balanço) e escapamento (fumacinha).
// As peças paradas são desenhadas UMA VEZ num canvas fora da tela (cache por
// ficha) e depois só copiadas com transformações (mover, girar, espelhar):
// leve o bastante para o Xbox One. Só a esteira, os olhos e a antena são
// desenhados por quadro (poucos traços).
//
// Destruição (v0.10.0): pecasDoVeiculo() devolve cada peça com a posição e o
// ângulo no mundo; elas viram destroços que voam (src/engine/destrocos.js).
//
// Tudo vem das fichas: data/visuais.js (estilos) + bloco "visual" de cada
// ficha (estilo, cores, detalhes, piloto) + medidas físicas (chassi, rodas,
// torre, canhão). O motor não conhece nenhum veículo específico.
// ============================================================================
import { criarArteImagem } from './arte-imagem.js';
import { preRenderizar } from './desenho.js';
import { guardar, limparAtlas, trocarFolhas } from './atlas.js';
import { aoLimparGraficos } from './graficos.js';
import { figuraDaPeca, quebrar, REDONDO, ROBO } from './destrocos.js';

// ----------------------------------------------------------------- configuração
let RES = 63;                 // pixels por metro das peças pré-renderizadas
let RES_PARTIDA = 63;         // a da partida (RES muda por um instante quando um menu desenha um veículo)
let VISUAIS = null;           // data/visuais.js
let CONTORNO = '#4e3020';     // cor do contorno (data/estilo.js)
let EQUIPE_JOGADOR = 0;
let VOLUME = null;            // data/visuais.js → volume (luz, meio-tom, brilho, sombra de contato)
let pecas = new Map();      // chave@resolução -> { canvas, x, y, w, h (lugar no atlas), ox, oy, flash, corFlash }
let VERSAO = 0;               // muda quando as peças são jogadas fora (resolução nova)
const artes = new Map();      // id da ficha -> ArteVeiculo
aoLimparGraficos(() => { pecas.clear(); limparAtlas(); VERSAO++; });

// Chamado uma vez pelo jogo. ppm = pixels por metro da câmera (zoom normal).
export function configurarArte(op) {
  VISUAIS = op.visuais;
  CONTORNO = op.estilo.paleta.contorno;
  VOLUME = op.visuais.volume || null;
  EQUIPE_JOGADOR = op.equipeJogador;
  const res = RES_PARTIDA = op.ppm * (op.escala || 1);
  if (Math.abs(res - RES) > 0.01) { RES = res; pecas.clear(); limparAtlas(); VERSAO++; }
}

// Peças prontas sem refazer chave, caixa e função a cada quadro (menos lixo na memória):
// troca cada "pecaXxx" da classe (get sem parâmetro, ou função de 1 número) por uma versão que
// guarda o resultado no próprio objeto, por resolução. Chame uma vez depois de cada classe.
export function guardarPecas(Classe) {
  const pr = Classe.prototype;
  for (const nome of Object.getOwnPropertyNames(pr)) {
    if (!nome.startsWith('peca') || nome === 'pecasDoVeiculo') continue;
    const d = Object.getOwnPropertyDescriptor(pr, nome), campo = '_' + nome;
    if (d.get) {
      const fazer = d.get;
      Object.defineProperty(pr, nome, { configurable: true, get() {
        const c = this[campo];
        if (c !== undefined && c.res === RES && c.versao === VERSAO) return c.p;
        const p = fazer.call(this);
        this[campo] = { res: RES, versao: VERSAO, p };
        return p;
      } });
    } else if (typeof d.value === 'function') {
      const fazer = d.value;
      pr[nome] = function (n) {
        let c = this[campo];
        if (c === undefined || c.res !== RES || c.versao !== VERSAO) c = this[campo] = { res: RES, versao: VERSAO, m: new Map() };
        let p = c.m.get(n);
        if (p === undefined) { p = fazer.call(this, n); c.m.set(n, p); }
        return p;
      };
    }
  }
}

// Troca a resolução das peças (pixels por metro) e devolve a anterior. A garagem
// desenha os veículos bem maiores: com isto as peças são feitas na resolução
// certa (sem borrar) e as da partida continuam guardadas para a volta.
// Desenha com peças próprias, na resolução pedida, e larga tudo no fim: para uma foto grande que se faz uma vez (v0.42.0).
export function comPecasAvulsas(res, fn) {
  const p = pecas, f = trocarFolhas([]), r = RES;
  pecas = new Map(); RES = res;
  try { fn(); } finally { pecas = p; trocarFolhas(f); RES = r; }
}
export const resolucaoPartida = () => RES_PARTIDA;
// Joga fora as peças prontas (uma figura grande foi trocada): cada uma é pintada de novo quando for usada.
export function refazerPecas() { pecas.clear(); limparAtlas(); VERSAO++; }
export function resolucaoArte(res) {
  const antes = RES;
  RES = res;
  return antes;
}

// Muda quando as peças são refeitas (resolução nova ou desenho perdido): quem monta camadas com elas confere.
export function versaoArte() { return VERSAO + '@' + RES; }

// Estilo final de uma ficha: molde de data/visuais.js + o bloco "visual" da ficha.
export function visualDe(ficha, estiloPadrao) {
  const v = ficha.visual || {};
  const base = VISUAIS[v.estilo || estiloPadrao] || VISUAIS.amigavel;
  const r = { ...base, ...v };
  // Compatibilidade com fichas antigas (bloco "aparencia"): sem rodas e formas extras.
  const ap = ficha.aparencia || {};
  if (r.semRodas === undefined) r.semRodas = !!ap.semRodas;
  if (!r.formas && ap.formas) r.formas = ap.formas;
  r.cores = { ...base.cores, ...(v.cores || {}) };
  r.detalhes = { ...base.detalhes, ...(v.detalhes || {}) };
  r.cano = { ...base.cano, ...(v.cano || {}) };
  const c = r.cores;
  c.torre = c.torre || c.casco; c.torreClaro = c.torreClaro || c.cascoClaro; c.torreEscuro = c.torreEscuro || c.cascoEscuro;
  return r;
}

// ----------------------------------------------------------------- peças
// Cria uma peça (uma vez): "caixa" em metros {x0, y0, x1, y1} no sistema da
// peça (x para a frente, y para cima); a âncora é a origem (0, 0).
function peca(chave, caixa, desenhar) {
  chave += '@' + RES;
  let p = pecas.get(chave);
  if (p) return p;
  const pad = 4;
  const ox = pad - caixa.x0 * RES, oy = pad + caixa.y1 * RES;
  const canvas = preRenderizar((caixa.x1 - caixa.x0) * RES + pad * 2, (caixa.y1 - caixa.y0) * RES + pad * 2, (g) => {
    g.translate(ox, oy);
    g.scale(RES, -RES);
    g.lineJoin = 'round';
    g.lineCap = 'round';
    desenhar(g);
  });
  p = guardar(canvas);
  p.ox = ox; p.oy = oy; p.flash = null; p.corFlash = null; p.flashes = null;
  pecas.set(chave, p);
  return p;
}

// Versão "piscando" da peça (dano): mesma silhueta coberta pela cor.
// "f" é a cor, ou { cor, alfa } (alfa = força da tinta, padrão 0.45).
// v0.16.1: guarda uma versão por cor (antes só a última: duas cores na tela refaziam todo quadro).
function comFlash(p, f) {
  const cor = f.cor || f, alfa = f.alfa === undefined ? 0.45 : f.alfa, chave = cor + '|' + alfa;
  if (p.flash && p.corFlash === chave) return p.flash;
  const outra = p.flashes && p.flashes.get(chave);
  if (outra) { p.flash = outra; p.corFlash = chave; return outra; }
  p.flash = guardar(preRenderizar(p.w, p.h, (g) => {
    g.drawImage(p.canvas, p.x, p.y, p.w, p.h, 0, 0, p.w, p.h);
    g.globalCompositeOperation = 'source-atop';
    g.globalAlpha = alfa;   // tinge sem apagar as cores (o Tatu continua verde)
    g.fillStyle = cor;
    g.fillRect(0, 0, p.w, p.h);
  }));
  p.corFlash = chave;
  (p.flashes || (p.flashes = new Map())).set(chave, p.flash);
  return p.flash;
}

// Desenha a peça com a âncora em (x, y) e ângulo "ang" (coordenadas do ctx).
function desenharPeca(ctx, p, x, y, ang, flash) {
  ctx.save();
  // v0.20.0: posição, giro e escala numa chamada só (um inimigo pintado tem mais de 20 peças)
  const c = ang ? Math.cos(ang) / RES : 1 / RES, s = ang ? Math.sin(ang) / RES : 0;
  ctx.transform(c, s, s, -c, x, y);
  const f = flash ? comFlash(p, flash) : p;
  ctx.drawImage(f.canvas, f.x, f.y, f.w, f.h, -p.ox, -p.oy, f.w, f.h);
  ctx.restore();
}

// ----------------------------------------------------------------- utilidades
// Número fixo (0..1) para um texto + índice: detalhes "aleatórios" iguais sempre.
function sorteio(txt, i) {
  let h = 2166136261 ^ i;
  for (let k = 0; k < txt.length; k++) h = Math.imul(h ^ txt.charCodeAt(k), 16777619);
  h = Math.imul(h ^ (h >>> 15), 2246822507);
  return ((h ^ (h >>> 13)) >>> 0) / 4294967296;
}

// Cosseno e seno dos pontos das voltas da esteira (frente e trás), calculados uma vez.
function arco(de, ate) { const l = []; for (let a = de; a >= ate; a -= 15) { const r = a * Math.PI / 180; l.push(Math.cos(r), Math.sin(r)); } return l; }
const ARCO_FRENTE = arco(90, -60), ARCO_TRAS = arco(-120, -270);

const grausParaRadLocal = (g) => g * Math.PI / 180;

function poligono(g, pts) {
  g.beginPath();
  g.moveTo(pts[0], pts[1]);
  for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]);
  g.closePath();
}

function retArred(g, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
}

// Preenche um caminho com volume (pré-renderizado, uma vez por peça):
//   3 tons — faixa clara em cima, cor base, faixa escura embaixo, com meio-tons entre
//   elas; degradê leve de luz de cima; brilho especular de metal nas bordas de cima e
//   nas curvas (o próprio contorno deslocado para dentro, sumindo para baixo); e o
//   contorno por fora, como no guia. Os números vêm de data/visuais.js → volume.
// "pintura" (opcional): desenha camuflagem/desgaste por cima dos tons e por baixo da
// luz e do brilho, para a pintura também ganhar volume.
function sombreado(g, caminho, cor, claro, escuro, y0, y1, esp, luz = 0.24, sombra = 0.28, pintura = null) {
  const vol = VOLUME, h = y1 - y0;
  caminho(g);
  g.fillStyle = cor;
  g.fill();
  g.save();
  caminho(g);
  g.clip();
  if (vol && vol.meioTom && h > 0) {
    const m = h * vol.larguraMeioTom;
    g.globalAlpha = vol.meioTom;
    if (luz > 0) { g.fillStyle = claro; g.fillRect(-60, y1 - h * luz - m, 120, m + 0.001); }
    if (sombra > 0) { g.fillStyle = escuro; g.fillRect(-60, y0 + h * sombra, 120, m); }
    g.globalAlpha = 1;
  }
  g.fillStyle = claro;
  g.fillRect(-60, y1 - h * luz, 120, h * luz + 1);
  g.fillStyle = escuro;
  g.fillRect(-60, y0 - 1, 120, h * sombra + 1);
  if (pintura) pintura(g);
  if (vol && h > 0) {
    if (vol.luzCima || vol.sombraBaixo) {
      const gr = g.createLinearGradient(0, y1, 0, y0);
      gr.addColorStop(0, 'rgba(255,255,255,' + vol.luzCima + ')');
      gr.addColorStop(0.5, 'rgba(255,255,255,0)');
      gr.addColorStop(0.75, 'rgba(0,0,0,0)');
      gr.addColorStop(1, 'rgba(0,0,0,' + vol.sombraBaixo + ')');
      g.fillStyle = gr;
      g.fillRect(-60, y0 - 0.01, 120, h + 0.02);
    }
    const d = Math.min((esp || 0.05) * 1.35, h * 0.14);
    if (vol.brilho && d > 0.004) {
      g.save();
      g.translate(0, -d);
      caminho(g);
      g.restore();
      const gb = g.createLinearGradient(0, y1, 0, y0 + h * 0.4);
      gb.addColorStop(0, 'rgba(255,255,255,' + vol.brilho + ')');
      gb.addColorStop(1, 'rgba(255,255,255,0)');
      g.strokeStyle = gb;
      g.lineWidth = Math.max(d * 0.7, 0.012);
      g.stroke();
    }
  }
  g.restore();
  caminho(g);
  g.lineWidth = esp;
  g.strokeStyle = CONTORNO;
  g.stroke();
}

// Sombra de contato (oclusão): degradê escuro de "y" para baixo (ou para cima, com
// altura negativa), entre x0 e x1, recortado pelo caminho "dentro" se houver.
function sombraContato(g, x0, x1, y, altura, dentro) {
  const vol = VOLUME;
  if (!vol || !vol.sombraContato) return;
  const a = altura === undefined ? vol.alturaContato : altura;
  g.save();
  if (dentro) { dentro(g); g.clip(); }
  const gr = g.createLinearGradient(0, y, 0, y - a);
  gr.addColorStop(0, 'rgba(0,0,0,' + vol.sombraContato + ')');
  gr.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = gr;
  // pontas arredondadas: a sombra some nas laterais
  const w = x1 - x0, r = Math.min(Math.abs(a), w * 0.3);
  g.beginPath();
  g.moveTo(x0, y);
  g.quadraticCurveTo(x0, y - a, x0 + r, y - a);
  g.lineTo(x1 - r, y - a);
  g.quadraticCurveTo(x1, y - a, x1, y);
  g.closePath();
  g.fill();
  g.restore();
}

function circulo(g, x, y, r, cor, esp) {
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fillStyle = cor;
  g.fill();
  if (esp) { g.lineWidth = esp; g.strokeStyle = CONTORNO; g.stroke(); }
}

function rebite(g, x, y, r, cor) { circulo(g, x, y, r, cor, r * 0.45); }

// Manchas de ferrugem e riscos, recortadas dentro de um caminho.
function desgaste(g, caminho, vis, chave, caixa) {
  const d = vis.detalhes, c = vis.cores;
  if (!d.ferrugem && !d.rachaduras) return;
  g.save();
  caminho(g);
  g.clip();
  const w = caixa.x1 - caixa.x0, h = caixa.y1 - caixa.y0;
  for (let i = 0; i < d.ferrugem; i++) {
    const x = caixa.x0 + sorteio(chave, i * 3) * w, y = caixa.y0 + sorteio(chave, i * 3 + 1) * h;
    const r = Math.min(w, h) * (0.08 + 0.12 * sorteio(chave, i * 3 + 2));
    g.beginPath();
    for (let k = 0; k < 9; k++) {
      const a = k / 9 * Math.PI * 2, rr = r * (0.6 + 0.5 * sorteio(chave, 100 + i * 9 + k));
      if (k) g.lineTo(x + Math.cos(a) * rr * 1.5, y + Math.sin(a) * rr);
      else g.moveTo(x + Math.cos(a) * rr * 1.5, y + Math.sin(a) * rr);
    }
    g.closePath();
    g.globalAlpha = 0.55;
    g.fillStyle = c.ferrugem;
    g.fill();
  }
  g.globalAlpha = 1;
  g.strokeStyle = CONTORNO;
  g.lineWidth = vis.contorno * 0.55;
  for (let i = 0; i < d.rachaduras; i++) {
    let x = caixa.x0 + (0.2 + 0.6 * sorteio(chave, 50 + i)) * w, y = caixa.y0 + (0.35 + 0.5 * sorteio(chave, 60 + i)) * h;
    g.beginPath();
    g.moveTo(x, y);
    for (let k = 0; k < 3; k++) {
      x += (sorteio(chave, 70 + i * 5 + k) - 0.3) * h * 0.35;
      y -= h * 0.12;
      g.lineTo(x, y);
    }
    g.stroke();
  }
  g.restore();
}

// Espinho triangular apontando na direção (nx, ny).
function espinho(g, x, y, nx, ny, tam, cor, esp) {
  const px = -ny, py = nx;
  g.beginPath();
  g.moveTo(x - px * tam * 0.4, y - py * tam * 0.4);
  g.lineTo(x + nx * tam, y + ny * tam);
  g.lineTo(x + px * tam * 0.4, y + py * tam * 0.4);
  g.closePath();
  g.fillStyle = cor;
  g.fill();
  g.lineWidth = esp;
  g.strokeStyle = CONTORNO;
  g.stroke();
}

// Formas extras da ficha (aríete, chaminés, presas...) no estilo do jogo.
//   tipo: 'circulo' | 'retangulo' | 'poligono' | 'listras' | 'curva'
//   curva: pontos = [x0,y0, cx1,cy1, x1,y1, cx2,cy2, x2,y2 ...] (curvas suaves; cx/cy puxam a curva)
//   claro + escuro (opcionais): a forma ganha volume (meio-tom, luz em cima, sombra embaixo)
//   alfa (opcional): transparência (gelo, vidro)
function formasExtras(g, formas, esp) {
  for (const f of formas) {
    if (f.tipo === 'listras') { listras(g, f, esp); continue; }
    const caminho = (gg) => {
      gg.beginPath();
      if (f.tipo === 'circulo') gg.arc(f.x, f.y, f.raio, 0, Math.PI * 2);
      else if (f.tipo === 'retangulo') gg.rect(f.x - f.largura / 2, f.y - f.altura / 2, f.largura, f.altura);
      else if (f.tipo === 'curva') {
        const p = f.pontos;
        gg.moveTo(p[0], p[1]);
        for (let k = 2; k + 3 < p.length; k += 4) gg.quadraticCurveTo(p[k], p[k + 1], p[k + 2], p[k + 3]);
        gg.closePath();
      } else {
        const p = f.pontos;
        gg.moveTo(p[0], p[1]);
        for (let k = 2; k < p.length; k += 2) gg.lineTo(p[k], p[k + 1]);
        gg.closePath();
      }
    };
    if (f.alfa !== undefined) g.globalAlpha = f.alfa;
    if (f.claro && f.escuro) {
      const cx = caixaDasFormas([f], { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity });
      sombreado(g, caminho, f.cor, f.claro, f.escuro, cx.y0, cx.y1, f.contorno ? esp : 0);
    } else {
      caminho(g);
      g.fillStyle = f.cor;
      g.fill();
      if (f.contorno) { g.lineWidth = esp; g.strokeStyle = CONTORNO; g.stroke(); }
    }
    g.globalAlpha = 1;
  }
}

// Faixa de perigo: retângulo com listras diagonais em duas cores.
function listras(g, f, esp) {
  const x = f.x - f.largura / 2, y = f.y - f.altura / 2, w = f.largura, h = f.altura, passo = f.passo || h * 1.2;
  g.save();
  g.beginPath(); g.rect(x, y, w, h);
  g.fillStyle = f.cor; g.fill();
  g.clip();
  g.fillStyle = f.cor2 || '#2b2729';
  for (let k = x - h; k < x + w + h; k += passo * 2) {
    g.beginPath(); g.moveTo(k, y); g.lineTo(k + passo, y); g.lineTo(k + passo + h, y + h); g.lineTo(k + h, y + h); g.closePath(); g.fill();
  }
  g.restore();
  g.beginPath(); g.rect(x, y, w, h); g.lineWidth = esp; g.strokeStyle = CONTORNO; g.stroke();
}

function caixaDasFormas(formas, cx) {
  for (const f of formas || []) {
    if (f.tipo === 'circulo') { cx.x0 = Math.min(cx.x0, f.x - f.raio); cx.x1 = Math.max(cx.x1, f.x + f.raio); cx.y0 = Math.min(cx.y0, f.y - f.raio); cx.y1 = Math.max(cx.y1, f.y + f.raio); }
    else if (f.tipo === 'retangulo' || f.tipo === 'listras') { cx.x0 = Math.min(cx.x0, f.x - f.largura / 2); cx.x1 = Math.max(cx.x1, f.x + f.largura / 2); cx.y0 = Math.min(cx.y0, f.y - f.altura / 2); cx.y1 = Math.max(cx.y1, f.y + f.altura / 2); }
    else for (let k = 0; k < f.pontos.length; k += 2) { cx.x0 = Math.min(cx.x0, f.pontos[k]); cx.x1 = Math.max(cx.x1, f.pontos[k]); cx.y0 = Math.min(cx.y0, f.pontos[k + 1]); cx.y1 = Math.max(cx.y1, f.pontos[k + 1]); }
  }
  return cx;
}

// ============================================================================
// ARTE DE UM VEÍCULO (uma por ficha; as peças ficam no cache)
// ============================================================================
// Desenhos especiais (v0.13.0): visual.desenho = nome registrado aqui por outro arquivo do
// motor (ex.: 'tita' → src/engine/arte-tita.js, robô com pernas). Sem nome: casco de tanque.
const DESENHOS = {};
export function registrarDesenho(nome, criar) { DESENHOS[nome] = criar; }

// v0.16.0: TANQUE PINTADO (visual.modo 'pintado' + visual.pintado, gerado pelo script): o desenho
// por código fica de reserva — chave "Tanques por código" do laboratório ou visual.modo 'codigo'.
// O desenho pintado mora em src/engine/arte-tanque-pintado.js (registra-se aqui).
let TANQUES_CODIGO = false, criarTanquePintado = null;
export function tanquesPorCodigo(sim) { TANQUES_CODIGO = !!sim; }
export function registrarTanquePintado(criar) { criarTanquePintado = criar; }
export function desenhoExiste(nome) { return !!DESENHOS[nome]; }

export function arteDe(ficha, equipe) {
  let a = artes.get(ficha);
  if (!a) {
    // visual.imagem (chefes): desenho a partir da imagem recortada em partes (arte-imagem.js)
    const estilo = equipe === EQUIPE_JOGADOR ? 'amigavel' : 'brutal', dz = ficha.visual && ficha.visual.desenho;
    a = ficha.visual && ficha.visual.imagem ? criarArteImagem(ficha)
      : dz && DESENHOS[dz] ? DESENHOS[dz](ficha, estilo) : new ArteVeiculo(ficha, estilo);
    artes.set(ficha, a);
  }
  return a.emUso ? a.emUso() : a;   // chefe: chave "Chefões antigos" do laboratório
}

const SEM_TORRE = { x: 0, y: 0, raio: 0 }, SEM_CANHAO = { comprimento: 0, espessura: 0 };   // v0.27.0: veículo sem canhão

class ArteVeiculo {
  constructor(ficha, estiloPadrao) {
    this.ficha = ficha;
    this.id = ficha.id;
    this.estiloPadrao = estiloPadrao;
    const v = this.vis = visualDe(ficha, estiloPadrao);
    const ch = ficha.chassi, r = ficha.rodas, t = ficha.torre || SEM_TORRE, k = ficha.canhao || SEM_CANHAO;
    this.hw = ch.largura / 2;
    this.hh = ch.altura / 2;
    this.chanfro = Math.min(ch.chanfro || 0, this.hh * 1.5);
    this.semRodas = !!v.semRodas;
    this.r = r.raio;
    this.e = Math.min(v.esteira, r.raio * 0.4);
    this.rodaY = r.alturaY;
    // fim de cima da esteira = linha do para-lama (parte de baixo visível do casco)
    this.para = this.semRodas ? -this.hh : Math.min(this.hh - 0.2, r.alturaY + r.raio + this.e * 0.6);
    const xs = r.posicoesX;
    this.xTras = Math.min(...xs) - r.raio * 0.95;
    this.xFrente = Math.max(...xs) + r.raio * 0.95;
    this.raioPonta = r.raio * 0.62;                        // roda motriz / roda-guia
    this.yPonta = r.alturaY + r.raio * 0.32;
    this.raioMotriz = this.raioGuia = this.raioPonta;
    this.yMotriz = this.yGuia = this.yPonta;
    // Rodagem só de desenho (visual.rodagem): mais rodas de apoio que as da física,
    // roda motriz e roda-guia maiores e roletes em cima. A física não muda: as rodas
    // desenhadas acompanham a altura das rodas reais (suspensão).
    const rg = this.rodagem = !this.semRodas && v.rodagem ? v.rodagem : null;
    if (rg) {
      const xa = Math.min(...xs), xb = Math.max(...xs);
      this.raioApoio = rg.raioRoda;
      this.xsApoio = [];
      for (let i = 0; i < rg.rodas; i++) this.xsApoio.push(xa - rg.abertura + (xb - xa + 2 * rg.abertura) * (rg.rodas > 1 ? i / (rg.rodas - 1) : 0.5));
      this.raioMotriz = rg.motriz.raio; this.yMotriz = r.alturaY + rg.motriz.altura;
      this.raioGuia = rg.guia.raio; this.yGuia = r.alturaY + rg.guia.altura;
      this.xTras = this.xsApoio[0] - rg.raioRoda - rg.motriz.raio * 0.55 + (rg.motriz.x || 0);
      this.xFrente = this.xsApoio[rg.rodas - 1] + rg.raioRoda + rg.guia.raio * 0.55 + (rg.guia.x || 0);
      const topo = Math.max(this.yMotriz + this.raioMotriz, this.yGuia + this.raioGuia) + this.e * 0.6;
      this.para = Math.min(this.hh - 0.2, Math.max(this.para, topo));
      this.apoioLocal = new Float32Array(rg.rodas * 2);
    }
    // torre
    this.tx = t.x; this.ty = t.y; this.tr = t.raio;
    this.tw = v.torreLargura * t.raio;
    this.th = v.torreAltura * t.raio;
    this.tBase = Math.min(t.y - t.raio * 0.12, this.hh);   // pé da torre (em cima do casco)
    this.tTopo = this.tBase + this.th;
    this.cL = k.comprimento; this.cE = k.espessura;
    // piloto (tamanho segue a torre)
    this.ps = (t.raio / 0.65) * (v.escalaPiloto || 1);
    this.hx = this.tx - this.tw * 0.32;                    // escotilha
    // pontos úteis (coordenadas do casco, x para a frente)
    this.escape = v.escape || { x: -this.hw * 0.86, y: this.hh + 0.35 + this.hh * 0.3 };
    this.motor = { x: -this.hw * 0.45, y: this.hh * 0.9 };
    this.antenaBase = { x: this.tx - this.tw * 0.62, y: this.tTopo - this.th * 0.12 };
    this.antenaAltura = 0.9 * this.ps;
    this.tracos = [v.elo * 0.55, v.elo * 0.45];
    this.chave = 'v|' + this.id + '|';
  }

  // ---------------------------------------------------------- peças estáticas
  get pecaCasco() {
    const v = this.vis, hw = this.hw, hh = this.hh, c = v.cores, esp = v.contorno;
    const y0 = this.para, ch = this.chanfro;
    const caixa = caixaDasFormas(v.formasAtras, caixaDasFormas(v.formas,
      { x0: -hw - 0.5, y0: (this.semRodas ? -hh : y0) - 0.5, x1: hw + 0.8, y1: hh + 1.6 }));
    return peca(this.chave + 'casco', caixa, (g) => {
      const angular = v.casco === 'angular';
      const yb = this.semRodas ? -hh : y0, H = hh - yb;
      // corpo
      const corpo = angular
        ? (gg) => poligono(gg, [-hw, yb, -hw, hh - ch * 0.4, -hw + ch * 0.5, hh, hw - ch * 1.6, hh, hw, yb + H * 0.45, hw * 0.96, yb])
        : (gg) => {
          const rr = Math.min(H * 0.45, 0.35);
          gg.beginPath();
          gg.moveTo(-hw + rr, yb);
          gg.lineTo(hw * 0.97, yb);
          gg.lineTo(hw, yb + H * 0.3);
          gg.lineTo(hw - Math.max(ch, H * 0.8), hh);
          gg.arcTo(-hw, hh, -hw, yb, rr);
          gg.arcTo(-hw, yb, hw, yb, rr * 0.5);
          gg.closePath();
        };
      if (v.formasAtras) formasExtras(g, v.formasAtras, esp);
      // escapamento (atrás, em cima) — antes do corpo, para o corpo cobrir a base
      if (v.detalhes.escapamento && !this.semRodas && !v.escape) {
        const ex = this.escape.x, ey = this.escape.y, l = (ey - hh);
        const tubos = angular ? 2 : 1;
        for (let i = 0; i < tubos; i++) {
          const dx = i * 0.28;
          g.beginPath();
          g.moveTo(ex + dx, hh - 0.05);
          g.lineTo(ex + dx, ey - l * 0.15 - i * 0.1);
          g.lineWidth = 0.11 + esp * 2;
          g.strokeStyle = CONTORNO;
          g.stroke();
          g.lineWidth = 0.11;
          g.strokeStyle = angular ? c.metal : c.cano;
          g.stroke();
          circulo(g, ex + dx, ey - l * 0.15 - i * 0.1, 0.075, c.canoEscuro, esp * 0.8);
        }
      }
      sombreado(g, corpo, c.casco, c.cascoClaro, c.cascoEscuro, yb, hh, esp, undefined, undefined,
        (gg) => desgaste(gg, corpo, v, this.chave + 'c', { x0: -hw, y0: yb, x1: hw, y1: hh }));
      // sombra de contato: a torre sobre o casco
      if (this.tBase >= hh - 0.25) sombraContato(g, this.tx - this.tw * 0.8, this.tx + this.tw * 0.38, hh, undefined, corpo);
      // linha de painel e rebites
      g.lineWidth = esp * 0.55;
      g.strokeStyle = CONTORNO;
      g.globalAlpha = 0.6;
      g.beginPath();
      g.moveTo(-hw * 0.92, yb + H * 0.55);
      g.lineTo(hw * 0.55, yb + H * 0.55);
      g.stroke();
      g.globalAlpha = 1;
      if (v.detalhes.rebites) {
        const n = Math.max(3, Math.round(hw * 2.2));
        for (let i = 0; i < n; i++) rebite(g, -hw * 0.85 + (i + 0.5) / n * hw * 1.55, yb + H * 0.78, 0.045 + hh * 0.02, c.metal);
      }
      // placas parafusadas
      for (let i = 0; i < v.detalhes.paineis; i++) {
        const pw = hw * 0.42, px = -hw * 0.55 + i * pw * 1.25, py = yb + H * 0.12, ph = H * 0.36;
        retArred(g, px, py, pw, ph, 0.05);
        g.fillStyle = angular ? c.metal : c.cascoEscuro;
        g.fill();
        g.lineWidth = esp * 0.7; g.strokeStyle = CONTORNO; g.stroke();
        rebite(g, px + 0.08, py + ph - 0.08, 0.035, c.metal);
        rebite(g, px + pw - 0.08, py + ph - 0.08, 0.035, c.metal);
      }
      // farol na frente
      if (v.detalhes.farol) {
        circulo(g, hw - H * 0.45, yb + H * 0.62, H * 0.16, c.metal, esp * 0.8);
        circulo(g, hw - H * 0.45, yb + H * 0.62, H * 0.1, c.farol, esp * 0.5);
      }
      // para-lama por cima da esteira (com a sombra do casco caindo na esteira)
      if (!this.semRodas) {
        sombraContato(g, -hw - 0.1, hw + 0.2, y0 - 0.02, 0.22);
        const pl = angular ? [-hw - 0.2, y0 - 0.02, hw + 0.3, y0 - 0.02, hw + 0.45, y0 + 0.13, -hw - 0.3, y0 + 0.13]
          : [-hw - 0.15, y0 - 0.04, hw + 0.25, y0 - 0.04, hw + 0.38, y0 + 0.02, hw + 0.3, y0 + 0.1, -hw - 0.2, y0 + 0.1];
        sombreado(g, (gg) => poligono(gg, pl), c.casco, c.cascoClaro, c.cascoEscuro, y0 - 0.04, y0 + 0.13, esp, 0.4, 0.35);
        if (v.detalhes.caixas) {
          // tambor de combustível deitado no para-lama (atrás)
          const bx = -hw * 0.82, by = y0 + 0.1, bl = hw * 0.55, bh = Math.min(0.3, H * 0.55);
          sombreado(g, (gg) => retArred(gg, bx, by, bl, bh, bh * 0.45), c.casco, c.cascoClaro, c.cascoEscuro, by, by + bh, esp);
          g.lineWidth = esp * 0.6; g.strokeStyle = CONTORNO;
          g.beginPath(); g.moveTo(bx + bl * 0.3, by); g.lineTo(bx + bl * 0.3, by + bh); g.moveTo(bx + bl * 0.7, by); g.lineTo(bx + bl * 0.7, by + bh); g.stroke();
        }
        const n = v.detalhes.espinhos;
        for (let i = 0; i < n; i++) espinho(g, -hw * 0.9 + (i + 0.5) / n * hw * 1.8, y0 + 0.13, 0, 1, 0.18 + hh * 0.08, c.metal, esp * 0.7);
        if (n) espinho(g, hw + 0.42, y0 + 0.05, 1, 0, 0.22 + hh * 0.08, c.metal, esp * 0.7);
      } else {
        const n = v.detalhes.espinhos;
        for (let i = 0; i < n; i++) espinho(g, -hw * 0.9 + (i + 0.5) / n * hw * 1.8, hh, 0, 1, 0.2 + hh * 0.05, c.metal, esp * 0.7);
      }
      if (v.formas) formasExtras(g, v.formas, esp);
    });
  }

  get pecaRoda() { return this.pecaRodaDe(this.rodagem ? this.raioApoio : this.r - this.e); }
  pecaRodaDe(rw) {
    const v = this.vis, c = v.cores, esp = v.contorno;
    return peca(this.chave + 'roda' + rw.toFixed(3), { x0: -rw, y0: -rw, x1: rw, y1: rw }, (g) => {
      if (c.pneu) {          // aro de borracha escura em volta (opcional)
        circulo(g, 0, 0, rw - esp * 0.5, c.pneu, esp);
        rw *= 0.86;
      }
      circulo(g, 0, 0, rw - esp * 0.5, c.rodas, esp);
      circulo(g, 0, 0, rw * 0.62, c.rodasMiolo, esp * 0.7);
      circulo(g, 0, 0, rw * 0.22, c.metal, esp * 0.6);
      for (let i = 0; i < 5; i++) {
        const a = i / 5 * Math.PI * 2;
        circulo(g, Math.cos(a) * rw * 0.42, Math.sin(a) * rw * 0.42, rw * 0.06, c.metal, 0);
      }
      // brilho chapado
      g.beginPath(); g.arc(0, 0, rw * 0.8, Math.PI * 0.6, Math.PI * 0.95); g.lineWidth = rw * 0.1; g.strokeStyle = 'rgba(255,255,255,0.35)'; g.stroke();
    });
  }

  get pecaPonta() { return this.pecaDentada(this.raioMotriz); }
  pecaDentada(rw) {
    const v = this.vis, c = v.cores, esp = v.contorno;
    return peca(this.chave + 'ponta' + rw.toFixed(3), { x0: -rw - 0.1, y0: -rw - 0.1, x1: rw + 0.1, y1: rw + 0.1 }, (g) => {
      // roda dentada
      const n = 9;
      g.beginPath();
      for (let i = 0; i < n * 2; i++) {
        const a = i / (n * 2) * Math.PI * 2, rr = i % 2 ? rw : rw + 0.07;
        if (i) g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); else g.moveTo(Math.cos(a) * rr, Math.sin(a) * rr);
      }
      g.closePath();
      g.fillStyle = c.rodasMiolo; g.fill(); g.lineWidth = esp * 0.8; g.strokeStyle = CONTORNO; g.stroke();
      circulo(g, 0, 0, rw * 0.7, c.rodas, esp * 0.7);
      circulo(g, 0, 0, rw * 0.25, c.metal, esp * 0.6);
    });
  }

  get pecaTorre() {
    const v = this.vis, c = v.cores, esp = v.contorno;
    const tw = this.tw, th = this.th, b = this.tBase - this.ty, top = this.tTopo - this.ty;
    const x0 = -tw * 0.72, x1 = tw * 0.3;
    return peca(this.chave + 'torre', { x0: x0 - 0.6, y0: b - 0.1, x1: x1 + 0.2, y1: top + 0.5 }, (g) => {
      const angular = v.torre === 'angular';
      const corpo = angular
        ? (gg) => poligono(gg, [x0, b, x0 - th * 0.12, b + th * 0.55, x0 + th * 0.2, top, x1 - th * 0.55, top, x1, b + th * 0.42, x1 - th * 0.15, b])
        : (gg) => {
          gg.beginPath();
          gg.moveTo(x0, b);
          gg.lineTo(x0 - th * 0.05, b + th * 0.5);
          gg.quadraticCurveTo(x0, top, x0 + th * 0.6, top);
          gg.lineTo(x1 - th * 0.7, top);
          gg.quadraticCurveTo(x1, top - th * 0.05, x1, b + th * 0.35);
          gg.lineTo(x1 - th * 0.1, b);
          gg.closePath();
        };
      if (angular && v.detalhes.espinhos) {
        for (let i = 0; i < 3; i++) espinho(g, x0 - th * 0.05, b + th * (0.25 + i * 0.25), -1, 0.15, 0.2 + this.tr * 0.08, c.metal, esp * 0.7);
      }
      sombreado(g, corpo, c.torre, c.torreClaro, c.torreEscuro, b, top, esp, undefined, undefined,
        (gg) => desgaste(gg, corpo, v, this.chave + 't', { x0, y0: b, x1, y1: top }));
      // sombra de contato: escotilha e piloto em cima da torre
      sombraContato(g, this.hx - this.tx - this.ps * 0.45, this.hx - this.tx + this.ps * 0.45, top, 0.14, corpo);
      // placa lateral e rebites
      const pw = tw * 0.32, ph = th * 0.38, px = x0 + tw * 0.2, py = b + th * 0.25;
      retArred(g, px, py, pw, ph, 0.05);
      g.fillStyle = angular ? c.metal : c.torreEscuro; g.fill();
      g.lineWidth = esp * 0.7; g.strokeStyle = CONTORNO; g.stroke();
      if (v.detalhes.rebites) {
        rebite(g, px + 0.07, py + ph - 0.07, 0.035, c.metal);
        rebite(g, px + pw - 0.07, py + ph - 0.07, 0.035, c.metal);
        rebite(g, px + 0.07, py + 0.07, 0.035, c.metal);
        rebite(g, px + pw - 0.07, py + 0.07, 0.035, c.metal);
      }
      // aro da escotilha em cima
      const hx = this.hx - this.tx;
      retArred(g, hx - this.ps * 0.3, top - 0.04, this.ps * 0.6, 0.1, 0.04);
      g.fillStyle = c.torreEscuro; g.fill(); g.lineWidth = esp * 0.7; g.strokeStyle = CONTORNO; g.stroke();
      if (angular) {
        // luz de alerta no topo (como a referência)
        retArred(g, x1 - th * 0.75, top - 0.02, 0.16, 0.1, 0.03);
        g.fillStyle = c.olhos; g.fill(); g.lineWidth = esp * 0.6; g.strokeStyle = CONTORNO; g.stroke();
      }
    });
  }

  get pecaCano() {
    const v = this.vis, c = v.cores, esp = v.contorno, L = this.cL, E = this.cE;
    const freio = v.cano.freio ? Math.max(E * 1.7, 0.25) : 0;
    return peca(this.chave + 'cano', { x0: -0.1, y0: -E * 1.2, x1: L + 0.1, y1: E * 1.2 }, (g) => {
      if (v.cano.duplo) {
        // Dois canos finos lado a lado (metralhadora dupla), com bocal mais escuro.
        const e = E * 0.44;
        for (const dy of [E * 0.36, -E * 0.36]) {
          sombreado(g, (gg) => retArred(gg, 0, dy - e / 2, L, e, e * 0.4), c.cano, c.canoClaro, c.canoEscuro, dy - e / 2, dy + e / 2, esp, 0.3, 0.3);
          sombreado(g, (gg) => retArred(gg, L - e * 1.6, dy - e * 0.62, e * 1.6, e * 1.24, e * 0.3), c.canoEscuro, c.cano, c.canoEscuro, dy - e * 0.62, dy + e * 0.62, esp, 0.25, 0.2);
        }
        sombreado(g, (gg) => retArred(gg, L * 0.18, -E * 0.75, E * 0.8, E * 1.5, E * 0.25), c.cano, c.canoClaro, c.canoEscuro, -E * 0.75, E * 0.75, esp, 0.3, 0.3);
        return;
      }
      const tubo = (gg) => retArred(gg, 0, -E / 2, L - freio * 0.9, E, E * 0.35);
      sombreado(g, tubo, c.cano, c.canoClaro, c.canoEscuro, -E / 2, E / 2, esp, 0.3, 0.3);
      if (v.cano.anel) {
        const ax = (L - freio) * 0.45;
        sombreado(g, (gg) => retArred(gg, ax, -E * 0.62, E * 0.9, E * 1.24, E * 0.3), c.cano, c.canoClaro, c.canoEscuro, -E * 0.62, E * 0.62, esp, 0.3, 0.3);
      }
      if (freio) {
        const fx = L - freio, fh = E * 1.5;
        sombreado(g, (gg) => retArred(gg, fx, -fh / 2, freio, fh, E * 0.3), c.canoEscuro, c.cano, c.canoEscuro, -fh / 2, fh / 2, esp, 0.25, 0.2);
        g.fillStyle = CONTORNO;
        g.fillRect(fx + freio * 0.3, -fh * 0.32, freio * 0.14, fh * 0.64);
        g.fillRect(fx + freio * 0.6, -fh * 0.32, freio * 0.14, fh * 0.64);
      }
    });
  }

  get pecaMantelete() {
    const v = this.vis, c = v.cores, esp = v.contorno, E = this.cE, R = this.tr;
    const h = Math.max(E * 2.1, R * 0.62), w = R * 0.5;
    return peca(this.chave + 'mant', { x0: -0.1, y0: -h / 2 - 0.05, x1: w + 0.15, y1: h / 2 + 0.05 }, (g) => {
      sombreado(g, (gg) => retArred(gg, 0, -h / 2, w, h, h * (v.torre === 'angular' ? 0.12 : 0.4)), c.torre, c.torreClaro, c.torreEscuro, -h / 2, h / 2, esp);
      if (v.detalhes.rebites) { rebite(g, w * 0.6, h * 0.3, 0.035, c.metal); rebite(g, w * 0.6, -h * 0.3, 0.035, c.metal); }
    });
  }

  get pecaTampa() {
    // Tampa redonda aberta em pé atrás do piloto (vista quase de frente: um oval).
    const v = this.vis, c = v.cores, esp = v.contorno, s = this.ps, rx = s * 0.26, ry = s * 0.3;
    return peca(this.chave + 'tampa', { x0: -rx - 0.05, y0: -0.05, x1: rx + 0.05, y1: ry * 2 + 0.05 }, (g) => {
      sombreado(g, (gg) => { gg.beginPath(); gg.ellipse(0, ry, rx, ry, 0, 0, Math.PI * 2); }, c.torre, c.torreClaro, c.torreEscuro, 0, ry * 2, esp);
      g.beginPath(); g.ellipse(0, ry, rx * 0.62, ry * 0.62, 0, 0, Math.PI * 2);
      g.fillStyle = c.torreEscuro; g.fill(); g.lineWidth = esp * 0.6; g.strokeStyle = CONTORNO; g.stroke();
    });
  }

  get pecaPilotoCorpo() {
    const v = this.vis, c = v.cores, esp = v.contorno * 0.85, s = this.ps;
    return peca(this.chave + 'pcorpo', { x0: -s * 0.4, y0: -s * 0.1, x1: s * 0.4, y1: s * 0.42 }, (g) => {
      const visor = v.piloto === 'visor';
      // tronco
      sombreado(g, (gg) => retArred(gg, -s * 0.22, 0, s * 0.44, s * 0.34, visor ? s * 0.06 : s * 0.12), c.piloto, c.piloto, c.pilotoEscuro, 0, s * 0.34, esp, 0, 0.3);
      // peito
      retArred(g, -s * 0.07, s * 0.1, s * 0.14, s * 0.12, s * 0.03);
      g.fillStyle = visor ? c.olhos : c.detalhe; g.fill(); g.lineWidth = esp * 0.6; g.strokeStyle = CONTORNO; g.stroke();
      // mãos na borda da escotilha
      circulo(g, -s * 0.27, s * 0.03, s * 0.075, c.pilotoEscuro, esp);
      circulo(g, s * 0.27, s * 0.03, s * 0.075, c.pilotoEscuro, esp);
    });
  }

  get pecaPilotoCabeca() {
    const v = this.vis, c = v.cores, esp = v.contorno * 0.85, s = this.ps;
    return peca(this.chave + 'pcabeca', { x0: -s * 0.36, y0: -s * 0.3, x1: s * 0.36, y1: s * 0.55 }, (g) => {
      if (v.piloto === 'visor') {
        // cabeça angular com visor vermelho
        const cab = (gg) => poligono(gg, [-s * 0.22, -s * 0.2, s * 0.22, -s * 0.2, s * 0.26, s * 0.02, s * 0.2, s * 0.24, -s * 0.2, s * 0.24, -s * 0.26, s * 0.02]);
        sombreado(g, cab, c.piloto, c.piloto, c.pilotoEscuro, -s * 0.2, s * 0.24, esp, 0, 0.3);
        poligono(g, [-s * 0.21, -s * 0.03, s * 0.21, -s * 0.03, s * 0.18, s * 0.09, -s * 0.18, s * 0.09]);
        g.fillStyle = c.fundoOlhos; g.fill(); g.lineWidth = esp * 0.8; g.strokeStyle = CONTORNO; g.stroke();
        // mandíbula
        g.lineWidth = esp * 0.6; g.beginPath(); g.moveTo(-s * 0.1, -s * 0.13); g.lineTo(s * 0.1, -s * 0.13); g.stroke();
      } else {
        // cabeça redonda com antena (referência: robô do jogador)
        g.lineWidth = esp; g.strokeStyle = CONTORNO;
        g.beginPath(); g.moveTo(0, s * 0.2); g.lineTo(0, s * 0.42); g.stroke();
        circulo(g, 0, s * 0.44, s * 0.05, c.pilotoEscuro, esp * 0.8);
        circulo(g, -s * 0.24, 0, s * 0.07, c.pilotoEscuro, esp);
        circulo(g, s * 0.24, 0, s * 0.07, c.pilotoEscuro, esp);
        sombreado(g, (gg) => { gg.beginPath(); gg.arc(0, 0, s * 0.23, 0, Math.PI * 2); }, c.piloto, '#f2f4f6', c.pilotoEscuro, -s * 0.23, s * 0.23, esp, 0.22, 0.25);
        retArred(g, -s * 0.17, -s * 0.11, s * 0.34, s * 0.2, s * 0.09);
        g.fillStyle = c.fundoOlhos; g.fill(); g.lineWidth = esp * 0.8; g.strokeStyle = CONTORNO; g.stroke();
      }
    });
  }

  // Clarão da boca do cano (estrela amarela com miolo branco).
  get pecaClarao() {
    const E = Math.max(this.cE, 0.12), R = E * 2.6;
    return peca('clarao|' + E.toFixed(2), { x0: -0.05, y0: -R, x1: R * 1.6, y1: R }, (g) => {
      const raios = 9;
      g.beginPath();
      for (let i = 0; i < raios * 2; i++) {
        const a = i / (raios * 2) * Math.PI * 2, rr = i % 2 ? R * 0.45 : R;
        const x = R * 0.6 + Math.cos(a) * rr * 1.0, y = Math.sin(a) * rr * 0.75;
        if (i) g.lineTo(x, y); else g.moveTo(x, y);
      }
      g.closePath();
      g.fillStyle = '#ffd23f'; g.fill(); g.lineWidth = 0.05; g.strokeStyle = CONTORNO; g.stroke();
      circulo(g, R * 0.6, 0, R * 0.38, '#fff7d1', 0);
    });
  }

  // ---------------------------------------------------------- animação
  // Chamado a cada passo de simulação pelo Veiculo (dt em segundos).
  atualizar(v, dt) {
    const an = VISUAIS.animacao, s = v.anim;
    s.recuo = Math.max(0, s.recuo - dt / an.tempoRecuo);
    s.clarao = Math.max(0, s.clarao - dt);
    if (s.morteiro) s.morteiro = Math.max(0, s.morteiro - dt / 0.35);
    s.abaixar = Math.max(0, s.abaixar - dt);
    s.piscar -= dt;
    if (s.piscar < -an.tempoPiscar) s.piscar = an.piscarCada[0] + Math.random() * (an.piscarCada[1] - an.piscarCada[0]);
    // antena: mola que reage à aceleração do casco
    const vx = v.vx, acel = dt > 0 ? (vx - s.vxAnt) / dt : 0;
    s.vxAnt = vx;
    const m = an.antena;
    s.antW += (-m.mola * s.antA - m.amortecimento * s.antW - acel * m.empurrao * v.direcao) * dt;
    s.antA = Math.max(-0.6, Math.min(0.6, s.antA + s.antW * dt));
    s.andar += Math.abs(vx) * dt;
    // v0.16.1: capotado além de esconderPiloto.angulo -> piloto se abaixa e a escotilha fecha
    const ep = an.esconderPiloto;
    if (ep) {
      const alvo = Math.abs(Math.atan2(Math.sin(v.angulo), Math.cos(v.angulo))) > ep.angulo * Math.PI / 180 ? 1 : 0;
      const passo = dt / ep.tempo;
      s.esconder = alvo > s.esconder ? Math.min(alvo, s.esconder + passo) : Math.max(alvo, s.esconder - passo);
    }
  }

  // v0.16.0: o desenho pintado deste veículo, se a ficha pede e a imagem já carregou; senão null
  // (desenho por código). As subclasses (Titã) têm o seu.
  outra() {
    if (TANQUES_CODIGO || this.vis.modo !== 'pintado' || !this.vis.pintado || !criarTanquePintado) return null;
    const a = this.pin || (this.pin = criarTanquePintado(this.ficha, this.estiloPadrao));
    return a.pronta() ? a : null;
  }
  // Boca do cano no mundo quando o desenho tem a dele (pintado); senão null (veiculo.js usa a ficha).
  bocaArte(v, saida) { const o = this.outra(); return o ? o.bocaArte(v, saida) : null; }
  // v0.38.0: peças acopladas na garagem: ponta do lançador e pivô do cano no mundo; null = tanque sem evolução.
  bocaMissil(v, saida) { const o = this.outra(); return o && o.bocaMissil ? o.bocaMissil(v, saida) : null; }
  pivoCano(v, saida) { const o = this.outra(); return o && o.pivoCano ? o.pivoCano(v, saida) : null; }
  preaquecer() { const o = this.outra(); return o && o.preaquecer ? o.preaquecer() : []; }
  // v0.20.0: de onde sai a próxima fumacinha (com dois escapamentos, um de cada vez)
  escapeFumaca() { const o = this.outra(); return o && o.proximoEscape ? o.proximoEscape() : this.escapeAtual(); }
  // v0.16.3: escapamento (fumaça e chamas do Nitro): o da arte pintada, se ela tem; senão o do código.
  escapeAtual() { const o = this.outra(); return (o && o.escapeP) || this.escape; }

  // ---------------------------------------------------------- desenho
  desenhar(ctx, v, tempo, corDano) {
    const o = this.outra();
    if (o) { o.desenhar(ctx, v, tempo, corDano); return; }
    const s = v.anim, dir = v.direcao, ang = v.angulo, x = v.x, y = v.y;
    const pd = v.ficha.piscarDano;
    const flash = v.piscar > 0 ? (pd ? { cor: corDano, alfa: pd.intensidade } : corDano) : null;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(ang);
    ctx.scale(dir, 1);

    // --- esteira e rodas (posições reais das rodas, com a suspensão)
    if (!this.semRodas && v.rodas.length) {
      const rl = s.rodasLocais;
      for (let i = 0; i < v.rodas.length; i++) {
        const p = v.rodas[i].getPosition();
        const dx = p.x - x, dy = p.y - y;
        rl[i * 2] = (dx * ca + dy * sa) * dir;
        rl[i * 2 + 1] = -dx * sa + dy * ca;
      }
      const giro = (v.rodas[0].getAngle() - ang) * dir;
      if (this.rodagem) this.desenharRodagem(ctx, v, rl, giro);
      else {
        this.desenharEsteira(ctx, v, rl, rl, v.rodas.length, this.r);
        const pr = this.pecaRoda, pp = this.pecaPonta;
        desenharPeca(ctx, pp, this.xTras, this.yPonta, giro, null);
        desenharPeca(ctx, pp, this.xFrente, this.yPonta, giro, null);
        for (let i = 0; i < v.rodas.length; i++) desenharPeca(ctx, pr, rl[i * 2], rl[i * 2 + 1], giro + i, null);
      }
    }

    // --- casco (balança de leve na suspensão quando anda)
    const bal = VISUAIS.animacao.balancoSuspensao * Math.min(1, Math.abs(v.vx) / 3) * Math.sin(tempo * 17 + this.hw);
    ctx.translate(0, bal);
    desenharPeca(ctx, this.pecaCasco, 0, 0, 0, flash);
    if (this.vis.morteiro) this.desenharMorteiro(ctx, v, flash);
    if (this.vis.canhoesExtras) this.desenharCanhoesExtras(ctx, v, flash);

    // --- torre: antena, tampa, piloto, cano, corpo da torre, mantelete
    if (this.vis.detalhes.antena) this.desenharAntena(ctx, s);
    const piloto = this.vis.piloto;
    if (piloto) {
      const abaixa = s.abaixar > 0 ? Math.min(1, s.abaixar / 0.15) : 0;
      desenharPeca(ctx, this.pecaTampa, this.hx - this.ps * 0.3, this.tTopo - 0.04, 0.25, flash);
      this.desenharPiloto(ctx, v, s, abaixa);
    }
    const am = this.vis.animacao || VISUAIS.animacao;
    const recuo = s.recuo * am.recuo * Math.min(1, this.cL / 3);
    const ac = v.anguloCano, cc = Math.cos(ac), sc = Math.sin(ac);
    // giroTorre (só na garagem): a torre vira um pouco para a câmera e volta — o cano
    // e o mantelete encurtam (perspectiva) e a torre estreita de leve.
    const giroT = v.giroTorre || 0, enc = giroT ? Math.cos(giroT) : 1;
    if (giroT) { ctx.save(); ctx.translate(this.tx, this.ty); ctx.scale(enc, 1); ctx.translate(-this.tx, -this.ty); }
    const turbo = v.visualAtivo('brilho');
    if (turbo) {
      ctx.save();
      ctx.translate(this.tx, this.ty);
      ctx.rotate(ac);
      ctx.globalAlpha = 0.45 + 0.25 * Math.sin(tempo * 20);
      ctx.fillStyle = turbo.cor;
      ctx.fillRect(0, -this.cE * 1.6, this.cL + 0.2, this.cE * 3.2);
      ctx.globalAlpha = 1;
      ctx.restore();
    }
    desenharPeca(ctx, this.pecaCano, this.tx - cc * recuo, this.ty - sc * recuo, ac, flash);
    if (giroT) { ctx.restore(); ctx.save(); ctx.translate(this.tx, this.ty); ctx.scale(0.94 + 0.06 * enc, 1); ctx.translate(-this.tx, -this.ty); }
    desenharPeca(ctx, this.pecaTorre, this.tx, this.ty, 0, flash);
    if (giroT) { ctx.restore(); ctx.save(); ctx.translate(this.tx, this.ty); ctx.scale(enc, 1); ctx.translate(-this.tx, -this.ty); }
    desenharPeca(ctx, this.pecaMantelete, this.tx - cc * recuo * 0.4, this.ty - sc * recuo * 0.4, ac, flash);
    if (giroT) ctx.restore();
    if (this.vis.luzes) this.desenharLuzes(ctx, v, tempo);
    if (s.clarao > 0) {
      const k = s.clarao / VISUAIS.animacao.tempoClarao;
      ctx.save();
      ctx.translate(this.tx + cc * this.cL, this.ty + sc * this.cL);
      ctx.rotate(ac);
      ctx.scale(0.6 + 0.6 * k, 0.6 + 0.6 * k);
      ctx.globalAlpha = Math.min(1, k * 1.6);
      desenharPeca(ctx, this.pecaClarao, 0, 0, 0, null);
      ctx.restore();
    }
    ctx.restore();
  }

  // ---------------------------------------------------------- peças extras dos chefes
  // visual.canhoesExtras: [{ x, y, comprimento, espessura, angulo (graus), segueMira (0..1),
  //   freio (true/false) }] — canhões a mais (ex.: a segunda torre do Colosso). Seguem a mira
  //   do canhão principal na fração "segueMira"; recuam junto quando ele atira.
  pecaCanoExtra(i) {
    const ce = this.vis.canhoesExtras[i], v = this.vis, c = v.cores, esp = v.contorno, L = ce.comprimento, E = ce.espessura;
    const fr = ce.freio ? E * 1.6 : 0;
    return peca(this.chave + 'cextra' + i, { x0: -E * 1.2, y0: -E * 1.3, x1: L + 0.1, y1: E * 1.3 }, (g) => {
      sombreado(g, (gg) => retArred(gg, 0, -E / 2, L - fr * 0.9, E, E * 0.35), c.cano, c.canoClaro, c.canoEscuro, -E / 2, E / 2, esp, 0.3, 0.3);
      if (fr) {
        sombreado(g, (gg) => retArred(gg, L - fr, -E * 0.75, fr, E * 1.5, E * 0.3), c.canoEscuro, c.cano, c.canoEscuro, -E * 0.75, E * 0.75, esp, 0.25, 0.2);
        g.fillStyle = CONTORNO; g.fillRect(L - fr * 0.55, -E * 0.45, fr * 0.16, E * 0.9);
      }
      sombreado(g, (gg) => { gg.beginPath(); gg.arc(0, 0, E * 1.05, 0, Math.PI * 2); }, c.torre, c.torreClaro, c.torreEscuro, -E, E, esp);
      rebite(g, 0, 0, E * 0.25, c.metal);
    });
  }
  desenharCanhoesExtras(ctx, v, flash) {
    const lista = this.vis.canhoesExtras, s = v.anim, base = grausParaRadLocal(v.ficha.canhao.anguloInicial || 0);
    const recuo = s.recuo * (VISUAIS.animacao.recuo || 0.3) * 0.6;
    for (let i = 0; i < lista.length; i++) {
      const ce = lista[i], a = grausParaRadLocal(ce.angulo || 0) + (v.anguloCano - base) * (ce.segueMira || 0);
      desenharPeca(ctx, this.pecaCanoExtra(i), ce.x - Math.cos(a) * recuo, ce.y - Math.sin(a) * recuo, a, flash);
    }
  }

  // visual.morteiro: { x, y, angulo (graus, 90 = para cima; >90 = inclinado para trás),
  //   tubos, espessura, comprimento, base: { largura, altura } } — tubos de morteiro nas costas.
  //   As bombas do ataque "bomba_gigante" saem da boca dele (src/engine/chefe.js) e ele dá um
  //   coice para baixo (v.anim.morteiro).
  get pecaMorteiroBase() {
    const m = this.vis.morteiro, c = this.vis.cores, esp = this.vis.contorno, b = m.base || { largura: 1.4, altura: 0.6 };
    return peca(this.chave + 'mbase', { x0: -b.largura / 2 - 0.1, y0: -0.1, x1: b.largura / 2 + 0.1, y1: b.altura + 0.1 }, (g) => {
      sombreado(g, (gg) => poligono(gg, [-b.largura / 2, 0, b.largura / 2, 0, b.largura * 0.38, b.altura, -b.largura * 0.38, b.altura]), c.torre, c.torreClaro, c.torreEscuro, 0, b.altura, esp);
      rebite(g, -b.largura * 0.25, b.altura * 0.45, 0.05, c.metal);
      rebite(g, b.largura * 0.25, b.altura * 0.45, 0.05, c.metal);
    });
  }
  get pecaMorteiroTubos() {
    const m = this.vis.morteiro, c = this.vis.cores, esp = this.vis.contorno, n = m.tubos || 1, E = m.espessura, L = m.comprimento;
    return peca(this.chave + 'mtubos', { x0: -0.2, y0: -E * n * 0.6 - 0.1, x1: L + 0.2, y1: E * n * 0.6 + 0.1 }, (g) => {
      for (let i = 0; i < n; i++) {
        const dy = (i - (n - 1) / 2) * E * 1.05;
        sombreado(g, (gg) => retArred(gg, 0, dy - E / 2, L, E, E * 0.3), c.cano, c.canoClaro, c.canoEscuro, dy - E / 2, dy + E / 2, esp, 0.3, 0.3);
        sombreado(g, (gg) => retArred(gg, L - E * 0.5, dy - E * 0.6, E * 0.5, E * 1.2, E * 0.2), c.canoEscuro, c.cano, c.canoEscuro, dy - E * 0.6, dy + E * 0.6, esp, 0.25, 0.2);
        g.fillStyle = CONTORNO; g.beginPath(); g.ellipse(L - 0.02, dy, E * 0.1, E * 0.32, 0, 0, Math.PI * 2); g.fill();
      }
    });
  }
  // Boca do morteiro no sistema do casco (x para a frente, y para cima).
  bocaMorteiro(saida) {
    const m = this.vis.morteiro, a = grausParaRadLocal(m.angulo), b = m.base || { altura: 0.6 };
    saida.x = m.x + Math.cos(a) * m.comprimento;
    saida.y = m.y + b.altura * 0.7 + Math.sin(a) * m.comprimento;
    saida.angulo = a;
    return saida;
  }
  desenharMorteiro(ctx, v, flash) {
    const m = this.vis.morteiro, a = grausParaRadLocal(m.angulo), b = m.base || { altura: 0.6 };
    const k = v.anim.morteiro || 0, coice = Math.sin(Math.min(1, k) * Math.PI) * (m.coice ?? 0.35);
    desenharPeca(ctx, this.pecaMorteiroTubos, m.x - Math.cos(a) * coice, m.y + b.altura * 0.7 - Math.sin(a) * coice, a, flash);
    desenharPeca(ctx, this.pecaMorteiroBase, m.x, m.y, 0, flash);
  }

  // visual.luzes: [{ x, y, raio, cor, piscar (vezes por segundo; 0 = acesa), fase }] — luzes de
  //   alerta com brilho. No estágio furioso piscam mais rápido.
  desenharLuzes(ctx, v, tempo) {
    const lista = this.vis.luzes, furia = v.estagio > 0 ? 2 : 1;
    for (let i = 0; i < lista.length; i++) {
      const l = lista[i];
      const k = l.piscar ? 0.5 + 0.5 * Math.sin((tempo * l.piscar * furia + (l.fase || 0)) * Math.PI * 2) : 1;
      ctx.globalAlpha = 0.25 + 0.35 * k;
      ctx.fillStyle = l.cor;
      ctx.beginPath(); ctx.arc(l.x, l.y, l.raio * (1.8 + k), 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 1;
      ctx.beginPath(); ctx.arc(l.x, l.y, l.raio, 0, Math.PI * 2);
      ctx.fillStyle = k > 0.5 ? l.cor : (l.corApagada || '#5a2a22'); ctx.fill();
      ctx.lineWidth = this.vis.contorno * 0.8; ctx.strokeStyle = CONTORNO; ctx.stroke();
      ctx.globalAlpha = 0.7 * k; ctx.fillStyle = '#fff6e0';
      ctx.beginPath(); ctx.arc(l.x - l.raio * 0.3, l.y + l.raio * 0.3, l.raio * 0.35, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 1;
    }
  }

  // Rodagem desenhada (visual.rodagem): rodas de apoio na altura das rodas reais.
  desenharRodagem(ctx, v, rl, giro) {
    const rg = this.rodagem, n = v.rodas.length, al = this.apoioLocal, ra = this.raioApoio;
    for (let j = 0; j < rg.rodas; j++) {
      const x = this.xsApoio[j];
      // altura da roda real mais próxima (interpolada entre as duas vizinhas)
      let k = 0;
      while (k < n - 2 && x > rl[(k + 1) * 2]) k++;
      const x0 = rl[k * 2], x1 = rl[(k + 1) * 2] || x0, y0 = rl[k * 2 + 1], y1 = rl[(k + 1) * 2 + 1] || y0;
      const t = x1 === x0 ? 0 : Math.max(-0.5, Math.min(1.5, (x - x0) / (x1 - x0)));
      al[j * 2] = x;
      al[j * 2 + 1] = y0 + (y1 - y0) * t - this.r + ra;   // apoiada no mesmo chão da roda real
    }
    this.desenharEsteira(ctx, v, rl, al, rg.rodas, ra);
    const gm = giro * this.r / this.raioMotriz, ga = giro * this.r / ra;
    // roletes de retorno (em cima, por baixo da esteira)
    const topo = Math.max(this.yMotriz + this.raioMotriz, this.yGuia + this.raioGuia) - this.e * 0.15;
    const nr = rg.roletes ? rg.roletes.length : 0;
    for (let i = 0; i < nr; i++) {
      const x = this.xTras + (this.xFrente - this.xTras) * rg.roletes[i];
      desenharPeca(ctx, this.pecaRodaDe(rg.raioRolete), x, topo - rg.raioRolete, gm, null);
    }
    desenharPeca(ctx, this.pecaDentada(this.raioMotriz), this.xTras, this.yMotriz, gm, null);
    desenharPeca(ctx, this.pecaRodaDe(this.raioGuia), this.xFrente, this.yGuia, giro * this.r / this.raioGuia, null);
    const pr = this.pecaRodaDe(ra);
    for (let j = 0; j < rg.rodas; j++) desenharPeca(ctx, pr, al[j * 2], al[j * 2 + 1], ga + j, null);
  }

  // Esteira em volta da roda motriz (trás), das rodas de apoio "ap" (n rodas de
  // raio "ra", em coordenadas do casco) e da roda-guia (frente). "rl" = rodas reais.
  desenharEsteira(ctx, v, rl, ap, n, ra) {
    const vis = this.vis, c = vis.cores, e = this.e;
    const rcT = this.raioMotriz + e / 2, rcF = this.raioGuia + e / 2;
    ctx.beginPath();
    // em cima, de trás para a frente
    ctx.moveTo(this.xTras, this.yMotriz + rcT);
    // volta pela frente (roda-guia)
    for (let i = 0; i < ARCO_FRENTE.length; i += 2) {
      ctx.lineTo(this.xFrente + ARCO_FRENTE[i] * rcF, this.yGuia + ARCO_FRENTE[i + 1] * rcF);
    }
    // por baixo das rodas, da frente para trás
    for (let i = n - 1; i >= 0; i--) {
      const wx = ap[i * 2], wy = ap[i * 2 + 1] - ra + e / 2;
      ctx.lineTo(wx + ra * 0.35, wy);
      ctx.lineTo(wx - ra * 0.35, wy);
    }
    // volta por trás (roda motriz)
    for (let i = 0; i < ARCO_TRAS.length; i += 2) {
      ctx.lineTo(this.xTras + ARCO_TRAS[i] * rcT, this.yMotriz + ARCO_TRAS[i + 1] * rcT);
    }
    ctx.closePath();
    ctx.lineJoin = 'round';
    ctx.fillStyle = (this.rodagem && this.rodagem.corDentro) || c.sombraBaixo;
    ctx.fill();
    ctx.lineWidth = e + vis.contorno * 2;
    ctx.strokeStyle = CONTORNO;
    ctx.stroke();
    ctx.lineWidth = e;
    ctx.strokeStyle = c.esteira;
    ctx.stroke();
    // elos andando com as rodas
    ctx.setLineDash(this.tracos);
    ctx.lineDashOffset = (v.rodas[0].getAngle() - v.angulo) * this.r * v.direcao;
    ctx.lineWidth = e * 0.55;
    ctx.strokeStyle = c.esteiraElos;
    ctx.stroke();
    ctx.setLineDash(SEM_TRACO);
  }

  desenharAntena(ctx, s) {
    const b = this.antenaBase, h = this.antenaAltura;
    const ponta = s.antA;
    const tx = b.x + Math.sin(ponta) * h, ty = b.y + Math.cos(ponta) * h;
    ctx.beginPath();
    ctx.moveTo(b.x, b.y);
    ctx.quadraticCurveTo(b.x, b.y + h * 0.55, tx, ty);
    ctx.lineWidth = 0.05 + this.vis.contorno;
    ctx.strokeStyle = CONTORNO;
    ctx.stroke();
    ctx.lineWidth = 0.05;
    ctx.strokeStyle = this.vis.cores.metal;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(tx, ty, 0.07 * Math.max(1, this.ps * 0.8), 0, Math.PI * 2);
    ctx.fillStyle = this.vis.piloto === 'visor' ? this.vis.cores.olhos : this.vis.cores.detalhe;
    ctx.fill();
    ctx.lineWidth = this.vis.contorno * 0.7;
    ctx.strokeStyle = CONTORNO;
    ctx.stroke();
  }

  desenharPiloto(ctx, v, s, abaixa) {
    const ps = this.ps, c = this.vis.cores;
    const y0 = this.tTopo - 0.05 - abaixa * ps * 0.55;
    desenharPeca(ctx, this.pecaPilotoCorpo, this.hx, y0, 0, null);
    const hy = y0 + ps * 0.34 + ps * 0.2;
    // a cabeça acompanha um pouco a mira
    const ac = v.anguloCano + (v.olhar || 0);
    desenharPeca(ctx, this.pecaPilotoCabeca, this.hx, hy, ac * 0.12, null);
    // olhos (desenhados por quadro: brilham, piscam e olham para o alvo)
    const fechado = s.piscar < 0;
    const olhar = Math.cos(ac) * ps * 0.035, olharY = Math.sin(ac) * ps * 0.03;
    ctx.fillStyle = c.olhos;
    if (this.vis.piloto === 'visor') {
      const h = fechado ? ps * 0.015 : ps * 0.06;
      ctx.globalAlpha = 0.35;
      ctx.fillRect(this.hx - ps * 0.2, hy + ps * 0.03 - h, ps * 0.4, h * 2);
      ctx.globalAlpha = 1;
      ctx.fillRect(this.hx - ps * 0.12 + olhar, hy + ps * 0.03 - h / 2 + olharY, ps * 0.09, h);
      ctx.fillRect(this.hx + ps * 0.04 + olhar, hy + ps * 0.03 - h / 2 + olharY, ps * 0.09, h);
    } else {
      const ry = fechado ? ps * 0.012 : ps * 0.055;
      for (let i = -1; i <= 1; i += 2) {
        const ex = this.hx + i * ps * 0.075 + olhar, ey = hy - ps * 0.01 + olharY;
        ctx.globalAlpha = 0.35;
        ctx.beginPath(); ctx.ellipse(ex, ey, ps * 0.085, ry * 1.5, 0, 0, Math.PI * 2); ctx.fill();
        ctx.globalAlpha = 1;
        ctx.beginPath(); ctx.ellipse(ex, ey, ps * 0.05, ry, 0, 0, Math.PI * 2); ctx.fill();
        if (!fechado) { ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(ex - ps * 0.015, ey + ps * 0.018, ps * 0.016, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = c.olhos; }
      }
    }
    // aceno (só na garagem): braço de lado, balançando
    if (v.acenar > 0) {
      const ombroX = this.hx + ps * 0.17, ombroY = y0 + ps * 0.22;
      const ang = -0.2 + v.acenar * (1.15 + Math.sin(v.tempoAceno * 11) * 0.35), L = ps * 0.36;
      const mx = ombroX + Math.cos(ang) * L, my = ombroY + Math.sin(ang) * L;
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(ombroX, ombroY); ctx.lineTo(mx, my);
      ctx.lineWidth = ps * 0.1 + this.vis.contorno * 2; ctx.strokeStyle = CONTORNO; ctx.stroke();
      ctx.lineWidth = ps * 0.1; ctx.strokeStyle = c.piloto; ctx.stroke();
      ctx.beginPath(); ctx.arc(mx, my, ps * 0.075, 0, Math.PI * 2);
      ctx.fillStyle = c.piloto; ctx.fill(); ctx.lineWidth = this.vis.contorno * 0.8; ctx.strokeStyle = CONTORNO; ctx.stroke();
    }
  }

  // Ponto do escapamento e do motor no mundo (para a fumaça).
  // Caixa do desenho (coordenadas do casco, x para a frente): esteira/rodas, casco, torre e
  // piloto, sem o cano. Usada pela bolha do Escudo (src/engine/veiculo.js). v0.13.1
  caixa() {
    const o = this.outra();
    if (o) return o.caixa();
    const e = this.semRodas ? 0 : this.e;
    return {
      x0: Math.min(-this.hw, this.semRodas ? -this.hw : this.xTras - e),
      x1: Math.max(this.hw, this.semRodas ? this.hw : this.xFrente + e, this.tx + this.tw / 2),
      y0: this.semRodas ? -this.hh : Math.min(-this.hh, this.rodaY - this.r - e),
      y1: Math.max(this.hh, this.tTopo + (this.vis.piloto ? 0.6 * this.ps : 0))   // com a cabeça do piloto
    };
  }

  pontoNoMundo(v, p, saida) {
    const q = v.corpo ? v.corpo() : v, a = q.angulo, ca = Math.cos(a), sa = Math.sin(a), lx = p.x * v.direcao;   // corpo: v0.28.0
    saida.x = q.x + lx * ca - p.y * sa;
    saida.y = q.y + lx * sa + p.y * ca;
    return saida;
  }

  // O piloto inteiro (corpo, cabeça, olhos arregalados, braços e perninhas) para quando
  // ele salta do veículo destruído. É um robô: sai pulando e some. Âncora no meio.
  get pecaPilotoSolto() {
    const s = this.ps, c = this.vis.cores, esp = this.vis.contorno * 0.85, visor = this.vis.piloto === 'visor';
    const corpo = this.pecaPilotoCorpo, cabeca = this.pecaPilotoCabeca;
    return peca(this.chave + 'psolto', { x0: -s * 0.5, y0: -s * 0.55, x1: s * 0.5, y1: s * 0.95 }, (g) => {
      const membro = (x0, y0, x1, y1) => {
        g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1);
        g.lineWidth = s * 0.1 + esp * 2; g.strokeStyle = CONTORNO; g.stroke();
        g.lineWidth = s * 0.1; g.strokeStyle = c.pilotoEscuro; g.stroke();
      };
      for (const k of [-1, 1]) { membro(k * s * 0.1, -s * 0.12, k * s * 0.17, -s * 0.36); membro(k * s * 0.2, s * 0.1, k * s * 0.38, s * 0.36); }
      desenharPeca(g, corpo, 0, -s * 0.16, 0, null);
      desenharPeca(g, cabeca, 0, s * 0.38, 0, null);
      g.fillStyle = c.olhos;
      for (const k of [-1, 1]) {
        if (visor) g.fillRect(k * s * 0.1 - s * 0.05, s * 0.36, s * 0.1, s * 0.09);
        else { g.beginPath(); g.ellipse(k * s * 0.08, s * 0.37, s * 0.06, s * 0.075, 0, 0, Math.PI * 2); g.fill(); }
      }
    });
  }

  // DESTRUIÇÃO: cada peça com a figura e o lugar no mundo (centro, ângulo, espelho), pronta
  // para virar destroço (src/engine/destrocos.js). cfg: data/destruicao.js + ficha do veículo.
  pecasDoVeiculo(v, cfg) {
    const outra = this.outra();
    if (outra) return outra.pecasDoVeiculo(v, cfg);
    const l = [], a = v.angulo, d = v.direcao;
    const por = (nome, p, px, py, ang, modo) => {
      const base = this.pontoNoMundo(v, { x: px, y: py }, { x: 0, y: 0 });
      soltaDe(l, nome, p && figuraDaPeca(p, RES), base.x, base.y, ang, d, modo);
    };
    const casco = figuraDaPeca(this.pecaCasco, RES), o = this.pontoNoMundo(v, { x: 0, y: 0 }, { x: 0, y: 0 });
    for (const f of quebrar(casco, cfg.pedacos[0], cfg.pedacos[1], RES, 5)) soltaDe(l, 'casco', f, o.x, o.y, a, d);
    por('torre', this.pecaTorre, this.tx, this.ty, a);
    por('cano', this.pecaCano, this.tx, this.ty, a + d * v.anguloCano);
    const pr = this.rodagem ? this.pecaRodaDe(this.raioApoio) : this.pecaRoda;
    for (let i = 0; i < Math.min(cfg.rodas, v.rodas.length); i++) {
      const p = v.rodas[i].getPosition();
      if (!this.semRodas) soltaDe(l, 'roda', figuraDaPeca(pr, RES), p.x, p.y, v.rodas[i].getAngle(), 1, REDONDO);
    }
    if (this.vis.piloto) {
      por('escotilha', this.pecaTampa, this.hx - this.ps * 0.3, this.tTopo, a);
      if (cfg.piloto) por('piloto', this.pecaPilotoSolto, this.hx, this.tTopo + this.ps * 0.3, a, ROBO);
    }
    return l;
  }
}

// Põe na lista a figura cuja âncora está em (x, y): guarda o centro dela no mundo.
export function soltaDe(lista, nome, fig, x, y, ang, sx, modo) {
  if (!fig) return;
  const c = Math.cos(ang), s = Math.sin(ang), dx = fig.cx * sx, dy = fig.cy;
  lista.push({ nome, fig, x: x + dx * c - dy * s, y: y + dx * s + dy * c, ang, sx, modo: modo || 0 });
}

const SEM_TRACO = [];

// Estado de animação de um veículo (guardado no próprio veículo).
export function novoEstadoAnimacao(nRodas) {
  return { recuo: 0, clarao: 0, abaixar: 0, piscar: 1 + Math.random() * 3, antA: 0, antW: 0, vxAnt: 0, andar: 0, esconder: 0,
    rodasLocais: new Float32Array(Math.max(2, nRodas * 2)), fumaca: Math.random() * 0.2, fumacaPreta: 0 };
}

export function dispararAnimacao(v) {
  if (!v.anim) return;
  v.anim.recuo = 1;
  v.anim.clarao = VISUAIS ? VISUAIS.animacao.tempoClarao : 0.09;
}

export function danoAnimacao(v) {
  if (v.anim && VISUAIS) v.anim.abaixar = VISUAIS.animacao.abaixarAoDano;
}

export function configVisual() { return VISUAIS; }
guardarPecas(ArteVeiculo);

export { peca, desenharPeca, sombreado, sombraContato, retArred, poligono, circulo, rebite, espinho, desgaste, ArteVeiculo };
export function contorno() { return CONTORNO; }
export function resolucao() { return RES; }
