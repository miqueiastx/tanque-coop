// ============================================================================
// MELHORIAS (garagem): aplica os níveis comprados numa cópia da ficha.
// Genérico: o motor não sabe o que cada melhoria faz. Cada melhoria da ficha
// (bloco garagem.melhorias) diz QUAIS campos multiplicar e por quanto em cada
// nível:
//   campos: ['vida'] ou ['habilidades.lb.recarga', ...]  (caminhos dentro da ficha)
//   niveis: [1.15, 1.28, ...] multiplicador TOTAL no nível 1, 2, ... (nível 0 = 1);
//                             cada nível precisa render mais que o anterior (o validador confere)
// A ficha original nunca é alterada: a partida usa a cópia.
// ============================================================================

// Cópia profunda simples (fichas são só objetos, listas, números e textos).
export function copiarFicha(obj) {
  if (Array.isArray(obj)) return obj.map(copiarFicha);
  if (obj && typeof obj === 'object') {
    const r = {};
    for (const k of Object.keys(obj)) r[k] = copiarFicha(obj[k]);
    return r;
  }
  return obj;
}

// Lê um campo por caminho ('canhao.multiplicadorDano'); undefined se não existir.
export function lerCampo(obj, caminho) {
  let o = obj;
  for (const p of caminho.split('.')) {
    if (!o || typeof o !== 'object') return undefined;
    o = o[p];
  }
  return o;
}

// Todos os caminhos de número que "caminho" alcança no objeto. "*" vale para qualquer
// chave naquele ponto ('habilidades.*.recarga' = a recarga de todas as habilidades).
export function caminhosCampo(obj, caminho) {
  const partes = caminho.split('.'), r = [];
  const ir = (o, i, pre) => {
    if (!o || typeof o !== 'object') return;
    const k = partes[i], chaves = k === '*' ? Object.keys(o) : [k];
    for (const c of chaves) {
      if (i === partes.length - 1) { if (typeof o[c] === 'number') r.push(pre ? pre + '.' + c : c); }
      else ir(o[c], i + 1, pre ? pre + '.' + c : c);
    }
  };
  ir(obj, 0, '');
  return r;
}

function multiplicarCampo(obj, caminho, k) {
  const partes = caminho.split('.');
  let o = obj;
  for (let i = 0; i < partes.length - 1; i++) {
    o = o && o[partes[i]];
    if (!o || typeof o !== 'object') return;
  }
  const ult = partes[partes.length - 1];
  if (typeof o[ult] === 'number') o[ult] = Math.round(o[ult] * k * 1e6) / 1e6;   // sem 110.00000000000001
}

// Multiplicador de uma melhoria num nível (0 = sem melhoria).
export function fatorMelhoria(def, nivel) {
  if (!def || !nivel) return 1;
  return def.niveis[Math.min(nivel, def.niveis.length) - 1];
}

// Dano dos PODERES (v0.38.1): usa a melhor arma que o jogador tem para aquele tanque (src/game/equipar.js),
// para que comprar uma arma nova, no nível 0, não enfraqueça os mísseis. O tiro básico usa canhao.multiplicadorDano.
export function multPoderes(v) { const c = v.ficha.canhao; return c.multiplicadorPoderes || c.multiplicadorDano || 1; }

// Percentual mostrado na tela ("+10%", "-7%"): diferença do multiplicador para 1.
export function percentualMelhoria(def, nivel) {
  return Math.round(Math.abs(fatorMelhoria(def, nivel) - 1) * 100);
}

// Cópia da ficha com todas as melhorias aplicadas. niveis = { vida: 2, dano: 0, ... }.
// extras (v0.11.0) = efeitos a mais nos mesmos campos (módulos equipados):
//   [{ campos: ['vida'], fator: 1.12 }, ...]. Tudo SOMA no mesmo campo: melhoria +50% e
//   módulo +25% = +75% (x1,75), não x1,5 x1,25. Multiplicadores abaixo de 1 (recarga)
//   também somam: -30% e -15% = -45%. O campo nunca cai abaixo de 5% do valor da ficha.
//   tetos (opcional, v0.11.0) = { caminho: maior soma }: limita a soma de melhorias +
//   módulos num mesmo campo (ex.: 'canhao.multiplicadorDano': 0.55 = no máximo +55%,
//   'habilidades.*.recarga': 0.4 = no máximo -40%). "*" vale para qualquer nome.
export function aplicarMelhorias(ficha, niveis, extras, tetos) {
  const g = ficha.garagem;
  const r = copiarFicha(ficha);
  const soma = new Map();
  const juntar = (campos, k) => {
    if (k === 1) return;
    for (const c of campos) for (const cam of caminhosCampo(r, c)) soma.set(cam, (soma.get(cam) || 0) + k - 1);
  };
  if (g && g.melhorias && niveis) for (const [id, def] of Object.entries(g.melhorias)) juntar(def.campos, fatorMelhoria(def, niveis[id] || 0));
  for (const e of extras || []) juntar(e.campos, e.fator);
  const lim = tetos ? Object.entries(tetos).map(([c, t]) => [new RegExp('^' + c.replace(/\./g, '\\.').replace(/\*/g, '[^.]+') + '$'), t]) : [];
  for (const [cam, d0] of soma) {
    let d = d0;
    for (const [re, t] of lim) if (re.test(cam)) d = Math.max(-t, Math.min(t, d));
    multiplicarCampo(r, cam, Math.max(0.05, 1 + d));
  }
  return r;
}

// PODER (v0.7.0): pontos que as melhorias compradas somam ao conjunto.
// Cada melhoria vale (peso x percentual ganho): Blindagem nível 3 (+30%) com peso
// 0,4 = 12 pontos. Peso: campo "poder" da própria melhoria, senão pesos[id], senão
// pesoPadrao (data/garagem.js, bloco "poder").
export function poderMelhorias(ficha, niveis, pesos, pesoPadrao) {
  const g = ficha && ficha.garagem;
  if (!g || !g.melhorias || !niveis) return 0;
  let soma = 0;
  for (const [id, def] of Object.entries(g.melhorias)) {
    const n = niveis[id] || 0;
    if (!n) continue;
    const peso = def.poder ?? (pesos && pesos[id]) ?? pesoPadrao ?? 0;
    soma += peso * Math.abs(fatorMelhoria(def, n) - 1) * 100;
  }
  return soma;
}

// Poder do conjunto tanque + drone: poder base do tanque (garagem.poder) + melhorias
// dos dois. cfg = data/garagem.js, bloco "poder".
// extra (v0.11.0) = Poder dos equipamentos equipados (src/engine/equipamentos.js, poderPeca).
export function poderConjunto(tanque, niveisTanque, drone, niveisDrone, cfg, extra = 0) {
  const base = (tanque.garagem && tanque.garagem.poder) ?? cfg.base;
  return Math.round(base + poderMelhorias(tanque, niveisTanque, cfg.pesosTanque, cfg.pesoPadrao)
    + poderMelhorias(drone, niveisDrone, cfg.pesosDrone, cfg.pesoPadrao) + extra);
}

// Faixa do Poder em relação ao recomendado: 'acima' (verde), 'perto' (amarelo), 'abaixo' (vermelho).
export function faixaPoder(poder, recomendado, cfg) {
  if (!recomendado || poder >= recomendado) return 'acima';
  return poder >= recomendado * cfg.faixaPerto ? 'perto' : 'abaixo';
}

// Valor de um atributo para as barras da garagem (0 a escala): o valor base da
// ficha (garagem.atributos) vezes as melhorias ligadas àquele atributo.
export function atributoComMelhorias(ficha, atributo, niveis) {
  const g = ficha.garagem;
  if (!g || !g.atributos) return 0;
  let v = g.atributos[atributo] || 0;
  for (const [id, def] of Object.entries(g.melhorias || {})) {
    if (def.atributo === atributo) v *= fatorMelhoria(def, (niveis && niveis[id]) || 0);
  }
  return v;
}
