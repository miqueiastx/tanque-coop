// ============================================================================
// PROGRESSO DO JOGO — o que é salvo entre uma visita e outra (localStorage,
// via src/engine/progresso.js): fases liberadas/concluídas, melhor pontuação e
// estrelas por fase, diamantes, dicas já vistas e volumes.
//
// Formato (versão 2):
//   { versao: 2,
//     fases: { 'fase-1': { concluida: true, melhorPontos: 5200, estrelas: 2 } },
//     diamantes: 340,
//     dicasVistas: { especial: true },   // dica encerrada de vez
//     dicasVezes: { especial: 1 },       // em quantas partidas a dica já apareceu (v0.5.0)
//     volumes: { musica: 6, efeitos: 8 } }   // null = padrão de data/audio/volumes.js
// Versão 1 (até a v0.3.x) guardava "moedas": a migração passa o saldo para
// "diamantes", sem perder nada.
// Para mudar o formato no futuro: suba VERSAO e escreva a conversão em migrar().
// ============================================================================
import { criarProgresso } from '../engine/progresso.js';

const CHAVE = 'tanqueCoop.progresso';
const CHAVE_VOLUMES_ANTIGA = 'tanqueCoop.volumes'; // até a v0.2.4 os volumes ficavam aqui
const VERSAO = 2;

const padrao = () => ({ versao: VERSAO, fases: {}, diamantes: 0, dicasVistas: {}, dicasVezes: {}, volumes: null });

// ordemFases: lista de ids de fase, na ordem em que liberam (data/index.js).
export function criarProgressoJogo(ordemFases, opcoes = {}) {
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
      gravar: (v) => { d().volumes = { musica: v.musica, efeitos: v.efeitos }; prog.salvar(); }
    },

    // "Apagar progresso": fases, diamantes e dicas voltam ao zero; os volumes ficam.
    apagar() {
      const vol = d().volumes;
      prog.apagar();
      d().volumes = vol;
      return prog.salvar();
    }
  };
}
