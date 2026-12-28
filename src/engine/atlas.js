// ============================================================================
// ATLAS (motor) — junta muitas figurinhas pré-desenhadas em poucas "folhas"
// grandes. Por quê: a placa de vídeo desenha em lotes, e cada troca de imagem de
// origem quebra o lote. Medido (v0.8.3): 100 figuras de 50 canvases diferentes
// custam 4,5 vezes mais que 100 figuras do mesmo canvas.
//
// guardar(canvas) copia a figura para uma folha e devolve { canvas, x, y, w, h }
// (onde ela ficou). Figuras maiores que "maximo" ficam no próprio canvas.
// Prateleiras simples: cada folha enche em linhas, da mais alta para a próxima.
// ============================================================================
const LADO = 1024;       // px de cada folha
const MAXIMO = 500;      // lado máximo de uma figura que entra na folha
const VAO = 2;           // px vazios entre figuras (o filtro da GPU lê o vizinho)

let folhas = [];         // { canvas, g, prateleiras: [{ y, h, x }], fim }

export function limparAtlas() { folhas = []; }
export function trocarFolhas(novas) { const f = folhas; folhas = novas; return f; }   // devolve as de antes
export function folhasAtlas() { return folhas.length; }
export function canvasAtlas() { return folhas.map((f) => f.canvas); }

function novaFolha() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = LADO;
  const f = { canvas, g: canvas.getContext('2d'), prateleiras: [], fim: 0 };
  folhas.push(f);
  return f;
}

function lugar(f, w, h) {
  let melhor = null;
  for (const p of f.prateleiras) if (p.h >= h && p.h <= h * 1.6 && p.x + w <= LADO && (!melhor || p.h < melhor.h)) melhor = p;
  if (!melhor) {
    if (f.fim + h > LADO) return null;
    melhor = { y: f.fim, h, x: 0 };
    f.prateleiras.push(melhor);
    f.fim += h;
  }
  const r = { x: melhor.x, y: melhor.y };
  melhor.x += w;
  return r;
}

export function guardar(canvas) {
  const w = canvas.width, h = canvas.height;
  if (w > MAXIMO || h > MAXIMO) return { canvas, x: 0, y: 0, w, h };
  let f = null, l = null;
  for (let i = 0; i < folhas.length && !l; i++) { f = folhas[i]; l = lugar(f, w + VAO, h + VAO); }
  if (!l) { f = novaFolha(); l = lugar(f, w + VAO, h + VAO); }
  f.g.drawImage(canvas, l.x, l.y);
  return { canvas: f.canvas, x: l.x, y: l.y, w, h };
}
