// Utilitários matemáticos genéricos do motor (sem números de balanceamento).

export const PI2 = Math.PI * 2;

export function limitar(v, min, max) {
  return v < min ? min : (v > max ? max : v);
}

export function normalizarAngulo(a) {
  while (a > Math.PI) a -= PI2;
  while (a < -Math.PI) a += PI2;
  return a;
}

export function grausParaRad(g) {
  return g * Math.PI / 180;
}

export function aleatorioEntre(a, b) {
  return a + Math.random() * (b - a);
}

// Aproxima "atual" de "alvo" de forma suave e independente da taxa de quadros.
export function suavizar(atual, alvo, taxa, dt) {
  return atual + (alvo - atual) * (1 - Math.exp(-taxa * dt));
}

// Gira um ângulo em direção a outro com velocidade máxima (rad/s).
export function girarPara(atual, alvo, velocidade, dt) {
  const d = normalizarAngulo(alvo - atual);
  const passo = velocidade * dt;
  if (Math.abs(d) <= passo) return alvo;
  return atual + Math.sign(d) * passo;
}

// Gerador pseudoaleatório com semente (mulberry32): mesma semente, mesma sequência.
export function criarAleatorio(semente) {
  let s = semente >>> 0;
  return function () {
    s = (s + 0x6D2B79F5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Troca {chave} por valores em um texto.
export function formatar(texto, valores) {
  return texto.replace(/\{(\w+)\}/g, (_, k) => (valores[k] !== undefined ? valores[k] : ''));
}

// Ângulo de tiro (arco baixo) para acertar um ponto a (dx, dy) com velocidade v e gravidade g.
export function anguloBalistico(dx, dy, v, g) {
  if (g <= 0.0001) return Math.atan2(dy, dx);
  const adx = Math.abs(dx);
  const v2 = v * v;
  const disc = v2 * v2 - g * (g * adx * adx + 2 * dy * v2);
  const elev = disc < 0 ? Math.PI / 4 : Math.atan2(v2 - Math.sqrt(disc), g * adx);
  return dx >= 0 ? elev : Math.PI - elev;
}
