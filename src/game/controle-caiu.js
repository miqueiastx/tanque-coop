// ============================================================================
// CONTROLE DESLIGADO (v0.41.0) — o controle de alguém apagou no meio da partida: ela pausa e mostra quem caiu e como
// continuar. p.caiu = { j } (0 = Jogador 1, tanque; 1 = Jogador 2, drone) só existe enquanto o aviso está na tela,
// sempre com p.estado === 'pausa'. Religou: vira a pausa de sempre. Textos em data/textos.js, "controleCaiu".
// ============================================================================
import { toque } from '../engine/toque.js';
import { TECLADO } from '../engine/entrada.js';

const ESPERA = 0.3;   // segundos sem controle antes de pausar (um piscar do navegador não conta)
let sumido = [0, 0];

export function controleCaiu(p, j) {
  if (p.estado !== 'jogando' || p.semControle) return;
  sumido = [0, 0];
  p.pausar(); p.caiu = { j, dupla: j === 1 || p.entrada.vagaAtiva(1) };
  p.sons.interface('menuNavegar');
}
// Durante a partida: alguma vaga ficou sem o controle dela? (no celular, quem avisa é o modo toque: src/main.js)
export function vigiarControles(p, dt) {
  for (let j = 0; j < 2; j++) {
    const caiu = typeof p.entrada.vaga(j) === 'number' && !p.entrada.vagaAtiva(j);
    sumido[j] = caiu ? sumido[j] + dt : 0;
    if (sumido[j] >= ESPERA) { controleCaiu(p, j); return; }
  }
}
// Como dá para continuar agora, sem religar? null = só religando (Xbox com um controle só).
export function saidaDoAviso(p) {
  const e = p.entrada;
  if (p.caiu.j === 1) return 'semDrone';
  if (toque.botoes) return 'toque';
  if (e.vagaAtiva(1)) return 'outro';
  return toque.proibido || toque.ligado ? null : 'teclado';
}
export function atualizarControleCaiu(p) {
  const e = p.entrada, j = p.caiu.j;
  // o mesmo controle voltou, ou outro sem dono apertou A: fica com a vaga, e a pausa normal espera a pessoa
  const novo = e.controleLivreApertou('confirmar');
  if (novo !== null && !toque.botoes) e.ocupar(j, novo);
  if (e.vagaAtiva(j) && !(j === 0 && toque.botoes)) { p.caiu = null; p.sons.interface('entrouLobby'); return; }
  const s = saidaDoAviso(p);
  const sim = s === 'semDrone' ? e.vagaApertou(0, 'confirmar') : s === 'toque' ? e.vagaApertou(0, 'confirmar') : s === 'outro' ? e.vagaApertou(1, 'confirmar') : s === 'teclado' && e.tecladoApertou(0, 'entrar');
  if (!sim) return;
  p.menus.acionar(p, 'caiu', () => {
    if (s === 'semDrone') e.desocupar(1);
    else if (s === 'outro') { e.ocupar(0, e.vaga(1)); e.desocupar(1); }
    else if (s === 'teclado') e.ocupar(0, TECLADO);
    p.caiu = null; p.estado = 'jogando';
  });
}
export function desenharControleCaiu(ctx, telas, p, W) {
  const c = telas.u.controleCaiu, P = c.painel, ui = telas.ui, t = telas.t.controleCaiu, x = W / 2 - P.w / 2, s = saidaDoAviso(p), cor = telas.e.paleta.contorno;
  ui.painel(ctx, x, P.y, P.w, P.h);
  ui.faixa(ctx, t.titulo, W / 2, P.y + 4, 64, 'vermelho');
  ui.icone(ctx, 'controle', W / 2, P.y + 140, 62, { cor });
  let y = P.y + (p.caiu.dupla ? 244 : 268) + (s ? 0 : 60);
  if (p.caiu.dupla) { ui.texto(ctx, (p.tanque.voa ? t.jogadorVoo : t.jogador)[p.caiu.j], W / 2, y, 54, { cor, contorno: null }); y += 70; }
  ui.texto(ctx, t.religar, W / 2, y, 46, { cor, contorno: null });
  if (!s) { if (toque.proibido) ui.texto(ctx, t.xbox, W / 2, y + 84, 40, { cor, contorno: null }); return; }
  const by = P.y + P.h - c.botao.h / 2 - 44;
  ui.zonaBotao(W / 2, by, c.botao.w, c.botao.h, { foco: true, escolher: () => {} });
  ui.botao(ctx, 'caiu', W / 2, by, c.botao.w, c.botao.h, { icone: 'jogar', cor: 'verde', foco: true, texto: t[s] });
  if (!ui.dedo && s !== 'teclado') ui.dicas(ctx, [['A', telas.t.dicas.continuar]], W);
}
