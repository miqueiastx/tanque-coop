// ============================================================================
// PROGRESSO DO JOGO — o que é salvo entre uma visita e outra (localStorage,
// via src/engine/progresso.js): fases liberadas/concluídas, melhor pontuação e
// estrelas por fase, diamantes, dicas já vistas, volumes e a GARAGEM (tanques
// comprados, tanque escolhido e níveis das melhorias).
//
// Formato (versão 3):
//   { versao: 3,
//     fases: { 'fase-1': { concluida: true, melhorPontos: 5200, estrelas: 2 } },
//     diamantes: 340,
//     dicasVistas: { especial: true },   // dica encerrada de vez
//     dicasVezes: { especial: 1 },       // em quantas partidas a dica já apareceu (v0.5.0)
//     volumes: { musica: 6, efeitos: 8, vozes: 9 },  // null = padrão de data/audio/volumes.js
//     cenasVistas: { abertura: true },   // cenas da história já vistas (v0.8.0)
//     apresentacoesVistas: { colosso: true },  // apresentação do chefe já vista (v0.8.0)
//     opcoes: { legendas: true, apresentacaoChefe: 'primeira' },  // Opções (v0.8.0)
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
// Para mudar o formato no futuro: suba VERSAO e escreva a conversão em migrar().
// ============================================================================
import { criarProgresso } from '../engine/progresso.js';

const CHAVE = 'tanqueCoop.progresso';
const CHAVE_VOLUMES_ANTIGA = 'tanqueCoop.volumes'; // até a v0.2.4 os volumes ficavam aqui
const VERSAO = 3;

// tanqueInicial: o tanque que todo jogador já tem (data/index.js, partida.tanque).
const garagemNova = (tanqueInicial) => ({ possuidos: [tanqueInicial], selecionado: tanqueInicial, niveis: {}, drone: {} });

// ordemFases: lista de ids de fase, na ordem em que liberam (data/index.js).
// opcoes.tanqueInicial: id do tanque que já vem na garagem (padrão 'tatu').
export function criarProgressoJogo(ordemFases, opcoes = {}) {
  const inicial = opcoes.tanqueInicial || 'tatu';
  const padrao = () => ({ versao: VERSAO, fases: {}, diamantes: 0, dicasVistas: {}, dicasVezes: {}, volumes: null,
    garagem: garagemNova(inicial) });
  const prog = criarProgresso({
    chave: opcoes.chave || CHAVE,
    versao: VERSAO,
    padrao,
    // Formatos antigos -> atual.
    migrar(d, versao) {
      if (versao < 2) {
        const saldo = Number.isFinite(d.moedas) ? Math.max(0, Math.floor(d.moedas)) : 0;
        d.diamantes = (Number.isFinite(d.diamantes) ? d.diamantes : 0) + saldo;
        delete d.moedas;
      }
      if (versao < 3) d.garagem = garagemNova(inicial);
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
    // Opções (legendas, apresentação dos chefes): "padrao" vale quando nunca foi mudada.
    opcao(nome, padrao) { const o = d().opcoes; return o && o[nome] !== undefined ? o[nome] : padrao; },
    definirOpcao(nome, valor) { (d().opcoes || (d().opcoes = {}))[nome] = valor; prog.salvar(); },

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
      const vol = d().volumes, op = d().opcoes;
      prog.apagar();
      d().volumes = vol;
      if (op) d().opcoes = op;
      return prog.salvar();
    }
  };
}
