// ============================================================================
// CACHES GRÁFICOS (motor, v0.18.1) — quem guarda desenho pronto em canvas avisa aqui
// como jogar fora. Se a placa de vídeo cai, os canvases guardados voltam VAZIOS (peças
// invisíveis): limparGraficos() esquece todos, e cada um é pintado de novo quando for usado.
//   aoLimparGraficos(fn)         cache de módulo (vale para sempre)
//   guardaGraficos(objeto)       objeto com esquecerGraficos() (não impede a coleta de lixo)
// ============================================================================
const funcoes = [];
let objetos = [];

export function aoLimparGraficos(fn) { funcoes.push(fn); }
export function guardaGraficos(o) { objetos.push(typeof WeakRef === 'function' ? new WeakRef(o) : { deref: () => o }); }

export function limparGraficos() {
  for (const fn of funcoes) fn();
  objetos = objetos.filter((r) => { const o = r.deref(); if (o) o.esquecerGraficos(); return !!o; });
}
