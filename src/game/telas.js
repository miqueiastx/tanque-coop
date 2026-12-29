// ============================================================================
// TELAS de menu (v0.9.0): título, entrada dos jogadores, menu principal, opções,
// apagar progresso, pausa, resultado e ativação do controle. O mapa de fases fica em
// tela-mapa.js e a garagem em garagem.js. Todas usam os componentes de
// src/engine/ui/ (folha: data/ui.js); os textos vêm de data/textos.js.
// Tela lógica 1920x1080. Nada de texto longo: ícone + palavra curta.
// ============================================================================
import { desenharControleCaiu } from './controle-caiu.js';
import { pararFolha } from './robo-mapa.js';
import { TelaMapa, milhar } from './tela-mapa.js';
import { lista as listaBotoes, nomeDe, NOMES_BOTOES } from './botoes.js';
import { ITENS_PRINCIPAL, itensPausa, itensOpcoes, nomeComando, ABAS_OPCOES } from './menus.js';
import { desenharIcone } from './icones.js';
import { figuraJogador, figuraVeiculo, figuraParceiro } from './figuras.js';
import { pintarCorpo, roboPronto } from '../engine/robo.js';
import { idDrone } from './equipar.js';
import { Interface, prepararFundo } from '../engine/ui/componentes.js';
import { pontosControle } from '../engine/ui/icones.js';
import { TECLADO } from '../engine/entrada.js';
import { imagem, soltarImagens, urlsCenario } from '../engine/imagens.js';
import { vezLivre, usouVez } from '../engine/vez.js';
import { tem3d } from '../engine/tem-3d.js';
import { formatar } from '../engine/matematica.js';
import { estrela as estrelaDesenho } from '../engine/desenho.js';

const W = 1920, H = 1080, PI = Math.PI;
const SOBRA = 530;   // no celular a partida passa de 16:9: os véus cobrem também os lados
// Perfil leve: além do título, onde os menus continuam sendo preparados (com respiro).
const AQUECE_EM = ['inicio', 'menu', 'fases', 'garagem', 'opcoes', 'fim', 'vitoria'];
const limita = (v) => Math.max(0, Math.min(1, v));

// Ícone e cor de cada botão (as palavras vêm de data/textos.js, bloco "botoes").
const BOTOES = {
  jogar: ['jogar', 'verde'], garagem: ['garagem', 'laranja'], opcoes: ['engrenagem', 'cinza'],
  continuar: ['jogar', 'verde'], voltarGaragem: ['garagem', 'laranja'], configurar: ['controle', 'azul'], sair: ['sair', 'vermelho'],
  proxima: ['proximo', 'verde'], extra: ['forte', 'laranja'], denovo: ['repetir', 'amarelo'], menu: ['casa', 'cinza'],
  nao: ['voltar', 'verde'], apagar: ['lixeira', 'vermelho']
};
const ICONES_OPCAO = { musica: 'musica', efeitos: 'som', vozes: 'voz', legendas: 'legenda', ajudaJ2: 'controle', sensibilidade: 'mira', filmes: 'proximo',
  apagar: 'lixeira', qualidade: 'estrela', resolucao: 'tela', taxa: 'quadros', desempenho: 'medidor', medir: 'medidor', testar: 'som', religar: 'som' };
const ICONES_ABA = { som: 'som', jogo: 'jogar', tela: 'tela', controles: 'controle' };

export class Telas extends TelaMapa {
  constructor(hud, fichas) {
    super(hud);
    this.f = fichas;
    this.u = fichas.ui;
    this.ui = new Interface(this.e, fichas.ui, desenharIcone);
    this.ui.mudarEscala(hud.escalaTexto || 1);
    this.fundos = new Map();
    this.tela = null;          // tela atual (para saber quando abriu)
    this.tAbriu = 0;
  }

  mudarEscala(k) { this.ui.mudarEscala(k); this.fundos.clear(); }

  // Telas que cobrem tudo: o mundo do jogo nem é desenhado atrás.
  telaPropria(p) {
    switch (p.estado) {
      case 'titulo': case 'inicio': case 'menu': case 'fases': case 'garagem': return true;
      case 'opcoes': case 'apagar': return p.menus.opcoesDe !== 'pausa';
    }
    return false;
  }

  // ------------------------------------------------------------ fundos e preparo
  fonteFundo(cfg) {
    if (cfg.hangar) return imagem(this.f.cenarios[this.f.garagem.fundo.cenario].camadas[this.f.garagem.fundo.camada].arquivo);
    return imagem(this.f.historia.arquivos.quadros[cfg.quadro].arquivo);
  }
  // Fundo pintado uma vez (os desfocados, na metade da resolução: mesma aparência, menos memória).
  prepararFundoNome(nome) {
    if (this.fundos.has(nome)) return this.fundos.get(nome);
    const cfg = this.u.fundos[nome], im = this.fonteFundo(cfg);
    if (!im.pronta) return null;
    const c = prepararFundo(im.img, cfg, W, H, this.ui.k * (cfg.desfoque ? 0.5 : 1));
    this.fundos.set(nome, c);
    return c;
  }
  // v0.44.0: a pintura do quadro mudou (o robô do jogador no título). O fundo antigo fica até a nova chegar.
  trocarQuadro(url) {
    const im = imagem(url), ver = () => { if (!im.pronta) { if (!im.erro) setTimeout(ver, 100); return; } for (const n in this.u.fundos) if (this.fonteFundo(this.u.fundos[n]) === im) this.fundos.delete(n); };
    ver();
  }
  fundo(ctx, nome) {
    const c = this.prepararFundoNome(nome);
    if (c) ctx.drawImage(c, 0, 0, W, H);
    else { ctx.fillStyle = this.e.paleta.ceuTopo; ctx.fillRect(0, 0, W, H); }
  }

  // Adianta o trabalho pesado (fundos, mapa, logotipos) enquanto o título está na tela:
  // uma coisa por quadro, para as telas abrirem sem engasgo.
  aquecer(ctx, p) {
    if (this.aquecido) return;
    if (!tem3d && p.estado === 'vitoria' && p.cenaVitoriaPendente()) return;   // v0.47.2 (Xbox): menus e mapa só depois do filme e da viagem, para a memória não subir
    // v0.18.1: o perfil leve faz uma coisa por vez, com respiro (data/ajustes.js, "abertura")
    const ab = p.f.ajustes.abertura;
    if (!ab.aquecer || !vezLivre(this.listaAquecer ? 0.35 : 1)) return;
    usouVez();
    this.ui.ctxTela = ctx;
    for (const nome in this.u.fundos) {
      if (this.fundos.has(nome)) continue;
      const im = this.fonteFundo(this.u.fundos[nome]);
      if (im.erro) continue;
      if (im.pronta) this.ui.assentar(this.prepararFundoNome(nome));
      return;
    }
    if (!this.mapaPronto) {
      const m = this.pinturaMapa(p);
      if (!m) return;
      for (const c of m) this.ui.assentar(c);
      if (ab.soltar) this.soltarCenarios(p);
      return;
    }
    for (const tela of ['titulo', 'menu']) {
      const lw = this.u[tela].logo.largura;
      if (!this.ui.logos.has(lw)) { this.ui.logo(this.ui.medidor, 0, 0, lw, 9); return; }
    }
    // agora as peças de cada tela (botões, painéis, veículos, textos), uma tela por vez
    const lista = this.listaAquecer || (this.listaAquecer = this.telasParaAquecer(p));
    if (!lista.length) { this.aquecido = true; return; }
    // garagem, opções e resultado (a maior parte da memória) podem esperar o jogador chegar ao menu
    if (lista[0].depois && ab.garagemEm === 'menu' && (p.estado === 'titulo' || p.estado === 'inicio')) return;
    if (lista[0].url) { const im = imagem(lista[0].url); if (im.pronta || im.erro) lista.shift(); return; }
    if (this.ui.adiantar(this.u.adiantar, lista[0])) lista.shift();
  }

  // Solta as imagens dos cenários que não estão em uso (uma fase nova espera as dela em passosImagens).
  soltarCenarios(p) {
    const uso = p.mapa && p.mapa.paisagem && p.mapa.paisagem.cenario, hangar = this.f.garagem.fundo.cenario;
    for (const id in p.f.cenarios) if (id !== uso && id !== hangar) soltarImagens(urlsCenario(p.f.cenarios[id]));
  }

  // Tudo o que é de menu sai da memória (entrada numa fase, ou desenho perdido).
  soltarTudo() {
    this.ui.soltar();
    this.fundos.clear();
    this.mapaPronto = null;
    this.aquecido = false; this.listaAquecer = null;
  }

  // Pausa e resultado: as telas que aparecem no meio da ação, prontas antes de ela começar.
  *passosDaPartida(ctx, p) {
    this.ui.ctxTela = ctx;
    for (const fn of this.telasParaAquecer(p).filter((f) => f.partida)) while (!this.ui.adiantar(this.u.adiantar, fn)) yield;
  }

  // Cada item desenha uma tela "de mentira" (numa tela vazia) só para deixar as peças prontas.
  // .depois = pode esperar o menu; .partida = usada no meio da partida; .url = só esperar a imagem
  telasParaAquecer(p) {
    const G = p.menus.garagem, l = [], vit = p.f.garagem.vitrine.imagens;
    const marcar = (de, campo) => { for (let i = de; i < l.length; i++) l[i][campo] = true; };
    const esperar = (url) => l.push(Object.assign(() => {}, { url }));
    for (const id of [p.tanqueEscolhido(), idDrone(p.f, p.progresso)]) if (vit[id]) esperar(vit[id].arquivo);
    const falso = (vagas, menus = {}, extra = {}) => Object.assign(Object.create(p), {
      entrada: Object.assign(Object.create(p.entrada), { vaga: (j) => vagas[j] }), menus: Object.assign(Object.create(p.menus), menus)
    }, extra);
    l.push((c) => this.telaEntrada(c, falso([0, null])), (c) => this.telaEntrada(c, falso([0, 1])), (c) => this.menuPrincipal(c, falso([0, null]), 9), (c) => this.menuPrincipal(c, falso([0, 1]), 9));
    p.f.ordemMapa.forEach((id, fase) => l.push((c) => { const r = this.rolagem; this.mapaFases(c, falso([0, 1], { fase })); this.rolagem = r; }));
    const menu = l.length;
    for (const id in vit) esperar(vit[id].arquivo);
    const rt = p.f.historia.arquivos.retratos;
    for (const id in rt) esperar(rt[id].arquivo);
    for (const tela in this.u.aurora.posicoes) if (this.t.guia[tela]) l.push((c) => {
      if (p.progresso && !p.progresso.dicaVista('guia-' + tela)) Object.assign(Object.create(p.guia), { atual: { tela, frase: this.t.guia[tela], t: 2, fim: 0 } }).desenhar(c, this.ui);
    });
    const paginas = G.paginas(p);
    paginas.forEach((id, pagina) => {
      for (const modo of ['pagina', 'melhorias']) if (modo === 'pagina' || G.possui(p, id)) l.push((c) => { const g = Object.assign(Object.create(G), { pagina, modo, aquecendo: true, saldoMostrado: G.saldo(p), saldoT: 1 }); g.desenhar(c, falso([0, 1], { garagem: g }), this); });
    });
    for (let aba = 0; aba < ABAS_OPCOES.length; aba++) l.push((c) => this.opcoes(c, falso([0, 1], { aba, linha: 0, opcoesDe: 'menu' })));
    const partida = l.length;
    l.push((c) => this.pausa(c, p));
    for (const venceu of [true, false]) l.push((c) => this.resultado(c, falso([0, 1], { tResultado: 9 }, {
      fase: p.f.fases[p.f.ordemFases[0]], tempoFim: 99,
      resultado: { venceu, estrelas: 3, diamantes: 0, pontos: 0, saldo: 0, recorde: venceu, novaLiberada: null, dicaGaragem: venceu ? null : {}, extra: { livre: true }, opcoes: venceu ? ['proxima', 'extra', 'denovo', 'garagem', 'menu'] : ['denovo', 'garagem', 'menu'], indice: 0 }
    })));
    marcar(menu, 'depois'); marcar(partida, 'partida');
    return l;
  }

  // ------------------------------------------------------------ começo e fim de cada quadro
  // Marca a troca de tela (pulinho do foco, logotipo entrando, véu que clareia).
  comecar(p, nome) {
    const ui = this.ui;
    ui.quadro(p.tempo);
    ui.teclado = p.entrada.usandoTeclado;
    if (nome !== this.tela) {
      this.veioDe = this.tela;
      this.tela = nome; this.tAbriu = p.tempo;
      ui.esquecerFoco();
    }
    return p.tempo - this.tAbriu;
  }
  // Troca de tela: um véu rápido que clareia por cima (não atrasa o controle).
  terminar(ctx, p) {
    const tr = this.u.transicao, t = p.tempo - this.tAbriu;
    if (t < tr.duracao && this.veioDe) {
      ctx.globalAlpha = tr.forca * (1 - t / tr.duracao);
      ctx.fillStyle = tr.cor; ctx.fillRect(-SOBRA, 0, W + 2 * SOBRA, H);
      ctx.globalAlpha = 1;
    }
  }

  desenhar(ctx, p) {
    const t = this.comecar(p, p.estado === 'fim' ? 'vitoria' : p.estado);
    if (p.f.ajustes.abertura.soltar && AQUECE_EM.includes(p.estado)) this.aquecer(ctx, p);
    if (p.estado !== 'fases') { pararFolha(); if (this.robo) this.robo.soltar(); }   // a figura 3D do mapa só é feita com ele aberto
    if (p.estado !== 'garagem') { p.menus.garagem.soltarOficinas(); }   // v0.38.0: o atlas grande só vive com a garagem aberta
    switch (p.estado) {
      case 'titulo': this.telaTitulo(ctx, p, t); break;
      case 'inicio': this.telaEntrada(ctx, p, t); break;
      case 'menu': this.menuPrincipal(ctx, p, t); break;
      case 'fases': this.mapaFases(ctx, p); break;
      case 'garagem': p.menus.garagem.desenhar(ctx, p, this); break;
      case 'opcoes': this.opcoes(ctx, p); break;
      case 'apagar': this.apagar(ctx, p); break;
      case 'pausa': if (p.caiu) desenharControleCaiu(ctx, this, p, W); else this.pausa(ctx, p); break;
      case 'fim': case 'vitoria': this.resultado(ctx, p); break;
    }
    const m = p.menus;
    if (m.avisoTempo > 0) this.aviso(ctx, m.aviso, p.estado === 'fases' ? 842 : 780, Math.min(1, m.avisoTempo * 3));
    p.guia.desenhar(ctx, this.ui);
    if (p.espera) { this.ui.semZonas(); if (p.espera.visivel) this.ui.texto(ctx, p.espera.texto(), W / 2, this.u.titulo.aperteA.y - 75, 56); }
    this.terminar(ctx, p);
  }

  // Aviso curto que aparece e some (pílula azul).
  aviso(ctx, s, y, alfa = 1) {
    ctx.globalAlpha = alfa;
    this.ui.faixa(ctx, s, W / 2, y, 40, 'azul');
    ctx.globalAlpha = 1;
  }

  botaoMenu(ctx, id, nome, r, foco, op = {}) {
    if (op.escolher) this.ui.zonaBotao(r.x, r.y, r.w, r.h, { foco, escolher: op.escolher });
    const [icone, cor] = BOTOES[nome];
    return this.ui.botao(ctx, id, r.x, r.y, r.w, r.h, { icone: op.icone || icone, ativo: op.ativo, cor, foco, texto: op.soIcone ? '' : this.t.botoes[nome], redondo: op.redondo, tam: op.tam });
  }

  pilulaSaldo(ctx, p) {
    if (p.progresso) this.ui.pilula(ctx, p.progresso.diamantes, W - this.u.margem.x, this.u.margem.y + this.u.pilula.altura / 2);
  }

  // ------------------------------------------------------------ TÍTULO
  telaTitulo(ctx, p, t) {
    const c = this.u.titulo, ui = this.ui;
    this.aquecer(ctx, p);
    this.fundo(ctx, 'titulo');
    ui.logo(ctx, c.logo.x, c.logo.y, c.logo.largura, t);
    if (t < 0.5 || (p.espera && p.espera.visivel)) return;
    ui.zona(0, 0, W, H);
    // "Aperte A": o botão A desenhado no meio da frase, pulsando devagar
    const u = (p.tempo * c.aperteA.pulsos) % 1, k = 1 + 0.05 * Math.sin(u * PI * 2), tam = c.aperteA.tamanho, r = ui.dedo ? -11 : tam * 0.56;
    const a = this.t.aperte, la = ui.largura(a, tam), x0 = W / 2 - (la + 22 + r * 2) / 2, y = c.aperteA.y;
    ctx.globalAlpha = 0.88 + 0.12 * Math.sin(u * PI * 2);
    ui.texto(ctx, a, x0, y, tam, { alinhar: 'left' });
    ctx.globalAlpha = 1;
    if (ui.teclado) ui.texto(ctx, this.u.teclas.A, x0 + la + 22, y, tam, { alinhar: 'left', cor: this.u.foco.cor });
    else ui.botaoControle(ctx, 'A', x0 + la + 22 + r, y, r, k);
  }

  // ------------------------------------------------------------ ENTRADA DOS JOGADORES (dois boxes da garagem)
  telaEntrada(ctx, p) {
    const c = this.u.entrada, t = this.t, ui = this.ui, ent = p.entrada;
    this.fundo(ctx, 'entrada');
    ui.texto(ctx, t.quemJoga, W / 2, c.titulo.y, c.titulo.tamanho);
    for (let j = 0; j < 2; j++) this.boxe(ctx, p, j, c.cartao.x[j], c.cartao.y, c.cartao.w, c.cartao.h);
    const pronto = ent.vaga(0) !== null;
    ui.zonaBotao(c.cartao.x[0], c.cartao.y, c.cartao.w, c.cartao.h);
    ui.dicas(ctx, pronto ? [['A', t.dicas.continuar], ['B', t.dicas.sair]] : [['A', t.dicas.entrar], ['B', t.dicas.voltar]], W, ui.dedo ? { comA: true } : undefined);
  }

  boxe(ctx, p, j, cx, cy, w, h) {
    const ui = this.ui, t = this.t, ocupada = p.entrada.vaga(j) !== null, x = cx - w / 2, y = cy - h / 2;
    const id = j === 0 ? p.tanqueEscolhido() : 'drone', voa = !!p.f.veiculos[p.tanqueEscolhido()].voo, tv = t.copiloto;   // v0.54.0: piloto e copiloto
    if (ocupada) {
      ui.painel(ctx, x, y, w, h, 'verde');
      this.pisoBoxe(ctx, cx, y + h - 190, w - 130);
      const L = this.u.entrada.larguras, larg = j === 0 ? L[id] || L.outros : 400, sobe = j === 0 ? Math.sin(p.tempo * 2) * 2 : 26 + Math.sin(p.tempo * 3) * 10;
      if (j === 0) figuraJogador(ctx, p, ui, id, cx, y + h - 176 - sobe, larg); else figuraParceiro(ctx, p, ui, cx, y + h - 176 - (voa ? 0 : sobe), larg);
      const nome = j === 0 ? p.f.veiculos[id].garagem.nome : voa ? tv.nome : p.f.suportes[idDrone(p.f, p.progresso)].garagem.nome;
      ui.texto(ctx, nome, cx, y + h - 112, 56);
      ui.icone(ctx, 'certo', x + w - 74, y + 74, 30, { cor: '#8be04f' });
      if (p.entrada.vaga(j) === TECLADO) ui.texto(ctx, t.ativacao.teclado, x + 40, y + 78, 30, { alinhar: 'left' });
      else if (!ui.dedo) ui.controle(ctx, x + 92, y + 78, 96, { cor: j === 0 ? this.e.times.jogador.claro : this.e.ui.energia });
    } else {
      this.boxeVazio(ctx, x, y, w, h);
      const k = 1 + 0.08 * Math.sin(p.tempo * 5);
      ui.botaoControle(ctx, 'A', cx, cy - 10, 74, k);
      if (!ui.dedo || j === 0) ui.texto(ctx, ui.teclado ? t.entrar + ' (' + t.teclaEntrar[j] + ')' : t.entrar, cx, cy + (ui.dedo ? 0 : 118), 64);
      if (j === 1) ui.texto(ctx, voa && !ui.dedo ? tv.sozinho : t.droneSozinho, cx, ui.dedo ? cy : y + h - 66, ui.dedo ? 48 : 32, { cor: '#ffe9c4' });
    }
    ui.faixa(ctx, voa ? (j === 0 ? tv.piloto : tv.drone) : j === 0 ? t.jogador1 : t.jogador2, cx, y - 2, 44, ocupada ? 'verde' : 'cinza', j === 0 ? 'jogar' : 'helice');
  }
  pisoBoxe(ctx, cx, y, w) {
    const p = this.ui.peca('piso' + w, w, 70, 4, (g) => {
      g.fillStyle = 'rgba(78,48,32,0.16)'; g.beginPath(); g.ellipse(w / 2, 35, w / 2, 33, 0, 0, 7); g.fill();
      g.fillStyle = 'rgba(78,48,32,0.18)'; g.beginPath(); g.ellipse(w / 2, 35, w * 0.38, 21, 0, 0, 7); g.fill();
    });
    this.ui.colar(ctx, p, cx - w / 2, y - 14);
  }
  boxeVazio(ctx, x, y, w, h) {
    const p = this.ui.peca('vazio' + w + '|' + h, w, h, 8, (g) => {
      const r = 38;
      g.beginPath(); g.roundRect ? g.roundRect(0, 0, w, h, r) : g.rect(0, 0, w, h);
      g.fillStyle = 'rgba(42,26,16,0.5)'; g.fill();
      g.setLineDash([46, 28]); g.lineCap = 'round';
      g.lineWidth = 14; g.strokeStyle = this.e.paleta.contorno; g.stroke();
      g.lineWidth = 7; g.strokeStyle = '#ffe9c4'; g.stroke();
    });
    this.ui.colar(ctx, p, x, y);
  }

  // ------------------------------------------------------------ MENU PRINCIPAL
  menuPrincipal(ctx, p, t) {
    const c = this.u.menu, m = p.menus, ui = this.ui, d = this.t.dicas;
    this.fundo(ctx, 'menu');
    ui.logo(ctx, c.logo.x, c.logo.y, c.logo.largura, t + (this.veioDe === 'titulo' || this.veioDe === 'inicio' ? 0 : 1));
    for (let i = 0; i < ITENS_PRINCIPAL.length; i++) {
      const it = ITENS_PRINCIPAL[i];
      this.botaoMenu(ctx, 'menu-' + it, it, c[it], i === m.principal, { redondo: it === 'opcoes', soIcone: it === 'opcoes', escolher: () => { m.principal = i; } });
    }
    for (let j = 0; j < 2; j++) this.cartaoJogador(ctx, p, j, c.jogadores);
    ui.dicas(ctx, [['A', d.confirmar], ['B', d.voltar]], W);
    this.h.avisoProgresso(ctx, p);
  }

  // Cartãozinho do rodapé do menu: veículo + "J1"/"J2" (ou "auto" para o drone sozinho).
  cartaoJogador(ctx, p, j, c) {
    const ui = this.ui, x = c.x + j * (c.w + c.espaco), ativo = j === 0 ? p.entrada.vaga(0) !== null : p.droneManual || p.entrada.vaga(1) !== null;
    ui.painel(ctx, x, c.y - c.h / 2, c.w, c.h, j === 0 ? 'verde' : ativo ? 'azul' : 'creme', 26);
    // v0.43.0: o J1 é o veículo escolhido com o robô do jogador em cima, saindo por cima do cartão
    const V = c.veiculo, id = j === 0 ? p.tanqueEscolhido() : 'drone';
    if (j === 0) figuraJogador(ctx, p, ui, id, x + V.x, c.y + c.h / 2 - V.baixo, V.larguras[id] || V.larguras.outros); else figuraParceiro(ctx, p, ui, x + 80, c.y + c.h / 2 - 20, 96);
    ui.texto(ctx, j === 0 ? this.t.j1 : ativo ? this.t.j2 : this.t.auto, x + c.w - 72, c.y - 4, 42, { cor: '#fff' });
  }

  // ------------------------------------------------------------ OPÇÕES (abas com LB / RB)
  fundoOpcoes(ctx, p) { if (p.menus.opcoesDe !== 'pausa') this.fundo(ctx, 'opcoes'); }

  opcoes(ctx, p) {
    const c = this.u.opcoes, t = this.t, m = p.menus, ui = this.ui, P = c.painel, o = t.opcoes;
    this.fundoOpcoes(ctx, p);
    if (!ui.dedo) ui.faixa(ctx, t.botoes.opcoes, W / 2, 104, 56, 'cinza', 'engrenagem');
    const n = ABAS_OPCOES.length, esp = 14, x0 = W / 2 - (n * c.aba.w + (n - 1) * esp) / 2, ya = P.y - c.aba.h + 6;
    ui.painel(ctx, P.x, P.y, P.w, P.h);
    for (let i = 0; i < n; i++) ui.zona(x0 + i * (c.aba.w + esp), ya, c.aba.w, c.aba.h, { foco: i === m.aba ? undefined : false, fazer: () => {}, escolher: () => { m.aba = i; m.linha = 0; } });
    for (let i = 0; i < n; i++) ui.aba(ctx, o.abas[ABAS_OPCOES[i].id], ICONES_ABA[ABAS_OPCOES[i].id], x0 + i * (c.aba.w + esp), ya, c.aba.w, c.aba.h, i === m.aba);
    if (ui.dedo) { /* as abas já são botões */ } else if (ui.teclado) { ui.texto(ctx, this.u.teclas.LB, x0 - 46, ya + c.aba.h / 2, 44); ui.texto(ctx, this.u.teclas.RB, x0 + n * (c.aba.w + esp) + 32, ya + c.aba.h / 2, 44); }
    else { ui.botaoControle(ctx, 'LB', x0 - 52, ya + c.aba.h / 2, 28); ui.botaoControle(ctx, 'RB', x0 + n * (c.aba.w + esp) + 38, ya + c.aba.h / 2, 28); }

    const botoes = ABAS_OPCOES[m.aba].id === 'controles' && !ui.dedo, itens = botoes ? [] : itensOpcoes(m), L = c.linha, x = P.x + 56, w = P.w - 112, xd = x + w - 40;
    // v0.18.2: explicação da opção escolhida embaixo da linha em foco (aba Tela); o espaço é fixo
    const exp = itens.some((i) => o.explica[i]) ? L.explica : 0;
    // muitas linhas (aba Tela): a linha fica um pouco mais baixa para caber no painel
    const altura = Math.min(L.altura, Math.floor((P.h - 76 - exp - (itens.length - 1) * L.espaco) / itens.length));
    const alt = itens.length * altura + (itens.length - 1) * L.espaco + exp;
    let y = P.y + (P.h - alt) / 2 - 4;
    // toque: metade esquerda da escolha = anterior; metade direita = próxima
    const setas = (lw, yz, foco, escolher) => { ui.zona(xd - lw, yz, lw / 2, altura, { foco, escolher, acao: 'menuEsquerda' }); ui.zona(xd - lw / 2, yz, lw / 2, altura, { foco, escolher, acao: 'menuDireita' }); };
    for (let i = 0; i < itens.length; i++) {
      const it = itens[i], foco = i === m.linha, escolher = () => { m.linha = i; };
      ui.zona(x, y, w, altura + (foco ? exp : 0), { foco, escolher });   // com a explicação: a linha sobe ao ser escolhida e o 2º toque, no mesmo lugar, tem de valer
      const yl = ui.linha(ctx, 'op-' + it, o[it], ICONES_OPCAO[it], x, y, w, altura, foco, it === 'apagar' ? 'vermelho' : 'laranja') + altura / 2;
      if (it === 'musica' || it === 'efeitos' || it === 'vozes') {
        const v = p.sons.volume(it);
        ui.zona(xd - 620, y, 500, altura, { arrastar: (u) => { m.linha = i; return p.sons.mudarVolume(it, Math.round(u * 10) - p.sons.volume(it)); } });
        ui.deslizante(ctx, v, 10, xd - 620, yl, 500);
        ui.texto(ctx, v, xd - 30, yl + 2, 48);
      } else if (it === 'legendas' || it === 'ajudaJ2' || it === 'desempenho') ui.chave(ctx, !!p.opcaoHistoria(it), o.sim, o.nao, xd, yl);
      else if (it === 'testar') { if (p.sons.estadoTeste === 'bloqueado') ui.texto(ctx, t.ativacao.somBloqueado, xd, yl + 2, 32, { alinhar: 'right' }); else ui.icone(ctx, 'proximo', xd - 30, yl, 22); }
      else if (it === 'filmes') { ui.escolha(ctx, o.filmes_[m.filmesVistos[m.filme]], xd, yl, 560, foco); setas(560, y, foco, escolher); }
      else if (it === 'religar') ui.texto(ctx, o.saidas[p.sons.mixer ? p.sons.mixer.saida : 'direta'], xd - 110, yl + 2, 40);
      else if (it === 'apagar' || it === 'medir') ui.icone(ctx, 'proximo', xd - 30, yl, 22);
      else {
        const v = p.opcaoHistoria(it);
        let s = o.valores[it][v];
        if (it === 'qualidade' && v === 'auto') s += ' (' + o.valores.qualidade[p.perfilAutomatico ? p.perfilAutomatico() : p.qualidade.perfil].toLowerCase() + ')';
        if (it === 'resolucao' && v === 'auto' && p.resolucaoAutomatica) s += ' (' + p.resolucaoAutomatica() + ')';
        ui.escolha(ctx, s, xd, yl, 420, foco); setas(420, y, foco, escolher);
      }
      y += altura + L.espaco;
      if (foco && exp) {
        const e = o.explica[it], v = p.opcaoHistoria(it);
        const s = e && (it === 'medir' ? e[m.opcoesDe === 'pausa' ? 'pausa' : 'menu'] : it === 'qualidade' && v === 'alta' && p.pareceXbox && p.pareceXbox() ? e.altaXbox : e[v]);
        if (s) { const q = ui.caber(s, 34, 28, w - 40, 1); ui.texto(ctx, q.linhas[0], x + w / 2, y + exp / 2 - 8, q.tam, { cor: this.e.paleta.contorno, contorno: null }); }
        y += exp;
      }
    }
    if (ABAS_OPCOES[m.aba].id === 'controles') { if (ui.dedo) this.desenhoToque(ctx, p, P); else this.desenhoBotoes(ctx, p, P); }
    const d = t.dicas, lista = [['LB', ''], ['RB', d.aba]];
    if (itens.length) lista.push(['DIR', d.mudar]);
    if (botoes) { const it = itensOpcoes(m)[m.linha]; if (m.captura) return; lista.push(it === 'quem' ? ['DIR', d.mudar] : ['A', it === 'padrao' ? d.confirmar : d.trocar]); }
    if (itens[m.linha] === 'filmes') lista.push(['A', d.assistir]);
    lista.push(['B', d.voltar]);
    ui.dicas(ctx, lista, W);
  }

  // Aba "Controles" no celular: cada botão da tela e o que ele faz.
  desenhoToque(ctx, p, P) {
    const ui = this.ui, c = this.t.controlesToque, q = p.toque, C = p.f.toque.partida.cores, n = 6, r = 48, lh = (P.h - 90) / n;
    [['andar', null], ['atirar', null], ['poderes', 'foguete', C.lb], ['especial', 'raio', C.especial], ['drone', 'escudo', C.escudo], ['pausa', 'pausa']].forEach(([k, ic, cor], i) => {
      const x = P.x + 130, y = P.y + 40 + lh * (i + 0.5);
      q.disco(ctx, x, y, r);
      if (k === 'andar') for (const s of [-1, 1]) { ctx.fillStyle = C.claro; ctx.beginPath(); ctx.moveTo(x + s * 34, y); ctx.lineTo(x + s * 12, y - 17); ctx.lineTo(x + s * 12, y + 17); ctx.fill(); }
      else if (k === 'atirar') q.bala(ctx, x, y, r * 0.58, C.bala);
      else if (k === 'pausa') { ctx.fillStyle = '#e9d9ad'; for (const s of [-1, 1]) ctx.fillRect(x + s * 11 - 5, y - 19, 10, 38); } else desenharIcone(ctx, ic, x, y, r * 0.5, cor);
      ui.texto(ctx, c[k], x + 90, y + 2, 44, { alinhar: 'left', cor: this.e.paleta.contorno, contorno: null });
    });
  }

  // Aba "Botões" (v0.53.0): a lista dos comandos com o botão de cada um e, à direita, o controle com eles marcados.
  desenhoBotoes(ctx, p, P) {
    const ui = this.ui, c = this.u.opcoes.botoes, T = this.t.botoesJogador, m = p.menus, K = this.e.paleta.contorno, itens = itensOpcoes(m);
    const j = m.conjunto >> 1, tipo = m.conjunto & 1 ? 'teclado' : 'controle', l = listaBotoes(p, j, tipo), esp = c.espaco, x = P.x + c.x, w = c.largura;
    const h = Math.min(c.altura, (P.h - 56 - esp * (itens.length - 1)) / itens.length), y0 = P.y + (P.h - 12 - itens.length * h - (itens.length - 1) * esp) / 2;
    itens.forEach((it, i) => {
      const y = y0 + i * (h + esp), foco = i === m.linha, quem = it === 'quem', mudou = m.mudou && m.mudou.l.includes(it), espera = m.captura && m.captura.comando === it;
      if (foco) ui.anelFoco(ctx, x, y, w, h, 18);
      const nome = quem ? T.quem[m.conjunto] : it === 'padrao' ? T.padrao : nomeComando(p, j, it), bs = l[it] ? [nomeDe(tipo, l[it])] : [], fundo = espera ? '#ffd84a' : mudou ? '#c9efa5' : foco ? '#ffedc0' : '#f3e3c3';
      ui.colar(ctx, ui.peca('bt|' + tipo + nome + '|' + bs + '|' + fundo + '|' + w + '|' + h, w, h, 6, (g) => {
        g.beginPath(); if (g.roundRect) g.roundRect(0, 0, w, h, 18); else g.rect(0, 0, w, h); g.fillStyle = quem ? '#cfe3f2' : fundo; g.fill(); g.lineWidth = 5; g.strokeStyle = K; g.stroke();
        const s = espera ? T.espere[tipo] : nome, q = ui.caber(s, c.letra, 26, w - (bs.length && !espera ? 170 : 60), 1);
        ui.escrita(g, q.linhas[0], quem || it === 'padrao' || espera ? w / 2 : 30, h / 2 + 2, q.tam, K, null, quem || it === 'padrao' || espera ? 'center' : 'left');
        if (!espera) for (const b of bs) ui.pintarBotaoControle(g, b, w - 66, h / 2, h * 0.36, tipo === 'teclado');
      }), x, y);
      if (quem) for (const [lado, ic] of [[-1, 'anterior'], [1, 'jogar']]) ui.icone(ctx, ic, x + w / 2 + lado * (w / 2 - 34), y + h / 2, 17, { cor: foco ? this.u.foco.cor : '#ffffff' });
    });
    // à direita: o controle, com um anel em cada botão da lista (o do comando em foco, maior)
    const cx = P.x + c.controle.x, cy = P.y + c.controle.y, cw = c.controle.largura;
    ui.controle(ctx, cx, cy, cw, { apagado: tipo === 'teclado' });
    if (tipo === 'controle') {
      const pt = pontosControle(cx, cy, cw), cmd = l[itens[m.linha]] ? itens[m.linha] : null;
      ctx.strokeStyle = this.u.foco.cor;
      for (const k in l) for (const b of l[k]) {
        const q = pt[NOMES_BOTOES[b]], r = q.r * (k === cmd ? 1.75 + 0.15 * Math.sin(p.tempo * 7) : 1.15);
        for (const [lw, cor] of [[k === cmd ? 12 : 7, K], [k === cmd ? 7 : 3, k === cmd ? '#ffd23f' : '#fff3dc']]) { ctx.lineWidth = lw; ctx.strokeStyle = cor; ctx.beginPath(); ctx.arc(q.x, q.y, r, 0, 7); ctx.stroke(); }
      }
      T.fixos.forEach((s, i) => { const q = pt[i ? 'RS' : 'LS']; ui.texto(ctx, s, q.x, q.y + 2, 26); });
    }
    const s = m.captura ? [T.espere[tipo], Math.ceil(m.captura.t) + '…'] : m.mudou ? [m.mudou.texto] : T.ajuda, forte = !!(m.captura || m.mudou);
    if (forte && s.length === 1) { const q = ui.caber(s[0], 40, 30, c.controle.texto, 2); q.linhas.forEach((z, i) => ui.texto(ctx, z, cx, P.y + c.controle.yTexto + i * 46, q.tam, { cor: K, contorno: null })); }
    else s.forEach((z, i) => ui.texto(ctx, z, cx, P.y + c.controle.yTexto + i * 44, forte ? 40 : 32, { cor: K, contorno: null }));
  }

  // ------------------------------------------------------------ APAGAR PROGRESSO (confirmação dupla)
  apagar(ctx, p) {
    const t = this.t, a = p.menus.apagar, ui = this.ui, x = W / 2 - 560, d = t.dicas;
    this.fundo(ctx, 'opcoes');
    ui.painel(ctx, x, 270, 1120, 540, 'vermelho');
    ui.faixa(ctx, a.etapa === 1 ? t.apagarPergunta1 : t.apagarPergunta2, W / 2, 272, 60, 'vermelho', 'lixeira');
    ui.texto(ctx, a.etapa === 1 ? t.apagarDetalhe1 : t.apagarDetalhe2, W / 2, 440, 42, { cor: this.e.paleta.contorno, contorno: null });
    this.botaoMenu(ctx, 'ap-nao', 'nao', { x: W / 2 - 260, y: 630, w: 440, h: 138 }, !a.sim, { escolher: () => { a.sim = false; } });
    this.botaoMenu(ctx, 'ap-sim', 'apagar', { x: W / 2 + 260, y: 630, w: 440, h: 138 }, a.sim, { escolher: () => { a.sim = true; } });
    ui.dicas(ctx, [['A', d.confirmar], ['B', d.voltar]], W);
  }

  // ------------------------------------------------------------ PAUSA (por cima da foto escurecida do jogo)
  pausa(ctx, p) {
    const c = this.u.pausa, P = c.painel, ui = this.ui, d = this.t.dicas, x = W / 2 - P.w / 2;
    ui.painel(ctx, x, P.y, P.w, P.h);
    ui.faixa(ctx, this.t.pausado, W / 2, P.y + 4, 72, 'laranja');
    const itens = itensPausa(p);
    let y = P.y + 170 + (3 - itens.length) * (c.botao.h + c.botao.espaco + 14) / 2;
    for (let i = 0; i < itens.length; i++) {
      this.botaoMenu(ctx, 'pausa-' + itens[i], itens[i], { x: W / 2, y, w: c.botao.w, h: c.botao.h }, i === p.menu.indice, { escolher: () => { p.menu.indice = i; } });
      y += c.botao.h + c.botao.espaco + 14;
    }
    if (!ui.dedo) ui.dicas(ctx, [['A', d.confirmar], ['B', d.continuar]], W);   // no toque, os três botões bastam
  }

  // ------------------------------------------------------------ RESULTADO
  // p.menus.tResultado = segundos desde que a tela apareceu (os sons das estrelas saem de menus.js).
  resultado(ctx, p) {
    const r = p.resultado, ui = this.ui, t = this.t, c = this.u.resultado, e = this.e;
    if (!r) return;
    if (r.bonusModo) { this.resultadoBonus(ctx, p, r); return; }
    const tr = p.menus.tResultado, K = e.paleta.contorno;
    if (!(tr > 0)) {
      // a cena da vitória ainda vai entrar: só o título grande
      if (p.tempoFim > 0.15) ui.texto(ctx, r.venceu ? t.vitoria : t.fimDeJogo, W / 2, 330, 170, { cor: r.venceu ? '#ffd91f' : '#ff9d7a', esc: 1 + Math.max(0, 0.45 - p.tempoFim) });
      return;
    }
    const k = limita(tr * 5), P = c.painel, x = W / 2 - P.w / 2, comEstrelas = r.venceu && p.fase;
    ctx.globalAlpha = 0.6 * k; ctx.fillStyle = '#20130b'; ctx.fillRect(-SOBRA, 0, W + 2 * SOBRA, H);
    ctx.globalAlpha = k;
    ui.painel(ctx, x, P.y, P.w, P.h, r.venceu ? 'creme' : 'vermelho');
    this.roboResultado(ctx, p, r.venceu, tr);
    // título: cai com um quique
    const q = limita(tr / 0.3), sobe = (1 - q) * -60 + (tr < 0.5 ? Math.sin(limita((tr - 0.3) / 0.2) * PI) * -12 : 0);
    ui.faixa(ctx, r.venceu ? t.vitoria : t.fimDeJogo, W / 2, P.y - 22 + sobe, 110, r.venceu ? 'verde' : 'vermelho');
    const escuro = { cor: K, contorno: null };
    let y = P.y + (p.fase ? 175 : 205);
    if (comEstrelas) {
      const E = c.estrelas;
      for (let i = 0; i < 3; i++) {
        const ex = W / 2 + (i - 1) * 220, ey = y - (i === 1 ? 18 : 0), u = limita((tr - E.inicio - i * E.cada) / 0.22);
        ui.estrela(ctx, ex, ey, E.raio, false);
        if (i < r.estrelas && u > 0) ui.estrela(ctx, ex, ey, E.raio, true, u < 1 ? 2.1 - 1.1 * u * (2 - u) : 1 + 0.1 * Math.sin(limita((tr - E.inicio - i * E.cada - 0.22) / 0.2) * PI));
      }
      y += 108;
    } else {
      ui.texto(ctx, p.fase ? p.fase.nome : this.h.texto('resOnda', t.resultadoSemFim, { n: p.ondas.numero }, p.ondas.numero), W / 2, y - 60, 52, escuro);
      y += p.fase ? 10 : 40;
    }
    // v0.14.0: os 3 critérios das estrelas, marcados os já conseguidos (nesta partida ou antes)
    if (p.fase && r.metas) { y += 16; this.criteriosEstrelas(ctx, p, r, x + 40, y, P.w - 80); y += 92; }
    // diamantes somando
    const C = c.contar, u = limita((tr - C.inicio) / C.duracao), n = Math.round(r.diamantes * (1 - (1 - u) * (1 - u)));
    const s = '+' + n, lt = ui.largura('+' + r.diamantes, 92);
    ui.diamante(ctx, W / 2 - lt / 2 - 34, y, 96, true);
    ui.texto(ctx, s, W / 2 - lt / 2 + 34, y + 2, 92, { alinhar: 'left', cor: e.ui.diamante.claro, muda: u < 1 });
    y += 96;
    ui.texto(ctx, this.h.texto('resPts', t.resultadoPontos, { n: r.pontos }, r.pontos), W / 2, y, 42, escuro);
    if (r.recorde && tr > 1.2) {
      const p2 = ui.peca('recorde', 330, 130, 6, (g) => { g.translate(165, 65); g.rotate(-0.1); this.seloRecorde(g, t.novoRecorde); });
      ui.colar(ctx, p2, x + P.w - 300, P.y + 350, 1 + 0.03 * Math.sin(p.tempo * 5));
    }
    this.ui.pilula(ctx, r.saldo - r.diamantes + n, W - this.u.margem.x, this.u.margem.y + this.u.pilula.altura / 2, { muda: u < 1 });
    // faixas: "Nova fase" e "Defenda a Base liberado" no mesmo lugar, uma depois da outra
    const bonusAgora = r.bonusLiberado && tr > (r.novaLiberada ? 3.6 : 1.9);
    const calado = p.menus.avisoTempo > 0;   // aviso da "Fase extra" no mesmo lugar: a faixa espera
    if (r.novaLiberada && tr > 1.6 && !bonusAgora && !calado) ui.faixa(ctx, this.h.texto('resLib', t.faseNovaLiberada, { nome: p.f.fases[r.novaLiberada].nome }, r.novaLiberada), W / 2, P.y + P.h - 8, 38, 'azul', 'estrela');
    // v0.14.0: a 3ª estrela desta fase liberou a fase bônus
    if (bonusAgora && !calado) ui.faixa(ctx, t.bonusNovoLiberado, W / 2, P.y + P.h - 8, 38, 'laranja', 'forte');
    // derrota com Poder abaixo do recomendado: a Aurora dá a dica da garagem
    if (r.dicaGaragem && this.u.aurora.guia) ui.balao(ctx, p.guia.retrato('poder'), t.dicaGaragemPoder, x + 190, P.y + P.h - 100, this.u.aurora, 'direita', limita((tr - 0.9) / 0.25));
    ctx.globalAlpha = 1;
    if (p.menus.resultadoPronto(p)) {
      this.botoesResultado(ctx, p, r);
      if (!ui.dedo) ui.dicas(ctx, [['A', t.dicas.confirmar], ['B', t.dicas.menu]], W);
    }
    this.h.avisoProgresso(ctx, p);
  }
  // v0.42.0: o robô do jogador ao lado do painel: comemora na vitória e fica triste na derrota.
  roboResultado(ctx, p, feliz, tr) {
    if (!roboPronto()) return;
    const R = this.u.resultado.robo, u = limita((tr - 0.15) / 0.35), s = R.alto / 640, pulo = feliz ? Math.abs(Math.sin(Math.max(0, tr - 0.5) * PI * 1.6)) * R.pulo * Math.max(0.25, 1 - tr / 5) : 0;
    if (u <= 0) return;
    ctx.save(); ctx.translate(R.x - (1 - u) * (1 - u) * 420, R.y);
    ctx.fillStyle = 'rgba(12,7,4,.4)'; ctx.beginPath(); ctx.ellipse(0, 0, R.alto * (0.24 - pulo * 0.0008), R.alto * 0.04, 0, 0, PI * 2); ctx.fill();
    ctx.translate(0, -pulo); ctx.scale(s, s); pintarCorpo(ctx, feliz ? 'feliz' : 'triste'); ctx.restore();
  }
  // Linha com os 3 critérios: estrela + ícone + frase. Conseguido = estrela cheia e texto escuro.
  // v0.19.0: letra grande e do MESMO tamanho nos três, em duas linhas; estrela em cima do ícone.
  criteriosEstrelas(ctx, p, r, x, y, w) {
    const ui = this.ui, K = this.e.paleta.contorno, crit = p.f.ajustes.progresso.estrelas;
    const chave = 'crit|' + r.metas.join() + '|' + (r.metasAntes || []).join() + '|' + p.fase.id;
    const C = this.u.resultado.criterios, h = C.altura, cw = w / crit.length;
    ui.colar(ctx, ui.peca(chave, w, h, 0, (g) => {
      const { linhas, tam } = ui.emDuasLinhas(crit.map((c) => c.texto), cw - 78, C.letra);
      crit.forEach((c, k) => {
        const ok = !!(r.metas[k] || (r.metasAntes && r.metasAntes[k]));
        estrelaDesenho(g, this.e, k * cw + 32, h * 0.27, 23, ok);
        ui.iconeContornado(g, c.icone, k * cw + 32, h * 0.76, 18, ok ? '#ffffff' : '#d8cfc2', 3);
        linhas[k].forEach((s, i, l) => ui.escrita(g, s, k * cw + 68, h / 2 + 2 + (i - (l.length - 1) / 2) * tam * 1.08, tam, ok ? K : C.corFalta, null, 'left'));
      });
    }), x, y - h / 2);
  }

  // Tela de resultado da fase bônus "Defenda a Base": a base aguentou (ou caiu), quantos inimigos,
  // prêmio da base e os diamantes somando. O jogador SEMPRE leva o que ganhou.
  resultadoBonus(ctx, p, r) {
    const ui = this.ui, t = this.t, c = this.u.resultado, e = this.e, K = e.paleta.contorno, tr = p.menus.tResultado;
    if (!(tr > 0)) return;
    const k = limita(tr * 5), P = c.painel, x = W / 2 - P.w / 2, escuro = { cor: K, contorno: null };
    ctx.globalAlpha = 0.6 * k; ctx.fillStyle = '#20130b'; ctx.fillRect(-SOBRA, 0, W + 2 * SOBRA, H);
    ctx.globalAlpha = k;
    ui.painel(ctx, x, P.y, P.w, P.h, 'creme');
    this.roboResultado(ctx, p, r.salvou, tr);
    const q = limita(tr / 0.3), sobe = (1 - q) * -60;
    const titulo = r.salvou ? t.bonusBaseSalva : (r.motivo === 'base' ? t.bonusBaseCaiu : t.bonusTanqueCaiu);
    ui.faixa(ctx, titulo, W / 2, P.y - 22 + sobe, 96, r.salvou ? 'verde' : 'laranja', 'forte');
    let y = P.y + 140;
    ui.texto(ctx, r.nome, W / 2, y, 50, escuro);
    y += 74;
    ui.texto(ctx, this.h.texto('bonusInim', t.bonusInimigos, { n: r.derrotados }, r.derrotados), W / 2, y, 40, escuro);
    y += 62;
    if (r.premioBase) {
      const s = t.bonusPremioBase + '  +' + r.premioBase, lw = ui.largura(s, 40);
      ui.texto(ctx, s, W / 2 + 22, y, 40, escuro);
      ui.diamante(ctx, W / 2 - lw / 2 - 18, y, 44);
      y += 62;
    }
    const C = c.contar, u = limita((tr - C.inicio) / C.duracao), n = Math.round(r.diamantes * (1 - (1 - u) * (1 - u)));
    const s = '+' + n, lt = ui.largura('+' + r.diamantes, 92);
    ui.diamante(ctx, W / 2 - lt / 2 - 34, y + 30, 96, true);
    ui.texto(ctx, s, W / 2 - lt / 2 + 34, y + 32, 92, { alinhar: 'left', cor: e.ui.diamante.claro, muda: u < 1 });
    // v0.32.0: o recorde da fase bônus (a maior soma de diamantes numa partida), já com esta
    if (r.melhor && tr > 1.0) ui.texto(ctx, formatar(t.bonusRecorde, { n: milhar(r.melhor) }), W / 2, P.y + P.h - (r.salvou ? 44 : 88), 34, escuro);
    if (!r.salvou && tr > 1.0) ui.texto(ctx, t.bonusLeva, W / 2, P.y + P.h - 44, 38, escuro);
    if (r.recorde && tr > 1.2) {
      const p2 = ui.peca('recorde', 330, 130, 6, (g) => { g.translate(165, 65); g.rotate(-0.1); this.seloRecorde(g, t.novoRecorde); });
      ui.colar(ctx, p2, x + P.w - 300, P.y + 330, 1 + 0.03 * Math.sin(p.tempo * 5));
    }
    this.ui.pilula(ctx, r.saldo - r.diamantes + n, W - this.u.margem.x, this.u.margem.y + this.u.pilula.altura / 2, { muda: u < 1 });
    ctx.globalAlpha = 1;
    if (p.menus.resultadoPronto(p)) {
      this.botoesResultado(ctx, p, r);
      if (!ui.dedo) ui.dicas(ctx, [['A', t.dicas.confirmar], ['B', t.dicas.menu]], W);
    }
    this.h.avisoProgresso(ctx, p);
  }

  // Botões do resultado: com 5, ficam mais estreitos e a letra diminui igual em todos (nunca
  // menos que botoes.letraMinima). Recém-liberada: pula e ganha o selo "NOVO!"; o anel é só do foco. "Fase extra" sem as 3 estrelas = apagado, com cadeado.
  botoesResultado(ctx, p, r) {
    const ui = this.ui, b = this.u.resultado.botoes, m = r.opcoes.length, sobra = W - 2 * this.u.margem.x;
    const vao = m > 4 ? b.espacoApertado : b.espaco, w = Math.min(b.w, Math.floor((sobra - (m - 1) * vao) / m));
    const hf = b.h - this.u.botao.espessura, icone = hf * this.u.botao.icone * 2 + hf * 0.2;
    let tam = b.letra;
    for (const o of r.opcoes) tam = Math.min(tam, b.letra * (w - icone - 36) / ui.largura(this.t.botoes[o], b.letra));
    tam = Math.max(b.letraMinima, Math.floor(tam));
    const x0 = W / 2 - (m * w + (m - 1) * vao) / 2 + w / 2;
    for (let i = 0; i < m; i++) {
      const o = r.opcoes[i], x = x0 + i * (w + vao), preso = o === 'extra' && !r.extra.livre, novo = o === 'extra' && r.extra.novo;
      this.botaoMenu(ctx, 'res-' + o, o, { x, y: b.y - (novo && i !== r.indice ? Math.abs(Math.sin(p.tempo * 4)) * 9 : 0), w, h: b.h }, i === r.indice, { tam, ativo: !preso, icone: preso ? 'cadeado' : undefined, escolher: () => { r.indice = i; } });
      if (novo) ui.faixa(ctx, this.t.extraNovo, x, b.y + b.h / 2 + 24, 34, 'verde', 'estrela');
    }
  }

  seloRecorde(g, s) {
    const w = 300, h = 74, c = this.u.cores.amarelo;
    g.beginPath(); g.roundRect ? g.roundRect(-w / 2, -h / 2, w, h, 37) : g.rect(-w / 2, -h / 2, w, h);
    g.fillStyle = c.face; g.fill(); g.lineWidth = 6; g.strokeStyle = this.e.paleta.contorno; g.stroke();
    this.ui.escrita(g, s, 0, 3, 40, '#fff', this.e.paleta.contorno);
  }

  // ------------------------------------------------------------ ATIVAÇÃO / NENHUM CONTROLE
  // a = { xbox, som: 'nao'|'ok'|'bloqueado', foco: null|'som'|'teclado' } (src/game/ativacao.js cuida dos cliques).
  areasAtivacao(xbox) {
    return xbox
      ? { som: { x: 751, y: 742, w: 372, h: 330 }, teclado: { x: 1650, y: 104, w: 350, h: 92 } }
      : { som: { x: 735, y: 850, w: 420, h: 128 }, teclado: { x: 1185, y: 850, w: 420, h: 128 } };
  }

  ativacao(ctx, p, a) {
    const ui = this.ui, t = this.t.ativacao, A = this.areasAtivacao(a.xbox), au = this.u.aurora;
    const tt = this.comecar(p, 'ativacao');
    this.aquecer(ctx, p);
    this.fundo(ctx, 'ativacao');
    const lg = this.u.ativacao.logo;
    ui.logo(ctx, lg.x, lg.y, lg.largura, tt + 1);
    const pulso = 0.5 + 0.5 * Math.sin(p.tempo * 5);
    const cfgA = this.cfgAurora || (this.cfgAurora = { ...au, altura: 230, larguraTexto: 470, tamanho: 44 });
    if (a.xbox) {
      // Aurora aponta para o controle; embaixo, os 4 passos ilustrados
      if (au.guia) ui.balao(ctx, p.guia.retrato('ativacao'), t.falaXbox, 300, 400, cfgA, 'direita', limita(tt / 0.25));
      this.controleChamando(ctx, p, 1400, 390, 430, pulso);
      const passos = ['view', 'som', 'controle', 'a'];
      for (let i = 0; i < 4; i++) this.passo(ctx, p, i, passos[i], 333 + i * 418, 742, 372, 330, a, t);
      this.ui.botao(ctx, 'at-teclado', A.teclado.x, A.teclado.y, A.teclado.w, A.teclado.h, { texto: t.teclado, cor: 'cinza', foco: a.foco === 'teclado', tam: 36 });
      ui.dicas(ctx, [['VIEW', t.telaCheia], ['A', t.clicar]], W);
    } else {
      if (au.guia) ui.balao(ctx, p.guia.retrato('ativacao'), t.falaPC, 400, 480, cfgA, 'direita', limita(tt / 0.25));
      const b = Math.sin(p.tempo * 9) * Math.max(0, Math.sin(p.tempo * 1.6)) * 10;   // o controle "chama": treme de vez em quando
      this.controleChamando(ctx, p, 1340 + b, 470, 540, pulso);
      const ruim = a.som === 'bloqueado';
      ui.botao(ctx, 'at-som', A.som.x, A.som.y, A.som.w, A.som.h, { texto: a.som === 'ok' ? t.somTestar : ruim ? '' : t.som, icone: ruim ? null : 'som', cor: ruim ? 'vermelho' : 'verde', foco: a.foco === 'som', tam: 46,
        chave: ruim ? 'bloqueado' : '', direita: ruim ? (g, w, h) => ui.quebrar(t.somBloqueado, 34, w - 50).forEach((l, i, ls) => ui.escrita(g, l, w / 2, h / 2 + (i - (ls.length - 1) / 2) * 42, 34, '#fff', this.e.paleta.contorno)) : null });
      ui.botao(ctx, 'at-teclado', A.teclado.x, A.teclado.y, A.teclado.w, A.teclado.h, { texto: t.teclado, cor: 'amarelo', foco: a.foco === 'teclado', tam: 46 });
      ui.dicas(ctx, [['A', t.entrar]], W);
    }
    this.terminar(ctx, p);
  }

  // Controle grande com o botão A pulsando (anel amarelo crescendo).
  controleChamando(ctx, p, cx, cy, w, pulso) {
    const ui = this.ui, pa = pontosControle(cx, cy, w).A, u = (p.tempo * 0.9) % 1;
    ui.controle(ctx, cx, cy, w);
    ctx.globalAlpha = 1 - u; ctx.lineWidth = 9; ctx.strokeStyle = this.u.foco.cor;
    ctx.beginPath(); ctx.arc(pa.x, pa.y, pa.r + 8 + u * 46, 0, 7); ctx.stroke();
    ctx.globalAlpha = 1;
    ui.botaoControle(ctx, 'A', pa.x, pa.y, Math.round(pa.r * 1.25), 1 + pulso * 0.16);
  }

  // Cartão numerado de um passo da ativação.
  passo(ctx, p, i, tipo, cx, cy, w, h, a, t) {
    const ui = this.ui, x = cx - w / 2, y = cy - h / 2, som = tipo === 'som', ok = som && a.som === 'ok', foco = som && a.foco === 'som';
    if (foco) ui.anelFoco(ctx, x, y, w, h, 38);
    ui.painel(ctx, x, y, w, h, ok ? 'verde' : som ? (a.som === 'bloqueado' ? 'vermelho' : 'azul') : 'creme');
    const iy = y + 128;
    if (tipo === 'view') ui.botaoControle(ctx, 'VIEW', cx, iy, 62, 1 + 0.04 * Math.sin(p.tempo * 4));
    else if (tipo === 'a') ui.botaoControle(ctx, 'A', cx, iy, 62, 1 + 0.06 * Math.sin(p.tempo * 5));
    else if (som) ui.icone(ctx, 'som', cx, iy, 58, { cor: '#ffffff' });
    else {
      // janelinha do navegador com o ícone de controle no canto de cima, à direita
      const j = ui.peca('janela-controle', 250, 150, 8, (g) => {
        const K = this.e.paleta.contorno;
        g.beginPath(); g.roundRect ? g.roundRect(0, 0, 250, 150, 18) : g.rect(0, 0, 250, 150); g.fillStyle = '#8fd0ee'; g.fill();
        g.save(); g.clip(); g.fillStyle = '#5d6872'; g.fillRect(0, 0, 250, 46); g.fillStyle = '#7fae3a'; g.fillRect(0, 118, 250, 40); g.restore();
        g.lineWidth = 7; g.strokeStyle = K; g.stroke();
        g.fillStyle = '#8794a0'; g.beginPath(); g.roundRect ? g.roundRect(16, 14, 140, 20, 10) : g.rect(16, 14, 140, 20); g.fill();
        ui.iconeContornado(g, 'controle', 212, 24, 22, '#ffd91f', 3);
        // seta curva apontando para o ícone
        for (const [lw, c] of [[17, K], [9, '#ffffff']]) { g.lineWidth = lw; g.strokeStyle = c; g.lineCap = 'round'; g.beginPath(); g.moveTo(86, 118); g.quadraticCurveTo(170, 122, 198, 72); g.moveTo(176, 76); g.lineTo(201, 64); g.lineTo(208, 92); g.stroke(); }
      });
      ui.colar(ctx, j, cx - 125, iy - 84);
    }
    const s = som ? (ok ? t.somTestar : a.som === 'bloqueado' ? t.somBloqueado : t.som) : t[tipo], ls = ui.quebrar(s, 36, w - 50);
    for (let k = 0; k < ls.length; k++) ui.texto(ctx, ls[k], cx, y + 254 + (k - (ls.length - 1) / 2) * 42, 36, { cor: this.e.paleta.contorno, contorno: null });
    // número
    const num = ui.peca('num' + i, 70, 70, 6, (g) => {
      g.beginPath(); g.arc(35, 35, 33, 0, 7); g.fillStyle = this.u.cores.laranja.face; g.fill(); g.lineWidth = 6; g.strokeStyle = this.e.paleta.contorno; g.stroke();
      ui.escrita(g, String(i + 1), 35, 38, 46, '#fff', this.e.paleta.contorno);
    });
    ui.colar(ctx, num, x - 18, y - 22);
  }
}
