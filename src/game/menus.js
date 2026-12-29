// ============================================================================
// MENUS — o que cada botão faz: título, menu principal, mapa de fases, opções (abas),
// "apagar progresso", pausa e tela de resultado. Tudo pelo direcional + A (confirmar) e
// B (voltar). O desenho fica em src/game/telas.js; a garagem tem controle próprio.
// ============================================================================
import { formatar } from '../engine/matematica.js';
import { usarVisual, pedirFiguras } from '../engine/robo.js';
import { limparGuardadas } from '../engine/robo-guarda.js';
import { esquecerTita } from '../engine/tita-figuras.js';
import { toque } from '../engine/toque.js';
import { comandosDe, trocar, voltarAoPadrao, aplicar } from './botoes.js';
import { Garagem } from './garagem.js';

export const ESTADOS_MENU = ['menu', 'fases', 'garagem', 'opcoes', 'apagar'];
export const ITENS_PRINCIPAL = ['jogar', 'garagem', 'opcoes'];
const ITENS_PAUSA = ['continuar', 'opcoes', 'sair'], PAUSA_TREINO = ['continuar', 'configurar', 'voltarGaragem'];
export const itensPausa = (p) => (p.treino ? PAUSA_TREINO : ITENS_PAUSA);
// Opções: abas trocadas com LB / RB.
export const ABAS_OPCOES = [
  { id: 'som', itens: ['musica', 'efeitos', 'vozes', 'testar', 'religar'] },
  { id: 'jogo', itens: ['legendas', 'ajudaJ2', 'sensibilidade', 'filmes', 'apagar'] },
  { id: 'tela', itens: ['qualidade', 'resolucao', 'taxa', 'desempenho', 'medir'] },
  { id: 'controles', itens: [] }
];
// No meio de uma partida não dá para apagar o progresso.
const JOGO_NA_PAUSA = ['legendas', 'ajudaJ2', 'sensibilidade'];
export function itensOpcoes(m) {
  const a = ABAS_OPCOES[m.aba];
  if (a.id === 'controles') return toque.botoes ? [] : ['quem', ...comandosDe(m.conjunto >> 1), 'padrao'];   // v0.53.0
  if (a.id !== 'jogo') return a.itens;
  // v0.33.0: "Rever filmes" só aparece depois de assistir a algum
  return m.opcoesDe === 'pausa' ? JOGO_NA_PAUSA : m.filmesVistos.length ? a.itens : a.itens.filter((i) => i !== 'filmes');
}
// Opções de escolha (não volume): valores possíveis, na ordem em que ◀ ▶ alternam.
export const ESCOLHAS_OPCOES = { legendas: [true, false], ajudaJ2: [true, false], desempenho: [false, true], qualidade: ['auto', 'alta', 'leve'], resolucao: ['auto', '720p', '1080p'], taxa: [60, 30], sensibilidade: ['baixa', 'media', 'alta'] };

// Nome de um comando na aba Botões: "Poder 1 (Míssil)", "Drone: Escudo".
export function nomeComando(p, j, c) {
  const t = p.f.textos, drone = p.fichaDrone.habilidades[c];
  if (drone) return j === 0 ? formatar(t.botoesJogador.solo, { nome: drone.nome }) : drone.nome;
  return t.controles[{ habilidadeLb: 'lb', habilidadeRb: 'rb' }[c] || c];
}

const CHAVE_MEDIR = 'tanqueCoop.medirAoAbrir';   // teste pedido junto com troca de qualidade
const ENTRADAS = ['confirmar', 'sair', 'menuCima', 'menuBaixo', 'menuEsquerda', 'menuDireita', 'pausa'];

export class Menus {
  constructor() {
    this.principal = 0;     // botão escolhido no menu principal
    this.fase = 0;          // marcador escolhido no mapa de fases
    this.aba = 0; this.linha = 0;   // opções
    this.conjunto = 0;      // aba Botões: 0 e 1 = tanque (controle, teclado); 2 e 3 = drone
    this.captura = null;    // esperando o botão novo: { comando, t }
    this.mudou = null;      // o que acabou de mudar: { l: [comandos], texto, t }
    this.filmesVistos = []; this.filme = 0;   // Opções > Jogo > Rever filmes
    this.opcoesDe = 'menu'; // de onde as Opções foram abertas: 'menu' ou 'pausa'
    this.apagar = { etapa: 1, sim: false };  // confirmação dupla
    this.aviso = '';        // mensagem curta (ex.: "Progresso apagado")
    this.avisoTempo = 0;
    this.pendente = null;   // ação esperando o botão afundar (data/ui.js, apertar.espera)
    this.tResultado = 0;    // segundos da tela de resultado na tela
    this.garagem = new Garagem();
  }

  abrir() { this.avisoTempo = 0; }
  avisar(texto, tempo) { this.aviso = texto; this.avisoTempo = tempo || 2.5; }

  // Botão apertado: som, a face afunda e a ação acontece logo depois (ou na hora, se a
  // pessoa apertar outra coisa: nunca se espera a animação).
  acionar(p, id, fn) {
    p.sons.interface('menuConfirmar');
    this.avisoTempo = 0;   // v0.14.0: um aviso do mapa não volta na tela de resultado
    p.hud.telas.ui.apertar(id);
    this.pendente = { t: p.f.ui.apertar.espera, fn };
  }
  // true = ainda esperando (o resto do passo não roda).
  resolver(p, dt) {
    const a = this.pendente;
    if (!a) return false;
    a.t -= dt;
    if (a.t > 0 && !ENTRADAS.some((x) => p.entrada.alguemApertou(x))) return true;
    this.pendente = null;
    a.fn();
    return a.t <= 0;   // apertou algo no meio: a tela nova já recebe esse botão neste passo
  }

  atualizar(p, dt) {
    const ent = p.entrada, s = p.sons, t = p.f.textos;
    const ap = (a) => ent.alguemApertou(a);
    if (this.avisoTempo > 0) this.avisoTempo -= dt;
    switch (p.estado) {
      case 'garagem': this.garagem.atualizar(p, dt); return;
      case 'menu': {
        this.principal = this.navegar(p, this.principal, ITENS_PRINCIPAL.length, 'menuCima', 'menuBaixo');
        if (ap('sair')) { p.irParaEntrada(); return; }
        if (!ap('confirmar')) return;
        const item = ITENS_PRINCIPAL[this.principal];
        this.acionar(p, 'menu-' + item, () => {
          if (item === 'jogar') p.quandoPronta('fases', () => { p.estado = 'fases'; this.fase = this.faseSugerida(p); p.hud.telas.abrirMapa(); this.analogicoPreso = true; });
          else if (item === 'garagem') this.abrirGaragem(p);
          else this.abrirOpcoes(p, 'menu');
        });
        return;
      }
      case 'fases': {
        const ordem = p.f.ordemMapa;   // v0.31.0: as fases do jogo e, no fim, as "em breve"
        // O direcional e o analógico esquerdo seguem o caminho do mapa: vai para o marcador vizinho
        // (anterior ou próximo) que está na direção apertada.
        const dir = ap('menuEsquerda') ? [-1, 0] : ap('menuDireita') ? [1, 0] : ap('menuCima') ? [0, -1] : ap('menuBaixo') ? [0, 1] : this.passoAnalogico(p);
        this.analogicoPreso = this.empurraoAnalogico(p) !== 0;
        if (dir) {
          const novo = this.vizinhoNoCaminho(p, dir);
          if (novo !== this.fase) { this.fase = novo; s.interface('menuNavegar'); }
        }
        if (ap('sair')) { p.estado = 'menu'; s.interface('menuVoltar'); return; }
        // "Em breve": só dá para olhar
        if (p.f.mapaFases.emBreve.includes(ordem[this.fase])) { if (ap('confirmar') || ap('turbo') || ap('especial')) s.interface('negado'); return; }
        if (ap('turbo')) { this.acionar(p, 'semFim', () => p.jogar({ tipo: 'semFim' })); return; }   // X: modo sem fim
        // Y: fase bônus "Defenda a Base" da fase escolhida (v0.14.0), liberada com as 3 estrelas
        if (ap('especial')) {
          const fid = ordem[this.fase], bid = p.f.bonusDaFase[fid];
          if (!bid) return;
          if (!p.progresso || p.progresso.bonusLiberado(fid)) this.acionar(p, 'bonus', () => p.jogar({ tipo: 'bonus', id: bid }));
          else { s.interface('negado'); this.avisar(t.bonusBloqueado); }
          return;
        }
        if (!ap('confirmar')) return;
        const id = ordem[this.fase];
        const falta = p.hud.telas.compraDaFase(p, id), ex = p.f.fases[id].exige;   // v0.55.0: falta comprar algo: leva para a garagem
        if (falta === 'fase') { s.interface('menuNavegar'); this.avisar(p.hud.telas.textoFalta(p, id, falta)); this.fase = ordem.indexOf(p.faseAnterior(id)); return; }   // v0.57.0: leva até a fase que falta vencer
        if (falta) { this.avisar(p.hud.telas.textoFalta(p, id, falta)); this.acionar(p, 'fase', () => this.abrirGaragemEm(p, ex.veiculo, falta === 'melhoria' ? ex.melhoria : null)); return; }
        if (!p.progresso || p.progresso.liberada(id)) this.acionar(p, 'fase', () => p.jogar({ tipo: 'fase', id }));
        else { s.interface('negado'); this.avisar(t.faseBloqueadaAviso); }
        return;
      }
      case 'opcoes': this.atualizarOpcoes(p, dt); return;
      case 'apagar': {
        const a = this.apagar;
        if (ap('menuEsquerda') || ap('menuDireita') || ap('menuCima') || ap('menuBaixo')) { a.sim = !a.sim; s.interface('menuNavegar'); }
        if (ap('sair')) { p.estado = 'opcoes'; s.interface('menuVoltar'); return; }
        if (!ap('confirmar')) return;
        this.acionar(p, a.sim ? 'ap-sim' : 'ap-nao', () => {
          if (!a.sim) { p.estado = 'opcoes'; return; }
          if (a.etapa === 1) { a.etapa = 2; a.sim = false; return; }   // a segunda confirmação começa em "Não"
          if (p.progresso) { p.progresso.apagar(); p.progresso.definirOpcao('botoes', undefined); aplicar(p); if (p.progresso.visualRobo) { usarVisual(p.progresso.visualRobo); pedirFiguras(); } limparGuardadas(); esquecerTita(); }
          this.fase = 0;
          p.estado = 'menu'; this.principal = 0;
          this.avisar(t.progressoApagado);
        });
      }
    }
  }

  navegar(p, atual, n, menos, mais) {
    let i = atual;
    if (p.entrada.alguemApertou(menos)) i = (i + n - 1) % n;
    if (p.entrada.alguemApertou(mais)) i = (i + 1) % n;
    if (i !== atual) p.sons.interface('menuNavegar');
    return i;
  }

  // ------------------------------------------------------------ opções
  abrirOpcoes(p, de) {
    this.opcoesDe = de; this.aba = 0; this.linha = 0; this.mudou = this.captura = null; this.conjunto = p.entrada.usandoTeclado ? 1 : 0;
    this.filmesVistos = Object.keys(p.f.historia.filmes).filter((id) => p.progresso && p.progresso.cenaVista(id));
    this.filme = Math.min(this.filme, Math.max(0, this.filmesVistos.length - 1));
    this.qualidadeAoAbrir = p.opcaoHistoria('qualidade');
    this.resolucaoAoAbrir = p.opcaoHistoria('resolucao');
    p.estado = 'opcoes';
  }

  atualizarOpcoes(p, dt = 0) {
    if (this.mudou && (this.mudou.t -= dt) <= 0) this.mudou = null;
    if (this.captura) { this.lerBotao(p, dt); return; }
    const ent = p.entrada, s = p.sons, ap = (a) => ent.alguemApertou(a);
    const lado = ap('habilidadeRb') ? 1 : ap('habilidadeLb') ? -1 : 0;
    if (lado) { this.aba = (this.aba + lado + ABAS_OPCOES.length) % ABAS_OPCOES.length; this.linha = 0; s.interface('menuNavegar'); }
    if (ap('sair')) { this.sairOpcoes(p); return; }
    const itens = itensOpcoes(this);
    if (!itens.length) return;
    this.linha = this.navegar(p, Math.min(this.linha, itens.length - 1), itens.length, 'menuCima', 'menuBaixo');
    const item = itens[this.linha], d = ap('menuEsquerda') ? -1 : ap('menuDireita') ? 1 : 0, a = ap('confirmar');
    if (!d && !a) return;
    if (ABAS_OPCOES[this.aba].id === 'controles') { this.atualizarBotoes(p, item, d, a); return; }
    if (item === 'apagar') {
      if (a) this.acionar(p, 'op-apagar', () => { p.estado = 'apagar'; this.apagar = { etapa: 1, sim: false }; });
      return;
    }
    if (item === 'filmes') {
      const n = this.filmesVistos.length, id = this.filmesVistos[this.filme];
      if (a) this.acionar(p, 'op-filmes', () => p.jogar({ tipo: 'fase', id: Object.keys(p.f.fases).find((k) => p.f.fases[k].cenaAntes === id || p.f.fases[k].cenaVitoria === id), rever: id }));
      else if (n > 1) { this.filme = (this.filme + d + n) % n; s.interface('menuNavegar'); }
      return;
    }
    if (item === 'testar') { if (a) { p.hud.telas.ui.apertar('op-testar'); p.testarSom('controle'); } return; }
    if (item === 'medir') { if (a) this.acionar(p, 'op-medir', () => this.testarDesempenho(p)); return; }
    if (item === 'religar') { if (a) p.lembrarSaida(s.religar('controle', true)); return; }
    const escolhas = ESCOLHAS_OPCOES[item];
    if (escolhas) {
      const i = escolhas.indexOf(p.opcaoHistoria(item)), n = escolhas.length;
      if (p.progresso) p.progresso.definirOpcao(item, escolhas[(i + (d || 1) + n) % n]);
      s.interface(a ? 'menuConfirmar' : 'menuNavegar');
    } else if (a) { s.alternarMudo(item); s.interface('menuConfirmar'); }   // A no volume: liga/desliga
    else if (s.mudarVolume(item, d)) s.interface('menuNavegar');
  }

  // Aba Botões (v0.53.0): de quem é a lista, os comandos e "Voltar ao padrão".
  atualizarBotoes(p, item, d, a) {
    const s = p.sons, j = this.conjunto >> 1, tipo = this.conjunto & 1 ? 'teclado' : 'controle', T = p.f.textos.botoesJogador;
    if (item === 'quem') {
      const passo = p.pareceXbox && p.pareceXbox() ? 2 : 1;   // no Xbox não há teclado
      this.conjunto = (this.conjunto + (d || 1) * passo + 4) % 4; this.mudou = null; s.interface('menuNavegar');
    } else if (!a) return;
    else if (item === 'padrao') { voltarAoPadrao(p, j, tipo); this.mudou = { l: comandosDe(j), texto: T.voltou, t: 2 }; s.interface('menuConfirmar'); }
    else { this.captura = { comando: item, t: 3 }; this.mudou = null; p.entrada.capturar(j, tipo); s.interface('menuConfirmar'); }
  }
  // Esperando o botão novo: nada mais vale (nem B, que pode ser o escolhido). 3 segundos sem nada: desiste.
  lerBotao(p, dt) {
    const c = this.captura, s = p.sons, j = this.conjunto >> 1, tipo = this.conjunto & 1 ? 'teclado' : 'controle', T = p.f.textos.botoesJogador, v = p.entrada.capturado;
    c.t -= dt;
    if (v === null && c.t > 0) return;
    p.entrada.pararCaptura(); this.captura = null;
    if (v === null || v === 'Escape') { this.mudou = { l: [], texto: T.nada, t: 1.5 }; s.interface('menuVoltar'); return; }
    const r = trocar(p, j, tipo, c.comando, v), nome = (x) => nomeComando(p, j, x);
    this.mudou = r.negado ? { l: [], texto: T.negado, t: 2.5 } : { l: [c.comando, r.outro].filter(Boolean), texto: r.outro ? formatar(T.trocaram, { a: nome(c.comando), b: nome(r.outro) }) : formatar(T.mudou, { a: nome(c.comando) }), t: 2.5 };
    s.interface(r.negado ? 'negado' : 'menuConfirmar');
  }

  // Acabou de rever um filme: volta para Opções > Jogo, na linha dos filmes.
  voltarDoFilme(p) { this.abrirOpcoes(p, 'menu'); this.aba = ABAS_OPCOES.findIndex((a) => a.id === 'jogo'); this.linha = itensOpcoes(this).indexOf('filmes'); }

  // Qualidade ou resolução diferentes das de quando as Opções abriram: o jogo precisa reabrir.
  mudouTela(p) { return p.opcaoHistoria('qualidade') !== this.qualidadeAoAbrir || p.opcaoHistoria('resolucao') !== this.resolucaoAoAbrir; }
  // "Testar desempenho": o teste abre a fase sozinho. Se a qualidade ou a resolução acabou de mudar, o jogo reabre
  // antes (senão mediria a antiga) e o teste começa ao chegar no menu.
  testarDesempenho(p) {
    if (this.opcoesDe === 'pausa') { p.estado = 'pausa'; p.abandonar(); }
    if (this.mudouTela(p) && p.reabrir) {
      try { sessionStorage.setItem(CHAVE_MEDIR, '1'); } catch (_) { /* sem armazenamento: é só pedir de novo */ }
      if (p.progresso && p.opcaoHistoria('qualidade') !== this.qualidadeAoAbrir) p.progresso.lembrarAparelho(null);
      p.reabrir();
      return;
    }
    if (p.desempenho) p.desempenho.lab.testarSozinho();
  }
  medirAoAbrir(p) {
    let pedido = false;
    try { pedido = sessionStorage.getItem(CHAVE_MEDIR) === '1'; sessionStorage.removeItem(CHAVE_MEDIR); } catch (_) { /* nada */ }
    if (pedido && p.desempenho) p.desempenho.lab.testarSozinho();
  }

  // Saindo das Opções: se a qualidade ou a resolução mudou, o jogo reabre (a resolução interna só muda ao
  // abrir). No meio de uma partida, isso fica para quando ela voltar ao menu.
  sairOpcoes(p) {
    p.estado = this.opcoesDe;
    p.sons.interface('menuVoltar');
    if (!this.mudouTela(p)) return;
    if (p.progresso && p.opcaoHistoria('qualidade') !== this.qualidadeAoAbrir) p.progresso.lembrarAparelho(null);   // escolheu de novo: o "auto" volta a decidir do zero
    if (this.opcoesDe === 'pausa') this.reabrirNoMenu = true;
    else if (p.reabrir) p.reabrir();
  }

  abrirGaragem(p, pagina) { p.quandoPronta('garagem', () => { p.estado = 'garagem'; this.garagem.abrir(p, pagina); }); }
  // Na página de um veículo e, com "melhoria", já na lista com o foco nela.
  abrirGaragemEm(p, id, melhoria) {
    p.quandoPronta('garagem', () => {
      const g = this.garagem; p.estado = 'garagem'; g.abrir(p, g.paginas(p).indexOf(id));
      const m = melhoria && p.f.veiculos[id].garagem.melhorias[melhoria], antes = m && m.depende && !p.progresso.niveis(id)[m.depende] ? m.depende : melhoria;   // v0.57.0: falta o vidro? é ele primeiro
      const i = antes ? g.linhas(p).indexOf(antes) : -1; if (i >= 0) { g.modo = 'melhorias'; g.focoLista = i; }
    });
  }
  // Área de teste (v0.53.0): volta para a mesma página da garagem de onde ela saiu.
  sairDoTreino(p) { const q = p.selecao.pagina; p.irParaMenu(true); if (p.estado === 'menu') this.abrirGaragem(p, q); }

  // ------------------------------------------------------------ pausa
  atualizarPausa(p) {
    const ent = p.entrada, m = p.menu, s = p.sons;
    if (ent.alguemApertou('pausa') || ent.alguemApertou('sair')) { p.estado = 'jogando'; s.interface('menuVoltar'); return; }
    m.indice = this.navegar(p, m.indice, itensPausa(p).length, 'menuCima', 'menuBaixo');
    if (!ent.alguemApertou('confirmar')) return;
    const item = itensPausa(p)[m.indice];
    this.acionar(p, 'pausa-' + item, () => {
      if (item === 'continuar') p.estado = 'jogando';
      else if (item === 'opcoes') this.abrirOpcoes(p, 'pausa');
      else if (item === 'configurar') { this.abrirOpcoes(p, 'pausa'); this.aba = ABAS_OPCOES.findIndex((a) => a.id === 'controles'); }
      else if (item === 'voltarGaragem') this.sairDoTreino(p);
      else p.irParaMenu();
    });
  }

  // ------------------------------------------------------------ mapa de fases
  vizinhoNoCaminho(p, dir) {
    const ordem = p.f.ordemMapa, mk = p.f.mapaFases.marcadores, i = this.fase, a = mk[ordem[i]];
    let melhor = i, nota = 0.25;
    for (const j of [i - 1, i + 1]) {
      if (j < 0 || j >= ordem.length) continue;
      const b = mk[ordem[j]], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1;
      const n = (dx * dir[0] + dy * dir[1]) / d;
      if (n > nota) { nota = n; melhor = j; }
    }
    if (melhor !== i) return melhor;
    // nenhum vizinho naquela direção: direita/baixo = próxima, esquerda/cima = anterior
    const passo = dir[0] + dir[1] > 0 ? 1 : -1;
    return Math.max(0, Math.min(ordem.length - 1, i + passo));
  }

  // Analógico empurrado para um lado (-1, 0 ou 1). Um empurrão = um passo: precisa voltar ao meio para
  // andar de novo. O direcional também mexe em "mover", por isso analogicoPreso vale para os dois.
  empurraoAnalogico(p) {
    const limite = this.analogicoPreso ? 0.25 : 0.5;
    for (let j = 0; j < 2; j++) { const x = p.entrada.jogador(j).mover; if (Math.abs(x) > limite) return Math.sign(x); }
    return 0;
  }
  passoAnalogico(p) {
    const x = this.analogicoPreso ? 0 : this.empurraoAnalogico(p);
    return x ? [x, 0] : null;
  }

  // Fase sugerida ao abrir a seleção: a primeira liberada e ainda não concluída.
  faseSugerida(p) {
    const ordem = p.f.ordemFases, pr = p.progresso;
    if (!pr) return 0;
    const jogada = ordem.indexOf(pr.opcao('ultimaFase', ''));   // v0.46.1 (pedido do dono): o mapa abre na última fase jogada
    if (jogada >= 0 && pr.liberada(ordem[jogada])) return jogada;
    let ultima = 0;
    for (let i = 0; i < ordem.length; i++) {
      if (!pr.liberada(ordem[i])) break;
      ultima = i;
      if (!pr.concluida(ordem[i])) return i;
    }
    return ultima;
  }

  // ------------------------------------------------------------ resultado
  // Os botões só aceitam A depois de um instante, para ninguém pular sem querer.
  resultadoPronto(p) { return this.tResultado > 0.6 && p.tempoFim > p.f.ajustes.hud.tempoAntesResultado; }

  // Próxima fase / Jogar de novo / Garagem / Menu. "esperar" = a cena da vitória ainda vai tocar.
  atualizarResultado(p, dt, esperar) {
    const r = p.resultado, s = p.sons, c = p.f.ui.resultado;
    if (!r) return;
    if (p.tempoFim < Math.max(0.8, p.esperaResultado || 0) || esperar) { this.tResultado = 0; return; }
    const antes = this.tResultado, t = this.tResultado = antes + dt;
    const passou = (x) => antes < x && t >= x;
    // sons: uma estrela de cada vez, tique do contador e fase nova
    for (let i = 0; i < r.estrelas; i++) if (passou(c.estrelas.inicio + i * c.estrelas.cada)) s.interface('estrela' + (i + 1));
    const C = c.contar;
    if (r.diamantes > 0 && t > C.inicio && t < C.inicio + C.duracao && Math.floor(antes / C.somCada) !== Math.floor(t / C.somCada)) s.interface('contar');
    if (r.novaLiberada && passou(1.6)) s.interface('faseLiberada');
    if (!this.resultadoPronto(p)) return;
    const ent = p.entrada, n = r.opcoes.length;
    let i = r.indice;
    if (ent.alguemApertou('menuEsquerda') || ent.alguemApertou('menuCima')) i = (i + n - 1) % n;
    if (ent.alguemApertou('menuDireita') || ent.alguemApertou('menuBaixo')) i = (i + 1) % n;
    if (i !== r.indice) { r.indice = i; s.interface('menuNavegar'); }
    if (ent.alguemApertou('sair')) { p.irParaMenu(); return; }
    if (!ent.alguemApertou('confirmar')) return;
    const op = r.opcoes[r.indice];
    if (op === 'extra' && !r.extra.livre) {
      // com cadeado: som de negado e o que falta (o nome da estrela, se for uma só)
      const t = p.f.textos, falta = p.f.ajustes.progresso.estrelas.filter((c, i) => !r.metas[i] && !(r.metasAntes && r.metasAntes[i]));
      p.hud.telas.ui.apertar('res-extra'); s.interface('negado');
      this.avisar(falta.length === 1 ? formatar(t.extraFaltaUma, { criterio: falta[0].texto }) : formatar(t.extraFaltam, { n: falta.length }), 3);
      return;
    }
    this.acionar(p, 'res-' + op, () => {
      if (op === 'proxima') { this.fase = p.f.ordemFases.indexOf(r.proxima); p.jogar({ tipo: 'fase', id: r.proxima }); }
      else if (op === 'extra') p.jogar({ tipo: 'bonus', id: r.extra.id });
      else if (op === 'denovo') p.jogar(p.selecao);
      else if (op === 'garagem') { p.irParaMenu(true); this.abrirGaragem(p); }
      else p.irParaMenu(true);
    });
  }
}
