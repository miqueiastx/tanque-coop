// Gera as figuras do robô 3D FORA da linha principal: o jogo não engasga enquanto elas são feitas (robo-gerar.js).
// Recebe { v, listas, quais } e devolve as figuras com ImageBitmap. Nasce e é fechado em robo-obra.js.
const lona = () => { const c = new OffscreenCanvas(300, 150); c.style = {}; return c; };   // o pacote 3D pede canvas ao document, que aqui não existe
self.document = { createElement: lona, createElementNS: lona };
self.onmessage = async (e) => {
  try {
    const [m, { gerarFiguras }] = await Promise.all([import('../../vendor/robo-3d/robo-3d.min.js'), import('./robo-gerar.js')]);
    const r = await gerarFiguras(m, e.data, () => new Promise((ok) => setTimeout(ok, 12))), l = [];
    for (const k in r) {
      const c = r[k].canvas, d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let cheio = false;
      for (let i = 3; i < d.length && !cheio; i += 4 * 97) cheio = d[i] > 0;
      if (!cheio) throw new Error('figura em branco: ' + k);
      r[k].canvas = { largura: c.width, altura: c.height, dados: d.buffer }; l.push(d.buffer); c.width = c.height = 1;
    }
    self.postMessage(r, l);
  } catch (x) { self.postMessage({ erro: String(x) }); }
};
