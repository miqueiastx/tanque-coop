// ============================================================================
// MELHORIAS (garagem): aplica os níveis comprados numa cópia da ficha.
// Genérico: o motor não sabe o que cada melhoria faz. Cada melhoria da ficha
// (bloco garagem.melhorias) diz QUAIS campos multiplicar e por quanto em cada
// nível:
//   campos: ['vida'] ou ['habilidades.lb.recarga', ...]  (caminhos dentro da ficha)
//   niveis: [1.1, 1.2, ...]   multiplicador TOTAL no nível 1, 2, ... (nível 0 = 1)
// A ficha original nunca é alterada: a partida usa a cópia.
// ============================================================================

// Cópia profunda simples (fichas são só objetos, listas, números e textos).
export function copiarFicha(obj) {
  if (Array.isArray(obj)) return obj.map(copiarFicha);
  if (obj && typeof obj === 'object') {
    const r = {};
    for (const k of Object.keys(obj)) r[k] = copiarFicha(obj[k]);
    return r;
  }
  return obj;
}

// Lê um campo por caminho ('canhao.multiplicadorDano'); undefined se não existir.
export function lerCampo(obj, caminho) {
  let o = obj;
  for (const p of caminho.split('.')) {
    if (!o || typeof o !== 'object') return undefined;
    o = o[p];
  }
  return o;
}

function multiplicarCampo(obj, caminho, k) {
  const partes = caminho.split('.');
  let o = obj;
  for (let i = 0; i < partes.length - 1; i++) {
    o = o && o[partes[i]];
    if (!o || typeof o !== 'object') return;
  }
  const ult = partes[partes.length - 1];
  if (typeof o[ult] === 'number') o[ult] = Math.round(o[ult] * k * 1e6) / 1e6;   // sem 110.00000000000001
}

// Multiplicador de uma melhoria num nível (0 = sem melhoria).
export function fatorMelhoria(def, nivel) {
  if (!def || !nivel) return 1;
  return def.niveis[Math.min(nivel, def.niveis.length) - 1];
}

// Percentual mostrado na tela ("+10%", "-7%"): diferença do multiplicador para 1.
export function percentualMelhoria(def, nivel) {
  return Math.round(Math.abs(fatorMelhoria(def, nivel) - 1) * 100);
}

// Cópia da ficha com todas as melhorias aplicadas. niveis = { vida: 2, dano: 0, ... }.
export function aplicarMelhorias(ficha, niveis) {
  const g = ficha.garagem;
  const r = copiarFicha(ficha);
  if (!g || !g.melhorias || !niveis) return r;
  for (const [id, def] of Object.entries(g.melhorias)) {
    const k = fatorMelhoria(def, niveis[id] || 0);
    if (k === 1) continue;
    for (const c of def.campos) multiplicarCampo(r, c, k);
  }
  return r;
}

// Valor de um atributo para as barras da garagem (0 a escala): o valor base da
// ficha (garagem.atributos) vezes as melhorias ligadas àquele atributo.
export function atributoComMelhorias(ficha, atributo, niveis) {
  const g = ficha.garagem;
  if (!g || !g.atributos) return 0;
  let v = g.atributos[atributo] || 0;
  for (const [id, def] of Object.entries(g.melhorias || {})) {
    if (def.atributo === atributo) v *= fatorMelhoria(def, (niveis && niveis[id]) || 0);
  }
  return v;
}
