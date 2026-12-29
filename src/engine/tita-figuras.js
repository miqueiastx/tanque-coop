// ============================================================================
// PEÇAS DO TITÃ 3D: o modelo (vendor/robo-3d, pecasTita) vira peças soltas UMA vez por montagem (níveis comprados + robô do
// jogador); a partida só desenha imagens. Quem manda fazer e espera: robo-obra.js (worker). Reserva: as peças do Titã sem
// melhorias (assets/veiculos/tita-3d.webp), usadas enquanto a obra não acaba e onde não há WebGL.
// ============================================================================
import { fazerFiguras, soltarFigura, obrasPausadas } from './robo-obra.js';
import { visualRobo, chaveVisual, fichaVisual, listasRobo } from './robo.js';
import { tem3d, tem3dVivo } from './tem-3d.js';
import { imagem } from './imagens.js';
import { aoLimparGraficos } from './graficos.js';
import { refazerPecas } from './arte-veiculo.js';
import reserva from '../../data/veiculos/pecas-tita-3d.js';   // GERADO

export const QUADROS = [[0, 'aberto'], [1, 'aberto'], [2, 'aberto'], [3, 'aberto'], [4, 'aberto'], [5, 'aberto'], [0, 'fechado'], [5, 'fechado'], [5, 'feliz']];
const ESPERA = 30;
let fig = null, obra = null, atual = null; const negadas = new Set(), feitas = new Set();

const chaveDe = (m, ppm) => [m.nivel, m.lanca, m.blindagem, m.motor, ppm, chaveVisual(visualRobo())].join('|');
const daReserva = () => { const i = imagem(reserva.arquivo); return i.pronta ? { chave: 'reserva', img: i.img, ficha: reserva } : null; };

// As peças para esta montagem { nivel, lanca, blindagem, motor }: as certas, se prontas; senão as que houver (a de antes ou a reserva).
// Sem montagem (ficha crua: filme, teste): as do jogador, sem mandar fazer outras.
export function pecasDoTita(m, ppm, aMao = false) {
  if (m) atual = m; else if (!(m = atual)) return fig || daReserva();
  const chave = chaveDe(m, ppm);
  if (fig && fig.chave === chave) return fig;
  if (aMao && !feitas.has(chave)) { feitas.add(chave); negadas.delete(chave); if (obra && !obra.aMao) { obra.o.parar(); obra = null; } }
  if (!negadas.has(chave) && !obrasPausadas() && (!obra || obra.chave !== chave)) {
    if (obra) obra.o.parar();
    const o = fazerFiguras({ v: fichaVisual(visualRobo()), listas: listasRobo(), quais: { tita: { ppm, niveis: { arma: m.nivel, lanca: m.lanca, blindagem: m.blindagem, motor: m.motor }, quadros: QUADROS } } }, ESPERA, aMao), esta = obra = { chave, o, aMao };
    o.pronto.then((r) => {
      if (obra === esta) obra = null;
      if (!r) { if (!o.parado) negadas.add(chave); else feitas.delete(chave); return; }
      const velha = fig; fig = { chave, img: r.tita.canvas, ficha: r.tita.ficha };
      if (velha) { soltarFigura({ canvas: velha.img }); refazerPecas(); }   // as peças pintadas a partir da antiga não ficam na memória
    });
  }
  return fig || daReserva();
}
// ------------------------------------------------------------ onde o 3D é desligado (Xbox, v0.49.1)
// A garagem chama preparar a cada quadro: quando a montagem ou o robô muda e fica "calma" segundos assim, as peças da luta e a foto da
// vitrine são feitas ali mesmo, uma vez, e ficam guardadas no aparelho (robo-guarda.js). Interrompeu? A próxima visita termina.
const VITRINE = { largura: 800, altura: 720, porUnidade: 93, giro: 0.5, x: 0, pe: 0.25 }, CALMA = 1.2;
let foto = null, pedida = null, quer = null, desde = 0;
const niveisDe = (m) => ({ arma: m.nivel, lanca: m.lanca, blindagem: m.blindagem, motor: m.motor });
function pedirFoto(m, chave, aMao) {
  if (pedida && pedida.chave === chave && (pedida.aMao || !aMao)) return;
  const esta = pedida = { chave, aMao }, o = fazerFiguras({ v: fichaVisual(visualRobo()), listas: listasRobo(), quais: { vitrineTita: { ...VITRINE, niveis: niveisDe(m) } } }, ESPERA, aMao);
  o.pronto.then((r) => {
    if (pedida !== esta) return;
    if (r) { const f = r.vitrineTita, img = f.canvas; img.medida = { largura: f.largura, altura: f.altura }; img.robo = chave; foto = { chave, im: { pronta: true, erro: false, img } }; } else if (o.parado) pedida = null;
  });
}
// A foto do Titã como ele está ({ pronta, img }), a de antes enquanto a nova não chega, ou null (vale a pintura).
export function fotoDoTita(m) {
  if (tem3d || !m) return null;
  const chave = chaveDe(m, 0);
  if ((!foto || foto.chave !== chave) && !obrasPausadas()) pedirFoto(m, chave, false);
  return foto && foto.im;
}
export function esquecerTita() { foto = pedida = null; }   // o progresso foi apagado
export function prepararTita(m, ppm, agora) {
  if (tem3d || !tem3dVivo || !m || obrasPausadas()) return;
  const c = chaveDe(m, ppm);
  if (quer !== c) { quer = c; desde = agora; return; }
  if (agora - desde < CALMA) return;
  pedirFoto(m, chaveDe(m, 0), true);
  if (!(fig && fig.chave === c)) pecasDoTita(m, ppm, true);
}

// Para as telas de espera: chegou a certa (ou não vai chegar).
export const titaChegou = (m, ppm) => { pecasDoTita(m, ppm); const c = chaveDe(m, ppm); return !!(fig && fig.chave === c) || (negadas.has(c) && !!daReserva()); };
aoLimparGraficos(() => { if (fig && !(fig.img instanceof HTMLImageElement)) fig = null; negadas.clear(); });   // <img> sobrevive à perda: vale na hora, até no meio da luta
