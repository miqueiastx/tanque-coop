// ============================================================================
// PROGRESSO DO JOGO — o que é salvo entre uma visita e outra (localStorage,
// via src/engine/progresso.js): fases liberadas/concluídas, melhor pontuação e
// estrelas por fase, diamantes, dicas já vistas, volumes e a GARAGEM (tanques e drones
// comprados, escolhidos e níveis das melhorias).
//
// Formato (versão 15):
//   { versao: 15,  (v9: + metas por fase e bloco bonus, veja abaixo)
//     fases: { 'fase-1': { concluida: true, melhorPontos: 5200, metas: [true, true, false], estrelas: 2 } },
//     diamantes: 340,
//     dicasVistas: { especial: true },   // dica encerrada de vez
//     dicasVezes: { especial: 1 },       // em quantas partidas a dica já apareceu (v0.5.0)
//     volumes: { musica: 6, efeitos: 8, vozes: 9 },  // null = padrão de data/audio/volumes.js
//     cenasVistas: { abertura: true },   // cenas já assistidas até o fim: podem ser puladas (v0.8.0)
//     apresentacoesVistas: { colosso: true },  // idem, para a apresentação do chefe (v0.8.0)
//     opcoes: { legendas: true, qualidade: 'auto' },  // Opções (v0.8.0)
//     aparelho: { leve: true, motivo: 'quadros' },  // "auto" descobriu que este aparelho precisa do perfil leve (v0.10.2)
//     garagem: {                          // v0.6.0
//       possuidos: ['tatu', 'jabuti'],    // tanques comprados (o de preço 0 vale sempre)
//       selecionado: 'jabuti',            // tanque usado na partida
//       niveis: { jabuti: { vida: 2, dano: 1 } },   // nível de cada melhoria, por tanque
//       armas: {                          // v0.38.0 (versão 11): armas do tiro básico
//         possuidas: ['canhao-tatu', 'canhao-raio'],   // valem para todo tanque que as aceita (garagem.armas da ficha)
//         niveis: { 'canhao-tatu': 3 },                // cada arma tem o seu nível
//         escolhida: { tatu: 'canhao-raio' } },        // a arma equipada em cada tanque
//       drones: {                         // v0.12.0 (versão 7): um bloco por drone, como os tanques
//         possuidos: ['beija-flor', 'coruja'],      // drones comprados (o inicial vale sempre)
//         selecionado: 'coruja',                    // drone usado na partida
//         niveis: { 'beija-flor': { energia: 1 } } } },   // melhorias de cada drone
//     robo: {                             // v0.39.0 (versão 12): o robô do jogador (data/robo.js)
//       visual: { cabeca: 'bone', corCabeca: 0, olho: 'redondos', luz: 'azul', pad: 'liso', cor: 'marfim', ades: 'nada', corAdes: 0,
//                 costas: 'nada', corCostas: 0 },   // ids das opções; cor de peça = posição na lista "cores" dela
//       comprados: ['cabeca-bone'] } }    // campo-id do que foi comprado (o que é grátis não entra)
// Versão 1 (até a v0.3.x) guardava "moedas": a migração passa o saldo para
// "diamantes", sem perder nada. Versão 2 (v0.4 a v0.5.2) não tinha "garagem":
// a migração cria a garagem só com o tanque inicial, sem mexer no resto.
// Campos novos da v0.8.0 (cenasVistas, apresentacoesVistas, opcoes) não mudam a versão:
// saves antigos simplesmente não os têm e valem os padrões (data/historia/reproducao.js).
// Versão 3 (v0.6 a v0.10.1) não conferia os campos: a 4 é o mesmo formato, agora validado campo a
// campo a cada abertura (validarSave). Campo estragado volta ao padrão sozinho, sem derrubar o resto.
// Versão 5 (v0.10.3): a opção "apresentacaoChefe" (Entrada dos chefes) não existe mais e sai do save.
// Cenas e apresentações já marcadas como vistas continuam vistas; a migração não marca nenhuma.
// Versão 6 (v0.11.0): equipamentos. A migração dá a cada save SÓ as peças que ele já tinha:
// as que vêm com os tanques comprados (Tatu: Míssil e Nitro; Jabuti: Mina e Investida;
// Lebre: Foguetes) e as do drone (Escudo, Conserto, Turbo), equipadas como antes. Nenhum
// módulo de graça. Os níveis das melhorias "Escudo" e "Conserto" do drone viram os níveis
// das peças Escudo e Conserto (mesmo efeito). Um bloco de equipamentos que já exista
// nunca é trocado pela migração.
// Versão 7 (v0.12.0): drones compráveis (Coruja, Abelha). As melhorias que eram "do drone"
// (garagem.drone) e os encaixes do drone (encaixes.drone) passam a ser do drone inicial (o
// Beija-flor), sem perder nada. Cada drone tem as suas melhorias e os seus encaixes; as peças
// compradas e o 2º encaixe de módulo do drone valem para todos os drones.
// Versão 8 (v0.13.0): Robô Titã. O formato é o mesmo; muda a conferência: a lista de veículos
// comprados (e as melhorias de cada um) só aceita ids de veículos que existem na garagem
// (data/garagem.js → tanques), como os drones na v7. Um id desconhecido sai sozinho, sem
// derrubar o resto. O Titã comprado traz as peças Soco-Foguete e Pulo a Jato (equipadas no
// LB e no RB dele); quem já tinha uma delas avulsa paga menos pelo Titã. Nada é convertido.
// Versão 9 (v0.14.0): estrelas por CRITÉRIO (data/ajustes.js, progresso.estrelas). Cada fase guarda
// "metas": [venceu, vida, torres] (true = já conseguiu, em qualquer partida) e "estrelas" = quantas.
// A conversão do save antigo não tira estrela de ninguém: 1 estrela = [sim, não, não],
// 2 = [sim, sim, não], 3 = [sim, sim, sim]. Bloco novo "bonus" (fases bônus "Defenda a Base"):
//     bonus: { 'fase-1': { vezes: 3, melhor: 420, salvou: 2 } }   // partidas, recorde de diamantes, vezes que a base sobreviveu
// A fase bônus de uma fase libera quando ela tem as 3 estrelas (não é salvo: sai das metas).
// Versão 10 (v0.28.0): o Titã dá punhos no tiro básico e a Salva do Ombro no LB. Quem tem o Titã ganha a peça
// 'salva' (vem com ele); se o Soco-Foguete estava num encaixe do Titã, a 'salva' entra no lugar (outra peça não é
// mexida); os níveis pagos do 'soco' são copiados para a 'salva'. O 'soco' e os níveis dele continuam do jogador.
// Versão 11 (v0.38.0): armas do tiro básico (bloco garagem.armas). Só para tanque com "garagem.armas" na ficha: a melhoria
// "dano" dele passa a ser o NÍVEL DA ARMA equipada. O nível de dano já pago vira o nível da primeira arma da lista (a que
// vem com o tanque). Os outros tanques continuam com a melhoria de dano deles. Arma que não existe sai sozinha: volta a primeira.
// Versão 12 (v0.39.0): o robô do jogador (bloco robo). Save antigo ganha o robô marfim com antena, sem nenhuma compra; o resto
// não muda. Opção que não existe, ou que não foi comprada, volta sozinha à primeira da lista.
// Versão 13 (v0.41.0): armas compartilhadas. Lebre e Jabuti também têm armas: a melhoria "dano" já paga em cada um vira o
// nível da arma dele (se a arma já tiver nível, fica o maior). A arma característica (loja.origem) é de quem tem o tanque:
// não se compra, e não aparece em "possuidas" sem ele. O formato é o mesmo.
// Versão 14 (v0.42.0): robô em 3D. O visual ganha pintura (pad), adesivo (ades) e as cores das peças, tudo no padrão. O que o jogador
// usava e comprou continua com os mesmos ids; peça ou adesivo que não existe vira o primeiro da lista. Nenhum diamante muda.
// Versão 15 (v0.49.0): a tela Equipar saiu e o bloco "equipamentos" também. Quem tinha o bloco recebe de volta, uma vez só, os
// diamantes das peças avulsas, dos níveis de peça e do 2º encaixe de módulo; o bloco some do save (por isso é uma vez só) e o
// total fica em "devolvido" até a garagem contar para o jogador.
// Versão 16 (v0.57.0): o Netuno entra no lugar do Pelicano. Quem tinha o Pelicano fica com o Netuno, com os mesmos níveis; quem
// tinha o Kit submarino recebe a Cabine de vidro e o Kit de mergulho (custam o mesmo que ele custou). Nenhum diamante muda.
// Nos métodos abaixo, dono 'drone' (ou id null em niveis) = o drone escolhido.
// Para mudar o formato no futuro: suba VERSAO e escreva a conversão em migrar().
// ============================================================================
import { criarProgresso } from '../engine/progresso.js';

const CHAVE = 'tanqueCoop.progresso';
const CHAVE_VOLUMES_ANTIGA = 'tanqueCoop.volumes'; // até a v0.2.4 os volumes ficavam aqui
const VERSAO = 16;

// tanqueInicial: o tanque que todo jogador já tem (data/index.js, partida.tanque).
// droneInicial: o drone que todo jogador já tem (data/index.js, partida.drone).
const dronesNovo = (droneInicial) => ({ possuidos: [droneInicial], selecionado: droneInicial, niveis: {} });
const garagemNova = (tanqueInicial, droneInicial) => ({ possuidos: [tanqueInicial], selecionado: tanqueInicial, niveis: {}, drones: dronesNovo(droneInicial) });

const ehObjeto = (o) => !!o && typeof o === 'object' && !Array.isArray(o);
// Número inteiro entre min e max; texto numérico também vale. Não deu: "padrao".
function inteiro(v, min, max, padrao) {
  const n = typeof v === 'string' && v.trim() !== '' ? Number(v) : v;
  return Number.isFinite(n) ? Math.min(max, Math.max(min, Math.floor(n))) : padrao;
}
// { id: true } só com o que está mesmo marcado.
function marcas(o) {
  const r = {};
  if (ehObjeto(o)) for (const k in o) if (o[k] === true) r[k] = true;
  return r;
}
function niveisValidos(o) {
  const r = {};
  if (ehObjeto(o)) for (const k in o) r[k] = inteiro(o[k], 0, 99, 0);
  return r;
}

const ehIdDrone = (eq, id) => !!(eq && eq.drones && eq.drones.includes(id));
// v15: diamantes gastos na antiga tela Equipar. eq = src/game/equipar.js, opcoesEquipamentos (precos, extras, iniciais).
// Peça que veio com um veículo do jogador não foi paga à parte: dela, só os níveis. O 'soco' passou os níveis para a 'salva' (v10):
// dos dois, vale o maior.
function devolverEquipamentos(d, eq) {
  const e = d.equipamentos;
  delete d.equipamentos;
  if (d.devolvido !== undefined) { d.devolvido = inteiro(d.devolvido, 0, Number.MAX_SAFE_INTEGER, 0); if (!d.devolvido) delete d.devolvido; }
  if (!eq || !eq.precos || !ehObjeto(e)) return d;
  const conhece = (id) => typeof id === 'string' && Object.hasOwn(eq.precos, id);
  const deFabrica = new Set([...d.garagem.possuidos, ...d.garagem.drones.possuidos].flatMap((id) => eq.iniciais[id] || []));
  const pagas = new Set((Array.isArray(e.possuidos) ? e.possuidos : []).filter((id) => conhece(id) && !deFabrica.has(id)));
  const nivel = (id) => (ehObjeto(e.niveis) && (pagas.has(id) || deFabrica.has(id)) ? inteiro(e.niveis[id], 0, eq.nivelMaximo, 0) : 0);
  let n = 0;
  for (const id of pagas) n += eq.precos[id].preco;
  for (const id in eq.precos) {
    if ((id === 'soco' && nivel('salva') >= nivel('soco')) || (id === 'salva' && nivel('soco') > nivel('salva'))) continue;
    for (const c of eq.precos[id].custos.slice(0, nivel(id))) n += c;
  }
  for (const k in eq.extras) if (ehObjeto(e.extras) && e.extras[k] === true) n += eq.extras[k];
  if (n) { d.diamantes += n; d.devolvido = (d.devolvido || 0) + n; }
  return d;
}

// v16: o Pelicano vira o Netuno na lista de veículos, na escolha, nos níveis e nas dicas já vistas.
export function trocarPelicano(d) {
  const de = 'pelicano', para = 'netuno', g = ehObjeto(d.garagem) ? d.garagem : {};
  if (Array.isArray(g.possuidos)) g.possuidos = [...new Set(g.possuidos.map((id) => (id === de ? para : id)))];
  if (g.selecionado === de) g.selecionado = para;
  if (ehObjeto(g.niveis) && g.niveis[de] !== undefined) {
    const { kit, ...n } = ehObjeto(g.niveis[de]) ? g.niveis[de] : {};
    if (inteiro(kit, 0, 1, 0)) n.vidro = n.mergulho = 1;
    g.niveis[para] = { ...n, ...g.niveis[para] };
    delete g.niveis[de];
  }
  for (const k of ['dicasVistas', 'dicasVezes']) if (ehObjeto(d[k]) && d[k][de] !== undefined) { if (d[k][para] === undefined) d[k][para] = d[k][de]; delete d[k][de]; }
}

// v11: armas do tiro básico. equip.armas = { tatu: ['canhao-tatu', ...] } (a primeira vem com o tanque). Mexe em "niveis":
// o "dano" do tanque com armas vira o nível da primeira arma (fica o maior, então rodar de novo não tira nada).
// v13: equip.origens = { arma: tanque de onde ela vem }; possuidos = tanques comprados.
export function validarArmas(armas, niveis, equip, possuidos = []) {
  const de = (equip && equip.armas) || {}, max = (equip && equip.nivelMaximo) || 5, a = ehObjeto(armas) ? armas : {};
  const todas = new Set(Object.values(de).flat()), r = { possuidas: [], niveis: {}, escolhida: {} };
  const ori = (equip && equip.origens) || {};
  for (const id of todas) if (ori[id] && possuidos.includes(ori[id])) r.possuidas.push(id);
  if (Array.isArray(a.possuidas)) for (const id of a.possuidas) if (todas.has(id) && !ori[id] && !r.possuidas.includes(id)) r.possuidas.push(id);
  if (ehObjeto(a.niveis)) for (const id in a.niveis) if (todas.has(id)) r.niveis[id] = inteiro(a.niveis[id], 0, max, 0);
  for (const t in de) {
    const n = niveis[t];
    if (n && n.dano !== undefined) { r.niveis[de[t][0]] = Math.max(r.niveis[de[t][0]] || 0, inteiro(n.dano, 0, max, 0)); delete n.dano; }
    const q = ehObjeto(a.escolhida) ? a.escolhida[t] : null;
    r.escolhida[t] = de[t].includes(q) && r.possuidas.includes(q) ? q : de[t][0];
  }
  return r;
}

// v12: o robô do jogador. opcoes = data/robo.js, "opcoes": { cabeca: [{ id, preco, cores }, ...], ... }.
const COR_PECA = { cabeca: 'corCabeca', ades: 'corAdes', costas: 'corCostas' };          // v14: cor = posição na lista da peça
const COR_ITEM = { ...COR_PECA, olho: 'luz', pad: 'cor' };                              // a cor que acompanha cada parte
export function validarRobo(robo, opcoes) {
  const r = ehObjeto(robo) ? robo : {}, vis = ehObjeto(r.visual) ? r.visual : {}, comprados = [], visual = {};
  for (const c in opcoes) for (const o of opcoes[c]) if (o.preco > 0 && Array.isArray(r.comprados) && r.comprados.includes(c + '-' + o.id)) comprados.push(c + '-' + o.id);
  for (const c in opcoes) {
    const o = opcoes[c].find((q) => q.id === vis[c]);
    const usa = o && (!o.preco || comprados.includes(c + '-' + o.id)) ? o : opcoes[c][0];
    visual[c] = usa.id;
    if (COR_PECA[c]) visual[COR_PECA[c]] = usa === o && usa.cores ? inteiro(vis[COR_PECA[c]], 0, usa.cores.length - 1, 0) : 0;
  }
  return { visual, comprados };
}

// Confere o save inteiro, campo a campo. O que for inválido volta ao padrão; o resto fica como estava.
// escolhas = { opcao: [valores aceitos] }
export function validarSave(d, inicial, escolhas = {}, equip = null, droneInicial = 'beija-flor', opcoesRobo = null) {
  const muito = Number.MAX_SAFE_INTEGER;
  d.diamantes = inteiro(d.diamantes, 0, muito, 0);
  const fases = {};
  if (ehObjeto(d.fases)) for (const id in d.fases) {
    const r = d.fases[id];
    if (!ehObjeto(r)) continue;
    // v9: metas (critérios das estrelas). Sem a lista (save antigo): sai das estrelas antigas.
    const est = inteiro(r.estrelas, 0, 3, 0);
    const metas = Array.isArray(r.metas) ? [0, 1, 2].map((i) => r.metas[i] === true) : [est >= 1, est >= 2, est >= 3];
    if (r.concluida === true) metas[0] = true;
    else metas.fill(false);   // fase nunca vencida não tem estrela
    fases[id] = { ...r, concluida: r.concluida === true, melhorPontos: inteiro(r.melhorPontos, 0, muito, 0), metas, estrelas: metas.filter(Boolean).length };
  }
  d.fases = fases;
  // v9: fases bônus (recordes). Só números; o que não for objeto sai.
  const bonus = {};
  if (ehObjeto(d.bonus)) for (const id in d.bonus) {
    const b = d.bonus[id];
    if (!ehObjeto(b)) continue;
    const vezes = inteiro(b.vezes, 0, muito, 0);
    bonus[id] = { vezes, melhor: inteiro(b.melhor, 0, muito, 0), salvou: Math.min(vezes, inteiro(b.salvou, 0, muito, 0)) };
  }
  d.bonus = bonus;
  d.dicasVistas = marcas(d.dicasVistas);
  d.dicasVezes = niveisValidos(d.dicasVezes);
  for (const k of ['cenasVistas', 'apresentacoesVistas']) if (d[k] !== undefined) d[k] = marcas(d[k]);
  // volumes: só entram os que são números de 0 a 10; o que faltar usa o padrão da ficha (sons.js)
  if (ehObjeto(d.volumes)) {
    const v = {};
    for (const k of ['musica', 'efeitos', 'vozes']) { const n = inteiro(d.volumes[k], 0, 10, null); if (n !== null) v[k] = n; }
    d.volumes = Object.keys(v).length ? v : null;
  } else d.volumes = null;
  // opções: valor que não existe mais (ou veio como texto) volta ao padrão da ficha
  if (d.opcoes !== undefined) {
    const o = {};
    if (ehObjeto(d.opcoes)) for (const k in d.opcoes) {
      const v = d.opcoes[k], aceitos = escolhas[k];
      if (!aceitos) { o[k] = v; continue; }
      const certo = aceitos.find((a) => a === v || (typeof v === 'string' && String(a) === v));
      if (certo !== undefined) o[k] = certo;
    }
    d.opcoes = o;
  }
  if (d.aparelho !== undefined) {
    if (ehObjeto(d.aparelho) && d.aparelho.leve === true) d.aparelho = { leve: true, motivo: String(d.aparelho.motivo || '') };
    else delete d.aparelho;
  }
  // garagem: cada parte conferida sozinha (uma parte ruim não custa os tanques comprados)
  const g = ehObjeto(d.garagem) ? d.garagem : {};
  // v8: só ids de veículos que existem (quando a lista é conhecida); o inicial sempre está
  const conheceT = (id) => !equip || !equip.tanques || equip.tanques.includes(id);
  const possuidos = Array.isArray(g.possuidos) ? g.possuidos.filter((x, i, a) => typeof x === 'string' && conheceT(x) && a.indexOf(x) === i) : [];
  if (!possuidos.includes(inicial)) possuidos.unshift(inicial);
  const niveis = {};
  if (ehObjeto(g.niveis)) for (const id in g.niveis) if (conheceT(id)) niveis[id] = niveisValidos(g.niveis[id]);
  // drones (v7): só ids que existem (quando a lista é conhecida); o inicial sempre está
  const gd = ehObjeto(g.drones) ? g.drones : {}, conhece = (id) => !equip || !equip.drones || equip.drones.includes(id);
  const dPoss = Array.isArray(gd.possuidos) ? gd.possuidos.filter((x, i, a) => typeof x === 'string' && conhece(x) && a.indexOf(x) === i) : [];
  if (!dPoss.includes(droneInicial)) dPoss.unshift(droneInicial);
  const dNiv = {};
  if (ehObjeto(gd.niveis)) for (const id in gd.niveis) if (conhece(id)) dNiv[id] = niveisValidos(gd.niveis[id]);
  d.garagem = { possuidos, selecionado: possuidos.includes(g.selecionado) ? g.selecionado : inicial, niveis,
    ...(equip && equip.armas ? { armas: validarArmas(g.armas, niveis, equip, possuidos) } : g.armas ? { armas: g.armas } : {}),
    drones: { possuidos: dPoss, selecionado: dPoss.includes(gd.selecionado) ? gd.selecionado : droneInicial, niveis: dNiv } };
  if (opcoesRobo) d.robo = validarRobo(d.robo, opcoesRobo);
  return devolverEquipamentos(d, equip);
}

// ordemFases: lista de ids de fase, na ordem em que liberam (data/index.js).
// opcoes.tanqueInicial: id do tanque que já vem na garagem (padrão 'tatu').
// opcoes.robo: as opções do robô do jogador (data/robo.js, "opcoes").
// opcoes.escolhas: { opcao: [valores aceitos] } (src/game/menus.js, ESCOLHAS_OPCOES).
export function criarProgressoJogo(ordemFases, opcoes = {}) {
  const inicial = opcoes.tanqueInicial || 'tatu', droneIni = opcoes.droneInicial || 'beija-flor', eqo = opcoes.equipamentos, opRobo = opcoes.robo || null;
  const padrao = () => ({ versao: VERSAO, fases: {}, bonus: {}, diamantes: 0, dicasVistas: {}, dicasVezes: {}, volumes: null,
    garagem: garagemNova(inicial, droneIni), ...(opRobo ? { robo: validarRobo(null, opRobo) } : {}) });
  const prog = criarProgresso({
    chave: opcoes.chave || CHAVE,
    versao: VERSAO,
    padrao,
    validar: (d) => validarSave(d, inicial, opcoes.escolhas, opcoes.equipamentos, droneIni, opRobo),
    // Formatos antigos -> atual.
    migrar(d, versao) {
      if (versao < 2) {
        const saldo = Number.isFinite(d.moedas) ? Math.max(0, Math.floor(d.moedas)) : 0;
        d.diamantes = (Number.isFinite(d.diamantes) ? d.diamantes : 0) + saldo;
        delete d.moedas;
      }
      if (versao < 3 && !d.garagem) d.garagem = garagemNova(inicial, droneIni);
      if (versao < 5 && ehObjeto(d.opcoes)) delete d.opcoes.apresentacaoChefe;
      // v6: os níveis das melhorias Escudo e Conserto do drone viraram níveis de peça (a v15 devolve os diamantes).
      if (versao < 6 && !ehObjeto(d.equipamentos)) {
        const niveis = {}, dr = ehObjeto(d.garagem) && ehObjeto(d.garagem.drone) ? d.garagem.drone : {};
        for (const id of ['escudo', 'conserto']) if (dr[id] !== undefined) { niveis[id] = inteiro(dr[id], 0, 5, 0); delete dr[id]; }
        d.equipamentos = { niveis };
      }
      // v7: melhorias "do drone" passam a ser do drone inicial (Beija-flor). Um bloco "drones" que já exista nunca é trocado.
      if (versao < 7 && ehObjeto(d.garagem) && !ehObjeto(d.garagem.drones)) {
        const nd = dronesNovo(droneIni);
        if (ehObjeto(d.garagem.drone)) nd.niveis[droneIni] = d.garagem.drone;
        d.garagem.drones = nd;
      }
      // v11: o nível de "dano" do tanque com armas vira o nível da primeira arma (validarArmas, na conferência logo depois).
      // v12 e v14: o robô e os campos novos dele entram sozinhos na conferência (validarRobo).
      // v8: nada a converter (a conferência dos ids de veículos fica em validarSave).
      if (ehObjeto(d.garagem)) delete d.garagem.drone;
      if (versao < 16) trocarPelicano(d);
      d.versao = VERSAO;
      return d;
    },
    // Primeira vez com esta versão: aproveita os volumes salvos pela v0.2.x.
    importar(novo, ls) {
      if (!ls) return;
      const v = JSON.parse(ls.getItem(CHAVE_VOLUMES_ANTIGA) || 'null');
      if (v && Number.isInteger(v.musica) && Number.isInteger(v.efeitos)) novo.volumes = { musica: v.musica, efeitos: v.efeitos };
    }
  });
  const d = () => prog.dados;
  // Garagem sempre válida (salvo corrompido ou editado à mão volta ao começo).
  const gar = () => {
    const g = d().garagem;
    if (!g || !Array.isArray(g.possuidos) || typeof g.niveis !== 'object' || !g.niveis) {
      d().garagem = garagemNova(inicial, droneIni);
    } else if (!g.possuidos.includes(g.selecionado)) g.selecionado = inicial;
    const gd = d().garagem.drones;
    if (!ehObjeto(gd) || !Array.isArray(gd.possuidos) || !ehObjeto(gd.niveis)) d().garagem.drones = dronesNovo(droneIni);
    else if (!gd.possuidos.includes(gd.selecionado)) gd.selecionado = droneIni;
    return d().garagem;
  };
  const drs = () => gar().drones;
  const armasDe = (id) => (eqo && eqo.armas && eqo.armas[id]) || null;
  const arm = () => { const g = gar(); return ehObjeto(g.armas) && Array.isArray(g.armas.possuidas) ? g.armas : (g.armas = validarArmas(null, g.niveis, eqo, g.possuidos)); };
  const origemDe = (arma) => (eqo && eqo.origens && eqo.origens[arma]) || null;
  const registro = (id) => d().fases[id] || null;

  return {
    get disponivel() { return prog.disponivel; },
    get dados() { return prog.dados; },
    get diamantes() { return d().diamantes; },
    registro,
    // A primeira fase está sempre liberada; as outras, quando a anterior foi concluída.
    liberada(id) {
      const i = ordemFases.indexOf(id);
      if (i <= 0) return i === 0;
      const ant = registro(ordemFases[i - 1]);
      return !!(ant && ant.concluida);
    },
    concluida(id) { const r = registro(id); return !!(r && r.concluida); },
    proximaFase(id) {
      const i = ordemFases.indexOf(id);
      return i >= 0 && i + 1 < ordemFases.length ? ordemFases[i + 1] : null;
    },

    // Fim de uma partida: soma os diamantes e, se venceu a fase, guarda o recorde.
    // Devolve { recorde, novaLiberada } para a tela de resultado.
    // Critérios das estrelas já conseguidos na fase (lista de 3 true/false).
    metas(id) { const r = registro(id); return r && Array.isArray(r.metas) ? r.metas.slice() : [false, false, false]; },
    estrelas(id) { const r = registro(id); return r ? r.estrelas || 0 : 0; },
    // Fase bônus "Defenda a Base" da fase id: liberada com as 3 estrelas dela.
    bonusLiberado(id) { return this.estrelas(id) >= 3; },
    recordeBonus(id) { const b = d().bonus && d().bonus[id]; return b ? { ...b } : { vezes: 0, melhor: 0, salvou: 0 }; },
    // Fim de uma fase bônus: soma os diamantes (ganhos mesmo se a base caiu) e guarda o recorde.
    registrarBonus({ faseId, diamantes, salvou }) {
      const dados = d(), n = Math.max(0, Math.floor(diamantes || 0));
      dados.diamantes += n;
      const bs = dados.bonus || (dados.bonus = {});
      const b = bs[faseId] || (bs[faseId] = { vezes: 0, melhor: 0, salvou: 0 });
      b.vezes++; if (salvou) b.salvou++;
      const recorde = n > b.melhor;
      if (recorde) b.melhor = n;
      prog.salvar();
      return { recorde };
    },

    registrarPartida({ faseId, venceu, pontos, metas, diamantes }) {
      const dados = d();
      dados.diamantes += Math.max(0, Math.floor(diamantes || 0));
      const res = { recorde: false, novaLiberada: null };
      if (faseId) {
        const prox = this.proximaFase(faseId);
        const proxAntes = prox ? this.liberada(prox) : true;
        const r = dados.fases[faseId] || (dados.fases[faseId] = { concluida: false, melhorPontos: 0, metas: [false, false, false], estrelas: 0 });
        if (!Array.isArray(r.metas)) r.metas = [false, false, false];
        const tinha3 = r.estrelas >= 3;
        if (venceu) {
          r.concluida = true;
          if (pontos > r.melhorPontos) { r.melhorPontos = pontos; res.recorde = true; }
          for (let i = 0; i < 3; i++) if (metas && metas[i]) r.metas[i] = true;
          r.estrelas = r.metas.filter(Boolean).length;
        }
        res.bonusLiberado = !tinha3 && r.estrelas >= 3;
        if (prox && !proxAntes && this.liberada(prox)) res.novaLiberada = prox;
      }
      prog.salvar();
      return res;
    },

    dicaVista(id) { return !!d().dicasVistas[id]; },
    marcarDica(id) { d().dicasVistas[id] = true; prog.salvar(); },
    // Quantas partidas já mostraram a dica (campo novo; saves antigos começam em 0).
    vezesDica(id) { return (d().dicasVezes && d().dicasVezes[id]) || 0; },
    contarDica(id) { const v = d().dicasVezes || (d().dicasVezes = {}); v[id] = (v[id] || 0) + 1; prog.salvar(); },

    // Para criarSons(): onde os volumes ficam guardados.
    volumes: {
      ler: () => d().volumes,
      gravar: (v) => { d().volumes = { musica: v.musica, efeitos: v.efeitos, vozes: v.vozes }; prog.salvar(); }
    },

    // ------------------------------------------------------------ história (v0.8.0)
    cenaVista(id) { return !!(d().cenasVistas && d().cenasVistas[id]); },
    marcarCena(id) { (d().cenasVistas || (d().cenasVistas = {}))[id] = true; prog.salvar(); },
    apresentacaoVista(id) { return !!(d().apresentacoesVistas && d().apresentacoesVistas[id]); },
    marcarApresentacao(id) { (d().apresentacoesVistas || (d().apresentacoesVistas = {}))[id] = true; prog.salvar(); },
    // Opções (legendas, qualidade...): "padrao" vale quando nunca foi mudada.
    opcao(nome, padrao) { const o = d().opcoes; return o && o[nome] !== undefined ? o[nome] : padrao; },
    definirOpcao(nome, valor) { (d().opcoes || (d().opcoes = {}))[nome] = valor; prog.salvar(); },

    // "Auto" descobriu que este aparelho precisa do perfil leve (src/game/qualidade.js)
    get aparelho() { return d().aparelho || null; },
    lembrarAparelho(a) { if (a) d().aparelho = a; else delete d().aparelho; prog.salvar(); },

    // ------------------------------------------------------------ garagem
    // preco = ficha.garagem.preco do tanque; preço 0 = já vem com o jogo (sempre possuído).
    get garagem() { return gar(); },
    possui(id, preco) { return preco === 0 || gar().possuidos.includes(id); },
    get tanqueSelecionado() { return gar().selecionado; },
    selecionar(id) { gar().selecionado = id; prog.salvar(); },
    // Gasta diamantes; devolve false (sem gastar nada) se não houver o bastante.
    gastar(n) {
      n = Math.max(0, Math.floor(n));
      if (d().diamantes < n) return false;
      d().diamantes -= n;
      return true;
    },
    // ------------------------------------------------------------ drones (v0.12.0)
    get droneSelecionado() { return drs().selecionado; },
    possuiDrone(id, preco) { return preco === 0 || id === droneIni || drs().possuidos.includes(id); },
    selecionarDrone(id) { if (!drs().possuidos.includes(id)) return false; drs().selecionado = id; prog.salvar(); return true; },
    comprarDrone(id, preco) {
      if (this.possuiDrone(id, preco) || !this.gastar(preco)) return false;
      drs().possuidos.push(id);
      prog.salvar();
      return true;
    },
    comprarTanque(id, preco) {
      if (this.possui(id, preco) || !this.gastar(preco)) return false;
      gar().possuidos.push(id);
      if (eqo && eqo.armas) gar().armas = validarArmas(gar().armas, gar().niveis, eqo, gar().possuidos);   // a arma dele entra junto, para todos (v13)
      prog.salvar();
      return true;
    },

    // v0.49.0: quantos diamantes voltaram das peças avulsas (a garagem conta uma vez).
    tomarDevolucao() { const n = d().devolvido || 0; if (n) { delete d().devolvido; prog.salvar(); } return n; },
    // Níveis das melhorias de um tanque ({ vida: 2, ... }), de um drone (pelo id) ou do drone
    // escolhido (id = null ou 'drone').
    niveis(id) {
      const g = gar();
      if (id === null || id === 'drone' || ehIdDrone(eqo, id)) {
        const n = drs().niveis, k = id === null || id === 'drone' ? drs().selecionado : id;
        return n[k] || (n[k] = {});
      }
      const n = g.niveis[id] || (g.niveis[id] = {});
      return armasDe(id) ? { ...n, dano: this.nivelArma(this.armaDe(id)) } : n;   // v11: "dano" = nível da arma equipada
    },
    // ------------------------------------------------------------ armas do tiro básico (v0.38.0)
    armasDe,                                         // ids que o tanque aceita, ou null (tanque sem escolha de arma)
    armaDe(id) { return armasDe(id) ? arm().escolhida[id] || armasDe(id)[0] : null; },
    possuiArma(arma) { return arm().possuidas.includes(arma); },
    // v0.41.0: o tanque que falta comprar para liberar a arma, ou null (já liberada, ou arma que se compra).
    trancaDaArma(arma) { return origemDe(arma) && !this.possuiArma(arma) ? origemDe(arma) : null; },
    nivelArma(arma) { return arm().niveis[arma] || 0; },
    // v0.38.1: nível de dano dos poderes = o da melhor arma que o jogador tem para este tanque.
    nivelPoderes(id) { return armasDe(id) ? Math.max(0, ...armasDe(id).filter((a) => this.possuiArma(a)).map((a) => this.nivelArma(a))) : this.niveis(id).dano || 0; },
    equiparArma(id, arma) {
      if (!armasDe(id) || !armasDe(id).includes(arma) || !this.possuiArma(arma)) return false;
      arm().escolhida[id] = arma;
      prog.salvar();
      return true;
    },
    // Compra e já equipa no tanque.
    comprarArma(id, arma, preco) {
      if (!armasDe(id) || !armasDe(id).includes(arma) || this.possuiArma(arma) || origemDe(arma) || !this.gastar(preco)) return false;
      arm().possuidas.push(arma);
      arm().escolhida[id] = arma;
      prog.salvar();
      return true;
    },
    // ------------------------------------------------------------ robô do jogador (v0.39.0)
    get visualRobo() { const r = d().robo; return r && r.visual ? r.visual : null; },
    temRobo(campo, id) { const o = opRobo && opRobo[campo] && opRobo[campo].find((q) => q.id === id); return !!o && (!o.preco || d().robo.comprados.includes(campo + '-' + id)); },
    // Usa uma opção grátis ou já comprada.
    usarRobo(campo, id) {
      if (!this.temRobo(campo, id)) return false;
      d().robo.visual[campo] = id;
      prog.salvar();
      return true;
    },
    // Guarda o visual que está na tela: só as partes que o jogador tem; as que estão só de prova ficam como estavam (v0.42.0).
    vestirRobo(v) {
      const V = d().robo.visual, antes = JSON.stringify(V);
      for (const c in COR_ITEM) if (this.temRobo(c, v[c])) { V[c] = v[c]; V[COR_ITEM[c]] = v[COR_ITEM[c]]; }
      if (JSON.stringify(V) !== antes) prog.salvar();
    },
    // Compra uma opção (o preço é o da ficha) e já põe no robô.
    comprarRobo(campo, id) {
      const o = opRobo && opRobo[campo] && opRobo[campo].find((q) => q.id === id);
      if (!o || this.temRobo(campo, id) || !this.gastar(o.preco)) return false;
      d().robo.comprados.push(campo + '-' + id);
      return this.usarRobo(campo, id);
    },
    // Sobe uma melhoria em 1 nível pagando "custo". maximo = número de níveis.
    melhorar(id, melhoria, custo, maximo) {
      const n = this.niveis(id), atual = n[melhoria] || 0;
      if (atual >= maximo || !this.gastar(custo)) return false;
      if (melhoria === 'dano' && armasDe(id)) arm().niveis[this.armaDe(id)] = atual + 1;   // v11: o nível é da arma
      else (armasDe(id) ? gar().niveis[id] : n)[melhoria] = atual + 1;
      prog.salvar();
      return true;
    },

    // "Apagar progresso": fases, diamantes, dicas, garagem e cenas vistas voltam ao zero;
    // os volumes e as opções ficam.
    apagar() {
      const vol = d().volumes, op = d().opcoes, ap = d().aparelho;
      prog.apagar();
      d().volumes = vol;
      if (op) d().opcoes = op;
      if (ap) d().aparelho = ap;
      return prog.salvar();
    }
  };
}
