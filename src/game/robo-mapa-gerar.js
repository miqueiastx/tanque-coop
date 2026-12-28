// Gera a folha do robô 3D (vendor/robo-3d) FORA da linha principal: o mapa não engasga enquanto ela é feita.
// Recebe o visual e devolve um ImageBitmap. É um "module worker": nasce em robo-mapa.js, responde uma vez e é fechado.
const lona = () => { const c = new OffscreenCanvas(300, 150); c.style = {}; return c; };   // o three.js pede canvas ao document, que aqui não existe
self.document = { createElement: lona, createElementNS: lona };
self.onmessage = async (e) => {
  try {
    const { gerarFolhaEmPartes } = await import('../../vendor/robo-3d/robo-3d.min.js');
    // uma direção por vez, com folga entre elas: a placa de vídeo é a mesma que está desenhando o mapa
    const { canvas, ...f } = await gerarFolhaEmPartes(e.data, () => new Promise((r) => setTimeout(r, 25))), b = canvas.transferToImageBitmap();
    self.postMessage({ ...f, canvas: b }, [b]);
  } catch (x) { self.postMessage({ erro: String(x) }); }
};
