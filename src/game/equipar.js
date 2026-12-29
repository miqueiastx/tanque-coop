// ============================================================================
// FICHA MONTADA — junta fichas, progresso salvo e garagem: monta o tanque e o drone com as
// peças de fábrica (data/equipamentos/; "equipamentos.inicial" de cada ficha) e as melhorias, e
// calcula o Poder do conjunto. Usado pela partida e pela garagem (Poder antes/depois).
// v0.49.0: a tela Equipar saiu; peça avulsa, nível de peça e módulo não contam mais.
// ============================================================================
import { montarEquipamentos } from '../engine/equipamentos.js';
import { aplicarMelhorias, poderConjunto } from '../engine/melhorias.js';

// O que o save precisa saber (src/game/progresso-jogo.js). precos e extras: só para devolver os diamantes das peças avulsas de antes.
export function opcoesEquipamentos(f) {
  const precos = {}, iniciais = {}, armas = {}, origens = {}, ge = f.garagem.equipamentos;
  for (const id of f.garagem.tanques) { const a = f.veiculos[id].garagem.armas; if (a) armas[id] = a.slice(); }   // v0.38.0
  for (const id in f.armas) { const q = f.armas[id].loja; if (q && q.origem) origens[id] = q.origem; }   // v0.41.0: a arma vem com este tanque
  for (const id in f.equipamentos) precos[id] = { preco: f.equipamentos[id].preco || 0, custos: f.equipamentos[id].custos || ge.custosPadrao };
  for (const id of [...f.garagem.tanques, ...f.garagem.drones]) iniciais[id] = Object.values(((f.veiculos[id] || f.suportes[id]).equipamentos || {}).inicial || {});
  return { precos, extras: ge.segundoModulo, iniciais, armas, origens, drones: f.garagem.drones.slice(), tanques: f.garagem.tanques.slice(), nivelMaximo: 5 };
}

// v0.12.0: "dono" pode ser o id de um tanque, o id de um drone ou 'drone' (= o drone escolhido).
export function ehDrone(f, dono) { return dono === 'drone' || !!f.suportes[dono]; }
export function idDrone(f, pr, dono = 'drone') {
  if (dono !== 'drone') return dono;
  const id = pr ? pr.droneSelecionado : f.partida.drone;
  return f.suportes[id] ? id : f.partida.drone;
}
const idDono = (f, pr, dono) => ehDrone(f, dono) ? idDrone(f, pr, dono) : dono;

export function encaixesDe(f, dono) { return f.garagem.equipamentos.encaixes[ehDrone(f, dono) ? 'drone' : 'tanque']; }

// Peças em cada encaixe: sempre as de fábrica (v0.49.0).
export function escolhaDe(f, dono) {
  const ini = ((f.suportes[dono] || f.veiculos[dono]).equipamentos || {}).inicial || {}, r = {};
  for (const enc of encaixesDe(f, dono)) r[enc.id] = ini[enc.id] || null;
  return r;
}

// v0.38.0: o que está montado no desenho do tanque (src/engine/arte-tanque-pintado.js), pelos níveis comprados.
function montagemDe(ficha, nm, arma) {
  const q = ficha.visual.evolui, n = (k) => (nm && nm[q[k]]) || 0;
  return { arma: (arma && arma.loja && arma.loja.desenho) || 'canhao', nivel: n('arma'), blindagem: n('blindagem'), motor: n('motor'), lanca: n('lanca') };
}

// v0.41.0: multiplicador da arma no tanque de onde ela vem, ou 0 (arma sem origem, ou de outro tanque).
export function armaDaCasa(f, tanque, arma) { const w = f.armas[arma]; return w && w.loja && w.loja.origem === tanque ? f.garagem.armaDaCasa.dano : 0; }

// v0.57.0: o que está montado no Netuno: visual.pecas = { peça: [melhoria, nível a partir do qual ela aparece] }.
export function pecasDe(ficha, nm) { const r = {}, q = ficha.visual.pecas; for (const k in q) r[k] = ((nm && nm[q[k][0]]) || 0) >= q[k][1]; return r; }

const cache = new Map();
// Ficha pronta para a luta: peças de fábrica + melhorias. dono = id do tanque, id do drone ou 'drone' (o escolhido).
// Devolve { ficha, efeitos, sinais, poder }.
export function montar(f, pr, dono) {
  const id = idDono(f, pr, dono), base = ehDrone(f, dono) ? f.suportes[id] : f.veiculos[dono];
  const nm = pr ? pr.niveis(base.dentroDe || id) : null;   // v0.54.0: o copiloto usa os níveis do Netuno
  const arma = !ehDrone(f, id) && pr && pr.armaDe ? pr.armaDe(id) : null;   // v0.38.0: a arma escolhida na garagem
  const np0 = arma ? Math.max(pr.nivelPoderes(id), (nm && nm.dano) || 0) : 0;   // v0.38.1: os poderes usam a melhor arma que o jogador tem
  const chave = id + '|' + arma + '|' + np0 + '|' + JSON.stringify(nm || {});
  let r = cache.get(chave);
  if (!r) {
    const m = montarEquipamentos(base, encaixesDe(f, id), escolhaDe(f, id), f.equipamentos, {});
    r = { ficha: aplicarMelhorias(m.ficha, nm, m.extras, f.garagem.equipamentos.tetos), efeitos: m.efeitos, sinais: m.sinais, poder: m.poder };
    if (arma && f.armas[arma]) r.ficha.canhao.arma = arma;
    if (arma && np0 !== ((nm && nm.dano) || 0)) r.ficha.canhao.multiplicadorPoderes = aplicarMelhorias(m.ficha, { ...nm, dano: np0 }, m.extras, f.garagem.equipamentos.tetos).canhao.multiplicadorDano;
    // v0.41.0: arma no tanque de origem = mais dano, só no tiro básico (os poderes ficam com o número de antes)
    const c = r.ficha.canhao, casa = c && armaDaCasa(f, id, c.arma);
    if (casa) { c.multiplicadorPoderes = c.multiplicadorPoderes || c.multiplicadorDano || 1; c.multiplicadorDano = (c.multiplicadorDano || 1) * casa; }
    if (base.visual && base.visual.evolucao) Object.assign(r.ficha.visual, { evolucao: base.visual.evolucao, montagem: montagemDe(base, nm, f.armas[r.ficha.canhao.arma]) });
    if (base.visual && base.visual.robo3d) r.ficha.visual.montagem = montagemDe(base, nm, null);   // Titã 3D: as peças compradas aparecem na partida
    if (base.visual && base.visual.pecas) r.ficha.visual.montagem = pecasDe(base, nm);
    if (cache.size > 200) cache.clear();
    cache.set(chave, r);
  }
  return r;
}

// Poder do conjunto tanque + drone, com as melhorias.
// donoDrone: 'drone' (o escolhido) ou o id de um drone (a página dele na garagem).
export function poderTotal(f, pr, idTanque, donoDrone = 'drone') {
  const dr = f.veiculos[idTanque].tripulante || idDrone(f, pr, donoDrone);   // v0.54.0: no Netuno, o copiloto no lugar do drone
  return poderConjunto(f.veiculos[idTanque], pr ? pr.niveis(idTanque) : null, f.suportes[dr], pr ? pr.niveis(dr) : null,
    f.garagem.poder, montar(f, pr, idTanque).poder + montar(f, pr, dr).poder);
}
