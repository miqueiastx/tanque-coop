// ============================================================================
// ROBÔ DO JOGADOR EM CAMADAS (motor, v0.39.0) — monta o robô escolhido (data/robo.js) com os
// desenhos de assets/robo/. Duas vistas: 'f' = de frente, corpo inteiro; 'l' = de lado, busto.
//
//   lataria (multiplicada pela cor) + resto + peça da cabeça + peça das costas; os olhos são por código.
// Cada montagem é feita UMA vez, num canvas, e reaproveitada até o visual mudar.
// Desenho que não existir em robo.json (ex.: l-cachecol) não aparece e não dá erro.
// Um VISUAL é { cabeca, costas, olho, luz, cor } com os ids de data/robo.js.
// ============================================================================
import { imagem, soltarImagens } from './imagens.js';
import { aoLimparGraficos } from './graficos.js';

const LARG = 1050, ALT = 760, DX = 300;      // folha da montagem: a capa passa 300 px para a esquerda do desenho
export const FOLHA_ROBO = { largura: LARG, altura: ALT, x0: DX, base: 735 };   // base = corte reto do busto de lado
let F = null, pecas = null, pedido = null, atual = null, versao = 0;
const MAX = 6, cache = new Map();

export const FRENTE_ROBO = [0, 0, 744, 756];   // caixa do desenho de frente
export function configurarRobo(ficha) { F = ficha; atual = visualPadrao(); }
// A folha de peças (2000 x 3008) é grande: só fica na memória com a garagem aberta. Fora dela bastam as duas montagens
// do visual atual (de lado e de frente). pedirRobo() traz a folha; soltarRobo() guarda as montagens e devolve a memória.
let quer = false;
export function pedirRobo() {
  quer = true;
  if (!pedido && F) {
    const im = imagem(F.arte.imagem);
    const p = pedido = Promise.all([
      pecas || fetch(F.arte.pecas).then((r) => (r.ok ? r.json() : null)).then((j) => { pecas = j; }).catch(() => { console.warn('Não carregou: ' + F.arte.pecas); }),
      im.pronta || im.erro ? null : new Promise((ok) => { im.img.addEventListener('load', ok); im.img.addEventListener('error', ok); })
    ]).then(() => { if (pedido !== p) return; chegou = true; versao++; if (!quer) soltarRobo(); });
  }
  return pedido || Promise.resolve();
}
let chegou = false;                          // a primeira carga acabou (com arte ou com erro)
const temFolha = () => !!pedido && !!pecas && imagem(F.arte.imagem).pronta;
export function soltarRobo() {
  quer = false;
  if (!temFolha()) return;                   // ainda chegando: solta sozinha quando chegar
  const l = ['l', 'f'].map((v) => [v + false + chaveVisual(atual), roboMontado(v, atual)]);
  cache.clear(); for (const [k, c] of l) cache.set(k, c);
  pedido = null; soltarImagens([F.arte.imagem]);
}
export const roboPronto = () => temFolha() || (!!atual && cache.has('lfalse' + chaveVisual(atual)));
export const roboChegou = () => ({ pronta: chegou || !F });

export function visualPadrao() { const r = {}; for (const k in F.opcoes) r[k] = F.opcoes[k][0].id; return r; }
export function opcaoRobo(campo, id) { return F.opcoes[campo].find((o) => o.id === id) || F.opcoes[campo][0]; }
export const chaveVisual = (v) => [v.cor, v.luz, v.olho, v.cabeca, v.costas].join('.');
// O visual que todos os desenhos usam (o do progresso salvo). versaoRobo muda quando ele (ou a arte) muda.
export function usarVisual(v) {
  if (atual && chaveVisual(v) === chaveVisual(atual)) return;
  atual = { ...v }; versao++;
  if (chegou && !roboPronto()) { pedirRobo(); quer = false; }   // visual trocado com a garagem fechada (apagar progresso): busca a folha, monta e solta
}
export const visualRobo = () => atual;
export const versaoRobo = () => versao;

export const pecaRobo = (nome) => (pecas && pecas[nome]) || null;   // [x, y, largura, altura, posX, posY]
export const imagemRobo = () => imagem(F.arte.imagem).img;

function folha() { const c = document.createElement('canvas'); c.width = LARG; c.height = ALT; return c; }
function monta(vista, look, comOlhos) {
  const C = folha(), c = C.getContext('2d'), L = folha(), l = L.getContext('2d'), im = imagemRobo(), cor = opcaoRobo('cor', look.cor).cor;
  const de = (g, n) => { const p = pecas[n]; if (p) g.drawImage(im, p[0], p[1], p[2], p[3], p[4] + DX, p[5], p[2], p[3]); };
  const modo = (g, m) => { g.globalCompositeOperation = m; };
  const lata = (n) => {
    if (!pecas[n]) return;
    modo(l, 'source-over'); l.clearRect(0, 0, LARG, ALT); de(l, n);
    modo(l, 'multiply'); l.fillStyle = cor; l.fillRect(0, 0, LARG, ALT);
    modo(l, 'destination-in'); de(l, n);
    modo(c, 'lighter'); c.drawImage(L, 0, 0); modo(c, 'source-over');
  };
  lata(vista + '-lata'); modo(c, 'lighter'); de(c, vista + '-resto'); modo(c, 'source-over');
  for (const campo of ['cabeca', 'costas']) {
    const n = vista + '-' + opcaoRobo(campo, look[campo]).desenho;
    if (!pecas[n]) continue;
    modo(c, 'destination-out'); de(c, n + '-m'); modo(c, 'lighter'); de(c, n); modo(c, 'source-over'); lata(n + '-lata');
  }
  if (comOlhos) { c.translate(DX, 0); olhosRobo(c, vista === 'l', look, 0, 0, 0); }
  L.width = L.height = 0;
  return C;
}
// Canvas pronto (1050 x 760; o x 0 do desenho fica em 300) ou null, se a arte ainda não chegou.
export function roboMontado(vista, look, comOlhos = false) {
  const k = vista + comOlhos + chaveVisual(look);
  let c = cache.get(k);
  if (c) { cache.delete(k); cache.set(k, c); return c; }   // o usado agora vai para o fim da fila
  if (!temFolha()) return null;
  while (cache.size >= MAX) cache.delete(cache.keys().next().value);
  cache.set(k, c = monta(vista, look, comOlhos));
  return c;
}
// Pinta o robô no contexto (px do desenho), com os olhos abertos ou fechados.
export function pintarRobo(g, vista, look, fechado = false) {
  g.imageSmoothingQuality = 'high'; g.drawImage(roboMontado(vista, look), -DX, 0); olhosRobo(g, vista === 'l', look, fechado ? 1 : 0);
}
// Onde o busto do robô fica na pintura deste veículo ({ escala, x, y }), ou null: aí vale o piloto da pintura.
export function pilotoDe(id) { return (F && F.piloto && F.piloto[id] && roboPronto() && F.piloto[id]) || null; }
// Desenhos perdidos (a placa de vídeo reiniciou): monta de novo.
aoLimparGraficos(() => { cache.clear(); if (F && !temFolha()) { const q = quer; pedirRobo(); quer = q; } });

// Olhos acesos dentro do visor, no mesmo sistema de px do desenho. pisca 0..1 (1 = fechado); dx, dy = para onde olha.
const VISTAS = {
  f: { visor: [262, 212, 222, 128, 46], olhos: [[311, 279, 22, 35], [433, 279, 22, 35]] },
  l: { visor: [368, 334, 130, 176, 40], olhos: [[429, 424, 22, 48], [490, 421, 9, 36]] }
};
export function olhosRobo(c, lado, look, pisca = 0, dx = 0, dy = 0) {
  const V = VISTAS[lado ? 'l' : 'f'], forma = opcaoRobo('olho', look.olho).forma, cor = opcaoRobo('luz', look.luz).cor;
  c.save(); c.beginPath(); c.roundRect(...V.visor); c.clip();
  V.olhos.forEach(([ex, ey, a, b0], i) => {
    const x = ex + dx, y = ey + dy, s = i ? 1 : -1, b = Math.max(3, b0 * (1 - pisca)), fino = lado && i;
    const h = c.createRadialGradient(x, y, 4, x, y, b * 1.55 + 10);
    h.addColorStop(0, cor + '99'); h.addColorStop(1, cor + '00'); c.fillStyle = h; c.fillRect(x - 90, y - 100, 180, 200);
    c.save(); c.fillStyle = cor;
    if (forma === 'feliz') {
      c.strokeStyle = cor; c.lineWidth = fino ? 6 : 13; c.lineCap = 'round'; c.beginPath();
      c.ellipse(x, y + b * 0.35, a * 1.05, b * 0.75 * (1 - pisca * 0.8), 0, Math.PI * 1.08, Math.PI * 1.92); c.stroke(); c.restore();
      return;
    }
    const corta = forma === 'serio' ? 0.12 : forma === 'bravo' ? 0.5 : 0;
    if (corta) {   // pálpebra reta (sério) ou caída para dentro (bravo)
      const t = y - b * 0.15;
      c.beginPath(); c.moveTo(x - a * 1.6, t - (s > 0 ? -1 : 1) * b * corta); c.lineTo(x + a * 1.6, t + (s > 0 ? -1 : 1) * b * corta);
      c.lineTo(x + a * 1.6, y + b * 2); c.lineTo(x - a * 1.6, y + b * 2); c.clip();
    }
    c.beginPath();
    if (forma === 'arregalado') c.ellipse(x, y, a * (fino ? 1 : 1.45), b * 1.12, 0, 0, 7); else c.ellipse(x, y, a, b, 0, 0, 7);
    c.fill();
    if (b > 12 && !fino) { c.fillStyle = 'rgba(255,255,255,.75)'; c.beginPath(); c.ellipse(x - a * 0.25, y - b * (corta ? -0.1 : 0.45), a * 0.38, b * 0.22, 0, 0, 7); c.fill(); }
    c.restore();
  });
  c.restore();
}
