// ============================================================================
// PARTIDA — junta motor + fichas: estados (entrada, menus, jogando, pausa,
// fim/vitória), fase ou modo sem fim em jogo, controle dos dois jogadores,
// tiros, explosões, pontos, diamantes, ondas e torres.
// ============================================================================
import { toque } from '../engine/toque.js';
import { Espera } from './espera.js';
import { Agua } from './agua.js';
import { ToqueMenus } from './toque-menus.js';
import { ToquePartida } from './toque-partida.js';
import { configurarArteImagem, chefesAntigos } from '../engine/arte-imagem.js';
import { criarMundo, criarChao, planck } from '../engine/fisica.js';
import { gerarTerreno } from '../engine/terreno.js';
import { Camera } from '../engine/camera.js';
import { arteDe, configurarArte, tanquesPorCodigo } from '../engine/arte-veiculo.js';
import { configurarRodagem } from '../engine/rodagem.js';
import { dronesPorCodigo } from '../engine/arte-drones.js';
import { torresPorCodigo } from '../engine/arte-torre-pintada.js';
import { apoioPorCodigo } from '../engine/arte-aereo-pintado.js';
import { titaComPecas, titaPorCodigo } from '../engine/arte-tita.js';
import { Filme, soltarDoFilme } from './filme.js';
import { FilmeAtores } from './filme-atores.js';
import { prepararViagem, abrirFolha, pedirRobo, soltarViagem, viagemPronta, memoriaViagem, TelaViagem } from './viagem.js';
import { preaquecer, passosPreaquecer, passosAquecerCena, passosImagens, idsDaPartida } from './preaquecer.js';
import { limparGraficos } from '../engine/graficos.js';
import { canvasAtlas } from '../engine/atlas.js';
import { vezLivre, usouVez, configurarVez } from '../engine/vez.js';
import { tudoLigado } from './laboratorio.js';
import { Cenario } from '../engine/cenario.js';
import { Particulas, FUMACA, FOGO, FAISCA, BRASA, ESCURA } from '../engine/particulas.js';
import { configurarEfeitos, corNeutra } from '../engine/figuras-efeitos.js';
import { Projeteis } from '../engine/projeteis.js';
import { Destrocos, ROBO } from '../engine/destrocos.js';
import { pausarObras, obrasPausadas, garagemAberta } from '../engine/robo-obra.js';
import { OlharRobo } from './olhar-robo.js';
import { Veiculo } from '../engine/veiculo.js';
import { criarVeiculo, criarSuporte } from '../engine/aeronave.js';
import { Netuno } from './netuno.js';
import { Chefe } from '../engine/chefe.js';
import { AvisosSolo } from '../engine/avisos.js';
import { Habilidades, tocandoAlgo } from '../engine/habilidades.js';
import { ApoioAereo } from '../engine/apoio.js';
import { Minas } from '../engine/minas.js';
import { Torre } from '../engine/torre.js';
import { aplicarModificador, multiplicador, temEfeito } from '../engine/modificadores.js';
import { faixaPoder, multPoderes } from '../engine/melhorias.js';
import { montar as montarEquipado, poderTotal } from './equipar.js';
import { grausParaRad, aleatorioEntre, normalizarAngulo, formatar, limitar } from '../engine/matematica.js';
import { ControleOndas } from './ondas.js';
import { aplicar as aplicarBotoes, rotular } from './botoes.js';
import { AreaTeste } from './area-teste.js';
import { ControleBonus } from './bonus.js';
import { BaseDefesa } from '../engine/base-defesa.js';
import { imagem, soltarImagens, memoriaImagens, liberarImagens } from '../engine/imagens.js';
import { AjudaJ2 } from './ajuda-j2.js';
import { controlarInimigo, controlarDroneAutomatico, anguloBalistico } from './ia.js';
import { Hud } from './hud.js';
import { Guia } from './guia.js';
import { Menus, ESTADOS_MENU } from './menus.js';
import { enquadrarNoToque, alturaNoToque } from './camera-toque.js';
import { vigiarControles, atualizarControleCaiu } from './controle-caiu.js';
import { sonsMudos } from './sons.js';
import { TECLADO } from '../engine/entrada.js';
import { ReprodutorCena } from '../engine/cenas.js';
import { ApresentacaoChefe } from '../engine/apresentacao.js';
import { configurarEfeitosAtivos, marcarAlvo, respingo, atualizarPocas, protecao, faiscasProtecao,
  quedaMola, acaoDrone, atualizarCarga, desenharMarcasVeiculo, desenharMola, desenharPocas } from './efeitos-ativos.js';
import { EfeitosTita } from './efeitos-tita.js';
import { MiniAbelhas, configurarMiniAbelhas } from './mini-abelhas.js';
import { ArmasTanque } from './armas-tanque.js';
import { Raios } from './raio.js';
import { Apagao, pintar as pintarInimigo } from './apagao.js';
import { Voadores } from './voadores.js';
import { Tentaculos } from './tentaculos.js';
import { LutaArara } from './arara.js';
import { LutaTubarao } from './tubarao.js';
import { ChefeVoador } from '../engine/chefe-voador.js';
import { ChefeTubarao } from '../engine/chefe-tubarao.js';
import { borraoDasAsas } from '../engine/arte-voador.js';

export const EQUIPE_JOGADOR = 0;
export const EQUIPE_INIMIGA = 1;
const tmp = { x: 0, y: 0 };
const som = (obj, chave) => (obj && obj.sons ? obj.sons[chave] : undefined);

const ARTE_SEM_EFEITOS = { tinta: false, aura: false };
// Controle sem nada apertado (teste automático de desempenho: tanque e drone parados).
const CONTROLE_SOLTO = { mover: 0, miraX: 0, miraY: 0, miraLivreX: 0, miraLivreY: 0, girarMira: 0, seg: {}, apertou: {} };

const NA_LUTA = ['jogando', 'pausa', 'apresentacao', 'vitoria', 'fim'];
export class Partida {
  constructor(fichas, tela, entrada, sons, progresso) {
    this.f = fichas;
    this.progresso = progresso || null;  // progresso salvo (src/game/progresso-jogo.js)
    this.sons = sons || sonsMudos;
    this.menu = { indice: 0 };
    this.botoesAntes = 0;
    this.modsAntes = [];
    this.tela = tela;
    this.entrada = entrada;
    this.aquecidos = new Set();  // o que preaquecer.js já deixou pronto
    this.preparo = null;         // trabalho espalhado em quadros antes de a partida começar (jogar)
    this.mapa = null;            // definidos por configurar() (fase ou modo sem fim)
    this.modo = null;
    this.fase = null;
    this.camera = new Camera(fichas.ajustes.camera, tela.larga, tela.H);
    this.dedos = new ToqueMenus(this); this.toque = new ToquePartida(this);   // botões na tela do celular (v0.40.0)
    // Desenho em partes dos veículos: peças pré-renderizadas no zoom normal da câmera.
    this.configurarPecas();
    const lim = fichas.ajustes.limites;
    this.particulas = new Particulas(lim.particulas, lim.aneis, fichas.efeitos, lim.explosoes);
    this.projeteis = new Projeteis(lim.projeteis);
    this.destrocos = new Destrocos(lim.pecas);     // peças que voam (data/destruicao.js)
    this.destrocos.corFumaca = fichas.destruicao.corFumaca;
    this.projeteis.particulas = this.particulas;   // rastros de fumaça dos mísseis
    this.avisos = new AvisosSolo(lim.avisos);
    this.hud = new Hud(fichas.textos, fichas.controles, fichas.ajustes.hud, fichas.estilo, fichas);
    this.olharRobo = new OlharRobo(fichas.robo.olhar);   // o robô se vira e sorri (v0.42.0)
    this.guia = new Guia(fichas);          // balões da Aurora (data/ui.js, aurora)
    this.hud.mudarEscala(tela.escala);
    configurarVez(fichas.ajustes.abertura.respiro);
    this.pintar = tudoLigado();   // grupos de pintura (o modo laboratório desliga um a um)
    this.qualidade = { perfil: 'alta', opcao: 'auto', motivo: 'padrao' };   // main.js troca pelo escolhido
    this.sinais = { userAgent: '', plataforma: '', placa: '' };
    this.usarGraficos();
    this.menus = new Menus();
    this.torres = [];
    this.alvos = [];             // inimigos + torres vivos (mísseis, helicóptero, mira do drone)
    this.flutuantes = [];        // "+N" de diamantes voando para o contador
    this.diamantesPartida = 0;
    this.resultado = null;       // tela de resultado (fim da partida)
    this.impactar = (arma, x, y, eq, mult, alvo) => this.explodir(arma, x, y, eq, mult, alvo);
    this.aoAparecerAviso = (a) => this.sons.tocar(a.som, a.x);
    // O que um chefão pode fazer no mundo (o motor do chefe não conhece a partida).
    const self = this;
    this.acoesChefe = {
      get gravidade() { return self.mapa.gravidade; },
      alturaEm: (x) => this.terreno.alturaEm(x),
      agora: () => this.tempo,
      disparar: (arma, x, y, vx, vy, mult) => this.projeteis.disparar(arma, x, y, vx, vy, EQUIPE_INIMIGA, mult),
      efeitoDisparo: (x, y, ang, arma) => this.efeitoDisparo(x, y, ang, arma),
      aviso: (x, y, raio, ini, fim, cor, som) => this.avisos.adicionar(x, y, raio, ini, fim, cor, som),
      invocar: (tipo, x) => this.invocarInimigo(tipo, x),
      som: (id, x) => this.sons.tocar(id, x),
      mudouEstagio: (def, c) => this.chefeMudouEstagio(def, c)
    };

    // O que uma habilidade do tanque pode fazer no mundo (src/engine/habilidades.js).
    this.alvosTela = [];
    this.alturaChao = (x) => this.terreno.alturaEm(x);
    this.acoesHab = {
      arma: (id) => this.f.armas[id],
      disparar: (arma, x, y, vx, vy, mult, alvo, curva) => {
        this.projeteis.disparar(arma, x, y, vx, vy, EQUIPE_JOGADOR, mult, alvo, curva);
        this.efeitoDisparo(x, y, Math.atan2(vy, vx), arma);
      },
      alvoNoCone: (x, y, ang, cone, alcance) => this.alvoNoCone(x, y, ang, cone, alcance),
      desimpedir: (v, p) => this.desimpedir(v, p),
      alvosNaTela: (lista) => this.alvosNaTela(lista),
      chamarApoio: (def, v) => this.chamarApoio(def, v),
      som: (id, x) => this.sons.tocar(id, x),
      rastro: (x, y, vx, vy, cor) => this.particulas.emitir(x, y + aleatorioEntre(-0.3, 0.3),
        vx + aleatorioEntre(-1, 1), vy + aleatorioEntre(-1, 1), 0.35, 0.22, cor, 0),
      efeitoImpulso: (v, def, dir, k, comecou) => this.efeitoImpulso(v, def, dir, k, comecou),
      soltarMina: (v, def) => this.soltarMina(v, def),
      contatoInvestida: (v, def, atingidos) => this.contatoInvestida(v, def, atingidos),
      // v0.11.2: Mola Maluca e Guarda-chuva de Aço (src/game/efeitos-ativos.js)
      get gravidade() { return self.mapa.gravidade; },
      protecao: (v, def) => protecao(this, v, def),
      quedaMola: (v, def, queda) => quedaMola(this, v, def, queda, EQUIPE_JOGADOR),
      // v0.13.0 (Robô Titã): Soco-Foguete, Chuva de Mísseis e o teto do Pulo a Jato
      soco: (v, def) => this.tita.soco(this, v, def),
      chuvaMisseis: (v, def) => this.tita.chuvaMisseis(this, v, def),
      tetoPulo: (v, def) => this.tetoPulo(v, def),
      netuno: (v, def) => this.netuno.usar(this, v, def)
    };
    this.tita = new EfeitosTita();
    this.netuno = new Netuno();   // v0.54.0
    this.ajudaJ2 = new AjudaJ2();     // v0.56.0
    this.agua = new Agua();           // v0.55.0: fases debaixo d'água
    this.voadores = new Voadores();
    // v0.36.0: lutas especiais de chefe (mesma forma: src/game/luta-chefe.js); surgirChefe escolhe pela ficha
    this.lutas = { tentaculos: new Tentaculos(), voo: new LutaArara(), tubarao: new LutaTubarao() };
    this.luta = this.lutas.tentaculos;
    // v0.14.2: a ilustração da Base Esperança (fase bônus) começa a baixar já na abertura do jogo
    // (v0.18.1: no perfil leve, só ao entrar na fase bônus)
    if (fichas.ajustes.abertura.chefes) for (const k in fichas.bases || {}) { const im = fichas.bases[k].imagem; if (im) for (const e of im.estagios) imagem(im.vistas[e.vista].arquivo); }
    this.pocas = [];             // poças de chiclete no chão (v0.11.2)
    configurarEfeitosAtivos(fichas.estilo);
    this.raios = new Raios(); this.apagao = new Apagao();   // Vaga-lume (v0.37.0)
    this.armasTanque = new ArmasTanque();   // gatilho, metralhadora giratória e canhão de raio (v0.38.0)
    this.abelhas = new MiniAbelhas();   // mini-abelhas do drone Abelha e do Enxame (v0.12.0)
    configurarMiniAbelhas(fichas.estilo, Object.values(fichas.suportes).find((s) => s.aparencia.miniAbelha));
    // Minas do jogador no chão (habilidade 'mina').
    this.minas = new Minas();
    this.acoesMinas = {
      explodir: (arma, x, y, mult) => this.explodir(arma, x, y, EQUIPE_JOGADOR, mult),
      arma: (id) => this.f.armas[id],
      som: (id, x) => this.sons.tocar(id, x),
      poeira: (x, y) => this.particulas.anel(x, y + 0.2, 0.8, '#ffd23f')
    };

    // O que um objeto do cenário pode fazer ao ser destruído (src/engine/objetos-destrutiveis.js).
    // v0.19.0: o que a base pede à partida quando troca de estágio
    this.efeitosBase = {
      tremer: (q) => this.camera.tremer(q),
      som: (id, x) => this.sons.tocar(id, x),
      destroco: (fig, x, y, ang, sx, vx, vy, giro, o) => this.destrocos.soltar(fig, x, y, ang, sx, vx, vy, giro, o)
    };
    this.acoesObjetos = {
      lancar: (caco, cx, cy, cfg) => this.lancarPeca(caco, cx, cy, cfg, false, 0),
      som: (id, x) => { if (id) this.sons.tocar(id, x); },
      diamantes: (n, x, y) => this.ganharDiamantes(this.diamantesDe({ diamantes: n }), x, y),   // coletas: x multiplicador da fase
      // v0.30.0: bola de fogo sem dano (barril da ponte)
      fogo: (x, y, d) => { this.particulas.explosao(x, y, d, d.raio); if (d.som) this.sons.tocar(d.som, x); },
      // nuvem de poeira/folhas/neve na área do objeto
      poeira: (x, y, w, h, cores, n) => {
        n = Math.ceil(n * this.particulas.densidade);
        for (let i = 0; i < n; i++) {
          const px = x + aleatorioEntre(-0.5, 0.5) * w, py = y + Math.random() * h, nuvem = i % 3 === 0;
          this.particulas.emitir(px, py, (px - x) * 1.6 + aleatorioEntre(-1, 1), nuvem ? aleatorioEntre(0.4, 1.4) : aleatorioEntre(1, 5),
            nuvem ? aleatorioEntre(0.8, 1.5) : aleatorioEntre(0.5, 1), nuvem ? aleatorioEntre(0.45, 0.8) : aleatorioEntre(0.08, 0.2),
            cores[i % cores.length], nuvem ? 0.3 : -9, nuvem ? FUMACA : 0);
        }
      }
    };

    aplicarBotoes(this);           // botões do jeito do jogador (v0.53.0)
    this.estado = 'titulo';
    this.tempo = 0;
    this.proximaBomba = 0;          // quando a próxima explosão de inimigo-bomba pode acontecer (explodirBomba)
    this.droneManual = false;
    // Cenário de fundo da tela de entrada e dos menus: a primeira fase (ou o modo sem fim).
    this.configurar(fichas.ordemFases && fichas.ordemFases.length
      ? { tipo: 'fase', id: fichas.ordemFases[0] } : { tipo: 'semFim' }, true);
  }

  // v0.30.0: fase escondida (campo "escondida" da ficha): nada dela entra no progresso salvo.
  // v0.32.0: idem para a partida do laboratório que começa direto no chefe (jogar com direto: true).
  // v0.33.0: e para rever um filme (jogar com rever: id da cena).
  get faseEscondida() { return !!(this.fase && (this.fase.escondida || this.selecao.direto || this.selecao.rever)); }
  // O progresso para GRAVAR coisas da partida (null na fase escondida). Para ler opções: this.progresso.
  get registro() { return this.faseEscondida || this.treino ? null : this.progresso; }

  novoCenario() {
    this.cenario = new Cenario(this.mapa, this.terreno, this.tela, { cenarios: this.f.cenarios, estilo: this.f.estilo, ppm: this.camera.ppmBase, destruicao: this.f.destruicao });
  }

  // Troca a resolução interna com o jogo rodando (modo laboratório): tudo que é
  // pré-desenhado no tamanho da tela é refeito.
  mudarResolucao(escala) {
    if (Math.abs(escala - this.tela.escala) < 1e-6) return;
    this.tela.definirEscala(escala);
    this.configurarPecas();
    this.esquecerDesenhos();
    preaquecer(this, EQUIPE_INIMIGA);
  }

  // Volta de resolução depois de perder a imagem (main.js): só troca o tamanho; refazerDesenho() repinta tudo.
  trocarEscala(escala) { this.tela.definirEscala(escala); this.configurarPecas(); }

  // Joga fora TODO desenho guardado (resolução nova, ou a placa de vídeo perdeu tudo): cada um
  // é pintado de novo quando for usado. Quem guarda canvas num módulo avisa em engine/graficos.js.
  esquecerDesenhos() {
    limparGraficos();
    this.projeteis.pecas.clear();
    this.destrocos.limpar();          // peças no ar apontam para os desenhos antigos
    this.hud.mudarEscala(this.tela.escala);
    this.hud.telas.soltarTudo();
    this.menus.garagem.canvasLuz = null; this.menus.garagem.oficina2d.guarda.clear(); if (this.menus.garagem.oficina3d) this.menus.garagem.oficina3d.guarda.clear();
    if (this.cena) { this.cena.pecasRetrato = null; if (this.cena.telas) this.cena.telas.clear(); }   // v0.34.0: as telas prontas de um filme também
    this.foto = null; this.fotoPronta = false;
    if (this.treino) this.ondas.esquecerDesenhos();
    const antes = this.cenario;
    this.novoCenario();
    this.cenario.destrutiveis.herdar(antes.destrutiveis);
    this.aquecidos.clear();
    this.passosAdiantados = null; this.adiantado = false;
  }

  // v0.18.1: a placa de vídeo voltou depois de perder o desenho. Devolve um gerador que refaz
  // aos poucos o que a partida usa (main.js roda um pedaço por quadro, com o jogo parado).
  refazerDesenho() {
    this.esquecerDesenhos();
    const naFase = this.estado !== 'preparando' && !this.hud.telas.telaPropria(this);
    if (this.preparo) this.preparo.passos = this.passosJogar();
    return naFase ? this.passosPreparo() : [][Symbol.iterator]();
  }

  // Alguns canvases guardados, para o vigia perceber se só eles se perderam.
  canvasGuardados() { const t = this.hud.telas; return [...canvasAtlas(), ...t.fundos.values(), ...(t.mapaPronto || [])]; }

  // Memória dos desenhos guardados e das imagens abertas (bytes, estimativa para o diagnóstico).
  memoriaGraficos() {
    const t = this.hud.telas, c = this.cenario, px = (x) => (x ? x.width * x.height : 0), of = this.menus.garagem.oficina2d;
    let n = of.pixels + t.ui.pixels + px(this.tela.ctx.canvas) + px(this.foto) + px(this.hud.camadaTopo) + memoriaViagem() / 4;
    for (const l of [canvasAtlas(), t.mapaPronto || [], t.fundos.values(), c.imagensObjetos.values(), c.camadas.map((q) => q.tela), [c.pilares && c.pilares.canvas], [...c.blocos.values()].map((b) => b.canvas), c.livres]) for (const q of l) n += px(q);
    if (this.base && this.base.arte) for (const q of this.base.arte.telas()) n += px(q);
    for (const id in this.f.chefes) { const a = this.artesChefes && this.artesChefes[id]; if (a && a.telas) for (const q of a.telas()) n += px(q); }
    for (const v of this.veiculos || []) n += px(v.anim && v.anim.rodagem && v.anim.rodagem.canvas);
    for (const q of this.particulas.telas()) n += px(q);
    return { canvas: n * 4, imagens: memoriaImagens() };
  }

  // Valores do perfil que podem mudar com o jogo rodando (data/qualidade.js -> ajustes.graficos).
  usarGraficos() {
    const gr = this.f.ajustes.graficos || {};
    this.particulas.densidade = gr.densidadeParticulas ?? 1;
    this.particulas.maximo = gr.particulaMaxima || 0;
    this.fracaoFumaca = gr.fumaca ?? 1;
    this.particulas.usarCamadas(gr.camadasParticulas || 1);
    configurarRodagem(gr.rodagem ?? 0.03);
    borraoDasAsas(gr.asasBorrao);
    this.arteComEfeitos = { tinta: gr.furiaTinta !== false, aura: true };
    configurarArteImagem(this.arteComEfeitos);   // antes de preparar os chefes: sem a tinta, ela nem entra na folha
    this.hud.topoCada = gr.hudTopoCada || 1;
    this.hud.passosPulso = gr.hudPulso || 12;
    this.hud.telas.ui.memoria = this.f.ajustes.abertura.memoriaUi;
  }

  // O "auto" desceu de perfil no meio da partida (src/main.js): resolução e efeitos na hora;
  // limites de partículas, vozes e física fina valem na próxima abertura.
  mudarPerfil() {
    this.usarGraficos();
    this.mudarResolucao(this.f.ajustes.escalaRender);
  }

  configurarPecas() {
    configurarEfeitos(this.f.efeitos, this.f.efeitosFiguras, this.tela.escala);
    configurarArte({ visuais: this.f.visuais, estilo: this.f.estilo, equipeJogador: EQUIPE_JOGADOR, ppm: this.camera.ppmBase, escala: this.tela.escala });
  }

  // Escolhe o que vai ser jogado: { tipo: 'fase', id } ou { tipo: 'semFim' }.
  // A fase define mapa, ondas, torres e recompensa; o modo base dá os tempos das ondas.
  // depois = true: quem chamou cuida do preaquecimento (jogar espalha em vários quadros).
  configurar(sel, depois) {
    const f = this.f;
    let mapaId;
    this.bonus = null; this.treino = null;
    this.musicaChefe = false;   // v0.18.0: partida nova começa com a faixa da fase
    if (sel.tipo === 'bonus') {
      // v0.14.0: fase bônus "Defenda a Base": cenário e música da fase dela, sem torres nem ondas
      const b = f.bonus[sel.id], fase = f.fases[b.fase];
      this.bonus = b; this.fase = null; this.faseDoBonus = fase;
      mapaId = fase.mapa;
      this.modo = { ...f.modos[fase.modo], ondas: [], modoSemFim: false, variacaoSurgimento: b.variacaoSurgimento };
    } else if (sel.tipo === 'treino') {
      // v0.53.0: área de teste da garagem: sem fase, sem ondas (montar cria o controle dela)
      this.fase = null; this.treino = f.areaTeste;
      mapaId = f.areaTeste.mapa;
      this.modo = { ...f.modos[f.partida.semFim.modo], ondas: [], modoSemFim: true };
    } else if (sel.tipo === 'fase') {
      const fase = f.fases[sel.id];
      this.fase = fase;
      mapaId = fase.mapa;
      this.modo = { ...f.modos[fase.modo], ...(fase.ajustesModo || {}), ondas: fase.ondas, modoSemFim: false };
    } else {
      this.fase = null;
      mapaId = f.partida.semFim.mapa;
      this.modo = f.modos[f.partida.semFim.modo];
    }
    this.selecao = sel;
    const mapa = f.mapas[mapaId];
    if (mapa !== this.mapa) {
      this.mapa = mapa;
      this.terreno = gerarTerreno(mapa);
      this.novoCenario();
    }
    this.montar();
    if (!depois) preaquecer(this, EQUIPE_INIMIGA);
  }

  // Começa a jogar o que foi escolhido (menus e "jogar de novo"). Fase com
  // "cenaAntes" (ex.: a abertura na fase 1) toca a cena antes, só na primeira vez.
  jogar(sel) {
    if (sel.tipo === 'fase' && this.progresso && this.progresso.opcao('ultimaFase', '') !== sel.id) this.progresso.definirOpcao('ultimaFase', sel.id);
    // A tela que estava aparecendo fica parada (uma cópia) enquanto as peças são preparadas aos
    // poucos: antes ia tudo no mesmo quadro e o jogo engasgava ao sair do menu.
    this.espera = null; liberarImagens();
    this.copiarTela();
    this.configurar(sel, true);
    this.estado = 'preparando'; this.prepararViagem();
    this.preparo = { passos: this.passosJogar(), t: 0, ultimo: 0 };
  }
  // ------------------------------------------------------------- viagem 3D pelo mapa (v0.43.0, src/game/viagem.js)
  // A estrada que sai desta fase (ou da fase do bônus) para a fase "id"; sem id: há alguma?
  estradaDaqui(id) {
    const T = this.f.viagem.trechos, de = this.bonus ? this.bonus.fase : this.fase && this.fase.id;
    return de ? (id ? T[de + '>' + id] : Object.keys(T).some((k) => k.startsWith(de + '>'))) : null;
  }
  // A fase começou: baixa a folha do veículo, se houver viagem depois dela (ou no filme que vai abrir agora).
  prepararViagem() {
    const cena = (this.selecao && this.selecao.rever) || (this.fase && this.fase.cenaAntes), rot = this.f.historia.filmes[cena], abre = !!(rot && rot.viagem);
    this.viajou = false; this.querViagem = null;
    if (!abre && (this.bonus || !this.estradaDaqui())) { soltarViagem(true); return; }
    prepararViagem(this, this.tanque.ficha.id); if (abre) abrirFolha(this, rot.viagem);
  }
  // v0.48.0: venceu uma fase com estrada: filme, depois a viagem inteira, depois o resultado. A folha abre já, durante a explosão e o filme.
  // Nada de viagem no bônus (a da fase já passou), nem se o filme que abre a próxima fase já traz a dela (Rio).
  talvezViajar() {
    if (this.querViagem !== null || !this.resultado || this.estado !== 'vitoria') return;
    const id = !this.bonus && this.fase && Object.keys(this.f.viagem.trechos).map((k) => k.split('>')).filter((k) => k[0] === this.fase.id).map((k) => k[1])[0], prox = id && this.f.fases[id], rot = prox && this.f.historia.filmes[prox.cenaAntes];
    this.querViagem = prox && !(rot && rot.viagem) ? { rota: this.estradaDaqui(id), nome: prox.nome } : false;
    if (!this.querViagem) return;
    const E = this.f.mapaFases.estradas[this.querViagem.rota]; imagem(E.pintura || this.f.mapaFases.pinturas[0]); abrirFolha(this, this.querViagem.rota);
  }
  // O filme acabou ou foi pulado: a viagem entra no mesmo quadro. A folha não chegou: direto para o resultado.
  viajarDepoisDoFilme() {
    const q = this.querViagem, id = this.tanque.ficha.id; this.viajou = true;
    if (!q || !viagemPronta(id)) { soltarViagem(); return; }
    this.cena = new TelaViagem(this, q.rota, id, q.nome); this.cenaDepois = () => soltarViagem();
    this.cenaEstadoAntes = this.estado; this.estado = 'cena';
  }
  // v0.18.1 (perfil leve): antes de preparar a fase, solta o que ela não usa.
  *passosJogar() {
    if (this.f.ajustes.abertura.soltar) {
      const t = this.hud.telas, vit = this.f.garagem.vitrine.imagens, { chefes } = idsDaPartida(this);
      t.soltarTudo();
      soltarImagens(Object.keys(vit).map((id) => vit[id].arquivo));
      t.soltarCenarios(this);
      for (const id in this.artesChefes || {}) if (!chefes.has(id)) { this.artesChefes[id].esquecerGraficos(true); this.aquecidos.delete('chefe|' + id); }
      yield;
      yield* t.passosDaPartida(this.tela.ctx, this);
    }
    yield* this.passosPreparo();
  }
  *passosPreparo() {
    yield* passosImagens(this, this.f.ajustes.preparo.esperaImagens);
    for (const id of idsDaPartida(this).chefes) { const a = arteDe(this.f.chefes[id]); if (a.esquecerGraficos) (this.artesChefes || (this.artesChefes = {}))[id] = a; }
    yield* passosPreaquecer(this, EQUIPE_INIMIGA);
    yield* this.cenario.passosPreparar(this.camera);
    // só o filme (ou a cena) que vai tocar agora; o de outra fase, adiantado no menu, sai da memória
    const cena = this.selecao && this.selecao.rever ? this.selecao.rever : this.fase && !this.faseEscondida ? this.fase.cenaAntes : null;
    if (this.cenaPreparada !== cena) { soltarDoFilme(this); this.cenaPreparada = cena; }
    if (cena) yield* passosAquecerCena(this, cena, this.f.ajustes.preparo.esperaCena);
    // HUD da partida (barras, botões, textos): desenhado uma vez; a próxima tela pinta por cima.
    if (this.aquecidos.has('hud')) return;
    this.aquecidos.add('hud');
    const ctx = this.tela.ctx, antes = this.estado;
    this.estado = 'jogando';
    ctx.save();
    try { this.tela.modoTela(); this.hud.desenhar(ctx, this); } finally { ctx.restore(); this.estado = antes; }
    yield;
  }
  // Nos menus, com as telas já prontas, adianta a primeira fase (ou a última jogada) um
  // pedaço por vez: quando o jogador apertar Jogar, quase tudo já está pronto.
  adiantarNosMenus() {
    const c = this.f.ajustes.preparo;
    if (this.adiantado || this.tempo - (this.adiantouEm || 0) < c.nosMenus) return;
    if (!c.estados.includes(this.estado) || !vezLivre()) return;
    // os menus vêm antes; no mapa de fases, a fase vem antes do resto dos menus
    if (!this.hud.telas.aquecido && this.estado !== 'fases') return;
    this.adiantouEm = this.tempo;
    usouVez();
    const g = this.passosAdiantados || (this.passosAdiantados = this.passosPreparo());
    this.adiantado = g.next().done;
  }
  atualizarPreparo(dt) {
    const q = this.preparo, c = this.f.ajustes.preparo, ini = performance.now();
    q.t += dt;
    if (ini - q.ultimo < c.descanso) return;      // um lote por quadro, mesmo com vários passos de física
    let fim = false;
    while (!fim && performance.now() - ini < c.lote) fim = q.passos.next().done;
    q.ultimo = performance.now();
    if (!fim) return;
    this.preparo = null;
    const rever = this.selecao && this.selecao.rever;
    if (rever) { this.tocarCena(rever, () => { this.irParaMenu(true); this.menus.voltarDoFilme(this); }); return; }
    const cena = this.fase && this.fase.cenaAntes;
    // depois de um filme a partida é remontada (o filme já devolve tudo; isto é a garantia)
    if (cena && !this.faseEscondida) this.tocarCena(cena, (filme) => { if (filme) this.montar(); this.comecar(); });
    else this.comecar();
  }

  // ------------------------------------------------------------- história (v0.8.0)
  // Opções (Opções > Legendas, Qualidade...), salvas no progresso.
  opcaoHistoria(nome) {
    const pd = this.f.historia.reproducao.padroes;
    const padrao = nome in pd ? pd[nome] : this.f.qualidade.padroes[nome];
    return this.progresso ? this.progresso.opcao(nome, padrao) : padrao;
  }

  // O que cenas e apresentações precisam. podePular: só quem já assistiu até o fim.
  recursosCena(podePular) {
    const h = this.f.historia, ui = this.hud.telas.ui;
    return {
      arquivos: h.arquivos, personagens: h.personagens, cfg: h.reproducao, textos: this.f.textos,
      estilo: this.f.estilo, sons: this.sons, legendas: this.opcaoHistoria('legendas'), W: this.tela.W, H: this.tela.H, podePular, k: ui.k, letraMinima: ui.minimo,
      dica: (botao, texto, pos, alfa) => {
        const ctx = this.tela.ctx;
        ui.teclado = this.entrada.usandoTeclado;
        ctx.globalAlpha = alfa;
        ui.dicas(ctx, [[botao, texto]], this.tela.W, ui.dedo ? { ...pos, comA: true } : pos);
        ctx.globalAlpha = 1;
      }
    };
  }

  // Toca a cena "id" (data/historia/) por cima de tudo; "depois" roda quando ela acaba (recebe true se foi filme).
  // Com roteiro em data/historia/filmes.js é um filme (src/game/filme.js); se ele não montar, vale a cena parada.
  tocarCena(id, depois) {
    const h = this.f.historia, cena = h.cenas[id], roteiro = this.roteiroDe(id);
    if (!cena && !roteiro) { if (depois) depois(); return; }
    const rec = this.recursosCena(!!this.progresso && this.progresso.cenaVista(id));
    rec.W = 1920;   // cena e filme são sempre 16:9
    this.passosCena = null; this.cena = null; this.sons.pararFalas();
    if (roteiro) { try { this.cena = new (roteiro.classe === 'atores' ? FilmeAtores : Filme)(roteiro, this, rec); } catch (e) { console.warn('Filme "' + id + '" não montou: ' + ((e && e.stack) || e)); } }
    if (!this.cena) this.cena = new ReprodutorCena(cena, rec);
    this.cenaDepois = depois;
    this.cenaEstadoAntes = this.estado;
    this.estado = 'cena';
  }

  // O filme usa a pista da fase como palco: só existe com o mapa dele montado.
  roteiroDe(id) { const r = this.f.historia.filmes[id]; return r && this.mapa.id === r.mapa ? r : null; }
  get filme() { return this.estado === 'cena' && this.cena instanceof Filme ? this.cena : null; }

  // Apresentação do chefão (src/engine/apresentacao.js): o mundo segue (o chefe cai e
  // assenta), mas ninguém se mexe nem atira e os projéteis ficam parados no ar.
  atualizarApresentacao(dt) {
    const ap = this.apres, ent = this.entrada, segura = (a) => ent.jogador(0).seg[a] || ent.jogador(1).seg[a];
    ap.atualizar(dt, { segA: segura('confirmar') });
    const c = this.chefe;
    while (ap.eventos.length) {
      if (ap.eventos.shift() === 'pose' && c) {
        this.sons.tocar(som(c.ficha, 'entrada'), c.x);
        this.camera.tremer(this.f.ajustes.camera.tremor.eventos.chegadaChefe);
      }
    }
    // pose: canhão sobe e desce; fumaça forte saindo do escape
    if (c && c.vivo) {
      const pose = ap.pose, pa = this.f.historia.reproducao.apresentacao;
      const ang = grausParaRad(c.ficha.apresentacao && c.ficha.apresentacao.anguloPose !== undefined ? c.ficha.apresentacao.anguloPose : pa.pose.angulo);
      c.anguloAlvo = c.anguloInicialPose + (ang - c.anguloInicialPose) * pose;
      const esc = c.arte.escape || { x: 0, y: 2 * c.hh };
      if (pose > 0.05 && esc && Math.random() < pose * pa.pose.fumaca * dt * 60) {
        this.particulas.emitir(c.x + esc.x * c.direcao, c.y + esc.y, aleatorioEntre(-1, 1), aleatorioEntre(3, 6),
          1.2 + Math.random(), 0.35 + Math.random() * 0.4, '#8a8488', -0.5, ESCURA);
      }
    }
    this.simular(dt, false);
    if (ap.terminou) {
      if (c) c.anguloAlvo = c.anguloInicialPose;
      if (this.registro && !ap.pulou) this.registro.marcarApresentacao(ap.ficha.id);
      this.apres = null;
      this.estado = 'jogando';
      this.falarDicaChefe(ap.ficha);
    }
  }

  // Na primeira vez de um chefe com "dica" na ficha, a Aurora explica a luta em uma frase (sem parar o jogo).
  falarDicaChefe(ficha) {
    const id = ficha.apresentacao.dica, pr = this.progresso;
    if (!id || (pr && pr.dicaVista(id)) || (this.desempenho && this.desempenho.lab.testando)) return;
    this.dicaChefe = { texto: this.f.textos[id], t: 0, lugar: ficha.apresentacao.dicaLugar };
    const voz = this.f.historia.arquivos.falas[ficha.apresentacao.dicaFala];
    if (voz) this.sons.falar(voz.arquivos);
    if (this.registro) this.registro.marcarDica(id);
  }

  atualizarCena(dt) {
    const ent = this.entrada, segura = (a) => ent.jogador(0).seg[a] || ent.jogador(1).seg[a];
    // Clicar ou tocar em qualquer lugar também pula: a viagem (v0.43.0) e o filme já visto (v0.48.0)
    if (!this.cliqueCena) { this.cliqueCena = {}; this.tela.ctx.canvas.addEventListener('pointerdown', () => { if (this.estado === 'cena' && this.cena && (this.cena.viajando || (this.cena.r && this.cena.r.podePular))) this.cliqueCena.foi = true; }); }
    const clicou = this.cliqueCena.foi; this.cliqueCena.foi = false;
    this.cena.atualizar(dt, { segA: segura('confirmar') || clicou });
    if (!this.cena.terminou) return;
    if (this.registro && !this.cena.pulou) this.registro.marcarCena(this.cena.cena.id);
    const depois = this.cenaDepois, filme = this.cena instanceof Filme;
    this.cena = null;
    this.cenaDepois = null;
    this.estado = this.cenaEstadoAntes;
    if (depois) depois(filme);
  }

  // Tanque escolhido na garagem (se ainda for do jogador) ou o tanque inicial.
  tanqueEscolhido() {
    const f = this.f, pr = this.progresso, ini = f.partida.tanque;
    const id = pr ? pr.tanqueSelecionado : ini;
    const ficha = f.veiculos[id];
    if (!ficha || !ficha.garagem) return ini;
    return !pr || pr.possui(id, ficha.garagem.preco) ? id : ini;
  }

  // Poder do conjunto (tanque "id" ou o escolhido + drone), com as melhorias compradas.
  poder(id) {
    const f = this.f, pr = this.progresso;
    id = id || this.tanqueEscolhido();
    return poderTotal(f, pr, id);
  }

  // 'acima' | 'perto' | 'abaixo' do Poder recomendado da fase (sem recomendado: 'acima').
  faixaPoderFase(fase) { return faixaPoder(this.poder(fase && fase.veiculo), fase && fase.poderRecomendado, this.f.garagem.poder); }

  // v0.55.0: fase que se joga com um veículo só (campo "veiculo"); as outras, com o escolhido na garagem.
  veiculoDaPartida() { return (this.fase && this.fase.veiculo) || this.tanqueEscolhido(); }
  // Debaixo d'água o LB do veículo troca (bloco "agua" da ficha dele). Uma cópia por ficha, guardada.
  naAgua(ficha) {
    if (!this.mapa.agua || !ficha.agua) return ficha;
    const g = this.fichasNaAgua || (this.fichasNaAgua = new Map());
    if (!g.has(ficha)) {
      const de = this.f.veiculos[ficha.id].habilidades.lb.recarga, lb = ficha.agua.lb;
      g.set(ficha, { ...ficha, habilidades: { ...ficha.habilidades, lb: { ...lb, recarga: lb.recarga * ficha.habilidades.lb.recarga / de } } });
    }
    return g.get(ficha);
  }
  faseAnterior(id) { return this.f.ordemFases[this.f.ordemFases.indexOf(id) - 1]; }
  // O que falta para abrir a fase, além de vencer a anterior (campo "exige"): 'veiculo', 'melhoria' ou null.
  faltaNaFase(id) {
    const e = this.f.fases[id] && this.f.fases[id].exige, pr = this.progresso;
    if (!e || !pr) return null;
    if (!pr.possui(e.veiculo, this.f.veiculos[e.veiculo].garagem.preco)) return 'veiculo';
    return e.melhoria && !pr.niveis(e.veiculo)[e.melhoria] ? 'melhoria' : null;
  }

  // Fichas da próxima partida: tanque escolhido e drone, com as peças dos encaixes, as
  // melhorias e os módulos (src/game/equipar.js; uma cópia por combinação, guardada).
  // efeitos = efeitos especiais dos módulos (curaFimOnda, bonusDiamantes); sinais = o que
  // aparece quando um módulo age (ver sinalizar).
  escolherFichas() {
    const f = this.f, pr = this.progresso, tr = this.treino && this.selecao, id = (tr && tr.tanque) || this.veiculoDaPartida();
    const mt = montarEquipado(f, pr, id), md = montarEquipado(f, pr, mt.ficha.tripulante || (tr && tr.drone) || 'drone');   // área de teste: o da página, sem trocar o escolhido
    this.fichaTanque = this.naAgua(mt.ficha);
    this.fichaDrone = md.ficha;
    this.efeitosModulos = { ...md.efeitos };
    for (const k in mt.efeitos) this.efeitosModulos[k] = (this.efeitosModulos[k] || 0) + mt.efeitos[k];
    this.sinaisModulos = {};
    for (const s of mt.sinais.concat(md.sinais)) (this.sinaisModulos[s.quando] || (this.sinaisModulos[s.quando] = [])).push({ def: s, t: 0 });
  }

  // (Re)cria o mundo físico e as entidades para uma partida nova.
  montar() {
    this.numeroPartida = (this.numeroPartida || 0) + 1;
    this.escolherFichas();
    this.cenario.restaurar(this.terreno.restaurar());   // chão sem crateras, objetos inteiros
    this.mundo = criarMundo(this.mapa.gravidade);
    this.passosAdiantados = null; this.adiantado = false;
    this.chao = criarChao(this.mundo, this.terreno, this.mapa.atritoChao);
    // Passagem pelas costas do chefe (ver atualizarPassagemChefe): desliga o contato
    // físico entre o tanque e o chefe enquanto ela estiver aberta.
    this.mundo.on('pre-solve', (contato) => {
      const c = this.chefe;
      if (!c || !c.passagem) return;
      const a = contato.getFixtureA().getBody().getUserData(), b = contato.getFixtureB().getBody().getUserData();
      if ((a === c && b === this.tanque) || (a === this.tanque && b === c)) contato.setEnabled(false);
    });
    // fase bônus: a base fica logo depois da parede da esquerda e o tanque nasce à frente dela
    const fbase = this.bonus ? this.f.bases[this.bonus.base] : null;
    const xBase = fbase ? this.mapa.terreno.paredeBorda + fbase.largura / 2 + 1 : 0;
    const x = fbase ? xBase + this.bonus.tanqueAFrente : this.mapa.posicaoInicial;
    const ft = this.fichaTanque;
    this.tanque = criarVeiculo(this.mundo, ft, this.f.armas[ft.canhao.arma], x,
      this.alturaMaxima(x, ft.chassi.largura / 2), 1, EQUIPE_JOGADOR);
    this.tanque.terreno = this.terreno;   // v0.28.0: os pés do Titã seguem o chão de verdade
    this.tanque.danoVoando = (this.bonus && this.bonus.danoVoando) || 1;   // v0.57.1: só o Netuno olha
    this.veiculos = [this.tanque];
    this.inimigos = [];
    this.drone = criarSuporte(this.fichaDrone, this.f.armas[this.fichaDrone.arma], this.tanque);
    this.netuno.limpar(); this.ajudaJ2.limpar(); this.agua.montar(this);
    this.drone.armaTurbo = this.fichaDrone.armaTurbo ? this.f.armas[this.fichaDrone.armaTurbo] : null;
    this.raios.limpar(); this.apagao.limpar(); this.armasTanque.limpar();
    this.drone.carga = null;    // Olhar de Coruja carregando (v0.12.0)
    this.abelhas.preparar(this.fichaDrone, this.f.armas);
    this.tita.limpar();
    this.voadores.limpar();
    this.luta.limpar(); this.dicaChefe = null; this.ultimoImpacto = null;
    this.habTanque = new Habilidades(ft.habilidades);
    // sinais dos módulos (Dedo Ligeiro, Reloginho): LB/RB ou A/B/X acabaram de recarregar
    this.habTanque.aoPronta = this.sinaisModulos.pronta ? () => this.sinalizar('pronta', this.tanque.x, this.tanque.y + 0.4) : null;
    this.drone.aoPronta = this.sinaisModulos.prontaDrone ? () => this.sinalizar('prontaDrone', this.drone.x, this.drone.y) : null;
    this.vidaAntes = ft.vida;   // para o sinal de dano (Casca Grossa)
    this.restoIma = 0;          // fração de diamante do Ímã que ainda não virou diamante
    this.numeros = [];          // números que sobem no mundo (vida do Kit Remendo)
    this.apoios = [];
    this.minas.limpar();
    this.pocas.length = 0;
    this.torres = [];
    this.alvos.length = 0;
    for (const t of (this.fase && this.fase.torres) || []) this.criarTorre(t.tipo, t.x, false);
    this.flutuantes.length = 0;
    this.diamantesPartida = 0;
    this.resultado = null;
    this.cenaVitoriaTocou = false; this.passosCena = null;
    this.tanque.dados.rajada = 0;
    this.tanque.dados.tempoRajada = 0;
    this.drone.posicionar(x - this.fichaDrone.seguir.distanciaAtras, this.tanque.y + this.fichaDrone.seguir.altura);
    if (this.base) this.base.soltar();   // devolve a memória das ilustrações
    this.base = null;
    this.esperaResultado = 0;
    if (this.bonus) {
      // a base fica à esquerda; o controle do bônus faz o papel das ondas
      const b = this.bonus;
      this.base = new BaseDefesa(fbase, xBase, this.alturaMinima(xBase, fbase.largura / 2), EQUIPE_JOGADOR, b.baseVida, b.neveNoTelhado);
      this.veiculos.push(this.base);
      this.base.peca();   // desenho pronto antes do primeiro quadro
      const lim = b.maxSimultaneos[(this.f.ajustes.graficos || {}).limiteBonus === 'leve' ? 'leve' : 'normal'];
      this.ondas = new ControleBonus(b, lim, this.modo.pausaInicial);
      this.falaBonus = !!(this.progresso && !this.progresso.dicaVista('bonus-fala'));
    } else if (this.treino) this.ondas = new AreaTeste(this, EQUIPE_INIMIGA);
    else this.ondas = new ControleOndas(this.modo, this.f.textos, this.selecao && this.selecao.direto);
    this.pontos = 0;
    this.tempoFim = 0;
    this.chefe = null;          // chefão em jogo (vivo ou explodindo)
    this.musicaChefe = false;   // v0.18.0: a faixa do chefão já entrou nesta partida
    this.apres = null;          // apresentação do chefão em andamento (src/engine/apresentacao.js)
    this.chefeMorrendo = 0;     // segundos restantes da explosão final do chefe
    this.proximaExplosaoChefe = 0;
    this.focoChefe = 0;         // segundos em que a câmera mostra o chefe
    this.avisos.limpar();
    this.focoX = x;
    this.focoY = this.tanque.y;
    this.particulas.limpar();
    this.projeteis.limpar();
    this.destrocos.limpar();
    this.camera.posicionar(x, this.tanque.y);
    this.hud.limpar();
  }

  alturaMaxima(x, meia) {
    let h = -Infinity;
    for (let k = -meia; k <= meia; k += 0.5) h = Math.max(h, this.terreno.alturaEm(x + k));
    return h;
  }

  alturaMinima(x, meia) {
    let h = Infinity;
    for (let k = -meia; k <= meia; k += 0.5) h = Math.min(h, this.terreno.alturaEm(x + k));
    return h;
  }

  // Modo solo: sem Jogador 2 e com as habilidades do drone no controle do Jogador 1.
  modoSolo() { return !this.droneManual && !!this.f.controles.soloHabilidadesNoJogador1; }

  pausar() { if (this.estado === 'jogando') { this.estado = 'pausa'; this.menu.indice = 0; this.caiu = null; } }

  atualizar(dt) {
    const ent = this.entrada;
    this.toque.passo(dt);
    ent.emPartida(this.estado === 'jogando');   // v0.53.0: a troca de botões só vale na luta
    ent.atualizar(dt);
    if (this.desempenho) this.desempenho.passo(dt);
    this.tempo += dt; this.cenario.tempo = this.tempo;
    this.sons.definirMeio(this.agua.cfg && !this.hud.telas.telaPropria(this) && this.estado !== 'cena' ? this.agua.cfg.som : null);   // sons abafados debaixo d'água
    const luta = NA_LUTA.includes(this.estado) && !this.querViagem; if (luta !== obrasPausadas()) pausarObras(luta); garagemAberta(this.estado === 'garagem'); pedirRobo(this); if (this.estado !== 'garagem') this.menus.garagem.soltarKit(this);   // robô 3D: nada é gerado durante a luta
    this.droneManual = ent.vagaAtiva(1) || ent.tecladoJogador2Ativo;
    rotular(this);
    // (segurando LB, o View é do atalho do medidor de desempenho: não troca a tela cheia)
    if (ent.alguemApertou('telaCheia') && !ent.capturando && !(this.desempenho && this.desempenho.atalhoArmado)) this.tela.alternarTelaCheia();

    // Botão de menu afundando: a ação acontece já já (ou na hora, se apertarem outra coisa).
    if (this.espera) { if (this.espera.passo(dt)) { const e = this.espera; this.espera = null; e.fn(); } } else if (!this.menus.resolver(this, dt)) switch (this.estado) {
      case 'titulo':
        this.atualizarTitulo();
        break;
      case 'inicio':
        this.atualizarEntrada();
        break;
      case 'jogando':
        // semControle: o teste automático de desempenho (laboratório) deixa tanque e drone parados
        // (os controles leem como soltos; o chefe e o resto seguem normalmente)
        if (ent.alguemApertou('pausa') && !this.semControle) { this.pausar(); this.sons.interface('menuConfirmar'); break; }
        if (!this.semControle) { vigiarControles(this, dt); if (this.caiu) break; }   // v0.41.0: controle desligado no meio da partida
        this.simular(dt, true);
        break;
      case 'pausa':
        if (this.caiu) atualizarControleCaiu(this); else this.menus.atualizarPausa(this);
        break;
      case 'preparando':
        this.atualizarPreparo(dt);
        break;
      case 'cena':
        this.atualizarCena(dt);
        break;
      case 'apresentacao':
        this.atualizarApresentacao(dt);
        break;
      case 'fim':
      case 'vitoria':
        if (this.esperaResultado && this.tempoFim < this.esperaResultado && this.tempoFim + dt >= this.esperaResultado) this.sons.interface('fimDeJogo');
        this.tempoFim += dt;
        this.simular(dt, false);
        this.menus.atualizarResultado(this, dt, this.estado === 'vitoria' && this.cenaVitoriaPendente());
        if (this.estado !== 'vitoria' && this.estado !== 'fim') break;
        // enquanto ele explode, a cena da vitória vai ficando pronta, um pedaço por quadro
        if (this.estado === 'vitoria' && this.cenaVitoriaPendente()) (this.passosCena || (this.passosCena = passosAquecerCena(this, this.fase.cenaVitoria, this.f.ajustes.preparo.esperaCena))).next();
        // Venceu o chefe da fase: a cena da vitória (ficha da fase: cenaVitoria)
        // entra antes da tela de resultado, uma vez por partida.
        if (this.estado === 'vitoria' && this.tempoFim > this.f.ajustes.hud.tempoAntesResultado && this.cenaVitoriaPendente()) { this.cenaVitoriaTocou = true; this.tocarCena(this.fase.cenaVitoria, () => this.viajarDepoisDoFilme()); }
        this.talvezViajar();
        break;
      default:
        // Menu principal, seleção de fase, opções e "apagar progresso" (src/game/menus.js).
        if (ESTADOS_MENU.includes(this.estado)) this.menus.atualizar(this, dt);
    }
    this.adiantarNosMenus();
    this.guia.atualizar(this, dt);
    const dv = this.f.ajustes.hud.diamantesVoando;
    for (let i = this.flutuantes.length - 1; i >= 0; i--) {
      const fl = this.flutuantes[i];
      fl.t += dt;
      if (fl.t < dv.subir) fl.y += dt * 1.6;
      if (fl.t > dv.subir + dv.voar) { this.flutuantes.splice(i, 1); this.hud.chegouDiamante(); }
    }
    // números do Kit Remendo: sobem e somem
    if (this.numeros) for (let i = this.numeros.length - 1; i >= 0; i--) {
      const n = this.numeros[i];
      n.t += dt; n.y += dt * 1.4;
      if (n.t > 1.6) this.numeros.splice(i, 1);
    }
    this.atualizarSom();
  }

  // Saindo de uma partida para os menus: conta o abandono e refaz o mundo. Andando só entre
  // menus não há o que refazer (e a tela abre na hora).
  limparPartida() {
    if (this.estado === 'titulo' || this.estado === 'inicio' || ESTADOS_MENU.includes(this.estado)) return;
    this.abandonar();
    this.sons.pararFalas();
    this.montar();
  }

  // Tela de entrada (lobby). Os jogadores atribuídos continuam nas vagas.
  irParaEntrada() {
    this.limparPartida();
    this.estado = 'inicio';
    this.sons.interface('menuVoltar');
  }

  // Menu principal (depois da tela de entrada, do menu de pausa ou do resultado).
  // calado = quem chamou já tocou o som do botão.
  irParaMenu(calado) {
    if (this.menus.reabrirNoMenu && this.reabrir) { this.abandonar(); this.reabrir(); return; }   // qualidade trocada durante a pausa
    this.limparPartida();
    this.estado = 'menu';
    this.menus.abrir();
    this.menus.medirAoAbrir(this);
    if (!calado) this.sons.interface('menuConfirmar');
  }

  // A cena da vitória ainda vai tocar nesta partida (antes do resultado)?
  cenaVitoriaPendente() {
    const f = this.fase;
    return !!(f && f.cenaVitoria && !this.cenaVitoriaTocou && !this.faseEscondida);
  }

  // Abre a próxima tela quando as imagens dela estiverem prontas (v0.40.0; src/game/espera.js). Prontas: na hora.
  quandoPronta(tela, fn) { const e = new Espera(this, tela, fn); if (e.quanto() >= 1) fn(); else this.espera = e; }

  // Título: A (qualquer controle ou Enter) entra já como Jogador 1.
  atualizarTitulo() {
    const ent = this.entrada, i = ent.controleLivreApertou('entrar'), tec = ent.tecladoApertou(0, 'entrar');
    if (i === null && !tec && !ent.alguemApertou('confirmar')) return;
    if (ent.vaga(0) === null && (i !== null || tec)) ent.ocupar(0, i !== null ? i : TECLADO);
    this.quandoPronta('inicio', () => { this.estado = 'inicio'; });
    this.sons.interface('menuConfirmar');
  }

  // Saiu no meio da partida (menu de pausa): os diamantes ganhos até ali são guardados.
  abandonar() {
    if (this.treino) return;   // a área de teste não tem resultado
    if ((this.estado === 'pausa' || this.estado === 'jogando') && !this.resultado) this.finalizarPartida(false, true);
  }

  // Tela de entrada: o 1º controle a apertar A vira Jogador 1 (tanque), o próximo vira
  // Jogador 2 (drone). Com o Jogador 1 dentro, A dele (ou Menu) continua para o menu.
  atualizarEntrada() {
    const ent = this.entrada;
    // Controle desligado na tela de entrada libera a vaga.
    for (let j = 0; j < 2; j++) {
      if (ent.vaga(j) !== null && !ent.vagaAtiva(j)) { ent.desocupar(j); this.sons.interface('menuNavegar'); }
    }
    // conferido antes das entradas: o mesmo A que ocupa a vaga não pode já continuar
    const continua = ent.vaga(0) !== null && (ent.vagaApertou(0, 'confirmar') || ent.vagaApertou(0, 'pausa'));
    // B (teclado: Backspace / O): sai da vaga. O outro jogador NÃO muda de vaga.
    let saiu = false;
    for (let j = 0; j < 2; j++) {
      if (ent.vaga(j) !== null && ent.vagaApertou(j, 'sair')) { ent.desocupar(j); this.sons.interface('saiuLobby'); saiu = true; }
    }
    // B de quem não está em vaga nenhuma: volta ao título.
    if (!saiu && (ent.controleLivreApertou('sair') !== null || (ent.vaga(0) === null && ent.tecladoApertou(0, 'sair')))) {
      this.estado = 'titulo'; this.sons.interface('menuVoltar');
      return;
    }
    // Controle sem vaga apertou A: ocupa a primeira vaga livre.
    const livre = ent.vaga(0) === null ? 0 : (ent.vaga(1) === null ? 1 : -1);
    if (livre >= 0) {
      const i = ent.controleLivreApertou('entrar');
      if (i !== null) { ent.ocupar(livre, i); this.sons.interface('entrouLobby'); }
    }
    // Teclado: Enter entra como Jogador 1, U como Jogador 2 (data/controles.js).
    for (let j = 0; j < 2; j++) {
      if (ent.vaga(j) === null && ent.tecladoApertou(j, 'entrar')) { ent.ocupar(j, TECLADO); this.sons.interface('entrouLobby'); }
    }
    if (continua && ent.vaga(0) !== null) this.irParaMenu();
  }

  // A última linha diz o que o especial DESTE tanque chama (data/textos.js, dicaApoio).
  textosDicaEspecial() {
    const t = this.f.textos, apoio = t.dicaApoio[this.veiculoDaPartida()] || t.dicaApoio.padrao;
    return t.dicaEspecial.map((s) => this.hud.comBotao(s).replace('{apoio}', apoio));
  }

  comecar() {
    this.estado = 'jogando';
    this.sons.interface('comecar');
    // Dica do especial: só nas primeiras partidas (ajustes.hud.partidasDicaEspecial)
    // e encerrada de vez quando o especial enche pela primeira vez.
    const pr = this.registro;
    this.dicaEspecialAtiva = false;
    const testando = this.desempenho && this.desempenho.lab.testando;   // o teste de desempenho não gasta a dica
    if (pr && !testando && !pr.dicaVista('especial') && this.habTanque.tem('especial') &&
        pr.vezesDica('especial') < this.f.ajustes.hud.partidasDicaEspecial) {
      if (pr.vezesDica('especial') === 0) this.hud.dica(this.linhasEspecial = this.textosDicaEspecial(), this.f.ajustes.hud.tempoDica);
      pr.contarDica('especial');
      this.dicaEspecialAtiva = true;
    }
  }

  // Faixa da música: a dos menus fora da partida; na partida, a da fase
  // (campo "musica" da ficha da fase; no modo sem fim, partida.semFim.musica).
  faixaMusica() {
    const mu = this.f.audio.musica;
    const naPausa = this.estado === 'opcoes' && this.menus.opcoesDe === 'pausa';
    if (this.estado === 'titulo' || this.estado === 'inicio' || (ESTADOS_MENU.includes(this.estado) && !naPausa)) return mu.faixaMenu;
    if (this.estado === 'cena' && this.cenaEstadoAntes !== 'vitoria' && !this.filme) return mu.faixaMenu;
    const sel = this.fase ? this.fase.musica : (this.bonus ? this.faseDoBonus.musica : this.f.partida.semFim.musica);
    return sel || mu.faixaMenu;
  }

  // Nível da música para a situação atual.
  nivelMusica() {
    if (this.filme) return this.filme.musica.nivel;
    switch (this.estado) {
      case 'opcoes': return this.menus.opcoesDe === 'pausa' ? 'pausa' : 'calmo';
      case 'titulo': case 'inicio': case 'menu': case 'fases': case 'garagem': case 'apagar': case 'cena': return 'calmo';
      case 'pausa': return 'pausa';
      case 'fim': case 'vitoria': return 'fim';
    }
    const o = this.ondas, t = this.tanque;
    if (o.estado !== 'ativa') return 'calmo';
    if (this.chefe && this.chefe.vivo) return 'chefe';
    const ultima = !this.modo.modoSemFim && o.numero >= o.totalOndas;
    const vidaBaixa = t.vivo && t.vida / t.vidaMax < this.f.ajustes.hud.vidaBaixa;
    return ultima || vidaBaixa ? 'tenso' : 'combate';
  }

  // Caminho de saída do som que o jogador deixou (Religar som): vale na próxima abertura.
  lembrarSaida(s) { if (this.progresso && s !== this.progresso.opcao('saidaSom', this.f.audio.volumes.saidas[0])) this.progresso.definirOpcao('saidaSom', s); }

  // "Testar som" (tela de ativação e Opções): efeito + fala curta, com o som refeito no gesto.
  testarSom(de) {
    const a = this.f.historia.arquivos.falas[this.f.audio.volumes.teste.fala];
    this.sons.testar(de, a ? a.arquivos || a.arquivo : null);
  }

  atualizarSom() {
    const s = this.sons, t = this.tanque;
    // Botão de controle apertado: tenta liberar o som (pode não contar como gesto).
    const b = this.entrada.contadorBotoes;
    if (b !== this.botoesAntes) { this.botoesAntes = b; s.liberar('controle'); }
    s.conferir(performance.now());
    const filme = this.filme, cam = filme ? filme.p.camera : this.camera;
    s.definirOuvinte(cam.x, cam.meiaLargura);
    s.sonsNovos(!this.pintar.sonsAntigos);   // v0.18.0: chave "Sons antigos (sintetizados)" do laboratório
    const nivel = this.nivelMusica();
    s.nivelMusica(nivel);   // nível antes da faixa: a faixa nova já entra no nível certo
    // v0.18.0: faixas em arquivo do chefão e da vitória; sem o arquivo, a faixa da fase segue (reserva).
    const mm = this.f.audio.mistura && this.f.audio.mistura.musica, base = this.faixaMusica();
    // A faixa do chefão entra quando ele aparece e fica até o resultado (também na pausa e
    // enquanto ele explode); vitória = tela de resultado e a cena da vitória antes dela.
    const naPartida = base !== this.f.audio.musica.faixaMenu;
    const lutaChefe = naPartida && this.chefe && this.chefe.vivo && this.ondas && this.ondas.estado === 'ativa';
    if (lutaChefe) this.musicaChefe = true;
    // se o filme da vitória começa com a música do chefão, ela continua até lá; senão a de vitória entra já
    const rv = this.estado === 'vitoria' && this.cenaVitoriaPendente() ? this.roteiroDe(this.fase.cenaVitoria) : null, antesDoFilme = !!rv && rv.musica[0].faixa !== 'vitoria';
    const venceu = (this.estado === 'vitoria' && !antesDoFilme) || (this.estado === 'cena' && this.cenaEstadoAntes === 'vitoria');
    const doFilme = filme && filme.musica.faixa;
    if (doFilme === 'fase') { s.faixaMusica(base); if (mm && mm.faixaChefe && filme.faltaChefe) s.adiantarMusica(mm.faixaChefe); }
    else if (doFilme && mm) { s.faixaMusica(doFilme === 'chefe' ? mm.faixaChefe : mm.faixaVitoria, base, true); }
    else if (mm && venceu && mm.faixaVitoria) s.faixaMusica(mm.faixaVitoria, base, !!rv);   // antes de um filme ela não espera a vinheta
    else if (mm && naPartida && this.musicaChefe && mm.faixaChefe) s.faixaMusica(mm.faixaChefe, base);
    else s.faixaMusica(base);
    if (mm && mm.adiantarChefe && this.estado === 'jogando' && !this.musicaChefe && this.fase && this.fase.ondas && this.fase.ondas.some((o) => o.chefe)) s.adiantarMusica(mm.faixaChefe);
    // Motor: acompanha a velocidade e o acelerador.
    const via = this.estado === 'cena' && this.cena instanceof TelaViagem ? this.cena : null;
    const ligado = filme ? filme.comMotor : via ? via.motor > 0 && 0.35 : t.vivo && this.estado === 'jogando';
    let k = 0;
    if (via) k = via.motor; else if (filme && filme.motor) k = filme.motor;
    else if (filme) k = Math.min(1, Math.abs(filme.p.tanque.vx) / (t.ficha.motor.velocidade * t.ficha.rodas.raio) * 0.8 + 0.1);
    else if (t.vivo) {
      const vmax = t.ficha.motor.velocidade * t.ficha.rodas.raio;
      const acel = this.estado === 'jogando' ? Math.abs(this.entrada.jogador(0).mover) : 0;
      k = Math.min(1, Math.abs(t.vx) / vmax * 0.8 + acel * 0.3);
    }
    s.motor((this.mapa && this.mapa.agua && som(t.ficha, 'motorAgua')) || som(t.ficha, 'motor'), k, !!ligado, filme || via ? +ligado : 1);
    // Rotor contínuo do apoio aéreo: mais alto (e mais aberto) perto da câmera,
    // sumindo ao ir embora. Distâncias em rotorDistancia da ficha da habilidade.
    const esp = this.habTanque && this.habTanque.defs.especial;
    if (esp && esp.somRotorContinuo) {
      let kr = 0;
      const rd = esp.rotorDistancia || { perto: 8, longe: 45 };
      for (let i = 0; i < this.apoios.length; i++) {
        const dx = Math.abs(this.apoios[i].x - this.camera.x);
        kr = Math.max(kr, 1 - limitar((dx - rd.perto) / (rd.longe - rd.perto), 0, 1));
      }
      s.continuo('rotor', esp.somRotorContinuo, kr, kr > 0 && this.estado !== 'pausa' && this.estado !== 'opcoes');
    }
    // Habilidade que acabou (ex.: escudo desligando).
    const antes = this.modsAntes;
    for (let i = 0; i < antes.length; i++) {
      let ainda = false;
      for (let j = 0; j < t.mods.length; j++) if (t.mods[j].def === antes[i]) ainda = true;
      if (!ainda && t.vivo) s.tocar(som(antes[i], 'desliga'), t.x);
    }
    antes.length = 0;
    for (let j = 0; j < t.mods.length; j++) antes.push(t.mods[j].def);
  }

  simular(dt, controlar) {
    const t = this.tanque, d = this.drone;
    const g = this.mapa.gravidade;
    const j1 = this.semControle ? CONTROLE_SOLTO : this.entrada.jogador(0), j2 = this.semControle ? CONTROLE_SOLTO : this.entrada.jogador(1);
    const jogando = controlar && t.vivo;
    // Alvos dos jogadores (míssil, helicóptero, mira do drone): inimigos + torres vivos.
    const al = this.alvos;
    al.length = 0;
    for (let i = 0; i < this.inimigos.length; i++) if (this.inimigos[i].vivo) al.push(this.inimigos[i]);
    for (let i = 0; i < this.torres.length; i++) if (this.torres[i].vivo) al.push(this.torres[i]);
    // Polvo: os tentáculos também; com o olho fechado, a cabeça só é alvo se não houver mais ninguém (Arara no ar: a turbina)
    if (this.luta.ativo) {
      for (const q of this.luta.lista) if (q.vivo && q.estado !== 'chega') al.push(q);
      if (this.chefe && (this.chefe.intocavel || (this.chefe.fechado && al.length > 1))) { const i = al.indexOf(this.chefe); if (i >= 0) al.splice(i, 1); }
    }

    if (t.vivo) {
      if (jogando) {
        t.acelerar(j1.mover);
        t.girarMira(j1.girarMira, dt);
        if (toque.botoes && !this.semControle) this.toque.mirar(t, dt);
        this.armasTanque.gatilho(this, t, !!j1.seg.atirar, dt);
        const hab = this.habTanque;
        const op = this.opHab || (this.opHab = { eixoX: 0 });
        op.eixoX = j1.mover;
        if (j1.apertou.habilidadeLb) hab.usar('lb', t, this.acoesHab, op);
        if (j1.apertou.habilidadeRb) hab.usar('rb', t, this.acoesHab, op);
        // Y: capotado, só desvira (nunca dispara o especial).
        if (j1.apertou.especial && !this.soltarY && !t.capotado && !t.precisaDesvirar) hab.usar('especial', t, this.acoesHab, op);
      } else {
        t.acelerar(0);
        this.armasTanque.gatilho(this, t, false, dt);
      }
      if (t.voa) this.netuno.voar(this, t, j1.subir, j1.girarMira !== 0 || (toque.botoes && !!this.toque.mirando()), dt, jogando);
      this.habTanque.atualizar(dt);
      this.habTanque.atualizarImpulso(t, dt, this.acoesHab, jogando ? j1.mover : 0);
      this.habTanque.atualizarSalva(t, dt, this.acoesHab);
      this.habTanque.atualizarInvestida(t, dt, this.acoesHab);
      this.habTanque.atualizarMola(t, dt, this.acoesHab);
      this.habTanque.atualizarPulo(t, dt, this.acoesHab, jogando ? j1.mover : 0);
      this.continuarRajada(t, dt);
      t.atualizar(dt, this.fichaDrone.iaAutomatica.janelaDano);
      if (this.sinaisModulos.dano && t.vida < this.vidaAntes - 0.5) this.sinalizar('dano', t.x, t.y + 0.3);
      if (t.vida < this.vidaAntes - 0.5 && t.mods.length) faiscasProtecao(this, t);   // guarda-chuva segurando tiro
      this.vidaAntes = t.vida;
      if (this.sinaisModulos.subida) this.sinalSubida(t);
      // Desvirar (v0.18.2): capotado e encostado no chão, segurar o botão já conta, sem esperar o
      // aviso (vale também se ele já vinha apertado). No ar não conta; soltar esvazia aos poucos.
      if (t.capotado || t.precisaDesvirar) {
        const k = dt / t.ficha.desvirar.tempoSegurar;
        t.semApoio = tocandoAlgo(t) ? 0 : (t.semApoio || 0) + dt;   // quicar um instante não zera
        if (jogando && j1.seg.desvirar && t.semApoio < 0.1) t.progressoDesvirar = Math.min(1, t.progressoDesvirar + k);
        else t.progressoDesvirar = Math.max(0, t.progressoDesvirar - k * 2);
      } else t.semApoio = 1;
      this.verificarDesvirar(t);
      if (!j1.seg.desvirar) this.soltarY = false;
      this.focoX = t.x;
      this.focoY = t.voa ? this.netuno.focoY(t, dt) : t.y;
    }

    t.danoComAjuda = this.ajudaJ2.dano(this);
    if (jogando) {
      if (this.droneManual) {
        d.sensibilidade = this.f.ajustes.sensibilidadeMira[this.opcaoHistoria('sensibilidade')] || 1;   // vale na hora, também pela pausa
        d.mirarPara(j2.miraLivreX, j2.miraLivreY, dt);
        if (!this.ajudaJ2.mirar(this, j2, dt)) {
          this.assistirMiraDrone(dt);
          if (j2.seg.atirar) this.atirarDrone();
        }
        for (let i = 0; i < d.nomesHabilidades.length; i++) {
          const nome = d.nomesHabilidades[i];
          if (j2.apertou[nome]) { this.ajudaJ2.apertou(this, nome); this.usarHabilidade(nome); }
        }
        this.ajudaJ2.poderes(this, dt);
      } else {
        // Sem Jogador 2: o drone segue, mira e atira sozinho. No modo solo
        // (data/controles.js: soloHabilidadesNoJogador1) as habilidades dele
        // ficam com o Jogador 1 (A/B/X), e o automático não as usa.
        const solo = this.modoSolo();
        controlarDroneAutomatico(d, t, this.alvos, g, this, !solo);
        if (solo) {
          for (let i = 0; i < d.nomesHabilidades.length; i++) {
            const nome = d.nomesHabilidades[i];
            if (j1.apertou[nome]) this.usarHabilidade(nome);
          }
        }
      }
    }
    this.apagao.atualizar(this, dt);
    for (let i = 0; i < this.inimigos.length; i++) {
      const e = this.inimigos[i];
      if (!e.vivo) continue;
      if (e.voador) { if (this.treino && !(e.desligado > 0)) this.ondas.guiar(this, e, dt); else this.voadores.controlar(this, e, dt, jogando && this.estado === 'jogando'); e.atualizar(dt); continue; }
      if (e.desligado > 0) this.apagao.segurar(e, dt);
      else if (!jogando) e.acelerar(0);
      else if (this.treino) this.ondas.guiar(this, e, dt);
      else if (e.chefe) e.atualizarIA(dt, t, this.acoesChefe);
      else controlarInimigo(e, this.base ? this.alvoNoBonus(e, t) : t, dt, g, this);
      e.atualizar(dt, 0);
      this.verificarDesvirar(e);
    }
    this.luta.atualizar(this, dt, jogando && this.estado === 'jogando');
    // Torres: só acordam com o tanque no alcance (e só enquanto se joga).
    for (let i = 0; i < this.torres.length; i++) this.torres[i].atualizar(dt, jogando && !this.treino ? t : null, this.acoesChefe);
    if (this.base) this.base.atualizar(dt, this.particulas, this.efeitosBase);
    d.seguir(this.focoX, this.focoY, t.direcao, this.terreno, dt);
    const pd = d.ficha.aparencia;   // v0.19.0: o drone não tem vida: pisca junto quando o tanque leva dano
    if (pd.piscarComTanque && t.piscar > 0 && !this.tanquePiscava) d.piscar = pd.piscar.duracao;
    this.tanquePiscava = t.piscar > 0;
    d.atualizar(dt);
    if (this.netuno.ima) this.netuno.puxar(this, dt);
    this.raios.atualizar(dt); this.armasTanque.atualizar(dt);
    if (d.carga) atualizarCarga(this, dt, EQUIPE_JOGADOR, this.pintar.dronesNovos);
    if (this.abelhas.lista.length) this.abelhas.atualizar(this, dt, jogando);
    if (this.tita.ativo) this.tita.atualizar(this, dt, EQUIPE_JOGADOR, this.pintar.tita);

    const p = this.f.ajustes.fisica;
    this.atualizarPassagemChefe();
    this.mundo.step(dt, p.iteracoesVelocidade, p.iteracoesPosicao);
    if (!this.apres) {   // apresentação do chefe: tiros e avisos ficam parados
      this.projeteis.atualizar(dt, g, this.terreno, this.veiculos, this.impactar);
      this.avisos.atualizar(this.tempo, this.aoAparecerAviso);
      this.voadores.atualizar(this, dt, jogando && this.estado === 'jogando');
    }
    if (this.minas.lista.length) this.minas.atualizar(dt, this.alvos, this.alturaChao, this.acoesMinas);
    if (this.pocas.length) atualizarPocas(this, dt);
    const cA = this.camera, mApoio = this.f.ajustes.apoioAereo.margem;
    for (let i = this.apres ? -1 : this.apoios.length - 1; i >= 0; i--) {
      const a = this.apoios[i];
      a.seguirCamera(cA.x - cA.meiaLargura, cA.x + cA.meiaLargura, cA.y + cA.meiaAltura, mApoio);
      a.atualizar(dt, this.alturaChao, this.acoesHab);
      if (!a.ativo) this.apoios.splice(i, 1);
    }
    this.verificarMortes();
    this.atualizarChefe(dt);
    if (jogando) { this.ondas.atualizar(dt, this); this.dicaDeInimigo(); }
    this.olharRobo.atualizar(this, dt);
    this.fumacasVeiculos(dt);
    this.agua.atualizar(this, dt);
    this.particulas.atualizar(dt);
    this.destrocos.atualizar(dt, g, this.terreno, this.particulas);
    this.cenario.destrutiveis.atualizar(dt, g, this.terreno, this.acoesObjetos);
    // Chegada do chefe: a câmera mostra o chefe e o tanque juntos por um instante
    // (os jogadores continuam no controle o tempo todo).
    const cc = this.f.ajustes.camera.chefe, cam = this.camera;
    const tq = toque.botoes ? this.f.toque.camera : null;   // celular: a ação fica fora da área dos botões (camera-toque.js)
    if (this.chefe && this.chefe.chassi && this.chefe.vivo) {
      // Luta de chefe: afasta um pouco (suave) e mantém os dois na tela.
      const ch = this.chefe, chx = ch.xCamera ?? ch.x, dist = Math.abs(chx - this.focoX) + 2 * ch.hw + cc.margem;
      const caber = cam.W / (dist * cam.ppmBase), zMax = ch.ficha.zoom || cc.zoom;
      const eq = tq && enquadrarNoToque(cam, tq, this.focoX, t.hw, chx, ch.hw, tq.chefe.folga, cc.zoomMinimo * tq.chefe.zoomMinimo, zMax);
      cam.definirZoom(eq ? eq.zoom : Math.max(cc.zoomMinimo, Math.min(zMax, caber)));
      if (this.focoChefe > 0) this.focoChefe -= dt;
      if (this.apres) {
        // apresentação: a câmera desliza até o chefe (kCamera 0 -> 1) e volta no fim
        const ra = this.f.historia.reproducao.apresentacao, k = this.apres.kCamera;
        const [z0, z1] = (ch.ficha.apresentacao || {}).zoom || [ra.zoom, ra.zoomFinal ?? ra.zoom], za = z0 + (z1 - z0) * this.apres.avanco;   // v0.36.0: a ficha do chefe pode pedir outro
        cam.definirZoom(cam.zoomAlvo + (za - cam.zoomAlvo) * k);
        // o chefe fica em "posicaoChefe" da largura da tela (sobra o lado esquerdo para o cartão)
        const alvoX = ch.x - ((ra.posicaoChefe || 0.5) - 0.5) * 2 * cam.meiaLargura;
        const normalX = this.focoX + (chx - this.focoX) * cc.seguirMeio;
        // e o chão embaixo dele em "pisoChefe" da altura (a esteira não fica atrás da faixa)
        const alvoY = ra.pisoChefe ? this.alturaChao(ch.x) + (ra.pisoChefe - 0.5) * 2 * cam.meiaAltura - cam.acimaDoAlvo : ch.y;
        cam.seguir(normalX + (alvoX - normalX) * k, this.focoY + (alvoY - this.focoY) * k, 0, dt, k > 0.2 ? null : this.alturaChao, k > 0.2 ? null : (t.vivo ? t : null));
      } else {
        const meio = this.focoChefe > 0 ? 0.5 : cc.seguirMeio;
        cam.seguir(eq ? eq.x : this.focoX + (chx - this.focoX) * meio, eq ? alturaNoToque(cam, tq, this.focoY, this.alturaChao(this.focoX), this.alturaChao(chx)) : this.focoY, 0, dt, eq ? null : this.alturaChao, t.vivo ? t : null);
      }
    } else {
      // Combate comum: puxa o foco para o alvo mais próximo e afasta um pouco se precisar.
      const cb = this.f.ajustes.camera.combate;
      let alvo = null, melhor = cb.alcance;
      if (t.vivo) {
        for (let i = 0; i < this.alvos.length; i++) {
          const e = this.alvos[i];
          if (!e.vivo || e.voador) continue;   // o Mosquito já fica na tela: a câmera continua mostrando os de chão
          const d = Math.abs(e.x - this.focoX);
          if (d < melhor) { melhor = d; alvo = e; }
        }
      }
      // Com alvo, o "olhar à frente" da câmera é anulado (recuando, ele empurraria o
      // inimigo para fora). O tanque nunca sai da tela: deslocamento ≤ meia tela - margem.
      const eq = tq && alvo && enquadrarNoToque(cam, tq, this.focoX, t.hw, alvo.x, alvo.hw || 2, tq.combate.folga, cb.zoomMinimo * tq.combate.zoomMinimo, 1);
      const lim = Math.max(0, cam.W / (2 * cam.ppm) - cb.margem);
      const desloc = eq ? eq.x - this.focoX - cam.antecipacao : alvo ? limitar((alvo.x - this.focoX) * cb.seguirMeio, -lim, lim) - cam.antecipacao : 0;
      this.deslocCombate = (this.deslocCombate || 0) + (desloc - (this.deslocCombate || 0)) * Math.min(1, cb.suavidade * dt);
      let zoom = 1;
      if (alvo) {
        const precisa = melhor + 2 * cb.margem;
        zoom = eq ? eq.zoom : Math.max(cb.zoomMinimo, Math.min(1, cam.W / (precisa * cam.ppmBase)));
      }
      if (!this.chefe) cam.definirZoom(zoom);
      // fase bônus: com o tanque perto da base, a câmera mostra a base inteira (sem esconder o tanque).
      // v0.18.2: a trava solta e volta aos poucos (ajustes.camera.base), sem pulo.
      const bs = this.base, cbs = this.f.ajustes.camera.base;
      const verRuina = bs && bs.caida && this.esperaResultado;
      if (verRuina) {
        // a base caiu: a câmera vai até a ruína (o resultado espera)
        cam.segurarEm(null);
        cam.definirZoom(1);
        cam.seguir(bs.x + cbs.verRuina, this.focoY + (this.alturaChao(bs.x) - this.focoY) * 0.5, 0, dt, this.alturaChao, null);
      } else if (bs && bs.vivo) {
        const limite = bs.x - bs.hw - cbs.folga + cam.meiaLargura, sobra = limite - (t.x - cam.meiaLargura + cbs.margem);
        const u = limitar(sobra / cbs.faixa, 0, 1);
        cam.segurarEm(limite, u * u * (3 - 2 * u), cbs.suavidade, dt);
      } else cam.segurarEm(null);
      if (!verRuina) cam.seguir(this.focoX + this.deslocCombate, eq ? alturaNoToque(cam, tq, this.focoY, this.alturaChao(this.focoX), this.alturaChao(alvo.x)) : this.focoY, t.vivo ? t.vx : 0, dt, eq ? null : this.alturaChao, t.vivo ? t : null);
    }
    // o drone nunca sai da tela (folgas em ajustes.camera.droneNaTela; o topo desconta o HUD)
    const dt2 = this.f.ajustes.camera.droneNaTela;
    if (dt2 && !(this.base && this.base.caida)) d.manterNaTela(cam.x - cam.meiaLargura, cam.x + cam.meiaLargura, cam.y - cam.meiaAltura, cam.y + cam.meiaAltura,
      dt2.folga, dt2.folga + dt2.topo * 2 * cam.meiaAltura);
    if (!this.treino) this.voadores.manterNaTela(this);
    if (this.dicaChefe && (this.dicaChefe.t += dt) > this.f.ajustes.hud.tempoDicaChefe) this.dicaChefe = null;
    this.hud.atualizar(dt, this);
  }

  // Desvira quando a barra enche (jogador) ou quando ninguém agiu a tempo (automático).
  verificarDesvirar(v) {
    if (v.progressoDesvirar >= 0.999 || (v.precisaDesvirar && v.tempoEsperandoDesvirar >= v.ficha.desvirar.tempoAutomatico)) {
      if (v === this.tanque) this.soltarY = true;   // o mesmo Y não solta o especial: precisa soltar e apertar de novo
      v.desvirar(this.alturaMaxima(v.x, v.hw));
      this.sons.tocar(som(v.ficha, 'desvirar'), v.x);
      this.particulas.anel(v.x, v.y, v.hw + 1, '#ffffff');
    }
  }

  // Assistência de mira do drone: o inimigo mais alinhado com a direção APONTADA (com o analógico solto, com a
  // mira), dentro do alcance. v0.36.1: antes era sempre com a mira, e entre dois inimigos a uns 20 graus a ajuda
  // da Coruja segurava no primeiro.
  assistirMiraDrone(dt) {
    const d = this.drone;
    const a = d.ficha.mira.assistencia;
    d.noAlvo = false;
    if (!a || (!a.forca && !a.freio)) return;
    const piv = d.pivoArma(tmp);
    let melhor = Infinity, alvoAng = 0;
    for (let i = 0; i < this.alvos.length; i++) {
      const e = this.alvos[i];
      if (!e.vivo) continue;
      const dx = e.x - piv.x, dy = e.y - piv.y;   // do pivô da arma: o tiro sai dali (v0.18.2)
      if (dx * dx + dy * dy > a.alcance * a.alcance) continue;
      const ang = anguloBalistico(dx, dy, d.arma.velocidade, this.mapa.gravidade * d.arma.gravidadeMult);
      const dif = Math.abs(normalizarAngulo(ang - (d.mexendo ? d.destino : d.anguloAlvo)));
      // v0.18.2: analógico apontando para fora do cone deste inimigo: a ajuda não segura a mira nele
      // (a da Coruja é forte e prendia numa torre longe, no caminho da virada)
      if (d.mexendo && dif > grausParaRad(a.cone)) continue;
      if (dif < melhor) { melhor = dif; alvoAng = ang; }
    }
    if (melhor < Infinity) d.assistir(alvoAng, dt);
  }

  // ---------------------------------------------------------------- combate
  atirarVeiculo(v) {
    if (!v.pronto()) return;
    const a = v.arma;
    if (a.feixe) { v.registrarTiro(); this.armasTanque.disparar(this, v, a); return; }   // v0.38.0
    // Turbo do drone: o aperto vira uma rajada (bloco "turbo" da arma).
    let k = 1;
    if (a.turbo && temEfeito(v, 'armasTurbo')) {
      k = a.turbo.multiplicadorDano;
      v.dados.rajada = a.turbo.rajada - 1;
      v.dados.tempoRajada = a.turbo.intervalo;
    }
    this.dispararCanhao(v, k);
    v.registrarTiro();
  }

  // Tiros restantes de uma rajada (não esperam a recarga do canhão).
  continuarRajada(v, dt) {
    if (!(v.dados.rajada > 0)) return;
    v.dados.tempoRajada -= dt;
    if (v.dados.tempoRajada > 0) return;
    v.dados.rajada--;
    v.dados.tempoRajada = v.arma.turbo.intervalo;
    this.dispararCanhao(v, v.arma.turbo.multiplicadorDano);
  }

  // Nitro: chama no escapamento, linhas de velocidade passando pelo tanque e, ao
  // começar, tranco + zoom rápido da câmera. Números em ficha.habilidades.rb.visual.
  // k = 1 durante o impulso, descendo até 0 na volta ao normal.
  efeitoImpulso(v, def, dir, k, comecou) {
    const vis = def.visual;
    if (!vis || !v.anim) return;
    const pt = this.particulas, tmp = this.tmpNitro || (this.tmpNitro = { x: 0, y: 0 });
    if (comecou) {
      if (vis.tremor) this.camera.tremer(vis.tremor);
      if (vis.zoom) this.camera.pulsar(vis.zoom);
      this.entrada.vibrar(0, 0.6, 180);
    }
    // Chama: sai do escapamento, para trás do movimento. Indo de ré (nitro para o
    // lado de trás do tanque), sai da ponta da frente, rente ao casco.
    const arte = v.arte;
    if (dir === v.direcao) arte.pontoNoMundo(v, arte.escapeAtual(), tmp);
    else { const pf = this.pontoFrente || (this.pontoFrente = { x: 0, y: 0 }); pf.x = arte.hw * 0.95; pf.y = 0.05; arte.pontoNoMundo(v, pf, tmp); }
    const n = comecou ? 6 : (Math.random() < k ? 2 : 0);
    for (let i = 0; i < n; i++) {
      pt.emitir(tmp.x, tmp.y - 0.15, v.vx - dir * (5 + Math.random() * 4), (Math.random() - 0.3) * 1.5,
        0.12 + Math.random() * 0.12, vis.tamanhoChama * (0.6 + Math.random() * 0.6) * (0.5 + 0.5 * k),
        vis.coresChama[i % vis.coresChama.length], 0, FOGO);
    }
    // Linhas de velocidade: riscos brancos que passam pelo tanque no sentido contrário.
    if (Math.random() < vis.linhas * k) {
      const lado = (Math.random() * 2 - 1);
      pt.emitir(v.x + dir * (v.hw + 1 + Math.random() * 3), v.y + lado * 1.6 + 0.4, v.vx - dir * 26, 0,
        0.16, 0.05, vis.corLinhas, 0, FAISCA);
    }
  }

  // Fumacinha do escapamento (mais forte ao acelerar) e fumaça preta com vida baixa.
  // Intervalos e cores em data/visuais.js.
  fumacasVeiculos(dt) {
    const fv = this.f.visuais.fumacaVidaBaixa, pt = this.particulas, tmp = this.tmpFumaca || (this.tmpFumaca = { x: 0, y: 0 });
    const FU = this.f.efeitos.fumaca, novos = !pt.antigos, ritmo = novos ? FU.ritmo : 1, maior = novos ? FU.tamanho : 1, fracao = novos ? this.fracaoFumaca : 1;
    for (let i = 0; i < this.veiculos.length; i++) {
      const v = this.veiculos[i];
      if (!v.vivo || !v.anim || !v.chassi) continue;   // (torres também estão na lista)
      const arte = v.arte, an = v.anim, fe = arte.vis.fumacaEscape;
      if (fe && arte.vis.detalhes.escapamento !== false) {
        // fúria (estágio > 0, chefes por imagem): mais fumaça
        const maisFumaca = v.estagio > 0 && arte.vis.furia ? arte.vis.furia.fumaca : 1;
        an.fumaca -= dt * (1 + Math.min(2, Math.abs(v.vx) * 0.4)) * maisFumaca;
        if (an.fumaca <= 0) {
          an.fumaca = fe.intervalo / this.fracaoFumaca / ritmo;
          arte.pontoNoMundo(v, arte.escapeFumaca ? arte.escapeFumaca() : arte.escapeAtual(), tmp);
          pt.emitir(tmp.x, tmp.y, -v.direcao * 0.4 + v.vx * 0.5, 0.9, fe.vida, fe.tamanho * maior * (0.8 + Math.random() * 0.4), fe.cor, 0.6, ESCURA);
        }
        // Motor Arretado: fumaça clara a mais do escapamento quando anda rápido
        if (v === this.tanque && this.sinaisModulos.andar && Math.abs(v.vx) > 2.5) { arte.pontoNoMundo(v, arte.escapeAtual(), tmp); this.sinalizar('andar', tmp.x, tmp.y); }
      }
      this.poeiraDoVeiculo(v, an, dt);
      if (v.ficha.sons && v.ficha.sons.passos) this.passosDoVeiculo(v, an, dt);
      if (v.vida < v.vidaMax * fv.abaixoDe) {
        an.fumacaPreta -= dt;
        if (an.fumacaPreta <= 0) {
          an.fumacaPreta = fv.intervalo / ritmo / fracao;
          arte.pontoNoMundo(v, arte.motor, tmp);
          pt.emitir(tmp.x + (Math.random() - 0.5) * 0.4, tmp.y, v.vx * 0.3 + (Math.random() - 0.5) * 0.4, 1.4 + Math.random(), 1.4,
            fv.tamanho * maior * (0.7 + Math.random() * 0.6) * Math.max(1, arte.hw / 2.5), fv.cor, 0.8, ESCURA);
        }
      }
    }
    for (let i = 0; i < this.torres.length; i++) {
      const t = this.torres[i];
      if (!t.vivo || t.vida >= t.vidaMax * fv.abaixoDe) continue;
      t.fumacaPreta = (t.fumacaPreta || 0) - dt;
      if (t.fumacaPreta > 0) continue;
      t.fumacaPreta = fv.intervalo * 1.5 / ritmo / fracao;
      pt.emitir(t.x + (Math.random() - 0.5) * t.hw, t.topo, (Math.random() - 0.5) * 0.4, 1.4 + Math.random(), 1.4,
        fv.tamanho * maior * (0.7 + Math.random() * 0.6), fv.cor, 0.8, ESCURA);
    }
  }

  // v0.28.0: passos do Titã. an.pisadas = pés que já tocaram o chão (contados pela animação: arte-tita-novo.js).
  // Parado, no ar e logo depois de um pouso (que tem o som dele): silêncio.
  passosDoVeiculo(v, an, dt) {
    const noAr = an.noAr || v.dados.noAr;
    an.tChao = noAr ? 0 : (an.tChao ?? 1) + dt;
    if (an.pisadas === an.pisadasOuvidas) return;
    const nova = an.pisadasOuvidas !== undefined || an.pisadas === 1;
    an.pisadasOuvidas = an.pisadas;
    if (nova && an.tChao > 0.3 && Math.abs(v.vx) > 0.4 && !v.capotado) this.sons.tocar(v.ficha.sons.passos, v.x);
  }

  // v0.25.0: poeira das rodas (andando rápido no chão) e do pouso, na cor do chão do mapa.
  poeiraDoVeiculo(v, an, dt) {
    const P = this.f.efeitos.poeira, pt = this.particulas, cor = this.mapa.chao.poeira;
    const r = v.ficha.rodas, noChao = v.y + r.alturaY - r.raio - this.terreno.alturaEm(v.x) < 0.45, cai = an.cai || 0;
    if (noChao && an.noAr && cai > P.pouso.velocidade) {
      const k = Math.min(1.6, cai / P.pouso.velocidade);
      pt.poeira(v.x, this.terreno.alturaEm(v.x), P.pouso.quantidade * k, P.pouso, cor, v.hw * 1.1, 2 + k);
    }
    an.noAr = !noChao; an.cai = noChao ? 0 : -v.chassi.getLinearVelocity().y;
    if (!noChao || Math.abs(v.vx) < P.rodas.velocidade) return;
    an.poeira = (an.poeira || 0) - dt;
    if (an.poeira > 0) return;
    an.poeira = P.rodas.intervalo / this.fracaoFumaca / (this.mapa.chao.poeiraQuanto || 1);
    const x = v.x - Math.sign(v.vx) * v.hw * 0.85;
    pt.poeira(x, this.terreno.alturaEm(x), 1, P.rodas, cor, 0.3, 1);
  }

  // v0.38.0: os canos evoluídos são compridos. Se houver morro, prédio (base) ou inimigo entre o centro da torre e a
  // boca "p", o tiro nasce onde o caminho foi bloqueado (nunca do outro lado). Só tanque com peças acopladas.
  desimpedir(v, p) {
    const q = this.tmpPivo || (this.tmpPivo = { x: 0, y: 0 }), t = v.ficha.torre;
    if (!v.arte.pivoCano || !v.arte.pivoCano(v, q)) return p;
    const px = q.x, py = q.y, c = v.corpo(), s = Math.sin(c.angulo), k = Math.cos(c.angulo), b = this.base && this.base.vivo ? this.base : null;
    let x0 = c.x + t.x * v.direcao * k - t.y * s, y0 = c.y + t.x * v.direcao * s + t.y * k;
    const naBase = b && b.contem(x0, y0, 0);   // o tanque pode passar na frente da base: aí ela não bloqueia
    const preso = (x, y) => y <= this.terreno.alturaEm(x) || (b && !naBase && b.contem(x, y, 0))
      || this.veiculos.some((e) => e.vivo && e.equipe !== v.equipe && e.contem && e.contem(x, y, 0.1));
    for (const [x1, y1] of [[px, py], [p.x, p.y]]) {
      const ax = x0, ay = y0, n = Math.max(1, Math.ceil(Math.hypot(x1 - ax, y1 - ay) / 0.08));
      for (let i = 1; i <= n; i++) {
        const x = ax + (x1 - ax) * i / n, y = ay + (y1 - ay) * i / n;
        if (preso(x, y)) { p.x = x0; p.y = y0; return p; }
        x0 = x; y0 = y;
      }
    }
    return p;
  }

  dispararCanhao(v, k) {
    const a = v.arma;
    v.pontaCano(tmp);
    if (v === this.tanque) this.desimpedir(v, tmp);
    let ang = v.anguloMundoCano() + grausParaRad(aleatorioEntre(-a.dispersao, a.dispersao));
    const mult = k * (v.ficha.canhao.multiplicadorDano || 1) * v.multDano * multiplicador(v, 'danoCausadoMult');
    // v0.13.0: arma principal teleguiada (mísseis do Titã). "acerto" = chance de perseguir o
    // alvo; nos outros tiros, sem alvo e com um desvio extra de até "erro" graus.
    const gd = v.equipe === EQUIPE_JOGADOR ? a.guiado : null;
    let alvo = null;
    if (gd) {
      if (Math.random() < (gd.acerto ?? 1)) alvo = this.alvoNoCone(tmp.x, tmp.y, ang, grausParaRad(gd.cone), gd.alcance);
      else ang += grausParaRad(aleatorioEntre(-(gd.erro || 0), gd.erro || 0));
    }
    this.projeteis.disparar(a, tmp.x, tmp.y, Math.cos(ang) * a.velocidade, Math.sin(ang) * a.velocidade, v.equipe, mult,
      alvo, alvo ? grausParaRad(gd.curvaMaxima) : 0);
    this.sons.tocar(som(a, 'tiro'), v.x);
    if (a.recuo) v.aplicarImpulso(-Math.cos(ang) * a.recuo, -Math.sin(ang) * a.recuo);
    this.efeitoDisparo(tmp.x, tmp.y, ang, a);
    if (v === this.tanque && this.sinaisModulos.tiro) this.sinalizar('tiro', tmp.x, tmp.y, ang);
    if (a.antebraco) { const n = v.dados.mao || 0, g = v.anim.golpe || (v.anim.golpe = [0, 0]); g[n] = 1; v.dados.mao = 1 - n; }   // Titã: os braços se revezam
    else v.marcarTiro();
    if (v === this.tanque) this.entrada.vibrar(0, a.disparo.vibracao, 120);
  }

  atirarDrone() {
    const d = this.drone;
    if (!d.pronto()) return;
    // Turbo: troca para a armaTurbo da ficha do drone (ex.: mísseis).
    const a = d.armaTurbo && temEfeito(this.tanque, 'armasTurbo') ? d.armaTurbo : d.arma;
    d.pontaArma(tmp);
    const ang = d.angulo + grausParaRad(aleatorioEntre(-a.dispersao, a.dispersao));
    const mult = (d.ficha.multiplicadorDano || 1) * this.ajudaJ2.forca(this), g = a.guiado;
    const alvo = g ? this.alvoNoCone(tmp.x, tmp.y, ang, grausParaRad(g.cone), g.alcance) : null;
    if (a.raio) { this.raios.disparar(this, a, EQUIPE_JOGADOR, mult); d.pontaArma(tmp); }   // v0.37.0: sem projétil
    else this.projeteis.disparar(a, tmp.x, tmp.y, Math.cos(ang) * a.velocidade, Math.sin(ang) * a.velocidade, EQUIPE_JOGADOR,
      mult, alvo, g ? grausParaRad(g.curvaMaxima) : 0);
    d.registrarTiro(a);
    this.sons.tocar(som(a, 'tiro'), tmp.x);
    d.arte.marcarTiro(a);   // clarão na boca e recuo do cano (só visual)
    this.efeitoDisparo(tmp.x, tmp.y, ang, a);
    if (this.sinaisModulos.tiroDrone) this.sinalizar('tiroDrone', tmp.x, tmp.y, ang);
    if (a.disparo.vibracao) this.entrada.vibrar(1, a.disparo.vibracao, 60);
  }

  // ------------------------------------------------------- habilidades
  // Inimigo vivo mais próximo dentro do cone (rad, para cada lado) e do alcance.
  alvoNoCone(x, y, ang, cone, alcance) {
    let melhor = null, md = alcance * alcance;
    for (let i = 0; i < this.alvos.length; i++) {
      const e = this.alvos[i];
      if (!e.vivo) continue;
      const dx = e.x - x, dy = e.y - y, d2 = dx * dx + dy * dy;
      if (d2 > md) continue;
      if (Math.abs(normalizarAngulo(Math.atan2(dy, dx) - ang)) > cone) continue;
      md = d2; melhor = e;
    }
    return melhor;
  }

  alvosNaTela(lista) {
    lista.length = 0;
    const c = this.camera, m = c.meiaLargura;
    for (let i = 0; i < this.alvos.length; i++) {
      const e = this.alvos[i];
      if (e.vivo && Math.abs(e.x - c.x) < m) lista.push(e);
    }
    lista.sort((a, b) => a.x - b.x);
    return lista;
  }

  // Apoio aéreo: entra pela borda de trás da tela e sai pela da frente. O percurso
  // acompanha a câmera a cada quadro (ApoioAereo.seguirCamera).
  chamarApoio(def, v) {
    const c = this.camera, m = c.meiaLargura + this.f.ajustes.apoioAereo.margem, dir = v.direcao;
    const a = new ApoioAereo(def, c.x - dir * m, c.x + dir * m, v.y);
    a.seguirCamera(c.x - c.meiaLargura, c.x + c.meiaLargura, c.y + c.meiaAltura, this.f.ajustes.apoioAereo.margem);
    a.x = a.x0;
    this.apoios.push(a);
    return a;
  }

  // Mina (v0.47.0): lançada para o lado em que o tanque está virado.
  soltarMina(v, d) {
    const x = v.x + v.direcao * v.hw * 0.6, y = v.y + v.hh, xa = this.ondeCaiMina(v, d);
    const mult = multPoderes(v) * v.multDano * (d.multDano || 1);   // multDano: nível da peça
    this.minas.lancar(d, x, y, xa, this.terreno.alturaEm(xa), mult, this.acoesMinas);
    this.particulas.anel(x, y, 0.8, '#ffd23f');
  }

  // Um pouco antes do inimigo de chão mais perto naquele lado; sem ninguém na
  // faixa, a distancia da ficha. Nunca dentro do paredão das pontas do mapa.
  ondeCaiMina(v, d) {
    const dir = v.direcao, t = this.mapa.terreno, borda = t.paredeBorda + 1;
    let e = null, perto = d.alcanceMaximo;
    for (let i = 0; i < this.alvos.length; i++) {
      const q = this.alvos[i], dx = (q.x - v.x) * dir;
      if (q.vivo && !q.voador && dx >= d.alcanceMinimo && dx <= perto) { perto = dx; e = q; }
    }
    let longe = d.distancia;
    if (e) {
      // Quem vem de frente: mira onde ele está agora. Se avançar, encosta nela no ar; se frear, ela arma já no alcance dele.
      // De quem foge, conta o quanto ele anda até ela armar.
      const foge = Math.max(0, (e.vx || 0) * dir) * (Math.max(d.tempoMinimo, perto / d.velocidadeVoo) + d.armar);
      longe = Math.max(d.alcanceMinimo, Math.min(d.alcanceMaximo, perto + foge - (e.hw || 0) - d.antesDoInimigo));
    }
    return Math.max(borda, Math.min(t.comprimento - borda, v.x + dir * longe));
  }

  // Investida: inimigo (ou torre) encostado na frente do tanque leva dano e
  // empurrão, uma vez por investida. Números na ficha da habilidade.
  contatoInvestida(v, d, atingidos) {
    const dir = v.direcao;
    for (let i = 0; i < this.alvos.length; i++) {
      const e = this.alvos[i];
      if (!e.vivo || atingidos.includes(e)) continue;
      const dx = (e.x - v.x) * dir;
      if (dx < 0 || dx > v.hw + e.hw + (d.alcance || 0.3) || Math.abs(e.y - v.y) > v.hh + e.hh + 1) continue;
      atingidos.push(e);
      const mult = multPoderes(v) * v.multDano * multiplicador(v, 'danoCausadoMult');
      const real = this.estado === 'vitoria' ? 0 : e.receberDano(d.dano * mult);
      if (real > 0) this.carregarEspecial(d, real, e);
      e.aplicarImpulso(dir * d.empurrao, d.empurraoVertical || 0);
      if (d.recuo) v.aplicarImpulso(-dir * d.recuo, 0);
      const px = v.x + dir * v.hw, py = v.y;
      this.particulas.anel(px, py, 1.6, '#ffffff');
      for (let k = 0; k < 14; k++) {
        this.particulas.emitir(px, py + aleatorioEntre(-0.4, 0.6), dir * aleatorioEntre(2, 8), aleatorioEntre(1, 6),
          0.3 + Math.random() * 0.3, 0.12, k % 2 ? '#ffd23f' : '#fff3b0', 1, FAISCA);
      }
      this.camera.tremer(d.tremor ?? this.f.ajustes.camera.tremor.eventos.investidaPadrao);
      this.sons.tocar(d.somImpacto, px);
      this.entrada.vibrar(0, 0.8, 180);
    }
  }

  // Pulo a Jato (v0.13.0): o ponto mais alto que o centro do veículo pode alcançar —
  // alturaMaxima acima do chão (ficha da peça) e sem sair pelo topo da tela.
  tetoPulo(v, d) {
    const cam = this.camera, folga = (v.ficha.torre.y + v.ficha.torre.raio) + 0.6;
    return Math.min(this.terreno.alturaEm(v.x) + d.alturaMaxima, cam.y + cam.meiaAltura * (1 - 2 * this.f.ajustes.camera.manterNaTela.margemTopo) - folga);
  }

  // Arma do drone: o tiro normal, o do Turbo e as marcadas com doDrone (Olhar, mini-abelhas).
  armaDoDrone(arma) {
    const d = this.drone;
    return arma === d.arma || arma === d.armaTurbo || !!arma.doDrone;
  }

  // Dano causado pelos jogadores enche o especial do tanque (pesos da ficha).
  // Dano em chefão conta "pesoChefe" (a luta do chefe tem muito mais vida para tirar).
  carregarEspecial(arma, real, alvo) {
    const esp = this.habTanque.defs.especial;
    if (!esp || this.treino || (arma.id && arma.id === esp.arma)) return;   // o próprio especial não recarrega
    // Tiros que ainda estavam no ar (ou o helicóptero) acertando depois da derrota não carregam nada.
    if (!this.tanque.vivo) return;
    const doDrone = this.armaDoDrone(arma);
    const pesoAlvo = alvo && alvo.chefe && esp.pesoChefe !== undefined ? esp.pesoChefe : 1;
    const q = real * pesoAlvo * (doDrone ? esp.pesoDrone : esp.pesoTanque) * multiplicador(this.tanque, 'cargaEspecialMult');
    if (this.habTanque.carregar(q)) {
      this.hud.mensagem(this.hud.comBotao(this.f.textos.especialPronto), 2.5);
      if (this.dicaEspecialAtiva) { this.dicaEspecialAtiva = false; if (this.hud.dicaLinhas === this.linhasEspecial) this.hud.dicaTempo = 0; if (this.registro) this.registro.marcarDica('especial'); }
      this.sons.tocar(esp.somPronto, this.tanque.x);
      this.entrada.vibrar(0, 0.5, 200);
    }
  }

  efeitoDisparo(x, y, ang, arma) {
    const c = Math.cos(ang), s = Math.sin(ang), chama = this.particulas.antigos || corNeutra(arma.disparo.cor) ? BRASA : FOGO;
    if (arma.disparo.estrela) this.particulas.estrela(x + c * arma.disparo.estrela * 0.3, y + s * arma.disparo.estrela * 0.3, arma.disparo.estrela);
    for (let k = 0; k < arma.disparo.particulas; k++) {
      const v = 4 + Math.random() * 6;
      this.particulas.emitir(x, y, c * v + (Math.random() - 0.5) * 3, s * v + (Math.random() - 0.5) * 3,
        0.15 + Math.random() * 0.15, arma.disparo.tamanho || arma.projetil.raio * 1.5, arma.disparo.cor, 0, chama);
    }
    // v0.18.2: faíscas finas e gotinhas que caem (disparo.faiscas / disparo.gotas na ficha da arma)
    const fa = arma.disparo.faiscas, go = arma.disparo.gotas, f = this.particulas.densidade ?? 1;
    if (fa) for (let k = 0; k < fa.quantidade; k++) {
      if (Math.random() > f) continue;
      const a2 = ang + (Math.random() - 0.5) * (fa.abertura || 0.9), v = 6 + Math.random() * 6;
      this.particulas.emitir(x, y, Math.cos(a2) * v, Math.sin(a2) * v, 0.1 + Math.random() * 0.06, fa.tamanho || 0.07, fa.cor || arma.disparo.cor, 0, FAISCA);
    }
    if (go) for (let k = 0; k < go.quantidade; k++) {
      if (Math.random() > f) continue;
      this.particulas.emitir(x, y, c * (2 + Math.random() * 3) + (Math.random() - 0.5) * 2, s * 3 + 1 + Math.random() * 1.5,
        0.25 + Math.random() * 0.12, go.tamanho || 0.08, go.cor || arma.disparo.cor, -9);
    }
  }

  usarHabilidade(nome) {
    const def = this.drone.usar(nome);
    if (!def || !this.tanque.vivo) return;
    const cor = def.visual ? def.visual.cor : '#ffffff';
    if (def.acao) acaoDrone(this, def, EQUIPE_JOGADOR);   // v0.11.2: Estalinhos, Bexiga (age nos inimigos)
    // v0.12.0: ativo com "acao" E efeito no tanque (Enxame: cura aos poucos) faz as duas coisas
    if (!def.acao || def.efeito.curaPorSegundo || def.efeito.danoRecebidoMult) {
      aplicarModificador(this.tanque, def);
      this.sons.tocar(som(def, 'liga'), this.tanque.x);
      if (def.efeito.armasTurbo) this.sons.tocar(som(def, 'armas'), this.drone.x);
      // a bolha (Escudo) já aparece encolhendo em volta do veículo: sem anel solto (v0.13.1)
      if (!def.visual || def.visual.tipo !== 'bolha') this.particulas.anel(this.tanque.x, this.tanque.y, this.tanque.hw + 1.5, cor);
    }
    this.particulas.anel(this.drone.x, this.drone.y, 1.5, cor);
    if (this.sinaisModulos.usarDrone) this.sinalizar('usarDrone', this.drone.x, this.drone.y);
    this.entrada.vibrar(1, 0.3, 100);
  }

  // ------------------------------------------------------------- módulos (v0.11.0)
  // Sinal de um módulo agindo (data/equipamentos/*-modulos.js, bloco "sinal"): faíscas,
  // fumacinha e anéis do sistema de partículas (pré-desenhados). Sem módulo equipado com
  // esse "quando", a lista não existe e ninguém chama isto.
  sinalizar(quando, x, y, ang) {
    const l = this.sinaisModulos[quando];
    if (!l) return;
    const pt = this.particulas;
    for (let i = 0; i < l.length; i++) {
      const s = l[i], d = s.def;
      if (d.intervalo && this.tempo - s.t < d.intervalo) continue;
      s.t = this.tempo;
      const c = ang === undefined ? null : Math.cos(ang), sn = ang === undefined ? null : Math.sin(ang);
      for (let k = 0; k < (d.faiscas || 0); k++) {
        const a = c === null ? Math.random() * Math.PI * 2 : ang + (Math.random() - 0.5) * 1.2, v = 4 + Math.random() * 7;
        pt.emitir(x, y, Math.cos(a) * v, Math.sin(a) * v + 1.5, 0.25 + Math.random() * 0.25, 0.09, k % 3 ? d.cor : '#fff3b0', -6, FAISCA);
      }
      for (let k = 0; k < (d.fumaca || 0); k++) {
        pt.emitir(x + (Math.random() - 0.5) * 0.3, y, (Math.random() - 0.5) * 0.8, 0.8 + Math.random() * 0.6, 0.9, 0.22 + Math.random() * 0.12, d.cor, 0.4, FUMACA);
      }
      if (d.anel) pt.anel(x, y, d.anel, d.cor);
      if (d.anelTanque && this.tanque.vivo) pt.anel(this.tanque.x, this.tanque.y + 0.4, d.anelTanque, d.cor);
    }
  }

  // Esteira Grudenta: poeira atrás das rodas subindo rampa (casco inclinado para cima, andando).
  sinalSubida(t) {
    const sobe = Math.sin(t.angulo) * Math.sign(t.vx);
    if (Math.abs(t.vx) < 1 || sobe < 0.2) return;
    this.sinalizar('subida', t.x - Math.sign(t.vx) * t.hw * 0.8, t.y - t.hh);
  }

  // Fim de uma onda vencida (src/game/ondas.js): Kit Remendo conserta o tanque.
  ondaVencida() {
    this.olharRobo.festejar();
    const cura = this.efeitosModulos.curaFimOnda, t = this.tanque;
    if (!cura || !t.vivo || this.estado !== 'jogando') return;
    const antes = t.vida;
    t.vida = Math.min(t.vidaMax, t.vida + t.vidaMax * cura);
    const ganho = Math.round(t.vida - antes);
    if (ganho <= 0) return;
    this.sinalizar('fimOnda', t.x, t.y + 0.4);
    if (this.numeros.length >= 6) this.numeros.shift();
    this.numeros.push({ x: t.x, y: t.y + t.hh + 1.2, texto: '+' + ganho, t: 0 });
  }

  explodir(arma, x, y, equipe, mult, alvoDireto) {
    const ex = arma.explosao, ui = this.ultimoImpacto || (this.ultimoImpacto = { x: 0, y: 0 });
    ui.x = x; ui.y = y;
    // estilo 'respingo' (chiclete, tinta: v0.11.2): sem fogo nem fumaça, só o anel e o respingo do efeito
    if (ex.estilo === 'respingo') this.particulas.anel(x, y, arma.raioExplosao * 0.8, ex.cores[0]);
    else this.particulas.explosao(x, y, ex, arma.raioExplosao);
    this.sons.tocar(som(arma, 'explosao'), x);
    if (ex.tremor) this.camera.tremer(ex.tremor);
    const R = arma.raioExplosao;
    // v0.27.1: danoInimigos (explosão do time do jogador) e danoBase, se a ficha da arma tiver, valem no lugar de "dano"
    const danoArma = equipe === EQUIPE_JOGADOR && arma.danoInimigos !== undefined ? arma.danoInimigos : arma.dano;
    this.cenario.destrutiveis.explosao(x, y, R, danoArma, this.acoesObjetos);
    if (arma.cratera && !alvoDireto) this.abrirCratera(arma.cratera, x, y);
    const efAlvo = arma.efeitoAlvo;          // chiclete, tinta (v0.11.2)
    if (efAlvo) respingo(this, x, y, efAlvo);
    for (let i = 0; i < this.veiculos.length; i++) {
      const v = this.veiculos[i];
      if (!v.vivo) continue;
      const dx = v.x - x, dy = v.y - y;
      const dist = Math.hypot(dx, dy);
      let frac = 0;
      if (v === alvoDireto) frac = 1;
      else {
        const borda = v.distanciaAte ? v.distanciaAte(x, y, true) : Math.max(0, dist - v.hw * 0.5);   // tentáculo: até o corpo
        if (borda < R) frac = 1 - borda / R;
      }
      if (frac <= 0) continue;
      if (arma.impulso) {
        const n = dist > 0.01 ? dist : 1;
        v.empurrar(dx / n * arma.impulso * frac, (dy / n + 0.5) * arma.impulso * frac);
      }
      // Depois da vitória, projéteis ainda no ar não causam dano (não vira "fim de jogo").
      if (v.equipe !== equipe && this.estado !== 'vitoria') {
        if (efAlvo) marcarAlvo(this, v, efAlvo);
        if (!(arma.dano > 0)) continue;
        const cru = v === this.base && arma.danoBase !== undefined ? arma.danoBase : danoArma;
        const real = this.ferir(arma, v, cru * mult * frac, equipe);
        if (v === this.tanque && real > 0) {
          if (ex.vibracao) this.entrada.vibrar(0, ex.vibracao, 200);
          this.sons.tocar(som(v.ficha, 'dano'), v.x);
        }
      }
    }
  }

  // Dano de uma arma em um alvo, com as regras de cada um (explosões e, desde a v0.37.0, o raio do Vaga-lume).
  ferir(arma, v, dano, equipe) {
    if (this.estado === 'vitoria') return 0;
    // v0.12.1: bônus do drone contra chefes (ficha do drone, campo danoChefe; a Coruja)
    const bonus = v.chefe && equipe === EQUIPE_JOGADOR && this.fichaDrone.danoChefe && this.armaDoDrone(arma) ? this.fichaDrone.danoChefe : 1;
    // v0.32.0: o drone vale mais em quem tem "danoDrone" na ficha (tentáculos do Polvo)
    const doDrone = v.ficha.danoDrone && equipe === EQUIPE_JOGADOR && this.armaDoDrone(arma) ? v.ficha.danoDrone : 1;
    // v0.13.0: arma.fracaoChefe = fração do dano no chefe (mísseis da Chuva de Mísseis)
    const noChefe = (v.chefe || v.pontoFraco) && arma.fracaoChefe !== undefined ? arma.fracaoChefe : 1;
    // v0.27.1: arma.maximoTanque = teto de uma explosão no tanque, em fração da vida cheia
    const teto = v === this.tanque && arma.maximoTanque ? v.vidaMax * arma.maximoTanque : Infinity;
    if (v.pontoFraco) v.arma = arma;   // a boca do Tubarão quer saber quem a acertou
    const real = v.receberDano(Math.min(teto, dano) * bonus * doDrone * noChefe);
    if (equipe === EQUIPE_JOGADOR && real > 0) { this.carregarEspecial(arma, real, v); if (this.armaDoDrone(arma)) this.ajudaJ2.acertou(); }
    return real;
  }

  // INIMIGO-BOMBA (v0.27.0, bloco "bomba" da ficha). Chamada uma vez só por bicho, na hora de tirá-lo da partida.
  //   explodiu sozinho: dano do time inimigo (tanque ou base), sem pontos nem diamantes;
  //   foi destruído: a mesma explosão, mas do time do jogador, e as outras bombas até cadeia.raio também caem.
  // Uma explosão de bomba por vez, a cada cadeia.intervalo: quem ainda não pode explodir devolve false e
  // continua na lista (já sem vida) até a vez dele. Assim a cadeia se espalha sem recursão.
  explodirBomba(e, b) {
    if (this.tempo < this.proximaBomba) return false;
    this.proximaBomba = this.tempo + b.cadeia.intervalo;
    const arma = this.f.armas[b.arma], so = e.dados.sozinha;
    if (so) e.dados.semPontos = true;
    // na base (parede grande) conta a beirada, não o centro dela
    const base = this.base, naBase = so && base && base.vivo && Math.abs(base.x - e.x) - base.hw < arma.raioExplosao;
    this.explodir(arma, e.x, e.y, so ? EQUIPE_INIMIGA : EQUIPE_JOGADOR, so ? e.multDano : 1, naBase ? base : null);
    if (!so) for (const o of this.inimigos) {
      if (o !== e && o.vivo && o.ficha.bomba && Math.hypot(o.x - e.x, o.y - e.y) <= b.cadeia.raio) { o.vida = 0; o.vivo = false; }
    }
    return true;
  }

  // Dica da primeira vez que um tipo de inimigo aparece na tela (textos.dicaInimigo); espera outra dica sair.
  dicaDeInimigo() {
    const pr = this.registro, l = this.f.textos.dicaInimigo, h = this.hud;
    if (!pr || h.dicaTempo > 0 || h.falando || (this.desempenho && this.desempenho.lab.testando)) return;
    if (this.tanque.voa && !pr.dicaVista('netuno')) { h.dica(this.f.textos[toque.botoes ? 'netunoDicaToque' : this.droneManual ? 'netunoDicaDois' : 'netunoDica'], this.f.ajustes.hud.tempoDica); pr.marcarDica('netuno'); return; }
    for (const e of this.inimigos) {
      const id = e.ficha.id;
      if (!e.vivo || !l[id] || Math.abs(e.x - this.camera.x) > this.camera.meiaLargura || pr.dicaVista(id)) continue;
      h.dica(l[id], this.f.ajustes.hud.tempoDica);
      pr.marcarDica(id);
      return;
    }
  }

  verificarMortes() {
    for (let i = this.inimigos.length - 1; i >= 0; i--) {
      const e = this.inimigos[i];
      if (e.vivo) continue;
      if (e.ficha.bomba && !this.explodirBomba(e, e.ficha.bomba)) continue;   // espera a vez (reação em cadeia)
      this.inimigos.splice(i, 1);
      if (e.chefe) { this.comecarDerrotaChefe(e); continue; }
      if (!e.dados.semPontos) {
        this.pontos += e.ficha.pontos || 0;
        const pi = this.bonus && this.bonus.diamantes.porInimigo;
        this.ganharDiamantes(pi && pi[e.ficha.id] !== undefined ? pi[e.ficha.id] : this.diamantesDe(e.ficha), e.x, e.y + 2);
      }
      this.ondas.inimigoDerrotado(e);
      if (e.voador) { this.veiculos.splice(this.veiculos.indexOf(e), 1); this.voadores.derrubar(this, e); continue; }   // cai e explode sem segurar a onda
      this.removerVeiculo(e);
    }
    for (let i = this.torres.length - 1; i >= 0; i--) {
      const tr = this.torres[i];
      if (tr.vivo) continue;
      this.torres.splice(i, 1);
      if (!tr.dados.semPontos) {
        this.pontos += tr.ficha.pontos || 0;
        this.ganharDiamantes(this.diamantesDe(tr.ficha), tr.x, tr.topo + 2);
      }
      this.removerVeiculo(tr);
    }
    // fase bônus: a base caiu = fim (o jogador leva os diamantes)
    if (this.base && !this.base.vivo && this.base.chassi && this.estado === 'jogando') {
      const q = this.base.ficha.queda;
      this.particulas.explosao(this.base.x, this.base.y, q.explosao, q.raio);
      this.camera.tremer(q.tremor);
      this.base.destruir();
      this.esperaResultado = q.verRuina;
      this.terminarBonus('base');
      return;
    }
    const t = this.tanque;
    if (!t.vivo && t.chassi) {
      this.removerVeiculo(t);
      this.estado = 'fim';
      this.tempoFim = 0;
      this.entrada.vibrar(0, 1, 500);
      this.entrada.vibrar(1, 1, 500);
      this.sons.interface('fimDeJogo');
      this.finalizarPartida(false);
    }
  }

  removerVeiculo(v) {
    const ex = v.ficha.explosaoMorte;
    if (ex) {   // (a bomba não tem: a explosão dela já foi desenhada)
      this.particulas.explosao(v.x, v.y, ex, v.hw * 2, v.chefe);
      this.camera.tremer(ex.tremor);
    }
    this.sons.tocar(som(v.ficha, 'destruido'), v.x);
    this.soltarPecas(v);
    const ob = this.f.destruicao.objetos;
    this.cenario.destrutiveis.explosao(v.x, v.y, v.hw * 2, v.chefe ? ob.danoChefe : ob.danoVeiculo, this.acoesObjetos);
    v.destruir();
    const i = this.veiculos.indexOf(v);
    if (i >= 0) this.veiculos.splice(i, 1);
  }

  // ------------------------------------------------------------ destruição
  // Valores da destruição de um veículo/torre/chefe: padrão + bloco "destruicao" da ficha.
  cfgDestruicao(v) {
    const d = this.f.destruicao, c = this.cacheDestruicao || (this.cacheDestruicao = new Map());
    let r = c.get(v.ficha);
    if (!r) { r = { ...(v.chefe ? d.chefes : d.veiculos), ...(v.ficha.destruicao || {}) }; c.set(v.ficha, r); }
    return r;
  }

  pecasDe(v) { return this.f.destruicao.ligada ? v.arte.pecasDoVeiculo(v, this.cfgDestruicao(v)) : []; }

  // Explosão no chão: cava, refaz a física e o desenho só daquele trecho, e o que estava em
  // cima desce. def = bloco "cratera" da ficha da arma.
  abrirCratera(def, x, y) {
    const cfg = this.f.destruicao.crateras, t = this.terreno;
    if (!this.f.destruicao.ligada || !cfg.ligada || y - t.alturaEm(x) > cfg.alturaMaxima) return;
    const f = t.cavar(x, def.raio, def.profundidade, cfg);
    if (!f) return;
    if (!t.liso) this.chao.refazer(f.de, f.ate);
    this.cenario.terrenoMudou(f.de, f.ate);
    if (f.junta) this.cenario.terrenoMudou(f.junta.de, f.junta.ate);
    if (!t.liso) this.cenario.destrutiveis.assentar(f.de, f.ate);
    for (let i = 0; i < this.torres.length; i++) {
      const tr = this.torres[i];
      if (tr.x + tr.hw > f.de && tr.x - tr.hw < f.ate) tr.assentar(this.alturaMinima(tr.x, tr.hw));
    }
    const PC = this.f.efeitos.poeira.cratera;
    this.particulas.poeira(x, t.alturaEm(x), Math.min(PC.maximo, PC.porMetro * def.raio), PC, this.mapa.chao.poeira, def.raio * 0.8, 2.5);
    // terra, pedrinhas e neve espirrando
    const cores = this.mapa.chao.cratera.respingo, n = Math.ceil(cfg.respingo * def.raio * this.particulas.densidade), yc = t.alturaEm(x);
    for (let i = 0; i < n; i++) {
      const u = aleatorioEntre(-1, 1), v = 2.5 + def.raio * 1.6;
      this.particulas.emitir(x + u * def.raio * 0.5, yc + 0.2, u * v * 0.8 + aleatorioEntre(-0.6, 0.6), aleatorioEntre(0.6, 1.3) * v,
        aleatorioEntre(0.6, 1.1), aleatorioEntre(0.07, 0.12 + def.raio * 0.04), cores[i % cores.length], -14);
    }
  }

  // Uma peça sai voando do ponto (cx, cy). grande = solta fumaça.
  lancarPeca(p, cx, cy, cfg, grande, vx) {
    const dx = p.x - cx, dy = p.y - cy, n = Math.hypot(dx, dy) || 1, f = cfg.forca * aleatorioEntre(0.55, 1.2);
    const robo = p.modo === ROBO, op = this.opPeca || (this.opPeca = {});
    op.vida = cfg.vida * aleatorioEntre(0.8, 1.15); op.sumir = cfg.sumir;
    op.quique = cfg.quique; op.atrito = cfg.atrito; op.modo = p.modo; op.fumacaCada = grande ? cfg.fumacaCada / this.fracaoFumaca / (this.particulas.antigos ? 1 : this.f.efeitos.fumaca.ritmo) : 0; op.escala = p.escala || 1;
    const lado = Math.abs(dx) < 0.2 ? aleatorioEntre(-0.6, 0.6) : dx / n;
    this.destrocos.soltar(p.fig, p.x, p.y, p.ang, p.sx, lado * f + (vx || 0) * 0.5, dy / n * f * 0.6 + cfg.subir * aleatorioEntre(0.7, robo ? 1.5 : 1.25),
      grausParaRad(cfg.giro) * aleatorioEntre(-1, 1), op);
  }

  // Veículo destruído: todas as peças dele voam a partir do meio da explosão.
  soltarPecas(v) {
    const cfg = this.cfgDestruicao(v), l = this.pecasDe(v);
    const tam = (p) => p.fig.w * p.fig.h * p.fig.mpp * p.fig.mpp;
    l.sort((a, b) => tam(b) - tam(a));
    for (let i = 0; i < l.length; i++) this.lancarPeca(l[i], v.x, v.y - v.hh * 0.5, cfg, i < cfg.fumacaPecas && l[i].modo !== ROBO, v.vx);
  }

  // Fim da pista para o tanque (terreno.fimDoTanque, v0.32.0): perto do fim do mapa ele só não avança mais; ré e
  // pancadas para trás continuam livres.
  segurarNoFim() {
    const f = this.mapa.terreno.fimDoTanque, t = this.tanque;
    if (this.treino && t.chassi) {   // área de teste: não sobe os paredões das pontas
      const [a, b] = this.mapa.terreno.pontas, lado = t.x < a ? -1 : t.x > b ? 1 : 0;
      if (lado) for (const q of [t.chassi, ...t.rodas]) { const v = q.getLinearVelocity(); if (v.x * lado > 0) q.setLinearVelocity(new planck.Vec2(0, v.y)); }
    }
    if (!f || !t.chassi || t.x < this.terreno.comprimento - (this.chefe && this.chefe.vivo ? f.chefe : f.onda)) return;
    for (const b of [t.chassi, ...t.rodas]) { const v = b.getLinearVelocity(); if (v.x > 0) b.setLinearVelocity(new planck.Vec2(0, v.y)); }
  }

  // Regra geral dos chefes: do lado em que o tanque estava quando o chefe chegou
  // ("ladoJogador"), o chefe é uma parede (o tanque não o atravessa). Se o tanque for
  // parar do outro lado (subiu por cima, foi lançado por uma explosão, investida,
  // nitro...), o contato físico entre os dois fica desligado até ele voltar para o
  // seu lado e sair de dentro do chefe: dá sempre para voltar, e o chefe nunca o
  // prende contra a borda do mapa. Com "tempoVirar" na ficha o chefe ainda vira para
  // encarar o tanque (ver src/engine/chefe.js), então ficar atrás dele não é esconderijo.
  atualizarPassagemChefe() {
    this.segurarNoFim();
    const c = this.chefe, t = this.tanque, cfg = this.f.ajustes.fisica.passagemChefe;
    if (!c || !cfg || c.semCorpo) return;   // sem corpo físico não há parede nem o que atravessar
    if (!c.vivo || !c.chassi || !t.chassi) { c.passagem = false; return; }
    const dx = t.x - c.x;
    if (dx * c.ladoJogador < 0) c.passagem = true;                     // do outro lado
    else if (c.passagem && Math.abs(dx) > c.hw + t.hw + cfg.folga) c.passagem = false;   // de volta e fora
    // Em cima do chefe (subiu pela frente com investida/nitro ou caiu de um pulo),
    // ainda do seu lado: o chefe o derruba de volta para esse lado, em vez de deixá-lo
    // passar por cima para as costas dele.
    if (!c.passagem && cfg.derrubar && Math.abs(dx) < c.hw + t.hw && t.y > c.y + c.hh) {
      const v = c.ladoJogador * cfg.derrubar;
      for (const b of [t.chassi, ...t.rodas]) {
        const vel = b.getLinearVelocity();
        if (vel.x * c.ladoJogador < cfg.derrubar) b.setLinearVelocity(new planck.Vec2(v, vel.y));
      }
    }
  }

  // ------------------------------------------------------- usado pelas ondas
  // Quanto da pista o tanque já andou (0 a 1), contando até "antes" metros do fim.
  fracaoDaPista(antes) { const ini = this.mapa.posicaoInicial || 0; return (this.tanque.x - ini) / Math.max(1, this.terreno.comprimento - antes - ini); }
  inimigosVivos() { return this.inimigos.length + (this.chefeMorrendo > 0 ? 1 : 0); }

  // ------------------------------------------------------------- chefão
  surgirChefe(id, multVida, multDano) {
    const ficha = this.f.chefes[id];
    const en = ficha.entrada;
    const borda = this.mapa.terreno.paredeBorda + ficha.chassi.largura + 2;
    const x = Math.min(this.focoX + en.distancia, this.terreno.comprimento - borda);
    const y = this.alturaMaxima(x, ficha.chassi.largura / 2) + en.alturaQueda;
    const c = ficha.voo ? new (ficha.luta === 'tubarao' ? ChefeTubarao : ChefeVoador)(ficha, x, y, EQUIPE_INIMIGA) : new Chefe(this.mundo, ficha, this.f.armas, x, y, -1, EQUIPE_INIMIGA);
    c.vidaMax = c.vida = ficha.vida * multVida;
    c.multDano = multDano;
    this.inimigos.push(c);
    this.veiculos.push(c);
    this.chefe = c;
    c.ladoJogador = Math.sign(this.tanque.x - c.x) || c.direcao;   // ver atualizarPassagemChefe
    c.anguloInicialPose = c.anguloAlvo;
    this.luta.limpar();
    this.luta = this.lutas[ficha.luta || (ficha.voo ? 'voo' : 'tentaculos')];
    this.luta.iniciar(this, c);
    // Apresentação: toda vez que o chefe chega. Chefe sem o bloco na ficha: entrada curta.
    if (ficha.apresentacao && this.estado === 'jogando') {
      const voz = this.f.historia.arquivos.falas[ficha.apresentacao.dicaFala];
      if (voz) this.sons.carregarFala(voz.arquivos);   // a dica da Aurora vem logo depois
      this.apres = new ApresentacaoChefe(ficha, this.recursosCena(!!this.progresso && this.progresso.apresentacaoVista(id)));
      this.estado = 'apresentacao';
      return;
    }
    this.focoChefe = en.tempoCamera;
    this.hud.mensagem(formatar(this.f.textos.chefeChegou, { nome: ficha.nome }), 3);
    this.sons.tocar(som(ficha, 'entrada'), x);
    this.camera.tremer(this.f.ajustes.camera.tremor.eventos.chegadaChefe);
  }

  // Torre fixa no chão (posição da fase ou chamada por um chefe).
  criarTorre(tipo, x, invocada) {
    const ficha = this.f.torres[tipo];
    const tr = new Torre(ficha, this.f.armas[ficha.arma], x, this.alturaMinima(x, ficha.corpo.largura / 2), EQUIPE_INIMIGA);
    if (invocada) {
      tr.dados.invocado = true;
      tr.vidaMax = tr.vida = ficha.vida * this.ondas.multVida;
      tr.multDano = this.ondas.multDano;
    }
    this.torres.push(tr);
    this.veiculos.push(tr);
    return tr;
  }

  // Ajudante chamado pelo chefe (ataque "invocar"): cai do alto perto do chefe.
  // Se o id for de uma torre (data/torres/), a torre brota do chão.
  invocarInimigo(tipo, x) {
    if (this.f.torres && this.f.torres[tipo]) {
      const ft = this.f.torres[tipo];
      const borda = this.mapa.terreno.paredeBorda + ft.corpo.largura + 2;
      x = Math.max(borda, Math.min(x, this.terreno.comprimento - borda));
      const tr = this.criarTorre(tipo, x, true);
      this.particulas.anel(x, tr.y, 2.5, '#ff8c1a');
      return tr;
    }
    const ficha = this.f.veiculos[tipo];
    if (ficha.voador) { const v = this.surgirVoador(ficha, this.ondas.multVida, this.ondas.multDano); v.dados.invocado = true; return v; }
    const borda = this.mapa.terreno.paredeBorda + ficha.chassi.largura + 2;
    x = Math.max(borda, Math.min(x, this.terreno.comprimento - borda));
    // v0.19.1: um ajudante não cai em cima do outro; procura lugar do chefe para o lado do jogador, sem chegar no tanque
    const c = this.chefe, t = this.tanque, hw = ficha.chassi.largura / 2;
    if (c && t.chassi) {
      const lado = x < c.x ? -1 : 1, limite = t.x - lado * (t.hw + hw + 2);
      if ((limite - x) * lado > 0) x = Math.max(borda, Math.min(this.lugarLivre(x, hw, limite, lado, !!ficha.passaPorInimigos), this.terreno.comprimento - borda));
    }
    const e = new Veiculo(this.mundo, ficha, ficha.canhao ? this.f.armas[ficha.canhao.arma] : null, x,
      this.alturaMaxima(x, ficha.chassi.largura / 2) + 2.5, -1, EQUIPE_INIMIGA);
    e.vidaMax = e.vida = ficha.vida * this.ondas.multVida;
    e.multDano = this.ondas.multDano;
    e.dados.invocado = true;
    this.inimigos.push(e);
    this.veiculos.push(e);
    this.particulas.anel(x, e.y, 2, '#ff8c1a');
    return e;
  }

  chefeMudouEstagio(def, c) {
    if (def.mensagem) this.hud.mensagem(def.mensagem, 2.5);
    this.sons.tocar(som(c.ficha, 'estagio'), c.x);
    this.camera.tremer(this.f.ajustes.camera.tremor.eventos.estagioChefe);
    const cor = def.brilho || '#ff3b30';
    this.particulas.anel(c.x, c.y, c.hw + 2, cor);
    this.particulas.anel(c.x, c.y, c.hw + 4, cor);
    const n = this.particulas.antigos ? 40 : this.f.efeitos.chefeFuria.baforadas;
    for (let k = 0; k < n; k++) {
      this.particulas.emitir(c.x + aleatorioEntre(-c.hw, c.hw), c.y + aleatorioEntre(0, c.hh * 2),
        aleatorioEntre(-2, 2), aleatorioEntre(2, 6), 1 + Math.random(), 0.5 + Math.random() * 0.5, this.f.destruicao.corFumaca, 2, this.particulas.antigos ? BRASA : ESCURA);
    }
  }

  // Chefe destruído: explosões em sequência sobre o casco, depois a explosão final.
  comecarDerrotaChefe(c) {
    this.chefeMorrendo = c.ficha.duracaoDerrota || 2;
    this.proximaExplosaoChefe = 0;
    this.focoChefe = 0;
    // partes que se soltam uma a uma durante as explosões (data/destruicao.js, chefes)
    const cfg = this.cfgDestruicao(c);
    if (c.anim) c.anim.fora = {};
    this.soltarChefe = this.f.destruicao.ligada && c.arte.partesSoltas ? c.arte.partesSoltas(cfg) : [];
    this.soltarCada = this.chefeMorrendo * cfg.soltarAte / (this.soltarChefe.length + 1);
    this.proximaParte = this.soltarCada;
    this.luta.derrubarTodos(this);
    // Ajudantes caem junto (sem pontos).
    for (const e of this.inimigos) if (e.dados.invocado) { e.dados.semPontos = true; e.vida = 0; e.vivo = false; }
    for (const tr of this.torres) if (tr.dados.invocado) { tr.dados.semPontos = true; tr.vida = 0; tr.vivo = false; }
    // Tiros e bombas inimigos ainda no ar somem: ninguém perde depois de vencer o chefe.
    this.projeteis.limparEquipe(EQUIPE_INIMIGA);
    this.voadores.limparDardos();
    this.avisos.limpar();
  }

  atualizarChefe(dt) {
    const c = this.chefe;
    if (!c) return;
    // Fumaça saindo do chefe nos estágios mais bravos.
    if (c.vivo && c.estagio > 0 && Math.random() < dt * 12 * (this.particulas.antigos ? 1 : this.f.efeitos.fumaca.ritmo * this.fracaoFumaca)) {
      this.particulas.emitir(c.x + aleatorioEntre(-c.hw, c.hw) * 0.8, c.y + c.hh + 0.5,
        aleatorioEntre(-0.5, 0.5), aleatorioEntre(1.5, 3), 1.2, 0.5 + Math.random() * 0.4, this.f.destruicao.corFumaca, 1.5, this.particulas.antigos ? BRASA : ESCURA);
    }
    if (this.chefeMorrendo <= 0) return;
    this.chefeMorrendo -= dt;
    this.proximaExplosaoChefe -= dt;
    if (this.proximaExplosaoChefe <= 0 && this.chefeMorrendo > 0 && c.chassi) {
      this.proximaExplosaoChefe = 0.16;
      const x = c.x + aleatorioEntre(-c.hw, c.hw), y = c.y + aleatorioEntre(-c.hh, c.hh * 2);
      this.particulas.explosao(x, y, c.ficha.explosaoMorte, 2);
      this.sons.tocar('explosao', x);
      this.camera.tremer(this.f.ajustes.camera.tremor.eventos.explosoesChefeMorrendo);
    }
    this.proximaParte -= dt;
    if (this.proximaParte <= 0 && this.soltarChefe.length && c.chassi) {
      this.proximaParte = this.soltarCada;
      const id = this.soltarChefe.shift(), p = c.arte.soltarParte(c, id);
      c.anim.fora[id] = true;
      if (p) {
        this.particulas.explosao(p.x, p.y, c.ficha.explosaoMorte, 1.6);
        this.lancarPeca(p, c.x, c.y - c.hh, this.cfgDestruicao(c), p.modo === 0, 0);
      }
    }
    if (this.chefeMorrendo <= 0) {
      this.chefeMorrendo = 0;
      this.pontos += (c.ficha.pontos || 0) + (c.ficha.pontosBonus || 0);
      this.ganharDiamantes(this.diamantesDe(c.ficha), c.x, c.y + c.hh + 3);
      if (c.chassi) {
        this.particulas.anel(c.x, c.y, c.hw * 2, '#fff1a8');
        this.particulas.anel(c.x, c.y, c.hw * 3, '#ff5e3a');
        this.removerVeiculo(c);
      }
      this.chefe = null;
      this.ondas.inimigoDerrotado(c);
    }
  }

  // Primeiro lugar livre a partir de "x" (ajustes.fila.surgir): inimigo não nasce em cima de outro.
  // lado = para onde procurar (1 = direita, -1 = esquerda); limite = até onde pode ir nesse lado.
  // passa (v0.27.0) = o novo atravessa os outros (ficha.passaPorInimigos): só conta quem também atravessa, e vice-versa.
  lugarLivre(x, hw, limite, lado = 1, passa = false) {
    const f = this.f.ajustes.fila;
    if ((x - limite) * lado > 0) x = limite;
    if (!f) return x;
    for (let n = 0; n < this.inimigos.length + 1; n++) {
      let livre = true;
      for (let i = 0; i < this.inimigos.length; i++) {
        const o = this.inimigos[i];
        if (!o.vivo || !o.chassi || o.voador || !o.ficha.passaPorInimigos === passa || Math.abs(o.x - x) >= o.hw + hw + f.surgir) continue;
        x = o.x + (o.hw + hw + f.surgir + 0.01) * lado; livre = false;
      }
      if (livre || (x - limite) * lado >= 0) break;
    }
    return (x - limite) * lado > 0 ? limite : x;
  }

  surgirInimigo(tipo, multVida, multDano, extra = 0) {
    const ficha = this.f.veiculos[tipo];
    if (ficha.voador) { this.surgirVoador(ficha, multVida, multDano); return; }
    const m = this.modo;
    const borda = this.mapa.terreno.paredeBorda + ficha.chassi.largura + 2;
    // Sempre à frente do jogador. Perto do fim do mapa, surge no último trecho
    // livre antes da parede (mais perto do jogador, mas nunca atrás dele).
    // fase bônus: surgem a "distanciaDaBase" da base (já quase no alcance dela), nunca em cima do tanque
    const origem = this.base ? Math.max(this.base.x + this.bonus.distanciaDaBase, this.focoX + 10) : this.focoX + m.distanciaSurgimento;
    const x = this.lugarLivre(origem + extra + Math.random() * m.variacaoSurgimento, ficha.chassi.largura / 2,
      this.terreno.comprimento - borda, 1, !!ficha.passaPorInimigos);
    // Se sobrou pouco espaço, cai do alto para não nascer em cima do tanque.
    const perto = x - this.focoX < ficha.chassi.largura + this.fichaTanque.chassi.largura;
    const yChao = this.alturaMaxima(x, ficha.chassi.largura / 2) + (perto ? 6 : 0);
    const e = new Veiculo(this.mundo, ficha, ficha.canhao ? this.f.armas[ficha.canhao.arma] : null, x, yChao, -1, EQUIPE_INIMIGA);
    e.vidaMax = e.vida = ficha.vida * multVida;
    e.multDano = multDano;
    this.inimigos.push(e);
    this.veiculos.push(e);
  }

  // v0.29.0: inimigo que voa: entra pela borda da frente da tela.
  surgirVoador(ficha, multVida, multDano) {
    const e = this.voadores.criar(this, ficha, EQUIPE_INIMIGA);
    e.vidaMax = e.vida = ficha.vida * multVida;
    e.multDano = multDano;
    this.inimigos.push(e);
    this.veiculos.push(e);
    return e;
  }
  // O Escudo do drone (habilidade dele que segura dano) está ligado?
  escudoDoDrone() {
    const h = this.drone.ficha.habilidades, m = this.tanque.mods;
    for (let i = 0; i < m.length; i++) if (m[i].def.efeito.danoRecebidoMult < 1) for (const n in h) if (h[n] === m[i].def) return true;
    return false;
  }

  mensagem(texto) { this.hud.mensagem(texto); }

  // Brilho pulsando em volta do chefe furioso (cor do estágio).
  desenharAura(ctx, c) {
    const def = c.defEstagio;
    if (!def || !def.brilho) return;
    if (c.arte.vis.furia) return;   // chefe por imagem: a aura acompanha a silhueta (arte-imagem.js)
    ctx.globalAlpha = 0.18 + 0.12 * Math.sin(this.tempo * 6);
    ctx.fillStyle = def.brilho;
    ctx.beginPath();
    ctx.arc(c.x, c.y + c.hh, c.hw + 1.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }
  // ---------------------------------------------------------- fase bônus (v0.14.0)
  // Inimigo no bônus: vai atrás da BASE e atira nela assim que ela entra no alcance (por cima
  // do tanque, se ele estiver no caminho). Longe da base, só briga com o tanque bem de perto.
  alvoNoBonus(e, t) {
    const b = this.base;
    if (!b || !b.vivo) return t;
    if (Math.abs(b.x - e.x) - b.hw <= e.ficha.ia.alcance) return b;
    if (t.vivo && Math.abs(t.x - e.x) < e.ficha.ia.distanciaMinima + 4) return t;
    return b;
  }
  // Fim do bônus: 'tempo' (a base aguentou), 'base' (caiu) ou 'tanque' (o tanque foi destruído).
  terminarBonus(motivo) {
    if (this.resultado) return;
    this.estado = motivo === 'tempo' ? 'vitoria' : 'fim';
    this.tempoFim = 0;
    this.cenaVitoriaTocou = true;
    if (!this.esperaResultado) this.sons.interface(motivo === 'tempo' ? 'vitoria' : 'fimDeJogo');   // base caída: junto com o resultado
    this.finalizarBonus(motivo);
  }
  finalizarBonus(motivo) {
    const b = this.bonus, salvou = motivo === 'tempo';
    const premioBase = salvou ? b.diamantes.baseSalva || 0 : 0;
    const doJogo = this.diamantesPartida;
    this.diamantesPartida += premioBase;
    const pr = this.progresso;
    const reg = pr ? pr.registrarBonus({ faseId: b.fase, diamantes: this.diamantesPartida, salvou }) : { recorde: false };
    if (pr && this.falaBonus) pr.marcarDica('bonus-fala');
    // v0.18.2: daqui dá para seguir para a fase normal seguinte (se houver e estiver aberta)
    const seguinte = pr && pr.proximaFase(b.fase), proxima = seguinte && pr.liberada(seguinte) && !this.faltaNaFase(seguinte) ? seguinte : null;
    const opcoes = [...(proxima ? ['proxima'] : []), 'denovo', 'garagem', 'menu'];
    this.resultado = {
      bonusModo: true, venceu: salvou, salvou, motivo, abandonou: motivo === 'abandonou', nome: b.nome,
      derrotados: this.ondas.derrotados, premioBase, doJogo, diamantes: this.diamantesPartida, pontos: this.pontos,
      bonus: premioBase, estrelas: 0, recorde: reg.recorde, novaLiberada: null, proxima, dicaGaragem: null, melhor: pr ? pr.recordeBonus(b.fase).melhor : 0,
      saldo: pr ? pr.diamantes : this.diamantesPartida, opcoes, indice: proxima && !salvou ? 1 : 0, somLiberada: false
    };
  }

  vencer() {
    if (this.chefe) this.olharRobo.festejar();
    this.estado = 'vitoria';
    this.tempoFim = 0;
    this.sons.interface('vitoria');
    this.finalizarPartida(true);
  }

  // ------------------------------------------------------------- diamantes e resultado
  // v0.14.0: diamantes de um inimigo, torre ou chefe = os da ficha dele x o multiplicador da fase
  // (recompensa.inimigos na ficha da fase; modo sem fim: ajustes.progresso.inimigosSemFim).
  diamantesDe(ficha) {
    const m = this.fase ? (this.fase.recompensa && this.fase.recompensa.inimigos) || 1 : (this.bonus ? 1 : this.f.ajustes.progresso.inimigosSemFim || 1);
    return Math.round((ficha.diamantes || 0) * m);
  }

  ganharDiamantes(n, x, y) {
    if (!n || this.faseEscondida || this.treino) return;
    this.diamantesPartida += n;
    if (this.flutuantes.length >= 12) this.flutuantes.shift();
    this.flutuantes.push({ x, y, texto: '+' + n, t: 0 });
    this.sons.interface('diamante');
    // Ímã Guloso: uma fração a mais (somada até virar diamante inteiro), num diamante que pisca
    const b = this.efeitosModulos.bonusDiamantes;
    if (b) {
      this.restoIma += n * b;
      const extra = Math.floor(this.restoIma);
      if (extra >= 1) {
        this.restoIma -= extra;
        this.diamantesPartida += extra;
        if (this.flutuantes.length >= 12) this.flutuantes.shift();
        this.flutuantes.push({ x: x + 1.2, y: y + 0.8, texto: '+' + extra, t: -0.12, extra: true });
        this.sinalizar('diamantes', x, y);
      }
    }
  }

  // Critérios das estrelas (data/ajustes.js, progresso.estrelas): quais desta partida foram
  // conseguidos (lista de true/false, na ordem da ficha). Só conta numa vitória.
  calcularMetas(venceu) {
    const lista = this.f.ajustes.progresso.estrelas, t = this.tanque;
    return lista.map((c) => {
      if (!venceu) return false;
      if (c.tipo === 'vencer') return true;
      if (c.tipo === 'vida') return t.vivo && t.vida / t.vidaMax >= c.minimo;
      if (c.tipo === 'torres') return !this.torres.some((tr) => tr.vivo && !tr.dados.invocado);
      return false;
    });
  }

  // Fim da partida: bônus da fase, salva no progresso e monta a tela de resultado.
  finalizarPartida(venceu, abandonou) {
    if (this.resultado) return;
    if (this.bonus) { this.finalizarBonus(venceu ? 'tempo' : (abandonou ? 'abandonou' : 'tanque')); return; }
    const fase = this.fase;
    let bonus = 0, estrelas = 0;
    let bonusRepetido = false;
    if (venceu && fase && !this.faseEscondida) {
      // bônus cheio só na primeira vitória da fase; repetida paga uma fração (ficha)
      const rc = fase.recompensa || {};
      bonus = rc.diamantes || 0;
      if (this.progresso && this.progresso.concluida(fase.id)) {
        bonusRepetido = true;
        bonus = Math.round(bonus * (rc.repetida ?? this.f.ajustes.progresso.bonusRepetido));
      }
      this.diamantesPartida += bonus;
    }
    const metas = this.calcularMetas(venceu);
    const pr = this.registro;
    const metasAntes = pr && fase ? pr.metas(fase.id) : metas.map(() => false);
    const reg = pr ? pr.registrarPartida({ faseId: fase ? fase.id : null, venceu, pontos: this.pontos, metas, diamantes: this.diamantesPartida })
      : { recorde: false, novaLiberada: null };
    // estrelas = quantas a fase tem agora (as desta partida mais as de antes)
    estrelas = metas.reduce((n, m, i) => n + (m || metasAntes[i] ? 1 : 0), 0);
    const bonusLiberado = !!(pr && fase && reg.bonusLiberado);
    const proxima = venceu && fase && pr ? pr.proximaFase(fase.id) : null;
    const opcoes = [];
    // Derrota com Poder abaixo do recomendado: dica da garagem e o atalho vem primeiro.
    const dicaGaragem = !venceu && !abandonou && fase && fase.poderRecomendado && this.poder(fase.veiculo) < fase.poderRecomendado
      ? { poder: this.poder(fase.veiculo), recomendado: fase.poderRecomendado } : null;
    if (proxima && pr.liberada(proxima) && !this.faltaNaFase(proxima)) opcoes.push('proxima');
    // v0.18.2: venceu uma fase que tem bônus: "Fase extra" (com cadeado enquanto faltarem estrelas)
    const idBonus = venceu && fase ? this.f.bonusDaFase[fase.id] : null;
    const extra = idBonus ? { id: idBonus, livre: !pr || pr.bonusLiberado(fase.id), novo: bonusLiberado } : null;
    if (extra) opcoes.push('extra');
    if (dicaGaragem) opcoes.push('garagem', 'denovo', 'menu');
    else opcoes.push('denovo', 'garagem', 'menu');
    this.resultado = {
      venceu, abandonou: !!abandonou, pontos: this.pontos, diamantes: this.diamantesPartida, bonus, bonusRepetido, estrelas, metas, metasAntes, bonusLiberado,
      recorde: reg.recorde, novaLiberada: reg.novaLiberada, proxima, dicaGaragem,
      extra, saldo: this.progresso ? this.progresso.diamantes : this.diamantesPartida, opcoes,
      indice: opcoes[0] === 'extra' && !extra.livre ? 1 : 0, somLiberada: false
    };
  }

  // ---------------------------------------------------------------- desenho
  desenhar() {
    const ctx = this.tela.ctx;
    const cam = this.camera;
    if (this.estado !== 'preparando') this.tela.usarLarga(!this.hud.telas.telaPropria(this) && this.estado !== 'cena');   // celular: a partida ocupa a tela toda
    cam.W = this.tela.larga;
    if (toque.botoes) this.hud.telas.ui.zonas = [];   // cada quadro anota de novo o que pode ser tocado
    // v0.22.0: na tela do jogo a suavização "alta" custa caro em cada desenho; nenhuma tela pode deixá-la
    // ligada para a seguinte. (Chave "suaveAlta" do laboratório: religa, para comparar.)
    ctx.imageSmoothingQuality = this.pintar.suaveAlta ? 'high' : 'low';
    titaComPecas(this.pintar.titaPecas);   // v0.14.1: chave "Titã com peças IA" do laboratório
    titaPorCodigo(this.pintar.titaCodigo);   // v0.15.1: chave "Titã por código" (o pintado é o padrão)
    dronesPorCodigo(this.abelhas.porCodigo = this.pintar.dronesCodigo);     // v0.19.0: chave "Drones por código" (o pintado é o padrão)
    chefesAntigos(this.pintar.colossoAntigo);   // v0.24.0
    tanquesPorCodigo(this.pintar.tanquesCodigo);   // v0.16.0: chave "Tanques por código" (o pintado é o padrão)
    torresPorCodigo(this.pintar.torresCodigo); apoioPorCodigo(this.pintar.apoioCodigo);   // v0.23.0
    // Menus: tela própria (ilustração), sem o mundo do jogo atrás.
    if (this.hud.telas.telaPropria(this)) { this.tela.modoTela(); this.hud.desenhar(ctx, this); return; }
    if (this.estado === 'preparando') {
      const c = this.f.ajustes.preparo;
      this.tela.modoTela();
      if (this.foto) ctx.drawImage(this.foto, 0, 0, this.tela.W, this.tela.H);   // some se a qualidade mudar no meio
      if (this.preparo.t > c.aviso) this.hud.telas.ui.texto(ctx, this.f.textos.cenaCarregando + (this.preparo.pronto < 1 ? ' ' + Math.floor(this.preparo.pronto * 100) + '%' : ''), this.tela.W / 2, this.tela.H - 90, 56);
      return;
    }
    // Pausa: o mundo está parado, então vira uma FOTO escurecida (uma cópia por quadro).
    const pausado = this.estado === 'pausa' || this.estado === 'opcoes';
    if (pausado && this.fotoPronta) {
      this.tela.modoTela();
      if (this.foto) ctx.drawImage(this.foto, 0, 0, this.tela.W, this.tela.H);   // some se a qualidade mudar no meio
      this.hud.desenhar(ctx, this);
      return;
    }
    if (!pausado) this.fotoPronta = false;
    // Cena da história: tela cheia própria (src/engine/cenas.js).
    if (this.estado === 'cena') { this.tela.modoTela(); this.cena.desenhar(ctx); return; }
    const pin = this.pintar;   // grupos ligados (modo laboratório)
    this.cenario.opcoesChao(pin.deformacao, pin.marcas, pin.cacheChao);
    this.particulas.semFumaca = !pin.fumaca;
    cam.semTremor = !pin.tremor;
    this.cenario.desenharFundo(ctx, cam, pin.ceu, pin.meio, pin.terreno);
    if (this.agua.cfg && pin.meio) this.agua.desenharFundo(ctx, this);
    const ponte = !!this.mapa.chao.ponte;   // na ponte os objetos de trás ficam EM CIMA da pista, na frente da mureta
    if (pin.objetos && !ponte) this.cenario.desenharObjetos(ctx, cam, 'atras');
    if (this.treino && pin.objetos) this.ondas.desenharPlacas(ctx, this);
    cam.aplicar(ctx, this.tela.escala);
    const tent = pin.chefe && this.luta.visivel ? this.luta : null;
    if (tent) tent.desenharAtras(ctx, this);
    if (pin.terreno) this.cenario.desenharChao(ctx, cam);
    if (pin.objetos && ponte) { this.cenario.desenharObjetos(ctx, cam, 'atras'); cam.aplicar(ctx, this.tela.escala); }
    if (this.tanque.voa && this.tanque.vivo && pin.veiculos) this.netuno.sombra(ctx, this);
    if (tent) { tent.desenharSombras(ctx, this); tent.desenharFrente(ctx, this, false); }
    if (this.minas.lista.length && pin.projeteis) this.minas.desenhar(ctx, this.tempo, this.f.estilo.paleta.contorno);
    // destroços atrás dos veículos: nunca escondem o tanque nem um inimigo
    if (pin.pecas) { this.destrocos.desenhar(ctx, cam, this.tela.escala); cam.aplicar(ctx, this.tela.escala); }
    if (pin.veiculos || pin.chefe) this.desenharVeiculos(ctx, cam, pin);
    if (tent) tent.desenharFrente(ctx, this, true);
    if (pin.objetos) this.cenario.desenharObjetos(ctx, cam, 'frente');
    cam.aplicar(ctx, this.tela.escala);
    // v0.25.0: explosões e fumaça ficam por baixo dos avisos de bomba, do drone e dos tiros (antes, por cima de tudo)
    const antigos = this.particulas.antigos = pin.efeitosAntigos;
    if (pin.particulas && !antigos) this.particulas.desenhar(ctx, cam, this.tela.escala);
    if (pin.projeteis) this.avisos.desenhar(ctx, this.tempo);
    if (pin.veiculos) {
      this.voadores.desenhar(ctx, this, this.hud.cores.dano, pin.habilidadesNovas ? desenharMarcasVeiculo : null);
      this.drone.desenhar(ctx, this.tempo);
      if (pin.dronesNovos && this.abelhas.lista.length) this.abelhas.desenhar(ctx, this.tempo);
      if (this.tita.socos.length) this.tita.desenhar(ctx, this);
      for (let i = 0; i < this.apoios.length; i++) this.apoios[i].desenhar(ctx, this.tempo);
      if (this.estado !== 'inicio' && this.tanque.vivo) this.drone.desenharReticula(ctx);
    }
    if (pin.projeteis) { this.projeteis.desenhar(ctx); this.voadores.desenharDardos(ctx); }
    this.armasTanque.desenhar(ctx, this);
    if (pin.dronesNovos) { this.raios.desenhar(ctx, this); this.apagao.desenhar(ctx, this); }
    if (pin.particulas && antigos) this.particulas.desenhar(ctx, cam, this.tela.escala);
    this.agua.desenharTinta(ctx, this);
    this.tela.modoTela();
    if (pin.clima) this.cenario.desenharClima(ctx, cam, this.tempo);
    if (pausado) this.fotografar(ctx);
    if (pin.hud || pausado) this.hud.desenhar(ctx, this);
    this.toque.desenhar(ctx);
  }

  // Escurece o quadro atual e guarda uma cópia (fundo da pausa).
  fotografar(ctx) {
    ctx.globalAlpha = this.f.ui.pausa.escurecer; ctx.fillStyle = '#20130b';
    ctx.fillRect(0, 0, this.tela.W, this.tela.H);
    ctx.globalAlpha = 1;
    this.copiarTela();
    this.fotoPronta = true;
  }

  // Cópia do quadro que está na tela (this.foto).
  copiarTela() {
    const c = this.tela.ctx.canvas;
    this.fotoPronta = false;
    if (!this.foto) this.foto = document.createElement('canvas');
    if (this.foto.width !== c.width || this.foto.height !== c.height) { this.foto.width = c.width; this.foto.height = c.height; }
    this.foto.getContext('2d', { alpha: false }).drawImage(c, 0, 0);
  }

  // pin = grupos ligados (modo laboratório): veiculos (todos menos o chefe), chefe, furia, brilhos.
  desenharVeiculos(ctx, cam, pin) {
    const limite = cam.meiaLargura + 6, efeitos = pin.furia;
    const op = this.opArte || (this.opArte = {});
    Object.assign(op, efeitos ? this.arteComEfeitos : ARTE_SEM_EFEITOS);
    op.brilhos = pin.brilhos; op.direto = pin.chefeImagem;
    configurarArteImagem(op);
    const novas = pin.habilidadesNovas;      // desenhos dos ativos da v0.11.2 (modo laboratório desliga)
    if (novas && this.pocas.length) desenharPocas(ctx, this);
    // Base da fase bônus: atrás de tudo (os veículos passam na frente dela).
    const bs = this.base;
    if (bs && (bs.chassi || bs.caida) && pin.veiculos && pin.bonus !== false && Math.abs(bs.x - cam.x) <= limite + bs.hw) bs.desenhar(ctx, this.tempo, this.hud.cores.danoJogador);
    // Torres primeiro: ficam atrás dos veículos (que passam na frente delas).
    for (let i = 0; i < this.torres.length; i++) {
      const tr = this.torres[i];
      if (pin.veiculos && tr.chassi && Math.abs(tr.x - cam.x) <= limite) {
        pintarInimigo(ctx, tr, this.tempo, this.hud.cores.dano);
        if (novas && tr.mods.length) desenharMarcasVeiculo(ctx, tr, this.tempo);
      }
    }
    // v0.27.0: quem passa pelos outros (a Formiga) é desenhado por último, na frente de todos.
    for (let frente = 0, n = this.veiculos.length, i = 0; frente < 2; i++) {
      if (i >= n) { frente++; i = -1; continue; }
      const v = this.veiculos[i];
      if (!v.ficha.passaPorInimigos === !!frente) continue;
      if (!v.chassi || v.torre || v.voador || v.tentaculo || v.desenhoProprio || Math.abs(v.x - cam.x) > limite || !(v.chefe ? pin.chefe : pin.veiculos)) continue;
      if (efeitos && v.chefe && v.estagio > 0 && v.vivo) this.desenharAura(ctx, v);
      if (novas && v === this.tanque && this.habTanque.mola) desenharMola(ctx, v, this.habTanque.mola);
      pintarInimigo(ctx, v, this.tempo, v.equipe === EQUIPE_JOGADOR ? this.hud.cores.danoJogador : this.hud.cores.dano);
      if (novas && v.mods.length) desenharMarcasVeiculo(ctx, v, this.tempo);
      if (v === this.tanque) v.desenharLinhaMira(ctx, this.mapa.gravidade);
    }
  }
}
