// ============================================================================
// PROGRESSO DO JOGO — o que é salvo entre uma visita e outra (localStorage,
// via src/engine/progresso.js): fases liberadas/concluídas, melhor pontuação e
// estrelas por fase, diamantes, dicas já vistas, volumes e a GARAGEM (tanques
// comprados, tanque escolhido e níveis das melhorias).
//
// Formato (versão 5):
//   { versao: 5,
//     fases: { 'fase-1': { concluida: true, melhorPontos: 5200, estrelas: 2 } },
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
//       drone: { energia: 1 } } }         // níveis das melhorias do drone (compartilhadas)
// Versão 1 (até a v0.3.x) guardava "moedas": a migração passa o saldo para
// "diamantes", sem perder nada. Versão 2 (v0.4 a v0.5.2) não tinha "garagem":
// a migração cria a garagem só com o tanque inicial, sem mexer no resto.
// Campos novos da v0.8.0 (cenasVistas, apresentacoesVistas, opcoes) não mudam a versão:
// saves antigos simplesmente não os têm e valem os padrões (data/historia/reproducao.js).
// Versão 3 (v0.6 a v0.10.1) não conferia os campos: a 4 é o mesmo formato, agora validado campo a
// campo a cada abertura (validarSave). Campo estragado volta ao padrão sozinho, sem derrubar o resto.
// Versão 5 (v0.10.3): a opção "apresentacaoChefe" (Entrada dos chefes) não existe mais e sai do save.
// Cenas e apresentações já marcadas como vistas continuam vistas; a migração não marca nenhuma.
// Para mudar o formato no futuro: suba VERSAO e escreva a conversão em migrar().
// ============================================================================
import { criarProgresso } from '../engine/progresso.js';

const CHAVE = 'tanqueCoop.progresso';
const CHAVE_VOLUMES_ANTIGA = 'tanqueCoop.volumes'; // até a v0.2.4 os volumes ficavam aqui
const VERSAO = 5;

// tanqueInicial: o tanque que todo jogador já tem (data/index.js, partida.tanque).
const garagemNova = (tanqueInicial) => ({ possuidos: [tanqueInicial], selecionado: tanqueInicial, niveis: {}, drone: {} });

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

// Confere o save inteiro, campo a campo. O que for inválido volta ao padrão; o resto fica como estava.
// escolhas = { opcao: [valores aceitos] }
export function validarSave(d, inicial, escolhas = {}) {
  const muito = Number.MAX_SAFE_INTEGER;
  d.diamantes = inteiro(d.diamantes, 0, muito, 0);
  const fases = {};
  if (ehObjeto(d.fases)) for (const id in d.fases) {
    const r = d.fases[id];
    if (ehObjeto(r)) fases[id] = { ...r, concluida: r.concluida === true, melhorPontos: inteiro(r.melhorPontos, 0, muito, 0), estrelas: inteiro(r.estrelas, 0, 3, 0) };
  }
  d.fases = fases;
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
  const possuidos = Array.isArray(g.possuidos) ? g.possuidos.filter((x, i, a) => typeof x === 'string' && a.indexOf(x) === i) : [];
  if (!possuidos.includes(inicial)) possuidos.unshift(inicial);
  const niveis = {};
  if (ehObjeto(g.niveis)) for (const id in g.niveis) niveis[id] = niveisValidos(g.niveis[id]);
  d.garagem = { possuidos, selecionado: possuidos.includes(g.selecionado) ? g.selecionado : inicial, niveis, drone: niveisValidos(g.drone) };
  return d;
}

// ordemFases: lista de ids de fase, na ordem em que liberam (data/index.js).
// opcoes.tanqueInicial: id do tanque que já vem na garagem (padrão 'tatu').
// opcoes.escolhas: { opcao: [valores aceitos] } (src/game/menus.js, ESCOLHAS_OPCOES).
export function criarProgressoJogo(ordemFases, opcoes = {}) {
  const inicial = opcoes.tanqueInicial || 'tatu';
  const padrao = () => ({ versao: VERSAO, fases: {}, diamantes: 0, dicasVistas: {}, dicasVezes: {}, volumes: null,
    garagem: garagemNova(inicial) });
  const prog = criarProgresso({
    chave: opcoes.chave || CHAVE,
    versao: VERSAO,
    padrao,
    validar: (d) => validarSave(d, inicial, opcoes.escolhas),
    // Formatos antigos -> atual.
    migrar(d, versao) {
      if (versao < 2) {
        const saldo = Number.isFinite(d.moedas) ? Math.max(0, Math.floor(d.moedas)) : 0;
        d.diamantes = (Number.isFinite(d.diamantes) ? d.diamantes : 0) + saldo;
        delete d.moedas;
      }
      if (versao < 3 && !d.garagem) d.garagem = garagemNova(inicial);
      if (versao < 5 && ehObjeto(d.opcoes)) delete d.opcoes.apresentacaoChefe;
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
    if (!g || !Array.isArray(g.possuidos) || typeof g.niveis !== 'object' || !g.niveis || typeof g.drone !== 'object' || !g.drone) {
      d().garagem = garagemNova(inicial);
    } else if (!g.possuidos.includes(g.selecionado)) g.selecionado = inicial;
    return d().garagem;
  };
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
    registrarPartida({ faseId, venceu, pontos, estrelas, diamantes }) {
      const dados = d();
      dados.diamantes += Math.max(0, Math.floor(diamantes || 0));
      const res = { recorde: false, novaLiberada: null };
      if (faseId) {
        const prox = this.proximaFase(faseId);
        const proxAntes = prox ? this.liberada(prox) : true;
        const r = dados.fases[faseId] || (dados.fases[faseId] = { concluida: false, melhorPontos: 0, estrelas: 0 });
        if (venceu) {
          r.concluida = true;
          if (pontos > r.melhorPontos) { r.melhorPontos = pontos; res.recorde = true; }
          r.estrelas = Math.max(r.estrelas, estrelas || 0);
        }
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
    comprarTanque(id, preco) {
      if (this.possui(id, preco) || !this.gastar(preco)) return false;
      gar().possuidos.push(id);
      prog.salvar();
      return true;
    },
    // Níveis das melhorias de um tanque ({ vida: 2, ... }) ou do drone (id = null).
    niveis(id) {
      const g = gar();
      if (id === null) return g.drone;
      return g.niveis[id] || (g.niveis[id] = {});
    },
    // Sobe uma melhoria em 1 nível pagando "custo". maximo = número de níveis.
    melhorar(id, melhoria, custo, maximo) {
      const n = this.niveis(id), atual = n[melhoria] || 0;
      if (atual >= maximo || !this.gastar(custo)) return false;
      n[melhoria] = atual + 1;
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
