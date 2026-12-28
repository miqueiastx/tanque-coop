// Gera as figuras do robô 3D FORA da linha principal: o jogo não engasga enquanto elas são feitas (robo-gerar.js).
// Recebe { v, listas, quais } e devolve as figuras com ImageBitmap. Nasce e é fechado em robo-obra.js.
const lona = () => { const c = new OffscreenCanvas(300, 150); c.style = {}; return c; };   // o pacote 3D pede canvas ao document, que aqui não existe
self.document = { createElement: lona, createElementNS: lona };
self.onmessage = async (e) => {
  try {
    const [m, { gerarFiguras }] = await Promise.all([import('../../vendor/robo-3d/robo-3d.min.js'), import('./robo-gerar.js')]);
    const r = await gerarFiguras(m, e.data, () => new Promise((ok) => setTimeout(ok, 12))), l = [];
    for (const k in r) l.push(r[k].canvas = r[k].canvas.transferToImageBitmap());
    self.postMessage(r, l);
  } catch (x) { self.postMessage({ erro: String(x) }); }
};
