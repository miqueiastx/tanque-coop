// ============================================================================
// BOTÕES DO JEITO DO JOGADOR (v0.53.0) — troca o botão (ou a tecla) de cada comando da PARTIDA.
// ----------------------------------------------------------------------------
// Dois conjuntos: jogador 1 (tanque e, sem Jogador 2, também o drone: 7 comandos em 7 botões diferentes) e jogador 2
// (drone). Cada um com a lista do controle e a do teclado. Os menus nunca mudam: a troca só vale dentro da partida
// (src/engine/entrada.js, "trocas"). O padrão é data/controles.js; o escolhido fica no progresso, opção "botoes".
// ============================================================================
export const NOMES_BOTOES = ['A', 'B', 'X', 'Y', 'LB', 'RB', 'LT', 'RT'];   // os que podem receber um comando (0 a 7)
const TANQUE = ['atirar', 'habilidadeLb', 'habilidadeRb', 'especial'], DRONE = ['escudo', 'conserto', 'turbo'];
export const comandosDe = (j) => (j === 0 ? [...TANQUE, ...DRONE] : ['atirar', ...DRONE]);
const TIPOS = ['controle', 'teclado'], TECLA_BOA = /^(Key[A-Z]|Digit\d|Numpad\d|Space|Shift(Left|Right)|Enter)$/;
const ROTULO = { habilidadeLb: 'lb', habilidadeRb: 'rb' };   // nome do comando em controles.rotulos

export function padrao(f, j, tipo) {
  const de = tipo === 'controle' ? f.controles.botoes : f.controles.teclado['jogador' + (j + 1)], r = {};
  for (const c of comandosDe(j)) r[c] = de[c].slice();
  return r;
}
// A lista salva só vale inteira: todo comando com botão, nenhum repetido. Senão, o padrão.
function boa(l, j, tipo) {
  if (!l || typeof l !== 'object') return false;
  const vistos = new Set();
  for (const c of comandosDe(j)) {
    if (!Array.isArray(l[c]) || !l[c].length) return false;
    for (const b of l[c]) { if (vistos.has(b) || (tipo === 'controle' ? !(Number.isInteger(b) && NOMES_BOTOES[b]) : !(typeof b === 'string' && TECLA_BOA.test(b)))) return false; vistos.add(b); }
  }
  return true;
}
const salvos = (pr) => (pr && pr.opcao('botoes', null)) || {};
export function lista(p, j, tipo) {
  const l = salvos(p.progresso)[tipo + j];
  return boa(l, j, tipo) ? Object.fromEntries(comandosDe(j).map((c) => [c, l[c].slice()])) : padrao(p.f, j, tipo);
}
export const nomeTecla = (c) => ({ Space: 'Esp', Enter: '↵', ShiftLeft: 'Sh', ShiftRight: 'Sh' })[c] || c.replace(/^Key|^Digit/, '').replace(/^Numpad/, 'N');
export const nomeDe = (tipo, valores) => (tipo === 'controle' ? NOMES_BOTOES[valores[0]] : nomeTecla(valores[0]));

// Teclas que não podem ser tomadas: andar, mirar, pausa, tela cheia e as que o outro jogador usa.
function reservada(p, j, tecla) {
  const T = p.f.controles.teclado, soMenu = ['entrar', 'sair', 'desvirar'];
  if (!TECLA_BOA.test(tecla) || T.gerais.pausa.includes(tecla) || T.gerais.telaCheia.includes(tecla)) return true;
  for (const k of [0, 1]) {
    const g = T['jogador' + (k + 1)];
    for (const a in g) if (!comandosDe(k).includes(a) && !soMenu.includes(a) && g[a].includes(tecla)) return true;
  }
  return Object.values(lista(p, 1 - j, 'teclado')).some((l) => l.includes(tecla));
}

function guardar(p, j, tipo, l) {
  if (!p.progresso) return;
  const s = { ...salvos(p.progresso) };
  if (l) s[tipo + j] = l; else delete s[tipo + j];
  p.progresso.definirOpcao('botoes', s);
}
// Põe "valor" no comando. Já era de outro: os dois trocam. Devolve { outro } (ou {}), ou { negado: true }.
export function trocar(p, j, tipo, comando, valor) {
  if (tipo === 'controle' ? !NOMES_BOTOES[valor] : reservada(p, j, valor)) return { negado: true };
  const l = lista(p, j, tipo), outro = comandosDe(j).find((c) => c !== comando && l[c].includes(valor));
  if (l[comando].includes(valor)) return {};
  if (outro) [l[comando], l[outro]] = [l[outro], l[comando]]; else l[comando] = [valor];
  guardar(p, j, tipo, l);
  aplicar(p);
  return { outro };
}
export function voltarAoPadrao(p, j, tipo) { guardar(p, j, tipo, null); aplicar(p); }

// Passa as listas para a entrada e refaz os nomes que o HUD, a garagem e as dicas mostram.
export function aplicar(p) {
  p.entrada.definirTrocas([0, 1].map((j) => Object.fromEntries(TIPOS.map((t) => { const l = lista(p, j, t); return [t, j === 0 ? { ...l, desvirar: l.especial } : l]; }))));
  p.chaveBotoes = null; rotular(p);
}
// Quem usa teclado vê as teclas; o drone mostra os botões de quem comanda as habilidades dele (J1 sozinho ou J2).
export function rotular(p) {
  const tipo = p.entrada.usandoTeclado && !p.hud.telas.ui.dedo ? 'teclado' : 'controle', solo = p.modoSolo(), chave = tipo + solo;
  if (chave === p.chaveBotoes) return;
  p.chaveBotoes = chave;
  const r = p.f.controles.rotulos, a = lista(p, 0, tipo), b = solo ? a : lista(p, 1, tipo), antes = JSON.stringify(r);
  for (const c of TANQUE) r[ROTULO[c] || c] = nomeDe(tipo, a[c]);
  for (const c of DRONE) r[c] = nomeDe(tipo, b[c]);
  r.desvirar = r.especial; r.tecla = tipo === 'teclado';
  if (JSON.stringify(r) !== antes) p.hud.refazer();
}
