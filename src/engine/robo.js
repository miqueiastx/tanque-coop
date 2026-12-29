// ============================================================================
// ROBÔ DO JOGADOR (motor, v0.42.0). O boneco é 3D, mas o jogo só desenha figuras prontas, feitas uma vez por visual
// (robo-obra.js manda fazer; robo-gerar.js faz). Este arquivo guarda as do visual atual e sabe desenhá-las:
//   de lado, na escotilha (pintarRobo), no sistema de px do desenho dos tanques: cabeça em (302, 363), borda da escotilha em 735;
//   de corpo inteiro, de frente (pintarCorpo).
// O robô marfim de sempre já vem em fotos (assets/robo/padrao*): não espera o 3D e fica onde não há WebGL.
// Um VISUAL é { cabeca, corCabeca, olho, luz, pad, cor, ades, corAdes, costas, corCostas }: ids de data/robo.js; as cores
// das peças são a posição na lista "cores" delas.
// ============================================================================
import { aoLimparGraficos } from './graficos.js';
import { QUADROS_LADO, POSES, CAIXA_CORPO } from './robo-gerar.js';
import { fazerFiguras, soltarFigura, obrasPausadas } from './robo-obra.js';
import { tem3d } from './tem-3d.js';

export const BASE_ROBO = 735;
let F = null, atual = null, versao = 0, fig = null, obra = null, medida = () => 1, desistiu = null;
// Campo do visual com a cor de cada peça que tem cores próprias.
export const COR_DE = { cabeca: 'corCabeca', ades: 'corAdes', costas: 'corCostas' };

export function configurarRobo(ficha, tamanho) { F = ficha; atual = visualPadrao(); if (tamanho) medida = tamanho; }
export function visualPadrao() { const r = {}; for (const k in F.opcoes) { r[k] = F.opcoes[k][0].id; if (COR_DE[k]) r[COR_DE[k]] = 0; } return r; }
export function opcaoRobo(campo, id) { return F.opcoes[campo].find((o) => o.id === id) || F.opcoes[campo][0]; }
const CAMPOS = ['cabeca', 'corCabeca', 'olho', 'luz', 'pad', 'cor', 'ades', 'corAdes', 'costas', 'corCostas'];
export const chaveVisual = (v) => CAMPOS.map((k) => v[k] ?? 0).join('.');

// O visual e as listas como o modelo 3D entende (posições e nomes dele).
const nome = (campo, id) => { const o = opcaoRobo(campo, id); return o.modelo || o.id; };
const lugar = (campo, id) => Math.max(0, F.opcoes[campo].findIndex((o) => o.id === id));
export function fichaVisual(v) { return { ...v, cabeca: nome('cabeca', v.cabeca), olho: nome('olho', v.olho), pad: nome('pad', v.pad), ades: nome('ades', v.ades), costas: nome('costas', v.costas), luz: lugar('luz', v.luz), cor: lugar('cor', v.cor) }; }
export function listasRobo() {
  const O = F.opcoes, peca = (l) => l.map((o) => [o.modelo || o.id, o.nome, o.preco, o.cores || null]), cor = (l) => l.map((o) => [o.nome, o.cor]);
  return { CABECA: peca(O.cabeca), COSTAS: peca(O.costas), ADES: peca(O.ades), CORES: cor(O.cor), LUZES: cor(O.luz), V_: [...O.ades.find((o) => o.cores).cores] };
}
export function mandarFazer(v, quais, aMao) {
  const k = medida(), q = {};
  for (const n of quais) q[n] = Math.max(0.2, F.figuras[n] * k);
  return fazerFiguras({ v: fichaVisual(v), listas: listasRobo(), quais: q }, F.figuras.espera, aMao);
}

// O visual que todos os desenhos usam (o do progresso salvo). versaoRobo muda quando ele chega pronto.
export function usarVisual(v) { atual = { ...visualPadrao(), ...v }; }
export const visualRobo = () => atual;
export const versaoRobo = () => versao;
const padrao = () => chaveVisual(atual) === chaveVisual(visualPadrao());

// Faz (ou espera) as figuras do visual atual. Pode chamar à vontade: só trabalha quando elas faltam.
// aMao: ao sair da oficina, onde o 3D é desligado (Xbox): faz as figuras ali mesmo, uma vez, e elas ficam guardadas no aparelho.
export function pedirFiguras(aMao) {
  if (!F) return Promise.resolve();
  const chave = chaveVisual(atual);
  if (fig && fig.chave === chave && !(aMao && fig.reserva)) { if (aMao) outras(); return Promise.resolve(); }
  if (obra && obra.chave === chave) return obra.fim;
  if (obra && obra.parar) obra.parar();
  const esta = obra = { chave };
  desistiu = null;
  const guardar = (r, reserva) => {
    if (obra !== esta) { if (r && !reserva) for (const k in r) soltarFigura(r[k]); return; }
    obra = null; if (!r) return;
    const velha = fig; fig = { chave, lado: r.lado, corpo: r.corpo, reserva }; versao++;
    if (velha && !velha.arquivo) { soltarFigura(velha.lado); soltarFigura(velha.corpo); }
    fig.arquivo = !!r.arquivo;
  };
  const peloModelo = () => {
    const o = mandarFazer(atual, ['lado', 'corpo'], aMao); esta.parar = o.parar;
    return o.pronto.then((r) => { if (r) { guardar(r, false); if (aMao) outras(); } else if (aMao && o.parado && !obrasPausadas()) { guardar(null); conferir = true; } else if (o.parado || obrasPausadas()) guardar(null); else return fotosPadrao().then((p) => { if (!p) desistiu = chave; guardar(p, true); }); });
  };
  if (padrao()) return (esta.fim = fotosPadrao().then((r) => { if (r) guardar(r, false); else if (obra === esta) return peloModelo(); }));
  return (esta.fim = peloModelo());
}
// As fotos do robô de sempre (uma vez só). null = não carregaram.
let fotos = null;
export function fotosPadrao(voltas) {
  const foto = (u) => new Promise((ok, nao) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => nao(new Error(u)); i.src = u; });
  if (!fotos) {
    const p = fotos = fetch(F.padrao.ficha).then((r) => { if (!r.ok) throw new Error(F.padrao.ficha); return r.json(); })
      .then((j) => Promise.all([foto(F.padrao.lado), foto(F.padrao.corpo)]).then(([a, b]) => ({ arquivo: true, ficha: j, lado: { ...j.lado, canvas: a }, corpo: { ...j.corpo, canvas: b } })))
      .catch((e) => { console.warn('Robô sem fotos: ' + e); if (fotos === p) fotos = null; return null; });
  }
  if (!voltas) return fotos;
  return fotos.then((r) => r && (r.voltas || foto(F.padrao.voltas).then((i) => (r.voltas = { ...r.ficha.voltas, canvas: i })))).catch(() => null);
}
// Sem 3D fora da oficina (Xbox): o mapa e a viagem também são feitos ao sair dela. O que já está guardado no aparelho não é refeito;
// se a luta interrompeu, a próxima saída da oficina termina.
let conferir = true;   // na primeira visita à garagem, e depois de uma que parou no meio
function outras() { if (!tem3d) for (const k of ['mapa', 'giro']) { const o = mandarFazer(atual, [k], true); o.pronto.then((q) => { if (q) aoGuardar(k); else if (o.parado) conferir = true; }); } }
// Chamada com a garagem aberta (só sem 3D): faz o que ficou faltando do robô do jogador.
export function terminarRobo() { if (tem3d || !F || obra || padrao() || !(conferir || semModelo3d())) return; conferir = false; pedirFiguras(true); }
// As figuras do mapa e da viagem ficaram prontas depois que alguém já tinha desistido delas: avisa.
const ouvintes = [];
export function quandoGuardar(fn) { ouvintes.push(fn); }
function aoGuardar(k) { for (const fn of ouvintes) fn(k); }
export const roboPronto = () => !!fig;
// Para as telas de espera: o robô certo já está pronto (ou não vai chegar).
export const roboChegou = () => { if (F && !obra && desistiu !== chaveVisual(atual)) pedirFiguras(); return { pronta: !F || !obra }; };
export const semModelo3d = () => !!fig && fig.reserva === true;

// ------------------------------------------------------------ desenhar
// O quadro de lado mais parecido com o pedido (robo-gerar.js, QUADROS_LADO).
function quadroLado(olhar, olhos) {
  let i = QUADROS_LADO.findIndex((q) => q[0] === olhar && q[1] === olhos);
  if (i < 0) i = QUADROS_LADO.findIndex((q) => q[0] === olhar);
  return Math.max(0, i);
}
// Caixa do busto, em px do desenho.
export const caixaRobo = () => fig && { x: fig.lado.x, y: fig.lado.y, w: fig.lado.larg / fig.lado.escala, h: fig.lado.alt / fig.lado.escala };
export function pintarRobo(g, olhar = 0, olhos = 'aberto') {
  const f = fig.lado, i = quadroLado(olhar, olhos);
  g.imageSmoothingQuality = 'high';
  g.drawImage(f.canvas, i % f.colunas * f.larg, Math.floor(i / f.colunas) * f.alt, f.larg, f.alt, f.x, f.y, f.larg / f.escala, f.alt / f.escala);
}
// De corpo inteiro, em px do desenho de frente (100 por unidade): chão em y 0, meio em x 0. pose: normal, feliz ou triste.
export { CAIXA_CORPO };
export function pintarCorpo(g, pose = 'normal') {
  const f = fig.corpo, C = CAIXA_CORPO;
  g.imageSmoothingQuality = 'high';
  g.drawImage(f.canvas, Math.max(0, POSES.indexOf(pose)) * f.larg, 0, f.larg, f.alt, C.x, C.y, C.w, C.h);
}
// Onde o busto do robô fica na pintura deste veículo ({ escala, x, y }), ou null: aí vale o piloto da pintura.
export function pilotoDe(id) { return (F && F.piloto && F.piloto[id] && fig && F.piloto[id]) || null; }
export const memoriaRobo = () => (fig ? [fig.lado, fig.corpo].reduce((s, f) => s + f.canvas.width * f.canvas.height * 4, 0) : 0);
// A placa de vídeo reiniciou: as figuras feitas se perderam.
aoLimparGraficos(() => { if (!F || !fig || fig.arquivo) return; if (fig.lado.canvas instanceof HTMLImageElement) { versao++; return; } fig = null; versao++; pedirFiguras(); });
