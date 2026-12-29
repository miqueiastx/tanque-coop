// ============================================================================
// GARAGEM — compra de tanques e melhorias (tanque e drone), pelo controle.
// Páginas (◀ ▶ ou LB RB): um tanque por página e, depois, um drone por página (ordem em
// data/garagem.js: tanques, drones). v0.12.0: drones Coruja e Abelha à venda.
//   Sem botões grandes (v0.49.0): a barra de baixo diz tudo. A usa (ou compra, com confirmação; em uso, melhora),
//   X melhora, Y abre a oficina do robô, B volta. Sem diamantes, o preço fica vermelho e diz quanto falta.
//   A ficha fica solta por cima do hangar (fichaLeve): nome, Poder e atributos em anéis; à direita, os poderes.
//   Drone: igual ao tanque; vale para todos os tanques. A tela EQUIPAR (v0.11.0) saiu na v0.49.0.
//   v0.11.0: o preço do tanque desconta as peças que os veículos do jogador já têm.
// Números, textos e sons: data/garagem.js, fichas (bloco "garagem"), data/textos.js.
// v0.9.0: o veículo em destaque é a ILUSTRAÇÃO da vitrine (assets/garagem/vitrine-*.webp),
// parada na plataforma "respirando" de leve, e entra/sai deslizando. Sem imagem, vale o
// desenho por código. Painéis e botões: src/engine/ui/.
// ============================================================================
import { resolucaoArte } from '../engine/arte-veiculo.js';
import { Suporte } from '../engine/suporte.js';
import { atributoComMelhorias, percentualMelhoria, lerCampo } from '../engine/melhorias.js';
import { prepararTita } from '../engine/tita-figuras.js';
import { ppmTita } from '../engine/arte-tita-3d.js';
import { terminarRobo } from '../engine/robo.js';
import { tem3d } from '../engine/tem-3d.js';
import { formatar } from '../engine/matematica.js';
import { imagem } from '../engine/imagens.js';
import { pintarNetuno, pintarPecaNetuno, meioDaPeca, netunoPronto, pedirMergulho, soltarMergulho, CAIXA_NETUNO } from '../engine/arte-netuno.js';
import { caminhoCirculo, caminhoRetanguloArredondado, forma, diamante } from '../engine/desenho.js';
import { imagemVitrine, veiculoParado } from './figuras.js';
import { desenharIcone } from './icones.js';
import { pecasDe, montar, idDrone, poderTotal } from './equipar.js';
import { Oficina } from './garagem-oficina.js';
// v0.41.0: a oficina do robô (10 KB) só é baixada depois que o título aparece; até lá, esta não faz nada.
const SEM_OFICINA_ROBO = { saida: null, soltar() {}, veuSaida() {}, largar() {}, abrir(g) { g.trazerOficinaRobo(); } };

const W = 1920, H = 1080;
const ENCAIXES = ['lb', 'rb', 'especial'];
const ATRIBUTOS = ['vida', 'ataque', 'velocidade'];
const ICONE_ATRIBUTO = { vida: 'vida', ataque: 'dano', velocidade: 'velocidade' };
const CORES_ATRIBUTO = { vida: '#6fd24a', ataque: '#f2865f', velocidade: '#41b8f0', cura: '#6fd24a', energia: '#ffd23f' };
const ATRIBUTOS_DRONE = ['ataque', 'cura', 'energia'];
const ICONE_ATRIBUTO_DRONE = { ataque: 'dano', cura: 'cruz', energia: 'energia' };
export class Garagem {
  constructor() {
    this.pagina = 0;
    this.modo = 'pagina';     // 'pagina' | 'melhorias' | 'confirmar' | 'robo'
    this.compra = null;       // o que a confirmação vai comprar: { preco, nome, drone }
    this.modoAntes = 'pagina';
    this.focoLista = 0;       // linha em foco na lista de melhorias
    this.confirmarSim = false;
    this.tTroca = Infinity;   // segundos desde o começo da troca de página (Infinity = parada)
    this.dirTroca = 1;        // 1 = foi para a próxima (sai pela direita), -1 = anterior
    this.paginaAntes = 0;
    this.poeira = [];         // poeirinha das esteiras na troca
    this.saldoMostrado = 0;   // contador de diamantes (desce animado ao gastar)
    this.saldoDe = 0; this.saldoT = 1;
    this.gasto = null;        // "-500" subindo perto do contador
    this.festa = null;        // faíscas de solda + chave inglesa
    this.faiscas = [];
    this.aviso = ''; this.avisoTempo = 0;
    this.vitrines = new Map();
    this.droneVitrine = null;
    this.oficina2d = new Oficina();   // a garagem nova do Tatu (v0.38.0)
    this.oficina3d = null;            // a do Titã, em 3D (v0.46.0): o código só vem quando a garagem abre (trazerOficinaTita)
    this.oficinaRobo = SEM_OFICINA_ROBO;   // o robô do jogador (v0.39.0)
  }
  trazerOficinaTita(p) {
    if (this.pedindo3d) return;
    this.pedindo3d = true;
    import('./garagem-tita.js').then((m) => { this.oficina3d = new m.OficinaTita(); this.oficina3d.abrir(p); }).catch(() => { this.pedindo3d = false; });
  }
  // A garagem nova de um veículo: a 3D do Titã (enquanto a placa de vídeo der conta) ou a dos outros tanques.
  oficinaDe(p, id) { const o = this.oficina3d; return o && !o.vivo.caiu && o.fichaDe(p, id) ? o : this.oficina2d; }
  // A da página de agora.
  get oficina() { return this.jogo ? this.oficinaDe(this.jogo, this.idPagina(this.jogo)) : this.oficina2d; }
  soltarOficinas() { this.oficina2d.soltar(); if (this.oficina3d) this.oficina3d.soltar(); this.oficinaRobo.soltar(); this.oficinaRobo.saida = null; }
  trazerOficinaRobo() {
    if (this.oficinaRobo === SEM_OFICINA_ROBO) import('./oficina-robo.js').then((m) => { if (this.oficinaRobo === SEM_OFICINA_ROBO) this.oficinaRobo = new m.OficinaRobo(); }).catch(() => {});
  }

  // ------------------------------------------------------------ dados
  paginas(p) { return [...p.f.garagem.tanques, ...p.f.garagem.drones]; }
  idPagina(p) { return this.paginas(p)[this.pagina]; }
  ehDroneId(p, id) { return !!p.f.suportes[id]; }
  ehDrone(p) { return this.ehDroneId(p, this.idPagina(p)); }
  // Drone da página (ou, numa página de tanque, o drone em uso).
  fichaDrone(p) { return p.f.suportes[this.ehDrone(p) ? this.idPagina(p) : idDrone(p.f, p.progresso)]; }
  fichaPagina(p, id) { return p.f.veiculos[id] || p.f.suportes[id]; }
  possui(p, id) {
    const f = this.fichaPagina(p, id);
    if (!p.progresso) return this.ehDroneId(p, id) ? id === p.f.partida.drone : true;
    return this.ehDroneId(p, id) ? p.progresso.possuiDrone(id, f.garagem.preco || 0) : p.progresso.possui(id, f.garagem.preco);
  }
  emUso(p, id) {
    if (this.ehDroneId(p, id)) return idDrone(p.f, p.progresso) === id;
    return p.progresso ? p.progresso.tanqueSelecionado === id : id === p.f.partida.tanque;
  }
  // Poder da página: tanque da página + drone em uso; drone da página + tanque em uso.
  poderPagina(p) {
    const pr = p.progresso, id = this.idPagina(p);
    if (!this.ehDrone(p)) return poderTotal(p.f, pr, id);
    return poderTotal(p.f, pr, pr ? pr.tanqueSelecionado : p.f.partida.tanque, id);
  }
  saldo(p) { return p.progresso ? p.progresso.diamantes : 0; }
  niveis(p, id) { return p.progresso ? p.progresso.niveis(id) : {}; }
  custo(p, m, nivel) { const c = m.custos || p.f.garagem.custosPadrao; return c[nivel]; }

  // v0.39.0: a oficina do robô abre de qualquer tanque (página de drone, não).
  temRobo(p) { return !!p.progresso && !this.ehDrone(p); }
  // Preço do tanque (ou do drone): cada peça de fábrica que os veículos do jogador já têm sai do preço (data/garagem.js).
  precoTanque(p, id) {
    const f = this.fichaPagina(p, id), eq = p.f.garagem.equipamentos, preco = f.garagem.preco || 0, de = (x) => Object.values((this.fichaPagina(p, x).equipamentos || {}).inicial || {});
    if (!eq.descontoTanque || !p.progresso || !preco) return preco;
    const tem = new Set(this.paginas(p).filter((x) => this.possui(p, x)).flatMap(de)), desc = de(id).reduce((s, q) => s + (tem.has(q) ? p.f.equipamentos[q].preco || 0 : 0), 0);
    return desc ? Math.max(eq.minimoTanque, preco - desc) : preco;
  }

  // Lista de melhorias na tela (também atrás da confirmação).
  naLista() { return this.modo === 'melhorias'; }
  melhoriaFoco(p) { const l = this.linhas(p); return l[Math.min(this.focoLista, l.length - 1)]; }

  // Número de verdade da melhoria em foco, com módulos e tetos: "Energia 105 → 116" (v0.18.2).
  valorMelhoria(p, mid) {
    const id = this.idPagina(p), m = this.fichaPagina(p, id).garagem.melhorias[mid], v = m.valor, t = p.f.textos;
    const niv = this.niveis(p, id), nivel = niv[mid] || 0;
    if (nivel >= m.niveis.length) return t.garagemNivelMaximo;
    if (m.unica) return m.texto;
    if (!v) return '';
    const num = (x) => String(x >= 100 ? Math.round(x) : Math.round(x * 10) / 10).replace('.', ',');
    const a = num(this.lerMelhoria(p, id, mid, nivel)), b = num(this.lerMelhoria(p, id, mid, nivel + 1)), un = v.unidade || '';
    return a === b ? t.garagemLimite : v.rotulo + ' ' + a + ' → ' + b + un;
  }
  // O número de verdade da melhoria no nível n.
  lerMelhoria(p, id, mid, n) {
    const v = this.fichaPagina(p, id).garagem.melhorias[mid].valor, niv = this.niveis(p, id), nivel = niv[mid] || 0;
      const pr = p.progresso && n !== nivel ? Object.create(p.progresso, { niveis: { value: (q) => (q === id ? { ...niv, [mid]: n } : niv) } }) : p.progresso;
      const f = montar(p.f, pr, id).ficha;
      let x = lerCampo(f, v.campo);
      if (v.vezes === 'arma.dano') x = (x || 1) * p.f.armas[f.canhao ? f.canhao.arma : f.arma].dano;
      else if (v.vezes) x *= lerCampo(f, v.vezes);
      return x;
  }

  // O que a Aurora explica agora (a melhoria em foco); null = nada.
  explicacao(p) { return this.modo === 'melhorias' && !this.trocando(p) ? this.falaMelhoria(p) : null; }
  // A Aurora conta tudo da melhoria escolhida: nome, o que faz, o número antes e depois e o preço.
  falaMelhoria(p) {
    const t = p.f.textos.garagemFala, id = this.idPagina(p), mid = this.melhoriaFoco(p), m = this.fichaPagina(p, id).garagem.melhorias[mid], nivel = this.niveis(p, id)[mid] || 0;
    if (nivel >= m.niveis.length) return formatar(m.unica ? t.unica : t.maximo, { nome: m.nome, explica: m.explica });
    const antes = this.faltaAntes(p, id, m); if (antes) return formatar(t.depende, { nome: m.nome, explica: m.explica, antes });
    const custo = this.custo(p, m, nivel), falta = custo - this.saldo(p), valor = this.valorMelhoria(p, mid) || formatar(m.texto, { n: percentualMelhoria(m, nivel + 1) });
    return formatar(falta > 0 ? t.falta : t.custa, { nome: m.nome, explica: m.explica, valor: valor.replace(/ → /g, '\u00a0→\u00a0'), custo, falta }) + this.falaPeca(p, m, nivel);
  }
  // v0.57.0: a compra que precisa vir antes (campo "depende"), pelo nome, ou null.
  faltaAntes(p, id, m) { return m.depende && !this.niveis(p, id)[m.depende] ? this.fichaPagina(p, id).garagem.melhorias[m.depende].nome : null; }
  // O nível em que chega a próxima peça do desenho desta melhoria (0 = não vem mais nenhuma).
  proximaPeca(p, id, mid) {
    const f = this.fichaPagina(p, id), m = f.garagem.melhorias[mid], niv = this.niveis(p, id);   // também serve às páginas de drone, que não têm peças
    for (let n = (niv[mid] || 0) + 1; m.pecas && n <= m.niveis.length; n++) if (m.pecas[n] && !this.jaAparece(f, niv, this.pecaDoNivel(f, mid, n))) return n;
    return 0;
  }
  // v0.58.1: a peça já está no desenho porque outra, comprada, a trouxe (visual.trazem: o Kit de mergulho traz os rotores e o leme)
  jaAparece(f, niv, peca) { const v = f.visual || {}, t = v.trazem || {}; return Object.keys(t).some((k) => t[k].includes(peca) && (niv[v.pecas[k][0]] || 0) >= v.pecas[k][1]); }
  falaPeca(p, m, nivel) {
    const t = p.f.textos.garagemFala, n = m.unica ? 0 : this.proximaPeca(p, this.idPagina(p), this.melhoriaFoco(p)); if (!n) return '';
    return formatar(n === nivel + 1 ? t.vemPeca : t.proximaPeca, { n, peca: m.pecas[n] });
  }
  // Nome da peça no desenho (visual.pecas) que a melhoria traz no nível n, ou null.
  pecaDoNivel(f, mid, n) { const q = f.visual && f.visual.pecas; return (q && Object.keys(q).find((k) => q[k][0] === mid && q[k][1] === n)) || null; }
  podeVer(p) {
    if (this.modo !== 'melhorias' || !p.f.veiculos[this.idPagina(p)]) return false;
    const id = this.idPagina(p), mid = this.melhoriaFoco(p); return this.proximaPeca(p, id, mid) > 0;
  }
  // "Ver": a próxima peça da melhoria em foco chega, encaixa, fica um pouco e vai embora. Não gasta nada.
  ver(p) {
    const id = this.idPagina(p), f = p.f.veiculos[id], mid = this.melhoriaFoco(p);
    this.chegar(p, this.pecaDoNivel(f, mid, this.proximaPeca(p, id, mid)), false);
  }
  // A peça vem voando da bancada e encaixa. comprada = fica; senão é só para ver.
  chegar(p, peca, comprada) { this.sub = null; this.monta = { peca, comprada, t: 0, dentro: false }; p.sons.tocar(p.f.garagem.oficina.sons.voar); }

  // Linhas da lista de melhorias.
  linhas(p) {
    return Object.keys(this.fichaPagina(p, this.idPagina(p)).garagem.melhorias);
  }

  // Abre a garagem (do menu principal ou da tela de resultado) na página do tanque em uso.
  // pagina: abre nesta (volta da área de teste).
  abrir(p, pagina) {
    const ids = this.paginas(p), sel = p.progresso ? p.progresso.tanqueSelecionado : p.f.partida.tanque;
    this.pagina = pagina >= 0 && pagina < ids.length ? pagina : Math.max(0, ids.indexOf(sel));
    this.modo = 'pagina'; this.focoLista = 0; this.abriuEm = p.tempo;
    this.tTroca = Infinity; this.poeira.length = 0; this.festa = null; this.faiscas.length = 0; this.gasto = null; this.avisoTempo = 0; this.monta = null; this.sub = null;
    this.saldoMostrado = this.saldo(p); this.saldoT = 1; this.jogo = p; this.trazerOficinaTita(p); this.oficina2d.abrir(p); if (this.oficina3d) this.oficina3d.abrir(p); this.ofAntes = null; this.oficinaRobo.soltar(); this.oficinaRobo.saida = null;
    const n = p.progresso ? p.progresso.tomarDevolucao() : 0;   // v0.49.0: diamantes das peças avulsas de antes, uma vez só
    if (n) { this.avisar(formatar(p.f.textos.garagemDevolvido, { n })); this.avisoTempo = 6; }
  }

  avisar(s) { this.aviso = s; this.avisoTempo = 2.2; }

  // ------------------------------------------------------------ controle
  atualizar(p, dt) {
    const ent = p.entrada, s = p.sons, g = p.f.garagem, t = p.f.textos;
    const of = this.oficina;
    if (this.ofAntes && this.ofAntes !== of) Object.assign(of.cam, this.ofAntes.cam);   // o hangar não dá um pulo na troca de página
    this.ofAntes = of;
    const rep = this.oficina.repete; this.oficina.repete = null;   // botão que esperou a peça voltar para a bancada
    const ap = (a) => a === rep || ent.alguemApertou(a);
    this.animar(p, dt);
    const sr = this.oficinaRobo.saida; if (sr && (sr.t += dt) >= 0.3) this.oficinaRobo.saida = null;
    const nova = this.modo === 'pagina' && this.oficina.ativa(this, p);   // v0.38.0: a página do Tatu
    const parado = this.posicaoTroca(p).pagina === this.pagina;
    for (const o of [this.oficina2d, this.oficina3d]) if (o) o.animar(this, p, dt, o === of && nova && parado);
    if (this.modo === 'robo') { this.oficinaRobo.atualizar(this, p, dt, ap); return; }
    if (this.modo === 'confirmar') {
      if (ap('menuEsquerda') || ap('menuDireita') || ap('menuCima') || ap('menuBaixo')) { this.confirmarSim = !this.confirmarSim; s.interface('menuNavegar'); }
      if (ap('sair')) { this.modo = this.modoAntes; s.interface('menuVoltar'); return; }
      if (!ap('confirmar')) return;
      p.hud.telas.ui.apertar(this.confirmarSim ? 'gar-sim' : 'gar-nao');
      this.modo = this.modoAntes;
      if (!this.confirmarSim) s.interface('menuConfirmar');
      else this.comprar(p);
      return;
    }
    if (this.modo === 'pagina' && ap('pausa') && this.podeTestar(p)) { this.testar(p); return; }
    if (nova) {
      if (this.trocando(p) && (ap('confirmar') || ap('sair'))) { this.tTroca = Infinity; return; }
      if (this.oficina.atualizar(this, p, dt, ap)) return;
      if (ap('turbo')) { this.usar(p); return; }
    }
    // ◀ ▶ (ou LB RB): troca de página (o veículo sai andando e o próximo entra). Na garagem nova, só LB RB.
    const setas = !nova && this.modo !== 'melhorias';   // nas melhorias, as quatro direções escolhem o círculo
    const dir = (setas && ap('menuEsquerda')) || ap('habilidadeLb') ? -1 : ((setas && ap('menuDireita')) || ap('habilidadeRb') ? 1 : 0);
    if (dir) {
      this.oficina.recolher();   // peça em teste volta para a bancada
      const n = this.paginas(p).length;
      const trocando = this.trocando(p);
      this.paginaAntes = this.pagina;
      this.pagina = (this.pagina + n + dir) % n;
      this.dirTroca = dir;
      // apertou de novo no meio da troca: pula a saída (o próximo já vem entrando)
      this.tTroca = trocando ? g.troca.saida : 0;
      this.focoLista = 0; this.monta = null; this.sub = null;
      // na lista de melhorias, continua nela se o veículo novo for do jogador e não tiver oficina (lá as melhorias são na bancada)
      const id = this.idPagina(p);
      if (this.modo === 'melhorias' && (!this.possui(p, id) || this.oficinaDe(p, id).fichaDe(p, id))) this.modo = 'pagina';
      p.sons.tocar(g.sons.trocar);
      return;
    }
    // A ou B no meio da troca: termina a troca na hora (sem confirmar nada)
    if (this.trocando(p) && (ap('confirmar') || ap('sair'))) { this.tTroca = Infinity; return; }
    if (this.modo === 'melhorias') {
      const n = this.linhas(p).length;
      if (ap('menuCima') || ap('menuEsquerda')) { this.focoLista = (this.focoLista + n - 1) % n; s.interface('menuNavegar'); }
      if (ap('menuBaixo') || ap('menuDireita')) { this.focoLista = (this.focoLista + 1) % n; s.interface('menuNavegar'); }
      if (ap('sair')) {
        this.modo = 'pagina'; s.interface('menuVoltar');
        return;
      }
      if (ap('turbo') && this.podeVer(p)) { this.ver(p); return; }   // v0.57.0
      if (!ap('confirmar')) return;
      const item = this.linhas(p)[this.focoLista];
      this.melhorar(p, item);
      return;
    }
    if (nova) { if (ap('sair')) this.sair(p); return; }
    this.acoesPagina(p, ap);
  }

  // v0.49.0: sem botões grandes. A usa (ou compra), X melhora, Y abre a oficina do robô, B sai: o que está na barra de baixo.
  acoesPagina(p, ap) {
    const id = this.idPagina(p), meu = this.possui(p, id), s = p.sons;
    if (ap('sair')) { this.sair(p); return; }
    if (ap('especial') && this.temRobo(p)) { this.oficinaRobo.abrir(this, p); return; }
    if (meu && (ap('turbo') || (ap('confirmar') && this.emUso(p, id)))) { this.modo = 'melhorias'; this.focoLista = 0; p.guia.atual = null; s.interface('menuConfirmar'); return; }
    if (!ap('confirmar')) return;
    if (meu) this.usar(p);
    else this.pedirCompra(p, { preco: this.precoTanque(p, id), nome: this.fichaPagina(p, id).garagem.nome, drone: this.ehDrone(p) });
  }
  // Com o Netuno em uso, o drone é testado com o tanque inicial: ele não leva drone.
  // v0.53.0: área de teste com o tanque e o drone em uso (ou com o da página, sem trocar o escolhido).
  podeTestar(p) { return this.modo === 'pagina' && this.possui(p, this.idPagina(p)) && !this.oficina.prova; }
  dicaTestar(p) { return this.podeTestar(p) ? [['MENU', p.f.textos.dicas.testar]] : []; }
  testar(p) {
    const id = this.idPagina(p), drone = this.ehDrone(p);
    p.menus.acionar(p, 'gar-testar', () => { this.soltarOficinas(); p.jogar({ tipo: 'treino', tanque: !drone ? id : p.f.veiculos[p.tanqueEscolhido()].voo ? p.f.partida.tanque : null, drone: drone ? id : null, pagina: this.pagina }); });
  }
  dicasPagina(p) {
    const d = p.f.textos.dicas, id = this.idPagina(p), robo = this.temRobo(p) ? [['Y', p.f.textos.oficinaRobo.parte]] : [];
    if (!this.possui(p, id)) return [['A', d.comprar], ...robo, ['LB', ''], ['RB', d.trocar], ['B', d.voltar]];
    return [...(this.emUso(p, id) ? [['A', d.melhorar]] : [['A', d.usar], ['X', d.melhorar]]), ...robo, ...this.dicaTestar(p), ['LB', ''], ['RB', d.trocar], ['B', d.voltar]];
  }

  // Abre a confirmação de compra; sem diamantes, diz quanto falta.
  pedirCompra(p, compra) {
    const saldo = this.saldo(p);
    if (saldo < compra.preco) { p.sons.tocar(p.f.garagem.sons.negado); this.avisar(formatar(p.f.textos.garagemFaltamAviso, { n: compra.preco - saldo })); return; }
    this.compra = compra; this.modoAntes = this.modo;
    this.modo = 'confirmar'; this.confirmarSim = false; p.sons.interface('menuConfirmar');
  }

  // "Usar": o tanque (ou o drone) da página vai para as partidas.
  usar(p) {
    const drone = this.ehDrone(p), id = this.idPagina(p), t = p.f.textos;
    if (!p.progresso || this.emUso(p, id)) { p.sons.interface('menuNavegar'); return; }
    if (drone) p.progresso.selecionarDrone(id); else p.progresso.selecionar(id);
    p.sons.interface('menuConfirmar');
    this.avisar(formatar(drone ? t.garagemDroneEmUso : t.garagemSelecionadoAviso, { nome: this.fichaPagina(p, id).garagem.nome }));
  }

  sair(p) { p.irParaMenu(true); p.sons.interface('menuVoltar'); }

  comprar(p) {
    const id = this.idPagina(p), f = this.fichaPagina(p, id), g = p.f.garagem, preco = this.precoTanque(p, id), drone = this.ehDrone(p);
    const antes = this.saldo(p);
    if (!p.progresso || !(drone ? p.progresso.comprarDrone(id, preco) : p.progresso.comprarTanque(id, preco))) { p.sons.tocar(g.sons.negado); return; }
    p.sons.tocar(g.sons.comprar);
    this.comecarGasto(antes, preco);
    this.comecarFesta('compra');
    this.avisar(formatar(drone ? p.f.textos.garagemDroneComprado : p.f.textos.garagemComprado, { nome: f.garagem.nome }));
  }

  melhorar(p, mid) {
    const id = this.idPagina(p), g = p.f.garagem, t = p.f.textos, ficha = this.fichaPagina(p, id);
    const m = ficha.garagem.melhorias[mid], niv = this.niveis(p, id), atual = niv[mid] || 0;
    if (atual >= m.niveis.length) { p.sons.tocar(g.sons.negado); this.avisar(m.unica ? t.garagemJaTem : t.garagemNivelMaximo); return; }
    const falta = this.faltaAntes(p, id, m); if (falta) { p.sons.tocar(g.sons.negado); this.avisar(formatar(t.garagemDepende, { antes: falta })); return; }
    const custo = this.custo(p, m, atual), antes = this.saldo(p);
    if (antes < custo) { p.sons.tocar(g.sons.negado); this.avisar(formatar(t.garagemFaltamAviso, { n: custo - antes })); return; }
    if (!p.progresso.melhorar(id, mid, custo, m.niveis.length)) { p.sons.tocar(g.sons.negado); return; }
    p.sons.tocar(m.som || g.sons.melhorar);
    this.comecarGasto(antes, custo);
    const peca = this.pecaDoNivel(ficha, mid, atual + 1);
    if (peca && !this.jaAparece(ficha, niv, peca)) this.chegar(p, peca, true); else this.comecarFesta('melhoria');   // com peça, a festa é quando ela encaixa
  }

  comecarGasto(antes, valor) {
    this.saldoDe = antes; this.saldoT = 0;
    this.gasto = { valor, t: 0 };
  }

  comecarFesta(tipo) {
    this.festa = { tipo, t: 0 };
    this.faiscas.length = 0;
  }

  // ------------------------------------------------------------ animação
  trocando(p) { const tr = p.f.garagem.troca; return this.tTroca < tr.saida + tr.entrada; }

  // Posição do veículo na troca: { pagina, desloc (px), vel (px/s) }.
  //   Saindo: acelera para fora no sentido da troca. Entrando: vem do outro lado e
  //   desacelera até parar na plataforma.
  posicaoTroca(p) {
    const tr = p.f.garagem.troca, t = this.tTroca, d = this.dirTroca, L = tr.distancia;
    if (t >= tr.saida + tr.entrada) return { pagina: this.pagina, desloc: 0, vel: 0 };
    if (t < tr.saida) {
      const k = t / tr.saida;
      return { pagina: this.paginaAntes, desloc: d * L * k * k, vel: d * 2 * L * k / tr.saida };
    }
    const k = (t - tr.saida) / tr.entrada;
    return { pagina: this.pagina, desloc: -d * L * (1 - k) * (1 - k), vel: d * 2 * L * (1 - k) / tr.entrada };
  }

  // v0.49.1, só onde o 3D é desligado (Xbox): as figuras do robô e do Titã que faltam são feitas aqui, com a garagem parada.
  prepararFiguras(p, dt) {
    if (this.modo === 'robo' || !p.progresso || (this.tFiguras = (this.tFiguras || 0) + dt) < 0.25) return;
    this.tFiguras = 0; if (p.tempo - this.abriuEm > 1.2) terminarRobo();
    if (this.possui(p, 'tita')) prepararTita(montar(p.f, p.progresso, 'tita').ficha.visual.montagem, ppmTita(p.f.veiculos.tita.visual.robo.escala), p.tempo);
  }

  animar(p, dt) {
    if (!tem3d) this.prepararFiguras(p, dt);
    const g = p.f.garagem, fe = g.festa;
    if (this.tTroca !== Infinity) {
      this.tTroca += dt;
      if (this.tTroca >= g.troca.saida + g.troca.entrada) this.tTroca = Infinity;
    }
    for (let i = this.poeira.length - 1; i >= 0; i--) {
      const k = this.poeira[i];
      k.t += dt; k.x += k.vx * dt; k.y += k.vy * dt; k.vx *= 0.92; k.vy *= 0.92;
      if (k.t > k.vida) this.poeira.splice(i, 1);
    }
    if (this.avisoTempo > 0) this.avisoTempo -= dt;
    this.animarKit(p, dt);
    // contador de diamantes descendo
    const alvo = this.saldo(p);
    if (this.saldoT < 1) {
      this.saldoT = Math.min(1, this.saldoT + dt / fe.tempoDiamantes);
      const k = 1 - Math.pow(1 - this.saldoT, 2);
      this.saldoMostrado = Math.round(this.saldoDe + (alvo - this.saldoDe) * k);
    } else this.saldoMostrado = alvo;
    if (this.gasto) { this.gasto.t += dt; if (this.gasto.t > 1.4) this.gasto = null; }
    // faíscas de solda saindo do veículo (caem com gravidade)
    const f = this.festa;
    if (f) {
      f.t += dt;
      const caixa = this.caixaVeiculo;
      const novas = f.t < fe.duracao * 0.7 ? Math.round(fe.faiscas * dt / (fe.duracao * 0.7)) + (Math.random() < 0.5 ? 1 : 0) : 0;
      for (let i = 0; i < novas && caixa; i++) {
        const x = caixa.x0 + Math.random() * (caixa.x1 - caixa.x0), y = caixa.y0 + Math.random() * (caixa.y1 - caixa.y0) * 0.8;
        const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.4, v = 250 + Math.random() * 450;
        this.faiscas.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, vida: 0.4 + Math.random() * 0.5, t: 0,
          cor: fe.coresFaisca[i % fe.coresFaisca.length] });
      }
      if (f.t > fe.duracao) this.festa = null;
    }
    for (let i = this.faiscas.length - 1; i >= 0; i--) {
      const k = this.faiscas[i];
      k.t += dt; k.vy += 1400 * dt; k.x += k.vx * dt; k.y += k.vy * dt;
      if (k.t > k.vida) this.faiscas.splice(i, 1);
    }
  }

  // Veículo por código (só quando a ilustração não existe).
  vitrine(ficha) {
    let v = this.vitrines.get(ficha.id);
    if (!v) { v = veiculoParado(ficha); this.vitrines.set(ficha.id, v); }
    return v;
  }

  // ------------------------------------------------------------ desenho
  desenhar(ctx, p, telas) {
    if (this.modo === 'robo' && !this.aquecendo) { this.oficinaRobo.desenhar(ctx, this, p, telas); return; }
    this.desenharPagina(ctx, p, telas);
    this.oficinaRobo.veuSaida(ctx);
  }
  // O hangar (imagem pronta) ou null.
  imagemFundo(p) { const g = p.f.garagem.fundo, im = imagem(p.f.cenarios[g.cenario].camadas[g.camada].arquivo); return im.pronta ? im.img : null; }
  desenharPagina(ctx, p, telas) {
    const t = p.f.textos, g = p.f.garagem, L = g.layout, ui = telas.ui, u = p.f.ui, mg = u.margem, d = t.dicas;
    if (this.modo === 'pagina' && !this.aquecendo && this.oficina.ativa(this, p)) { this.oficina.desenhar(ctx, this, p, telas); return; }   // v0.38.0
    this.fundo(ctx, p);
    // veículo (ou drone) na plataforma; na troca, sai e entra deslizando
    const pos = this.posicaoTroca(p);
    this.desenharVitrine(ctx, p, ui, pos);
    this.desenharPoeira(ctx);
    this.desenharFaiscas(ctx, p);
    const drone = this.ehDrone(p), id2 = this.idPagina(p), f = this.fichaPagina(p, id2);
    this.pontosPagina(ctx, p, ui, L.pontos);
    const muda = this.saldoT < 1;
    ui.pilula(ctx, this.saldoMostrado, W - mg.x, mg.y + u.pilula.altura / 2, { muda });
    const bal = Math.sin(p.tempo * 4) * 5, xs = L.setas.x;
    if (this.modo !== 'melhorias') {
      ui.icone(ctx, 'anterior', xs[0] - bal, L.setas.y, L.setas.tamanho, { cor: u.foco.cor });
      ui.icone(ctx, 'jogar', xs[1] + bal, L.setas.y, L.setas.tamanho, { cor: u.foco.cor });
      for (const k of [0, 1]) ui.zonaBotao(xs[k], L.setas.y, 130, 130, { acao: k ? 'habilidadeRb' : 'habilidadeLb' });
    }
    this.fichaLeve(ctx, p, telas, f, drone);
    if (this.modo === 'melhorias') this.listaMelhorias(ctx, p, telas, f, id2);
    else if (!this.possui(p, id2)) this.precoLeve(ctx, p, ui, id2);
    // "-500" saindo do contador de diamantes
    if (this.gasto) {
      ctx.globalAlpha = Math.max(0, Math.min(1, (1.4 - this.gasto.t) * 2));
      ui.texto(ctx, '-' + this.gasto.valor, W - mg.x - 262, mg.y + 38 + Math.round(this.gasto.t * 14), 42, { alinhar: 'right', cor: '#ff8a6b' });
      ctx.globalAlpha = 1;
    }
    if (this.modo === 'confirmar') this.confirmar(ctx, p, telas);
    if (this.avisoTempo > 0) telas.aviso(ctx, this.aviso, this.modo === 'melhorias' ? L.avisoLista : L.aviso, Math.min(1, this.avisoTempo * 3));
    // Aurora explica o que está em foco (v0.18.2); o balão da 1ª visita passa na frente
    const guia = p.f.ui.aurora.guia, fala = !p.guia.atual ? this.explicacao(p) : null;   // Aurora desligada: o mesmo balão, sem o retrato
    if (fala !== this.falaAntes) { this.falaAntes = fala; this.tFala = p.tempo; }
    if (fala) {
      const c = p.f.ui.aurora, q = c.posicoes.melhorias;
      if (!this.cfgFala) this.cfgFala = { ...c, ...q };
      this.cfgFala.semBico = !guia;
      ui.balao(ctx, guia ? p.guia.retrato('melhorias') : null, fala, q.x, q.y, this.cfgFala, q.lado, Math.min(1, 0.4 + Math.abs(p.tempo - this.tFala) / 0.16));
    }
    // toque: os dois botões da janela bastam; na lista, quem compra é o botão; na página, a ação principal também vira botão
    const lista = this.modo === 'melhorias', dicas = this.modo === 'confirmar' ? (ui.dedo ? [] : [['A', d.confirmar], ['B', d.cancelar]])
      : lista ? [['DIR', d.escolher], ['A', ui.dedo ? d.comprar : d.melhorar], ...(this.podeVer(p) ? [['X', d.ver]] : []), ['LB', ''], ['RB', d.trocar], ['B', d.voltar]] : this.dicasPagina(p);
    ui.dicas(ctx, dicas, W, { comA: true, botoes: lista ? undefined : p.f.garagem.layout.dedo });
  }

  // O veículo da página (ou o que está saindo, na troca).
  desenharVitrine(ctx, p, ui, pos) {
    const id = this.paginas(p)[pos.pagina], im = imagemVitrine(p, id);
    const of = this.oficinaDe(p, id), meu = this.possui(p, id);
    if (!this.aquecendo && of.id === id && (meu || of === this.oficina3d)) {
      if (of.desenharTanque(ctx, this, p, pos.desloc)) {   // o Tatu montado (v0.38.0), ou o Titã em 3D (v0.46.0)
        if (!meu) ui.icone(ctx, 'cadeado', W / 2 + 345 + pos.desloc, H * 0.8, 74, { cor: p.f.ui.cores.amarelo.face });
        return;
      }
      if (of.chegando) return;
    }
    if (p.f.veiculos[id] && p.f.veiculos[id].voo) this.desenharVoador(ctx, p, ui, pos, id);
    else if (im && !im.erro) this.desenharIlustracao(ctx, p, ui, id, im, pos);
    else if (this.ehDroneId(p, id)) this.desenharDrone(ctx, p, pos, id);
    else this.desenharVeiculo(ctx, p, p.f.veiculos[id], pos);
  }

  // Ilustração da vitrine: peça pronta já com a luz do hangar (quente em cima, fria embaixo);
  // bloqueado = escurecida, com cadeado. Parada, sobe/desce e "respira" de leve.
  desenharIlustracao(ctx, p, ui, id, im, pos) {
    const g = p.f.garagem, v = g.vitrine, pl = g.plataforma, drone = this.ehDroneId(p, id);
    const info = (im.img && im.img.medida) || v.imagens[drone ? (p.f.suportes[id].garagem.vitrine || id) : id];
    const esc = Math.min(v.escala, v.larguraMaxima / info.largura), w = Math.round(info.largura * esc), h = Math.round(info.altura * esc);
    const andando = pos.vel !== 0, preso = !this.possui(p, id), cx = pl.x * W + pos.desloc;
    const onda = Math.sin(p.tempo * (drone ? g.vida.droneFlutuar.velocidade : v.flutuar.velocidade) * Math.PI * 2);
    const sobe = andando ? 0 : onda * (drone ? g.vida.droneFlutuar.px : v.flutuar.px), base = pl.y * H - (drone ? g.droneGrande.altura - h / 2 : 2);
    this.sombraPlataforma(ctx, p, w * (drone ? 0.7 : 1.02), pos.desloc, drone ? 0.5 + onda * 0.25 : 0);
    if (im.pronta) {
      const mais = Math.round((im.img.acima || 0) * esc), H2 = h + mais;   // v0.44.0: folga no alto para o chapéu do robô
      const pc = ui.peca('vl|' + id + '|' + preso + '|' + (im.img.robo || ''), w, H2, 2, (c) => {
        c.imageSmoothingQuality = 'high'; c.drawImage(im.img, 0, 0, w, H2);
        c.globalCompositeOperation = 'source-atop';
        const gr = c.createLinearGradient(0, mais, 0, H2);
        gr.addColorStop(0, g.luz.topo); gr.addColorStop(0.45, 'rgba(0,0,0,0)'); gr.addColorStop(1, g.luz.base);
        c.fillStyle = gr; c.fillRect(0, 0, w, H2);
        if (preso) { c.fillStyle = 'rgba(34,24,30,0.62)'; c.fillRect(0, 0, w, H2); }
      });
      const resp = andando ? 1 : 1 + onda * v.respirar, inc = pos.vel / (2 * g.troca.distancia / g.troca.entrada) * v.inclinar * Math.PI / 180;
      ctx.save();
      ctx.translate(cx, base - sobe); ctx.rotate(-inc); ctx.scale(1, resp);
      ctx.drawImage(pc.c, -w / 2 - 2, -H2 - 2, pc.lw, pc.lh);
      ctx.restore();
    } else ui.texto(ctx, p.f.textos.cenaCarregando, cx, base - h * 0.4, 44);
    if (andando && !drone) this.soltarPoeira(p, cx - Math.sign(pos.vel) * w * 0.45, base, pos.vel);
    this.caixaVeiculo = { x0: cx - w / 2, x1: cx + w / 2, y0: base - h, y1: base - 20 };
    if (andando) return;
    if (preso) ui.icone(ctx, 'cadeado', cx, base - h * 0.45, 74, { cor: p.f.ui.cores.amarelo.face });
    if (this.festa) this.desenharFesta(ctx, p, ui);
  }

  fundo(ctx, p, guardado = false) {
    const g = p.f.garagem, cen = p.f.cenarios[g.fundo.cenario], info = cen.camadas[g.fundo.camada];
    const im = imagem(info.arquivo);
    if (im.pronta && !this.aquecendo && (guardado || !this.oficina.parada)) this.oficina.fundo(ctx, p, im.img);   // garagem nova, ou a câmera dela ainda voltando
    else if (im.pronta) {
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(im.img, 0, 0, W, H);
      ctx.imageSmoothingQuality = 'low';   // só o fundo: ligada para o resto, pesa muito
    } else {
      ctx.fillStyle = g.fundo.corReserva;
      ctx.fillRect(0, 0, W, H);
    }
    // escurece um pouco as bordas (os painéis ficam mais legíveis)
    const gr = this.gradFundo || (this.gradFundo = (() => {
      const r = ctx.createLinearGradient(0, 0, W, 0);
      r.addColorStop(0, 'rgba(40,24,14,0.45)'); r.addColorStop(0.3, 'rgba(40,24,14,0)');
      r.addColorStop(0.7, 'rgba(40,24,14,0)'); r.addColorStop(1, 'rgba(40,24,14,0.45)');
      return r;
    })());
    ctx.fillStyle = gr;
    ctx.fillRect(0, 0, W, H);
  }

  // Sombra projetada na plataforma (acompanha o veículo na troca): penumbra larga e
  // clara + sombra mais escura no meio, deslocada para o lado oposto à lâmpada.
  // "altura" (0..1) afasta o objeto do chão: a sombra fica menor e mais clara (drone).
  // Sem faixa de luz passando (tirada na v0.7.0 a pedido).
  sombraPlataforma(ctx, p, larguraPx, desloc, altura = 0) {
    const pl = p.f.garagem.plataforma, so = p.f.garagem.luz.sombra;
    const cx = pl.x * W + desloc + so.deslocX * (1 + altura), cy = pl.y * H + 4;
    const k = 1 - altura * 0.35, rx = larguraPx * 0.55 * k, ry = pl.altura * H * so.achatar * k;
    ctx.save();
    ctx.fillStyle = '#1a110a';
    ctx.globalAlpha = so.penumbra * k;
    ctx.beginPath(); ctx.ellipse(cx, cy, rx * 1.15, ry * 1.35, 0, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = so.opacidade * k;
    ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = so.opacidade * 0.6 * k;
    ctx.beginPath(); ctx.ellipse(cx - so.deslocX * 0.5, cy - ry * 0.15, rx * 0.8, ry * 0.55, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  // Desenha o veículo numa camada à parte e passa a luz do hangar só nele (quente em
  // cima, fria embaixo), depois copia para a tela. caixa = {x0, y0, x1, y1} em px.
  comLuz(ctx, p, caixa, desenhar) {
    const e = p.tela.escala || 1, lz = p.f.garagem.luz;
    const x0 = Math.floor(caixa.x0), y0 = Math.floor(caixa.y0);
    const cw = Math.ceil((caixa.x1 - x0) * e), ch = Math.ceil((caixa.y1 - y0) * e);
    if (cw <= 0 || ch <= 0) return;
    let c = this.canvasLuz;
    if (!c || c.width < cw || c.height < ch) {
      c = this.canvasLuz = document.createElement('canvas');
      c.width = cw; c.height = ch;
      this.gLuz = c.getContext('2d');
    }
    const g = this.gLuz;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalCompositeOperation = 'source-over';
    g.clearRect(0, 0, cw, ch);
    g.setTransform(e, 0, 0, e, -x0 * e, -y0 * e);
    desenhar(g);
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalCompositeOperation = 'source-atop';
    const gr = g.createLinearGradient(0, 0, 0, ch);
    gr.addColorStop(0, lz.topo); gr.addColorStop(0.45, 'rgba(0,0,0,0)'); gr.addColorStop(1, lz.base);
    g.fillStyle = gr;
    g.fillRect(0, 0, cw, ch);
    g.globalCompositeOperation = 'source-over';
    ctx.drawImage(c, 0, 0, cw, ch, x0, y0, cw / e, ch / e);
  }

  // Fumacinha do escapamento (px da tela): sobe, cresce e some.
  soltarFumaca(p, x, y) {
    const fu = p.f.garagem.vida.fumaca;
    this.tFumaca = (this.tFumaca || 0) + 1 / 60;
    if (this.tFumaca < fu.intervalo) return;
    this.tFumaca = 0;
    (this.fumaca || (this.fumaca = [])).push({ x, y, t: 0, vx: -8 - Math.random() * 10, r: fu.tamanho[0] + Math.random() * (fu.tamanho[1] - fu.tamanho[0]) });
  }

  desenharFumaca(ctx, p) {
    const fu = p.f.garagem.vida.fumaca, l = this.fumaca;
    if (!l) return;
    for (let i = l.length - 1; i >= 0; i--) {
      const k = l[i];
      k.t += 1 / 60; k.x += k.vx / 60; k.y -= fu.subida / 60;
      if (k.t > fu.vida) { l.splice(i, 1); continue; }
      const a = k.t / fu.vida;
      ctx.globalAlpha = fu.opacidade * (a < 0.15 ? a / 0.15 : 1 - a);
      ctx.fillStyle = fu.cor;
      ctx.beginPath(); ctx.arc(k.x, k.y, k.r * (0.6 + a * 1.2), 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  // Poeirinha saindo de trás das esteiras enquanto o veículo anda na troca.
  soltarPoeira(p, x, y, vel) {
    const po = p.f.garagem.troca.poeira;
    const n = po.porSegundo / 60 * Math.min(1, Math.abs(vel) / 1500) * 2;
    for (let i = 0; i < Math.floor(n + Math.random()); i++) {
      this.poeira.push({
        x: x + (Math.random() - 0.5) * 30, y: y - Math.random() * 10, t: 0,
        vx: -Math.sign(vel) * (60 + Math.random() * 160), vy: -(30 + Math.random() * 90),
        r: po.tamanho[0] + Math.random() * (po.tamanho[1] - po.tamanho[0]),
        vida: po.vida * (0.6 + Math.random() * 0.6), cor: po.cores[i % po.cores.length]
      });
    }
  }

  desenharPoeira(ctx) {
    for (const k of this.poeira) {
      const a = 1 - k.t / k.vida;
      ctx.globalAlpha = 0.55 * a;
      ctx.fillStyle = k.cor;
      ctx.beginPath(); ctx.arc(k.x, k.y, k.r * (1 + k.t / k.vida), 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  desenharVeiculo(ctx, p, ficha, pos) {
    const g = p.f.garagem, gv = g.veiculo, pl = g.plataforma, v = this.vitrine(ficha), a = v.arte;
    // largura do desenho (metros): da roda motriz até a boca do cano
    const esq = Math.min(a.xTras - a.raioMotriz - a.e, -a.hw - 0.3);
    const dir = Math.max(a.hw + 0.5, a.tx + a.cL + 0.2);
    const alto = a.tTopo + a.antenaAltura + 0.3 - (a.rodaY - a.r);
    const ppm = Math.min(gv.pixelsPorMetro, gv.larguraMaxima / (dir - esq), gv.alturaMaxima ? gv.alturaMaxima / alto : Infinity);
    const cx = pl.x * W - (esq + dir) / 2 * ppm + pos.desloc;
    const andando = pos.vel !== 0, vi = g.vida;
    // parado: motor ligado dá um tranquinho de vez em quando (a esteira anda um tiquinho)
    const fs = p.tempo % vi.solavanco.cada, tranco = !andando && fs < vi.solavanco.duracao ? Math.sin(fs / vi.solavanco.duracao * Math.PI) : 0;
    const chao = pl.y * H + (andando ? Math.sin(p.tempo * 40) * 1.5 : Math.sin(p.tempo * gv.velocidadeBalanco * Math.PI * 2) * gv.balanco) - 8 - tranco * vi.solavanco.px;
    this.sombraPlataforma(ctx, p, (dir - esq) * ppm, pos.desloc);
    // animação: cano subindo e descendo, torre virando para a câmera, piloto olhando em
    // volta e acenando, olhos piscando, antena; andando, rodas e esteiras giram
    v.anguloCano = ((ficha.canhao.anguloInicial || 10) + Math.sin(p.tempo * 0.7) * gv.giroCano) * Math.PI / 180;
    v.giroTorre = andando ? 0 : Math.sin(p.tempo * vi.giroTorre.velocidade * Math.PI * 2) * vi.giroTorre.amplitude * Math.PI / 180;
    v.olhar = andando ? 0 : Math.sin(p.tempo * vi.olhar.velocidade * Math.PI * 2 + 1) * vi.olhar.amplitude;
    const fa = p.tempo % vi.acenar.cada;
    v.acenar = !andando && fa < vi.acenar.duracao ? Math.min(1, fa / 0.25, (vi.acenar.duracao - fa) / 0.25) : 0;
    v.tempoAceno = fa;
    v.vx = pos.vel / ppm;
    v.giro -= v.vx / 60 / ficha.rodas.raio + tranco * 0.012;
    a.atualizar(v, 1 / 60);
    if (andando) this.soltarPoeira(p, cx + (pos.vel > 0 ? esq : dir) * ppm, chao, pos.vel);
    const solo = a.rodaY - a.r - a.vis.contorno;
    const escala = p.tela.escala || 1;
    const antes = resolucaoArte(ppm * escala);
    const topo = chao - (a.tTopo - solo + a.antenaAltura + a.ps * 1.4 + 0.3) * ppm;
    this.comLuz(ctx, p, { x0: cx + esq * ppm - 30, x1: cx + dir * ppm + 40, y0: topo, y1: chao + 12 }, (g2) => {
      g2.translate(cx, chao);
      g2.scale(ppm, -ppm);
      g2.translate(0, -solo);
      a.desenhar(g2, v, p.tempo, '#ff3b30');
    });
    resolucaoArte(antes);
    // fumacinha do escapamento (parado, motor ligado)
    if (!andando && a.vis.detalhes.escapamento && !a.semRodas) { const e = a.escapeAtual(); this.soltarFumaca(p, cx + e.x * ppm, chao - (e.y - solo) * ppm); }
    this.desenharFumaca(ctx, p);
    // caixa na tela (para as faíscas)
    this.caixaVeiculo = { x0: cx + esq * ppm, x1: cx + dir * ppm, y0: chao - (a.tTopo + 0.6 - solo) * ppm, y1: chao - 20 };
    if (andando) return;
    if (!this.possui(p, ficha.id)) p.hud.telas.ui.icone(ctx, 'cadeado', pl.x * W, chao - 170, 74, { cor: p.f.ui.cores.amarelo.face });
    // chave inglesa girando (melhoria) ou selo "NOVO!" (compra)
    if (this.festa) this.desenharFesta(ctx, p);
  }

  // v0.57.0: o Netuno na plataforma, com as peças compradas. A folha do Kit de mergulho só baixa para quem tem o Kit ou está olhando
  // o Kit, e sai da memória ao mudar de página ou fechar a garagem.
  soltarKit(p) { if (!this.folhaDoKit) return; this.folhaDoKit = false; this.monta = this.sub = null; soltarMergulho(); }
  animarKit(p, dt) {
    const id = this.idPagina(p), f = p.f.veiculos[id]; if (!f || !f.voo) { this.soltarKit(p); return; }
    const V = p.f.garagem.voador, tem = (this.niveis(p, id).mergulho || 0) > 0, olha = this.modo === 'melhorias' && this.melhoriaFoco(p) === 'mergulho', m = this.monta;
    if (tem || olha || this.folhaDoKit) { this.folhaDoKit = true; if (!pedirMergulho().pronta && m && m.peca === 'mergulho') return; }
    const s = this.sub || (this.sub = { k: 0, fica: 0 });
    if (m) {
      m.t += dt;
      if (!m.dentro && m.t >= V.chega) {
        m.dentro = true; p.sons.tocar(p.f.garagem.oficina.sons.encaixar); this.faiscarPeca(p, m.peca);
        if (m.comprada) this.comecarFesta('melhoria');
      }
      if (m.peca === 'mergulho' && m.dentro && !m.virou && m.t >= V.chega + 0.35) { m.virou = true; s.fica = V.transforma + V.segura; p.sons.tocar('netuno_vira'); }
      if (m.virou && !m.splash && s.fica < V.segura) { m.splash = true; p.sons.tocar('netuno_mergulho'); }
      const fim = V.chega + (m.peca === 'mergulho' ? 0.35 + V.transforma * 2 + V.segura + 0.3 : V.ver);
      if (m.dentro && m.t >= (m.comprada && m.peca !== 'mergulho' ? V.chega : fim)) { if (!m.comprada) p.sons.tocar(p.f.garagem.oficina.sons.voar); this.monta = null; }
    }
    if (s.fica > 0) s.fica -= dt;
    const quer = s.fica > 0 || (tem && !this.monta && this.modo !== 'melhorias' && p.tempo % 12 > 7.5) ? 1 : 0;
    s.k = quer ? Math.min(1, s.k + dt / V.transforma) : Math.max(0, s.k - dt / V.transforma);
  }
  faiscarPeca(p, peca) {
    const o = this.lugarVoador, fe = p.f.garagem.festa; if (!o) return;
    const q = meioDaPeca(peca), x = o.x + q.x * o.k, y = o.y + q.y * o.k;
    for (let i = 0; i < 26; i++) { const a = Math.random() * 6.283, v = 200 + Math.random() * 420; this.faiscas.push({ x: x + (Math.random() - 0.5) * q.larg * o.k * 0.7, y: y + (Math.random() - 0.5) * q.alt * o.k * 0.6, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 140, vida: 0.35 + Math.random() * 0.4, t: 0, cor: fe.coresFaisca[i % fe.coresFaisca.length] }); }
  }
  desenharVoador(ctx, p, ui, pos, id) {
    const g = p.f.garagem, pl = g.plataforma, fl = g.vida.droneFlutuar, C = CAIXA_NETUNO, k = g.voador.escala, t = p.tempo, preso = !this.possui(p, id), s = this.sub ? this.sub.k : 0;
    const onda = Math.sin(t * fl.velocidade * Math.PI * 2), cx = pl.x * W + pos.desloc, cy = pl.y * H - g.voador.altura - onda * fl.px, m = pos.vel ? null : this.monta;
    this.sombraPlataforma(ctx, p, 620, pos.desloc, 0.5 + onda * 0.25);
    this.caixaVeiculo = { x0: cx + C.x0 * k, x1: cx + C.x1 * k, y0: cy + C.y0 * k, y1: cy + C.y1 * k };
    this.lugarVoador = { x: cx, y: cy, k };
    if (!netunoPronto()) { ui.texto(ctx, p.f.textos.cenaCarregando, cx, cy, 44); return; }
    const pecas = pecasDe(p.f.veiculos[id], this.niveis(p, id)), pisca = t % 3.7 < 0.12, atira = t % 6 > 5;
    if (m) { pecas[m.peca] = m.dentro; if (m.peca === 'mergulho' && m.dentro) pecas.vidro = true; }
    this.comLuz(ctx, p, { x0: cx + C.x0 * k - 60, x1: cx + C.x1 * k + 60, y0: cy + C.y0 * k - 50, y1: cy + C.y1 * k + 50 }, (q) => {
      q.save(); q.translate(cx, cy); q.rotate(pos.vel / 30000); q.scale(k, k); q.imageSmoothingQuality = 'high';
      pintarNetuno(q, { pecas, sub: s, helice: t * 14, cano: -0.12 + Math.sin(t * 0.6) * 0.22, ventre: 0.35 + Math.sin(t * 0.8) * 0.35, tiroCano: atira ? t * 22 : 0, tiroVentre: atira ? t * 22 : 0,
        piloto: [Math.round(2.5 + 2.4 * Math.sin(t * 0.7)), pisca ? 'fechado' : 'aberto'], copiloto: pisca ? 1 : t % 9 > 6.5 ? 2 : 0 });
      q.restore();
      if (preso) { q.globalCompositeOperation = 'source-atop'; q.fillStyle = 'rgba(34,24,30,0.62)'; q.fillRect(0, 0, W, H); q.globalCompositeOperation = 'source-over'; }
    });
    if (m && !m.dentro) {   // a peça chegando: vem da direita, de cima, e desacelera
      const u = 1 - Math.min(1, m.t / g.voador.chega), v = u * u;
      ctx.save(); ctx.globalAlpha = Math.min(1, m.t / 0.12); ctx.translate(cx + 620 * v, cy - 330 * v); ctx.rotate(0.5 * v); ctx.scale(k * (1 + 0.25 * v), k * (1 + 0.25 * v)); pintarPecaNetuno(ctx, m.peca); ctx.restore();
    }
    if (pos.vel) return;
    if (preso) ui.icone(ctx, 'cadeado', cx, cy, 74, { cor: p.f.ui.cores.amarelo.face });
    if (this.festa) this.desenharFesta(ctx, p, ui);
  }

  desenharDrone(ctx, p, pos, id) {
    const g = p.f.garagem, pl = g.plataforma, fd = p.f.suportes[id];
    if (!this.droneVitrine || this.droneVitrine.ficha !== fd) {
      this.droneVitrine = new Suporte(fd, p.f.armas[fd.arma]);
    }
    const d = this.droneVitrine;
    d.anguloAlvo = -0.35 + Math.sin(p.tempo * 0.6) * 0.5;
    d.atualizar(1 / 60);
    const ppm = g.veiculo.pixelsPorMetro * g.droneGrande.escala, fl = g.vida.droneFlutuar;
    const sobe = Math.sin(p.tempo * fl.velocidade * Math.PI * 2);   // -1..1
    const cx = pl.x * W + pos.desloc, cy = pl.y * H - g.droneGrande.altura - sobe * fl.px;
    this.sombraPlataforma(ctx, p, 2.2 * ppm * 0.6, pos.desloc, 0.5 + sobe * 0.25);
    const antes = resolucaoArte(ppm * (p.tela.escala || 1));
    this.comLuz(ctx, p, { x0: cx - 1.8 * ppm, x1: cx + 1.8 * ppm, y0: cy - 2 * ppm, y1: cy + 1.4 * ppm }, (g2) => {
      g2.translate(cx, cy);
      g2.rotate(-pos.vel / 30000);   // inclina um pouco voando de lado
      g2.scale(ppm, -ppm);
      d.posicionar(0, 0);
      d.desenhar(g2, p.tempo);
    });
    resolucaoArte(antes);
    this.caixaVeiculo = { x0: cx - 1.3 * ppm, x1: cx + 1.3 * ppm, y0: cy - 0.9 * ppm, y1: cy + 0.9 * ppm };
    if (this.festa && pos.vel === 0) this.desenharFesta(ctx, p);
  }

  desenharFesta(ctx, p, ui = p.hud.telas.ui) {
    const f = this.festa, c = this.caixaVeiculo, dur = p.f.garagem.festa.duracao;
    if (!c) return;
    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, (dur - f.t) * 3));
    const x = (c.x0 + c.x1) / 2, y = Math.max(250, c.y0);
    if (f.tipo === 'melhoria') {
      // chave inglesa apertando (vai e volta)
      ctx.translate(x, y); ctx.rotate(Math.sin(f.t * 14) * 0.5);
      ui.icone(ctx, 'chave', 0, 0, 58, { cor: p.f.ui.foco.cor });
    } else ui.faixa(ctx, p.f.textos.garagemNovo, x, y, 64, 'verde', 'estrela');
    ctx.restore();
  }

  desenharFaiscas(ctx) {
    for (const k of this.faiscas) {
      const a = 1 - k.t / k.vida;
      ctx.globalAlpha = a;
      ctx.strokeStyle = k.cor;
      ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(k.x, k.y); ctx.lineTo(k.x - k.vx * 0.03, k.y - k.vy * 0.03); ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  pontosPagina(ctx, p, ui, r) {
    const n = this.paginas(p).length, w = n * r * 4.4, u = p.f.ui, K = p.f.estilo.paleta.contorno;
    ui.colar(ctx, ui.peca('pag|' + n + '|' + this.pagina, w, r * 4, 4, (g) => {
      for (let i = 0; i < n; i++) {
        const sel = i === this.pagina;
        caminhoCirculo(g, (i + 0.5) * r * 4.4, r * 2, sel ? r * 1.5 : r);
        g.fillStyle = sel ? u.foco.cor : '#fff3dc'; g.fill(); g.lineWidth = 5; g.strokeStyle = K; g.stroke();
      }
    }), W / 2 - w / 2, p.f.garagem.layout.pontosY - r * 2);
  }

  // v0.49.0: a ficha sem painel, por cima do hangar. À esquerda: nome, Poder e os atributos em anéis (cheio = o máximo do jogo; o
  // pedaço claro = quanto a melhoria em foco vai somar). À direita, debaixo dos diamantes: os poderes, com o botão de cada um.
  fichaLeve(ctx, p, telas, f, drone) {
    const ui = telas.ui, t = p.f.textos, g = p.f.garagem, L = g.layout.leve, gb = f.garagem, K = p.f.estilo.paleta.contorno, mg = p.f.ui.margem, dedo = ui.dedo;
    const fm = montar(p.f, p.progresso, f.id).ficha, niv = this.niveis(p, f.id), poder = this.poderPagina(p), uso = this.emUso(p, f.id), naLista = this.naLista();
    const habs = drone ? Object.keys(fm.habilidades) : ENCAIXES.filter((e) => fm.habilidades && fm.habilidades[e]);
    const mf = naLista ? this.melhoriaFoco(p) : null, mm = mf && gb.melhorias[mf], cresce = mm && mm.atributo && (niv[mf] || 0) < mm.niveis.length ? mm.atributo : null;
    const atrs = !gb.atributos ? [] : drone ? ATRIBUTOS_DRONE : ATRIBUTOS, icones = drone ? ICONE_ATRIBUTO_DRONE : ICONE_ATRIBUTO, R = L.anel, passo = R * 2 + L.espaco;
    const s = formatar(t.garagemPoder, { n: poder }), lp = ui.largura(s, L.poder) + L.poder * 1.5, lu = uso ? ui.largura(t.botoes.emUso, L.poder * 0.86) + L.poder * 2.1 : 0;
    const w = Math.max(ui.largura(gb.nome, L.nome) + 16, lp + 24 + lu, atrs.length * passo), yp = L.nome * 1.12 + L.poder * 0.7, ya = yp + L.poder * 1.1 + R + 14, h = ya + R + 12;
    const placa = (c, x, y, lw, al, cor) => { caminhoRetanguloArredondado(c, x, y - al / 2, lw, al, al / 2); c.fillStyle = cor; c.fill(); };
    ui.colar(ctx, ui.peca('leve|' + [f.id, poder, uso, cresce, JSON.stringify(niv)].join('|'), w, h, 10, (c) => {
      ui.escrita(c, gb.nome, 7, L.nome * 0.55, L.nome, '#fff', K, 'left');
      ui.iconeContornado(c, 'raio', L.poder * 0.6, yp, L.poder * 0.5, '#ffd84a', 4);
      ui.escrita(c, s, L.poder * 1.35, yp + 2, L.poder, '#ffd84a', K, 'left');
      if (uso) { placa(c, lp + 14, yp, lu, L.poder * 1.42, 'rgba(47,122,32,.92)'); ui.iconeContornado(c, 'certo', lp + 14 + L.poder * 0.85, yp, L.poder * 0.36, '#fff', 0); ui.escrita(c, t.botoes.emUso, lp + 14 + L.poder * 1.45, yp + 2, L.poder * 0.86, '#fff', null, 'left'); }
      atrs.forEach((k, i) => {
        const x = R + 4 + i * passo, v = atributoComMelhorias(f, k, niv) / g.escalaAtributos, ini = Math.PI * 0.75, tudo = Math.PI * 1.5, r = R - L.traco / 2 - 3, cor = CORES_ATRIBUTO[k];
        caminhoCirculo(c, x, ya, R); c.fillStyle = 'rgba(28,17,10,.78)'; c.fill();
        const arco = (a, b, cr, lt = L.traco) => { c.beginPath(); c.arc(x, ya, r, ini + tudo * a, ini + tudo * Math.max(a, Math.min(1, b))); c.lineWidth = lt; c.strokeStyle = cr; c.stroke(); };
        c.lineCap = 'round'; arco(0, 1, 'rgba(255,246,224,.20)');
        if (k === cresce) arco(0, atributoComMelhorias(f, k, { ...niv, [mf]: (niv[mf] || 0) + 1 }) / g.escalaAtributos, g.corGanho);
        arco(0, v, cor); c.lineCap = 'butt';
        ui.iconeContornado(c, icones[k], x, ya - 1, R * 0.36, cor, 3);
      });
    }), mg.x, mg.y - 6);
    if (naLista) return;
    const r = L.poderes.raio, lh = L.poderes.linha, nomes = habs.map((n) => fm.habilidades[n].nome), ln = Math.max(...nomes.map((n) => ui.largura(n, L.poderes.letra))), wp = ln + r * 2 + (dedo ? 30 : 110), hp = habs.length * lh;
    ui.colar(ctx, ui.peca('levep|' + f.id + '|' + dedo + '|' + nomes.join() + '|' + habs.map((n) => p.f.controles.rotulos[n]).join() + p.f.controles.rotulos.tecla, wp, hp, 8, (c) => {
      habs.forEach((n, i) => {
        const y = (i + 0.5) * lh, h2 = fm.habilidades[n], xi = wp - r - (dedo ? 4 : 74);
        ui.escrita(c, h2.nome, xi - r - 16, y + 2, L.poderes.letra, '#fff', K, 'right');
        caminhoCirculo(c, xi, y, r); c.fillStyle = 'rgba(28,17,10,.78)'; c.fill(); c.lineWidth = 3; c.strokeStyle = 'rgba(255,246,224,.55)'; c.stroke();
        desenharIcone(c, h2.icone || p.f.ajustes.hud.icones[drone ? n : h2.tipo], xi, y, r * 0.6, '#fff3dc');
        if (!dedo) ui.pintarBotaoControle(c, p.f.controles.rotulos[n], wp - 32, y, 23, p.f.controles.rotulos.tecla);
      });
    }), W - mg.x - wp, mg.y + L.poderes.y);
    this.xPoderes = W - mg.x - wp; this.yPoderes = mg.y + L.poderes.y + hp;   // as plaquinhas da oficina não encostam nos poderes
  }
  // Veículo à venda: o preço embaixo dele (vermelho e "FALTAM" quando não dá).
  precoLeve(ctx, p, ui, id) {
    const preco = this.precoTanque(p, id), falta = preco - this.saldo(p), L = p.f.garagem.layout.leve, y = L.precoY, t = p.f.textos.botoes;
    const s = falta > 0 ? t.faltam + ' ' + falta : '', w = s ? ui.largura(s, 34) + 28 : 0;   // tudo numa linha: embaixo já é a barra de dicas
    this.preco(ctx, ui, preco, W / 2 - w / 2, y, L.preco);
    if (s) ui.texto(ctx, s, W / 2 - w / 2 + ui.largura(String(preco), L.preco) / 2 + L.preco * 0.62 + 28, y + 4, 34, { alinhar: 'left', cor: '#ff9d7a' });
  }

  // Diamante + número, centrado em x.
  preco(ctx, ui, n, x, y, tam) {
    const w = ui.largura(String(n), tam);
    ui.diamante(ctx, x - w / 2 - tam * 0.2, y - 2, tam);
    ui.texto(ctx, n, x - w / 2 + tam * 0.62, y, tam, { alinhar: 'left', cor: ui.e.ui.diamante.claro });
  }

  // Melhorias em círculos, na vertical, no canto esquerdo, embaixo dos anéis (v0.49.2, pedido do dono): só o ícone; o contorno tem um
  // pedaço por nível (verde = comprado). Quem diz o nome, o preço e o que muda é a Aurora (explicacao). Cima e baixo escolhem, A compra.
  listaMelhorias(ctx, p, telas, ficha, id) {
    const ui = telas.ui, g = p.f.garagem, L = g.layout.circulos, mel = ficha.garagem.melhorias, niv = this.niveis(p, id), saldo = this.saldo(p), R = L.raio, cx = p.f.ui.margem.x + R + 4, lado = R * 2 + 12, passo = Math.min(L.passo, (L.fim - L.y) / Math.max(1, this.linhas(p).length - 1));
    this.linhas(p).forEach((mid, i) => {
      const m = mel[mid], nivel = niv[mid] || 0, max = m.niveis.length, foco = i === this.focoLista, pode = nivel >= max || (this.custo(p, m, nivel) <= saldo && !this.faltaAntes(p, id, m)), y = L.y + i * passo;
      ui.zona(cx - L.toque / 2, y - passo / 2, L.toque, passo, { foco, escolher: () => { this.focoLista = i; }, fazer: () => {} });   // toque: comprar, só no botão
      const t0 = foco ? ui.tempoFoco('mel-' + i) : 1, e = foco ? 1.12 + (t0 < 0.18 ? Math.sin(t0 / 0.18 * Math.PI) * 0.1 : 0) : 1;
      ui.colar(ctx, ui.peca('mci|' + [id, mid, nivel, foco, pode].join('|'), lado, lado, 8, (c) => {
        const x = lado / 2, r = R - L.traco / 2 - 3, vao = 0.16, cada = Math.PI * 2 / max;
        caminhoCirculo(c, x, x, R); c.fillStyle = 'rgba(28,17,10,.80)'; c.fill();
        c.lineWidth = L.traco; c.lineCap = 'butt';
        for (let q = 0; q < max; q++) { const a = -Math.PI / 2 + q * cada + vao / 2; c.beginPath(); c.arc(x, x, r, a, a + cada - vao); c.strokeStyle = q < nivel ? '#7ade52' : 'rgba(255,246,224,.24)'; c.stroke(); }
        if (foco) { caminhoCirculo(c, x, x, R + 3); c.lineWidth = 6; c.strokeStyle = p.f.ui.foco.cor; c.stroke(); }
        c.globalAlpha = pode ? 1 : 0.5; ui.iconeContornado(c, m.icone, x, x, R * 0.4, foco ? '#ffd84a' : '#fff3dc', 3); c.globalAlpha = 1;
      }), cx - lado / 2, y - lado / 2, e);
    });
  }

  confirmar(ctx, p, telas) {
    const ui = telas.ui, t = p.f.textos, b = t.botoes, c = this.compra, x = W / 2 - 470;
    telas.veu(ctx, 0.75); ui.semZonas();
    for (const sim of [false, true]) ui.zonaBotao(W / 2 + (sim ? 222 : -222), 634, 410, 128, { foco: this.confirmarSim === sim, escolher: () => { this.confirmarSim = sim; } });
    ui.painel(ctx, x, 330, 940, 420);
    const frase = formatar(c.drone ? t.garagemConfirmarDrone : t.garagemConfirmarCompra, { nome: c.nome });
    ui.faixa(ctx, frase, W / 2, 332, Math.min(56, Math.floor(56 * 820 / ui.largura(frase, 56))), 'azul');
    this.preco(ctx, ui, c.preco, W / 2, 478, 84);
    ui.botao(ctx, 'gar-nao', W / 2 - 222, 634, 410, 128, { texto: b.cancelar, icone: 'voltar', cor: 'cinza', foco: !this.confirmarSim, tam: 44 });
    ui.botao(ctx, 'gar-sim', W / 2 + 222, 634, 410, 128, { texto: b.comprar, icone: 'carrinho', cor: 'azul', foco: this.confirmarSim, tam: 44 });
  }
}
