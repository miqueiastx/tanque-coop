// ============================================================================
// FIGURAS DO ROBÔ GUARDADAS NO APARELHO (v0.46.1): feitas uma vez, valem para as próximas aberturas (IndexedDB, em PNG).
// Voltam como <img>, que sobrevive quando a placa de vídeo perde os desenhos guardados. Sem banco: devolve null e segue o jogo.
//   VERSAO muda quando o modelo 3D ou o corte das figuras mudar. LIMITE = quantos conjuntos ficam guardados (os do Titã contam à parte:
//   cada melhoria comprada faz um, e não podem empurrar para fora os do robô).
// ============================================================================
const NOME = 'steel-fauna-robo', VERSAO = 1, LIMITE = 24, DO_TITA = 3;
let banco = null;
const abrir = () => banco || (banco = new Promise((ok) => {
  try {
    const q = indexedDB.open(NOME, 1);
    q.onupgradeneeded = () => q.result.createObjectStore('figuras');
    q.onsuccess = () => ok(q.result); q.onerror = q.onblocked = () => ok(null);
  } catch (e) { ok(null); }
}));
const pedir = (q) => new Promise((ok, nao) => { q.onsuccess = () => ok(q.result); q.onerror = () => nao(q.error); });
const chaveDe = (pedido) => VERSAO + '|' + JSON.stringify(pedido);
const tipo = (k) => (/"quais":\{"(tita|vitrineTita)"/.exec(k) || [])[1] || '';
// O progresso foi apagado: as figuras também.
export async function limparGuardadas() { try { const b = await abrir(); if (b) await pedir(b.transaction('figuras', 'readwrite').objectStore('figuras').clear()); } catch (e) { /* sem banco: nada guardado */ } }
async function montar(l) {
  const r = {};
  for (const k in l) {
    const img = new Image(), url = URL.createObjectURL(l[k].png);
    try { img.src = url; await img.decode(); } finally { URL.revokeObjectURL(url); }
    r[k] = { ...l[k].ficha, canvas: img };
  }
  return r;
}
export async function lerGuardadas(pedido) {
  try { const b = await abrir(), l = b && await pedir(b.transaction('figuras').objectStore('figuras').get(chaveDe(pedido))); return l ? await montar(l.figuras) : null; } catch (e) { return null; }
}
// Guarda e devolve as mesmas figuras já como <img>. Figura em branco: erro (quem pediu usa a reserva).
export async function guardarFiguras(pedido, r) {
  const l = {};
  for (const k in r) {
    const c = r[k].canvas, { canvas, ...ficha } = r[k], png = await new Promise((ok) => c.toBlob(ok, 'image/png'));
    if (!png) throw new Error('figura sem PNG: ' + k);
    l[k] = { ficha, png };
  }
  const pronto = await montar(l);
  for (const k in pronto) if (vazia(pronto[k].canvas)) throw new Error('figura em branco: ' + k);
  try {
    const b = await abrir();
    if (b) {
      const s = b.transaction('figuras', 'readwrite').objectStore('figuras'); s.put({ quando: Date.now(), figuras: l }, chaveDe(pedido));
      const ks = await pedir(s.getAllKeys()), meu = tipo(chaveDe(pedido)), max = meu ? DO_TITA : LIMITE;
      if (ks.filter((k) => tipo(k) === meu).length > max) { const t = await pedir(s.getAll()), o = ks.map((k, i) => [t[i].quando, k]).filter((q) => tipo(q[1]) === meu).sort((a, c) => a[0] - c[0]); for (const [, k] of o.slice(0, o.length - max)) s.delete(k); }
    }
  } catch (e) { /* sem espaço: valem só agora */ }
  return pronto;
}
function vazia(img) {
  const c = document.createElement('canvas'); c.width = c.height = 48;
  const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0, 48, 48);
  const d = g.getImageData(0, 0, 48, 48).data; for (let i = 3; i < d.length; i += 4) if (d[i] > 8) return false;
  return true;
}
