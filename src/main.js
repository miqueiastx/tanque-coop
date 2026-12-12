// Ponto de entrada: confere as fichas, cria tela, entrada e partida, e liga o laço.
import * as fichas from '../data/index.js';
import { criarTela } from './engine/tela.js';
import { criarEntrada } from './engine/entrada.js';
import { iniciarLoop } from './engine/loop.js';
import { Partida } from './game/partida.js';
import { validarFichas } from './game/validar.js';
import { criarAtivacao } from './game/ativacao.js';
import { criarSons } from './game/sons.js';
import { criarProgressoJogo } from './game/progresso-jogo.js';

const canvas = document.getElementById('jogo');
const tela = criarTela(canvas, fichas.ajustes);
const erros = validarFichas(fichas);

if (erros.length) {
  console.error('Erros nas fichas:\n' + erros.join('\n'));
  const ctx = tela.ctx;
  tela.modoTela();
  ctx.fillStyle = '#20141a';
  ctx.fillRect(0, 0, tela.W, tela.H);
  ctx.fillStyle = '#ff8a80';
  ctx.font = 'bold 56px "Segoe UI", Arial, sans-serif';
  ctx.fillText(fichas.textos.erroFichas, 60, 100);
  ctx.fillStyle = '#ffffff';
  ctx.font = '32px "Segoe UI", Arial, sans-serif';
  erros.slice(0, 22).forEach((e, i) => ctx.fillText('• ' + e, 60, 180 + i * 40));
} else {
  const entrada = criarEntrada({ ...fichas.controles, vibracaoAtiva: fichas.ajustes.vibracao });
  // Progresso salvo (fases, moedas, dicas e volumes). Sem localStorage, o jogo segue sem salvar.
  const progresso = criarProgressoJogo(fichas.ordemFases || []);
  const sons = criarSons(fichas.audio, { volumes: progresso.volumes });
  const partida = new Partida(fichas, tela, entrada, sons, progresso);
  const botao = document.getElementById('telaCheia');
  botao.textContent = fichas.textos.telaCheia;
  botao.addEventListener('click', () => { tela.alternarTelaCheia(); botao.blur(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) partida.pausar(); });
  const ativacao = criarAtivacao(fichas.textos, entrada, partida, sons);
  window.tanqueCoop = partida; // acesso para depuração no console
  window.tanqueCoopAtivacao = ativacao;
  window.tanqueCoopSons = sons;
  window.tanqueCoopProgresso = progresso;
  const f = fichas.ajustes.fisica;
  iniciarLoop({
    passo: f.passo,
    maxPassos: f.maxPassosPorQuadro,
    atualizar: (dt) => partida.atualizar(dt),
    desenhar: () => { ativacao.atualizar(); partida.desenhar(); }
  });
}
