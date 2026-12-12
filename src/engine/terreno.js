// Gerador de terreno procedural: soma de camadas de ruído suave, com semente.
// Todos os números vêm da ficha do mapa.
import { criarAleatorio, limitar } from './matematica.js';

const TAM_TABELA = 256;

function criarRuido(rnd) {
  const v = new Float32Array(TAM_TABELA);
  for (let i = 0; i < TAM_TABELA; i++) v[i] = rnd() * 2 - 1;
  return v;
}

// Ruído 1D com interpolação cosseno (valores entre -1 e 1).
function ruido(v, x) {
  const i = Math.floor(x);
  const f = x - i;
  const a = v[((i % TAM_TABELA) + TAM_TABELA) % TAM_TABELA];
  const b = v[(((i + 1) % TAM_TABELA) + TAM_TABELA) % TAM_TABELA];
  const t = (1 - Math.cos(f * Math.PI)) * 0.5;
  return a + (b - a) * t;
}

function suave(t) { t = limitar(t, 0, 1); return t * t * (3 - 2 * t); }

export function gerarTerreno(mapa) {
  const t = mapa.terreno;
  const rnd = criarAleatorio(t.semente);
  const camadas = t.camadas.map((c) => ({ amp: c.amplitude, freq: 1 / c.comprimentoOnda, v: criarRuido(rnd) }));
  const passo = t.resolucao;
  const n = Math.ceil(t.comprimento / passo) + 1;
  const comprimento = (n - 1) * passo;
  const amostras = new Float32Array(n);

  for (let i = 0; i < n; i++) {
    const x = i * passo;
    let h = 0;
    for (const c of camadas) h += c.amp * ruido(c.v, x * c.freq);
    // trecho plano no começo, virando morro aos poucos
    const k = suave((x - t.inicioPlano) / Math.max(0.001, t.transicao));
    h = t.alturaBase + h * k;
    // subida íngreme nas bordas
    const dEsq = x, dDir = comprimento - x;
    if (dEsq < t.paredeBorda) h += Math.pow(1 - dEsq / t.paredeBorda, 2) * t.paredeBorda;
    if (dDir < t.paredeBorda) h += Math.pow(1 - dDir / t.paredeBorda, 2) * t.paredeBorda;
    amostras[i] = h;
  }

  const fundo = mapa.fundo;
  const ruidoFundo = criarRuido(rnd);

  return {
    amostras,
    passo,
    comprimento,
    // Altura do chão em x (interpolação linear, igual à física).
    alturaEm(x) {
      const p = x / passo;
      if (p <= 0) return amostras[0];
      if (p >= n - 1) return amostras[n - 1];
      const i = p | 0;
      const f = p - i;
      return amostras[i] + (amostras[i + 1] - amostras[i]) * f;
    },
    // Morros distantes (só visual).
    alturaFundo(x) {
      return t.alturaBase + fundo.altura + fundo.amplitude * ruido(ruidoFundo, x / fundo.comprimentoOnda);
    }
  };
}
