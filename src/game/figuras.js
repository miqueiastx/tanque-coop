// FIGURAS dos veículos para os menus: a ilustração da vitrine (assets/garagem/, processada por
// ferramentas/processar_cenario.py) ou, se ela não existir, o desenho por código do próprio jogo.
// Tudo vira peça pronta (pintada uma vez). Na partida os veículos continuam desenhados por código.
import { arteDe, novoEstadoAnimacao, resolucaoArte } from '../engine/arte-veiculo.js';
import { Suporte } from '../engine/suporte.js';
import { imagem } from '../engine/imagens.js';

// Imagem da vitrine de "id" (tanque ou 'drone'): { img, pronta } ou null se não há arquivo.
export function imagemVitrine(p, id) {
  const v = p.f.garagem.vitrine.imagens[id];
  return v ? imagem(v.arquivo) : null;
}

// Veículo de mostruário: o mesmo desenho do jogo, sem física.
export function veiculoParado(ficha) {
  const r = ficha.rodas;
  const v = {
    ficha, direcao: 1, x: 0, y: 0, angulo: 0, vx: 0, piscar: 0, mods: [], giro: 0,
    anguloCano: (ficha.canhao.anguloInicial || 10) * Math.PI / 180,
    anim: novoEstadoAnimacao(r.posicoesX.length),
    visualAtivo: () => null
  };
  v.rodas = r.posicoesX.map((px) => { const pos = { x: px, y: r.alturaY }; return { getPosition: () => pos, getAngle: () => v.giro }; });
  v.arte = arteDe(ficha, 0);
  return v;
}

// Desenha o veículo com o centro da base em (x, y) e "larg" px de largura.
export function figuraVeiculo(ctx, p, ui, id, x, y, larg) {
  const im = imagemVitrine(p, id);
  if (im && !im.erro) { if (im.pronta) ui.figura(ctx, 'vit-' + id, im.img, x, y, larg); return; }
  if (id === 'drone') {
    const fd = p.f.suportes[p.f.garagem.drone], ppm = larg / 2.9, h = larg * 0.75;
    const pc = ui.peca('cod-drone|' + larg, larg, h, 12, (g) => {
      const s = new Suporte(fd, p.f.armas[fd.arma]), antes = resolucaoArte(ppm * ui.k);
      s.anguloAlvo = -0.1; s.atualizar(1 / 60); s.posicionar(0, 0);
      g.translate(larg / 2, h * 0.52); g.scale(ppm, -ppm);
      s.desenhar(g, 0.04);
      resolucaoArte(antes);
    });
    ui.colar(ctx, pc, x - larg / 2, y - h);
    return;
  }
  const ficha = p.f.veiculos[id], a = arteDe(ficha, 0);
  const esq = Math.min(a.xTras - a.raioMotriz - a.e, -a.hw - 0.3), dir = Math.max(a.hw + 0.5, a.tx + a.cL + 0.2);
  const ppm = larg / (dir - esq), solo = a.rodaY - a.r - a.vis.contorno, alt = (a.tTopo - solo + a.ps * 1.6 + 0.4) * ppm;
  const pc = ui.peca('cod-' + id + '|' + larg, larg, alt, 12, (g) => {
    const antes = resolucaoArte(ppm * ui.k), v = veiculoParado(ficha);
    a.atualizar(v, 1 / 60);
    g.translate(-esq * ppm, alt); g.scale(ppm, -ppm); g.translate(0, -solo);
    a.desenhar(g, v, 0, '#ff3b30');
    resolucaoArte(antes);
  });
  ui.colar(ctx, pc, x - larg / 2, y - alt);
}
