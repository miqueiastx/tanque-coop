// Ponto de entrada: confere as fichas, cria tela, entrada e partida, e liga o laço.
import { arquivoLogo } from './engine/ui/componentes.js';
import { controleCaiu } from './game/controle-caiu.js';
import { escolherPerfil, aplicarQualidade, aplicarSeguro, lerSinais, lerPlaca, pareceXbox, criarVigiaQuadros, escalaDoPerfil, escalaEscolhida } from './game/qualidade.js';
import { criarDesempenho } from './game/desempenho.js';
import { arteDe } from './engine/arte-veiculo.js';
import { tem3d, achouXbox } from './engine/tem-3d.js';
import './engine/arte-tita-3d.js';
import './engine/arte-tita-novo.js';   // v0.13.0: registra o desenho 'tita' (robô com pernas; v0.14.4: design novo ou antigo)
import './engine/arte-tita-pintado.js';   // v0.15.0: Titã pintado (visual.modo 'pintado')
import './engine/arte-tanque-pintado.js';   // v0.16.0: tanques pintados (visual.modo 'pintado')
import './engine/arte-pelicano.js';   // v0.54.0: registra o desenho 'pelicano'
import './engine/arte-bomba.js';   // v0.27.0: registra o desenho 'bomba' (a Formiga)
import './engine/arte-voador.js';   // v0.29.0: registra o desenho 'voador' (o Mosquito)
import * as fichas from '../data/index.js';
import { criarTela } from './engine/tela.js';
import { toque } from './engine/toque.js';
import { criarDedos, trocarFichas, usarDedo } from './game/modo-toque.js';
import { criarEntrada } from './engine/entrada.js';
import { iniciarLoop } from './engine/loop.js';
import { Partida } from './game/partida.js';
import { validarFichas } from './game/validar.js';
import { criarAtivacao } from './game/ativacao.js';
import { criarSons } from './game/sons.js';
import { criarProgressoJogo } from './game/progresso-jogo.js';
import { configurarRobo, usarVisual, visualRobo, pedirFiguras, chaveVisual } from './engine/robo.js';
import { fotoDoVisual, lerFoto } from './engine/foto-titulo.js';
import { opcoesEquipamentos } from './game/equipar.js';
import { preCarregarCenario, imagem, segurarImagens, liberarImagens, comporImagens, esperarFonte } from './engine/imagens.js';
import { imagensDaTela, urlsDaTela } from './game/espera.js';
import { ESTADOS_MENU, ESCOLHAS_OPCOES } from './game/menus.js';
import { criarVigiaDesenho, vigiarTodos } from './engine/vigia-desenho.js';
import { vezLivre, usouVez } from './engine/vez.js';

// O carregador da página (index.html): etapa na tela, registro da abertura e modo seguro.
// Páginas de ferramentas que importam este arquivo não têm um: valem estes vazios.
const abertura = window.Abertura || { seguro: false, etapa() {}, dados() {}, quadro() { return true; }, perda() {}, voltou() {}, oferecerRecarregar() {}, recarregarSozinho() { return false; }, sinal() {}, versaoCerta() { return true; }, deProposito() {}, menu() {}, arriscada() {}, volta720: '', voltar720() {}, avisou720() {} };
// Arquivos de versões diferentes misturados (cache do navegador): atualiza tudo e abre de novo.
if (!abertura.versaoCerta(fichas.versao)) await new Promise(() => {});

vigiarTodos();
abertura.etapa('Letras do jogo');
// Espera a fonte do jogo (data/estilo.js) carregar, no máximo alguns segundos:
// o canvas não troca a fonte sozinho depois. Se falhar, usa a fonte reserva.
try {
  const f = fichas.estilo.fonte;
  await Promise.race([
    Promise.all([document.fonts.load(f.pesoTitulo + ' 64px ' + f.familia), document.fonts.load(f.peso + ' 64px ' + f.familia)]),
    new Promise((r) => setTimeout(r, 2500))
  ]);
} catch (e) { /* segue com a fonte reserva */ }
// A ilustração do título e o logo vêm primeiro (é a primeira tela); as outras imagens só saem depois que ela aparecer.
segurarImagens([fichas.historia.arquivos.quadros.titulo.arquivo, ...(fichas.ui.logo.imagens || []).map((l) => l.arquivo)]);
const TITULO = fichas.robo.titulo.arquivo, comFoto = fotoDoVisual();
if (!comFoto) imagem(TITULO);   // há foto do título com o robô do jogador? Espera saber qual é o visual, logo abaixo
let pinturasRobo = null;   // src/engine/robo-pinturas.js, só depois do título
const trazerPinturas = () => pinturasRobo || (pinturasRobo = import('./engine/robo-pinturas.js').then((m) => { m.configurarPinturas(fichas.robo, fichas.ajustes.escalaRender < 1); return m; }));
comporImagens((url, img) => (fichas.robo.pinturas[url] ? trazerPinturas().then((m) => m.montar(url, img)) : null));

abertura.etapa('Progresso salvo e qualidade');
// Qualidade (data/qualidade.js): escolhida ANTES de montar a tela, o áudio e a partida.
// "auto" = leve no Xbox. A opção fica no progresso salvo (fases, diamantes, dicas, volumes e
// opções), já migrado e conferido aqui. Sem localStorage, o jogo segue sem salvar.
const progresso = criarProgressoJogo(fichas.ordemFases || [], { tanqueInicial: fichas.partida.tanque, droneInicial: fichas.partida.drone, escolhas: ESCOLHAS_OPCOES,
  equipamentos: opcoesEquipamentos(fichas), robo: fichas.robo.opcoes });
configurarRobo(fichas.robo, () => fichas.ajustes.escalaRender); usarVisual(progresso.visualRobo || visualRobo());   // o robô do jogador: as figuras dele só são feitas depois do título
if (comFoto) { if (comFoto === chaveVisual(visualRobo())) esperarFonte(TITULO, Promise.race([lerFoto(), new Promise((r) => setTimeout(r, 1500))])); imagem(TITULO); }
const sinais = lerSinais(fichas.qualidade.auto);
if (pareceXbox(fichas.qualidade.auto, sinais)) achouXbox();   // v0.46.1: no Xbox, nada de 3D
const qualidade = escolherPerfil(fichas.qualidade, progresso.opcao('qualidade', fichas.qualidade.padroes.qualidade), sinais, progresso.aparelho);
// Resolução (v0.23.1): a opção vale por cima do perfil. "acima" = perfil Leve numa resolução maior que a dele:
// se o carregador viu 2 aberturas ruins seguidas nela, a opção já volta para 720p aqui, antes de montar a tela.
const cfgQ = fichas.qualidade, escalaBase = fichas.ajustes.escalaRender;
if (abertura.volta720 && progresso.opcao('resolucao', cfgQ.padroes.resolucao) === '1080p') progresso.definirOpcao('resolucao', cfgQ.resolucaoSegura.volta);
const acima = () => qualidade.perfil === 'leve' && fichas.ajustes.escalaRender > escalaDoPerfil(cfgQ, 'leve', escalaBase) + 1e-6;
function aplicarResolucao() {
  qualidade.resolucao = abertura.seguro ? 'auto' : progresso.opcao('resolucao', cfgQ.padroes.resolucao);
  fichas.ajustes.escalaRender = escalaEscolhida(cfgQ, qualidade.resolucao, qualidade.perfil, escalaBase);
  const r = fichas.ajustes.resolucao, e = fichas.ajustes.escalaRender;
  abertura.dados({ resolucao: Math.round(r.largura * e) + 'x' + Math.round(r.altura * e) + (qualidade.resolucao === 'auto' ? ' (do perfil)' : ' (escolhida nas Opções)') });
  abertura.arriscada(acima());
}
if (abertura.seguro) { qualidade.perfil = fichas.qualidade.seguro.perfil; qualidade.motivo = 'seguro'; aplicarSeguro(fichas); }
else aplicarQualidade(fichas, qualidade.perfil);
aplicarResolucao();
{ const l = arquivoLogo(fichas.ui, fichas.ui.titulo.logo.largura * fichas.ajustes.escalaRender); if (l) imagem(l); }   // só o logotipo do tamanho desta tela
window.tanqueCoopQualidade = qualidade;
abertura.dados({ perfil: qualidade.perfil, motivo: qualidade.motivo, placa: sinais.placa });
abertura.etapa('Montando a tela');
// Primeiro a tela inicial. O perfil alto adianta o resto das imagens logo depois do primeiro
// quadro; o leve pede cada uma só quando precisa dela (src/game/telas.js, aquecer).
function adiantarImagens(partida) {
  if (!fichas.ajustes.abertura.chefes) return;
  // v0.30.0: o cenário que só uma fase escondida usa não é baixado aqui: espera ela abrir
  const deFase = Object.values(fichas.fases), usa = (f, id) => { const p = fichas.mapas[f.mapa].paisagem; return p && p.cenario === id; };
  for (const id in fichas.cenarios) { const l = deFase.filter((f) => usa(f, id)); if (!l.length || l.some((f) => !f.escondida)) preCarregarCenario(fichas.cenarios[id]); }
  // Retratos da história (pequenos): usados nas cenas e na apresentação dos chefões.
  for (const id in fichas.historia.arquivos.retratos) imagem(fichas.historia.arquivos.retratos[id].arquivo);
  for (const id in fichas.garagem.vitrine.imagens) imagem(fichas.garagem.vitrine.imagens[id].arquivo);
  // Chefões desenhados por imagem: o atlas baixa já e é pré-renderizado (fúria, aura) ao chegar,
  // bem antes da luta. É só adiantamento: se falhar, avisa e o jogo abre assim mesmo.
  partida.artesChefes = {};
  for (const id in fichas.chefes) {
    try { if (fichas.chefes[id].visual && fichas.chefes[id].visual.imagem) (partida.artesChefes[id] = arteDe(fichas.chefes[id])).preparar(); }
    catch (e) { if (window.mostrarErro) window.mostrarErro('Chefe ' + id + ': ' + (e.stack || e)); }
  }
}

const canvas = document.getElementById('jogo');
if (pareceXbox(cfgQ.auto, sinais)) toque.proibir();   // o toque nunca liga no Xbox (v0.40.0)
const erros = validarFichas(fichas);
trocarFichas(fichas);
const tela = criarTela(canvas, fichas.ajustes, fichas.toque.tela);

if (erros.length) {
  abertura.quadro(true, tela.ctx);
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
  const sons = criarSons(fichas.audio, { semArquivos: abertura.seguro && fichas.qualidade.seguro.semArquivos, volumes: progresso.volumes, saida: progresso.opcao('saidaSom', fichas.audio.volumes.saidas[0]), aoErro: (m) => { console.error(m); if (window.mostrarErro) window.mostrarErro(m); } });
  abertura.etapa('Montando a partida');
  const partida = new Partida(fichas, tela, entrada, sons, progresso);
  partida.qualidade = qualidade;
  partida.sinais = sinais;
  criarDedos(partida);
  let tinhaControle = false;
  toque.aoMudar(() => {
    const caiu = tinhaControle && !toque.controle && toque.botoes; tinhaControle = toque.controle;
    if (!trocarFichas(fichas)) return;
    partida.hud.refazer(); usarDedo(partida); partida.toque.soltar();
    if (toque.controle || !toque.botoes) partida.pausar();   // ligou um controle no meio da partida (ou uma tecla, no notebook com toque)
    if (caiu) controleCaiu(partida, 0);   // o controle apagou: pausa com o aviso (v0.41.0)
  });
  // o que a Automática escolheria neste aparelho agora (v0.23.0: o texto das Opções mostra isto, não o perfil em uso)
  partida.perfilAutomatico = () => escolherPerfil(fichas.qualidade, 'auto', sinais, progresso.aparelho).perfil;
  // resolução que a "Automática" vai usar com a qualidade escolhida agora nas Opções
  partida.resolucaoAutomatica = () => {
    const op = progresso.opcao('qualidade', cfgQ.padroes.qualidade);
    return Math.round(fichas.ajustes.resolucao.altura * escalaDoPerfil(cfgQ, op === 'auto' ? partida.perfilAutomatico() : op, escalaBase)) + 'p';
  };
  partida.pareceXbox = () => pareceXbox(fichas.qualidade.auto, sinais);
  partida.reabrir = () => { abertura.deProposito(); location.reload(); };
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
    const ver = !cheia && !toque.ligado && (partida.estado === 'titulo' || partida.estado === 'inicio' || ESTADOS_MENU.includes(partida.estado));
    if (ver !== botaoVisivel) { botaoVisivel = ver; botao.style.display = ver ? '' : 'none'; }
    abertura.menu(partida.estado === 'titulo' || partida.estado === 'inicio' || ESTADOS_MENU.includes(partida.estado));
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
    aplicarResolucao();   // resolução escolhida à mão não muda no meio da partida
    partida.mudarPerfil();
  });
  // Alta escolhida à mão e a partida lenta: só avisa, uma vez por partida; a escolha é do jogador.
  const avisarLento = criarVigiaQuadros(fichas.qualidade.auto, () => partida.hud.dica(fichas.textos.avisoLento, fichas.qualidade.auto.tempoAviso));
  // Leve em 1080p e lenta: também só avisa (uma vez por partida) que dá para usar 720p.
  const avisar1080 = criarVigiaQuadros(fichas.qualidade.auto, () => partida.hud.dica(fichas.textos.avisoLento1080, fichas.qualidade.auto.tempoAviso));
  const f = fichas.ajustes.fisica;

  // PERDA DO DESENHO (v0.18.1): a placa de vídeo caiu. O jogo para, um aviso aparece fora do canvas
  // e, quando a imagem volta, tudo o que estava guardado é pintado de novo, aos poucos.
  const cfgPerda = fichas.ajustes.abertura.perda;
  let refazendo = null, desdePerda = 0, baixar = false;
  const vigia = criarVigiaDesenho({
    canvas, ctx: tela.ctx, cfg: cfgPerda, outros: () => partida.canvasGuardados(),
    aoPerder: (oque, quieto) => {
      desdePerda = performance.now(); refazendo = null;
      if (!quieto) partida.pausar();
      abertura.perda(oque);
      // v0.23.1: a imagem caiu com a Leve em 1080p: 720p já nesta volta (e nas próximas aberturas), com aviso no menu
      if (acima()) {
        progresso.definirOpcao('resolucao', cfgQ.resolucaoSegura.volta);
        aplicarResolucao(); abertura.voltar720('imagem'); baixar = true;
      }
      const n = desdePerda;
      setTimeout(() => { if (vigia.perdido && desdePerda === n) abertura.recarregarSozinho(); }, cfgPerda.recarregar * 1000);
    },
    aoVoltar: () => { if (baixar) { baixar = false; partida.trocarEscala(fichas.ajustes.escalaRender); } refazendo = partida.refazerDesenho(); abertura.voltou(false); },
    aoDesistir: () => abertura.oferecerRecarregar()
  });
  window.tanqueCoopVigia = vigia;
  // Refaz um lote por quadro; true enquanto falta.
  function refazer() {
    const ini = performance.now(), lote = fichas.ajustes.preparo.lote;
    let fim = false;
    while (!fim && performance.now() - ini < lote) fim = refazendo.next().done;
    if (fim) { refazendo = null; abertura.voltou(true); }
    return !fim;
  }
  // v0.30.0: ?fase=4 no endereço abre uma fase escondida assim que o jogador chega ao menu (só as escondidas)
  let faseDoEndereco = 'fase-' + new URLSearchParams(location.search).get('fase');
  if (!fichas.fases[faseDoEndereco] || !fichas.fases[faseDoEndereco].escondida) faseDoEndereco = null;
  // Depois do título: primeiro o que as próximas telas mostram; o resto do jogo só quando isso chegar.
  let logo = null, logoEm = 0;
  const chegouLogo = () => logo.every((r) => r.pronta || r.erro) || performance.now() - logoEm > fichas.ajustes.preparo.esperaImagens * 1000;
  let adiantou = false, pronto = false, ultimoSinal = 0, ultimaVistoria = 0;
  const nasceu = performance.now(), titulo = imagem(TITULO);
  abertura.etapa('Primeira imagem');
  let trabalho = 0;   // ms de JS em "atualização" desde o último quadro
  iniciarLoop({
    passo: f.passo,
    maxPassos: () => f.maxPassosPorQuadro,
    taxa: () => (partida.opcaoHistoria('taxa') === 30 ? 30 : 0),
    atualizar: (dt) => { if (vigia.perdido || refazendo) return; const t0 = performance.now(); partida.atualizar(dt); trabalho += performance.now() - t0; },
    desenhar: () => {
      if (vigia.perdido || (refazendo && refazer())) return;
      const t0 = performance.now();
      if (faseDoEndereco && partida.estado === 'menu') { const id = faseDoEndereco; faseDoEndereco = null; partida.jogar({ tipo: 'fase', id }); }
      ativacao.atualizar();
      if (ativacao.visivel) ativacao.desenhar(); else partida.desenhar();
      atualizarBotao();
      const agora = performance.now();
      if (toque.ligado) tela.pintarLados(agora);
      const iv = desempenho.quadro(agora, trabalho, agora - t0);
      const medindo = partida.estado === 'jogando' && !desempenho.lab.ligado && partida.opcaoHistoria('taxa') !== 30, naAlta = medindo && qualidade.perfil === 'alta';
      vigiar(iv, naAlta && qualidade.opcao === 'auto');
      avisarLento(iv, naAlta && qualidade.opcao === 'alta', partida.numeroPartida);
      avisar1080(iv, medindo && acima(), partida.numeroPartida);
      if (abertura.volta720 && partida.estado === 'menu' && !vigia.perdido) { partida.menus.avisar(fichas.textos.avisoVolta720[abertura.volta720], cfgQ.resolucaoSegura.tempoAviso); abertura.avisou720(); }
      trabalho = 0;
      tela.modoTela();
      desempenho.desenhar(tela.ctx, agora, tela.escala);
      // a tela de carregamento só sai depois de quadros de verdade (com a ilustração do título)
      if (!pronto) pronto = abertura.quadro(titulo.pronta || titulo.erro || agora - nasceu > fichas.ajustes.abertura.esperaTitulo * 1000, tela.ctx);
      else if (!logo) { logoEm = agora; logo = fichas.ajustes.abertura.chefes ? [...imagensDaTela(partida, 'inicio'), ...imagensDaTela(partida, 'fases')] : []; liberarImagens(urlsDaTela(logo)); }
      else if (!adiantou && chegouLogo()) { adiantou = true; liberarImagens(); adiantarImagens(partida); pedirFiguras(); partida.menus.garagem.trazerOficinaRobo(); desempenho.trazer(); }
      else if (tem3d && !sinais.placa && !abertura.seguro && partida.estado === 'menu' && partida.hud.telas.aquecido && vezLivre()) { usouVez(); lerPlaca(sinais); sinais.placa = sinais.placa || '?'; abertura.dados({ placa: sinais.placa }); if (pareceXbox(cfgQ.auto, sinais)) { toque.proibir(); achouXbox(); } }
      if (adiantou && agora - ultimaVistoria > 1000 && ['menu', 'fases', 'garagem', 'opcoes'].includes(partida.estado) && !(partida.estado === 'garagem' && partida.menus.garagem.modo === 'robo')) {
        ultimaVistoria = agora;
        trazerPinturas().then((m) => m.vistoriar(partida.estado === 'menu' || partida.estado === 'opcoes', (url) => partida.hud.telas.trocarQuadro(url), partida.estado === 'garagem')).catch(() => {});
      }
      if (agora - ultimoSinal > 5000) {
        ultimoSinal = agora;
        const m = partida.memoriaGraficos(), mu = sons.musica, ef = sons.efeitos;
        abertura.sinal(partida.estado, { canvas: m.canvas, imagens: m.imagens, audio: ((mu && mu.memoria) || 0) + ((ef && ef.memoriaArquivos) || 0) });
      }
    }
  });
}
