// ============================================================================
// FIGURAS DOS EFEITOS (motor, v0.25.0) — explosão, gomos de fogo e fumaça e clarão,
// numa folha só (a placa de vídeo desenha tudo num lote). A folha é preparada na
// resolução em uso, antes da partida; cada cor (poeira do mapa, tinta, chiclete...) é
// tingida UMA vez e guardada nela. Durante a luta só se copiam pedaços: nada de filtro,
// sombra, gradiente ou recolorir.
//   configurarEfeitos(ficha, figuras, escala)   data/efeitos.js, data/efeitos-figuras.js
//   pedirEfeitos()  -> { pronta, erro }         começa a baixar a imagem
//   efeitosProntos()                            monta a folha se a imagem já chegou
//   gomos(tipo, cor), grao(cor), risco(cor), explosoes(cor), estrelas()
// Cada figura: { canvas, x, y, w, h (na folha), l, t, lw, lh (lugar a partir do centro, em
// raios: 1 = o "raio" que quem desenha escolheu) }.
// ============================================================================
import { preRenderizar } from './desenho.js';
import { guardar } from './atlas.js';
import { aoLimparGraficos } from './graficos.js';
import { imagem, soltarImagens } from './imagens.js';

const VAO = 2;
let cfg = null, dados = null, escala = 1;
let folha = null;              // { canvas, g, y (onde começa a parte livre), linhas }
let base = null;               // { explosao: [[...]], fogo, escura, clara, estrela }
const cores = { fumaca: new Map(), fogo: new Map(), grao: new Map(), risco: new Map(), estrela: new Map(), explosao: new Map() };   // tipo -> cor -> figuras
const outras = [];             // canvases das explosões de outra cor

export function configurarEfeitos(ficha, figuras, escalaTela) {
  cfg = ficha; dados = figuras;
  const n = ficha.nitidez, e = Math.round(Math.max(n.minima, Math.min(1, escalaTela * n.fator)) * 100) / 100;
  if (e !== escala) { escala = e; limparEfeitos(); }
}
export function limparEfeitos() { folha = null; base = null; for (const t in cores) cores[t].clear(); outras.length = 0; }
aoLimparGraficos(limparEfeitos);

export function pedirEfeitos() { return base ? { pronta: true } : imagem(dados.arquivo); }
export function telasEfeitos() { return folha ? [folha.canvas, ...outras] : []; }
export function usoDaFolha() { return folha ? [Object.values(cores).map((m) => m.size), folha.y, folha.canvas.height] : null; }

export function efeitosProntos() {
  if (base) return true;
  if (!dados) return false;
  const im = imagem(dados.arquivo);
  if (!im.pronta) return false;
  const canvas = document.createElement('canvas'), h = Math.ceil(dados.altura * escala);
  canvas.width = Math.ceil(dados.largura * escala);
  canvas.height = h + VAO + Math.ceil(cfg.folha.tintas * escala);
  const g = canvas.getContext('2d');
  g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
  g.drawImage(im.img, 0, 0, dados.largura * escala, dados.altura * escala);
  g.imageSmoothingQuality = 'low';
  folha = { canvas, g, y: h + VAO, linhas: [] };
  base = {};
  for (const tipo of ['explosao', 'fogo', 'escura', 'clara', 'estrela']) {
    const r = cfg.folha.raio[tipo];            // que fração do quadro é o "raio" da figura
    base[tipo] = dados[tipo].map((serie) => serie.map(([x, y, w, a, l, t, lado]) => ({ canvas, x: x * escala, y: y * escala, w: w * escala, h: a * escala,
      l: l / r, t: t / r, lw: w / lado / r, lh: a / lado / r })));
  }
  soltarImagens([dados.arquivo]);              // a folha já tem tudo; a imagem aberta sai da memória
  return true;
}

// Copia uma figurinha pronta para a parte livre da folha (lotou: vai para o atlas do jogo).
function naFolha(c) {
  const w = c.width, h = c.height;
  let l = folha.linhas.find((q) => q.h >= h && q.h <= h * 1.3 && q.x + w <= folha.canvas.width);   // fileira de altura parecida
  if (!l) {
    const alto = Math.ceil(h * 1.06);
    if (folha.y + alto > folha.canvas.height) return guardar(c);
    l = { x: 0, y: folha.y, h: alto };
    folha.linhas.push(l); folha.y += alto + VAO;
  }
  folha.g.drawImage(c, l.x, l.y);
  const r = { canvas: folha.canvas, x: l.x, y: l.y, w, h };
  l.x += w + VAO;
  return r;
}

const canais = (cor) => { const n = parseInt(cor.length === 4 ? cor.replace(/[^#]/g, '$&$&').slice(1) : cor.slice(1, 7), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
export function corNeutra(cor) { const c = canais(cor); return Math.max(...c) - Math.min(...c) < 42; }
export function corQuente(cor) { const [r, g, b] = canais(cor); return r > 200 && r >= g && b < g + 30 && r - b > 40; }
// A figura clara é cinza (~0,8 de luz): multiplicar pela cor um pouco mais viva devolve a cor da ficha.
function reforcada(cor) { const c = canais(cor), k = Math.min(cfg.folha.reforco, 255 / Math.max(1, ...c)); return 'rgb(' + c.map((v) => Math.round(v * k)).join(',') + ')'; }

function tingida(f, cor, modo, k = 1) {
  return preRenderizar(Math.max(4, Math.ceil(f.w * k)), Math.max(4, Math.ceil(f.h * k)), (g) => {
    const w = Math.max(4, Math.ceil(f.w * k)), h = Math.max(4, Math.ceil(f.h * k));
    g.imageSmoothingQuality = 'high';
    g.drawImage(f.canvas, f.x, f.y, f.w, f.h, 0, 0, w, h);
    if (modo === 'multiply') { g.globalCompositeOperation = 'saturation'; g.fillStyle = '#808080'; g.fillRect(0, 0, w, h); }   // o cinza da figura é quente
    g.globalCompositeOperation = modo; g.fillStyle = modo === 'multiply' ? reforcada(cor) : cor; g.fillRect(0, 0, w, h);
    g.globalCompositeOperation = 'destination-in'; g.drawImage(f.canvas, f.x, f.y, f.w, f.h, 0, 0, w, h);
  });
}
const vestir = (f, lugar) => ({ ...f, ...lugar });
function guardada(tipo, cor, criar) {
  const m = cores[tipo];
  let r = m.get(cor);
  if (!r) { r = criar(cor); m.set(cor, r); }
  return r;
}
const fazFogo = (cor) => base.fogo[0].slice(0, 2).map((f) => vestir(f, naFolha(tingida(f, cor, 'color'))));
const fazEstrela = (cor) => base.estrela[0].map((f) => vestir(f, naFolha(tingida(f, cor, 'color', 0.5))));
const fazFumaca = (cor) => base.clara[0].slice(0, 2).map((f) => vestir(f, naFolha(tingida(f, cor, 'multiply'))));
const fazGrao = (cor) => { const f = base.clara[0][1]; return [vestir(f, naFolha(tingida(f, cor, 'multiply', cfg.folha.grao)))]; };
const fazRisco = (cor) => [naFolha(preRenderizar(64, 16, (g) => {      // cabeça cheia, cauda fina
  g.fillStyle = cor;
  g.beginPath(); g.arc(8, 8, 6, Math.PI / 2, Math.PI * 1.5); g.lineTo(30, 4.5); g.lineTo(63, 8); g.lineTo(30, 11.5); g.closePath(); g.fill();
}))];
const fazExplosao = (cor) => {
  const w = folha.canvas.width, h = Math.ceil(dados.alturaExplosoes * escala);
  const canvas = tingida({ canvas: folha.canvas, x: 0, y: 0, w, h }, cor, 'color');
  outras.push(canvas);
  return base.explosao.map((s) => s.map((f) => ({ ...f, canvas })));
};
// A cor mais viva de uma lista (explosao.cores).
const vivas = new WeakMap();
export function corViva(lista) {
  let r = vivas.get(lista);
  if (!r) {
    const viveza = (c) => { const q = canais(c); return Math.max(...q) - Math.min(...q); };
    r = lista.reduce((a, b) => (viveza(b) > viveza(a) ? b : a)); vivas.set(lista, r);
  }
  return r;
}

// tipo 'fogo': cor quente = fogo pintado; outra cor = fogo dessa cor (gelo, nitro...).
// tipo 'escura': sempre a fumaça escura. 'fumaca': cinza = clara ou escura; outra cor = clara tingida.
export function gomos(tipo, cor) {
  if (tipo === 'escura') return base.escura[0];
  if (tipo === 'fogo') return corQuente(cor) ? base.fogo[0] : guardada('fogo', cor, fazFogo);
  if (tipo === 'fumaca' && corNeutra(cor)) { const c = canais(cor); return Math.max(...c) < cfg.folha.limiteEscura ? base.escura[0] : base.clara[0]; }
  return guardada('fumaca', cor, fazFumaca);
}
// Grãozinho (terra, gotas de tinta, brilhos): um gomo pequeno na cor da ficha.
export function grao(cor) { return guardada('grao', cor, fazGrao); }
// Bolha de ar (v0.55.0): anel claro com um brilho.
export function bolha() {
  return guardada('grao', 'bolha', () => [{ ...naFolha(preRenderizar(44, 44, (g) => {
    g.fillStyle = 'rgba(225,250,255,0.16)'; g.strokeStyle = 'rgba(232,252,255,0.95)'; g.lineWidth = 4;
    g.beginPath(); g.arc(22, 22, 18, 0, Math.PI * 2); g.fill(); g.stroke();
    g.strokeStyle = '#ffffff'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.arc(22, 22, 10.5, Math.PI * 1.08, Math.PI * 1.5); g.stroke();
  })), l: -1.1, t: -1.1, lw: 2.2, lh: 2.2 }]);
}
export function risco(cor) { return guardada('risco', cor, fazRisco); }
export function estrelas(cor) { return cor ? guardada('estrela', cor, fazEstrela) : base.estrela[0]; }
// cor = campo "corFigura" da ficha da explosão (sem ele: fogo). A outra cor é uma folha à parte, feita antes da partida.
// Solta as explosões coloridas que a partida que vai começar não usa (o gelo do Mamute). Devolve true se soltou alguma.
export function soltarExplosoes(usadas) {
  const m = cores.explosao; let soltou = false;
  for (const [c, v] of m) if (!usadas.has(c)) { m.delete(c); outras.splice(outras.indexOf(v[0][0].canvas), 1); soltou = true; }
  return soltou;
}
export function explosoes(cor) {
  return cor ? guardada('explosao', cor, fazExplosao) : base.explosao;
}
