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
  const pecas = {}, iniciais = {};
  for (const id in f.equipamentos) pecas[id] = { tipo: f.equipamentos[id].tipo, para: f.equipamentos[id].para };
  for (const id of f.garagem.tanques) iniciais[id] = (f.veiculos[id].equipamentos && f.veiculos[id].equipamentos.inicial) || {};
  const dr = f.suportes[f.garagem.drone];
  iniciais.drone = (dr.equipamentos && dr.equipamentos.inicial) || {};
  return { pecas, iniciais, encaixes: f.garagem.equipamentos.encaixes, nivelMaximo: 5 };
}

export function encaixesDe(f, dono) { return f.garagem.equipamentos.encaixes[dono === 'drone' ? 'drone' : 'tanque']; }

// Peças em cada encaixe: as do save, ou as que vêm com o veículo (sem save).
export function escolhaDe(f, pr, dono) {
  if (pr) {
    const e = pr.encaixes(dono);
    if (Object.keys(e).length) return e;
  }
  const ficha = dono === 'drone' ? f.suportes[f.garagem.drone] : f.veiculos[dono];
  const r = {};
  for (const enc of encaixesDe(f, dono)) r[enc.id] = (ficha.equipamentos && ficha.equipamentos.inicial && ficha.equipamentos.inicial[enc.id]) || null;
  return r;
}

const cache = new Map();
// Ficha pronta para a luta: peças dos encaixes + melhorias + módulos (somados).
//   dono = id do tanque ou 'drone'; escolha/niveisPecas (opcionais) trocam o que está salvo
//   (a garagem usa para mostrar o "depois"). Devolve { ficha, efeitos, sinais, poder }.
export function montar(f, pr, dono, escolha, niveisPecas) {
  const drone = dono === 'drone', base = drone ? f.suportes[f.garagem.drone] : f.veiculos[dono];
  const esc = escolha || escolhaDe(f, pr, dono), np = niveisPecas || (pr ? pr.equipamentos.niveis : {});
  const nm = pr ? pr.niveis(drone ? null : dono) : null;
  const chave = dono + '|' + JSON.stringify(esc) + '|' + JSON.stringify(np) + '|' + JSON.stringify(nm || {});
  let r = cache.get(chave);
  if (!r) {
    const m = montarEquipamentos(base, encaixesDe(f, dono), esc, f.equipamentos, np);
    r = { ficha: aplicarMelhorias(m.ficha, nm, m.extras, f.garagem.equipamentos.tetos), efeitos: m.efeitos, sinais: m.sinais, poder: m.poder };
    if (cache.size > 200) cache.clear();
    cache.set(chave, r);
  }
  return r;
}

// Poder do conjunto tanque + drone, com melhorias e peças equipadas.
// trocar (opcional) = { dono, escolha, niveis } para calcular o "depois" de uma troca.
export function poderTotal(f, pr, idTanque, trocar) {
  const t = trocar && trocar.dono === idTanque ? trocar : null, d = trocar && trocar.dono === 'drone' ? trocar : null;
  const mt = montar(f, pr, idTanque, t && t.escolha, trocar && trocar.niveis);
  const md = montar(f, pr, 'drone', d && d.escolha, trocar && trocar.niveis);
  return poderConjunto(f.veiculos[idTanque], pr ? pr.niveis(idTanque) : null, f.suportes[f.garagem.drone], pr ? pr.niveis(null) : null,
    f.garagem.poder, mt.poder + md.poder);
}
