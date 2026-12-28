// ============================================================================
// TOQUE (motor, v0.40.0) — decide se o jogo está no modo toque, guarda o controle virtual que a
// entrada lê como se fosse um controle de verdade e converte a posição dos dedos para a tela do jogo.
//
//   toque.ligado   aparelho de toque: partida em tela inteira, celular em pé vira a tela
//   toque.botoes   ligado E sem controle de verdade: botões na tela, menus com o dedo
//
// LIGA quando o ponteiro PRINCIPAL do aparelho é o dedo, ou no primeiro toque de verdade na tela
// (notebook com tela de toque; ali uma tecla desliga de novo). NUNCA no Xbox.
// O que cada dedo faz fica em src/game/toque-partida.js e src/game/toque-menus.js.
// ============================================================================
const N = 17;
const pad = { index: 0, id: 'Toque na tela', connected: true, mapping: 'standard', timestamp: 0, axes: [0, 0, 0, 0],
  buttons: Array.from({ length: N }, () => ({ pressed: false, touched: false, value: 0 })) };
const segurando = new Array(N).fill(0), fila = new Array(N).fill(0), resta = new Array(N).fill(0);
const avisos = [];

export const toque = {
  ligado: false, botoes: false, virado: false, principal: false, proibido: false, controle: false, pad,
  aoMudar(fn) { avisos.push(fn); },
  // Aperta e segura / solta um botão do controle virtual. passos = quanto dura, no mínimo, um toque curtíssimo.
  apertar(b, passos = 1) { segurando[b]++; fila[b] = Math.max(fila[b], passos); },
  largar(b) { segurando[b] = Math.max(0, segurando[b] - 1); },
  pulsar(b, passos = 1) { fila[b] = Math.max(fila[b], passos); },
  soltarTudo() { segurando.fill(0); fila.fill(0); resta.fill(0); pad.axes.fill(0); },
  // A entrada chama uma vez por passo: o que está apertado agora. Cada toque vale pelo menos um passo inteiro.
  passo() {
    for (let i = 0; i < N; i++) {
      const b = pad.buttons[i];
      if (resta[i] > 0) resta[i]--;
      else if (fila[i] > 0 && !b.pressed) { resta[i] = fila[i] - 1; fila[i] = 0; b.pressed = true; b.touched = true; b.value = 1; continue; }
      const s = resta[i] > 0 || (segurando[i] > 0 && !fila[i]) ;
      b.pressed = b.touched = s; b.value = s ? 1 : 0;
    }
    pad.timestamp++;
  },
  // Controle de verdade ligado: os botões da tela somem.
  comControle(sim) { if (sim !== toque.controle) { toque.controle = sim; atualizar(); } },
  // Descobriu tarde que é um Xbox (nome da placa de vídeo): desliga de vez.
  proibir() { toque.proibido = true; ligar(false); }
};

function atualizar() {
  const b = toque.ligado && !toque.controle, mudou = b !== toque.botoes;
  toque.botoes = b;
  if (mudou) toque.soltarTudo();
  for (const fn of avisos) fn();
}
function ligar(sim) { if (sim && toque.proibido) sim = false; if (sim === toque.ligado) return; toque.ligado = sim; atualizar(); }

const xbox = /xbox/i.test((navigator.userAgent || '') + ' ' + ((navigator.userAgentData && navigator.userAgentData.platform) || ''));
if (xbox) toque.proibido = true;
else {
  toque.principal = !!(window.matchMedia && matchMedia('(pointer: coarse)').matches);
  toque.ligado = toque.botoes = toque.principal;
  if (!toque.principal) {
    addEventListener('touchstart', (e) => { if (e.isTrusted) ligar(true); }, { capture: true, passive: true });
    addEventListener('keydown', () => ligar(false), true);
  }
}

// Posição do dedo -> tela lógica do jogo (0..W x 0..1080), também com o celular em pé (tela virada).
let canvas = null, larguraTela = () => 1920;
export function configurarTela(cv, largura) { canvas = cv; larguraTela = largura; }
export function pxPorCss() { return canvas ? 1080 / (canvas.offsetHeight || 1080) : 1; }   // px lógicos em 1 px CSS
export function posicaoNaTela(t) {
  const r = canvas.getBoundingClientRect(), W = larguraTela();
  if (toque.virado) return { x: (t.clientY - r.top) / r.height * W, y: (r.right - t.clientX) / r.width * 1080 };
  return { x: (t.clientX - r.left) / r.width * W, y: (t.clientY - r.top) / r.height * 1080 };
}
