import { padrao, NOMES_BOTOES } from './botoes.js';
import { ONDAS, FILTROS } from '../engine/audio/sintetizador.js';
import { TIPOS_ATAQUE } from '../engine/chefe.js';
import { TIPOS_HABILIDADE, ENCAIXES } from '../engine/habilidades.js';
import { montarFaixa } from '../engine/audio/musica.js';
import { lerCampo, caminhosCampo } from '../engine/melhorias.js';
import { montarEquipamentos, NIVEL_MAXIMO } from '../engine/equipamentos.js';
import { ICONES } from './icones.js';
import { DESENHOS_DRONE } from '../engine/arte-drones.js';
import { desenhoExiste } from '../engine/arte-veiculo.js';

// Confere as fichas antes de começar e devolve uma lista de erros em português.
// Assim, se uma ficha nova tiver um erro de digitação, a tela diz exatamente qual.

const CAMPOS_VEICULO = ['nome', 'vida', 'chassi', 'torre', 'rodas', 'motor', 'canhao', 'desvirar', 'explosaoMorte', 'aparencia'];
// v0.27.0: veículo com o bloco "bomba" (a Formiga) não tem torre, canhão nem cores de peça; a explosão é a da arma dela.
const SO_DE_CANHAO = ['torre', 'canhao', 'explosaoMorte', 'aparencia'];
// v0.29.0: inimigo que voa (bloco "voador"): não tem corpo físico.
const CAMPOS_VOADOR = ['nome', 'vida', 'acerto', 'voador', 'ia', 'visual'];
const CAMPOS_ARMA = ['nome', 'velocidade', 'gravidadeMult', 'intervaloTiro', 'dispersao', 'tempoVida',
  'dano', 'raioExplosao', 'impulso', 'projetil', 'explosao', 'disparo'];
const CAMPOS_IA = ['distanciaPreferida', 'distanciaMinima', 'alcance', 'imprecisao', 'atrasoPrimeiroTiro', 'pausaExtraTiro', 'intervaloMira'];
const CAMPOS_IA_BOMBA = ['distanciaAcender', 'presa', 'alcance', 'distanciaMinima'];
// Matiz (graus) de uma cor '#rrggbb' entre 0 e 60 ou acima de 330 = vermelho, laranja ou amarelo.
function corDePerigo(c) {
  const r = parseInt(c.slice(1, 3), 16) / 255, g = parseInt(c.slice(3, 5), 16) / 255, b = parseInt(c.slice(5, 7), 16) / 255;
  const M = Math.max(r, g, b), m = Math.min(r, g, b);
  if (M - m < 0.15) return false;
  let h = M === r ? ((g - b) / (M - m)) % 6 : (M === g ? (b - r) / (M - m) + 2 : (r - g) / (M - m) + 4);
  h = (h * 60 + 360) % 360;
  return h <= 60 || h >= 330;
}
const CAMPOS_DESVIRAR = ['anguloLimite', 'tempoConfirmar', 'tempoSegurar', 'tempoAutomatico', 'penalidadeVida', 'alturaReposicao'];
const CAMPOS_HABILIDADE = ['nome', 'custo', 'duracao', 'recarga', 'efeito'];

// v0.40.0: o jogo no celular (data/toque.js).
function validarToque(f, exigir) {
  const q = f.toque, o = 'data/toque.js', num = Number.isFinite;
  exigir(q && q.partida && q.camera && q.hud && q.tela, `${o}: precisa dos blocos partida, tela, camera e hud`);
  if (!q || !q.partida) return;
  const p = q.partida, R = p.referencia || {}, fracao = (x) => num(x) && x > 0 && x <= 1;
  exigir(R.largura > 0 && R.altura > 0, `${o}, partida.referencia: largura e altura da tela medida`);
  const lugar = (b, nome) => exigir(b && num(b.x) && num(b.y) && b.raio > 0 && b.x - b.raio >= 0 && b.x + b.raio <= R.largura && b.y - b.raio >= 0 && b.y + b.raio <= R.altura, `${o}, ${nome}: x, y e raio precisam caber na tela de referência`);
  lugar(p.alavanca, 'partida.alavanca');
  const nomes = ['fogo', 'lb', 'rb', 'drone1', 'especial', 'drone2', 'drone3', 'pausa', 'cancelar'], d = p.direita || {};
  for (const n of nomes) lugar(d[n], 'partida.direita.' + n);
  for (const n in d) exigir(nomes.includes(n), `${o}, partida.direita: "${n}" não é um botão da partida`);
  for (let i = 0; i < nomes.length; i++) for (let j = i + 1; j < nomes.length; j++) {
    const a = d[nomes[i]], b = d[nomes[j]];
    if (a && b) exigir(Math.hypot(a.x - b.x, a.y - b.y) >= a.raio + b.raio, `${o}: os botões "${nomes[i]}" e "${nomes[j]}" estão um em cima do outro`);
  }
  exigir(p.folga >= 0 && p.minimo >= 44, `${o}, partida: folga >= 0 e minimo >= 44 (px CSS)`);
  exigir(p.area && fracao(p.area.largura) && num(p.area.topo) && p.area.topo >= 0 && p.area.topo < 1, `${o}, partida.area: largura e topo são frações da tela`);
  exigir(p.zonaMorta >= 0 && p.zonaMorta < 1 && p.partida >= 0 && p.ganho > 0, `${o}, partida: zonaMorta (0 a 1), partida e ganho`);
  const m = p.mira || {};
  for (const k of ['arrastar', 'manter', 'giro', 'giroSozinho', 'alcance', 'folga']) exigir(m[k] > 0, `${o}, partida.mira.${k} precisa ser maior que 0`);
  exigir(m.espera >= 0 && m.espera <= 1, `${o}, partida.mira.espera: 0 a 1 segundo`);
  exigir(Number.isInteger(p.segurar) && p.segurar >= 1 && p.vibrar >= 0, `${o}, partida: segurar (passos, 1 ou mais) e vibrar (ms)`);
  for (const k of ['contorno', 'aro', 'bala', 'mira', 'claro', 'apagado', 'lb', 'rb', 'especial', 'escudo', 'conserto', 'turbo', 'drone']) exigir(p.cores && typeof p.cores[k] === 'string', `${o}, partida.cores.${k}: falta a cor`);
  exigir(p.cores && Array.isArray(p.cores.fundo) && p.cores.fundo.length === 2, `${o}, partida.cores.fundo: duas cores (miolo e borda)`);
  exigir(q.tela && q.tela.larguraMaxima >= 1920, `${o}, tela.larguraMaxima: 1920 ou mais`);
  exigir(q.tela && q.tela.lados && q.tela.lados.cada >= 50 && q.tela.lados.escuro >= 0 && q.tela.lados.escuro <= 1, `${o}, tela.lados: cada (ms, 50 ou mais) e escuro (0 a 1)`);
  const c = q.camera || {};
  exigir(c.margemEsquerda > 0 && c.margemEsquerda < 0.89 && c.margemDireita >= 0 && c.margemEsquerda + c.margemDireita < 1.6 && fracao(c.posicaoVertical) && fracao(c.piso) && c.descer >= 0 && c.descer < 0.5, `${o}, camera: margemEsquerda (0 a 0,89), margemDireita (as duas somadas, menos de 1,6), posicaoVertical e piso (0 a 1) e descer (0 a 0,5)`);
  exigir(p.alavanca && c.margemEsquerda * R.altura >= p.alavanca.x + p.alavanca.raio, `${o}, camera.margemEsquerda: menor que o fim da alavanca (o tanque ficaria embaixo dela)`);
  for (const k of ['chefe', 'combate']) exigir(c[k] && fracao(c[k].zoomMinimo) && c[k].folga >= 0, `${o}, camera.${k}: zoomMinimo (0 a 1) e folga (0 ou mais)`);
  const igual = (a, b, onde, ficha = 'data/ajustes.js') => { for (const k in a) { if (k === 'textoMinimo' || k === 'dedo') continue; exigir(b && k in b, `${o}, ${onde}.${k}: não existe em ${ficha}`); if (a[k] && typeof a[k] === 'object' && b && b[k]) igual(a[k], b[k], onde + '.' + k); else exigir(num(a[k]), `${o}, ${onde}.${k}: precisa ser um número`); } };
  igual(q.hud || {}, f.ajustes.hud, 'hud');
  // menus no toque: troca só o que existe em data/ui.js e data/garagem.js; os botões do rodapé apertam ações que existem
  igual(q.ui || {}, f.ui, 'ui', 'data/ui.js'); igual(q.garagem || {}, f.garagem, 'garagem', 'data/garagem.js');
  const dd = (q.ui && q.ui.dedo) || {}, h12 = 1080 * p.minimo / 480;   // 480 = celular alto; em telas menores a área do toque é aumentada
  exigir(dd.altura >= Math.min(96, h12) - 1 && dd.letra >= 36 && dd.espaco >= 0 && dd.y + dd.altura / 2 <= 1080, `${o}, ui.dedo: altura (96 ou mais), letra (36 ou mais), espaco e y (dentro da tela)`);
  for (const b of ['A', 'B', 'X', 'Y']) { const u = dd.botoes && dd.botoes[b]; exigir(u && f.controles.botoes[u.acao] && u.icone && f.ui.cores[u.cor], `${o}, ui.dedo.botoes.${b}: acao (data/controles.js), icone e cor (data/ui.js)`); }
  const tt = f.textos.toqueTroca;
  exigir(Array.isArray(tt) && tt.every((l) => { try { new RegExp(l[0]); return l.length === 2 && typeof l[1] === 'string'; } catch (_) { return false; } }), 'data/textos.js, toqueTroca: cada linha é [procura, troca]');
  exigir(['andar', 'atirar', 'poderes', 'especial', 'drone', 'pausa'].every((k) => f.textos.controlesToque && f.textos.controlesToque[k]), 'data/textos.js, controlesToque: falta um dos textos');
  exigir(['trancada', 'trancadaO', 'trancadaA', 'casa'].every((k) => f.textos.oficina && f.textos.oficina[k]), 'data/textos.js, oficina: falta trancada, trancadaO, trancadaA ou casa (v0.41.0)');
  const cc = f.textos.controleCaiu;
  exigir(cc && ['titulo', 'religar', 'xbox', 'toque', 'teclado', 'outro', 'semDrone'].every((k) => cc[k]) && Array.isArray(cc.jogador) && cc.jogador.length === 2, 'data/textos.js, controleCaiu: falta um dos textos (e "jogador" tem dois)');
  exigir(f.ui.controleCaiu && f.ui.controleCaiu.painel && f.ui.controleCaiu.botao, 'data/ui.js, controleCaiu: precisa de painel e botao');
  const t = f.textos.toque || {};
  for (const k in t) exigir(k in f.textos, `data/textos.js, toque.${k}: não existe texto com esse nome`);
}
// v0.42.0: o robô do jogador, em 3D (data/robo.js). As peças que o modelo sabe fazer (vendor/robo-3d/fonte/modelo.js):
const MODELO_ROBO = {
  cabeca: ['antena', 'bone', 'fones', 'gato', 'palha', 'capacete', 'moicano', 'cartola', 'viking', 'coroa'],
  olho: ['redondos', 'serios', 'grandes', 'felizes', 'bravos', 'pisca', 'coracao', 'estrela'],
  pad: ['liso', 'duas', 'listras', 'camuflado', 'onca', 'raios', 'estrelas', 'chamas'],
  ades: ['nada', 'estrela', 'raio', 'coracao', 'pata', 'sete', 'foguete', 'dino', 'brasil'],
  costas: ['nada', 'cachecol', 'gravata', 'mochila', 'capa', 'asas', 'jato']
};
const COR_PARTE = { cabeca: 'corCabeca', olho: 'luz', pad: 'cor', ades: 'corAdes', costas: 'corCostas' };
// Viagem pelo mapa (v0.43.0): data/viagem.js e as estradas de data/mapa-fases.js.
// v0.44.0: o robô colado nas pinturas (data/robo.js: pinturas, titulo e padrao.poses).
function validarPinturas(f, exigir) {
  const o = 'data/robo.js', R = f.robo || {}, n = (v) => Number.isFinite(v), P = (R.padrao || {}).poses || {}, T = R.titulo || {};
  exigir(P.arquivo && P.escala > 0 && Array.isArray(P.ordem), `${o}, padrao.poses: precisa de arquivo, escala e ordem`);
  exigir(n(R.esperaPintura) && R.esperaPintura > 0, `${o}: "esperaPintura" precisa ser maior que 0`);
  exigir(T.arquivo && T.vazia && T.lugar && T.arquivo === f.historia.arquivos.quadros.titulo.arquivo, `${o}, titulo: precisa de arquivo (o mesmo do quadro "titulo" da história), vazia e lugar`);
  const lugares = { ...(R.pinturas || {}), ...(T.lugar ? { titulo: T.lugar } : {}) };
  exigir(Object.keys(R.pinturas || {}).length, `${o}: falta o bloco "pinturas"`);
  for (const u in lugares) {
    const L = lugares[u], onde = `${o}, pintura "${u}"`;
    exigir(Array.isArray(L.cabeca) && L.cabeca.length === 2 && L.cabeca.every(n) && L.ppu > 0 && n(L.borda) && L.borda > L.cabeca[1], `${onde}: precisa de cabeca [x, y], ppu e borda (abaixo da cabeça)`);
    exigir((P.ordem || []).includes(L.pose), `${onde}: a pose "${L.pose}" não está em padrao.poses.ordem`);
    exigir(!L.vidro || (Array.isArray(L.vidro) && L.vidro.length === 4 && L.vidro.every(n)), `${onde}: vidro precisa de 4 números (cor e transparência)`);
  }
}
function validarViagem(f, exigir) {
  const o = 'data/viagem.js', q = f.viagem, E = (f.mapaFases || {}).estradas || {}, n = (v) => Number.isFinite(v), pos = (v) => n(v) && v > 0, par = (v) => Array.isArray(v) && v.length === 2 && v.every(n);
  exigir(q && q.trechos && q.folhas && q.tamanho && q.velocidade && q.tela, `${o}: precisa dos blocos trechos, folhas, tamanho, velocidade e tela`);
  if (!q || !q.trechos || !q.folhas || !q.tamanho || !q.velocidade || !q.tela) return;
  for (const k in q.trechos) {
    const [a, b, c] = k.split('>');
    exigir(a && b && !c && f.fases[a] && f.fases[b], `${o}, trechos: "${k}" precisa ser "fase de saída>fase de chegada"`);
    exigir(E[q.trechos[k]], `${o}, trechos "${k}": a estrada "${q.trechos[k]}" não existe em data/mapa-fases.js`);
  }
  for (const k in E) {
    exigir(Array.isArray(E[k].pontos) && E[k].pontos.length > 2 && E[k].pontos.every(par), `data/mapa-fases.js, estradas "${k}": precisa de 3 pontos [x, y] ou mais`);
    exigir(!E[k].morro || (E[k].morro.length === 2 && E[k].morro.every(par)), `data/mapa-fases.js, estradas "${k}": morro precisa de dois pontos (onde some e onde volta)`);
  }
  for (const id of Object.keys(f.veiculos).filter((v) => f.veiculos[v].garagem)) exigir(q.folhas[id], `${o}, folhas: falta o veículo "${id}"`);
  for (const id in q.folhas) {
    const v = q.folhas[id], onde = `${o}, folhas "${id}"`, andante = 'passos' in v;
    if (v.voa) { exigir(pos(v.altura) && pos(v.tamanho) && f.veiculos[id] && f.veiculos[id].voo, `${onde}: com "voa", precisa de altura e tamanho, e o veículo de um bloco "voo"`); continue; }   // v0.54.0
    exigir(typeof v.arquivo === 'string' && v.arquivo && pos(v.largura) && pos(v.altura) && pos(v.porUnidade) && (andante || (par(v.quadro) && pos(v.colunas) && par(v.pe))), `${onde}: precisa de arquivo, largura, altura e porUnidade (e, sem passos, de quadro, colunas e pe)`);
    exigir(andante ? pos(v.passos) && pos(v.direcoes) && pos(v.porVolta) && pos(v.tamanho) : pos(v.poses) && pos(v.passo), `${onde}: precisa de poses e passo, ou de direcoes, passos, porVolta e tamanho`);
    if (par(v.quadro)) exigir(v.colunas * v.quadro[0] <= v.largura && Math.ceil(v.poses / v.colunas) * v.quadro[1] <= v.altura, `${onde}: os quadros não cabem na folha`);
    if (andante) for (const d of Object.keys(v.quadros || { nenhuma: [] })) exigir(d >= 0 && d < v.direcoes && v.quadros[d].length === v.passos + 1 && v.quadros[d].every((c) => c.length === 6 && c.every(n) && c[0] >= 0 && c[1] >= 0 && c[0] + c[2] <= v.largura && c[1] + c[3] <= v.altura), `${onde}: quadros da direção "${d}" precisam ser passos + 1 recortes de seis números, dentro da folha`);
  }
  const T = q.tita || {}, bom = (t) => t && Number.isInteger(t.passos) && t.passos >= 4 && t.passos <= 24 && t.porUnidade >= 8 && t.porUnidade <= 40;
  exigir(bom(T) && bom(T.leve) && bom(T.muitas) && pos(T.muitas.mais) && pos(T.espera), `${o}, tita: precisa de passos (4 a 24), porUnidade (8 a 40) e espera, e dos blocos muitas (com mais) e leve, com passos e porUnidade`);
  for (const k of ['longe', 'perto', 'yLonge', 'yPerto']) exigir(pos(q.tamanho[k]), `${o}, tamanho: "${k}" precisa ser maior que 0`);
  for (const k of ['tanque', 'tita', 'escondido']) exigir(pos(q.velocidade[k]), `${o}, velocidade: "${k}" precisa ser maior que 0`);
  exigir(n(q.velocidade.espera) && q.velocidade.espera >= 0 && pos(q.robo) && pos(q.cabeca), `${o}: precisa de velocidade.espera, robo e cabeca`);
  exigir(q.tela.zoom >= 1 && q.tela.zoomFim >= 1 && pos(q.tela.nome) && n(q.tela.faixa) && q.tela.faixa >= 0, `${o}, tela: precisa de zoom e zoomFim (1 ou mais), nome e faixa`);
  for (const k in q.surpresas || {}) {
    const u = q.surpresas[k], onde = `${o}, surpresas "${k}"`;
    exigir(E[k] && u.desenho === 'tentaculo' && par(u.em) && pos(u.falta) && n(u.olho) && f.audio.efeitos[u.som], `${onde}: precisa de uma estrada que exista, desenho ("tentaculo"), em [x, y], falta, olho e um som que exista`);
  }
  exigir(typeof (f.textos || {}).viagemParada === 'string' && f.textos.viagemParada, 'data/textos.js: falta "viagemParada"');
  for (const id in f.historia.filmes) { const r = f.historia.filmes[id].viagem; exigir(r === undefined || E[r], `filme "${id}": a estrada "${r}" não existe em data/mapa-fases.js`); }
}
function validarRoboFicha(f, exigir) {
  const to = (f.textos || {}).oficinaRobo || {};
  for (const k of ['parte', 'surpresa', 'verTanque', 'verOficina', 'trocar', 'outroTanque', 'cor', 'gira', 'arraste', 'semFoto']) exigir(typeof to[k] === 'string' && to[k], `data/textos.js, oficinaRobo: falta "${k}"`);
  const jm = (f.ui.menu.jogadores || {}).veiculo || {}, jl = jm.larguras || {}, jr = (f.ui.resultado || {}).robo || {};
  exigir(Number.isFinite(jm.x) && Number.isFinite(jm.baixo) && jl.outros > 0 && Object.keys(jl).every((k) => jl[k] > 0 && (k === 'outros' || f.veiculos[k])), 'data/ui.js, menu.jogadores.veiculo: precisa de x, baixo e larguras (outros e, se quiser, um tanque)');
  const le = (f.ui.entrada || {}).larguras || {}; exigir(le.outros > 0 && Object.keys(le).every((k) => le[k] > 0 && (k === 'outros' || f.veiculos[k])), 'data/ui.js, entrada.larguras: precisa de "outros" e só nomes de tanques, com números maiores que 0');
  exigir(['x', 'y', 'alto', 'pulo'].every((k) => Number.isFinite(jr[k])) && jr.alto > 0, 'data/ui.js, resultado.robo: precisa de x, y, alto e pulo (números)');
  const r = f.robo, o = 'data/robo.js';
  const blocos = ['padrao', 'partes', 'opcoes', 'figuras', 'olhar', 'piloto', 'mapa'];
  exigir(r && blocos.every((k) => r[k]), `${o}: precisa dos blocos ${blocos.join(', ')}`);
  if (!r || !blocos.every((k) => r[k])) return;
  const num = (x) => typeof x === 'number' && Number.isFinite(x), hex = (c) => /^#[0-9a-f]{6}$/i.test(c || '');
  for (const k of ['ficha', 'lado', 'corpo', 'voltas']) exigir(typeof r.padrao[k] === 'string' && r.padrao[k], `${o}, padrao: falta "${k}" (o caminho do arquivo)`);
  for (const c of [...Object.keys(MODELO_ROBO), 'luz', 'cor']) {
    const l = r.opcoes[c], oc = `${o}, opcoes.${c}`, corSo = c === 'luz' || c === 'cor';
    exigir(Array.isArray(l) && l.length > 0, `${oc}: precisa ser uma lista com pelo menos uma opção`);
    if (!Array.isArray(l) || !l.length) continue;
    exigir(new Set(l.map((q) => q.id)).size === l.length, `${oc}: há dois itens com o mesmo id`);
    exigir(l[0].preco === 0, `${oc}: a primeira opção é a do robô novo, então o preço dela precisa ser 0`);
    l.forEach((q, i) => {
      const oi = `${oc}, item ${i + 1} ("${q.id}")`;
      exigir(/^[a-z0-9_]+$/.test(q.id || ''), `${oi}: "id" só pode ter letras minúsculas sem acento, números e _`);
      exigir(typeof q.nome === 'string' && q.nome, `${oi}: falta "nome"`);
      exigir(Number.isInteger(q.preco) && q.preco >= 0, `${oi}: "preco" precisa ser um número inteiro (0 = grátis)`);
      if (corSo) { exigir(hex(q.cor), `${oi}: "cor" precisa ser como '#5aa0eb'`); exigir(q.preco === 0, `${oi}: cor é sempre grátis, então o preço precisa ser 0`); return; }
      exigir(MODELO_ROBO[c].includes(q.modelo || q.id), `${oi}: o modelo 3D não tem a peça "${q.modelo || q.id}" (tem: ${MODELO_ROBO[c].join(', ')}). Use uma delas em "modelo"`);
      if (q.cores) exigir(['cabeca', 'ades', 'costas'].includes(c) && Array.isArray(q.cores) && q.cores.length > 0 && q.cores.every(hex), `${oi}: "cores" precisa ser uma lista de cores como '#5aa0eb', ou null (olhos e pintura usam as listas luz e cor)`);
    });
  }
  for (const c in r.opcoes) exigir(MODELO_ROBO[c] || c === 'luz' || c === 'cor', `${o}, opcoes.${c}: lista desconhecida`);
  exigir(r.opcoes.ades && r.opcoes.ades.some((q) => q.cores), `${o}, opcoes.ades: pelo menos um adesivo precisa ter "cores"`);
  const itens = Object.values(r.partes).map((p) => p.item);
  for (const [id, p] of Object.entries(r.partes)) {
    exigir(p.nome && ['y', 'd', 'gira'].every((k) => num(p[k])) && p.d > 8 && p.d < 60, `${o}, partes.${id}: precisa de nome, y, d (8 a 60) e gira`);
    if (!p.item && id === 'inteiro') continue;   // o robô inteiro: só para ver
    exigir(MODELO_ROBO[p.item] && p.cor === COR_PARTE[p.item], `${o}, partes.${id}: "item" precisa ser ${Object.keys(MODELO_ROBO).join(', ')}, com "cor" igual a ${COR_PARTE[p.item] || 'o campo da cor dele'}`);
  }
  for (const c in MODELO_ROBO) exigir(itens.filter((q) => q === c).length === 1, `${o}: a lista "${c}" precisa aparecer em uma (e só uma) das partes`);
  for (const k of ['lado', 'corpo', 'mapa', 'giro', 'voltas']) exigir(num(r.figuras[k]) && r.figuras[k] >= 0.2 && r.figuras[k] <= 2, `${o}, figuras.${k}: precisa ficar entre 0,2 e 2`);
  exigir(num(r.figuras.espera) && r.figuras.espera >= 5 && r.figuras.espera <= 60, `${o}, figuras.espera: de 5 a 60 segundos`);
  const h = r.olhar;
  exigir(Array.isArray(h.cada) && h.cada.length === 2 && h.cada.every(num) && h.cada[0] > 0 && h.cada[1] >= h.cada[0], `${o}, olhar.cada: precisa ser [mínimo, máximo] em segundos`);
  for (const k of ['vira', 'fica', 'projetil']) exigir(num(h[k]) && h[k] > 0, `${o}, olhar.${k}: precisa ser maior que 0`);
  for (const k of ['depoisDoDano', 'comecoDoChefe']) exigir(num(h[k]) && h[k] >= 0, `${o}, olhar.${k}: precisa ser 0 ou mais`);
  exigir(num(h.vidaMinima) && h.vidaMinima >= 0 && h.vidaMinima <= 1, `${o}, olhar.vidaMinima: fica entre 0 e 1 (0.4 = 40%)`);
  for (const k of ['altura', 'velocidade', 'velocidadeLonge', 'passo']) exigir(num(r.mapa[k]) && r.mapa[k] > 0, `${o}, mapa.${k}: precisa ser maior que 0`);
  for (const id in r.piloto) {
    const q = r.piloto[id], op = `${o}, piloto.${id}`;
    exigir(f.veiculos[id], `${op}: o tanque "${id}" não existe`);
    exigir(['escala', 'x', 'y'].every((k) => num(q[k])) && q.escala > 0 && q.escala < 2, `${op}: precisa de escala (maior que 0), x e y`);
    if (q.apagar) exigir(Array.isArray(q.apagar) && q.apagar.length === 4 && q.apagar.every(num), `${op}, apagar: precisa ser [x, y, largura, altura]`);
    if (q.janela) exigir(Array.isArray(q.janela) && q.janela.length >= 6 && q.janela.length % 2 === 0 && q.janela.every(num), `${op}, janela: precisa ser uma lista de pares x, y (3 pontos ou mais)`);
  }
}

export function validarFichas(f) {
  const erros = [];
  const exigir = (cond, msg) => { if (!cond) erros.push(msg); };
  const faltando = (obj, campos, onde) => {
    for (const c of campos) exigir(obj && obj[c] !== undefined, `${onde}: falta o campo "${c}"`);
  };

  validarRoboFicha(f, exigir);
  validarViagem(f, exigir);
  validarPinturas(f, exigir);
  validarToque(f, exigir);
  for (const [id, v] of Object.entries(f.veiculos)) {
    const onde = `veículo "${id}"`;
    faltando(v, v.voador ? CAMPOS_VOADOR : v.bomba ? CAMPOS_VEICULO.filter((c) => !SO_DE_CANHAO.includes(c)) : CAMPOS_VEICULO, onde);
    validarBomba(f, v, onde, exigir);
    validarVoador(f, v, onde, exigir);
    if (v.canhao) exigir(f.armas[v.canhao.arma], `${onde}: a arma "${v.canhao.arma}" não existe em data/armas`);
    validarVoo(f, v, onde, exigir);
    if (v.rodas && !v.voo) exigir(Array.isArray(v.rodas.posicoesX) && v.rodas.posicoesX.length >= 1, `${onde}: rodas.posicoesX precisa ter pelo menos uma roda`);
    if (v.ia && v.ia.tipo !== 'voador' && v.ia.tipo !== 'nadador') faltando(v.ia, v.ia.tipo === 'bomba' ? CAMPOS_IA_BOMBA : CAMPOS_IA, `${onde} (bloco ia)`);
    if (v.desvirar) faltando(v.desvirar, CAMPOS_DESVIRAR, `${onde} (bloco desvirar)`);
    if (v.habilidades) validarHabilidades(f, v.habilidades, onde, exigir, faltando);
    if (v.agua) validarHabilidades(f, v.agua, `${onde}, agua`, exigir, faltando);   // v0.55.0
    if (v.equipamentos) validarInicial(f, v, onde, 'tanque', exigir);
    // v0.16.0: tanque pintado (data/veiculos/pecas-pintadas-<id>.js, gerado pelo script)
    const vis = v.visual || {};
    if (vis.pintado && !(vis.robo)) {
      const pt = vis.pintado, refaz = `(rode python ferramentas/processar_cenario.py pintado-tanque ${id})`;
      exigir(typeof pt.arquivo === 'string' && pt.escala > 0 && Array.isArray(pt.origem) && pt.pecas && pt.rodas && pt.juntas && pt.esteira,
        `${onde}: visual.pintado incompleto ${refaz}`);
      for (const n of ['casco', 'torre', 'piloto', 'cano']) exigir(pt.pecas && pt.pecas[n], `${onde}: visual.pintado sem a peça "${n}" ${refaz}`);
      const tipos = pt.rodas ? Object.values(pt.rodas).map((r) => r.tipo) : [];
      exigir(tipos.includes('guia') && tipos.includes('motriz') && tipos.filter((t) => t === 'apoio').length >= 1,
        `${onde}: visual.pintado.rodas precisa de polia (guia), roda dentada (motriz) e rodas de apoio ${refaz}`);
    }
    exigir(!vis.modo || vis.robo || ['codigo', 'pintado'].includes(vis.modo), `${onde}: visual.modo precisa ser 'codigo' ou 'pintado'`);
    exigir(vis.modo !== 'pintado' || vis.pintado || v.voo, `${onde}: visual.modo 'pintado' precisa de visual.pintado`);
  }
  for (const [id, a] of Object.entries(f.armas)) {
    if (a.raio) {
      // v0.37.0: arma "raio" (Vaga-lume): sem projétil
      const or = `arma "${id}", bloco raio`, u = a.raio, cor = (c) => /^#[0-9a-f]{6}$/i.test(c);
      faltando(a, CAMPOS_ARMA.filter((c) => !['projetil', 'explosao', 'raioExplosao', 'impulso', 'tempoVida'].includes(c)), `arma "${id}"`);
      exigir(a.intervaloTiro > 0 && a.dano >= 0 && a.velocidade > 0, `arma "${id}": intervaloTiro e velocidade maiores que 0, dano 0 ou mais`);
      exigir(u.cone > 0 && u.cone <= 45, `${or}: "cone" vai de 0 a 45 graus (para cada lado da mira)`);
      for (const c of ['alcance', 'salto', 'duracao', 'forma', 'largura', 'clarao', 'faisca']) exigir(u[c] > 0, `${or}: "${c}" precisa ser maior que 0`);
      exigir(u.quebra >= 0, `${or}: "quebra" precisa ser 0 ou mais (m)`);
      exigir(u.clarao <= 1.5, `${or}: "clarao" até 1,5 m (nada de clarão grande: criança joga)`);
      exigir(Array.isArray(u.fracoes) && u.fracoes.length >= 1 && u.fracoes.every((q, i) => q > 0 && q <= 1 && (!i || q <= u.fracoes[i - 1])), `${or}: "fracoes" precisa ser uma lista de 0 a 1, sem subir (dano no 1º, 2º, 3º alvo)`);
      exigir(cor(u.cor) && cor(u.miolo), `${or}: "cor" e "miolo" precisam ser #rrggbb`);
      exigir(a.disparo && a.disparo.tamanho > 0, `arma "${id}", disparo: precisa de "tamanho" (sem projétil, ele não tem de onde tirar)`);
    } else if (a.feixe) {
      // v0.38.0: arma "feixe" (canhão de raio do tanque): sem projétil, com carga
      const ofe = `arma "${id}", bloco feixe`, u = a.feixe, cor = (c) => /^#[0-9a-f]{6}$/i.test(c);
      faltando(a, CAMPOS_ARMA.filter((c) => !['projetil', 'explosao', 'raioExplosao', 'tempoVida'].includes(c)), `arma "${id}"`);
      for (const c of ['carga', 'largura', 'alcance', 'duracao']) exigir(u[c] > 0, `${ofe}: "${c}" precisa ser maior que 0`);
      exigir(u.carga < a.intervaloTiro, `${ofe}: "carga" precisa ser menor que intervaloTiro (ela conta dentro dele)`);
      exigir(u.duracao >= 0.15, `${ofe}: "duracao" precisa ter pelo menos 0,15 s (menos que isso vira uma piscada)`);
      exigir(u.largura <= 0.6, `${ofe}: "largura" até 0,6 m (nada de clarão grande: criança joga)`);
      exigir(u.danoObjetos === undefined || u.danoObjetos >= 0.3, `${ofe}: "danoObjetos" é um raio de 0,3 m ou mais (ou apague o campo)`);
      exigir(cor(u.cor) && cor(u.miolo), `${ofe}: "cor" e "miolo" precisam ser #rrggbb`);
      exigir(!u.turbo || (u.turbo.carga > 0 && u.turbo.intervalo > u.turbo.carga), `${ofe}, turbo: precisa de "carga" maior que 0 e "intervalo" maior que ela`);
      exigir(a.dano >= 0 && a.velocidade > 0, `arma "${id}": velocidade maior que 0 e dano 0 ou mais`);
      exigir(a.disparo && a.disparo.tamanho > 0, `arma "${id}", disparo: precisa de "tamanho" (sem projétil, ele não tem de onde tirar)`);
    } else faltando(a, CAMPOS_ARMA, `arma "${id}"`);
    // v0.38.0: canos que embalam (metralhadora giratória) e o cartão da arma na garagem
    if (a.giro) {
      const u = a.giro, og = `arma "${id}", bloco giro`;
      for (const c of ['subir', 'descer']) exigir(u[c] > 0, `${og}: "${c}" precisa ser maior que 0 (segundos)`);
      exigir(u.minimo > 0 && u.minimo <= 1, `${og}: "minimo" é uma fração da cadência, de 0 a 1 (0 = nunca atiraria)`);
      exigir(!a.feixe, `arma "${id}": use "giro" ou "feixe", não os dois`);
    }
    if (a.loja) {
      const u = a.loja, ol = `arma "${id}", bloco loja`;
      faltando(u, ['nome', 'preco', 'desenho', 'explica', 'pecas'], ol);
      exigir(Number.isInteger(u.preco) && u.preco >= 0, `${ol}: "preco" precisa ser um número inteiro, 0 ou mais`);
      exigir(Array.isArray(u.pecas) && u.pecas.length === 5 && u.pecas.every((q) => typeof q === 'string' && q), `${ol}: "pecas" precisa ter 5 nomes (uma peça por nível)`);
      if (u.origem !== undefined) {   // v0.41.0: a arma vem com este tanque
        const t = f.garagem.tanques.includes(u.origem) && f.veiculos[u.origem];
        exigir(t && t.garagem && t.garagem.armas && t.garagem.armas[0] === id, `${ol}: "origem" ("${u.origem}") precisa ser um tanque da garagem com esta arma em primeiro na lista "armas"`);
        exigir(u.preco === 0, `${ol}: arma com "origem" não se compra (vem com o tanque), então "preco" precisa ser 0`);
      }
    }
    if (a.antebraco !== undefined) exigir(a.antebraco === true && !a.loja && a.projetil, `arma "${id}": "antebraco" é true, só em arma de projétil e sem o bloco "loja" (ela é só do robô)`);
    if (a.turbo) {
      exigir(a.turbo.rajada >= 1 && a.turbo.intervalo > 0 && a.turbo.multiplicadorDano > 0,
        `arma "${id}", bloco turbo: precisa de rajada (1 ou mais), intervalo e multiplicadorDano maiores que 0`);
    }
    if (a.cratera) exigir(a.cratera.raio > 0.5 && a.cratera.profundidade > 0, `arma "${id}", bloco cratera: precisa de raio (maior que 0,5) e profundidade`);
    if (a.guiado) faltando(a.guiado, ['cone', 'alcance', 'curvaMaxima'], `arma "${id}" (bloco guiado)`);
  }

  for (const [id, s] of Object.entries(f.suportes)) {
    const onde = `suporte "${id}"`;
    faltando(s, ['nome', 'seguir', 'arma', 'mira', 'energia', 'habilidades', 'iaAutomatica', 'aparencia'], onde);
    exigir(f.armas[s.arma], `${onde}: a arma "${s.arma}" não existe em data/armas`);
    if (s.armaTurbo !== undefined) exigir(f.armas[s.armaTurbo], `${onde}: a armaTurbo "${s.armaTurbo}" não existe em data/armas`);
    if (s.mira) faltando(s.mira, ['velocidadeMaxima', 'expoente', 'limiarAnalogico', 'suavidade'], `${onde} (bloco mira)`);
    for (const [nome, h] of Object.entries(s.habilidades || {})) {
      faltando(h, CAMPOS_HABILIDADE, `${onde}, habilidade "${nome}"`);
      exigir(f.controles.botoes[nome], `${onde}: a habilidade "${nome}" não tem botão em data/controles.js (botoes.${nome})`);
    }
    if (s.equipamentos) validarInicial(f, s, onde, 'drone', exigir);
    // v0.12.0: desenho, mini-abelhas, reforço das habilidades e barras da garagem
    const ap = s.aparencia || {};
    if (s.dentroDe !== undefined) exigir(f.veiculos[s.dentroDe] && f.veiculos[s.dentroDe].tripulante === id, `${onde}, dentroDe: o veículo "${s.dentroDe}" precisa existir e ter tripulante: '${id}' (data/veiculos)`);
    else exigir(ap.arma && Array.isArray(ap.arma.pivo) && ap.arma.pivo.length === 2 && ap.arma.cano > 0, `${onde}, aparencia.arma: precisa de pivo [x, y] e cano (de onde sai o tiro)`);
    if (ap.desenho !== undefined) exigir(DESENHOS_DRONE.includes(ap.desenho), `${onde}, aparencia.desenho: "${ap.desenho}" não existe (use ${DESENHOS_DRONE.join(', ')} ou apague a linha para o desenho do Beija-flor)`);
    // v0.19.0: drone pintado (data/suportes/pecas-pintadas-<id>.js, gerado pelo script)
    exigir(!ap.modo || ['codigo', 'pintado'].includes(ap.modo), `${onde}, aparencia.modo: precisa ser 'codigo' ou 'pintado'`);
    if (ap.modo === 'pintado') {
      const pt = ap.pintado, refaz = `(rode python ferramentas/processar_cenario.py pintado-drone ${id})`;
      exigir(pt && typeof pt.arquivo === 'string' && pt.escala > 0 && pt.pecas && pt.arma && Array.isArray(pt.arma.pivo) && Array.isArray(pt.arma.boca), `${onde}, aparencia.pintado incompleto ${refaz}`);
      for (const n of ['corpo', 'arma', ...((pt && pt.helices) || []).map((h) => h.peca), ...((pt && pt.asas) || []).map((w) => w.peca)]) exigir(pt && pt.pecas && pt.pecas[n], `${onde}, aparencia.pintado sem a peça "${n}" ${refaz}`);
      exigir(!ap.piscarOlhos || (pt && pt.olhos && pt.palpebra), `${onde}, aparencia.piscarOlhos precisa de "olhos" e "palpebra" em data/suportes/partes/${id}-pintado.js`);
      // v0.21.0: asas batendo, chama dos jatinhos e olho que acompanha a mira (opcionais)
      const par = (q) => Array.isArray(q) && q.length === 2 && q.every((n) => typeof n === 'number');
      for (const w of (pt && pt.asas) || []) {
        const oa = `${onde}, asa "${w.peca}" (data/suportes/partes/${id}-pintado.js)`;
        exigir(par(w.eixo), `${oa}: precisa de eixo [x, y] (o ombro, onde ela gira)`);
        exigir(w.lado === 1 || w.lado === -1, `${oa}: lado precisa ser 1 (asa da direita da arte) ou -1 (da esquerda)`);
        if (w.chama) {
          exigir(par(w.chama.boca) && typeof w.chama.graus === 'number' && w.chama.largura > 0 && w.chama.comprimento > 0, `${oa}, chama: precisa de boca [x, y], graus, largura e comprimento`);
          const ch = ap.chama || {};
          exigir(Array.isArray(ch.cores) && ch.cores.length === 3 && ch.cores.every((c) => /^#[0-9a-f]{6}$/i.test(c)), `${onde}, aparencia.chama: precisa de cores com três cores #rrggbb (fora, meio e dentro)`);
          exigir(ch.treme >= 0 && ch.treme < 1 && ch.correndo >= 0 && ch.velocidadeCheia > 0, `${onde}, aparencia.chama: precisa de treme (0 a 1), correndo (0 ou mais) e velocidadeCheia (m/s)`);
        }
      }
      if (pt && pt.asas) exigir(ap.batidaAsas > 0 && ap.amplitudeAsas > 0 && ap.amplitudeAsas <= 30, `${onde}, aparencia: drone com asas precisa de batidaAsas (batidas por segundo) e amplitudeAsas (graus, até 30)`);
      if (pt && pt.olhoMira) exigir(par(pt.olhoMira.centro) && pt.olhoMira.raio > 0 && pt.olhoMira.anda >= 0 && /^#[0-9a-f]{6}$/i.test(pt.olhoMira.cor), `${onde}, olhoMira: precisa de centro [x, y], raio, anda e cor #rrggbb`);
      // v0.37.0: lanterna da cauda (Vaga-lume)
      const lt = ap.lanterna;
      if (lt) exigir(par(lt.centro) && lt.raio > 0 && lt.abertura >= 1 && lt.abertura <= 3 && lt.ritmo > 0 && lt.ritmo <= 3 && /^#[0-9a-f]{6}$/i.test(lt.cor) && ['fraca', 'forte', 'tiro'].every((n) => lt[n] >= 0 && lt[n] <= 1),
        `${onde}, aparencia.lanterna: precisa de centro [x, y], raio, abertura (1 a 3), cor #rrggbb, ritmo (até 3 por segundo) e fraca, forte e tiro (0 a 1)`);
      exigir(!ap.piscarComTanque || (ap.piscar && ap.piscar.duracao > 0), `${onde}, aparencia.piscarComTanque precisa do bloco "piscar" (cor, alfa, duracao)`);
    }
    if (s.danoChefe !== undefined) exigir(s.danoChefe > 0, `${onde}: danoChefe precisa ser maior que 0 (1 = sem bônus contra chefes)`);
    if (s.ajudantes) {
      faltando(s.ajudantes, ['quantidade', 'arma', 'alcance', 'intervalo'], `${onde} (bloco ajudantes)`);
      exigir(f.armas[s.ajudantes.arma], `${onde}, ajudantes: a arma "${s.ajudantes.arma}" não existe em data/armas`);
      exigir(Number.isInteger(s.ajudantes.quantidade) && s.ajudantes.quantidade >= 0 && s.ajudantes.alcance > 0 && s.ajudantes.intervalo > 0,
        `${onde}, ajudantes: "quantidade" inteira, "alcance" e "intervalo" maiores que 0`);
    }
    const ref = s.equipamentos && s.equipamentos.reforco;
    if (ref) for (const [c, v] of Object.entries(ref)) exigir(typeof v === 'number' && v > 0 && c.startsWith('efeito.'), `${onde}, equipamentos.reforco: "${c}" precisa ser um campo "efeito.<nome>" com um número maior que 0`);
    const gb = s.garagem;
    if (gb) {
      if (gb.preco !== undefined) exigir(Number.isInteger(gb.preco) && gb.preco >= 0, `${onde}, garagem.preco: número inteiro (0 = já vem com o jogo)`);
      for (const k of ['ataque', 'cura', 'energia']) {
        const v = gb.atributos && gb.atributos[k];
        exigir(typeof v === 'number' && v >= 0 && v <= 10, `${onde}, garagem.atributos.${k}: precisa ser um número de 0 a 10`);
      }
    }
  }

  const solo = f.controles.soloHabilidadesNoJogador1;
  exigir(solo === undefined || typeof solo === 'boolean',
    'data/controles.js: "soloHabilidadesNoJogador1" precisa ser true ou false');

  validarChefes(f, exigir, faltando);
  validarDestruicao(f, exigir, faltando);
  validarEfeitos(f, exigir, faltando);
  validarVisuais(f, exigir);
  validarGaragem(f, exigir, faltando);
  validarEquipamentos(f, exigir, faltando);
  validarInterface(f, exigir, faltando);
  validarBarras(f, exigir);

  for (const [id, m] of Object.entries(f.modos)) validarOndas(f, m.ondas, `modo "${id}"`, exigir);
  for (const [id, m] of Object.entries(f.modos)) if (m.ritmo !== undefined) {   // v0.49.3
    const o = `modo "${id}" (data/modos), ritmo`, r = m.ritmo || {};
    for (const k of ['lutaNoFim', 'folga', 'cheia', 'intervalo', 'pausa', 'vazio', 'vivos']) exigir(Number.isFinite(r[k]) && r[k] >= 0, `${o}: falta o número "${k}" (0 ou mais)`);
    exigir(!(r.cheia <= 0) && !(r.intervalo <= 0) && !(r.pausa <= 0), `${o}: "cheia", "intervalo" e "pausa" precisam ser maiores que 0`);
    exigir(!(r.folga > 1) && !(r.cheia > 1), `${o}: "folga" e "cheia" são partes da pista, de 0 a 1`);
    exigir(!(r.intervalo > m.intervaloSurgimento) && !(r.pausa > m.pausaEntreOndas), `${o}: "intervalo" e "pausa" não podem ser maiores que intervaloSurgimento e pausaEntreOndas (quem corre esperaria mais)`);
  }
  validarTorres(f, exigir, faltando);
  validarAreaTeste(f, exigir);
  validarAjudaJ2(f, exigir);
  validarBotoes(f, exigir);
  validarFases(f, exigir, faltando);
  validarBonus(f, exigir);
  if (f.historia) validarHistoria(f, exigir, faltando);
  // Qualidade (data/qualidade.js): perfis "alta" e "leve", padrão válido.
  const pa = f.ajustes.preparo;
  exigir(pa && pa.lote > 0 && pa.descanso >= 0 && pa.aviso >= 0 && pa.nosMenus >= 0, 'data/ajustes.js: preparo precisa de lote (maior que 0), descanso, aviso e nosMenus');
  // Pintura agrupada (v0.22.0): rodas remontadas de vez em quando e partículas em camadas; vale também para cada perfil.
  const graficosOk = (g, onde) => {
    exigir(!g || g.rodagem === undefined || (g.rodagem >= 0 && g.rodagem <= 0.2), onde + ': graficos.rodagem (segundos) deve ficar entre 0 e 0.2');
    exigir(!g || g.camadasParticulas === undefined || [1, 2, 3].includes(g.camadasParticulas), onde + ': graficos.camadasParticulas deve ser 1, 2 ou 3');
  };
  graficosOk(f.ajustes.graficos, 'data/ajustes.js');
  const de = f.ajustes.camera && f.ajustes.camera.descida, pe = f.ajustes.abertura && f.ajustes.abertura.perda;   // v0.46.1 (sem "descida" = desligada)
  exigir(!de || (de.margem >= 0 && de.margem <= 0.3 && de.alvoTopo >= 0.2 && de.alvoTopo <= 0.8 && de.amostras >= 4 && de.amostras <= 64), 'data/ajustes.js, camera.descida: precisa de margem (0 a 0.3), alvoTopo (0.2 a 0.8) e amostras (4 a 64)');
  exigir(pe && pe.conferir > 0 && pe.desistir > 0 && pe.recarregar > 0 && pe.descanso >= 1 && pe.semPausa >= 0, 'data/ajustes.js, abertura.perda: precisa de conferir, desistir, recarregar, descanso (1 ou mais) e semPausa, em segundos');
  for (const nome in ((f.qualidade || {}).perfis || {})) graficosOk((f.qualidade.perfis[nome].ajustes || {}).graficos, 'data/qualidade.js: perfis.' + nome);
  if (f.qualidade) {
    const q = f.qualidade;
    exigir(q.perfis && q.perfis.alta && q.perfis.leve, 'data/qualidade.js: perfis precisa ter "alta" e "leve"');
    exigir(q.auto && q.perfis && q.perfis[q.auto.padrao], 'data/qualidade.js: auto.padrao deve ser um dos perfis');
    exigir(q.auto && Array.isArray(q.auto.navegador) && Array.isArray(q.auto.placas) && q.auto.quadroLento > 0 && q.auto.segundos > 0 && q.auto.ignorar > 0, 'data/qualidade.js: auto precisa de listas "navegador" e "placas" e de quadroLento, segundos e ignorar maiores que zero');
    exigir(q.padroes && [60, 30].includes(q.padroes.taxa), 'data/qualidade.js: padroes.taxa deve ser 60 ou 30');
    const sm = f.ajustes.sensibilidadeMira;   // v0.36.1
    exigir(sm && ['baixa', 'media', 'alta'].every((k) => sm[k] >= 0.3 && sm[k] <= 3), 'data/ajustes.js: sensibilidadeMira precisa de baixa, media e alta, cada uma entre 0.3 e 3');
    exigir(q.padroes && sm && sm[q.padroes.sensibilidade] !== undefined, 'data/qualidade.js: padroes.sensibilidade deve ser "baixa", "media" ou "alta"');
    const lab = q.laboratorio;
    exigir(lab && Array.isArray(lab.resolucoes) && lab.resolucoes.length && lab.resolucoes.every((r) => r >= 0.3 && r <= 1), 'data/qualidade.js: laboratorio.resolucoes precisa ser uma lista de números entre 0.3 e 1');
    exigir(lab && lab.atalho && Array.isArray(lab.atalho.botoes) && lab.teclas, 'data/qualidade.js: laboratorio precisa de "atalho" e "teclas"');
    const te = lab && lab.teste, aq = te && te.aquecimento;
    exigir(te && te.maximo > 0 && te.maximo <= 240 && te.etapaMinima > 0 && te.etapa >= te.etapaMinima && te.aquecer > 0 && te.aquecerResolucao > 0 && te.variacaoMaxima > 0, 'data/qualidade.js: laboratorio.teste precisa de maximo (até 240 s), etapa (não menor que etapaMinima), aquecer, aquecerResolucao e variacaoMaxima maiores que zero');
    exigir(aq && aq.janela > 0 && aq.tolerancia > 0 && aq.maximo >= aq.minimo, 'data/qualidade.js: laboratorio.teste.aquecimento precisa de janela, tolerancia, minimo e maximo (maximo não menor que minimo)');
    exigir(te && te.apoio && te.apoio.intervaloTiro > 0 && Array.isArray(te.apoio.torres) && te.apoio.torres.every((q) => f.torres[q.tipo] && Math.abs(q.x) <= 1), 'data/qualidade.js: laboratorio.teste.apoio precisa de intervaloTiro (s) e torres com "tipo" (data/torres) e "x" entre -1 e 1');
    exigir(te && Array.isArray(te.resolucoes) && te.resolucoes.every((r) => r >= 0.3 && r <= 1), 'data/qualidade.js: laboratorio.teste.resolucoes precisa ser uma lista de números entre 0.3 e 1');
    exigir(q.auto && q.auto.tempoAviso > 0, 'data/qualidade.js: auto.tempoAviso deve ser maior que zero');
    exigir(q.resolucoes && ['720p', '1080p'].every((r) => q.resolucoes[r] >= 0.3 && q.resolucoes[r] <= 1), 'data/qualidade.js: resolucoes precisa de "720p" e "1080p" com números entre 0.3 e 1');
    exigir(q.resolucaoSegura && q.resolucoes && q.resolucoes[q.resolucaoSegura.volta] && q.resolucaoSegura.tempoAviso > 0, 'data/qualidade.js: resolucaoSegura precisa de "volta" (uma das resolucoes) e "tempoAviso" (s)');
    exigir(q.padroes && (q.padroes.resolucao === 'auto' || (q.resolucoes && q.resolucoes[q.padroes.resolucao])), 'data/qualidade.js: padroes.resolucao deve ser "auto", "720p" ou "1080p"');
    exigir(['auto', 'alta', 'leve'].includes(q.padroes && q.padroes.qualidade), 'data/qualidade.js: padroes.qualidade deve ser "auto", "alta" ou "leve"');
    for (const nome in (q.perfis || {})) {
      const e = q.perfis[nome].ajustes && q.perfis[nome].ajustes.escalaRender;
      exigir(e === undefined || (e >= 0.3 && e <= 1), `data/qualidade.js: perfis.${nome}.ajustes.escalaRender deve ficar entre 0.3 e 1`);
    }
  }
  validarMapas(f, exigir, faltando);
  const mf = f.mapaFases;
  exigir(mf, 'data/mapa-fases.js não foi encontrado');
  if (mf) {
    const breve = mf.emBreve || [], pint = mf.pinturas || [];
    exigir(pint.length > 0 && pint.every((x) => typeof x === 'string' || (x && typeof x.arquivo === 'string')), 'data/mapa-fases.js: "pinturas" precisa ter pelo menos um arquivo de imagem');
    pint.forEach((x, i) => exigir(typeof x === 'string' || !x || (Number.isInteger(x.largura) && x.largura >= 1920 && x.largura <= 4096), `data/mapa-fases.js, pintura ${i + 1}: "largura" precisa ser um número inteiro de 1920 a 4096 px (texto simples = 1920)`));
    const larguraMapa = pint.reduce((s, x) => s + ((x && x.largura) || 1920), 0);
    exigir(/^#[0-9a-f]{6}$/i.test(mf.ceu || ''), 'data/mapa-fases.js: "ceu" precisa ser uma cor \'#rrggbb\'');
    exigir(mf.rodape && mf.rodape.altura > 0 && mf.rodape.altura <= 190, 'data/mapa-fases.js: rodape.altura vai até 190 px (o mapa precisa aparecer)');
    for (const q of ['linha', 'botoes']) exigir(mf.rodape && mf.rodape[q] && mf.rodape[q].tamanho >= 26, `data/mapa-fases.js: rodape.${q}.tamanho precisa ser 26 ou mais (é lido de longe, na TV)`);
    for (const id of breve) exigir(f.fases && f.fases[id] && f.fases[id].escondida, `data/mapa-fases.js, emBreve: "${id}" precisa ser uma fase com "escondida: true"`);
    for (const id of [...(f.ordemFases || []), ...breve]) {
      const mk = mf.marcadores && mf.marcadores[id];
      exigir(mk && typeof mk.x === 'number' && typeof mk.y === 'number', `data/mapa-fases.js: falta o marcador da fase "${id}" ({ x, y })`);
      if (mk) exigir(mk.x >= 0 && mk.x <= larguraMapa && mk.y >= 0 && mk.y <= 1080 - (mf.rodape ? mf.rodape.altura : 0), `data/mapa-fases.js: o marcador da fase "${id}" sai das pinturas (${larguraMapa} px no total) ou fica embaixo do rodapé`);
    }
  }
  const par = (q) => Array.isArray(q) && q.length === 2 && q.every(Number.isFinite), ord = f.ordemMapa || [];
  for (const [k, c] of Object.entries((mf && mf.caminho) || {})) {   // v0.39.0: o robô anda entre os marcadores
    const [a, b] = k.split('>'), o = `data/mapa-fases.js, caminho '${k}'`;
    exigir(ord.indexOf(a) >= 0 && ord.indexOf(b) === ord.indexOf(a) + 1, `${o}: precisa ligar uma fase à seguinte ('fase-1>fase-2')`);
    exigir(Array.isArray(c.pontos) && c.pontos.length && c.pontos.every(par), `${o}: "pontos" precisa ser uma lista de [x, y]`);
    for (const m of c.morros || []) exigir(Array.isArray(m) && m.length >= 3 && m.every(par), `${o}: cada morro é um contorno de 3 ou mais pontos [x, y]`);
    exigir(c.voo === undefined || typeof c.voo === 'boolean', `${o}: "voo" é true ou false`);
    exigir(!c.jaTracado || par(c.jaTracado), `${o}: "jaTracado" precisa ser um ponto [x, y]`);
  }
  const diamantes = (v, onde) => { if (v !== undefined) exigir(Number.isInteger(v) && v >= 0, `${onde}: "diamantes" precisa ser um número inteiro (0 ou mais)`); };
  for (const [id, v] of Object.entries(f.veiculos)) diamantes(v.diamantes, `veículo "${id}"`);
  for (const [id, v] of Object.entries(f.veiculos)) validarPiscarDano(v, `veículo "${id}"`, exigir);
  // v0.28.0: corpo em pé na ladeira e pose dos braços na mira (Titã)
  for (const [id, v] of Object.entries(f.veiculos)) {
    const o = `veículo "${id}"`, num = Number.isFinite, q = v.chassi && v.chassi.postura, m = v.visual && v.visual.robo && v.visual.robo.mira;
    if (q) {
      exigir(num(q.fracao) && q.fracao >= 0 && q.fracao <= 1, `${o}, chassi.postura: "fracao" vai de 0 a 1`);
      exigir(num(q.atraso) && q.atraso >= 0, `${o}, chassi.postura: "atraso" em segundos, 0 ou mais`);
      exigir(num(q.maximo) && q.maximo > 0 && q.maximo <= 45, `${o}, chassi.postura: "maximo" em graus, de 0 a 45`);
    }
    if (m) {
      for (const k of ['frente', 'tras']) {
        const t = m[k];
        exigir(Array.isArray(t) && t.length > 1 && t.every((x, i) => Array.isArray(x) && num(x[0]) && num(x[1]) && (!i || x[0] > t[i - 1][0])), `${o}, visual.robo.mira: "${k}" precisa de 2 ou mais pares [mira, braço], com a mira crescendo`);
      }
      exigir(m.tempoRecuo > 0, `${o}, visual.robo.mira: "tempoRecuo" precisa ser maior que 0`);
    }
    const arma = v.canhao && f.armas[v.canhao.arma];
    // v0.45.0: canhões de antebraço (o tiro sai do braço) e peças do modelo 3D (Titã)
    if (arma && arma.antebraco) exigir(m, `${o}: a arma "${v.canhao.arma}" atira pelos braços (antebraco), mas a ficha não tem visual.robo.mira`);
    const vi = v.visual || {}, me = v.garagem && v.garagem.melhorias;
    exigir(vi.robo3d === undefined || typeof vi.robo3d === 'boolean', `${o}: visual.robo3d é true ou false`);
    if (vi.robo3d) {
      exigir(vi.desenho === 'tita' && vi.modo === 'pintado' && vi.pintado, `${o}: visual.robo3d só vale com desenho 'tita', modo 'pintado' e visual.pintado (a reserva)`);
      for (const k of ['arma', 'blindagem', 'motor', 'lanca']) exigir(vi.evolui && me && me[vi.evolui[k]], `${o}: visual.evolui.${k} precisa ser uma melhoria do veículo (é ela que troca a peça 3D)`);
    }
  }
  for (const [id, v] of Object.entries(f.chefes || {})) validarPiscarDano(v, `chefe "${id}"`, exigir);
  for (const [id, c] of Object.entries(f.chefes || {})) diamantes(c.diamantes, `chefe "${id}"`);
  validarFila(f, exigir);
  validarGrupoEDicas(f, exigir);
  for (const [id, c] of Object.entries(f.chefes || {})) validarAcertoExtra(c, `chefe "${id}" (data/chefes)`, exigir);

  if (f.audio) validarAudio(f, exigir, faltando);

  const p = f.partida;
  exigir(f.veiculos[p.tanque], `data/index.js, partida.tanque: "${p.tanque}" não existe em data/veiculos`);
  exigir(f.suportes[p.drone], `data/index.js, partida.drone: "${p.drone}" não existe em data/suportes`);
  exigir(p.semFim && f.mapas[p.semFim.mapa], `data/index.js, partida.semFim.mapa: "${p.semFim && p.semFim.mapa}" não existe em data/mapas`);
  exigir(p.semFim && f.modos[p.semFim.modo], `data/index.js, partida.semFim.modo: "${p.semFim && p.semFim.modo}" não existe em data/modos`);
  return erros;
}

// Lista de ondas (de um modo ou de uma fase).
// v0.19.1: fila dos inimigos (data/ajustes.js, bloco "fila"; sem o bloco, eles não guardam distância).
function validarFila(f, exigir) {
  const c = f.ajustes.fila, o = 'data/ajustes.js, bloco fila';
  if (c === undefined || c === null) return;
  const num = (v) => typeof v === 'number' && Number.isFinite(v);
  exigir(num(c.folga) && c.folga > 0, `${o}: "folga" (metros livres entre um inimigo e outro) precisa ser maior que 0`);
  exigir(num(c.freio) && c.freio >= 0, `${o}: "freio" (segundos de antecedência para frear) precisa ser 0 ou mais`);
  exigir(num(c.colado) && c.colado >= 0 && c.colado < 1, `${o}: "colado" (fração da folga) precisa ser de 0 até menos de 1`);
  exigir(num(c.alcance) && c.alcance >= 1, `${o}: "alcance" precisa ser 1 (normal) ou mais`);
  exigir(num(c.surgir) && c.surgir >= 0, `${o}: "surgir" (metros livres onde um inimigo aparece) precisa ser 0 ou mais`);
}

// v0.19.1: áreas de acerto a mais de um chefe (ex.: presas do Mamute).
function validarAcertoExtra(c, onde, exigir) {
  if (c.acertoExtra === undefined) return;
  exigir(Array.isArray(c.acertoExtra), `${onde}: "acertoExtra" precisa ser uma lista de { x, y, largura, altura }`);
  if (!Array.isArray(c.acertoExtra)) return;
  const num = (v) => typeof v === 'number' && Number.isFinite(v);
  c.acertoExtra.forEach((r, i) => {
    const o = `${onde}, acertoExtra ${i + 1}`;
    if (!r || !num(r.x) || !num(r.y) || !num(r.largura) || !num(r.altura)) { exigir(false, `${o}: faltam números em x, y, largura ou altura (metros)`); return; }
    exigir(r.largura > 0 && r.altura > 0, `${o}: "largura" e "altura" precisam ser maiores que 0`);
    // precisa encostar no casco ou em outra área da lista
    const toca = (b) => b && Math.abs(r.x - b.x) <= (r.largura + b.largura) / 2 && Math.abs(r.y - b.y) <= (r.altura + b.altura) / 2;
    if (c.chassi) exigir(toca({ x: 0, y: 0, largura: c.chassi.largura, altura: c.chassi.altura }) || c.acertoExtra.some((b, j) => j !== i && toca(b)),
      `${o}: a área está solta, longe do casco (confira x e y: são a partir do centro do casco)`);
  });
}

function validarOndas(f, ondas, onde, exigir) {
  exigir(Array.isArray(ondas) && ondas.length > 0, `${onde}: a lista "ondas" está vazia`);
  (ondas || []).forEach((onda, i) => {
    if (onda.chefe !== undefined) {
      exigir(f.chefes && f.chefes[onda.chefe], `${onde}, onda ${i + 1}: o chefe "${onda.chefe}" não existe em data/chefes`);
      return;
    }
    exigir(Array.isArray(onda.inimigos), `${onde}, onda ${i + 1}: precisa de "inimigos" (lista) ou "chefe"`);
    exigir(onda.descanso === undefined || (onda.descanso > 0 && onda.descanso <= 10), `${onde}, onda ${i + 1}: "descanso" (segundos sem ninguém novo no meio da onda) vai até 10`);
    for (const g of onda.inimigos || []) {
      const v = f.veiculos[g.tipo];
      exigir(v, `${onde}, onda ${i + 1}: o inimigo "${g.tipo}" não existe em data/veiculos`);
      if (v) exigir(v.ia, `${onde}, onda ${i + 1}: o veículo "${g.tipo}" não tem bloco "ia" (precisa para ser inimigo)`);
      exigir(Number.isInteger(g.quantidade) && g.quantidade > 0, `${onde}, onda ${i + 1}: "quantidade" de "${g.tipo}" precisa ser um número inteiro maior que 0`);
      if (g.grupo !== undefined) exigir(Number.isInteger(g.grupo) && g.grupo >= 2 && g.quantidade % g.grupo === 0, `${onde}, onda ${i + 1}: "grupo" de "${g.tipo}" precisa ser 2 ou mais, e "quantidade" um múltiplo dele (ex.: quantidade: 6, grupo: 3)`);
    }
  });
}

// v0.27.0: inimigo-bomba (blocos "bomba", "ia" com tipo 'bomba' e visual.bomba), grupos das ondas e dicas de inimigo.
const TIPOS_IA = ['bomba', 'voador', 'nadador'];
function validarBomba(f, v, onde, exigir) {
  const b = v.bomba, ia = v.ia || {}, pos = (n) => typeof n === 'number' && n > 0;
  exigir(ia.tipo === undefined || TIPOS_IA.includes(ia.tipo), `${onde}: ia.tipo "${ia.tipo}" não existe (use ${TIPOS_IA.map((t) => `'${t}'`).join(', ')} ou apague o campo para o inimigo que atira)`);
  if (ia.tipo === 'nadador') return;   // do mar: validarNadador
  exigir((ia.tipo === 'bomba') === !!b, `${onde}: ia.tipo 'bomba' e o bloco "bomba" precisam andar juntos`);
  if (!b) return;
  exigir(!v.canhao, `${onde}: tem o bloco "bomba" e "canhao"; a bomba não atira: apague "canhao"`);
  exigir(f.armas[b.arma], `${onde}: bomba.arma "${b.arma}" não existe em data/armas`);
  exigir(pos(b.tempoAceso), `${onde}: bomba.tempoAceso (segundos acesa) precisa ser maior que 0`);
  exigir(Array.isArray(b.pisca) && b.pisca.length === 2 && b.pisca.every((n) => n >= 0.02), `${onde}: bomba.pisca precisa ser [ao acender, no fim], em segundos, a partir de 0,02`);
  exigir(b.tiroRecente >= 0, `${onde}: bomba.tiroRecente (segundos) precisa ser 0 ou mais`);
  const ar = f.armas[b.arma];
  if (ar) for (const n of ['danoBase', 'danoInimigos']) exigir(ar[n] === undefined || ar[n] >= 0, `arma "${b.arma}": ${n} precisa ser um número, 0 ou mais`);
  if (ar) exigir(ar.maximoTanque === undefined || (ar.maximoTanque > 0 && ar.maximoTanque <= 1), `arma "${b.arma}": maximoTanque é uma fração da vida, de 0 a 1`);
  exigir(b.cadeia && b.cadeia.raio >= 0 && b.cadeia.intervalo >= 0.02, `${onde}: bomba.cadeia precisa de raio (0 ou mais) e intervalo (a partir de 0,02 s)`);
  exigir(pos(ia.distanciaAcender), `${onde}: ia.distanciaAcender (metros) precisa ser maior que 0`);
  exigir(ia.presa && pos(ia.presa.tempo) && pos(ia.presa.distancia), `${onde}: ia.presa precisa de tempo e distancia maiores que 0 (sem isso uma bomba presa trava a onda)`);
  const vis = v.visual || {}, p = vis.bomba;
  if (vis.desenho !== 'bomba') return;
  exigir(p && p.arquivo && p.escala > 0 && p.pecas && p.pecas.corpo && p.pecas.roda && p.roda && p.juntas, `${onde}: visual.bomba incompleto (rode python ferramentas/processar_cenario.py pintado-bomba ${v.id})`);
  if (p && p.roda) exigir(p.roda.centros.length === v.rodas.posicoesX.length, `${onde}: a arte tem ${p.roda.centros.length} rodas e rodas.posicoesX tem ${v.rodas.posicoesX.length}`);
  for (const n of ['luz', 'olho']) exigir(vis[n] && /^#[0-9a-f]{6}$/i.test(vis[n].cor) && pos(vis[n].raio), `${onde}: visual.${n} precisa de cor ('#rrggbb') e raio`);
  exigir(vis.curso >= 0, `${onde}: visual.curso (metros) precisa ser 0 ou mais`);
}
// v0.55.0: inimigo do fundo do mar (ia.tipo 'nadador', src/game/nadadores.js)
function validarNadador(f, v, onde, exigir) {
  const F = v.voador || {}, b = v.bomba || {}, V = v.visual || {}, pos = (n) => Number.isFinite(n) && n > 0, zero = (n) => Number.isFinite(n) && n >= 0, o = `${onde}, voador`;
  exigir(v.voador && v.bomba, `${onde}: ia.tipo 'nadador' precisa dos blocos "voador" e "bomba"`);
  for (const n of ['chassi', 'rodas', 'motor', 'canhao']) exigir(!v[n], `${onde}: quem nada não tem o bloco "${n}": apague`);
  exigir(pos(v.vida) && Array.isArray(v.acerto) && v.acerto.length > 0 && v.acerto.every((a) => Number.isFinite(a.x) && Number.isFinite(a.y) && pos(a.raio)), `${onde}: "vida" maior que 0 e "acerto" com pelo menos um círculo { x, y, raio }`);
  exigir(Number.isInteger(F.maximoVivos) && F.maximoVivos >= 1, `${o}: maximoVivos precisa ser um número inteiro, 1 ou mais`);
  for (const n of ['alturaSolo', 'espaco', 'velocidade', 'suavidade', 'giroMaximo', 'acender']) exigir(pos(F[n]), `${o}: "${n}" precisa ser maior que 0`);
  for (const n of ['acompanha', 'segue', 'ondula', 'desligado']) exigir(zero(F[n]), `${o}: "${n}" precisa ser 0 ou mais`);
  exigir(F.segue <= 1 && Array.isArray(F.altura) && pos(F.altura[0]) && F.altura[1] >= F.altura[0] && F.tela && zero(F.tela.folga) && zero(F.tela.topo) && F.tela.topo < 0.5, `${o}: "segue" vai até 1, "altura" é [menor, maior] e "tela" tem folga e topo (0 a 0,5)`);
  exigir(f.armas[b.arma], `${onde}: bomba.arma "${b.arma}" não existe em data/armas`);
  exigir(pos(b.tempoAceso) && Array.isArray(b.pisca) && b.pisca.length === 2 && b.pisca.every((n) => n >= 0.02) && b.cadeia && zero(b.cadeia.raio) && b.cadeia.intervalo >= 0.02, `${onde}: bomba precisa de tempoAceso, pisca [ao acender, no fim] e cadeia { raio, intervalo }`);
  exigir(V.desenho === 'nadador' && ['mina', 'helice'].includes(V.jeito) && pos(V.tamanho) && zero(V.balanco) && zero(V.helice), `${onde}: visual precisa de desenho 'nadador', jeito 'mina' ou 'helice', tamanho, balanco e helice`);
  exigir(V.jeito !== 'helice' || (V.formiga && V.formiga.arquivo && V.formiga.pecas.corpo), `${onde}: visual.jeito 'helice' precisa de "formiga" (data/veiculos/pecas-pintadas-formiga.js)`);
  exigir(V.luz && /^#[0-9a-f]{6}$/i.test(V.luz.cor) && pos(V.luz.raio) && pos(V.luz.raioAcesa) && zero(V.luz.tinta), `${onde}: visual.luz precisa de cor, raio, raioAcesa e tinta`);
}
// v0.55.0: mapa debaixo d'água (src/game/agua.js)
function validarAgua(f, m, onde, exigir) {
  const a = m.agua, pos = (n) => Number.isFinite(n) && n > 0, o = `${onde}, agua`; if (!a) return;
  const n = a.nave || {}, r = a.rastro || {}, s = a.som || {}, q = a.passeio;
  exigir(['velocidade', 'subida', 'resposta', 'inclinar'].every((k) => pos(n[k])) && Array.isArray(n.altura) && pos(n.altura[0]) && n.altura[1] > n.altura[0], `${o}, nave: precisa de velocidade, subida, resposta, inclinar e altura [menor, maior]`);
  exigir(a.tiros > 0 && a.tiros <= 1, `${o}: "tiros" vai de 0 a 1 (fração da velocidade)`);
  exigir(pos(r.bala) && pos(r.tiro) && pos(a.helice), `${o}: "rastro" (bala, tiro) e "helice" são segundos maiores que 0`);
  exigir(/^#[0-9a-f]{6}$/i.test(a.corBolha || '') && /^rgba\(\d+,\d+,\d+,[\d.]+\)$/.test(a.tinta || ''), `${o}: "corBolha" '#rrggbb' e "tinta" 'rgba(r,g,b,força)'`);
  exigir(s.efeitos >= 200 && s.musica >= 200, `${o}, som: "efeitos" e "musica" em hertz, 200 ou mais`);
  const cen = m.paisagem && f.cenarios[m.paisagem.cenario];
  if (q) exigir(cen && cen.objetos[q.objeto] && ['escala', 'velocidade', 'paralaxe', 'volta'].every((k) => pos(q[k])), `${o}, passeio: precisa de um objeto do cenário, escala, velocidade, paralaxe e volta`);
  for (const id of (m.paisagem && m.paisagem.objetos && m.paisagem.objetos.balancar) || []) exigir(cen && cen.objetos[id], `${onde}, objetos.balancar: o objeto "${id}" não existe no cenário`);
}
// v0.29.0: inimigo que voa (blocos "voador", "acerto" e visual.voador; ia com tipo 'voador').
function validarVoador(f, v, onde, exigir) {
  const F = v.voador, ia = v.ia || {}, num = Number.isFinite, pos = (n) => num(n) && n > 0, zero = (n) => num(n) && n >= 0, cor = (c) => /^#[0-9a-f]{6}$/i.test(c || '');
  if (ia.tipo === 'nadador') { validarNadador(f, v, onde, exigir); return; }
  exigir((ia.tipo === 'voador') === !!F, `${onde}: ia.tipo 'voador' e o bloco "voador" precisam andar juntos`);
  if (!F) return;
  const o = `${onde}, voador`;
  for (const b of ['chassi', 'rodas', 'motor', 'canhao', 'bomba']) exigir(!v[b], `${onde}: quem voa não tem o bloco "${b}": apague`);
  exigir(pos(v.vida), `${onde}: "vida" precisa ser maior que 0`);
  exigir(Array.isArray(v.acerto) && v.acerto.length > 0 && v.acerto.every((a) => num(a.x) && num(a.y) && pos(a.raio)), `${onde}: "acerto" precisa de pelo menos um círculo { x, y, raio }`);
  exigir(Number.isInteger(F.maximoVivos) && F.maximoVivos >= 1, `${o}: maximoVivos precisa ser um número inteiro, 1 ou mais`);
  for (const n of ['adiante', 'espaco', 'velocidade', 'suavidade', 'giroMaximo', 'pairar', 'aviso', 'alturaSolo']) exigir(pos(F[n]), `${o}: "${n}" precisa ser maior que 0`);
  exigir(zero(F.vaivem), `${o}: "vaivem" precisa ser 0 ou mais`);
  exigir(Array.isArray(F.altura) && F.altura.length === 2 && pos(F.altura[0]) && F.altura[1] >= F.altura[0], `${o}: altura precisa ser [menor, maior], em metros acima do drone`);
  exigir(F.tela && zero(F.tela.folga) && zero(F.tela.topo) && F.tela.topo < 0.5, `${o}: tela precisa de folga (metros) e topo (0 a 0,5)`);
  exigir(F.tranco && pos(F.tranco.tempo) && zero(F.tranco.forca), `${o}: tranco precisa de tempo e forca`);
  const d = F.dardo || {};
  for (const n of ['velocidade', 'raio', 'duracao', 'comprimento', 'rastro']) exigir(pos(d[n]), `${o}, dardo: "${n}" precisa ser maior que 0`);
  exigir(pos(d.miolo) && d.miolo <= 1, `${o}, dardo: "miolo" vai de 0 a 1`);
  for (const n of ['energia', 'pausa', 'piscar']) exigir(zero(d[n]), `${o}, dardo: "${n}" precisa ser 0 ou mais`);
  exigir(cor(d.cor) && cor(d.corRastro), `${o}, dardo: cor e corRastro precisam ser '#rrggbb'`);
  exigir(F.cansaco && pos(F.cansaco.depois) && num(F.cansaco.altura) && pos(F.cansaco.pairar), `${o}: cansaco precisa de depois, altura e pairar (sem isso a onda pode travar)`);
  const q = F.queda || {};
  exigir(v.voador.desligado >= 0 && v.voador.desligado <= 3, `${o}: "desligado" (m que desce no Apagão) vai de 0 a 3`);
  exigir(f.armas[q.arma], `${o}, queda: a arma "${q.arma}" não existe em data/armas`);
  exigir(pos(q.gravidade) && num(q.giro) && pos(q.tempoMaximo), `${o}, queda: precisa de gravidade, giro e tempoMaximo`);
  const V = v.visual || {}, p = V.voador;
  exigir(V.desenho === 'voador' && desenhoExiste('voador'), `${onde}: visual.desenho precisa ser 'voador'`);
  exigir(p && p.arquivo && p.escala > 0 && p.pecas && ['corpo', 'asa_frente', 'asa_tras', 'disco'].every((n) => p.pecas[n]) && p.asas && p.juntas && p.juntas.ferrao, `${onde}: visual.voador incompleto (rode python ferramentas/processar_cenario.py pintado-voador ${v.id})`);
  exigir(pos(V.tamanho), `${onde}: visual.tamanho precisa ser maior que 0`);
  exigir(V.asas && zero(V.asas.bate) && zero(V.asas.abre) && num(V.asas.meio) && zero(V.asas.borrao) && V.asas.borrao <= 1, `${onde}: visual.asas precisa de bate, abre, meio e borrao (0 a 1)`);
  exigir(V.olho && cor(V.olho.cor) && pos(V.olho.raio) && V.olho.raioAviso >= V.olho.raio, `${onde}: visual.olho precisa de cor, raio e raioAviso (a partir de raio)`);
  exigir(zero(V.balanco) && zero(V.tinta) && V.tinta <= 1, `${onde}: visual.balanco (0 ou mais) e visual.tinta (0 a 1)`);
}
function validarGrupoEDicas(f, exigir) {
  const g = f.ajustes.grupo;
  exigir(g && g.intervalo > 0 && Number.isInteger(g.folga) && g.folga >= 0, 'data/ajustes.js, bloco grupo: precisa de intervalo (maior que 0) e folga (número inteiro, 0 ou mais)');
  for (const [id, l] of Object.entries(f.textos.dicaInimigo || {})) {
    exigir(f.veiculos[id], `data/textos.js, dicaInimigo: o inimigo "${id}" não existe em data/veiculos`);
    exigir(Array.isArray(l) && l.length >= 1 && l.length <= 4 && l.every((t) => typeof t === 'string' && t), `data/textos.js, dicaInimigo.${id}: precisa ser uma lista de 1 a 4 linhas`);
  }
}

// ---------------------------------------------------------------- torres
const CAMPOS_TORRE = ['nome', 'vida', 'arma', 'alcance', 'mira', 'rajada', 'corpo', 'explosaoMorte', 'aparencia'];
function validarTorres(f, exigir, faltando) {
  const ef = f.audio ? f.audio.efeitos : null;
  for (const [id, t] of Object.entries(f.torres || {})) {
    const onde = `torre "${id}" (data/torres)`;
    faltando(t, CAMPOS_TORRE, onde);
    if (t.arma !== undefined) exigir(f.armas[t.arma], `${onde}: a arma "${t.arma}" não existe em data/armas`);
    exigir(t.vida > 0 && t.alcance > 0, `${onde}: "vida" e "alcance" precisam ser maiores que 0`);
    if (t.mira) faltando(t.mira, ['velocidadeGiro', 'imprecisao', 'anguloMin', 'anguloMax', 'tempoAtivar'], `${onde} (bloco mira)`);
    if (t.mira) exigir(t.mira.anguloMin < t.mira.anguloMax, `${onde} (bloco mira): "anguloMin" precisa ser menor que "anguloMax"`);
    if (t.rajada) exigir(t.rajada.tiros >= 1 && t.rajada.pausa >= 0, `${onde} (bloco rajada): precisa de "tiros" (1 ou mais) e "pausa" (0 ou mais)`);
    if (t.corpo) faltando(t.corpo, ['largura', 'altura', 'raioCabeca', 'comprimentoCano', 'espessuraCano', 'enterrar'], `${onde} (bloco corpo)`);
    // v0.23.0: torre pintada (data/torres/pecas-pintadas-<id>.js, gerado pelo script)
    const ap = t.aparencia || {}, refaz = `(rode python ferramentas/processar_cenario.py pintado-torre ${id})`;
    exigir(!ap.modo || ['codigo', 'pintado'].includes(ap.modo), `${onde}, aparencia.modo: precisa ser 'codigo' ou 'pintado'`);
    if (ap.modo === 'pintado') {
      const pt = ap.pintado || {};
      exigir(typeof pt.arquivo === 'string' && pt.escala > 0 && pt.escalaBaseY > 0 && pt.meia > 0 && ['pivo', 'boca', 'lampada', 'seteira'].every((k) => Array.isArray(pt[k])), `${onde}, aparencia.pintado incompleto ${refaz}`);
      for (const n of ['base', 'cupula', 'lampada', 'cano']) exigir(pt.pecas && pt.pecas[n], `${onde}, aparencia.pintado sem a peça "${n}" ${refaz}`);
      if (pt.pivo && pt.boca && t.corpo) {
        const k = (pt.boca[0] - pt.pivo[0]) * pt.escala / t.corpo.comprimentoCano;
        exigir(k > 0.93 && k < 1.07, `${onde}: o cano pintado tem ${(k * t.corpo.comprimentoCano).toFixed(2)} m e a ficha diz ${t.corpo.comprimentoCano} m (corpo.comprimentoCano): ajuste "montar" em data/torres/partes/${id}-pintado.js e rode o script`);
      }
      if (ap.virar) exigir(ap.virar.margem >= 0 && ap.virar.margem < 45 && ap.virar.tempo > 0 && ap.virar.aperto >= 0 && ap.virar.aperto <= 0.5, `${onde}, aparencia.virar: "margem" (graus) de 0 a 45, "tempo" (s) maior que 0 e "aperto" de 0 a 0.5`);
    }
    for (const k of ['pontos', 'diamantes']) if (t[k] !== undefined) exigir(Number.isInteger(t[k]) && t[k] >= 0, `${onde}: "${k}" precisa ser um número inteiro (0 ou mais)`);
    if (t.sons && ef) for (const [k, v] of Object.entries(t.sons)) if (v) exigir(ef[v] && !ef[v].continuo, `${onde}, sons.${k}: o som "${v}" não existe em data/audio/efeitos.js (ou é contínuo)`);
  }
}

// ---------------------------------------------------------------- mapas (visual)
function validarMapas(f, exigir, faltando) {
  for (const [id, m] of Object.entries(f.mapas || {})) {
    const onde = `mapa "${id}" (data/mapas)`;
    faltando(m, ['cores', 'chao'], onde);
    if (m.cores) faltando(m.cores, ['ceuTopo', 'ceuBase'], onde + ' (bloco cores)');
    const c = m.chao;
    validarAgua(f, m, onde, exigir);
    if (c) {
      if (m.voadores) { const h = m.voadores.halo || {}; exigir(/^#[0-9a-f]{6}$/i.test(h.cor) && h.forca > 0 && h.forca <= 1 && h.largura > 0 && h.altura > 0, `${onde}: "voadores.halo" precisa de cor '#rrggbb', forca (0 a 1), largura e altura (m)`); }
      if (c.ponte || (m.terreno && m.terreno.ponte)) validarPonte(f, m, onde, exigir, faltando);
      else faltando(c, ['profundidade', 'grama', 'camadas', 'tufos'], onde + ' (bloco chao)');
      if (c.grama) faltando(c.grama, ['cor', 'corClara', 'corEscura', 'espessura', 'brilho', 'gomo', 'gomoFundo'], onde + ' (chao.grama)');
      if (!c.ponte) exigir(Array.isArray(c.camadas) && c.camadas.length > 0, `${onde}: "chao.camadas" precisa ter pelo menos uma camada`);
      if (c.tufos) faltando(c.tufos, ['espaco', 'chance', 'altura', 'largura', 'cor'], onde + ' (chao.tufos)');
    }
    if (!m.paisagem) { faltando(m, ['fundo'], onde); continue; }
    const p = m.paisagem, cen = f.cenarios && f.cenarios[p.cenario];
    exigir(cen, `${onde}: paisagem.cenario "${p.cenario}" não existe em data/cenarios`);
    if (!cen) continue;
    (p.camadas || []).forEach((cm, i) => {
      exigir(cen.camadas[cm.imagem], `${onde}, paisagem.camadas[${i}]: a imagem "${cm.imagem}" não existe no cenário "${p.cenario}"`);
      exigir(cm.escala > 0, `${onde}, paisagem.camadas[${i}]: "escala" precisa ser maior que 0`);
      validarVeu(cm.veu, `${onde}, paisagem.camadas[${i}].veu`, exigir);
      if (cm.uma !== undefined) exigir(Number.isFinite(cm.uma) && cm.uma >= 0 && cm.uma < 1920 && !cm.preencherAbaixo && i > 0, `${onde}, paisagem.camadas[${i}]: "uma" é o x na tela (0 a 1919) de uma imagem que não se repete; não pode ser a primeira camada nem ter "preencherAbaixo"`);
    });
    const ob = p.objetos || {};
    validarVeu(ob.veuAtras, `${onde}, paisagem.objetos.veuAtras`, exigir);
    const conferir = (nome, camada, o) => {
      exigir(cen.objetos[nome], `${o}: o objeto "${nome}" não existe no cenário "${p.cenario}"`);
      exigir(camada === 'atras' || camada === 'frente', `${o}: "camada" precisa ser 'atras' ou 'frente'`);
    };
    (ob.lista || []).forEach((o, i) => conferir(o.objeto, o.camada, `${onde}, objetos.lista[${i}]`));
    (ob.ritmo || []).forEach((o, i) => {
      const q = `${onde}, objetos.ritmo[${i}]`;
      conferir(o.objeto, o.camada, q);
      exigir(o.cada > 0 && o.fim >= o.inicio && o.escala > 0, `${q}: precisa de "inicio", "fim" (depois do início), "cada" e "escala" maiores que 0`);
    });
    if (ob.espalhar) (ob.espalhar.opcoes || []).forEach((o, i) => conferir(o.objeto, o.camada, `${onde}, objetos.espalhar.opcoes[${i}]`));
  }
}

// v0.53.0: área de teste da garagem (data/area-teste.js) e a pista dela.
// v0.56.0: data/ajuda-j2.js
function validarAjudaJ2(f, exigir) {
  const a = f.ajudaJ2, o = 'data/ajuda-j2.js', M = (a && a.mira) || {}, P = (a && a.poderes) || {};
  if (!a) return exigir(false, `${o}: a ficha não está em data/index.js`);
  exigir(M.semAcertar >= 1 && M.semAcertar <= 20, `${o}, mira: "semAcertar" vai de 1 a 20 segundos`);
  exigir(M.maoLivre >= 1 && M.maoLivre <= 20, `${o}, mira: "maoLivre" vai de 1 a 20 segundos (menos que isso, ela briga com a mão do Jogador 2)`);
  exigir(M.cadencia > 0 && M.cadencia <= 1, `${o}, mira: "cadencia" é uma fração: maior que 0, até 1`);
  exigir(M.forca > 0 && M.forca <= 3, `${o}, mira: "forca" vai até 3`);
  exigir(Array.isArray(P.quais) && P.quais.length > 0 && P.quais.every((q) => ['conserto', 'escudo'].includes(q)), `${o}, poderes: "quais" só aceita 'conserto' e 'escudo'`);
  exigir(P.vida > 0 && P.vida < 1, `${o}, poderes: "vida" é uma fração da vida cheia, entre 0 e 1`);
  exigir(P.pulsa >= 1 && P.pulsa <= 10, `${o}, poderes: "pulsa" vai de 1 a 10 segundos (tempo de a criança apertar)`);
  exigir(P.descanso >= 0 && P.tamanho >= 1 && P.tamanho <= 2.2 && P.balanco >= 0 && P.balanco <= 0.3 && P.ritmo > 0 && P.faiscas >= 0, `${o}, poderes: "descanso", "tamanho" (1 a 2.2), "balanco" (0 a 0.3), "ritmo" e "faiscas" precisam ser números válidos`);
  exigir(!!(f.audio && f.audio.efeitos && f.audio.efeitos[P.som]), `${o}, poderes: o som "${P.som}" não existe em data/audio/efeitos.js`);
  exigir(a.danoRecebido >= 0.8 && a.danoRecebido <= 1, `${o}: "danoRecebido" vai de 0.8 a 1`);
}

function validarAreaTeste(f, exigir) {
  const a = f.areaTeste, o = 'data/area-teste.js', n = Number.isFinite, m = a && f.mapas[a.mapa];
  if (!a) { exigir(false, `${o}: ficha não encontrada`); return; }
  exigir(m, `${o}: mapa "${a.mapa}" não existe em data/mapas`);
  if (!m) return;
  const L = m.terreno.comprimento, q = `mapa "${a.mapa}", terreno`, pf = m.terreno.perfil, po = m.terreno.pontas;
  exigir(!pf || (Array.isArray(pf) && pf.length > 1 && pf.every((d, i) => Array.isArray(d) && n(d[0]) && n(d[1]) && (!i || d[0] > pf[i - 1][0]))), `${q}: "perfil" é uma lista de [metros, altura], sempre em ordem`);
  exigir(!po || (n(po[0]) && n(po[1]) && po[0] >= 0 && po[0] < m.posicaoInicial && m.posicaoInicial < po[1] && po[1] <= L), `${q}: "pontas" = [começo, fim], com a posicaoInicial entre os dois`);
  exigir(m.terreno.firme === undefined || typeof m.terreno.firme === 'boolean', `${q}: "firme" é true ou false`);
  exigir(a.voltaEm > 0 && a.especialEm > 0, `${o}: "voltaEm" e "especialEm" em segundos, maiores que 0`);
  exigir(Array.isArray(a.alvos) && a.alvos.filter((v) => v.tipo === 'saco').length === 1, `${o}: "alvos" precisa ter exatamente um saco de pancada (tipo "saco")`);
  (a.alvos || []).forEach((v, i) => {
    const u = `${o}, alvos[${i}]`;
    exigir(['torre', 'saco', 'anda', 'voa'].includes(v.tipo), `${u}: tipo "${v.tipo}" não existe (torre, saco, anda ou voa)`);
    exigir(n(v.x) && v.x > 0 && v.x < L, `${u}: "x" precisa estar dentro da pista (0 a ${L})`);
    if (v.tipo === 'torre') exigir(f.torres[v.ficha], `${u}: torre "${v.ficha}" não existe em data/torres`);
    if (v.tipo === 'anda' || v.tipo === 'voa') exigir(f.veiculos[v.ficha], `${u}: veículo "${v.ficha}" não existe em data/veiculos`);
    if (v.tipo === 'anda') exigir(v.ate > v.x && v.ate < L && v.ritmo > 0, `${u}: "ate" maior que "x" e dentro da pista, e "ritmo" maior que 0`);
    if (v.tipo === 'voa') exigir(v.altura > 0 && v.vaivem >= 0, `${u}: "altura" maior que 0 e "vaivem" 0 ou mais`);
  });
  const s = a.saco || {}, x = a.faixa || {};
  exigir(['largura', 'altura', 'janela'].every((k) => s[k] > 0), `${o}, saco: largura, altura e janela maiores que 0`);
  exigir(['y', 'yToque', 'altura', 'letra', 'raio', 'espaco'].every((k) => x[k] > 0), `${o}, faixa: y, yToque, altura, letra, raio e espaco maiores que 0`);
  for (const p of a.placas || []) exigir(p.texto && n(p.x) && p.x > 0 && p.x < L, `${o}, placas: cada uma com "texto" e "x" dentro da pista`);
}

// v0.53.0: os botões de fábrica precisam servir para as trocas (src/game/botoes.js): um por comando, sem repetir.
function validarBotoes(f, exigir) {
  for (const j of [0, 1]) for (const tipo of ['controle', 'teclado']) {
    const l = Object.values(padrao(f, j, tipo)).flat(), o = `data/controles.js, ${tipo === 'controle' ? 'botoes' : 'teclado.jogador' + (j + 1)}`;
    exigir(new Set(l).size === l.length, `${o}: dois comandos da partida com o mesmo botão`);
    if (tipo === 'controle') exigir(l.every((b) => NOMES_BOTOES[b]), `${o}: comandos da partida usam só os botões 0 a 7`);
  }
  const c = f.ui.opcoes.botoes;
  exigir(c && ['x', 'largura', 'altura', 'espaco', 'letra'].every((k) => c[k] > 0) && c.controle && ['x', 'y', 'largura', 'yTexto', 'texto'].every((k) => c.controle[k] > 0), 'data/ui.js, opcoes.botoes: x, largura, altura, espaco, letra e controle { x, y, largura, yTexto, texto }');
}

// v0.30.0: mapa com chão de ponte (terreno.ponte = o relevo; chao.ponte = o tabuleiro). Um não vale sem o outro.
function validarPonte(f, m, onde, exigir, faltando) {
  const c = m.chao.ponte, r = m.terreno.ponte, num = Number.isFinite, cor = (x) => /^#[0-9a-f]{6}$/i.test(x || '');
  exigir(c && r, `${onde}: chão de ponte precisa dos dois blocos, "terreno.ponte" (relevo) e "chao.ponte" (tabuleiro)`);
  if (!c || !r) return;
  exigir(num(r.inicio) && num(r.fim) && r.inicio >= 0 && r.fim >= 0 && r.inicio + r.fim < m.terreno.comprimento, `${onde}, terreno.ponte: "inicio" e "fim" (metros planos) precisam caber no comprimento`);
  exigir(r.rampa > 0 && r.rampa <= 15, `${onde}, terreno.ponte: "rampa" em graus, maior que 0 e no máximo 15`);
  exigir(r.junta >= 5, `${onde}, terreno.ponte: "junta" precisa ser 5 metros ou mais`);
  exigir(num(r.ondulacao) && r.ondulacao >= 0 && r.ondulacao <= 0.1, `${onde}, terreno.ponte: "ondulacao" vai de 0 a 0,1 metro`);
  // v0.35.0: lombadas largas (a inclinação mais forte de uma lombada é altura x pi / comprimento)
  if (r.ondas !== undefined) exigir(r.ondas && r.ondas.altura > 0 && r.ondas.comprimento >= 20 && Math.atan(r.ondas.altura * Math.PI / r.ondas.comprimento) * 180 / Math.PI <= 15, `${onde}, terreno.ponte.ondas: precisa de "altura" (m, maior que 0) e "comprimento" (m, 20 ou mais), sem passar de 15 graus`);
  const areia = c.estilo === 'areia';   // v0.55.0: fundo do mar (src/engine/chao-areia.js)
  faltando(c, areia ? ['espessura', 'asfalto', 'areia', 'abaixo'] : ['espessura', 'asfalto', 'faixa', 'concreto', 'mureta', 'junta'], `${onde}, chao.ponte`);
  const bloco = (k, cores, medidas) => {
    if (!c[k]) return;
    for (const n of cores) exigir(cor(c[k][n]), `${onde}, chao.ponte.${k}: "${n}" precisa ser uma cor '#rrggbb'`);
    for (const n of medidas) exigir(c[k][n] > 0, `${onde}, chao.ponte.${k}: "${n}" precisa ser maior que 0`);
  };
  bloco('asfalto', areia ? [] : ['cor', 'corClara'], ['atras', 'frente']);
  if (areia) { bloco('areia', ['cor', 'clara', 'funda', 'sulco'], ['onda', 'fileiras', 'altura']); exigir(cor(c.abaixo), `${onde}, chao.ponte (estilo 'areia'): falta "abaixo"`); }
  else bloco('faixa', ['cor'], ['largura', 'cada', 'traco']);
  bloco('concreto', ['cor', 'corClara', 'corEscura'], ['aba']);
  bloco('mureta', ['cor', 'corClara', 'corEscura'], ['altura', 'placa']);
  bloco('junta', ['cor', 'metal'], ['cada']);
  // v0.35.0: calçadão (src/engine/chao-orla.js)
  exigir(c.estilo === undefined || c.estilo === 'orla' || c.estilo === 'areia', `${onde}, chao.ponte: "estilo" só aceita 'orla' ou 'areia' (sem o campo, é a ponte de concreto)`);
  exigir(c.abaixo === undefined || cor(c.abaixo), `${onde}, chao.ponte: "abaixo" precisa ser uma cor '#rrggbb'`);
  if (c.estilo === 'orla') {
    faltando(c, ['abaixo', 'mosaico', 'rua'], `${onde}, chao.ponte (estilo 'orla')`);
    faltando(r, ['ondas'], `${onde}, terreno.ponte (estilo 'orla')`);
    bloco('mosaico', ['clara', 'escura'], ['altura', 'onda', 'meioFio']);
    bloco('rua', ['cor'], []);
    // v0.50.1: "noite" escurece o piso (cor com transparência) e "luz" é a mancha de cada poste no chão
    if (c.mosaico) exigir(/^rgba\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*(0|1|0?\.\d+)\s*\)$/.test(c.mosaico.noite || ''), `${onde}, chao.ponte.mosaico: "noite" precisa ser uma cor 'rgba(r,g,b,força)' (força 0 = sem escurecer)`);
    if (c.luz !== undefined) {
      const L = c.luz || {}, po = ((m.paisagem && m.paisagem.objetos && m.paisagem.objetos.ritmo) || []).find((q) => /poste/.test(q.objeto)), ol = `${onde}, chao.ponte.luz`;
      exigir(cor(L.cor), `${ol}: "cor" precisa ser uma cor '#rrggbb'`);
      for (const k of ['cada', 'largura', 'altura']) exigir(L[k] > 0, `${ol}: "${k}" precisa ser maior que 0`);
      exigir(L.forca > 0 && L.forca <= 1, `${ol}: "forca" precisa ficar entre 0 e 1`);
      exigir(po, `${ol}: sem um poste em paisagem.objetos.ritmo não há luz no chão`);
      if (po) for (const k of ['inicio', 'fim', 'cada']) exigir(L[k] === po[k], `${ol}: "${k}" precisa ser igual ao do poste em paisagem.objetos.ritmo (${po[k]}), senão a mancha não cai embaixo dele`);
    }
    if (c.rua && c.abaixo) exigir(c.abaixo === c.rua.cor, `${onde}, chao.ponte: "abaixo" precisa ser igual a "rua.cor" (senão aparece um degrau de cor embaixo da rua)`);
    if (c.asfalto && c.mosaico) exigir(c.espessura >= c.asfalto.frente + c.mosaico.altura + c.mosaico.meioFio + 1.6, `${onde}, chao.ponte: "espessura" fina demais (precisa caber o piso, o mosaico, o meio-fio e a rua)`);
    exigir(!c.pilar, `${onde}, chao.ponte: a orla não tem "pilar" (não há nada embaixo dela)`);
  } else for (const n of ['mosaico', 'rua', 'luz']) exigir(c[n] === undefined, `${onde}, chao.ponte: "${n}" só vale com estilo: 'orla'`);
  if (c.asfalto && c.concreto) exigir(c.espessura >= c.asfalto.frente + c.concreto.aba + 0.6, `${onde}, chao.ponte: "espessura" fina demais (precisa caber o asfalto, a aba e a viga)`);
  if (m.chao.poeiraQuanto !== undefined) exigir(m.chao.poeiraQuanto > 0, `${onde}, chao: "poeiraQuanto" precisa ser maior que 0`);
  const cen = m.paisagem && f.cenarios[m.paisagem.cenario], q = c.pilar;
  if (q) {
    exigir(cen && cen.objetos[q.imagem], `${onde}, chao.ponte.pilar: a imagem "${q.imagem}" não existe no cenário`);
    exigir(q.cada > 0 && q.altura > 0 && q.visivel > 0 && q.visivel <= q.altura && q.encaixe >= 0, `${onde}, chao.ponte.pilar: "cada", "altura" e "visivel" maiores que 0 ("visivel" até a altura) e "encaixe" 0 ou mais`);
  }
  const ob = m.paisagem && m.paisagem.objetos;
  if (!ob) return;
  exigir(ob.naPista && num(ob.naPista.atras) && num(ob.naPista.frente) && Array.isArray(ob.naPista.inclinar), `${onde}, paisagem.objetos: na ponte falta "naPista" com atras, frente (metros) e inclinar (lista)`);
  for (const n of (ob.naPista && ob.naPista.inclinar) || []) exigir(cen && cen.objetos[n], `${onde}, objetos.naPista.inclinar: o objeto "${n}" não existe no cenário`);
  if ((ob.lista || []).some((o) => o.texto)) exigir(ob.letreiro && ob.letreiro.largura > 0 && ob.letreiro.altura > 0 && cor(ob.letreiro.cor), `${onde}, objetos: quem tem "texto" precisa do bloco "letreiro" (x, y, largura, altura, cor)`);
}

// Véu de cor por cima de uma camada do cenário: { cor, alfa (0 a 1) }.
function validarVeu(v, onde, exigir) {
  if (v === undefined || v === null) return;
  exigir(typeof v.cor === 'string', `${onde}: falta "cor" (ex.: '#33507e')`);
  exigir(typeof v.alfa === 'number' && v.alfa >= 0 && v.alfa <= 1, `${onde}: "alfa" precisa ser um número de 0 a 1`);
}

// ---------------------------------------------------------------- fases
// História (v0.8.0): cenas, quadros, falas e quem fala existem; as fases apontam para cenas que existem.
function validarHistoria(f, exigir, faltando) {
  const h = f.historia, arq = h.arquivos || {}, onde0 = 'data/historia';
  // v0.14.1: retratos por expressão; cada fala só pode pedir uma expressão que o personagem tem
  for (const [pid, pe] of Object.entries(h.personagens)) {
    if (!pe.retratos) continue;
    exigir(pe.retratos[pe.expressao], `personagem "${pid}" (data/historia/personagens.js): a expressão padrão "${pe.expressao}" precisa estar em "retratos"`);
    for (const [ex, nome] of Object.entries(pe.retratos)) if (!(arq.retratos || {})[nome]) console.warn(`personagem "${pid}", expressão "${ex}": o retrato "${nome}" não está em data/historia/arquivos.js (rode ferramentas/processar_cenario.py historia)`);
  }
  const expressaoOk = (q) => !q.expressao || (h.personagens[q.quem] && (h.personagens[q.quem].retratos || {})[q.expressao]);
  for (const id of h.ordem) exigir(h.cenas[id], `${onde0} (data/index.js, historia.ordem): a cena "${id}" não existe`);
  for (const [id, cena] of Object.entries(h.cenas)) {
    const onde = `cena "${id}" (data/historia/${id}.js)`;
    faltando(cena, ['titulo', 'quadros'], onde);
    exigir(Array.isArray(cena.quadros) && cena.quadros.length, `${onde}: "quadros" precisa ser uma lista com pelo menos um quadro`);
    (cena.quadros || []).forEach((q, i) => {
      const oq = `${onde}, quadro ${i + 1}`;
      // imagem/fala que faltam só avisam: o jogo segue (quadro preto / sem voz) até rodar o script
      if (!(arq.quadros || {})[q.imagem]) console.warn(`${oq}: a imagem "${q.imagem}" não está em data/historia/arquivos.js (rode ferramentas/processar_cenario.py historia)`);
      if (q.fala && !(arq.falas || {})[q.fala]) console.warn(`${oq}: a fala "${q.fala}" não está em data/historia/arquivos.js (rode o script)`);
      exigir(!q.quem || h.personagens[q.quem], `${oq}: o personagem "${q.quem}" não existe em data/historia/personagens.js`);
      exigir(expressaoOk(q), `${oq}: a expressão "${q.expressao}" não existe nos retratos de "${q.quem}" (data/historia/personagens.js)`);
    });
  }
  // v0.33.0: roteiros dos filmes (data/historia/filmes.js e filmes-fases.js): o que usam existe e os tempos estão em ordem
  const niveis = f.audio.mistura.musica.niveis, emOrdem = (l) => l.every((q, i) => q.t >= 0 && (!i || q.t >= l[i - 1].t));
  for (const [id, r] of Object.entries(h.filmes || {})) {
    const onde = `filme "${id}" (data/historia/${r.mapa === 'orla-do-rio' ? 'filmes-rio' : r.classe ? 'filmes-fases' : 'filmes'}.js)`;
    faltando(r, ['id', 'titulo', 'duracao', 'imagens', 'mapa', 'palco', 'falas', 'sons', 'musica', 'planos'], onde);
    if (!r.falas || !r.sons || !r.musica || !r.planos) continue;
    exigir(r.id === id, `${onde}: "id" precisa ser "${id}"`);
    exigir(h.cenas[id], `${onde}: falta a cena parada de reserva "${id}" em data/historia`);
    exigir(!r.classe || r.classe === 'atores', `${onde}: "classe" só aceita 'atores'`);
    for (const v of r.inimigos || []) exigir(f.veiculos[v], `${onde}, inimigos: o veículo "${v}" não existe`);
    exigir(f.mapas[r.mapa], `${onde}: o mapa "${r.mapa}" não existe`);
    exigir((f.textos.opcoes.filmes_ || {})[id], `${onde}: falta o nome dele em data/textos.js, opcoes.filmes_`);
    r.falas.forEach((q, i) => {
      const oq = `${onde}, fala ${i + 1}`, a = (arq.falas || {})[q.fala], prox = r.falas[i + 1];
      exigir(a, `${oq}: a voz "${q.fala}" não está em data/historia/arquivos.js (rode o script)`);
      exigir(h.personagens[q.quem] && expressaoOk(q), `${oq}: "quem" ou "expressao" não existe em data/historia/personagens.js`);
      exigir(q.legenda, `${oq}: falta "legenda"`);
      const dura = a ? a.duracao : q.dura;
      // v0.34.0: "boca" = 15 números por segundo da gravação; voz nova com boca velha só avisa (o filme toca igual)
      if (q.boca !== undefined && (!/^[0-9]*$/.test(q.boca) || Math.abs(q.boca.length - dura * 15) > 1.5)) console.warn(`${oq}: "boca" tem ${q.boca.length} números e a voz "${q.fala}" dura ${dura} s (o certo é ${Math.floor(dura * 15)}): rode "python ferramentas/boca_do_vortex.py"`);
      exigir(q.t >= 0 && q.t + dura <= r.duracao, `${oq}: a voz (${dura} s) passa do fim do filme`);
      exigir(!prox || q.t + dura <= prox.t, `${oq}: a voz ainda não acabou quando a fala ${i + 2} começa`);
    });
    exigir(emOrdem(r.sons) && r.sons.every((q) => q.t < r.duracao), `${onde}: os tempos de "sons" precisam estar em ordem e antes do fim`);
    for (const q of r.sons) exigir(f.audio.efeitos[q.som] && !f.audio.efeitos[q.som].continuo, `${onde}, sons: "${q.som}" não existe em data/audio/efeitos.js (ou é contínuo)`);
    exigir(r.musica.length && r.musica[0].t === 0 && emOrdem(r.musica), `${onde}: "musica" começa em t = 0 e segue em ordem`);
    for (const q of r.musica) exigir(['fase', 'chefe', 'vitoria'].includes(q.faixa) && niveis[q.nivel], `${onde}, musica: faixa "${q.faixa}" ou nível "${q.nivel}" não existe`);
    r.planos.forEach((q, i) => {
      exigir(q.de === (i ? r.planos[i - 1].ate : 0) && q.ate > q.de, `${onde}, plano ${i + 1}: "de" precisa ser o "ate" do plano anterior (e o primeiro começa em 0)`);
      exigir(typeof q.desenhar === 'function', `${onde}, plano ${i + 1}: falta "desenhar"`);
      exigir(!q.corte || q.corte === 'escuro' || q.corte === 'seco', `${onde}, plano ${i + 1}: corte só aceita 'seco' ou 'escuro'`);
    });
    exigir(r.planos.length && r.planos[r.planos.length - 1].ate >= r.duracao, `${onde}: o último plano acaba antes do filme`);
  }
  for (const [id, ch] of Object.entries(f.chefes)) {
    const ap = ch.apresentacao;
    if (!ap) continue;
    exigir(!ap.quem || h.personagens[ap.quem], `chefe "${id}" (data/chefes), apresentacao: o personagem "${ap.quem}" não existe em data/historia/personagens.js`);
    exigir(ap.zoom === undefined || (Array.isArray(ap.zoom) && ap.zoom.length === 2 && ap.zoom.every((z) => z >= 0.6 && z <= 1.5)), `chefe "${id}" (data/chefes), apresentacao: "zoom" precisa ser [começo, fim], de 0.6 a 1.5`);
    exigir(expressaoOk(ap), `chefe "${id}" (data/chefes), apresentacao: a expressão "${ap.expressao}" não existe nos retratos de "${ap.quem}"`);
    if (ap.dicaFala && !(arq.falas || {})[ap.dicaFala]) console.warn(`chefe "${id}", apresentacao: a fala "${ap.dicaFala}" não está em data/historia/arquivos.js (rode o script)`);
    for (const b of ['tonto', 'queda']) if (ch[b] && ch[b].fala && !(arq.falas || {})[ch[b].fala]) console.warn(`chefe "${id}", ${b}: a fala "${ch[b].fala}" não está em data/historia/arquivos.js (rode o script)`);
    if (ap.fala && !(arq.falas || {})[ap.fala]) console.warn(`chefe "${id}", apresentacao: a fala "${ap.fala}" não está em data/historia/arquivos.js (rode o script)`);
  }
  for (const [id, fase] of Object.entries(f.fases || {})) {
    for (const k of ['cenaAntes', 'cenaVitoria']) {
      const rt = f.historia && f.historia.filmes[fase[k]];
      for (const q of (rt && rt.trocas) || []) exigir(q.t > 0 && q.t < rt.duracao && Array.isArray(q.solta) && Array.isArray(q.pede), `filme "${fase[k]}", trocas: precisa de t (dentro do filme), solta e pede (listas de imagens)`);
      exigir(!fase[k] || h.cenas[fase[k]], `fase "${id}" (data/fases): ${k} "${fase[k]}" não existe em data/historia`);
    }
  }
}

function validarFases(f, exigir, faltando) {
  const ordem = f.ordemFases || [];
  for (const id of ordem) exigir(f.fases && f.fases[id], `data/index.js, ordemFases: a fase "${id}" não existe`);
  for (const [id, fase] of Object.entries(f.fases || {})) {
    const onde = `fase "${id}" (data/fases)`;
    faltando(fase, ['nome', 'mapa', 'modo', 'ondas'], onde);
    exigir(fase.escondida === undefined || typeof fase.escondida === 'boolean', `${onde}: "escondida" precisa ser true ou false`);
    exigir(!fase.escondida === ordem.includes(id), fase.escondida ? `${onde}: fase escondida não pode entrar em ordemFases (data/index.js)` : `${onde}: fora de ordemFases (data/index.js), a fase precisa de "escondida: true"`);
    const mapa = f.mapas[fase.mapa];
    exigir(mapa, `${onde}: o mapa "${fase.mapa}" não existe em data/mapas`);
    exigir(f.modos[fase.modo], `${onde}: o modo "${fase.modo}" não existe em data/modos`);
    validarOndas(f, fase.ondas, onde, exigir);
    // v0.35.0: com limiteTotal, um grupo maior que o limite nunca surgiria (a onda não acabaria)
    const aj = fase.ajustesModo || {}, lim = aj.maxSimultaneos || (f.modos[fase.modo] || {}).maxSimultaneos;
    exigir(aj.limiteTotal === undefined || typeof aj.limiteTotal === 'boolean', `${onde}, ajustesModo: "limiteTotal" é true ou false`);
    if (aj.limiteTotal) (fase.ondas || []).forEach((o, i) => { for (const g of o.inimigos || []) exigir(!(g.grupo > lim), `${onde}, onda ${i + 1}: o "grupo" de "${g.tipo}" não cabe em maxSimultaneos (${lim}) com limiteTotal`); });
    // v0.32.0: chefe preso no chão não pode cair em cima do tanque no fim do mapa
    const preso = mapa && (fase.ondas || []).some((o) => o.chefe && f.chefes[o.chefe] && (f.chefes[o.chefe].movimento || {}).preso), fim = mapa && mapa.terreno.fimDoTanque;
    if (preso) exigir(fim && fim.onda >= 40 && fim.chefe >= 20 && fim.chefe <= fim.onda, `${onde}: chefe preso no chão pede "terreno.fimDoTanque" no mapa (onda: 40 metros ou mais; chefe: de 20 até o valor de onda)`);
    exigir(fase.torres === undefined || Array.isArray(fase.torres), `${onde}: "torres" precisa ser uma lista`);
    (fase.torres || []).forEach((t, i) => {
      const o = `${onde}, torre ${i + 1}`;
      const ft = f.torres && f.torres[t.tipo];
      exigir(ft, `${o}: o tipo "${t.tipo}" não existe em data/torres`);
      if (mapa) {
        const borda = mapa.terreno.paredeBorda + (ft ? ft.corpo.largura : 0);
        const fim = mapa.terreno.comprimento - borda;
        exigir(typeof t.x === 'number' && t.x >= borda && t.x <= fim,
          `${o}: a posição x = ${t.x} está fora do mapa "${fase.mapa}" (use entre ${Math.ceil(borda)} e ${Math.floor(fim)})`);
        // v0.31.0: um poste não nasce no meio da torre
        const ob = mapa.paisagem && mapa.paisagem.objetos;
        for (const r of (ob && ob.ritmo) || []) if (r.cada > 0) {
          const k = Math.round((t.x - r.inicio) / r.cada), px = r.inicio + k * r.cada;
          exigir(k < 0 || px > r.fim || Math.abs(px - t.x) >= 4, `${o}: a torre em x = ${t.x} fica a menos de 4 m do objeto "${r.objeto}" em x = ${px}`);
        }
      }
    });
    // v0.55.0: fase de um veículo só, e o que é preciso ter para entrar
    if (fase.veiculo !== undefined) exigir(f.veiculos[fase.veiculo] && f.veiculos[fase.veiculo].garagem, `${onde}: o veículo "${fase.veiculo}" não existe ou não é do jogador`);
    if (mapa && mapa.agua) exigir(fase.veiculo && f.veiculos[fase.veiculo] && f.veiculos[fase.veiculo].agua, `${onde}: mapa debaixo d'água pede "veiculo" com o bloco "agua" na ficha`);
    if (fase.exige) { const v = f.veiculos[fase.exige.veiculo]; exigir(v && v.garagem && (!fase.exige.melhoria || v.garagem.melhorias[fase.exige.melhoria]), `${onde}, exige: veículo ou melhoria não existe`); }
    if (fase.poderRecomendado !== undefined) {
      exigir(Number.isFinite(fase.poderRecomendado) && fase.poderRecomendado > 0, `${onde}: "poderRecomendado" precisa ser um número maior que 0`);
    }
    if (fase.recompensa !== undefined) {
      exigir(fase.recompensa && Number.isInteger(fase.recompensa.diamantes) && fase.recompensa.diamantes >= 0,
        `${onde}: "recompensa.diamantes" precisa ser um número inteiro (0 ou mais)`);
    }
  }
}

// ---------------------------------------------------------------- habilidades do tanque
const CAMPOS_TIPO_HAB = {
  missil_teleguiado: ['arma', 'alcance', 'cone', 'curvaMaxima'],
  impulso: ['duracao', 'aceleracao'],
  apoio_aereo: ['duracao', 'altura', 'arma', 'misseis', 'inicioDisparo', 'fimDisparo', 'anguloSaida', 'curvaMaxima', 'aparencia'],
  mina: ['arma', 'armar', 'duracao', 'raioGatilho', 'maximo', 'aparencia', 'alcanceMinimo', 'alcanceMaximo', 'distancia', 'antesDoInimigo', 'velocidadeVoo', 'tempoMinimo', 'gravidadeVoo', 'somQueda'],
  investida: ['duracao', 'aceleracao', 'dano', 'empurrao'],
  leque: ['arma', 'quantidade', 'abertura'],
  mola: ['altura', 'dano', 'raio'],                  // v0.11.2
  protecao: ['duracao', 'efeito'],                    // v0.11.2
  soco: ['velocidade', 'alcance', 'raio', 'dano'],    // v0.13.0
  pulo_jato: ['altura', 'controle', 'velocidadeAr', 'alturaMaxima', 'dano', 'raio'],
  chuva_misseis: ['arma', 'quantidade', 'intervalo', 'inicio', 'area', 'altura'],
  bomba_ventre: ['arma', 'queda'],                      // v0.54.0 (Netuno)
  torpedo: ['arma', 'alcance', 'cone', 'curva'],      // v0.55.0 (debaixo d'água)
  arrancada: ['duracao', 'velocidade', 'raio', 'cor'],
  mergulho: ['arma', 'subir', 'preparo', 'velocidade', 'alcance', 'adiante', 'volta', 'protecao']
};
const TIPOS_ACAO_DRONE = ['chuva', 'arremesso', 'carregado', 'enxame', 'apagao', 'ima'];      // habilidade.acao do drone (v0.11.2; v0.12.0)
const TIPOS_VISUAL_ATIVO = ['guardachuva', 'chiclete', 'tinta', 'mola'];
// efeitoAlvo (chiclete, tinta): efeito que fica em quem a arma acerta.
function validarEfeitoAlvo(ef, o, exigir) {
  exigir(ef && ef.efeito && typeof ef.efeito === 'object', `${o}, efeitoAlvo: falta o bloco "efeito"`);
  if (ef && ef.chefe !== undefined) exigir(ef.chefe >= 0 && ef.chefe <= 1, `${o}, efeitoAlvo: "chefe" (fração do efeito no chefe) precisa ficar entre 0 e 1`);
  if (ef && ef.visual) exigir(TIPOS_VISUAL_ATIVO.includes(ef.visual.tipo) && ef.visual.cor, `${o}, efeitoAlvo.visual: tipo ${TIPOS_VISUAL_ATIVO.join(', ')} e "cor"`);
}
const AERONAVES = ['helicoptero', 'bombardeiro', 'caca'], DISPAROS_APOIO = ['missil', 'bomba', 'rajada'];
function validarPiscarDano(f, onde, exigir) {
  const pd = f.piscarDano;
  if (pd === undefined) return;
  exigir(pd.duracao > 0 && pd.intensidade >= 0 && pd.intensidade <= 1,
    `${onde}: piscarDano precisa de duracao (segundos, maior que 0) e intensidade (0 a 1)`);
}
function validarHabilidades(f, habs, onde, exigir, faltando) {
  const ef = f.audio ? f.audio.efeitos : {};
  const som = (id, o) => { if (id) exigir(ef[id] && !ef[id].continuo, `${o}: o som "${id}" não existe em data/audio/efeitos.js (ou é contínuo)`); };
  for (const [enc, h] of Object.entries(habs)) {
    const o = `${onde}, habilidade "${enc}"`;
    exigir(ENCAIXES.includes(enc), `${onde}: o encaixe de habilidade "${enc}" não existe (use ${ENCAIXES.join(', ')})`);
    exigir(TIPOS_HABILIDADE.includes(h.tipo), `${o}: tipo "${h.tipo}" não existe (use ${TIPOS_HABILIDADE.join(', ')})`);
    exigir(typeof h.nome === 'string', `${o}: falta "nome" (aparece no painel)`);
    if (enc === 'especial') {
      exigir(h.carga > 0, `${o}: o especial precisa de "carga" (dano necessário para encher) maior que 0`);
      faltando(h, ['pesoTanque', 'pesoDrone'], o);
      if (h.pesoChefe !== undefined) exigir(h.pesoChefe >= 0, `${o}: "pesoChefe" precisa ser um número (0 ou mais)`);
      som(h.somPronto, o);
    } else {
      exigir(h.recarga > 0, `${o}: falta "recarga" (segundos, maior que 0)`);
    }
    if (CAMPOS_TIPO_HAB[h.tipo]) faltando(h, CAMPOS_TIPO_HAB[h.tipo], `${o} (tipo ${h.tipo})`);
    if (h.arma !== undefined) exigir(f.armas[h.arma], `${o}: a arma "${h.arma}" não existe em data/armas`);
    for (const k of ['som', 'somRotor', 'somSaida', 'somArmada', 'somQueda', 'somImpacto']) som(h[k], o);
    if (h.tipo === 'apoio_aereo') {
      if (h.aeronave !== undefined) exigir(AERONAVES.includes(h.aeronave), `${o}: "aeronave" precisa ser ${AERONAVES.join(', ')}`);
      if (h.disparo !== undefined) exigir(DISPAROS_APOIO.includes(h.disparo), `${o}: "disparo" precisa ser ${DISPAROS_APOIO.join(', ')}`);
      // v0.23.0: aeronave pintada (data/apoio/pecas-pintadas-<id>.js, gerado pelo script)
      const ap = h.aparencia || {}, refaz = '(rode python ferramentas/processar_cenario.py pintado-aereo <id>)';
      exigir(!ap.modo || ['codigo', 'pintado'].includes(ap.modo), `${o}, aparencia.modo: precisa ser 'codigo' ou 'pintado'`);
      if (ap.modo === 'pintado') {
        const pt = ap.pintado || {};
        exigir(typeof pt.arquivo === 'string' && pt.escala > 0 && Array.isArray(pt.saida) && Array.isArray(pt.olhos) && pt.visor && ap.tamanho > 0, `${o}, aparencia.pintado incompleto ${refaz}`);
        for (const n of ['corpo', ...(pt.rotor ? ['pa'] : []), ...(pt.cauda ? ['cauda'] : []), ...(pt.porta ? ['bandeja', 'tampa'] : []), ...(pt.helices || []).flatMap((q) => [q.peca, q.cone])])
          exigir(pt.pecas && pt.pecas[n], `${o}, aparencia.pintado sem a peça "${n}" ${refaz}`);
        exigir(ap.inclinacao === undefined || Math.abs(ap.inclinacao) <= 20, `${o}, aparencia.inclinacao: graus entre -20 e 20`);
      }
      if (h.formacao !== undefined) exigir(Array.isArray(h.formacao) && h.formacao.every((q) => typeof q.x === 'number' && typeof q.y === 'number'),
        `${o}: "formacao" precisa ser uma lista de { x, y } (metros)`);
    }
    if (h.tipo === 'mina') {
      exigir(h.armar >= 0 && h.duracao > h.armar, `${o}: "duracao" (s) precisa ser maior que "armar" (s)`);
      exigir(Number.isInteger(h.maximo) && h.maximo >= 1, `${o}: "maximo" (minas ativas) precisa ser um número inteiro (1 ou mais)`);
      if (h.aparencia) faltando(h.aparencia, ['raio', 'cor', 'corBase', 'corLuz', 'corRastro'], `${o} (aparencia)`);
      exigir(h.alcanceMinimo > 0 && h.alcanceMaximo > h.alcanceMinimo && h.alcanceMaximo <= 40, `${o}: "alcanceMinimo" (m) maior que 0 e "alcanceMaximo" maior que ele, até 40`);
      exigir(h.distancia >= h.alcanceMinimo && h.distancia <= h.alcanceMaximo, `${o}: "distancia" (m) precisa ficar entre "alcanceMinimo" e "alcanceMaximo"`);
      exigir(h.antesDoInimigo >= 0 && h.antesDoInimigo <= 5 && h.velocidadeVoo >= 5 && h.tempoMinimo > 0 && h.tempoMinimo <= 2 && h.gravidadeVoo > 0, `${o}: "antesDoInimigo" de 0 a 5 m, "velocidadeVoo" de pelo menos 5, "tempoMinimo" até 2 s e "gravidadeVoo" maior que 0`);
    }
    if (h.tipo === 'investida') exigir(h.duracao > 0 && h.dano >= 0, `${o}: "duracao" precisa ser maior que 0 e "dano" 0 ou mais`);
    if (h.tipo === 'leque') exigir(h.abertura >= 0 && h.abertura <= 180, `${o}: "abertura" (graus) precisa ficar entre 0 e 180`);
    if (h.tipo === 'mola') exigir(h.altura > 0 && h.dano >= 0 && h.raio > 0, `${o}: "altura" e "raio" (metros) maiores que 0, "dano" 0 ou mais`);
    if (h.tipo === 'soco') exigir(h.velocidade > 0 && h.alcance > 0 && h.raio > 0 && h.dano >= 0 && (h.chefe === undefined || (h.chefe >= 0 && h.chefe <= 1)),
      `${o}: "velocidade", "alcance" e "raio" maiores que 0, "dano" 0 ou mais, "chefe" entre 0 e 1`);
    if (h.tipo === 'arrancada') exigir(h.duracao > 0 && h.velocidade > 0 && h.raio > 0 && /^#[0-9a-f]{6}$/i.test(h.cor), `${o}: "duracao", "velocidade" e "raio" maiores que 0 e "cor" #rrggbb`);
    if (h.tipo === 'mergulho') exigir(h.subir >= 0 && h.preparo > 0 && h.velocidade > 0 && h.alcance >= 0 && h.adiante >= 0 && h.volta > 0 && h.protecao > 0 && h.protecao <= 1,
      `${o}: "preparo", "velocidade" e "volta" maiores que 0, "protecao" maior que 0 e até 1 (fração do dano que ele leva)`);
    if (h.tipo === 'pulo_jato') exigir(h.altura > 0 && h.alturaMaxima >= h.altura && h.controle >= 0 && h.velocidadeAr >= 0,
      `${o}: "altura" maior que 0, "alturaMaxima" (m) pelo menos igual à altura, "controle" e "velocidadeAr" 0 ou mais`);
    if (h.tipo === 'chuva_misseis') exigir(h.area > 0 && h.altura > 0 && (h.guiados || 0) <= h.quantidade,
      `${o}: "area" e "altura" (m) maiores que 0 e "guiados" no máximo igual à quantidade`);
    if (h.tipo === 'protecao') exigir(h.duracao > 0 && h.efeito && typeof h.efeito === 'object', `${o}: "duracao" maior que 0 e o bloco "efeito"`);
    if (h.efeitoAlvo) validarEfeitoAlvo(h.efeitoAlvo, o, exigir);
    som(h.somQueda, o);
    if (h.somRotorContinuo) exigir(ef[h.somRotorContinuo] && ef[h.somRotorContinuo].continuo,
      `${o}: "somRotorContinuo" precisa ser um som contínuo (continuo: true) de data/audio/efeitos.js`);
    if (h.quantidade !== undefined) {
      exigir(Number.isInteger(h.quantidade) && h.quantidade >= 1, `${o}: "quantidade" precisa ser um número inteiro (1 ou mais)`);
      if (h.quantidade > 1) exigir(h.intervalo > 0, `${o}: com quantidade maior que 1, falta "intervalo" (segundos entre os mísseis, maior que 0)`);
    }
    if (h.acerto !== undefined) exigir(h.acerto >= 0 && h.acerto <= 1 && (h.erro || 0) >= 0, `${o}: "acerto" (0 a 1) e "erro" (graus, 0 ou mais)`);
    if (h.tipo === 'impulso') {
      if (h.multVelocidade !== undefined) exigir(h.multVelocidade >= 1, `${o}: "multVelocidade" precisa ser 1 ou mais`);
      if (h.visual) faltando(h.visual, ['coresChama', 'tamanhoChama', 'linhas', 'corLinhas'], `${o} (bloco visual)`);
    }
    if (h.tipo === 'apoio_aereo') exigir(h.inicioDisparo >= 0 && h.fimDisparo <= 1 && h.inicioDisparo < h.fimDisparo,
      `${o}: inicioDisparo e fimDisparo são frações do voo (0 a 1), com inicioDisparo menor`);
  }
}

// ---------------------------------------------------------------- chefões
const CAMPOS_CHEFE = ['comportamento', 'movimento', 'entrada', 'ataques'];
function validarChefes(f, exigir, faltando) {
  const ef = f.audio ? f.audio.efeitos : null;
  const som = (id, onde) => {
    if (!ef || id === undefined || id === null || id === '') return;
    exigir(ef[id] && !ef[id].continuo, `${onde}: o som "${id}" não existe em data/audio/efeitos.js (ou é contínuo)`);
  };
  const arma = (id, onde) => exigir(f.armas[id], `${onde}: a arma "${id}" não existe em data/armas`);
  const numero = (v, onde, campo) => exigir(typeof v === 'number' && v >= 0, `${onde}: "${campo}" precisa ser um número (0 ou mais)`);
  const ataques = (lista, onde) => {
    exigir(Array.isArray(lista) && lista.length > 0, `${onde}: "ataques" precisa ser uma lista com pelo menos um ataque`);
    (lista || []).forEach((a, i) => {
      const o = `${onde}, ataque ${i + 1}`;
      exigir(TIPOS_ATAQUE.includes(a.tipo), `${o}: tipo "${a.tipo}" não existe (use ${TIPOS_ATAQUE.join(', ')})`);
      exigir(a.peso > 0, `${o}: "peso" precisa ser maior que 0`);
      numero(a.recarga, o, 'recarga');
      som(a.som, o);
      if (a.tipo === 'rajada') {
        exigir(a.tiros > 0 && a.intervalo > 0, `${o} (rajada): precisa de "tiros" e "intervalo" maiores que 0`);
        numero(a.imprecisao, o, 'imprecisao');
        if (a.arma !== undefined) arma(a.arma, o);
      } else if (a.tipo === 'bomba_gigante') {
        arma(a.arma, o);
        exigir(a.anguloLancamento > 10 && a.anguloLancamento < 89, `${o} (bomba_gigante): "anguloLancamento" precisa estar entre 10 e 89 graus`);
        exigir(a.aviso && a.aviso.antecedencia >= 0 && a.aviso.cor, `${o} (bomba_gigante): falta "aviso: { antecedencia, cor }"`);
        if (a.aviso) som(a.aviso.som, `${o}, aviso`);
        // v0.14.0: aviso de bomba é cor de PERIGO (vermelho/laranja/amarelo). Azul/verde se confunde com o Escudo.
        if (a.aviso && /^#[0-9a-f]{6}$/i.test(a.aviso.cor)) exigir(corDePerigo(a.aviso.cor), `${o}: aviso.cor ${a.aviso.cor} precisa ser vermelho, laranja ou amarelo (azul parece o Escudo do drone)`);
      } else if (a.tipo === 'invocar') {
        const v = f.veiculos[a.inimigo], tr = f.torres && f.torres[a.inimigo];
        exigir(v || tr, `${o} (invocar): o inimigo "${a.inimigo}" não existe em data/veiculos nem em data/torres`);
        if (v) exigir(v.ia, `${o} (invocar): o veículo "${a.inimigo}" não tem bloco "ia" (precisa para ser inimigo)`);
        exigir(a.limiteVivos > 0, `${o} (invocar): "limiteVivos" precisa ser maior que 0`);
      }
    });
  };
  for (const [id, c] of Object.entries(f.chefes || {})) {
    const onde = `chefe "${id}" (data/chefes)`;
    if (c.luta === 'tubarao') { validarTubarao(f, c, onde, exigir, faltando, som); continue; }   // v0.55.0
    if (c.voo) { validarChefeVoador(f, c, onde, exigir, faltando, som, arma); continue; }
    faltando(c, CAMPOS_VEICULO.filter((k) => k !== 'aparencia' || !(c.visual && c.visual.imagem)), onde);   // por imagem: sem "aparencia"
    faltando(c, CAMPOS_CHEFE, onde);
    if (c.canhao) arma(c.canhao.arma, onde);
    if (c.desvirar) faltando(c.desvirar, CAMPOS_DESVIRAR, `${onde} (bloco desvirar)`);
    if (c.comportamento) faltando(c.comportamento, ['primeiroAtaque', 'pausaEntreAtaques'], `${onde} (bloco comportamento)`);
    if (c.movimento) faltando(c.movimento, ['distanciaPreferida', 'tolerancia', 'velocidadeTravado', 'tempoTravado', 'tempoDestravar'], `${onde} (bloco movimento)`);
    if (c.entrada) faltando(c.entrada, ['distancia', 'alturaQueda', 'tempoCamera'], `${onde} (bloco entrada)`);
    ataques(c.ataques, onde);
    let antes = 1;
    (c.estagios || []).forEach((e, i) => {
      const o = `${onde}, estágio ${i + 1}`;
      exigir(e.vidaAbaixo > 0 && e.vidaAbaixo < antes, `${o}: "vidaAbaixo" precisa ficar entre 0 e ${antes} (estágios em ordem, do maior para o menor)`);
      antes = e.vidaAbaixo || antes;
      for (const k of ['cadencia', 'dano', 'velocidade']) if (e[k] !== undefined) exigir(e[k] > 0, `${o}: "${k}" precisa ser maior que 0`);
      if (e.ataques) ataques(e.ataques, o);
    });
    if (c.sons) for (const [k, v] of Object.entries(c.sons)) som(v, `${onde}, sons.${k}`);
    validarTentaculos(f, c, onde, exigir, faltando, som);
  }
}

// v0.55.0: Tubarão-robô: ronda no fundo, bote com a boca de ponto fraco, investida e torpedos.
export const ATAQUES_TUBARAO = ['bote', 'investida', 'torpedos'];
function validarTubarao(f, c, onde, exigir, faltando, som) {
  const maiores = (n, l) => { const o = c[n], q = `${onde}, bloco ${n}`; faltando(o || {}, l, q); for (const k of l) if (o && o[k] !== undefined) exigir(o[k] > 0, `${q}: "${k}" precisa ser maior que 0`); };
  faltando(c, ['nome', 'vida', 'chassi', 'blindagem', 'acerto', 'acertoFrente', 'boca', 'voo', 'longe', 'ronda', 'bote', 'investida', 'torpedos', 'tonto', 'cansaco', 'visual', 'explosaoMorte', 'comportamento', 'entrada', 'ataques'], onde);
  exigir(c.vida > 0 && c.acertoFrente > 0, `${onde}: "vida" e "acertoFrente" precisam ser maiores que 0`);
  exigir(c.blindagem > 0 && c.blindagem < 1, `${onde}: "blindagem" é a fração do dano que entra fora da boca: entre 0 e 1`);
  exigir(Array.isArray(c.acerto) && c.acerto.length > 0 && c.acerto.every((a) => Number.isFinite(a.x) && Number.isFinite(a.y) && a.raio > 0), `${onde}: "acerto" precisa de círculos { x, y, raio }`);
  maiores('boca', ['raio', 'lado', 'dano']); maiores('voo', ['altura', 'teto', 'margem', 'chegada', 'velocidadeChegada', 'camera', 'nado']); maiores('longe', ['tamanho', 'azul', 'tempo']); maiores('ronda', ['tempo', 'altura', 'passa']);
  maiores('bote', ['aviso', 'fim', 'raio', 'miolo', 'cresce', 'piso', 'dano', 'tremor', 'depois']); maiores('investida', ['aviso', 'meia', 'miolo', 'velocidade', 'corpo', 'fora', 'dano', 'tremor']);
  maiores('torpedos', ['aviso', 'chega', 'depois', 'distancia', 'velocidade', 'quantidade', 'intervalo', 'vida', 'raio', 'anda', 'curva', 'segue', 'dura', 'dano']);
  maiores('tonto', ['tempo', 'distancia', 'velocidade']); maiores('cansaco', ['depois', 'conta', 'tempo', 'distancia', 'velocidade']);
  for (const n of ['bote', 'investida', 'torpedos']) if (c[n]) {
    exigir(c[n].aviso >= 1.3, `${onde}, bloco ${n}: "aviso" precisa ter pelo menos 1,3 s (tempo de a criança sair)`);
    som(c[n].som, `${onde}, ${n}.som`); som(c[n].somAviso, `${onde}, ${n}.somAviso`);
  }
  if (c.longe) exigir(c.longe.tamanho < 0.6, `${onde}, bloco longe: "tamanho" até 0.6 (senão ele não parece longe)`);
  if (c.bote) { exigir(c.bote.fim < 0.9, `${onde}, bloco bote: "fim" precisa deixar tempo para o torpedo chegar (menos de 0.9)`); exigir(f.armas[c.bote.cancela], `${onde}, bloco bote: a arma "${c.bote.cancela}" não existe`); exigir(c.bote.marca && corDePerigo(c.bote.marca.cor), `${onde}, bloco bote: marca.cor precisa ser vermelho, laranja ou amarelo (cor de perigo)`); }
  if (c.cansaco) exigir(c.cansaco.depois <= 60, `${onde}, bloco cansaco: "depois" até 60 s (sem isto a luta pode travar)`);
  exigir(c.visual && c.visual.escala > 0 && c.visual.desenho, `${onde}: "visual" precisa de "desenho" e "escala"`);
  if (c.sons) for (const [k, v] of Object.entries(c.sons)) som(v, `${onde}, sons.${k}`);
  let antes = 1;
  const lista = (l, o) => { exigir(Array.isArray(l) && l.length > 0, `${o}: "ataques" precisa ter pelo menos um ataque`); (l || []).forEach((a, i) => { exigir(ATAQUES_TUBARAO.includes(a.tipo), `${o}, ataque ${i + 1}: tipo "${a.tipo}" não existe (use ${ATAQUES_TUBARAO.join(', ')})`); exigir(a.peso > 0 && a.recarga >= 0, `${o}, ataque ${i + 1}: precisa de "peso" maior que 0 e "recarga"`); }); };
  lista(c.ataques, onde);
  (c.estagios || []).forEach((e, i) => { const o = `${onde}, estágio ${i + 1}`; exigir(e.vidaAbaixo > 0 && e.vidaAbaixo < antes, `${o}: "vidaAbaixo" precisa ficar entre 0 e ${antes}`); antes = e.vidaAbaixo || antes; if (e.ronda !== undefined) exigir(e.ronda >= 1.5, `${o}: "ronda" de 1,5 s ou mais`); if (e.ataques) lista(e.ataques, o); });
  const dica = c.apresentacao && c.apresentacao.dica;
  if (dica) exigir(f.textos[dica], `${onde}, apresentacao: o texto da dica "${dica}" não existe em data/textos.js`);
}

// v0.36.0: chefe que voa (bloco "voo"; Arara): sem corpo físico, com turbina, bombas, bico, rasante, queda e cansaço.
export const ATAQUES_VOADOR = ['bombas', 'bico', 'rasante', 'invocar'];
function validarChefeVoador(f, c, onde, exigir, faltando, som, arma) {
  const num = (v) => typeof v === 'number' && Number.isFinite(v), ponto = (v) => Array.isArray(v) && v.length === 2 && v.every(num), cor = (v) => /^#[0-9a-f]{6}$/i.test(v || '');
  const maiores = (o, l, nome) => { faltando(o || {}, l, nome); for (const k of l) if (o && o[k] !== undefined) exigir(o[k] > 0, `${nome}: "${k}" precisa ser maior que 0`); };
  faltando(c, ['nome', 'vida', 'chassi', 'blindagem', 'acerto', 'voo', 'turbina', 'bombas', 'bico', 'rasante', 'queda', 'cansaco', 'levantar', 'visual', 'explosaoMorte', 'comportamento', 'entrada', 'ataques'], onde);
  exigir(c.vida > 0 && c.chassi && c.chassi.largura > 0 && c.chassi.altura > 0, `${onde}: "vida", chassi.largura e chassi.altura precisam ser maiores que 0`);
  exigir(c.blindagem > 0 && c.blindagem < 1, `${onde}: "blindagem" é a fração do dano que entra no corpo voando: entre 0 e 1`);
  exigir(c.zoom === undefined || (c.zoom >= 0.6 && c.zoom <= 1), `${onde}: "zoom" da câmera precisa ficar entre 0.6 e 1`);
  exigir(Array.isArray(c.acerto) && c.acerto.length > 0 && c.acerto.every((a) => num(a.x) && num(a.y) && a.raio > 0), `${onde}: "acerto" precisa de círculos { x, y, raio }`);
  maiores(c.voo, ['altura', 'ondula', 'adiante', 'alcance', 'ritmo', 'velocidade', 'velocidadeAtaque', 'chegada', 'velocidadeChegada', 'margem', 'camera', 'batida'], `${onde}, bloco voo`);
  if (c.voo) { exigir(c.voo.altura >= 8 && c.voo.altura <= 12, `${onde}, bloco voo: "altura" vai de 8 a 12 m (mais alto, ela some da tela; mais baixo, encosta no drone)`); som(c.voo.som, `${onde}, voo.som`); }
  const T = c.turbina;
  if (T) {
    maiores(T, ['vida', 'danoDrone', 'raio'], `${onde}, bloco turbina`);
    exigir(ponto(T.lugar), `${onde}, bloco turbina: "lugar" precisa ser [x, y]`);
    exigir(T.mira && cor(T.mira.cor) && cor(T.mira.contorno), `${onde}, bloco turbina: "mira" precisa de cor e contorno '#rrggbb' (é o que mostra onde atirar)`);
    exigir(T.explosao && Array.isArray(T.explosao.cores), `${onde}, bloco turbina: falta "explosao"`);
    som(T.som, `${onde}, turbina.som`);
  }
  const B = c.bombas;
  if (B) {
    const o = `${onde}, bloco bombas`;
    arma(B.arma, o); maiores(B, ['aviso', 'soltar', 'previsaoMaxima', 'alcance', 'espaco', 'entre', 'livre'], o);
    exigir(B.aviso >= 1.3, `${o}: "aviso" precisa ter pelo menos 1,3 s (tempo de a criança e o tanque saírem da sombra)`);
    exigir(B.soltar < B.aviso - 0.3, `${o}: "soltar" acontece dentro do aviso (a bomba leva o resto para cair)`);
    exigir(num(B.previsao) && B.previsao >= 0, `${o}: "previsao" precisa ser um número (0 = mira onde o tanque está)`);
    if (f.armas[B.arma]) exigir(B.livre > 2 * f.armas[B.arma].raioExplosao + 4, `${o}: "livre" precisa deixar lugar para fugir (mais que o dobro do raio da bomba, com 4 m de folga)`);
    faltando(B.sombra || {}, ['altura', 'comeco', 'alfa', 'cor', 'corBorda', 'seta'], `${o}, sombra`);
    if (B.sombra) exigir(corDePerigo(B.sombra.corBorda), `${o}, sombra: "corBorda" precisa ser vermelho, laranja ou amarelo (cor de perigo)`);
    som(B.som, `${o}, som`); som(B.somAviso, `${o}, somAviso`);
  }
  if (c.bico) { arma(c.bico.arma, `${onde}, bloco bico`); exigir(c.bico.distancia > 0, `${onde}, bloco bico: precisa de "distancia" maior que 0`); }
  const R = c.rasante;
  if (R) {
    const o = `${onde}, bloco rasante`;
    maiores(R, ['aviso', 'largura', 'longe', 'sobe', 'baixo', 'velocidade', 'corpo', 'miolo', 'alturaAtinge', 'dano', 'tremor', 'antecipaSom'], o);
    exigir(R.aviso >= 1.3, `${o}: "aviso" precisa ter pelo menos 1,3 s`);
    exigir(R.largura <= 12, `${o}: "largura" até 12 m (mais que isso o tanque lento não sai a tempo)`);
    exigir(R.longe > R.largura / 2 + 6, `${o}: "longe" precisa passar da faixa em mais de 6 m (ela desce fora dela)`);
    som(R.som, `${o}, som`); som(R.somAviso, `${o}, somAviso`);
  }
  if (c.queda) { maiores(c.queda, ['cair', 'tempo', 'longe', 'deitada', 'empurrao', 'tempoMensagem'], `${onde}, bloco queda`); faltando(c.queda, ['mensagem'], `${onde}, bloco queda`); exigir(c.queda.longe >= 5, `${onde}, bloco queda: "longe" precisa ter 5 m ou mais (ela não cai em cima do tanque)`); som(c.queda.som, `${onde}, queda.som`); }
  if (c.cansaco) { maiores(c.cansaco, ['depois', 'pousar', 'tempo'], `${onde}, bloco cansaco`); faltando(c.cansaco, ['mensagem'], `${onde}, bloco cansaco`); exigir(c.cansaco.depois <= 60, `${onde}, bloco cansaco: "depois" até 60 s (sem isto a luta pode travar)`); }
  if (c.levantar) { maiores(c.levantar, ['aviso', 'subir', 'pausa'], `${onde}, bloco levantar`); som(c.levantar.som, `${onde}, levantar.som`); }
  exigir(c.visual && c.visual.escala > 0 && c.visual.desenho, `${onde}: "visual" precisa de "desenho" e "escala" (metros por pixel)`);
  if (c.comportamento) faltando(c.comportamento, ['primeiroAtaque', 'pausaEntreAtaques'], `${onde} (bloco comportamento)`);
  if (c.entrada) faltando(c.entrada, ['distancia', 'alturaQueda', 'tempoCamera'], `${onde} (bloco entrada)`);
  if (c.sons) for (const [k, v] of Object.entries(c.sons)) som(v, `${onde}, sons.${k}`);
  const ataques = (l, o) => {
    exigir(Array.isArray(l) && l.length > 0, `${o}: "ataques" precisa ser uma lista com pelo menos um ataque`);
    (l || []).forEach((a, i) => {
      const n = `${o}, ataque ${i + 1}`;
      exigir(ATAQUES_VOADOR.includes(a.tipo), `${n}: tipo "${a.tipo}" não existe (use ${ATAQUES_VOADOR.join(', ')})`);
      exigir(a.peso > 0 && a.recarga >= 0, `${n}: "peso" maior que 0 e "recarga" 0 ou mais`);
      if (a.tipo === 'bombas') exigir(a.quantidade === 1 || a.quantidade === 2, `${n} (bombas): "quantidade" é 1 ou 2 (nunca mais de duas no ar)`);
      if (a.tipo === 'bico') exigir(a.tiros > 0 && a.intervalo > 0 && a.preparo >= 0.4 && a.imprecisao >= 0, `${n} (bico): precisa de tiros, intervalo, imprecisao e preparo (0,4 s ou mais: é o bico abrindo)`);
      if (a.tipo === 'invocar') { exigir(f.veiculos[a.inimigo] && f.veiculos[a.inimigo].ia, `${n} (invocar): o inimigo "${a.inimigo}" não existe em data/veiculos`); exigir(a.limiteVivos > 0, `${n} (invocar): "limiteVivos" precisa ser maior que 0`); som(a.som, n); }
    });
  };
  ataques(c.ataques, onde);
  let antes = 1;
  (c.estagios || []).forEach((e, i) => {
    const o = `${onde}, estágio ${i + 1}`;
    exigir(e.vidaAbaixo > 0 && e.vidaAbaixo < antes, `${o}: "vidaAbaixo" precisa ficar entre 0 e ${antes} (estágios em ordem, do maior para o menor)`);
    antes = e.vidaAbaixo || antes;
    for (const k of ['cadencia', 'dano', 'velocidade']) if (e[k] !== undefined) exigir(e[k] > 0, `${o}: "${k}" precisa ser maior que 0`);
    if (e.ataques) ataques(e.ataques, o);
  });
  const dica = c.apresentacao && c.apresentacao.dica;
  if (dica) exigir(f.textos[dica], `${onde}, apresentacao: o texto da dica "${dica}" não existe em data/textos.js`);
  const dl = c.apresentacao && c.apresentacao.dicaLugar;   // v0.50.0
  if (dl !== undefined) for (const [k, a, b] of [['x', -960, 960], ['y', 60, 1040], ['altura', 40, 300], ['larguraTexto', 200, 1400], ['tamanho', 24, 60]]) exigir(dl && dl[k] >= a && dl[k] <= b, `${onde}, apresentacao.dicaLugar: "${k}" precisa ser um número de ${a} a ${b}`);
}

// v0.32.0: luta do Polvo (blocos "olho", "tentaculos" e "lugar" da ficha do chefe).
function validarTentaculos(f, c, onde, exigir, faltando, som) {
  const O = c.olho, T = c.tentaculos, im = c.visual && c.visual.imagem, par = (v) => Array.isArray(v) && v.length === 2 && v[0] > 0 && v[1] >= v[0];
  exigir(!O === !T, `${onde}: "olho" e "tentaculos" andam juntos (sem os dois, a luta não tem como abrir o olho)`);
  if (!O || !T) return;
  const oo = `${onde}, bloco olho`, ot = `${onde}, bloco tentaculos`;
  faltando(O, ['blindagem', 'transicao', 'aberto', 'seguranca', 'mensagem', 'tempoMensagem'], oo);
  exigir(O.blindagem > 0 && O.blindagem < 1, `${oo}: "blindagem" é a fração do dano que entra com o olho fechado: entre 0 e 1`);
  exigir(O.transicao > 0 && O.aberto > O.transicao, `${oo}: "aberto" precisa ser maior que "transicao", e os dois maiores que 0`);
  exigir(O.seguranca && O.seguranca.depois > 0 && O.seguranca.aberto > 0, `${oo}: "seguranca" precisa de "depois" e "aberto" maiores que 0 (sem ela a luta pode travar)`);
  faltando(T, ['quantidade', 'vida', 'danoDrone', 'balancar', 'aviso', 'descida', 'caido', 'subida', 'entrePancadas', 'largura', 'miolo', 'alturaAtinge', 'dano', 'danoObjetos', 'tremor', 'sombra',
    'chegada', 'espaco', 'deslizar', 'longeDaCabeca', 'pertoDaCabeca', 'profundidade', 'mureta', 'fundo', 'subirDaAgua', 'pousar', 'sobra', 'coresAgua', 'sons'], ot);
  for (const k of ['vida', 'danoDrone', 'descida', 'caido', 'subida', 'largura', 'dano', 'deslizar', 'fundo', 'subirDaAgua']) exigir(T[k] > 0, `${ot}: "${k}" precisa ser maior que 0`);
  exigir(Number.isInteger(T.quantidade) && T.quantidade >= 1 && T.quantidade <= 3, `${ot}: "quantidade" vai de 1 a 3`);
  exigir(par(T.balancar), `${ot}: "balancar" precisa ser [mínimo, máximo] em segundos`);
  exigir(T.aviso >= 1.3, `${ot}: "aviso" precisa ter pelo menos 1,3 s (tempo de a criança e o tanque saírem da sombra)`);
  exigir(T.entrePancadas >= 1, `${ot}: "entrePancadas" precisa ser pelo menos 1 s (dois tentáculos nunca batem juntos)`);
  if (T.sombra) {
    faltando(T.sombra, ['altura', 'comeco', 'alfa', 'cor', 'corBorda', 'seta'], `${ot}, sombra`);
    exigir(corDePerigo(T.sombra.corBorda), `${ot}, sombra: "corBorda" precisa ser vermelho, laranja ou amarelo (cor de perigo)`);
  }
  if (T.sons) { faltando(T.sons, ['aviso', 'pancada', 'derrubado', 'agua'], `${ot}, sons`); for (const [k, v] of Object.entries(T.sons)) som(v, `${ot}, sons.${k}`); }
  exigir(c.lugar && c.lugar.livre > 0, `${onde}: "lugar" precisa de "livre" (metros sem poste nem carro em volta do chefe)`);
  exigir(im && im.olho && im.tentaculo, `${onde}: a imagem precisa das partes "olho" e "tentaculo" (data/chefes/partes; rode o script)`);
  if (im && im.tentaculo) exigir(im.tentaculo.meias.length === im.tentaculo.cortes.length - 1, `${onde}: "meias" e "cortes" do tentáculo não combinam (rode o script)`);
  (c.estagios || []).forEach((e, i) => {
    const o = `${onde}, estágio ${i + 1}`;
    if (e.tentaculos !== undefined) exigir(Number.isInteger(e.tentaculos) && e.tentaculos >= 1 && e.tentaculos <= 3, `${o}: "tentaculos" vai de 1 a 3`);
    for (const k of ['olhoAberto', 'ritmoTentaculos']) if (e[k] !== undefined) exigir(e[k] > 0, `${o}: "${k}" precisa ser maior que 0`);
  });
  const dica = c.apresentacao && c.apresentacao.dica;
  if (dica) exigir(f.textos[dica], `${onde}, apresentacao: o texto da dica "${dica}" não existe em data/textos.js`);
}

// ---------------------------------------------------------------- áudio
function validarCamadas(camadas, onde, exigir, continuo) {
  exigir(Array.isArray(camadas) && camadas.length > 0, `${onde}: "camadas" precisa ser uma lista com pelo menos uma camada`);
  (camadas || []).forEach((c, i) => {
    const o = `${onde}, camada ${i + 1}`;
    exigir(c.tipo === 'onda' || c.tipo === 'ruido', `${o}: tipo "${c.tipo}" não existe (use 'onda' ou 'ruido')`);
    if (c.tipo === 'onda') exigir(ONDAS.includes(c.onda || 'sine'), `${o}: onda "${c.onda}" não existe (use ${ONDAS.join(', ')})`);
    if (c.filtro) exigir(FILTROS.includes(c.filtro.tipo || 'lowpass'), `${o}: filtro "${c.filtro.tipo}" não existe (use ${FILTROS.join(', ')})`);
    if (continuo) {
      exigir(typeof c.volumeMin === 'number' && typeof c.volumeMax === 'number', `${o}: som contínuo precisa de volumeMin e volumeMax`);
      if (c.tipo === 'onda') exigir(c.freqMin > 0 && c.freqMax > 0, `${o}: som contínuo precisa de freqMin e freqMax`);
      if (c.filtro) exigir(c.filtro.freqMin > 0 && c.filtro.freqMax > 0, `${o}: filtro de som contínuo precisa de freqMin e freqMax`);
    } else if (c.forma !== 'sustentada') {
      exigir(c.duracao > 0, `${o}: falta "duracao" (segundos, maior que 0)`);
    }
  });
}

function validarAudio(f, exigir, faltando) {
  const ef = f.audio.efeitos, mu = f.audio.musica, vo = f.audio.volumes;
  for (const [id, e] of Object.entries(ef)) validarCamadas(e.camadas, `som "${id}" (data/audio/efeitos.js)`, exigir, e.continuo);

  // Um id citado numa ficha precisa existir em data/audio/efeitos.js.
  const som = (id, onde, continuo) => {
    if (id === undefined || id === null || id === '') return;
    const e = ef[id];
    exigir(e, `${onde}: o som "${id}" não existe em data/audio/efeitos.js`);
    if (e && continuo !== undefined) {
      exigir(!!e.continuo === continuo, continuo
        ? `${onde}: o som "${id}" precisa ser contínuo (continuo: true)`
        : `${onde}: o som "${id}" é contínuo; aqui precisa ser um som curto`);
    }
  };
  for (const [id, e] of Object.entries(ef)) if (e.arquivoDe !== undefined) exigir(ef[e.arquivoDe] && e.arquivoDe !== id, `data/audio/efeitos.js, "${id}": arquivoDe "${e.arquivoDe}" não existe`);
  for (const [id, a] of Object.entries(f.armas)) if (a.sons) for (const [k, v] of Object.entries(a.sons)) som(v, `arma "${id}", sons.${k}`, false);
  for (const [id, v] of Object.entries(f.veiculos)) if (v.sons) for (const [k, s] of Object.entries(v.sons)) som(s, `veículo "${id}", sons.${k}`, k === 'motor' || k === 'motorAgua');
  for (const [id, s] of Object.entries(f.suportes)) {
    for (const [nome, h] of Object.entries(s.habilidades || {})) {
      if (h.sons) for (const [k, v] of Object.entries(h.sons)) som(v, `suporte "${id}", habilidade "${nome}", sons.${k}`, false);
    }
  }
  faltando(vo, ['musica', 'efeitos', 'master', 'maxVozes', 'maxVozesMusica', 'compressor', 'posicional', 'sonsInterface', 'relogioParado', 'saidas', 'teste'], 'data/audio/volumes.js');
  const ts = vo.teste || {};
  exigir(ts.ate > 0 && ts.atrasoFala >= 0 && ts.espera > 0, 'data/audio/volumes.js: teste precisa de ate (maior que 0), atrasoFala e espera (maior que 0)');
  exigir(Array.isArray(vo.saidas) && vo.saidas.length && vo.saidas.every((s) => ['direta', 'folgada', 'elemento'].includes(s)), 'data/audio/volumes.js: saidas só aceita "direta", "folgada" e "elemento"');
  for (const [k, v] of Object.entries(vo.sonsInterface || {})) som(v, `data/audio/volumes.js, sonsInterface.${k}`, false);

  // v0.18.0: mistura e sons em arquivo.
  const mi = f.audio.mistura, ar = f.audio.arquivos, omi = 'data/audio/mistura.js';
  if (mi) {
    faltando(mi, ['canais', 'nivelArquivos', 'grupos', 'variacao', 'vozes', 'abafarMusica', 'limitador', 'musica'], omi);
    const gruposOk = Object.keys((mi.vozes && mi.vozes.porGrupo) || {});
    exigir(gruposOk.length, `${omi}: vozes.porGrupo precisa listar os grupos (tiros, explosoes...)`);
    const visto = {};
    for (const [g, lista] of Object.entries(mi.grupos || {})) {
      exigir(gruposOk.includes(g), `${omi}: o grupo "${g}" não está em vozes.porGrupo`);
      for (const id of lista) {
        exigir(ef[id], `${omi}, grupos.${g}: o som "${id}" não existe em data/audio/efeitos.js`);
        exigir(!visto[id], `${omi}: o som "${id}" está em dois grupos (${visto[id]} e ${g})`);
        visto[id] = g;
      }
    }
    for (const id of Object.keys(ef)) exigir(visto[id], `${omi}: o som "${id}" não está em nenhum grupo (lista "grupos")`);
    for (const g of gruposOk) {
      exigir(typeof mi.canais[g] === 'number' && mi.canais[g] >= 0 && mi.canais[g] <= 1.5, `${omi}: canais.${g} precisa ser um número de 0 a 1.5`);
      exigir(mi.variacao[g] && mi.variacao[g].tom >= 0 && mi.variacao[g].volumeDb >= 0, `${omi}: variacao.${g} precisa de tom e volumeDb (0 ou mais)`);
      exigir(mi.vozes.prioridade[g] >= 1, `${omi}: vozes.prioridade.${g} precisa ser 1 ou mais`);
    }
    for (const id of Object.keys(mi.abafarMusica || {})) {
      const a = mi.abafarMusica[id];
      exigir(ef[id], `${omi}, abafarMusica: o som "${id}" não existe em data/audio/efeitos.js`);
      exigir(a.fator >= 0 && a.fator <= 1 && a.descer >= 0 && a.segurar >= 0 && a.voltar >= 0, `${omi}, abafarMusica.${id}: fator (0 a 1), descer, segurar e voltar (segundos)`);
    }
    for (const [id, v] of Object.entries(mi.ajusteArquivo || {})) {
      exigir(ef[id], `${omi}, ajusteArquivo: o som "${id}" não existe em data/audio/efeitos.js`);
      exigir(typeof v === 'number' && v >= -40 && v <= 12, `${omi}, ajusteArquivo.${id}: um número de dB entre -40 e 12`);
    }
    exigir(mi.taxaEfeitos >= 22050 && mi.taxaEfeitos <= 48000, 'data/audio/mistura.js: "taxaEfeitos" precisa estar entre 22050 e 48000');
    exigir(mi.limitador.teto <= 0 && mi.limitador.razao >= 1, `${omi}: limitador.teto (dBFS, 0 ou menos) e razao (1 ou mais)`);
    for (const n of ['calmo', 'combate', 'tenso', 'chefe', 'pausa', 'fim']) exigir(mi.musica.niveis[n], `${omi}: musica.niveis.${n} faltando`);
  }
  if (ar) {
    const oar = 'data/audio/arquivos.js (gerado por sons.py aplicar)';
    for (const [id, a] of Object.entries(ar.efeitos || {})) {
      exigir(ef[id], `${oar}: o som "${id}" não existe em data/audio/efeitos.js`);
      exigir(typeof a.arquivo === 'string' && a.duracao > 0, `${oar}, ${id}: falta arquivo ou duracao`);
      if (ef[id]) exigir(!!ef[id].continuo === !!a.laco, `${oar}, ${id}: som contínuo precisa de laço (e curto não pode ter)`);
    }
    for (const [id, a] of Object.entries(ar.musica || {})) {
      exigir(typeof a.arquivo === 'string' && a.duracao > 0, `${oar}, música ${id}: falta arquivo ou duracao`);
      if (a.laco) exigir(a.laco.fim > a.laco.inicio && a.laco.fim <= a.duracao + 0.2, `${oar}, música ${id}: laço inválido`);
    }
  }

  const om = 'data/audio/musica.js';
  faltando(mu, ['faixaMenu', 'faixaInicial', 'troca', 'comum', 'faixas'], om);
  const faixas = mu.faixas || {};
  for (const k of ['faixaMenu', 'faixaInicial']) exigir(faixas[mu[k]], `${om}: "${k}" aponta para a faixa "${mu[k]}", que não existe em "faixas"`);
  for (const [id, inst] of Object.entries((mu.comum && mu.comum.instrumentos) || {})) validarCamadas(inst.camadas, `${om}, instrumento "${id}"`, exigir, false);
  // Faixas usadas pelas fases (e pelo modo sem fim) precisam de todos os níveis.
  const usadas = new Set();
  for (const [id, fase] of Object.entries(f.fases || {})) {
    exigir(typeof fase.musica === 'string', `fase "${id}": falta "musica" (nome de uma faixa de ${om})`);
    if (fase.musica) { exigir(faixas[fase.musica], `fase "${id}": a faixa "${fase.musica}" não existe em ${om}`); usadas.add(fase.musica); }
  }
  const sf = f.partida && f.partida.semFim;
  if (sf && sf.musica) { exigir(faixas[sf.musica], `data/index.js, semFim: a faixa "${sf.musica}" não existe em ${om}`); usadas.add(sf.musica); }
  if (!mu.comum) return;
  for (const [fid, fx] of Object.entries(faixas)) {
    const o = `${om}, faixa "${fid}"`;
    const mf = montarFaixa(mu, fid);
    faltando(mf, ['bpm', 'passosPorCompasso', 'tonica', 'escala', 'progressao', 'transicao', 'camadas', 'niveis'], o);
    for (const [id, inst] of Object.entries(fx.instrumentos || {})) validarCamadas(inst.camadas, `${o}, instrumento "${id}"`, exigir, false);
    for (const [id, c] of Object.entries(mf.camadas || {})) {
      exigir(mf.instrumentos[c.instrumento], `${o}, camada "${id}": o instrumento "${c.instrumento}" não existe (nem na faixa nem em comum.instrumentos)`);
      exigir(typeof c.padrao === 'string' && /^[Xx.]+$/.test(c.padrao), `${o}, camada "${id}": o padrão só pode ter X, x e ponto`);
    }
    for (const [id, n] of Object.entries(mf.niveis || {})) {
      exigir(n.filtro > 0, `${o}, nível "${id}": falta "filtro" (Hz)`);
      for (const c of Object.keys(n.volumes || {})) exigir(mf.camadas && mf.camadas[c], `${o}, nível "${id}": a camada "${c}" não existe em "camadas"`);
    }
    const precisa = usadas.has(fid) ? ['calmo', 'combate', 'tenso', 'pausa', 'fim'].concat(f.chefes && Object.keys(f.chefes).length ? ['chefe'] : []) : ['calmo'];
    for (const n of precisa) exigir(mf.niveis && mf.niveis[n], `${o}: falta o nível "${n}" em "niveis"${usadas.has(fid) ? ' (faixa usada numa fase)' : ''}`);
  }
}

// Quem voa no lugar do tanque (v0.54.0, o Netuno): bloco "voo", tripulante e os números do desenho em camadas.
const PECAS_NETUNO = ['placas', 'proa', 'rotores', 'metralhadora', 'ventre', 'foguetes', 'leme', 'vidro', 'mergulho'];
function validarVoo(f, v, onde, exigir) {
  const q = v.voo;
  if (!q) { exigir(v.tripulante === undefined, `${onde}: "tripulante" só serve para quem tem o bloco "voo"`); return; }
  const o = `${onde}, bloco voo`, pos = (n) => typeof n === 'number' && n > 0;
  exigir(Array.isArray(q.altura) && q.altura.length === 2 && pos(q.altura[0]) && q.altura[1] > q.altura[0] && q.altura[1] <= 10, `${o}: "altura" precisa ser [mais baixo, mais alto], em metros do chão, até 10 (acima disso sai da tela)`);
  exigir(Array.isArray(q.altura) && q.comeco >= q.altura[0] && q.comeco <= q.altura[1], `${o}: "comeco" precisa ficar entre as duas alturas`);
  exigir(pos(q.subida) && pos(q.resposta) && q.inclinar >= 0 && q.inclinar <= 30, `${o}: "subida" e "resposta" maiores que 0 e "inclinar" de 0 a 30 graus`);
  exigir(q.topoNaTela === undefined || (q.topoNaTela > 0.1 && q.topoNaTela <= 0.4), `${o}: "topoNaTela" é uma fração da tela, de 0.1 a 0.4`);   // v0.56.1
  exigir(q.danoEmDupla > 0 && q.danoEmDupla <= 1, `${o}: "danoEmDupla" precisa ser maior que 0 e no máximo 1`);
  exigir(q.escapa && q.escapa.rasante > q.altura[0] && q.escapa.rasante < q.altura[1] && q.escapa.pancada > 0, `${o}: "escapa" precisa de rasante (entre a altura mais baixa e a mais alta) e pancada (metros)`);
  exigir(q.mosquito && q.mosquito.ritmo >= 1 && q.mosquito.dano >= 0, `${o}: "mosquito" precisa de ritmo (1 ou mais) e dano (0 ou mais)`);
  exigir(f.suportes[v.tripulante] && f.suportes[v.tripulante].dentroDe === v.id, `${onde}: tripulante "${v.tripulante}" precisa existir em data/suportes, com dentroDe: '${v.id}'`);
  const a = v.canhao && v.canhao.ajuda;
  exigir(a && a.cone > 0 && a.cone <= 90 && pos(a.alcance) && pos(a.velocidade) && a.espera >= 0, `${onde}, canhao.ajuda: precisa de cone (até 90 graus), alcance, velocidade e espera`);
  const w = v.visual || {};
  exigir(pos(w.escala) && pos(w.helice) && pos(w.giro) && w.giraDepois >= 0, `${onde}, visual: precisa de escala, helice e giro maiores que 0 e de giraDepois (0 ou mais)`);
  exigir(w.clarao && pos(w.clarao.raio) && [w.clarao.cor, w.clarao.miolo].every((c) => /^#[0-9a-f]{6}$/i.test(c)), `${onde}, visual.clarao: precisa de cor, miolo (#rrggbb) e raio`);
  // v0.57.0: cada peça do desenho sai de um nível de melhoria, e a melhoria diz o nome dela nesse nível
  const mel = (v.garagem && v.garagem.melhorias) || {}, usados = new Set();
  for (const k of PECAS_NETUNO) {
    const [mid, n] = (w.pecas && w.pecas[k]) || [], m = mel[mid];
    exigir(m && Number.isInteger(n) && n >= 1 && n <= m.niveis.length, `${onde}, visual.pecas: "${k}" precisa ser [melhoria, nível], com uma melhoria e um nível que existam`);
    if (!m) continue;
    exigir(!usados.has(mid + n), `${onde}, visual.pecas: duas peças no mesmo nível de "${mid}"`); usados.add(mid + n);
    exigir(m.pecas && typeof m.pecas[n] === 'string' && m.pecas[n], `${onde}, melhoria "${mid}": falta em "pecas" o nome da peça do nível ${n}`);
  }
  for (const k in w.trazem || {}) exigir(PECAS_NETUNO.includes(k) && Array.isArray(w.trazem[k]) && w.trazem[k].every((q) => PECAS_NETUNO.includes(q)), `${onde}, visual.trazem: "${k}" precisa ser uma peça, com a lista das peças que vêm junto`);
  for (const k in w.pecas || {}) exigir(PECAS_NETUNO.includes(k), `${onde}, visual.pecas: a peça "${k}" não existe (use ${PECAS_NETUNO.join(', ')})`);
  for (const mid in mel) for (const n in mel[mid].pecas || {}) exigir(usados.has(mid + n), `${onde}, melhoria "${mid}", pecas: o nível ${n} não tem peça em visual.pecas`);
  const gv = f.garagem.voador;
  exigir(gv && ['escala', 'altura', 'chega', 'ver', 'transforma', 'segura'].every((k) => pos(gv[k])), 'data/garagem.js, voador: precisa de escala, altura, chega, ver, transforma e segura maiores que 0');
}

// Bloco "visual" (desenho em partes): o estilo precisa existir em data/visuais.js
// e as formas extras precisam ter um tipo conhecido.
const TIPOS_FORMA = ['circulo', 'retangulo', 'poligono', 'listras', 'curva'];
const CAMPOS_ESTILO = ['casco', 'torre', 'contorno', 'esteira', 'elo', 'torreLargura', 'torreAltura', 'cano', 'detalhes', 'cores'];
function validarVisuais(f, exigir) {
  const ids = Object.keys(f.visuais).filter((k) => f.visuais[k] && f.visuais[k].cores);
  for (const id of ids) {
    for (const c of CAMPOS_ESTILO) exigir(f.visuais[id][c] !== undefined, `data/visuais.js, estilo "${id}": falta o campo "${c}"`);
  }
  exigir(f.visuais.animacao && f.visuais.fumacaVidaBaixa, 'data/visuais.js: faltam os blocos "animacao" e "fumacaVidaBaixa"');
  const conferir = (ficha, onde) => {
    const v = ficha.visual;
    if (!v) return;
    if (v.imagem) {
      // chefe por imagem: data/chefes/imagens.js (gerado pelo script)
      const im = v.imagem;
      exigir(im.arquivo && im.escala > 0 && im.cima && im.cima.atlas, `${onde}: visual.imagem incompleto (rode python ferramentas/processar_cenario.py chefes)`);
      const vt = im.volta;   // v0.24.0: esteira em volta inteira (chefe visto de lado)
      if (vt) exigir(vt.passo > 0 && Number.isInteger(vt.fases) && vt.fases > 0 && vt.elo && vt.elo.atlas && vt.fita && vt.fita.atlas && vt.baixo && vt.cima
        && [vt.direita, vt.esquerda].every((t) => Array.isArray(t) && t.length >= 4 && t.length % 2 === 0), `${onde}: visual.imagem.volta incompleta (confira "rodagem" em data/chefes/partes e rode o script)`);
      // v0.26.0: morteiro de vários tubos e luz presa ao canhão
      const bc = im.morteiro && im.morteiro.bocas;
      if (bc !== undefined) exigir(Array.isArray(bc) && bc.length >= 2 && bc.length % 2 === 0 && bc.every(Number.isFinite), `${onde}: morteiro.bocas precisa ser [x, y, x, y...], um par por tubo (data/chefes/partes, e rode o script)`);
      const tb = im.morteiro && im.morteiro.tubos, par = (p) => Array.isArray(p) && p.length === 2 && p.every(Number.isFinite);   // v0.36.1
      if (tb !== undefined) exigir(Array.isArray(tb) && tb.length && tb.every((t) => par(t.pivo) && par(t.boca) && (t.em === undefined || par(t.em)) && Array.isArray(t.corta) && t.corta.length >= 6 && t.corta.length % 2 === 0), `${onde}: cada item de morteiro.tubos precisa de "pivo" [x, y], "boca" [x, y] e "corta" (contorno [x, y, x, y...] com 3 pontos ou mais)`);
      const gt = im.morteiro && im.morteiro.grausTubo;   // v0.36.1
      if (gt !== undefined) exigir(gt >= 0 && gt < 90, `${onde}: morteiro.grausTubo precisa ser de 0 a 90 (inclinação do tubo na pintura)`);
      for (const l of im.luzes || []) if (l.cano !== undefined) exigir(im.canhoes && im.canhoes[l.cano] && l.rx > 0 && l.ry > 0 && l.minimo >= 0 && l.maximo <= 1, `${onde}: luz com "cano" precisa de um canhão que exista (0 = o primeiro), rx, ry, minimo e maximo (0 a 1)`);
      return;
    }
    // v0.13.0: desenho especial (ex.: 'tita' = robô com pernas, src/engine/arte-tita.js)
    if (v.desenho !== undefined) {
      exigir(desenhoExiste(v.desenho), `${onde}: visual.desenho "${v.desenho}" não existe (use 'tita' ou apague o campo para o casco de tanque)`);
      if (v.desenho === 'tita') {
        const rb = v.robo || {};
        exigir(rb.passo > 0 && rb.alturaPasso >= 0 && rb.coxa > 0 && rb.canela > 0,
          `${onde}: o desenho 'tita' precisa do bloco visual.robo com passo, alturaPasso, coxa e canela (metros)`);
        for (const k of ['corVerde', 'corVerdeClaro', 'corVerdeEscuro', 'corAreia', 'corAreiaEscura', 'corMetal', 'corMetalClaro', 'corMetalEscuro', 'corVidro', 'corVisor', 'corRobo', 'corOlhos'])
          exigir(typeof rb[k] === 'string', `${onde}: falta visual.robo.${k} (cor)`);
        exigir(Array.isArray(rb.corMisseis) && rb.corMisseis.length && Array.isArray(rb.corChama) && rb.corChama.length === 3,
          `${onde}: visual.robo.corMisseis (lista de cores) e corChama (3 cores: miolo, fora, brilho)`);
        exigir(rb.escala === undefined || (rb.escala >= 0.5 && rb.escala <= 3),
          `${onde}: visual.robo.escala (tamanho do desenho) precisa ficar entre 0,5 e 3`);
        // v0.14.4: design do robô (novo ou antigo) e o movimento secundário do design novo
        exigir(rb.design === undefined || rb.design === 'novo' || rb.design === 'antigo', `${onde}: visual.robo.design precisa ser 'novo' ou 'antigo'`);
        if ((rb.design || 'novo') === 'novo') {
          const mv = rb.movimento || {};
          exigir(rb.movimento && mv.bracos && mv.ombreira && mv.saia && mv.pe && mv.pouso,
            `${onde}: o design 'novo' precisa de visual.robo.movimento com bracos, ombreira, saia, pe e pouso (veja data/veiculos/tita.js)`);
          exigir(!mv.pouso || (mv.pouso.duracao > 0 && mv.pouso.afundar >= 0), `${onde}: visual.robo.movimento.pouso precisa de duracao (> 0) e afundar (m)`);
          exigir(mv.escurecerTras === undefined || (mv.escurecerTras >= 0 && mv.escurecerTras < 1), `${onde}: visual.robo.movimento.escurecerTras fica entre 0 e 1`);
        }
        // v0.14.1: modo do desenho (código ou peças em imagem) e as peças que o esqueleto usa
        exigir(!v.modo || ['codigo', 'pecas', 'pintado'].includes(v.modo), `${onde}: visual.modo precisa ser 'codigo', 'pecas' ou 'pintado'`);
        // v0.15.0: Titã pintado (data/veiculos/pecas-pintadas.js, gerado pelo script)
        exigir(v.modo !== 'pintado' || v.pintado, `${onde}: visual.modo 'pintado' precisa de visual.pintado (rode python ferramentas/processar_cenario.py pintado)`);
        if (v.pintado) {
          const pt = v.pintado, pc = pt.pecas || {}, e = pt.esqueleto || {};
          exigir(typeof pt.arquivo === 'string' && pt.escala > 0 && Array.isArray(pt.origem), `${onde}: visual.pintado incompleto (rode python ferramentas/processar_cenario.py pintado)`);
          for (const n of ['tronco', 'cabeca', 'lancador', 'saia', 'coxa', 'joelho', 'joelheira', 'canela', 'tornozelo', 'calcanhar', 'dedos',
            'ombreira', 'braco', 'cotovelo', 'antebraco', 'punho']) {
            exigir(pc[n] && Array.isArray(pc[n].atlas) && pc[n].atlas.length === 4 && typeof pc[n].giro === 'number',
              `${onde}: visual.pintado sem a peça "${n}" (data/veiculos/partes/tita-pintado.js e rode python ferramentas/processar_cenario.py pintado)`);
          }
          exigir(e.coxa > 0 && e.canela > 0 && e.braco > 0 && Array.isArray(e.pontas) && e.pontas.length > 0, `${onde}: visual.pintado.esqueleto incompleto (rode o script de novo)`);
        }
        if (v.pecasIA) {
          const pi = v.pecasIA, pa = pi.partes || {}, at = (pi.atlas && pi.atlas.pecas) || {};
          for (const n of ['tronco', 'piloto', 'cabeca', 'lancador', 'mochila', 'bracoFrente', 'bracoTras', 'antebracoFrente', 'punho', 'antebracoTras', 'coxa', 'canela', 'pe']) {
            exigir(pa[n] && pa[n].ancora && at[n], `${onde}: visual.pecasIA sem a peça "${n}" (data/veiculos/partes/tita.js e rode python ferramentas/processar_cenario.py pecas)`);
          }
          for (const n of ['bracoFrente', 'bracoTras', 'antebracoFrente', 'antebracoTras', 'coxa', 'canela']) exigir(!pa[n] || pa[n].ponta, `${onde}: visual.pecasIA, peça "${n}": falta "ponta" (a outra junta)`);
          for (const n of ['tronco', 'piloto', 'cabeca', 'mochila', 'pe']) exigir(!pa[n] || pa[n].escala > 0, `${onde}: visual.pecasIA, peça "${n}": falta "escala" (metros por pixel)`);
        } else exigir(v.modo !== 'pecas' || v.repintura, `${onde}: visual.modo 'pecas' precisa de visual.pecasIA ou visual.repintura`);
        // v0.14.3: folha repintada (data/veiculos/pecas-repintadas.js, gerada pelo script)
        if (v.repintura) {
          const rp = v.repintura;
          exigir(typeof rp.arquivo === 'string' && rp.pecas, `${onde}: visual.repintura incompleta (rode python ferramentas/processar_cenario.py repintura ${ficha.id})`);
          for (const n in rp.pecas || {}) {
            const pc = rp.pecas[n], m = pc.metros || {};
            exigir(Array.isArray(pc.atlas) && pc.atlas.length === 4 && m.x1 > m.x0 && m.y1 > m.y0, `${onde}: visual.repintura, peça "${n}": atlas ou metros inválidos`);
          }
        }
      }
    }
    if (v.estilo !== undefined) exigir(ids.includes(v.estilo), `${onde}: visual.estilo "${v.estilo}" não existe em data/visuais.js (use ${ids.map((i) => `'${i}'`).join(' ou ')})`);
    const rg = v.rodagem;
    if (rg) exigir(Number.isInteger(rg.rodas) && rg.rodas >= 1 && rg.raioRoda > 0 && typeof rg.abertura === 'number' &&
      rg.motriz && rg.motriz.raio > 0 && typeof rg.motriz.altura === 'number' && rg.guia && rg.guia.raio > 0 && typeof rg.guia.altura === 'number' &&
      (!rg.roletes || rg.raioRolete > 0),
      `${onde}: visual.rodagem precisa de rodas (inteiro), raioRoda, abertura, motriz { raio, altura }, guia { raio, altura } e, com roletes, raioRolete`);
    for (const lista of ['formas', 'formasAtras']) {
      for (const fm of v[lista] || []) exigir(TIPOS_FORMA.includes(fm.tipo), `${onde}: visual.${lista} tem uma forma de tipo "${fm.tipo}" (use ${TIPOS_FORMA.join(', ')})`);
    }
  };
  for (const [id, v] of Object.entries(f.veiculos)) conferir(v, `veículo "${id}"`);
  for (const [id, c] of Object.entries(f.chefes)) conferir(c, `chefe "${id}"`);
}

// ---------------------------------------------------------------- efeitos (v0.25.0)
// data/efeitos.js, data/efeitos-figuras.js e os campos corFigura, disparo.estrela e chao.poeira.
function validarEfeitos(f, exigir, faltando) {
  const e = f.efeitos, g = f.efeitosFiguras, o = 'data/efeitos.js', cor = (c) => /^#[0-9a-f]{6}$/i.test(c || '');
  const par = (l) => Array.isArray(l) && l.length === 2 && l[0] > 0 && l[1] >= l[0];
  faltando(e, ['explosao', 'fumaca', 'fogo', 'poeira', 'chefeFuria', 'estrelaTiro', 'nitidez', 'folha'], o);
  if (!e || !e.explosao || !e.poeira || !e.folha) { exigir(false, `${o}: arquivo ausente ou sem explosao, poeira ou folha`); return; }
  const x = e.explosao;
  faltando(x, ['pequena', 'labareda', 'tamanho', 'maximo', 'maximoChefe', 'duracao', 'raios', 'quadros', 'opacidade', 'giro', 'sobe', 'grande', 'estrela', 'extras', 'faiscas', 'fogo', 'fumaca', 'anel'], `${o}, explosao`);
  exigir(par(x.duracao) && x.duracao[1] <= 2, `${o}, explosao.duracao: [da menor, da maior] em segundos, até 2 (mais que isso esconde a luta)`);
  exigir(par(x.raios) && x.raios[1] > x.raios[0], `${o}, explosao.raios: [raio menor, raio maior] em metros`);
  for (const n of ['quadros', 'opacidade']) exigir(Array.isArray(x[n]) && x[n].length === 10 && x[n].every((v) => v > 0), `${o}, explosao.${n}: precisa de 10 números maiores que 0, um por quadro`);
  exigir((x.opacidade || []).every((v) => v <= 1), `${o}, explosao.opacidade: de 0 a 1`);
  exigir(x.pequena < x.grande && x.maximo > 0 && x.maximoChefe >= x.maximo, `${o}, explosao: "pequena" menor que "grande" e "maximoChefe" a partir de "maximo"`);
  if (x.extras) exigir(x.extras.quantidade >= 0 && x.extras.chefe >= 0 && x.extras.chefe <= 6 && par(x.extras.tamanho) && par(x.extras.atraso), `${o}, explosao.extras: quantidade, chefe (até 6), tamanho e atraso [mínimo, máximo]`);
  for (const n of ['faiscas', 'fogo', 'fumaca']) exigir(x[n] && x[n].porMetro >= 0 && x[n].maximo >= 1, `${o}, explosao.${n}: precisa de porMetro e maximo (a partir de 1)`);
  for (const n of ['rodas', 'pouso', 'cratera', 'impacto']) exigir(e.poeira[n] && e.poeira[n].tamanho > 0 && e.poeira[n].vida > 0, `${o}, poeira.${n}: precisa de tamanho e vida`);
  exigir(e.poeira.rodas && e.poeira.rodas.intervalo >= 0.03, `${o}, poeira.rodas.intervalo: a partir de 0,03 s`);
  exigir(e.nitidez && e.nitidez.fator > 0 && e.nitidez.minima > 0 && e.nitidez.minima <= 1, `${o}, nitidez: fator maior que 0 e minima entre 0 e 1`);
  exigir(e.fumaca && e.fumaca.ritmo > 0 && e.fumaca.ritmo <= 2 && e.fumaca.tamanho > 0, `${o}, fumaca: ritmo (maior que 0, até 2) e tamanho`);
  const conta = { explosao: [2, 10], fogo: [1, 4], escura: [1, 4], clara: [1, 4], estrela: [1, 2] };
  for (const n in conta) {
    exigir(e.folha.raio && e.folha.raio[n] > 0, `${o}, folha.raio: falta "${n}"`);
    exigir(g && g[n] && g[n].length === conta[n][0] && g[n].every((s) => s.length === conta[n][1] && s.every((q) => q.length === 7)), `data/efeitos-figuras.js: "${n}" incompleto (rode python ferramentas/preparar_efeitos.py)`);
  }
  for (const [tipo, lista, campo] of [['arma', f.armas, 'explosao'], ['veículo', f.veiculos, 'explosaoMorte'], ['chefe', f.chefes, 'explosaoMorte'], ['torre', f.torres, 'explosaoMorte']]) for (const [id, v] of Object.entries(lista || {})) {
    if (v[campo] && v[campo].corFigura !== undefined) exigir(cor(v[campo].corFigura), `${tipo} "${id}": ${campo}.corFigura precisa ser uma cor '#rrggbb'`);
    if (v.disparo && v.disparo.estrela !== undefined) exigir(v.disparo.estrela > 0 && v.disparo.estrela <= 2, `${tipo} "${id}": disparo.estrela em metros, até 2`);
  }
  for (const [id, m] of Object.entries(f.mapas)) exigir(m.chao && cor(m.chao.poeira), `mapa "${id}": chao.poeira precisa ser uma cor '#rrggbb'`);
}

// ---------------------------------------------------------------- destruição
// data/destruicao.js: peças que voam e objetos do cenário.
const ACOES_OBJETO = ['trocar', 'tombar', 'quebrar', 'bolas'];
function validarDestruicao(f, exigir, faltando) {
  const d = f.destruicao, o = 'data/destruicao.js';
  exigir(d && d.veiculos && d.chefes && d.objetos, `${o}: faltam os blocos veiculos, chefes ou objetos`);
  if (!d || !d.objetos) return;
  faltando(d.chao, ['larguraBloco', 'blocosGuardados', 'pontosPorMetro'], `${o}, chao`);
  if (d.chao) exigir(d.chao.larguraBloco >= 4 && d.chao.pontosPorMetro >= 1 && Number.isInteger(d.chao.larguraBloco * d.chao.pontosPorMetro) && d.chao.blocosGuardados >= 4, `${o}, chao: larguraBloco a partir de 4, blocosGuardados a partir de 4 e larguraBloco x pontosPorMetro inteiro`);
  faltando(d.crateras, ['profundidadeMaxima', 'repeticoes', 'inclinacaoMaxima', 'alturaMaxima', 'marcas', 'respingo'], `${o}, crateras`);
  for (const [id, m] of Object.entries(f.mapas)) faltando(m.chao && m.chao.cratera, ['terra', 'queimado', 'rachadura', 'espessura', 'respingo'], `mapa "${id}", chao.cratera`);
  faltando(d.objetos, ['raioReferencia', 'danoVeiculo', 'danoChefe', 'fracaoPecas', 'padrao'], `${o}, objetos`);
  for (const [cen, c] of Object.entries(f.cenarios)) {
    for (const [nome, proprio] of Object.entries(d.objetos[cen] || {})) {
      const r = { ...d.objetos.padrao, ...proprio }, onde = `${o}, objetos.${cen}, "${nome}"`;
      exigir(c.objetos[nome], `${onde}: esse objeto não existe em data/cenarios/${cen}.js`);
      exigir(ACOES_OBJETO.includes(r.acao), `${onde}: acao "${r.acao}" não existe (use ${ACOES_OBJETO.join(', ')})`);
      exigir(r.resistencia > 0, `${onde}: resistencia precisa ser maior que 0`);
      if (r.acao === 'trocar') exigir(c.objetos[r.para], `${onde}: a imagem "${r.para}" (campo para) não existe em data/cenarios/${cen}.js`);
      if (r.acao === 'tombar' && r.para !== undefined) { const a = c.objetos[r.para], b = c.objetos[nome]; exigir(a && b && a.largura === b.largura && a.altura === b.altura && a.peX === b.peX, `${onde}: a imagem "${r.para}" (campo para) precisa existir em data/cenarios/${cen}.js com o mesmo tamanho e o mesmo pé`); }
      if (r.acao === 'bolas') exigir(Array.isArray(r.bolas) && r.bolas.length, `${onde}: faltou a lista "bolas"`);
      if (r.fogo) exigir(r.fogo.raio > 0 && r.fogo.particulas >= 0 && r.fogo.tamanho > 0 && Array.isArray(r.fogo.cores) && (!r.fogo.som || f.audio.efeitos[r.fogo.som]), `${onde}: "fogo" precisa de raio, particulas, tamanho, cores e um som que exista`);
      for (const s of [r.som, r.somQueda]) exigir(!s || f.audio.efeitos[s], `${onde}: o som "${s}" não existe em data/audio/efeitos.js`);
    }
  }
}

// ---------------------------------------------------------------- interface dos menus
// data/ui.js: cores, fundos, posições das telas e a Aurora guia.
// Barras de vida (v0.36.1): cores por fração de vida e cores dos estágios do chefe.
function validarBarras(f, exigir) {
  const h = f.ajustes.hud, V = h.vida, o = 'data/ajustes.js, hud.vida', cor = /^#[0-9a-f]{6}$/i;
  exigir(V, `${o}: falta o bloco`);
  if (V) {
    const l = V.cores;
    exigir(Array.isArray(l) && l.length && l.every((c) => cor.test(c.cor) && c.acimaDe >= 0 && c.acimaDe < 1), `${o}.cores: cada uma precisa de "acimaDe" (0 a 1) e "cor" no formato #rrggbb`);
    if (Array.isArray(l) && l.length) exigir(l.every((c, i) => !i || c.acimaDe < l[i - 1].acimaDe) && l[l.length - 1].acimaDe === 0, `${o}.cores: vá da maior para a menor vida, terminando em acimaDe 0`);
    for (const k of ['passagem', 'rastroEspera', 'rastroEncolhe', 'claraoEstagio']) exigir(V[k] > 0, `${o}.${k}: precisa ser maior que zero`);
  }
  const c = h.barraChefe && h.barraChefe.cores;
  exigir(Array.isArray(c) && c.length >= 2 && c.every((x) => cor.test(x)), 'data/ajustes.js, hud.barraChefe.cores: precisa de pelo menos duas cores no formato #rrggbb (começo e fim)');
}

function validarInterface(f, exigir, faltando) {
  const u = f.ui, o = 'data/ui.js';
  exigir(u, `${o} não foi encontrado`);
  if (!u) return;
  faltando(u, ['margem', 'botao', 'cores', 'foco', 'apertar', 'transicao', 'dicas', 'botoesControle', 'teclas', 'pilula', 'painel', 'logo', 'fundos', 'aurora',
    'titulo', 'menu', 'ativacao', 'entrada', 'opcoes', 'pausa', 'resultado', 'memoria'], o);
  for (const tela of ['titulo', 'menu', 'ativacao']) { const l = u[tela] && u[tela].logo; exigir(l && l.largura > 0, `${o}, ${tela}.logo: precisa de x, y e largura`); }
  for (const cor of ['verde', 'laranja', 'cinza', 'amarelo', 'azul', 'vermelho', 'apagado']) exigir(u.cores && u.cores[cor] && u.cores[cor].face && u.cores[cor].base, `${o}, cores.${cor}: precisa de "face" e "base"`);
  const quadros = (f.historia && f.historia.arquivos.quadros) || {};
  for (const nome of ['titulo', 'menu', 'entrada', 'opcoes', 'ativacao']) {
    const b = u.fundos && u.fundos[nome];
    exigir(b && (b.hangar || quadros[b.quadro]), `${o}, fundos.${nome}: use "hangar: true" ou um "quadro" que exista em data/historia`);
  }
  const a = u.aurora;
  if (a) {
    exigir(typeof a.guia === 'boolean', `${o}, aurora.guia: precisa ser true ou false`);
    const ra = (f.historia && f.historia.personagens.aurora && f.historia.personagens.aurora.retratos) || {};
    exigir(Object.keys(ra).length, `${o}, aurora: a Aurora precisa de "retratos" em data/historia/personagens.js`);
    for (const [k, ex] of Object.entries(a.expressoes || {})) exigir(ra[ex], `${o}, aurora.expressoes.${k}: a Aurora não tem a expressão "${ex}"`);
    for (const [tela, q] of Object.entries(a.posicoes || {})) exigir(!q.expressao || ra[q.expressao], `${o}, aurora.posicoes.${tela}: a Aurora não tem a expressão "${q.expressao}"`);
    for (const tela of ['entrada', 'menu', 'fases', 'garagem', 'opcoes']) exigir(a.posicoes && a.posicoes[tela], `${o}, aurora.posicoes: falta a tela "${tela}"`);
  }
}

// ---------------------------------------------------------------- garagem
// data/garagem.js + bloco "garagem" das fichas de tanque e de drone.
// v0.49.0: a ficha solta por cima do hangar e os botões de toque da página
function validarFichaLeve(f, exigir) {
  const L = f.garagem.layout, q = L.leve, o = 'data/garagem.js, layout.leve';
  exigir(q && q.poderes, `${o}: falta o bloco (nome, poder, anel, traco, espaco, precoY, preco, poderes)`);
  if (q) for (const k of ['nome', 'poder', 'anel', 'traco', 'espaco', 'precoY', 'preco']) exigir(q[k] > 0, `${o}: "${k}" precisa ser maior que 0`);
  if (q && q.poderes) for (const k of ['y', 'raio', 'linha', 'letra']) exigir(q.poderes[k] > 0, `${o}.poderes: "${k}" precisa ser maior que 0`);
  if (q && q.poderes) exigir(!(q.anel <= q.traco) && !(q.poderes.linha < q.poderes.raio * 2), `${o}: o traço cabe no anel, e a linha dos poderes cabe o círculo (linha >= raio x 2)`);
  exigir(L.avisoLista > 0, 'data/garagem.js, layout: falta "avisoLista" (altura do aviso na lista de melhorias)');
  const c = L.circulos, oc = 'data/garagem.js, layout.circulos', fala = f.textos.garagemFala || {};
  for (const k of ['y', 'fim', 'passo', 'raio', 'traco', 'toque']) exigir(c && c[k] > 0, `${oc}: "${k}" precisa ser maior que 0`);
  const nMel = Math.max(...[...Object.values(f.veiculos), ...Object.values(f.suportes)].map((v) => Object.keys((v.garagem && v.garagem.melhorias) || {}).length));
  if (c) exigir((c.fim - c.y) / Math.max(1, nMel - 1) >= c.raio * 2, `${oc}: com ${nMel} melhorias entre "y" e "fim", os círculos se encostam`);
  if (c) exigir(!(c.passo < c.raio * 2) && !(c.raio <= c.traco) && !(c.toque < 88) && !(c.passo < 88), `${oc}: os círculos não podem se encostar (passo >= raio x 2), o traço cabe no raio, e "passo" e "toque" têm pelo menos 88`);
  for (const [k, usa] of [['custa', ['nome', 'explica', 'valor', 'custo']], ['falta', ['nome', 'explica', 'valor', 'custo', 'falta']], ['maximo', ['nome', 'explica']], ['depende', ['nome', 'explica', 'antes']], ['vemPeca', ['peca']], ['proximaPeca', ['n', 'peca']]]) exigir(typeof fala[k] === 'string' && usa.every((q) => fala[k].includes('{' + q + '}')), `data/textos.js, garagemFala.${k}: falta o texto, com {${usa.join('}, {')}}`);
  for (const k of ['dedo', 'dedoOficina']) for (const [b, x] of Object.entries(L[k] || {})) exigir(f.ui.cores[x.cor] && typeof x.icone === 'string', `data/garagem.js, layout.${k}.${b}: "cor" precisa existir em data/ui.js (cores) e "icone" é um nome de ícone`);
}
function validarGaragem(f, exigir, faltando) {
  const g = f.garagem, og = 'data/garagem.js';
  exigir(g, `${og} não foi encontrado`);
  if (!g) return;
  faltando(g, ['tanques', 'drones', 'fundo', 'plataforma', 'veiculo', 'troca', 'layout', 'poder', 'escalaAtributos', 'custosPadrao', 'sons', 'festa', 'vitrine'], og);
  if (g.layout) validarFichaLeve(f, exigir);
  if (g.poder) {
    faltando(g.poder, ['base', 'pesosTanque', 'pesosDrone', 'pesoPadrao', 'faixaPerto', 'cores'], `${og}, bloco poder`);
    exigir(g.poder.faixaPerto > 0 && g.poder.faixaPerto <= 1, `${og}, poder.faixaPerto: precisa ser maior que 0 e no máximo 1`);
  }
  const cp = g.custosPadrao;
  exigir(Array.isArray(cp) && cp.length > 0 && cp.every((c) => Number.isInteger(c) && c > 0),
    `${og}: "custosPadrao" precisa ser uma lista de números inteiros maiores que 0`);
  const ef = f.audio ? f.audio.efeitos : {};
  for (const [k, id] of Object.entries(g.sons || {})) exigir(ef[id] && !ef[id].continuo, `${og}, sons.${k}: o som "${id}" não existe em data/audio/efeitos.js`);
  const cen = g.fundo && f.cenarios && f.cenarios[g.fundo.cenario];
  exigir(cen && cen.camadas[g.fundo.camada], `${og}, fundo: a camada "${g.fundo && g.fundo.camada}" do cenário "${g.fundo && g.fundo.cenario}" não existe em data/cenarios`);
  exigir(Array.isArray(g.tanques) && g.tanques.length > 0, `${og}: "tanques" precisa ter pelo menos um tanque`);
  for (const id of g.tanques || []) {
    const v = f.veiculos[id];
    exigir(v, `${og}, tanques: "${id}" não existe em data/veiculos`);
    if (v) exigir(v.garagem, `veículo "${id}": está na garagem mas não tem o bloco "garagem"`);
  }
  const inicial = f.partida && f.veiculos[f.partida.tanque];
  if (inicial) {
    exigir((g.tanques || []).includes(f.partida.tanque), `${og}, tanques: falta o tanque inicial "${f.partida.tanque}" (data/index.js, partida.tanque)`);
    exigir(inicial.garagem && inicial.garagem.preco === 0, `veículo "${f.partida.tanque}": é o tanque inicial (data/index.js), então garagem.preco precisa ser 0`);
  }
  exigir(Array.isArray(g.drones) && g.drones.length > 0, `${og}: "drones" precisa ter pelo menos um drone`);
  for (const id of g.drones || []) exigir(f.suportes[id] && f.suportes[id].garagem, `${og}, drones: "${id}" não existe em data/suportes ou não tem o bloco "garagem"`);
  if (f.partida && Array.isArray(g.drones)) exigir(g.drones.includes(f.partida.drone), `${og}, drones: falta o drone inicial "${f.partida.drone}" (data/index.js, partida.drone)`);
  const di = f.partida && f.suportes[f.partida.drone];
  if (di && di.garagem) exigir(!di.garagem.preco, `suporte "${f.partida.drone}": é o drone inicial (data/index.js), então garagem.preco precisa ser 0 (ou não existir)`);
  for (const id of g.drones || []) {
    const s = f.suportes[id], vit = s && s.garagem && s.garagem.vitrine;
    if (vit) exigir(g.vitrine && g.vitrine.imagens[vit], `suporte "${id}", garagem.vitrine: "${vit}" não existe em data/garagem-vitrines.js`);
  }
  for (const [id, v] of Object.entries(f.veiculos)) for (const m of Object.values((v.garagem && v.garagem.melhorias) || {})) if (m.unica) exigir(ef[m.som], `veículo "${id}", garagem: o som "${m.som}" não existe em data/audio/efeitos.js`);
  for (const [id, v] of Object.entries(f.veiculos)) if (v.garagem) validarBlocoGaragem(montada(f, v, 'tanque'), `veículo "${id}", garagem`, true, g, exigir, faltando, f.armas);
  for (const [id, s] of Object.entries(f.suportes)) if (s.garagem) validarBlocoGaragem(montada(f, s, 'drone'), `suporte "${id}", garagem`, false, g, exigir, faltando);
}

// Ficha com as peças que vêm com ela (para conferir campos como "habilidades.lb.recarga").
function montada(f, ficha, para) {
  const enc = f.garagem && f.garagem.equipamentos && f.garagem.equipamentos.encaixes && f.garagem.equipamentos.encaixes[para];
  if (!enc || !f.equipamentos || !ficha.equipamentos) return ficha;
  try { return montarEquipamentos(ficha, enc, ficha.equipamentos.inicial || {}, f.equipamentos, {}).ficha; } catch (e) { return ficha; }
}

// ---------------------------------------------------------------- equipamentos (v0.11.0)
const EFEITOS_MODULO = ['curaFimOnda', 'bonusDiamantes'];
const SINAIS = { tanque: ['tiro', 'andar', 'dano', 'pronta', 'fimOnda', 'diamantes', 'subida'], drone: ['tiroDrone', 'usarDrone', 'prontaDrone'] };
function validarInicial(f, ficha, onde, para, exigir) {
  const eq = ficha.equipamentos, lista = (f.garagem && f.garagem.equipamentos && f.garagem.equipamentos.encaixes[para]) || [];
  for (const [enc, id] of Object.entries(eq.inicial || {})) {
    const e = lista.find((x) => x.id === enc), p = f.equipamentos && f.equipamentos[id];
    exigir(e, `${onde}, equipamentos.inicial: o encaixe "${enc}" não existe (use ${lista.map((x) => x.id).join(', ')})`);
    exigir(p, `${onde}, equipamentos.inicial: a peça "${id}" não existe em data/equipamentos/`);
    if (e && p) exigir(p.tipo === e.tipo && p.para === para, `${onde}, equipamentos.inicial: a peça "${id}" não serve no encaixe "${enc}"`);
  }
  for (const e of lista) if (e.tipo === 'ativo') exigir(eq.inicial && eq.inicial[e.id], `${onde}, equipamentos.inicial: falta a peça do encaixe "${e.id}" (ativo nunca fica vazio)`);
  for (const id of Object.keys(eq.ajustes || {})) exigir(f.equipamentos && f.equipamentos[id], `${onde}, equipamentos.ajustes: a peça "${id}" não existe em data/equipamentos/`);
}
function validarEquipamentos(f, exigir, faltando) {
  const ge = f.garagem && f.garagem.equipamentos, og = 'data/garagem.js, equipamentos';
  exigir(ge, `${og}: falta o bloco "equipamentos"`);
  if (!ge || !f.equipamentos) return;
  exigir(Array.isArray(ge.custosPadrao) && ge.custosPadrao.length === NIVEL_MAXIMO && ge.custosPadrao.every((c) => Number.isInteger(c) && c > 0),
    `${og}: "custosPadrao" precisa ter ${NIVEL_MAXIMO} preços (inteiros maiores que 0)`);
  for (const para of ['tanque', 'drone']) {
    exigir(ge.segundoModulo && Number.isInteger(ge.segundoModulo[para]) && ge.segundoModulo[para] >= 0, `${og}, segundoModulo: falta o preço "${para}" (inteiro, 0 ou mais)`);
    const lista = ge.encaixes && ge.encaixes[para];
    exigir(Array.isArray(lista) && lista.length, `${og}: falta a lista de encaixes "${para}"`);
    for (const e of lista || []) {
      exigir(e.tipo === 'ativo', `${og}, encaixe "${para}.${e.id}": tipo precisa ser 'ativo'`);
      exigir(typeof e.habilidade === 'string', `${og}, encaixe "${para}.${e.id}": falta "habilidade"`);
      if (e.tipo === 'ativo' && para === 'drone') exigir(f.controles.botoes[e.habilidade], `${og}, encaixe "drone.${e.id}": a habilidade "${e.habilidade}" não tem botão em data/controles.js`);
      if (e.tipo === 'ativo' && para === 'tanque') exigir(ENCAIXES.includes(e.habilidade) && e.habilidade !== 'especial', `${og}, encaixe "tanque.${e.id}": "habilidade" precisa ser lb ou rb`);
    }
  }
  const tanque = f.veiculos[f.partida.tanque], drone = f.suportes[f.partida.drone];
  for (const [id, p] of Object.entries(f.equipamentos)) {
    const o = `peça "${id}" (data/equipamentos/)`;
    faltando(p, ['nome', 'icone', 'preco', 'descricao', 'explica', 'mostrar'], o);
    exigir(ICONES.includes(p.icone), `${o}: o ícone "${p.icone}" não existe (use ${ICONES.join(', ')})`);
    exigir(Number.isInteger(p.preco) && p.preco >= 0, `${o}: "preco" precisa ser um número inteiro (0 ou mais)`);
    if (p.custos !== undefined) exigir(Array.isArray(p.custos) && p.custos.length === NIVEL_MAXIMO && p.custos.every((c) => Number.isInteger(c) && c > 0),
      `${o}: "custos" precisa ter ${NIVEL_MAXIMO} preços (inteiros maiores que 0)`);
    if (p.tipo === 'ativo') {
      faltando(p, ['habilidade', 'niveis', 'poder'], o);
      exigir(Array.isArray(p.niveis) && p.niveis.length === NIVEL_MAXIMO, `${o}: "niveis" precisa ter ${NIVEL_MAXIMO} itens (o que muda nos níveis 1 a 5)`);
      exigir(Array.isArray(p.poder) && p.poder.length === NIVEL_MAXIMO + 1, `${o}: "poder" precisa ter ${NIVEL_MAXIMO + 1} números (base e níveis 1 a 5)`);
      exigir(p.mostrar && Array.isArray(p.mostrar.valores) && p.mostrar.valores.length === NIVEL_MAXIMO + 1, `${o}: "mostrar.valores" precisa ter ${NIVEL_MAXIMO + 1} números`);
      if (!p.habilidade) continue;
      if (p.para === 'tanque') {
        const habs = {};
        (p.niveis || []).forEach((nv, i) => { habs['lb'] = Object.assign({}, p.habilidade, nv); validarHabilidades(f, habs, `${o}, nível ${i + 1}`, exigir, faltando); });
        validarHabilidades(f, { lb: p.habilidade }, o, exigir, faltando);
      } else {
        faltando(p.habilidade, CAMPOS_HABILIDADE, o);
        const ac = p.habilidade.acao;
        if (ac) {
          exigir(TIPOS_ACAO_DRONE.includes(ac.tipo), `${o}, acao: tipo "${ac.tipo}" não existe (use ${TIPOS_ACAO_DRONE.join(', ')})`);
          if (ac.tipo === 'ima') exigir(ac.alcance > 0 && ac.velocidade > 0 && Array.isArray(ac.leves) && ac.leves.length && ac.leves.every((q) => f.veiculos[q]), `${o}, acao (ímã): precisa de "alcance" e "velocidade" maiores que 0 e "leves" com inimigos de data/veiculos`);
          else if (ac.tipo !== 'apagao') exigir(f.armas[ac.arma], `${o}, acao: a arma "${ac.arma}" não existe em data/armas`);
          if (ac.tipo === 'chuva' || ac.tipo === 'arremesso') exigir(ac.alcance > 0 && ac.tempoVoo > 0, `${o}, acao: "alcance" (m) e "tempoVoo" (s) maiores que 0`);
          if (ac.tipo === 'carregado') exigir(ac.alcance > 0 && ac.carga >= 0 && ac.cone > 0, `${o}, acao: "alcance" (m), "cone" (graus) e "carga" (s) precisam existir`);
          if (ac.tipo === 'enxame') exigir(ac.alcance > 0 && ac.intervalo > 0 && Number.isInteger(ac.quantidade) && ac.quantidade >= 1, `${o}, acao: "quantidade" inteira, "alcance" (m) e "intervalo" (s) maiores que 0`);
          if (ac.tipo === 'apagao') {
            exigir(ac.alcance > 0 && ac.velocidade > 0, `${o}, acao: "alcance" (m) e "velocidade" da onda (m/s) maiores que 0`);
            exigir(ac.chefe > 0 && ac.chefe <= 1, `${o}, acao: "chefe" vai de 0 a 1 (0,6 = o chefe fica 40% mais lento)`);
            exigir(p.habilidade.duracao > 0 && p.habilidade.duracao < p.habilidade.recarga / 2, `${o}: "duracao" (s desligado) precisa ser menor que metade da recarga`);
            exigir(f.audio.efeitos[ac.somAcorda], `${o}, acao: o som "${ac.somAcorda}" não existe em data/audio/efeitos.js`);
          }
          if (ac.somCarga) exigir(f.audio.efeitos[ac.somCarga], `${o}, acao: o som "${ac.somCarga}" não existe em data/audio/efeitos.js`);
          if (ac.tipo === 'chuva') exigir(Number.isInteger(ac.quantidade) && ac.quantidade >= 1, `${o}, acao: "quantidade" inteira (1 ou mais)`);
          if (ac.efeitoAlvo) validarEfeitoAlvo(ac.efeitoAlvo, `${o}, acao`, exigir);
          if (ac.som) exigir(f.audio.efeitos[ac.som], `${o}, acao: o som "${ac.som}" não existe em data/audio/efeitos.js`);
        }
      }
      for (const nv of p.niveis || []) for (const c of Object.keys(nv || {})) exigir(typeof lerCampo(p.habilidade, c) === 'number' || c === 'multDano',
        `${o}, niveis: o campo "${c}" não existe na habilidade (ou não é um número)`);
    } else {
      exigir(Array.isArray(p.valores) && p.valores.length === NIVEL_MAXIMO + 1 && p.valores.every((v) => typeof v === 'number' && v > 0),
        `${o}: "valores" precisa ter ${NIVEL_MAXIMO + 1} números maiores que 0 (base e níveis 1 a 5)`);
      exigir(!!p.campos !== !!p.efeito, `${o}: use "campos" OU "efeito" (${EFEITOS_MODULO.join(', ')})`);
      if (p.efeito) exigir(EFEITOS_MODULO.includes(p.efeito), `${o}: o efeito "${p.efeito}" não existe (use ${EFEITOS_MODULO.join(', ')})`);
      const alvo = montada(f, p.para === 'drone' ? drone : tanque, p.para);
      for (const c of p.campos || []) exigir(caminhosCampo(alvo, c).length > 0, `${o}: o campo "${c}" não existe na ficha do ${p.para} (ou não é um número)`);
      if (p.sinal) exigir(SINAIS[p.para].includes(p.sinal.quando), `${o}, sinal: "quando" precisa ser ${SINAIS[p.para].join(', ')}`);
    }
  }
}

function validarBlocoGaragem(ficha, o, tanque, g, exigir, faltando, armas) {
  const b = ficha.garagem;
  faltando(b, tanque ? ['nome', 'descricao', 'preco', 'atributos', 'melhorias'] : ['nome', 'descricao', 'melhorias'], o);
  if (tanque) {
    exigir(Number.isInteger(b.preco) && b.preco >= 0, `${o}: "preco" precisa ser um número inteiro (0 = já vem com o jogo)`);
    for (const k of ['vida', 'ataque', 'velocidade']) {
      const a = b.atributos && b.atributos[k];
      exigir(typeof a === 'number' && a >= 0 && a <= g.escalaAtributos, `${o}, atributos.${k}: precisa ser um número de 0 a ${g.escalaAtributos}`);
    }
    // v0.38.0: armas que o tanque aceita (a primeira vem com ele)
    if (b.armas !== undefined) {
      exigir(Array.isArray(b.armas) && b.armas.length > 0, `${o}: "armas" precisa ser uma lista com pelo menos uma arma (ou apague o campo)`);
      for (const id of Array.isArray(b.armas) ? b.armas : []) {
        const w = armas[id];
        exigir(w, `${o}, armas: a arma "${id}" não existe em data/armas`);
        if (w) exigir(w.loja, `${o}, armas: a arma "${id}" precisa do bloco "loja" (nome, preco, desenho, explica, pecas)`);
        const ev = ficha.visual && ficha.visual.evolucao;
        if (w && w.loja && ev) exigir(ev.armas ? ev.armas[w.loja.desenho] : true, `${o}, armas: a evolução do tanque não tem o desenho "${w.loja.desenho}" da arma "${id}"`);
      }
      const p0 = (b.armas || [])[0];
      exigir(armas[p0] && armas[p0].loja && armas[p0].loja.preco === 0, `${o}, armas: a primeira arma vem com o tanque, então loja.preco dela precisa ser 0`);
      exigir(armas[p0] && armas[p0].loja && armas[p0].loja.origem === ficha.id, `${o}, armas: a primeira arma precisa de loja.origem = "${ficha.id}"`);
      for (const id of b.armas) if (armas[id] && armas[id].loja && !armas[id].loja.origem) exigir(armas[id].loja.preco > 0, `${o}, armas: "${id}" não tem "origem", então precisa de loja.preco maior que 0`);
      exigir(ficha.canhao && ficha.canhao.arma === p0, `${o}, armas: a primeira da lista precisa ser a de canhao.arma ("${ficha.canhao && ficha.canhao.arma}")`);
      exigir(new Set(b.armas).size === b.armas.length, `${o}, armas: há arma repetida`);
      exigir(b.melhorias && b.melhorias.dano, `${o}, armas: a melhoria "dano" é o nível da arma e precisa existir`);
    }
    if (ficha.visual && ficha.visual.evolucao) validarEvolucao(ficha.visual, b, `${o}, visual.evolucao`, exigir);
    if (b.oficina !== undefined) validarOficina(b, o, g, exigir, armas);
    if (b.oficina3d !== undefined) validarOficina3d(b, o, exigir);
  }
  for (const [id, m] of Object.entries(b.melhorias || {})) {
    if (ficha.dentroDe) continue;   // o copiloto não tem página: os textos são os do veículo dele
    const om = `${o}, melhoria "${id}"`;
    faltando(m, ['nome', 'texto', 'campos', 'niveis', 'icone'], om);
    if (m.unica) {   // v0.54.0: compra única que só fica guardada no progresso (Kit de mergulho)
      exigir(Array.isArray(m.custos) && m.custos.length === 1 && Number.isInteger(m.custos[0]) && m.custos[0] > 0 && m.niveis.length === 1 && !m.campos.length, `${om}: com "unica", use um preço só em "custos", niveis: [1] e campos: []`);
      exigir(ICONES.includes(m.icone) && m.explica && typeof m.som === 'string', `${om}: precisa de "explica", de um ícone e de um "som" que existam`);
      exigir(m.depende === undefined || (m.depende !== id && b.melhorias[m.depende] && b.melhorias[m.depende].unica), `${om}: "depende" precisa ser outra melhoria única que exista`);
      continue;
    }
    // v0.18.2: a frase da Aurora e o número de verdade ("antes → depois")
    exigir(typeof m.explica === 'string' && m.explica, `${om}: falta "explica" (o que a melhoria faz no jogo)`);
    exigir(m.valor && m.valor.rotulo && typeof lerCampo(ficha, m.valor.campo) === 'number' && (!m.valor.vezes || m.valor.vezes === 'arma.dano' || typeof lerCampo(ficha, m.valor.vezes) === 'number'),
      `${om}: "valor" precisa de rotulo e de um "campo" (e "vezes") que exista na ficha`);
    exigir(ICONES.includes(m.icone), `${om}: o ícone "${m.icone}" não existe (use ${ICONES.join(', ')})`);
    for (const c of m.campos || []) exigir(typeof lerCampo(ficha, c) === 'number', `${om}: o campo "${c}" não existe na ficha (ou não é um número)`);
    const n = Array.isArray(m.niveis) ? m.niveis.length : 0;
    exigir(n > 0 && m.niveis.every((k) => typeof k === 'number' && k > 0), `${om}: "niveis" precisa ser uma lista de multiplicadores maiores que 0`);
    // v0.38.1: totais acumulados, sempre para o mesmo lado (todos sobem ou todos descem) e cada um maior que o anterior
    exigir(n > 0 && m.niveis.every((k, i) => (k - 1) * (m.niveis[0] - 1) > 0 && (!i || Math.abs(k - 1) > Math.abs(m.niveis[i - 1] - 1))),
      `${om}: "niveis" são totais acumulados, então cada nível precisa render mais que o anterior (ex.: 1.15, 1.28, 1.4 ou 0.9, 0.82, 0.75)`);
    if (m.custos !== undefined) exigir(Array.isArray(m.custos) && m.custos.length === n && m.custos.every((c) => Number.isInteger(c) && c > 0),
      `${om}: "custos" precisa ter um preço (inteiro maior que 0) para cada nível`);
    else exigir(Array.isArray(g.custosPadrao) && g.custosPadrao.length >= n, `${om}: tem ${n} níveis, mas data/garagem.js, custosPadrao, só tem ${g.custosPadrao && g.custosPadrao.length} preços`);
    const atrs = tanque ? ['vida', 'ataque', 'velocidade'] : ['ataque', 'cura', 'energia'];
    if (m.atributo !== undefined) exigir(atrs.includes(m.atributo), `${om}: "atributo" precisa ser ${atrs.join(', ')}`);
  }
}

// v0.41.0: as peças que a partida acopla ao tanque (data/veiculos/evolucao-*.js), nível por nível.
function validarEvolucao(vis, b, o, exigir) {
  const V = vis.evolucao, num = (x) => typeof x === 'number' && Number.isFinite(x), par = (a) => Array.isArray(a) && a.length === 2 && a.every(num);
  exigir(typeof V.arquivo === 'string' && V.arquivo && V.largura > 0 && V.altura > 0, `${o}: precisa de arquivo, largura e altura`);
  const cabe = (a) => Array.isArray(a) && a.length === 4 && a.every(num) && a[0] >= 0 && a[1] >= 0 && a[2] > 0 && a[3] > 0 && a[0] + a[2] <= V.largura && a[1] + a[3] <= V.altura;
  for (const [n, q] of Object.entries(V.pecas || {})) exigir(q && cabe(q.atlas) && par(q.origem), `${o}, pecas.${n}: precisa de atlas [x, y, largura, altura] dentro da imagem e origem [x, y]`);
  const peca = (n, w, pode) => exigir((pode && (n === null || n === undefined)) || (typeof n === 'string' && V.pecas && V.pecas[n]), `${o}, ${w}: a peça "${n}" não existe em "pecas"`);
  const seis = (l, w) => { const ok = Array.isArray(l) && l.length === 6; exigir(ok, `${o}, ${w}: precisa de 6 itens (níveis 0 a 5)`); return ok ? l : []; };
  const so = (q, l, w) => { for (const k in q) exigir(l.includes(k), `${o}, ${w}: campo "${k}" desconhecido (use ${l.join(', ')})`); };
  for (const t in V.armas || {}) seis(V.armas[t], `armas.${t}`).forEach((a, i) => {
    const w = `armas.${t}, nível ${i}`;
    if (!a) { exigir(false, `${o}, ${w}: falta a arma`); return; }
    so(a, ['boca', 'fixa', 'movel', 'frente', 'bocas'], w); peca(a.fixa, w); peca(a.movel, w, true);
    exigir(par(a.boca), `${o}, ${w}: "boca" precisa ser [x, y] (ponta do cano)`);
    if (a.frente !== undefined) exigir(typeof a.frente === 'boolean', `${o}, ${w}: "frente" é true ou false (passa na frente da torre)`);
    if (a.bocas !== undefined) exigir(Array.isArray(a.bocas) && a.bocas.length >= 2 && a.bocas.every(par), `${o}, ${w}: "bocas" é uma lista de [x, y], uma por cano (2 ou mais)`);
  });
  seis(V.lanca, 'lanca').forEach((a, i) => { const w = `lanca, nível ${i}`; so(a, ['peca', 'boca'], w); peca(a && a.peca, w); exigir(a && par(a.boca), `${o}, ${w}: "boca" precisa ser [x, y] (de onde sai o míssil)`); });
  seis(V.blindagem, 'blindagem').forEach((a, i) => { const w = `blindagem, nível ${i}`; if (!a) return; so(a, ['saia', 'placa', 'aba'], w); for (const k in a) peca(a[k], w); });
  seis(V.motor, 'motor').forEach((a, i) => {
    const w = `motor, nível ${i}`, e = a && a.esteira;
    if (!a) return;
    so(a, ['escape', 'rodas', 'esteira', 'saia', 'molas'], w);
    for (const k of ['escape', 'saia', 'molas']) if (a[k] !== undefined) peca(a[k], `${w}, ${k}`);   // saia = no lugar da saia da arte; molas = sobre o casco, atrás das rodas
    if (a.saia !== undefined) exigir(vis.pintado && vis.pintado.pecas && vis.pintado.pecas.saia, `${o}, ${w}: "saia" troca a saia da arte, e este tanque não tem uma`);
    for (const k in a.rodas || {}) { exigir(['guia', 'motriz', 'apoio', 'rolete'].includes(k) && par(a.rodas[k].px), `${o}, ${w}, rodas.${k}: use guia, motriz, apoio ou rolete, com px [x, y]`); peca(a.rodas[k].peca, `${w}, rodas.${k}`); }
    if (e) exigir(cabe(e.atlas) && num(e.linha) && e.passo > 0 && Number.isInteger(e.fases) && e.fases > 0, `${o}, ${w}, esteira: precisa de atlas dentro da imagem, linha, passo e fases`);
  });
  const E = vis.evolui || {};
  for (const k of ['arma', 'blindagem', 'motor', 'lanca']) exigir(b.melhorias && b.melhorias[E[k]], `${o}: "evolui.${k}" precisa ser uma melhoria do tanque`);
}

// v0.46.0: a garagem do Titã em 3D (data/oficina/tita.js).
function validarOficina3d(b, o, exigir) {
  const f = b.oficina3d, q = `${o}, oficina3d`, num = (x) => typeof x === 'number' && Number.isFinite(x), PARTES = ['arma', 'lanca', 'blindagem', 'motor'];
  if (!f || !f.partes || !f.robo || !f.giro || !f.sons) { exigir(false, `${q}: faltam blocos (robo, partes, giro, sons)`); return; }
  exigir(typeof f.pele === 'string' && f.pele, `${q}: falta "pele" (a pintura do modelo)`);
  const camera = (c, onde) => exigir(c && ['x', 'y', 'alto', 'giro'].every((k) => num(c[k])) && c.alto >= 3 && c.alto <= 20, `${onde}: precisa de x, y, giro e alto (de 3 a 20)`);
  camera(f.camera, `${q}, camera`); camera(f.vitrine, `${q}, vitrine`);
  exigir(f.robo.camera && num(f.robo.camera.giro), `${q}, robo.camera: falta "giro"`);
  for (const k of [...PARTES, 'robo']) {
    const z = k === 'robo' ? f.robo : f.partes[k], oz = `${q}, ${k}`;
    if (!z) { exigir(false, `${oz}: não existe`); continue; }
    exigir(Array.isArray(z.ponto) && z.ponto.length === 3 && z.ponto.every(num), `${oz}: "ponto" precisa ser [x, y, z]`);
    exigir(z.vizinhas && Object.entries(z.vizinhas).length && Object.entries(z.vizinhas).every(([d, v]) => ['cima', 'baixo', 'direita', 'esquerda'].includes(d) && (PARTES.includes(v) || v === 'robo') && v !== k), `${oz}: "vizinhas" só pode ter cima, baixo, direita e esquerda, com o nome de outra parte`);
    if (k === 'robo') continue;
    camera(z.camera, `${oz}, camera`);
    exigir(typeof z.nome === 'string' && z.nome, `${oz}: falta "nome"`);
    exigir(b.melhorias && b.melhorias[z.melhoria], `${oz}: a melhoria "${z.melhoria}" não existe no tanque`);
    exigir(Array.isArray(z.pecas) && z.pecas.length === 5 && z.pecas.every((n) => typeof n === 'string' && n), `${oz}: "pecas" precisa ter 5 nomes`);
  }
  for (const k of ['dedo', 'analogico', 'vitrine']) exigir(num(f.giro[k]) && f.giro[k] > 0, `${q}, giro.${k}: precisa ser maior que 0`);
  const R = f.ritmo;   // v0.48.1
  exigir(R && num(R.nitidez) && R.nitidez <= 1 && Array.isArray(R.etapas) && R.etapas.length && R.etapas.every((e, i) => Array.isArray(e) && e.length === 2 && e[0] >= 0.2 && e[0] < (i ? R.etapas[i - 1][0] : R.nitidez) && e[1] > (i ? R.etapas[i - 1][1] : 0))
    && R.desistir > 60 && Number.isInteger(R.vezes) && R.vezes > 0 && R.descanso >= 0, `${q}, ritmo: precisa de nitidez (até 1), etapas [[nitidez, ms]...] cada uma menor e mais lenta que a anterior, desistir (mais de 60 ms), vezes e descanso`);
  for (const k of ['voa', 'encaixa', 'missil', 'jato', 'pousa', 'bala']) exigir(typeof f.sons[k] === 'string' && f.sons[k], `${q}, sons.${k}: falta o nome do som`);
}

// v0.38.0: a garagem nova (data/oficina/ e o bloco "oficina" de data/garagem.js).
function validarOficina(b, o, g, exigir, armas) {
  exigir(g.armaDaCasa && g.armaDaCasa.dano >= 1 && g.armaDaCasa.dano <= 2, 'data/garagem.js, armaDaCasa: "dano" precisa ir de 1 a 2 (1,1 = +10%)');
  const f = b.oficina, q = `${o}, oficina`, num = (x) => typeof x === 'number' && Number.isFinite(x);
  exigir(f && typeof f.arquivo === 'string' && f.arquivo, `${q}: falta "arquivo" (a imagem com as peças)`);
  exigir(f && f.robo && ['x', 'base', 'escala'].every((k) => num(f.robo[k])) && f.robo.escala > 0, `${q}: falta "robo" (x, base e escala do robô na escotilha)`);
  for (const k of ['chao', 'bala']) exigir(f && num(f[k]), `${q}: "${k}" precisa ser um número (pixels da cena)`);
  const par = (a) => Array.isArray(a) && a.length === 2 && a.every(num);
  if (!f || !f.partes || !f.pecas || !f.camadas || !f.troca || !f.alvo || !f.armas) { exigir(false, `${q}: faltam blocos (partes, camadas, troca, alvo, pecas, armas)`); return; }
  if (f.encaixe !== undefined) exigir(typeof f.encaixe.arquivo === 'string' && f.encaixe.pecas && Object.entries(f.encaixe.pecas).every(([k, v]) => f.armas.pecas && f.armas.pecas[k] && Array.isArray(v) && v.length === 6 && v.every(num) && v[4] + v[2] <= f.armas.pecas[k][2] + 4 && v[5] + v[3] <= f.armas.pecas[k][3] + 4), `${q}, encaixe: "arquivo" e "pecas" com seis números cada, só de peças da folha das armas e sem passar do tamanho delas`);
  exigir(par(f.eixo), `${q}: "eixo" precisa ser [x, y] (onde a arma encaixa na torre)`);
  exigir(par(f.bate) && par(f.fumaca), `${q}: "bate" (sem e com a pá) e "fumaca" precisam ser dois números`);
  if (f.camera !== undefined) exigir(num(f.camera.x) && num(f.camera.y) && f.camera.zoom >= 1, `${q}, camera: precisa de x, y e zoom de pelo menos 1`);
  if (f.escala !== undefined) exigir(f.escala >= 0.5 && f.escala <= 1, `${q}: "escala" precisa ficar entre 0.5 e 1`);
  validarOficinaArmas(f.armas, exigir);
  exigir(Array.isArray(b.armas), `${q}: o tanque precisa da lista "armas"`);
  const PARTES = ['blindagem', 'motor', 'lanca', 'arma'], tem = (n) => Array.isArray(f.pecas[n]) && f.pecas[n].length === 6 && f.pecas[n].every(num);
  for (const k of ['fundo', 'anel']) if (f[k] !== undefined) exigir(tem(f[k]), `${q}, ${k}: o desenho "${f[k]}" não existe em "pecas"`);
  const peca = (n) => exigir(tem(n), `${q}, pecas: falta o desenho "${n}" (seis números)`);
  for (const k of PARTES) {
    const z = f.partes[k], oz = `${q}, partes.${k}`;
    if (!z) { exigir(false, `${oz}: não existe`); continue; }
    exigir(typeof z.nome === 'string' && z.nome, `${oz}: falta "nome"`);
    exigir(b.melhorias && b.melhorias[z.melhoria], `${oz}: a melhoria "${z.melhoria}" não existe no tanque`);
    exigir(Array.isArray(z.mira) && z.mira.length === 2 && z.mira.every(num), `${oz}: "mira" precisa ser [x, y]`);
    exigir(num(z.zoom) && z.zoom >= 1 && z.zoom <= 2.5, `${oz}: "zoom" precisa ficar entre 1 e 2,5 (menos que 1 mostra a beira do cenário)`);
    exigir(z.vizinhas && Object.entries(z.vizinhas).length && Object.entries(z.vizinhas).every(([d, v]) => ['cima', 'baixo', 'direita', 'esquerda'].includes(d) && (PARTES.includes(v) || v === 'robo') && v !== k), `${oz}: "vizinhas" só pode ter cima, baixo, direita e esquerda, levando a outra parte`);
    if (k !== 'arma') {
      exigir(Array.isArray(z.pecas) && z.pecas.length === 5 && z.pecas.every((n) => typeof n === 'string' && n), `${oz}: "pecas" precisa ter 5 nomes`);
      for (let i = 1; i <= 5; i++) { peca(`i-${k}-${i}`); exigir(Array.isArray(f.alvo[`${k}-${i}`]), `${q}, alvo: falta "${k}-${i}"`); }
    }
  }
  for (const id of Array.isArray(b.armas) ? b.armas : []) {
    const d = armas[id] && armas[id].loja && armas[id].loja.desenho;
    if (d) exigir(f.armas.pecas && f.armas.pecas[d + '-0'], `${q}: o desenho "${d}" da arma "${id}" não existe em data/oficina/armas.js`);
  }
  for (const n of ['corpo', 'z-blindagem']) peca(n);
  for (let i = 0; i <= 5; i++) { peca('lanca-' + i); if (i) peca('blindagem-' + i); }
  for (const c of ['esteira', 'escape']) { exigir(Array.isArray(f.camadas[c]) && f.camadas[c][0] === 0, `${q}, camadas.${c}: precisa ser uma lista que começa em 0`); for (const i of f.camadas[c] || []) peca(`${c}-${i}`); }
  for (const [k, v] of Object.entries(f.troca)) { exigir(Array.isArray(v) && v.length === 3, `${q}, troca.${k}: precisa ser [camada, desenho que sai, o que fica]`); if (Array.isArray(v)) for (const n of v.slice(1)) if (n) peca(n); }
  const C = g.oficina;
  if (!C) { exigir(false, 'data/garagem.js: falta o bloco "oficina" (garagem nova)'); return; }
  const og = 'data/garagem.js, oficina';
  exigir(/^#[0-9a-f]{6}$/i.test(C.corContorno), `${og}: "corContorno" precisa ser uma cor como #ffd84a`);
  exigir(C.camera && num(C.camera.seguir) && C.camera.seguir > 0 && C.camera.tanque && C.camera.tanque.zoom >= 1, `${og}, camera: "seguir" precisa ser maior que 0 e "tanque.zoom" pelo menos 1`);
  exigir(C.bancada && ['altura', 'peca', 'faixa', 'vaga'].every((k) => num(C.bancada[k]) && C.bancada[k] > 0) && C.bancada.letra >= 28, `${og}, bancada: altura, peca, faixa e vaga maiores que 0 e letra de pelo menos 28`);
  for (const k of ['sai', 'entra', 'entraPonta', 'armaSai', 'armaEntra', 'demonstrar', 'devolver', 'varias', 'pressa']) exigir(C.tempos && num(C.tempos[k]) && C.tempos[k] > 0 && C.tempos[k] <= 5, `${og}, tempos.${k}: precisa ser maior que 0 e até 5 segundos`);
  for (const k of ['voar', 'encaixar', 'missil', 'motor', 'bala']) exigir(C.sons && typeof C.sons[k] === 'string' && C.sons[k], `${og}, sons.${k}: falta o nome do som`);
}

// v0.41.0: a folha das cinco armas (data/oficina/armas.js), a mesma para os três tanques.
function validarOficinaArmas(A, exigir) {
  const o = 'data/oficina/armas.js', num = (x) => typeof x === 'number' && Number.isFinite(x), tem = (n) => A.pecas && Array.isArray(A.pecas[n]) && A.pecas[n].length === 6 && A.pecas[n].every(num);
  exigir(typeof A.arquivo === 'string' && A.arquivo, `${o}: falta "arquivo" (a imagem com as armas)`);
  if (!A.pecas || !A.alvo || !A.troca || !A.canoDe || !A.recuo || !A.bocas || !A.bocal) { exigir(false, `${o}: faltam blocos (troca, canoDe, recuo, bocas, bocal, alvo, pecas)`); return; }
  for (const d of new Set(Object.keys(A.pecas).map((n) => (/^([a-z]{3,})-\d$/.exec(n) || [])[1]).filter(Boolean))) {
    for (let i = 0; i <= 5; i++) {
      exigir(tem(`${d}-${i}`), `${o}, pecas: falta o desenho "${d}-${i}" (seis números)`);
      if (i) { exigir(tem(`i-${d}-${i}`), `${o}, pecas: falta o desenho "i-${d}-${i}" (seis números)`); exigir(Array.isArray(A.alvo[`${d}-${i}`]), `${o}, alvo: falta "${d}-${i}"`); }
    }
    if (A.recuo[d] !== undefined) exigir(num(A.recuo[d]) && A.recuo[d] >= 0 && Array.isArray(A.canoDe[d]) && A.canoDe[d].length === 6 && A.canoDe[d].every(num), `${o}: "${d}" recua, então precisa de recuo (0 ou mais) e de 6 números em canoDe`);
  }
  for (const [k, v] of Object.entries(A.troca)) { exigir(Array.isArray(v) && v.length === 3 && v[0] === 'arma', `${o}, troca.${k}: precisa ser ['arma', desenho que sai, o que fica]`); if (Array.isArray(v)) for (const n of v.slice(1)) if (n) exigir(tem(n), `${o}, troca.${k}: o desenho "${n}" não existe em "pecas"`); }
  for (const k in A.bocal) exigir(tem('n-' + k) && Array.isArray(A.bocal[k]) && A.bocal[k].length === 3 && A.bocal[k].every(num) && A.bocal[k][1] > 0 && A.bocal[k][2] > 0, `${o}, bocal.${k}: precisa de [x da borda, meia largura, meia altura] e do desenho "n-${k}"`);
  for (const k in A.bocas) exigir(Array.isArray(A.bocas[k]) && A.bocas[k].length >= 2 && A.bocas[k].every(num), `${o}, bocas.${k}: precisa da altura de cada cano (2 ou mais)`);
}

// v0.14.0: estrelas (critérios) e fases bônus "Defenda a Base" (data/bonus/).
const TIPOS_ESTRELA = ['vencer', 'vida', 'torres'];
function validarBonus(f, exigir) {
  const est = f.ajustes.progresso && f.ajustes.progresso.estrelas;
  exigir(Array.isArray(est) && est.length === 3, 'data/ajustes.js: progresso.estrelas precisa ser uma lista com 3 critérios');
  (est || []).forEach((c, i) => {
    const o = `data/ajustes.js, progresso.estrelas ${i + 1}`;
    exigir(TIPOS_ESTRELA.includes(c.tipo), `${o}: tipo "${c.tipo}" não existe (use ${TIPOS_ESTRELA.join(', ')})`);
    exigir(typeof c.texto === 'string' && c.texto.length > 0, `${o}: falta "texto"`);
    if (c.tipo === 'vida') exigir(c.minimo > 0 && c.minimo <= 1, `${o}: "minimo" precisa estar entre 0 e 1`);
  });
  for (const id in f.bonus || {}) {
    const b = f.bonus[id], o = `data/bonus (${id})`;
    exigir(f.fases[b.fase], `${o}: a fase "${b.fase}" não existe`);
    exigir(f.bases && f.bases[b.base], `${o}: a base "${b.base}" não existe`);
    exigir(b.duracao > 0, `${o}: "duracao" precisa ser maior que 0`);
    exigir(b.danoVoando === undefined || (b.danoVoando > 0 && b.danoVoando <= 1), `${o}: "danoVoando" precisa ser maior que 0 e no máximo 1`);
    exigir(b.tanqueAFrente > 0, `${o}: "tanqueAFrente" precisa ser maior que 0`);
    exigir(b.distanciaDaBase > 0 && b.variacaoSurgimento >= 0, `${o}: "distanciaDaBase" (maior que 0) e "variacaoSurgimento" (0 ou mais)`);
    exigir(b.maxSimultaneos && b.maxSimultaneos.normal >= 1 && b.maxSimultaneos.leve >= 1, `${o}: "maxSimultaneos" precisa de normal e leve (1 ou mais)`);
    exigir(Array.isArray(b.etapas) && b.etapas.length > 0, `${o}: "etapas" precisa ser uma lista`);
    let antes = 0;
    (b.etapas || []).forEach((e, i) => {
      exigir(e.ate > antes && e.intervalo > 0, `${o}, etapa ${i + 1}: "ate" precisa crescer e "intervalo" ser maior que 0`);
      antes = e.ate;
      for (const t of e.inimigos || []) exigir(f.veiculos[t], `${o}, etapa ${i + 1}: o inimigo "${t}" não existe`);
      exigir(Array.isArray(e.inimigos) && e.inimigos.length > 0, `${o}, etapa ${i + 1}: falta a lista "inimigos"`);
    });
    exigir(b.diamantes && b.diamantes.baseSalva >= 0 && b.diamantes.porInimigo, `${o}: "diamantes" precisa de porInimigo e baseSalva`);
  }
  // v0.14.2: base em imagem (data/bonus/<base>.js, bloco "imagem") e efeitos do dano e da queda
  for (const id in f.bases || {}) {
    const bs = f.bases[id], o = `data/bonus/${id}.js`, im = bs.imagem;
    exigir(bs.vida > 0 && bs.largura > 0 && bs.altura > 0, `${o}: "vida", "largura" e "altura" precisam ser maiores que 0`);
    if (im) {
      // v0.19.0: estágios de dano
      const l = Array.isArray(im.estagios) ? im.estagios : [];
      exigir(im.vistas && l.length >= 2, `${o}: imagem precisa de "vistas" (rode python ferramentas/processar_cenario.py base) e de "estagios" (2 ou mais; o último é a base caída)`);
      exigir(im.escala > 0, `${o}: imagem.escala (metros por pixel) precisa ser maior que 0`);
      l.forEach((e, i) => {
        const oe = `${o}, estágio ${i + 1}`, ultimo = i === l.length - 1;
        exigir(im.vistas && im.vistas[e.vista], `${oe}: a vista "${e.vista}" não existe em data/bonus/base-imagens.js`);
        exigir(Array.isArray(e.ancora) && e.ancora.length === 2, `${oe}: "ancora" precisa ser [x, y] (pixels)`);
        if (!ultimo) exigir(e.acimaDe >= 0 && e.acimaDe < (i ? l[i - 1].acimaDe : 1), `${oe}: "acimaDe" (fração da vida) precisa diminuir de um estágio para o outro`);
        for (const q of e.saidas || []) exigir(im.tipos && im.tipos[q.tipo] && q.x >= 0 && q.y >= 0, `${oe}: saída com tipo "${q.tipo}" que não existe em imagem.tipos, ou sem x e y`);
      });
      if (l.length > 1) exigir(l[l.length - 2].acimaDe === 0, `${o}: o penúltimo estágio precisa de acimaDe: 0 (vale até a base cair)`);
      for (const k in im.tipos || {}) exigir(im.tipos[k].intervalo > 0 && im.tipos[k].vida > 0 && im.tipos[k].tamanho > 0 && Array.isArray(im.tipos[k].cores), `${o}: imagem.tipos.${k} precisa de intervalo, vida, tamanho e cores`);
      exigir(im.troca && im.troca.duracao > 0 && im.troca.balanco >= 0, `${o}: imagem.troca precisa de duracao e balanco`);
      if (im.troca && im.troca.som) exigir(f.audio.efeitos[im.troca.som], `${o}: imagem.troca.som "${im.troca.som}" não existe em data/audio/efeitos.js`);
    }
    for (const d of bs.pedacos || []) exigir(Array.isArray(d.pontos) && d.pontos.length >= 6 && d.cor && d.clara && d.escura, `${o}: cada item de "pedacos" precisa de pontos (3 ou mais), cor, clara e escura`);
    if (bs.piscar) exigir(typeof bs.piscar.cor === 'string' && bs.piscar.alfa > 0 && bs.piscar.duracao > 0, `${o}: piscar precisa de cor, alfa e duracao`);
    if (bs.pedacinhos) exigir(bs.pedacinhos.quantidade >= 1 && bs.pedacinhos.intervalo > 0 && Array.isArray(bs.pedacinhos.cores) && bs.pedacinhos.cores.length, `${o}: pedacinhos precisa de quantidade, intervalo e cores`);
    exigir(bs.queda && bs.queda.explosao && bs.queda.raio > 0 && bs.queda.transicao > 0 && bs.queda.verRuina >= 0, `${o}: queda precisa de explosao, raio, transicao e verRuina`);
    if (bs.neve) for (const v in bs.neve.linhas) exigir(bs.neve.linhas[v].every((l) => l.length === 4), `${o}: neve.linhas.${v} precisa ser uma lista de linhas [x0, y0, x1, y1]`);
  }
}
