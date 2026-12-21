// ============================================================================
// EQUIPAMENTOS (v0.11.0) — monta um veículo com as peças dos encaixes.
// Genérico: o motor não sabe o que cada peça faz. Duas espécies de peça:
//   ATIVO  = uma habilidade (mesmos tipos de src/engine/habilidades.js, ou os
//            efeitos do drone). Vai para ficha.habilidades[<habilidade do encaixe>].
//            niveis[n-1] = campos que mudam no nível n (valores finais).
//   MÓDULO = multiplica campos da ficha (somando com as melhorias, ver
//            aplicarMelhorias) ou liga um efeito do jogo (peca.efeito), com o
//            valor de valores[nível] (0 = recém-comprado).
// A ficha original nunca muda: tudo sai numa cópia.
// ============================================================================
import { copiarFicha } from './melhorias.js';

function definirCampo(obj, caminho, valor) {
  const partes = caminho.split('.');
  let o = obj;
  for (let i = 0; i < partes.length - 1; i++) {
    if (!o[partes[i]] || typeof o[partes[i]] !== 'object') o[partes[i]] = {};
    o = o[partes[i]];
  }
  o[partes[partes.length - 1]] = valor;
}

// Junta "por" em "base" (objetos dentro de objetos; listas e números trocam inteiros).
function mesclar(base, por) {
  for (const k of Object.keys(por)) {
    const v = por[k];
    if (v && typeof v === 'object' && !Array.isArray(v) && base[k] && typeof base[k] === 'object' && !Array.isArray(base[k])) mesclar(base[k], v);
    else base[k] = copiarFicha(v);
  }
  return base;
}

export const NIVEL_MAXIMO = 5;

function lerCampo(obj, caminho) {
  let o = obj;
  for (const p of caminho.split('.')) { if (!o || typeof o !== 'object') return undefined; o = o[p]; }
  return o;
}

// Habilidade de uma peça ativa no nível "nivel" (0 = base), com os ajustes do veículo.
// reforco (v0.12.0, opcional) = { 'efeito.curaPorSegundo': 1.2 }: multiplica, depois do nível,
// os campos que a habilidade tiver (o drone Abelha cura mais; a Coruja, menos).
export function habilidadeDaPeca(peca, nivel, ajuste, reforco) {
  const h = copiarFicha(peca.habilidade);
  if (ajuste) mesclar(h, ajuste);
  const nv = nivel > 0 && peca.niveis ? peca.niveis[Math.min(nivel, peca.niveis.length) - 1] : null;
  if (nv) for (const c of Object.keys(nv)) definirCampo(h, c, nv[c]);
  if (reforco) for (const c of Object.keys(reforco)) { const v = lerCampo(h, c); if (typeof v === 'number') definirCampo(h, c, v * reforco[c]); }
  h.id = peca.id;
  if (!h.icone) h.icone = peca.icone;
  return h;
}

// Valor de um módulo num nível (0 = recém-comprado).
export function valorModulo(peca, nivel) {
  const v = peca.valores || [];
  return v[Math.max(0, Math.min(nivel || 0, v.length - 1))];
}

// Número mostrado na garagem para a peça num nível: ativo = mostrar.valores[nível];
// módulo de campos = percentual (|fator - 1| x 100); módulo de efeito = valor x 100.
export function numeroPeca(peca, nivel) {
  if (peca.tipo === 'ativo') {
    const v = peca.mostrar && peca.mostrar.valores;
    return v ? v[Math.max(0, Math.min(nivel || 0, v.length - 1))] : 0;
  }
  const v = valorModulo(peca, nivel);
  return Math.round((peca.campos ? Math.abs(v - 1) : v) * 100);
}

// Poder que a peça soma quando equipada: ativo = poder[nível]; módulo = pesoPoder x percentual.
export function poderPeca(peca, nivel) {
  if (!peca) return 0;
  if (peca.tipo === 'ativo') return (peca.poder && peca.poder[Math.min(nivel || 0, peca.poder.length - 1)]) || 0;
  return (peca.pesoPoder || 0) * numeroPeca(peca, nivel);
}

// Monta o veículo: cópia da ficha com as habilidades dos encaixes ativos.
//   encaixes = lista de data/garagem.js (equipamentos.encaixes.tanque ou .drone)
//   escolha  = { lb: 'missil', rb: 'nitro', m1: 'casca', m2: null }
//   catalogo = fichas.equipamentos; niveis = { missil: 2, ... }
// Devolve { ficha, extras (para aplicarMelhorias), efeitos { nome: soma }, sinais [def], poder }.
export function montarEquipamentos(ficha, encaixes, escolha, catalogo, niveis) {
  const r = copiarFicha(ficha), aj = (ficha.equipamentos && ficha.equipamentos.ajustes) || {}, ref = ficha.equipamentos && ficha.equipamentos.reforco;
  r.habilidades = r.habilidades || {};
  const extras = [], efeitos = {}, sinais = [], pecas = [];
  let poder = 0;
  for (const e of encaixes) {
    const id = escolha && escolha[e.id], p = id && catalogo[id];
    if (!p) continue;
    const n = (niveis && niveis[id]) || 0;
    pecas.push(id);
    poder += poderPeca(p, n);
    if (e.tipo === 'ativo') { r.habilidades[e.habilidade] = habilidadeDaPeca(p, n, aj[id], ref); continue; }
    const v = valorModulo(p, n);
    if (p.campos) extras.push({ campos: p.campos, fator: v });
    if (p.efeito) efeitos[p.efeito] = (efeitos[p.efeito] || 0) + v;
    if (p.sinal) sinais.push(p.sinal);
  }
  r.equipado = pecas;
  return { ficha: r, extras, efeitos, sinais, poder };
}
