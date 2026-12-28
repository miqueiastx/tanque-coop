// ============================================================================
// PEÇAS DO TITÃ 3D: o modelo (vendor/robo-3d, pecasTita) vira peças soltas UMA vez por montagem (níveis comprados + robô do
// jogador); a partida só desenha imagens. Quem manda fazer e espera: robo-obra.js (worker). Reserva: as peças do Titã sem
// melhorias (assets/veiculos/tita-3d.webp), usadas enquanto a obra não acaba e onde não há WebGL.
// ============================================================================
import { fazerFiguras, soltarFigura, obrasPausadas } from './robo-obra.js';
import { visualRobo, chaveVisual, fichaVisual, listasRobo } from './robo.js';
import { imagem } from './imagens.js';
import { aoLimparGraficos } from './graficos.js';
import { refazerPecas } from './arte-veiculo.js';
import reserva from '../../data/veiculos/pecas-tita-3d.js';   // GERADO

export const QUADROS = [[0, 'aberto'], [1, 'aberto'], [2, 'aberto'], [3, 'aberto'], [4, 'aberto'], [5, 'aberto'], [0, 'fechado'], [5, 'fechado'], [5, 'feliz']];
const ESPERA = 30;
let fig = null, obra = null, atual = null; const negadas = new Set();

const chaveDe = (m, ppm) => [m.nivel, m.lanca, m.blindagem, m.motor, ppm, chaveVisual(visualRobo())].join('|');
const daReserva = () => { const i = imagem(reserva.arquivo); return i.pronta ? { chave: 'reserva', img: i.img, ficha: reserva } : null; };

// As peças para esta montagem { nivel, lanca, blindagem, motor }: as certas, se prontas; senão as que houver (a de antes ou a reserva).
// Sem montagem (ficha crua: filme, teste): as do jogador, sem mandar fazer outras.
export function pecasDoTita(m, ppm) {
  if (m) atual = m; else if (!(m = atual)) return fig || daReserva();
  const chave = chaveDe(m, ppm);
  if (fig && fig.chave === chave) return fig;
  if (!negadas.has(chave) && !obrasPausadas() && (!obra || obra.chave !== chave)) {
    if (obra) obra.o.parar();
    const o = fazerFiguras({ v: fichaVisual(visualRobo()), listas: listasRobo(), quais: { tita: { ppm, niveis: { arma: m.nivel, lanca: m.lanca, blindagem: m.blindagem, motor: m.motor }, quadros: QUADROS } } }, ESPERA), esta = obra = { chave, o };
    o.pronto.then((r) => {
      if (obra === esta) obra = null;
      if (!r) { if (!o.parado) negadas.add(chave); return; }
      const velha = fig; fig = { chave, img: r.tita.canvas, ficha: r.tita.ficha };
      if (velha) { soltarFigura({ canvas: velha.img }); refazerPecas(); }   // as peças pintadas a partir da antiga não ficam na memória
    });
  }
  return fig || daReserva();
}
// Para as telas de espera: chegou a certa (ou não vai chegar).
export const titaChegou = (m, ppm) => { pecasDoTita(m, ppm); const c = chaveDe(m, ppm); return !!(fig && fig.chave === c) || (negadas.has(c) && !!daReserva()); };
aoLimparGraficos(() => { fig = null; negadas.clear(); });
