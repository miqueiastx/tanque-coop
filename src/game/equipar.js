// ============================================================================
// EQUIPAR (v0.11.0) — junta fichas, progresso salvo e garagem: monta o tanque e o
// drone com as peças dos encaixes e as melhorias, e calcula o Poder do conjunto.
// Usado pela partida (fichas da luta) e pela garagem (Poder antes/depois, barras).
// As peças: data/equipamentos/; os encaixes: data/garagem.js (equipamentos.encaixes).
// ============================================================================
import { montarEquipamentos } from '../engine/equipamentos.js';
import { aplicarMelhorias, poderConjunto } from '../engine/melhorias.js';

// O que o save precisa saber para conferir os equipamentos (src/game/progresso-jogo.js).
export function opcoesEquipamentos(f) {
  const pecas = {}, iniciais = {}, bloqueadas = {}, armas = {}, origens = {};
  for (const id of f.garagem.tanques) { const a = f.veiculos[id].garagem.armas; if (a) armas[id] = a.slice(); }   // v0.38.0
  for (const id in f.armas) { const q = f.armas[id].loja; if (q && q.origem) origens[id] = q.origem; }   // v0.41.0: a arma vem com este tanque
  for (const id in f.equipamentos) pecas[id] = { tipo: f.equipamentos[id].tipo, para: f.equipamentos[id].para };
  for (const id of f.garagem.tanques) iniciais[id] = (f.veiculos[id].equipamentos && f.veiculos[id].equipamentos.inicial) || {};
  for (const id of f.garagem.tanques) { const e = f.veiculos[id].equipamentos; if (e && e.bloqueadas) bloqueadas[id] = e.bloqueadas; }   // v0.28.0
  for (const id of f.garagem.drones) { const dr = f.suportes[id]; iniciais[id] = (dr.equipamentos && dr.equipamentos.inicial) || {}; }
  return { pecas, iniciais, bloqueadas, armas, origens, drones: f.garagem.drones.slice(), tanques: f.garagem.tanques.slice(), encaixes: f.garagem.equipamentos.encaixes, nivelMaximo: 5 };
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

// Peças em cada encaixe: as do save, ou as que vêm com o veículo (sem save).
export function escolhaDe(f, pr, dono) {
  if (pr) {
    const e = pr.encaixes(dono);
    if (Object.keys(e).length) return e;
  }
  const ficha = ehDrone(f, dono) ? f.suportes[idDrone(f, pr, dono)] : f.veiculos[dono];
  const r = {};
  for (const enc of encaixesDe(f, dono)) r[enc.id] = (ficha.equipamentos && ficha.equipamentos.inicial && ficha.equipamentos.inicial[enc.id]) || null;
  return r;
}

// v0.38.0: o que está montado no desenho do tanque (src/engine/arte-tanque-pintado.js), pelos níveis comprados.
function montagemDe(ficha, nm, arma) {
  const q = ficha.visual.evolui, n = (k) => (nm && nm[q[k]]) || 0;
  return { arma: (arma && arma.loja && arma.loja.desenho) || 'canhao', nivel: n('arma'), blindagem: n('blindagem'), motor: n('motor'), lanca: n('lanca') };
}

// v0.41.0: multiplicador da arma no tanque de onde ela vem, ou 0 (arma sem origem, ou de outro tanque).
export function armaDaCasa(f, tanque, arma) { const w = f.armas[arma]; return w && w.loja && w.loja.origem === tanque ? f.garagem.armaDaCasa.dano : 0; }

const cache = new Map();
// Ficha pronta para a luta: peças dos encaixes + melhorias + módulos (somados).
//   dono = id do tanque, id do drone ou 'drone' (o escolhido); escolha/niveisPecas (opcionais) trocam o que está salvo
//   (a garagem usa para mostrar o "depois"). Devolve { ficha, efeitos, sinais, poder }.
export function montar(f, pr, dono, escolha, niveisPecas) {
  const id = idDono(f, pr, dono), base = ehDrone(f, dono) ? f.suportes[id] : f.veiculos[dono];
  const esc = escolha || escolhaDe(f, pr, id), np = niveisPecas || (pr ? pr.equipamentos.niveis : {});
  const nm = pr ? pr.niveis(id) : null;
  const arma = !ehDrone(f, id) && pr && pr.armaDe ? pr.armaDe(id) : null;   // v0.38.0: a arma escolhida na garagem
  const np0 = arma ? Math.max(pr.nivelPoderes(id), (nm && nm.dano) || 0) : 0;   // v0.38.1: os poderes usam a melhor arma que o jogador tem
  const chave = id + '|' + arma + '|' + np0 + '|' + JSON.stringify(esc) + '|' + JSON.stringify(np) + '|' + JSON.stringify(nm || {});
  let r = cache.get(chave);
  if (!r) {
    const m = montarEquipamentos(base, encaixesDe(f, id), esc, f.equipamentos, np);
    r = { ficha: aplicarMelhorias(m.ficha, nm, m.extras, f.garagem.equipamentos.tetos), efeitos: m.efeitos, sinais: m.sinais, poder: m.poder };
    if (arma && f.armas[arma]) r.ficha.canhao.arma = arma;
    if (arma && np0 !== ((nm && nm.dano) || 0)) r.ficha.canhao.multiplicadorPoderes = aplicarMelhorias(m.ficha, { ...nm, dano: np0 }, m.extras, f.garagem.equipamentos.tetos).canhao.multiplicadorDano;
    // v0.41.0: arma no tanque de origem = mais dano, só no tiro básico (os poderes ficam com o número de antes)
    const c = r.ficha.canhao, casa = c && armaDaCasa(f, id, c.arma);
    if (casa) { c.multiplicadorPoderes = c.multiplicadorPoderes || c.multiplicadorDano || 1; c.multiplicadorDano = (c.multiplicadorDano || 1) * casa; }
    if (base.visual && base.visual.evolucao) Object.assign(r.ficha.visual, { evolucao: base.visual.evolucao, montagem: montagemDe(base, nm, f.armas[r.ficha.canhao.arma]) });
    if (base.visual && base.visual.robo3d) r.ficha.visual.montagem = montagemDe(base, nm, null);   // Titã 3D: as peças compradas aparecem na partida
    if (cache.size > 200) cache.clear();
    cache.set(chave, r);
  }
  return r;
}

// Poder do conjunto tanque + drone, com melhorias e peças equipadas.
// trocar (opcional) = { dono, escolha, niveis } para calcular o "depois" de uma troca.
// dono do drone: 'drone' (o escolhido) ou o id de um drone (a página dele na garagem).
export function poderTotal(f, pr, idTanque, trocar, donoDrone = 'drone') {
  const dr = idDrone(f, pr, donoDrone);
  const t = trocar && trocar.dono === idTanque ? trocar : null, d = trocar && ehDrone(f, trocar.dono) && idDrone(f, pr, trocar.dono) === dr ? trocar : null;
  const mt = montar(f, pr, idTanque, t && t.escolha, trocar && trocar.niveis);
  const md = montar(f, pr, dr, d && d.escolha, trocar && trocar.niveis);
  return poderConjunto(f.veiculos[idTanque], pr ? pr.niveis(idTanque) : null, f.suportes[dr], pr ? pr.niveis(dr) : null,
    f.garagem.poder, mt.poder + md.poder);
}
