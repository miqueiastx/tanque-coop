// Ponto de entrada: confere as fichas, cria tela, entrada e partida, e liga o laço.
import { escolherPerfil, aplicarQualidade, lerSinais, criarVigiaQuadros } from './game/qualidade.js';
import { criarDesempenho } from './game/desempenho.js';
import { arteDe } from './engine/arte-veiculo.js';
import './engine/arte-tita-novo.js';   // v0.13.0: registra o desenho 'tita' (robô com pernas; v0.14.4: design novo ou antigo)
import './engine/arte-tita-pintado.js';   // v0.15.0: Titã pintado (visual.modo 'pintado')
import './engine/arte-tanque-pintado.js';   // v0.16.0: tanques pintados (visual.modo 'pintado')
import * as fichas from '../data/index.js';
import { criarTela } from './engine/tela.js';
import { criarEntrada } from './engine/entrada.js';
import { iniciarLoop } from './engine/loop.js';
import { Partida } from './game/partida.js';
import { validarFichas } from './game/validar.js';
import { criarAtivacao } from './game/ativacao.js';
import { criarSons } from './game/sons.js';
import { criarProgressoJogo } from './game/progresso-jogo.js';
import { opcoesEquipamentos } from './game/equipar.js';
import { preCarregarCenario, imagem } from './engine/imagens.js';
import { ESTADOS_MENU, ESCOLHAS_OPCOES } from './game/menus.js';

// Espera a fonte do jogo (data/estilo.js) carregar, no máximo alguns segundos:
// o canvas não troca a fonte sozinho depois. Se falhar, usa a fonte reserva.
try {
  const f = fichas.estilo.fonte;
  await Promise.race([
    Promise.all([document.fonts.load(f.pesoTitulo + ' 64px ' + f.familia), document.fonts.load(f.peso + ' 64px ' + f.familia)]),
    new Promise((r) => setTimeout(r, 2500))
  ]);
} catch (e) { /* segue com a fonte reserva */ }
// A ilustração do título vem primeiro (é a primeira tela), depois a Aurora e as vitrines.
imagem(fichas.historia.arquivos.quadros.titulo.arquivo);
for (const l of fichas.ui.logo.imagens || []) imagem(l.arquivo);
// Imagens dos cenários começam a baixar já (são pequenas; o jogo não espera).
for (const id in fichas.cenarios) preCarregarCenario(fichas.cenarios[id]);
// Retratos da história (pequenos): usados nas cenas e na apresentação dos chefões.
for (const id in fichas.historia.arquivos.retratos) imagem(fichas.historia.arquivos.retratos[id].arquivo);
for (const id in fichas.garagem.vitrine.imagens) imagem(fichas.garagem.vitrine.imagens[id].arquivo);
// Chefões desenhados por imagem: o atlas baixa já e é pré-renderizado (fúria, aura) ao chegar,
// bem antes da luta. É só adiantamento: se falhar, avisa e o jogo abre assim mesmo.
for (const id in fichas.chefes) {
  try { if (fichas.chefes[id].visual && fichas.chefes[id].visual.imagem) arteDe(fichas.chefes[id]).preparar(); }
  catch (e) { if (window.mostrarErro) window.mostrarErro('Chefe ' + id + ': ' + (e.stack || e)); }
}

// Qualidade (data/qualidade.js): escolhida ANTES de montar a tela, o áudio e a partida.
// "auto" = leve no Xbox. A opção fica no progresso salvo (fases, diamantes, dicas, volumes e
// opções), já migrado e conferido aqui. Sem localStorage, o jogo segue sem salvar.
const progresso = criarProgressoJogo(fichas.ordemFases || [], { tanqueInicial: fichas.partida.tanque, droneInicial: fichas.partida.drone, escolhas: ESCOLHAS_OPCOES,
  equipamentos: opcoesEquipamentos(fichas) });
const sinais = lerSinais();
const qualidade = escolherPerfil(fichas.qualidade, progresso.opcao('qualidade', fichas.qualidade.padroes.qualidade), sinais, progresso.aparelho);
aplicarQualidade(fichas, qualidade.perfil);
window.tanqueCoopQualidade = qualidade;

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
  // Fala que não tocou em nenhum formato: aparece na faixa de erros (index.html) para dar para fotografar.
  const sons = criarSons(fichas.audio, { volumes: progresso.volumes, saida: progresso.opcao('saidaSom', fichas.audio.volumes.saidas[0]), aoErro: (m) => { console.error(m); if (window.mostrarErro) window.mostrarErro(m); } });
  const partida = new Partida(fichas, tela, entrada, sons, progresso);
  partida.qualidade = qualidade;
  partida.sinais = sinais;
  partida.reabrir = () => location.reload();
  const botao = document.getElementById('telaCheia');
  botao.textContent = fichas.textos.telaCheia;
  botao.addEventListener('click', () => { tela.alternarTelaCheia(); botao.blur(); });
  // O botão só aparece na tela de entrada e nos menus, e fora da tela cheia. "Tela cheia" vale tanto a do
  // jogo (fullscreenElement) quanto a do navegador (no Edge do Xbox, botão View):
  // nesse caso a janela fica do tamanho da tela.
  let botaoVisivel = true;
  const atualizarBotao = () => {
    const cheia = !!(document.fullscreenElement || document.webkitFullscreenElement) ||
      (window.innerWidth >= screen.width - 2 && window.innerHeight >= screen.height - 2);
    const ver = !cheia && (partida.estado === 'titulo' || partida.estado === 'inicio' || ESTADOS_MENU.includes(partida.estado));
    if (ver !== botaoVisivel) { botaoVisivel = ver; botao.style.display = ver ? '' : 'none'; }
  };
  document.addEventListener('visibilitychange', () => { if (document.hidden) partida.pausar(); });
  const ativacao = criarAtivacao(fichas.textos, entrada, partida, sons, tela);
  window.tanqueCoop = partida; // acesso para depuração no console
  window.tanqueCoopAtivacao = ativacao;
  window.tanqueCoopSons = sons;
  window.tanqueCoopProgresso = progresso;
  // Medidor de desempenho (Opções > Mostrar desempenho; data/qualidade.js)
  const desempenho = criarDesempenho(fichas, partida, entrada);
  partida.desempenho = desempenho;
  window.tanqueCoopDesempenho = desempenho;
  // "Auto" com o jogo lento: desce para o perfil leve na hora e lembra para a próxima vez.
  const vigiar = criarVigiaQuadros(fichas.qualidade.auto, () => {
    progresso.lembrarAparelho({ leve: true, motivo: 'quadros' });
    qualidade.perfil = 'leve'; qualidade.motivo = 'quadros';
    aplicarQualidade(fichas, 'leve');
    partida.mudarPerfil();
  });
  const f = fichas.ajustes.fisica;
  let trabalho = 0;   // ms de JS em "atualização" desde o último quadro
  iniciarLoop({
    passo: f.passo,
    maxPassos: () => f.maxPassosPorQuadro,
    taxa: () => (partida.opcaoHistoria('taxa') === 30 ? 30 : 0),
    atualizar: (dt) => { const t0 = performance.now(); partida.atualizar(dt); trabalho += performance.now() - t0; },
    desenhar: () => {
      const t0 = performance.now();
      ativacao.atualizar();
      if (ativacao.visivel) ativacao.desenhar(); else partida.desenhar();
      atualizarBotao();
      const agora = performance.now();
      const iv = desempenho.quadro(agora, trabalho, agora - t0);
      vigiar(iv, qualidade.opcao === 'auto' && qualidade.perfil === 'alta' && partida.estado === 'jogando' && !desempenho.lab.ligado && partida.opcaoHistoria('taxa') !== 30);
      trabalho = 0;
      tela.modoTela();
      desempenho.desenhar(tela.ctx, agora, tela.escala);
    }
  });
}
