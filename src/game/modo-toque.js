// ============================================================================
// MODO TOQUE (v0.40.0) — liga os dedos ao jogo: ouve a tela, manda cada dedo para a partida
// (toque-partida.js) e troca tamanhos, câmera e textos das fichas enquanto os botões da tela valem.
// A troca é desfeita quando um controle de verdade é ligado: aí o jogo fica como na TV.
// ============================================================================
import { toque, posicaoNaTela } from '../engine/toque.js';

// Põe os valores de "novo" por cima de "ficha" (entrando nos blocos) e anota como desfazer.
function sobrepor(ficha, novo, volta) {
  for (const k in novo) {
    const v = novo[k];
    if (v && typeof v === 'object' && !Array.isArray(v) && ficha[k] && typeof ficha[k] === 'object') sobrepor(ficha[k], v, volta);
    else { const tinha = k in ficha, antes = ficha[k]; volta.push(() => { if (tinha) ficha[k] = antes; else delete ficha[k]; }); ficha[k] = v; }
  }
}

let volta = null;
export function trocarFichas(f) {
  if (!!volta === toque.botoes) return false;
  if (volta) { while (volta.length) volta.pop()(); volta = null; return true; }
  volta = [];
  const c = f.toque.camera;
  sobrepor(f.ajustes.hud, f.toque.hud, volta);
  sobrepor(f.ajustes.camera, { posicaoVertical: c.posicaoVertical, manterNaTela: { margemEsquerda: c.margemEsquerda } }, volta);
  sobrepor(f.textos, f.textos.toque, volta);
  sobrepor(f.ui, f.toque.ui, volta);
  sobrepor(f.garagem, f.toque.garagem, volta);
  // textos das fichas que citam os botões do controle (LB, RB, Y): entram os nomes dos botões da tela
  trocarTextos([f.veiculos, f.equipamentos, f.garagem.equipamentos], f.textos.toqueTroca.map(([de, para]) => [new RegExp(de, 'g'), para]), volta);
  return true;
}
function trocarTextos(alvo, trocas, volta) {
  for (const k in alvo) {
    const v = alvo[k];
    if (v && typeof v === 'object') trocarTextos(v, trocas, volta);
    else if (typeof v === 'string') {
      let s = v;
      for (const [de, para] of trocas) s = s.replace(de, para);
      if (s !== v) { alvo[k] = s; volta.push(() => { alvo[k] = v; }); }
    }
  }
}
// Os desenhos prontos têm os tamanhos e textos de antes: jogados fora.
export function usarDedo(p) {
  const T = p.hud.telas, ui = T.ui;
  ui.dedo = toque.botoes; ui.minimo = toque.botoes ? p.f.toque.hud.textoMinimo : 0; ui.zonas = [];
  ui.soltar(); T.listaAquecer = null; T.aquecido = false; for (const o of [p.menus.garagem.oficina2d, p.menus.garagem.oficina3d]) if (o) o.chaveFaixa = null;
  p.dedos.dedo = null;
}

export function criarDedos(p) {
  const onde = (t) => posicaoNaTela(t);
  usarDedo(p);
  function inicio(e) {
    if (!toque.botoes) return;
    // dedo que sumiu sem avisar (o aparelho pode engolir o "soltou"): solta o que ele segurava
    const vivos = new Set(Array.from(e.touches, (t) => t.identifier));
    for (const id of [...p.toque.dedos.keys()]) if (!vivos.has(id) && !p.toque.dedos.get(id).solto) p.toque.acabou(id, true);
    if (p.dedos.dedo && !vivos.has(p.dedos.dedo.id)) p.dedos.dedo = null;
    for (const t of e.changedTouches) { const q = onde(t); if (p.toque.vale()) p.toque.comecou(t.identifier, q.x, q.y); else if (p.dedos.vale()) p.dedos.comecou(t.identifier, q.x, q.y); }
    if (e.cancelable) e.preventDefault();   // a página já está rolando: o navegador não deixa mais, e avisava erro
  }
  function move(e) {
    if (!toque.botoes) return;
    for (const t of e.changedTouches) { const q = onde(t); p.toque.moveu(t.identifier, q.x, q.y); p.dedos.moveu(t.identifier, q.x, q.y); }
    if (e.cancelable) e.preventDefault();
  }
  function fim(e) {
    if (e.type === 'touchend') { if (toque.principal && toque.ligado) p.tela.pedirCheia(); saiu(false); }
    if (!toque.botoes) return;
    for (const t of e.changedTouches) { const q = onde(t); p.toque.moveu(t.identifier, q.x, q.y); p.toque.acabou(t.identifier, e.type === 'touchcancel'); p.dedos.acabou(t.identifier, e.type === 'touchcancel'); }
  }
  // Saiu do jogo ou chegou uma ligação: pausa e fica mudo. Voltou: o som volta, a pausa fica.
  let fora = false;
  function saiu(sim) {
    if (sim === fora || (sim && !toque.ligado)) return;
    fora = sim;
    if (sim) { p.toque.soltar(); p.dedos.dedo = null; p.pausar(); }
    p.sons.silenciar(sim);
  }
  const op = { passive: false };
  addEventListener('touchstart', inicio, op); addEventListener('touchmove', move, op);
  addEventListener('touchend', fim, op); addEventListener('touchcancel', fim, op);
  // sem menu de "segurar", e nada fica preso quando a página perde o foco
  addEventListener('contextmenu', (e) => { if (toque.ligado && e.cancelable) e.preventDefault(); });
  addEventListener('blur', () => saiu(true)); addEventListener('focus', () => saiu(document.hidden));
  addEventListener('pagehide', () => saiu(true)); addEventListener('pageshow', () => saiu(document.hidden));
  document.addEventListener('visibilitychange', () => saiu(document.hidden));
}
