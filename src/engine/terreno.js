// Gerador de terreno procedural: soma de camadas de ruído suave, com semente.
// Todos os números vêm da ficha do mapa.
// v0.10.1: as explosões cavam o chão (cavar). O relevo é o mesmo de sempre: entre dois
// pontos da ficha há um ponto a mais, em linha reta, só para as crateras terem borda suave.
import { criarAleatorio, limitar } from './matematica.js';
import { alturaDaPonte } from './chao-ponte.js';

const TAM_TABELA = 256;
const PARTES = 2;      // pontos de altura por "resolucao" da ficha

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

// Altura em x de um relevo dado por pontos [x, altura], em linha reta entre eles.
function doPerfil(l, x) {
  let i = 1;
  while (i < l.length - 1 && l[i][0] < x) i++;
  const [x0, a] = l[i - 1], [x1, b] = l[i];
  return a + (b - a) * limitar((x - x0) / (x1 - x0), 0, 1);
}

export function gerarTerreno(mapa) {
  const t = mapa.terreno;
  const rnd = criarAleatorio(t.semente);
  const camadas = (t.camadas || []).map((c) => ({ amp: c.amplitude, freq: 1 / c.comprimentoOnda, v: criarRuido(rnd) }));
  const largo = t.resolucao, nl = Math.ceil(t.comprimento / largo) + 1, comprimento = (nl - 1) * largo;
  const passo = largo / PARTES, n = (nl - 1) * PARTES + 1;
  const amostras = new Float32Array(n);

  const parede = (d) => (d < t.paredeBorda ? Math.pow(1 - d / t.paredeBorda, 2) * t.paredeBorda : 0), paredes = (x) => parede(x) + parede(comprimento - x);
  for (let i = 0; i < n; i += PARTES) {
    const x = i * passo;
    if (t.ponte) { amostras[i] = t.alturaBase + alturaDaPonte(t.ponte, x, comprimento); continue; }   // v0.30.0: ponte (sem morros nem paredão nas pontas)
    if (t.perfil) { amostras[i] = t.alturaBase + doPerfil(t.perfil, x) + paredes(x); continue; }   // v0.53.0: relevo ponto a ponto
    let h = 0;
    for (const c of camadas) h += c.amp * ruido(c.v, x * c.freq);
    // trecho plano no começo, virando morro aos poucos
    const k = suave((x - t.inicioPlano) / Math.max(0.001, t.transicao));
    h = t.alturaBase + h * k;
    // subida íngreme nas bordas
    amostras[i] = h + paredes(x);
  }
  for (let i = 0; i < n - 1; i += PARTES) for (let k = 1; k < PARTES; k++) amostras[i + k] = amostras[i] + (amostras[i + PARTES] - amostras[i]) * k / PARTES;
  const originais = amostras.slice();
  const crateras = [];

  const fundo = mapa.fundo;
  const ruidoFundo = criarRuido(rnd);

  const altura = (a, x) => {
    const p = x / passo;
    if (p <= 0) return a[0];
    if (p >= n - 1) return a[n - 1];
    const i = p | 0;
    return a[i] + (a[i + 1] - a[i]) * (p - i);
  };
  const faixa = { de: 0, ate: 0, junta: null };

  // Passou do limite de marcas: as duas mais próximas viram uma (o buraco no chão não muda).
  function juntarMarcas() {
    let a = null, b = null, melhor = Infinity;
    for (let i = 0; i < crateras.length; i++) for (let j = i + 1; j < crateras.length; j++) {
      const d = Math.abs(crateras[i].x - crateras[j].x);
      if (d < melhor) { melhor = d; a = crateras[i]; b = crateras[j]; }
    }
    const de = Math.min(a.x - a.raio, b.x - b.raio), ate = Math.max(a.x + a.raio, b.x + b.raio);
    if (b.raio > a.raio) { a.x = b.x; a.raio = b.raio; a.semente = b.semente; }   // fica a maior, no lugar dela
    a.vezes += b.vezes;
    crateras.splice(crateras.indexOf(b), 1);
    return { de, ate };
  }

  // Guarda a marca da explosão (perto de outra, as duas viram uma) e devolve a faixa a repintar.
  function marcar(x, raio, cfg, i0, i1) {
    let c = null;
    faixa.junta = null;
    for (const q of crateras) if (Math.abs(q.x - x) < Math.max(q.raio, raio) * 0.5) { c = q; break; }
    if (c) { c.raio = Math.max(c.raio, raio); c.vezes++; }
    else {
      crateras.push({ x, raio, vezes: 1, semente: Math.round(x * 10) });
      if (crateras.length > cfg.marcas) faixa.junta = juntarMarcas();
    }
    faixa.de = i0 * passo; faixa.ate = i1 * passo;
    return faixa;
  }

  return {
    amostras,
    originais,             // relevo sem crateras
    crateras,              // marcas no chão: { x, raio, vezes, semente }
    passo,
    partes: PARTES,
    comprimento,
    liso: !!(t.ponte || t.firme),       // true = explosão não muda o relevo (nada a refazer na física)
    // Altura do chão em x (interpolação linear, igual à física).
    alturaEm(x) { return altura(amostras, x); },
    alturaOriginal(x) { return altura(originais, x); },
    // Quantos metros já foram cavados em x.
    cavado(x) { return altura(originais, x) - altura(amostras, x); },

    // Cava uma cratera de bordas suaves. cfg (data/destruicao.js, crateras):
    //   profundidadeMaxima, inclinacaoMaxima, repeticoes, marcas.
    // Devolve a faixa que mudou ({ de, ate, junta }, sempre o mesmo objeto) ou null. junta =
    // { de, ate } de duas marcas antigas que viraram uma só (repintar também ali), ou null.
    cavar(x, raio, profundidade, cfg) {
      const borda = t.paredeBorda + raio;
      if (x < borda || x > comprimento - borda) return null;
      const i0 = Math.ceil((x - raio) / passo), i1 = Math.floor((x + raio) / passo);
      if (t.ponte || t.firme) return marcar(x, raio, cfg, i0, i1);   // a ponte e a pista de treino não cavam: só a marca
      const maximo = Math.min(cfg.profundidadeMaxima, profundidade * cfg.repeticoes);
      for (let i = i0; i <= i1; i++) {
        const u = (i * passo - x) / raio, fundo = originais[i] - maximo;
        const alvo = amostras[i] - profundidade * (1 - u * u) * (1 - u * u);
        amostras[i] = Math.max(alvo, Math.min(amostras[i], fundo));
      }
      // Nenhuma parede mais íngreme que inclinacaoMaxima (só onde o morro original já era
      // mais, e para o mesmo lado): onde passou, o fundo sobe. Assim sempre dá para sair dirigindo.
      const s = (i) => (originais[i + 1] - originais[i]) / passo, m = cfg.inclinacaoMaxima;
      for (let i = i0; i <= i1; i++) amostras[i] = Math.max(amostras[i], amostras[i - 1] - Math.max(m, -s(i - 1)) * passo);
      for (let i = i1; i >= i0; i--) amostras[i] = Math.max(amostras[i], amostras[i + 1] - Math.max(m, s(i)) * passo);
      // Arredonda o fundo e as beiradas (média com os vizinhos não deixa nada mais íngreme).
      for (let v = 0; v < 4; v++) {
        let ant = amostras[i0 - 1];
        for (let i = i0; i <= i1; i++) {
          const h = amostras[i];
          amostras[i] = Math.max(originais[i] - cfg.profundidadeMaxima, Math.min(originais[i], (ant + 2 * h + amostras[i + 1]) / 4));
          ant = h;
        }
      }
      return marcar(x, raio, cfg, i0, i1);
    },
    // Chão liso de novo (partida nova). Devolve true se havia o que desfazer.
    restaurar() {
      let mudou = crateras.length > 0;
      crateras.length = 0;
      for (let i = 0; i < n; i++) if (amostras[i] !== originais[i]) { amostras[i] = originais[i]; mudou = true; }
      return mudou;
    },
    // Morros distantes (só visual).
    alturaFundo(x) {
      return t.alturaBase + fundo.altura + fundo.amplitude * ruido(ruidoFundo, x / fundo.comprimentoOnda);
    }
  };
}
