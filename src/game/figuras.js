// FIGURAS dos veículos para os menus: a ilustração da vitrine (assets/garagem/, processada por
// ferramentas/processar_cenario.py) ou, se ela não existir, o desenho por código do próprio jogo.
// Tudo vira peça pronta (pintada uma vez). Na partida os veículos continuam desenhados por código.
import { arteDe, novoEstadoAnimacao, resolucaoArte } from '../engine/arte-veiculo.js';
import { Suporte } from '../engine/suporte.js';
import { fotoDoTita } from '../engine/tita-figuras.js';
import { tem3d } from '../engine/tem-3d.js';
import { imagem } from '../engine/imagens.js';
import { idDrone, montar, pecasDe } from './equipar.js';
import { versaoRobo, roboPronto } from '../engine/robo.js';
import { pintarNetuno, pintarCopiloto, netunoPronto, pedirMergulhoAr, CAIXA_NETUNO } from '../engine/arte-netuno.js';

// Imagem da vitrine de "id" (tanque, id de drone ou 'drone' = o escolhido): { img, pronta } ou
// null se não há arquivo. Drone: a imagem é a do campo garagem.vitrine da ficha (ou o próprio id).
export function imagemVitrine(p, id) {
  if (id === 'tita' && !tem3d) { const f = fotoDoTita(montar(p.f, p.progresso, id).ficha.visual.montagem); if (f) return f; }   // v0.49.1: Xbox, com as peças compradas
  const fd = id === 'drone' || p.f.suportes[id] ? p.f.suportes[idDrone(p.f, p.progresso, id)] : null;
  const v = p.f.garagem.vitrine.imagens[fd ? (fd.garagem.vitrine || fd.id) : id];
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

// v0.43.0: cartões do jogador 1. Sempre com o robô dele: o Titã sai do desenho da partida (a ilustração da vitrine tem o
// robô de sempre na cabine; vale só enquanto a arte da partida não chegou).
export function figuraJogador(ctx, p, ui, id, x, y, larg) {
  if (p.f.veiculos[id].voo) { figuraVoador(ctx, p, ui, id, x, y, larg); return; }
  const cru = p.f.veiculos[id], base = cru.visual.robo3d ? montar(p.f, p.progresso, id).ficha : cru;   // v0.45.0: o Titã com o que foi comprado
  const a = base.visual.robo ? arteDe(base, 0) : null, o = a && a.outra(), ca = o && (o.caixa || a.caixa) && (o.caixa ? o.caixa() : a.caixa());
  if (!ca || o === a) { figuraVeiculo(ctx, p, ui, id, x, y, larg); return; }
  const lx = ca.x1 - ca.x0, ppm = larg / lx, w = larg, alt = (ca.y1 - ca.y0) * ppm;
  const pc = ui.peca('jog-' + id + '|' + larg + '|' + versaoRobo() + (o.fig ? o.fig.chave : ''), w, alt, 12, (g) => {
    const antes = resolucaoArte(ppm * ui.k), v = veiculoParado(base);
    a.atualizar(v, 1 / 60);
    g.translate(-ca.x0 * ppm, alt); g.scale(ppm, -ppm); g.translate(0, -ca.y0);
    a.desenhar(g, v, 0, '#ff3b30');
    resolucaoArte(antes);
  });
  ui.colar(ctx, pc, x - w / 2, y - alt);
}

// v0.54.0: o Netuno, com os dois robôs. E o parceiro do Jogador 2: o drone escolhido ou, no Netuno, o copiloto.
function figuraVoador(ctx, p, ui, id, x, y, larg) {
  const pecas = pecasDe(p.f.veiculos[id], p.progresso ? p.progresso.niveis(id) : null);
  if (!netunoPronto() || (pecas.mergulho && !pedirMergulhoAr().pronta)) return;
  const C = CAIXA_NETUNO, k = larg / (C.x1 - C.x0), alt = (C.y1 - C.y0) * k;
  ui.colar(ctx, ui.peca('voa-' + id + '|' + larg + '|' + versaoRobo() + roboPronto() + JSON.stringify(pecas), larg, alt, 8, (g) => { g.scale(k, k); g.translate(-C.x0, -C.y0); pintarNetuno(g, { pecas, ventre: 0.2 }); }), x - larg / 2, y - alt);
}
export function figuraParceiro(ctx, p, ui, x, y, larg) {
  if (!p.f.veiculos[p.tanqueEscolhido()].tripulante) { figuraVeiculo(ctx, p, ui, 'drone', x, y, larg); return; }
  const w = larg * 0.8; if (!netunoPronto()) return;
  ui.colar(ctx, ui.peca('copiloto|' + w, w, w * 1.1, 4, (g) => { g.translate(w / 2, w * 1.1); pintarCopiloto(g, w, 2); }), x - w / 2, y - w * 1.1);
}

// Desenha o veículo com o centro da base em (x, y) e "larg" px de largura.
export function figuraVeiculo(ctx, p, ui, id, x, y, larg) {
  const base = p.f.veiculos[id];
  if (base && base.voo) { figuraVoador(ctx, p, ui, id, x, y, larg); return; }
  if (base && base.visual.evolucao && figuraEvoluida(ctx, p, ui, id, x, y, larg)) return;   // v0.38.0
  const im = imagemVitrine(p, id);
  const drone = id === 'drone' || !!p.f.suportes[id], fd = drone ? p.f.suportes[idDrone(p.f, p.progresso, id)] : null;
  if (im && !im.erro) { if (im.pronta) ui.figura(ctx, 'vit-' + (fd ? fd.id : id) + (im.img.robo || ''), im.img, x, y, larg); return; }
  if (drone) {
    const ppm = larg / 2.9, h = larg * 0.75;
    const pc = ui.peca('cod-' + fd.id + '|' + larg, larg, h, 12, (g) => {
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

// v0.38.0: tanque com peças que evoluem: o mesmo desenho da partida, com o que está montado nele. false = a arte ainda
// está baixando (vale a ilustração da vitrine). "larg" é a largura do casco com o canhão do nível 0: os canos compridos
// passam um pouco dela, sem encolher o tanque.
function figuraEvoluida(ctx, p, ui, id, x, y, larg) {
  const ficha = montar(p.f, p.progresso, id).ficha, a = arteDe(ficha, 0), o = a.outra();
  if (!o) return false;
  const c = p.f.veiculos[id].visual.pintado.caixa, M = ficha.visual.montagem, k0 = o.P.juntas.boca[0], frente = Math.max(c[2], k0 + 0.15);
  const ppm = larg / Math.max(c[2] - c[0], (frente - c[0]) * 0.88), w = (frente - c[0] + 0.3) * ppm, topo = o.caixa().y1 + 0.35, alt = (topo - c[1]) * ppm;
  const pc = ui.peca('evo-' + id + '|' + larg + '|' + versaoRobo() + '|' + Object.values(M).join('-'), w, alt, 12, (g) => {
    const antes = resolucaoArte(ppm * ui.k), v = veiculoParado(ficha);
    v.anguloCano = 0.06;
    a.atualizar(v, 1 / 60);
    g.translate((0.15 - c[0]) * ppm, alt); g.scale(ppm, -ppm); g.translate(0, -c[1]);
    a.desenhar(g, v, 0, '#ff3b30');
    resolucaoArte(antes);
  });
  ui.colar(ctx, pc, x - (0.15 + (c[2] - c[0]) / 2) * ppm, y - alt);
  return true;
}
