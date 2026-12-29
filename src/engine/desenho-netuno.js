// ============================================================================
// DESENHO DO NETUNO: drone de guerra de dois pilotos, montado por camadas (netuno-quadros.js). Não usa 3D (WebGL).
// Cada peça comprada é uma camada; a ordem abaixo já resolve quem passa na frente de quem.
// Unidade: centésimos de unidade do modelo, (0,0) no meio do corpo, y para baixo, virado para a direita.
// ============================================================================
import { imagem, temImagem } from './imagens.js';
import { pintarRobo, roboPronto } from './robo.js';
import { FOLHA, FOLHA_MERGULHO, PPU, PECAS, PECAS_MERGULHO, PONTOS as P, COPILOTO } from './netuno-quadros.js';
import { FOLHA_AR, PECAS_AR } from './netuno-quadros-ar.js';

const K = 100 / PPU, BUSTO = 0.2365, CABECA = [302, 397];   // BUSTO: centésimos por px do desenho do robô; CABECA: centro da cabeça nele
const cabeca = (g, p, fn) => { g.save(); g.translate(p[0], p[1]); g.scale(BUSTO, BUSTO); g.translate(-CABECA[0], -CABECA[1]); fn(); g.restore(); };
function copiloto(g, i) { const im = imagem(COPILOTO.arquivo), C = COPILOTO; if (im.pronta) g.drawImage(im.img, i * C.larg, 0, C.larg, C.alt, C.x, C.y, C.larg / C.escala, C.alt / C.escala); }

// pecas: { placas, proa, rotores, metralhadora, ventre, foguetes, leme, vidro, mergulho } = sim/não. O mergulho já traz os rotores reforçados.
// o: { pecas, sub 0..1 (0 = voando, 1 = na água), helice (número do quadro), cano e ventre (radianos na tela, 0 = para a frente),
//      recuoCano, recuoVentre 0..1, tiroCano, tiroVentre (número do quadro dos canos girando), clarao 0..1, piloto [olhar, olhos], copiloto 0..3, vazio }
export function pintarNetuno(g, o) {
  const a = imagem(FOLHA), e = o.pecas || {}; if (!a.pronta) return false;
  // v0.57.0: a folha grande do Kit só para quem está virando ou na água (ou se já está na memória); no ar vale a pequena.
  const toda = e.mergulho && (o.sub > 0 || temImagem(FOLHA_MERGULHO)) ? imagem(FOLHA_MERGULHO) : null, G = !!(toda && toda.pronta), Q = G ? PECAS_MERGULHO : PECAS_AR;
  const m = G ? toda : e.mergulho ? imagem(FOLHA_AR) : null, mar = !!(m && m.pronta), s = G ? o.sub || 0 : 0, h = ((Math.floor(o.helice || 0) % 4) + 4) % 4;
  const por = (im, q, dx = 0, dy = 0) => g.drawImage(im, q[0], q[1], q[2], q[3], dx - q[4] * K, dy - q[5] * K, q[2] * K, q[3] * K);
  const p = (n, i = 0) => por(a.img, PECAS[n][i % PECAS[n].length]), k = (n, i = 0) => mar && por(m.img, Q[n][i % Q[n].length]);
  const rotor = (i) => s >= 1 ? k('r' + i + 'm', h) : s > 0 && s * 6 >= 1 ? k('r' + i + 'x', Math.min(4, Math.floor(s * 6) - 1)) : p('r' + i + (e.rotores || e.mergulho ? 'a' : 'f'), h);
  const arma = (n, eixo, ang, recuo, i) => { const r = (recuo || 0) * 9; g.save(); g.translate(eixo[0], eixo[1]); g.rotate(ang || 0); por(a.img, PECAS[n][i % PECAS[n].length], -r - eixo[0], -eixo[1]); g.restore(); };
  const tudo = (robos) => {
    rotor(2); rotor(0);
    if (e.mergulho) { k('cauda', h); k('tanqueF'); k('torpedoF'); k('peri'); } else { if (e.foguetes) p('fogueteF'); p('esqui'); }
    if (e.leme || e.mergulho) p('leme');
    p(e.vidro ? (e.placas ? 'fundoV' : 'fundoV0') : e.placas ? 'fundo1' : 'fundo0');
    if (robos && !o.vazio) {
      cabeca(g, P.cab2, () => copiloto(g, o.copiloto || 0));
      if (roboPronto()) cabeca(g, P.cab1, () => pintarRobo(g, ...(o.piloto || [0, 'aberto'])));
    }
    const ventre = () => { p('poste'); arma(e.ventre ? 'ventre1' : 'ventre0', P.ventre, o.ventre, o.recuoVentre, Math.floor(o.tiroVentre || 0)); };
    const cima = Math.sin(o.ventre || 0) < -0.25; if (cima) ventre();      // apontado para cima, o cano passa por trás do corpo
    const cano = () => arma(e.metralhadora ? 'cano1' : 'cano0', P.cano, o.cano, o.recuoCano, Math.floor(o.tiroCano || 0)), subindo = Math.sin(o.cano || 0) < -0.12;
    if (!subindo) cano();
    p(e.placas ? 'casco1' : 'casco0');
    if (e.proa) p('proa');
    if (e.placas) p('placas');
    if (e.mergulho) { k('tanqueN'); k('torpedoN'); } else if (e.foguetes) p('fogueteN');
    if (subindo) cano();                                                    // apontado para cima, passa pela frente da proa
    if (!cima && s < 0.5) ventre();
    p(e.vidro ? 'vidro' : 'quebra');
    if (e.vidro && e.mergulho) k('farol');
    rotor(3); rotor(1);
    if (!cima && s >= 0.5) ventre();                                         // na água, os rotores em pé cobririam a arma
  };
  tudo(true);
  if (o.clarao > 0) { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha *= o.clarao; tudo(false); g.restore(); }
  return true;
}
