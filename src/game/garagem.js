// ============================================================================
// GARAGEM — compra de tanques e melhorias (tanque e drone), pelo controle.
// Páginas (◀ ▶ ou LB RB): um tanque por página e, depois, um drone por página (ordem em
// data/garagem.js: tanques, drones). v0.12.0: drones Coruja e Abelha à venda.
//   Tanque bloqueado: "Comprar" (com confirmação). Sem diamantes, o botão fica
//   apagado e diz quanto falta.
//   Tanque do jogador: "Usar" (vai para as partidas), "Equipar" (encaixes e peças,
//   src/game/garagem-equipar.js) e "Melhorar" (lista das melhorias com nível e preço;
//   o efeito da escolhida aparece embaixo). B volta.
//   Drone: igual ao tanque (Comprar, ou Usar / Equipar / Melhorar); vale para todos os tanques.
//   Barras do drone: ataque, cura, energia. Drone sem nenhuma cura: a Aurora avisa.
//   v0.11.0: o preço do tanque desconta as peças que vêm com ele e já foram compradas.
// Números, textos e sons: data/garagem.js, fichas (bloco "garagem"), data/textos.js.
// v0.9.0: o veículo em destaque é a ILUSTRAÇÃO da vitrine (assets/garagem/vitrine-*.webp),
// parada na plataforma "respirando" de leve, e entra/sai deslizando. Sem imagem, vale o
// desenho por código. Painéis e botões: src/engine/ui/.
// ============================================================================
import { resolucaoArte } from '../engine/arte-veiculo.js';
import { Suporte } from '../engine/suporte.js';
import { atributoComMelhorias, percentualMelhoria, lerCampo } from '../engine/melhorias.js';
import { formatar } from '../engine/matematica.js';
import { imagem } from '../engine/imagens.js';
import { caminhoCirculo, caminhoRetanguloArredondado, forma, diamante } from '../engine/desenho.js';
import { imagemVitrine, veiculoParado } from './figuras.js';
import { desenharIcone } from './icones.js';
import { metodosEquipar } from './garagem-equipar.js';
import { montar, escolhaDe, idDrone, poderTotal } from './equipar.js';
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
// Tem alguma cura (Conserto, Enxame...) na ficha montada do drone?
function temCura(fm) { return Object.values(fm.habilidades || {}).some((h) => h.efeito && h.efeito.curaPorSegundo > 0); }
export class Garagem {
  constructor() {
    this.pagina = 0;
    this.modo = 'pagina';     // 'pagina' | 'melhorias' | 'encaixes' | 'pecas' | 'confirmar'
    this.encFoco = 0;         // encaixe em foco (modo 'encaixes')
    this.pecaFoco = 0;        // peça em foco na prateleira (modo 'pecas')
    this.compra = null;       // o que a confirmação vai comprar: { tipo: 'tanque'|'peca'|'extra', preco, nome }
    this.modoAntes = 'pagina';
    this.foco = 0;            // botão em foco na página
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
    this.alerta = null;       // balão da Aurora (drone sem cura): { frase, t }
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
  poderPagina(p, trocar) {
    const pr = p.progresso, id = this.idPagina(p);
    if (!this.ehDrone(p)) return poderTotal(p.f, pr, id, trocar);
    return poderTotal(p.f, pr, pr ? pr.tanqueSelecionado : p.f.partida.tanque, trocar, id);
  }
  saldo(p) { return p.progresso ? p.progresso.diamantes : 0; }
  niveis(p, id) { return p.progresso ? p.progresso.niveis(id) : {}; }
  custo(p, m, nivel) { const c = m.custos || p.f.garagem.custosPadrao; return c[nivel]; }

  // Botões da página de um tanque.
  botoes(p) {
    const id = this.idPagina(p), robo = p.progresso && !this.ehDroneId(p, id) ? ['robo'] : [];   // v0.39.0: a oficina do robô abre de qualquer tanque
    return this.possui(p, id) ? ['selecionar', 'equipar', 'melhorar', ...robo] : ['comprar', ...robo];
  }

  // Lista de melhorias na tela (também atrás da confirmação).
  naLista() { return this.modo === 'melhorias'; }
  melhoriaFoco(p) { const l = this.linhas(p); return l[Math.min(this.focoLista, l.length - 1)]; }

  // Número de verdade da melhoria em foco, com módulos e tetos: "Energia 105 → 116" (v0.18.2).
  valorMelhoria(p, mid) {
    const id = this.idPagina(p), m = this.fichaPagina(p, id).garagem.melhorias[mid], v = m.valor, t = p.f.textos;
    const niv = this.niveis(p, id), nivel = niv[mid] || 0;
    if (nivel >= m.niveis.length) return t.garagemNivelMaximo;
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

  // O que a Aurora explica agora (melhoria, peça ou encaixe em foco); null = nada.
  explicacao(p) {
    if (this.modo === 'melhorias') return this.trocando(p) ? null : this.fichaPagina(p, this.idPagina(p)).garagem.melhorias[this.melhoriaFoco(p)].explica;
    if (this.modo !== 'encaixes' && this.modo !== 'pecas') return null;
    const enc = this.encaixeFoco(p), id = this.modo === 'pecas' ? this.pecasDe(p, enc)[this.pecaFoco] : this.escolha(p)[enc.id];
    if (id) return p.f.equipamentos[id].explica;
    return this.travado(p, enc) ? null : p.f.textos.garagemEncaixeVazio;
  }

  // Linhas da lista de melhorias.
  linhas(p) {
    return Object.keys(this.fichaPagina(p, this.idPagina(p)).garagem.melhorias);
  }

  // Abre a garagem (do menu principal ou da tela de resultado) na página do tanque em uso.
  abrir(p) {
    const ids = this.paginas(p), sel = p.progresso ? p.progresso.tanqueSelecionado : p.f.partida.tanque;
    this.pagina = Math.max(0, ids.indexOf(sel));
    this.modo = 'pagina'; this.foco = 0; this.focoLista = 0; this.encFoco = 0; this.pecaFoco = 0;
    this.tTroca = Infinity; this.poeira.length = 0; this.festa = null; this.faiscas.length = 0; this.gasto = null; this.avisoTempo = 0;
    this.saldoMostrado = this.saldo(p); this.saldoT = 1; this.alerta = null; this.jogo = p; this.trazerOficinaTita(p); this.oficina2d.abrir(p); if (this.oficina3d) this.oficina3d.abrir(p); this.ofAntes = null; this.oficinaRobo.soltar(); this.oficinaRobo.saida = null;
    this.curaAntes = {};
    for (const id of p.f.garagem.drones) this.curaAntes[id] = this.droneComCura(p, id);
  }

  avisar(s) { this.aviso = s; this.avisoTempo = 2.2; }

  // O drone "id" tem alguma cura? (Conserto ou outra peça que cura, como o Enxame)
  droneComCura(p, id) { return temCura(montar(p.f, p.progresso, id).ficha); }
  // Depois de cada troca: a Aurora avisa uma vez (data/textos.js, garagemSemCura) quando
  //   - uma peça equipada tira a última cura do drone, ou
  //   - o jogador passa a usar um drone que está sem cura.
  conferirCura(p, id, usando) {
    const tem = this.droneComCura(p, id), antes = this.curaAntes[id] !== false;
    if (!tem && (usando || antes) && p.f.ui.aurora.guia) { this.alerta = { frase: p.f.textos.garagemSemCura, t: 0 }; p.guia.atual = null; }
    this.curaAntes[id] = tem;
  }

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
    if (this.alerta) { this.alerta.t += dt; if (this.alerta.t > 3.6) this.alerta = null; }
    if (this.modo === 'robo') { this.oficinaRobo.atualizar(this, p, dt, ap); return; }
    if (this.modo === 'confirmar') {
      if (ap('menuEsquerda') || ap('menuDireita') || ap('menuCima') || ap('menuBaixo')) { this.confirmarSim = !this.confirmarSim; s.interface('menuNavegar'); }
      if (ap('sair')) { this.modo = this.modoAntes; s.interface('menuVoltar'); return; }
      if (!ap('confirmar')) return;
      p.hud.telas.ui.apertar(this.confirmarSim ? 'gar-sim' : 'gar-nao');
      this.modo = this.modoAntes;
      if (!this.confirmarSim) s.interface('menuConfirmar');
      else if (this.compra.tipo === 'tanque') this.comprar(p);
      else this.comprarEquipamento(p);
      return;
    }
    if (this.modo === 'encaixes') { this.atualizarEncaixes(p, ap); return; }
    if (this.modo === 'pecas') { this.atualizarPecas(p, ap); return; }
    if (nova) {
      if (this.trocando(p) && (ap('confirmar') || ap('sair'))) { this.tTroca = Infinity; return; }
      if (this.oficina.atualizar(this, p, dt, ap)) return;
      if (ap('turbo')) { this.usar(p); return; }
      if (ap('especial')) { this.oficina.recolher(); this.modo = 'encaixes'; this.encFoco = 0; s.interface('menuConfirmar'); return; }
    }
    // ◀ ▶ (ou LB RB): troca de página (o veículo sai andando e o próximo entra). Na garagem nova, só LB RB.
    const dir = (!nova && ap('menuEsquerda')) || ap('habilidadeLb') ? -1 : ((!nova && ap('menuDireita')) || ap('habilidadeRb') ? 1 : 0);
    if (dir) {
      this.oficina.recolher();   // peça em teste volta para a bancada
      const n = this.paginas(p).length;
      const trocando = this.trocando(p);
      this.paginaAntes = this.pagina;
      this.pagina = (this.pagina + n + dir) % n;
      this.dirTroca = dir;
      // apertou de novo no meio da troca: pula a saída (o próximo já vem entrando)
      this.tTroca = trocando ? g.troca.saida : 0;
      this.foco = 0; this.focoLista = 0;
      // na lista de melhorias, continua nela se o tanque novo for do jogador
      const id = this.idPagina(p);
      if (this.modo === 'melhorias' && !this.possui(p, id)) this.modo = 'pagina';
      p.sons.tocar(g.sons.trocar);
      return;
    }
    // A ou B no meio da troca: termina a troca na hora (sem confirmar nada)
    if (this.trocando(p) && (ap('confirmar') || ap('sair'))) { this.tTroca = Infinity; return; }
    if (this.modo === 'melhorias') {
      const n = this.linhas(p).length;
      if (ap('menuCima')) { this.focoLista = (this.focoLista + n - 1) % n; s.interface('menuNavegar'); }
      if (ap('menuBaixo')) { this.focoLista = (this.focoLista + 1) % n; s.interface('menuNavegar'); }
      if (ap('sair')) {
        this.modo = 'pagina'; this.foco = this.botoes(p).indexOf('melhorar'); s.interface('menuVoltar');
        return;
      }
      if (!ap('confirmar')) return;
      const item = this.linhas(p)[this.focoLista];
      this.melhorar(p, item);
      return;
    }
    if (nova) { if (ap('sair')) this.sair(p); return; }
    const bts = this.botoes(p);
    if (ap('menuCima')) { this.foco = (this.foco + bts.length - 1) % bts.length; if (bts.length > 1) s.interface('menuNavegar'); }
    if (ap('menuBaixo')) { this.foco = (this.foco + 1) % bts.length; if (bts.length > 1) s.interface('menuNavegar'); }
    if (ap('sair')) { this.sair(p); return; }
    if (!ap('confirmar')) return;
    const b = bts[this.foco], id = this.idPagina(p);
    p.hud.telas.ui.apertar('gar-' + b);
    if (b === 'selecionar') this.usar(p);
    else if (b === 'melhorar') {
      this.modo = 'melhorias'; this.focoLista = 0; p.guia.atual = null;   // daqui em diante a Aurora explica a melhoria em foco
      s.interface('menuConfirmar');
    } else if (b === 'equipar') {
      this.modo = 'encaixes'; this.encFoco = 0; s.interface('menuConfirmar');
    } else if (b === 'robo') this.oficinaRobo.abrir(this, p);
    else if (b === 'comprar') {
      this.pedirCompra(p, { tipo: 'tanque', preco: this.precoTanque(p, id), nome: this.fichaPagina(p, id).garagem.nome, drone: this.ehDrone(p) });
    }
  }

  // "Usar": o tanque (ou o drone) da página vai para as partidas.
  usar(p) {
    const drone = this.ehDrone(p), id = this.idPagina(p), t = p.f.textos;
    if (!p.progresso || this.emUso(p, id)) { p.sons.interface('menuNavegar'); return; }
    if (drone) p.progresso.selecionarDrone(id); else p.progresso.selecionar(id);
    p.sons.interface('menuConfirmar');
    this.avisar(formatar(drone ? t.garagemDroneEmUso : t.garagemSelecionadoAviso, { nome: this.fichaPagina(p, id).garagem.nome }));
    if (drone) this.conferirCura(p, id, true);
  }

  sair(p) { p.irParaMenu(true); p.sons.interface('menuVoltar'); }

  comprar(p) {
    const id = this.idPagina(p), f = this.fichaPagina(p, id), g = p.f.garagem, preco = this.precoTanque(p, id), drone = this.ehDrone(p);
    const antes = this.saldo(p);
    if (!p.progresso || !(drone ? p.progresso.comprarDrone(id, preco) : p.progresso.comprarTanque(id, preco))) { p.sons.tocar(g.sons.negado); return; }
    p.sons.tocar(g.sons.comprar);
    this.comecarGasto(antes, preco);
    this.comecarFesta('compra');
    this.foco = 0;   // "Selecionar"
    this.avisar(formatar(drone ? p.f.textos.garagemDroneComprado : p.f.textos.garagemComprado, { nome: f.garagem.nome }));
  }

  melhorar(p, mid) {
    const id = this.idPagina(p), g = p.f.garagem, t = p.f.textos, ficha = this.fichaPagina(p, id);
    const m = ficha.garagem.melhorias[mid], niv = this.niveis(p, id), atual = niv[mid] || 0;
    if (atual >= m.niveis.length) { p.sons.tocar(g.sons.negado); this.avisar(t.garagemNivelMaximo); return; }
    const custo = this.custo(p, m, atual), antes = this.saldo(p);
    if (antes < custo) { p.sons.tocar(g.sons.negado); this.avisar(formatar(t.garagemFaltamAviso, { n: custo - antes })); return; }
    if (!p.progresso.melhorar(id, mid, custo, m.niveis.length)) { p.sons.tocar(g.sons.negado); return; }
    p.sons.tocar(g.sons.melhorar);
    this.comecarGasto(antes, custo);
    this.comecarFesta('melhoria');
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

  animar(p, dt) {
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
    const naPrateleira = this.modo === 'pecas' || (this.modo === 'confirmar' && this.modoAntes === 'pecas');
    if (naPrateleira) telas.veu(ctx, 0.35);
    else {
      this.desenharVitrine(ctx, p, ui, pos);
      this.desenharPoeira(ctx);
      this.desenharFaiscas(ctx, p);
      if (pos.vel === 0 && this.modo !== 'encaixes' && this.modoAntes !== 'encaixes') this.desenharSelos(ctx, p, ui);
    }

    // topo: título, páginas e diamantes
    const equipando = this.modo === 'encaixes' || this.modo === 'pecas' || (this.modo === 'confirmar' && this.modoAntes !== 'pagina' && this.modoAntes !== 'melhorias');
    const drone = this.ehDrone(p), id2 = this.idPagina(p), f = this.fichaPagina(p, id2);
    // título: GARAGEM, EQUIPAR, ou o encaixe aberto ("LB do Jabuti")
    const titulo = !equipando ? t.garagem : naPrateleira ? this.tituloEncaixe(p) : t.botoes.equipar;
    ui.faixa(ctx, titulo, mg.x + (ui.largura(titulo, L.titulo) + L.titulo * 2.65) / 2, mg.y + 46, L.titulo, equipando ? 'verde' : 'laranja', equipando ? 'engrenagem' : 'garagem');
    if (!equipando) this.pontosPagina(ctx, p, ui, L.pontos);
    const muda = this.saldoT < 1;
    ui.pilula(ctx, this.saldoMostrado, W - mg.x, mg.y + u.pilula.altura / 2, { muda });
    if (!equipando) {
      const bal = Math.sin(p.tempo * 4) * 5;
      ui.icone(ctx, 'anterior', L.setas.x[0] - bal, L.setas.y, L.setas.tamanho, { cor: u.foco.cor });
      for (const k of [0, 1]) ui.zonaBotao(L.setas.x[k], L.setas.y, 90, 90, { acao: k ? 'habilidadeRb' : 'habilidadeLb' });
      ui.icone(ctx, 'jogar', L.setas.x[1] + bal, L.setas.y, L.setas.tamanho, { cor: u.foco.cor });
    }

    if (naPrateleira) this.desenharPecas(ctx, p, telas);
    else if (equipando) this.desenharEncaixes(ctx, p, telas);
    else {
      this.painelFicha(ctx, p, telas, f, drone);
      if (this.modo === 'melhorias' || (this.modo === 'confirmar' && this.modoAntes === 'melhorias')) this.listaMelhorias(ctx, p, telas, f, id2);
      else this.painelAcoes(ctx, p, telas, f, id2);
    }
    // "-500" saindo do contador de diamantes
    if (this.gasto) {
      ctx.globalAlpha = Math.max(0, Math.min(1, (1.4 - this.gasto.t) * 2));
      ui.texto(ctx, '-' + this.gasto.valor, W - mg.x - 262, mg.y + 38 + Math.round(this.gasto.t * 14), 42, { alinhar: 'right', cor: '#ff8a6b' });
      ctx.globalAlpha = 1;
    }
    if (this.modo === 'confirmar') this.confirmar(ctx, p, telas);
    if (this.avisoTempo > 0) telas.aviso(ctx, this.aviso, equipando ? L.equipar.aviso : L.aviso, Math.min(1, this.avisoTempo * 3));
    // Aurora: drone sem cura (curto: some sozinho)
    const al = this.alerta;
    if (al && al.t > 0.35) {
      const c = p.f.ui.aurora, q = c.posicoes[equipando ? 'equipar' : 'garagem'];
      if (!this.cfgAlerta || this.cfgAlerta.q !== q) this.cfgAlerta = { ...c, ...q, q };
      ui.balao(ctx, p.guia.retrato('semCura'), al.frase, q.x, q.y, this.cfgAlerta, q.lado, Math.min(1, (al.t - 0.35) / 0.22, (3.6 - al.t) / 0.2));
    }
    // Aurora explica o que está em foco (v0.18.2); o aviso de "sem cura" e o balão da 1ª visita passam na frente
    const fala = p.f.ui.aurora.guia && !al && !p.guia.atual ? this.explicacao(p) : null;
    if (fala !== this.falaAntes) { this.falaAntes = fala; this.tFala = p.tempo; }
    if (fala) {
      const c = p.f.ui.aurora, q = c.posicoes[equipando ? 'equipar' : 'melhorias'];
      if (!this.cfgFala || this.cfgFala.q !== q) this.cfgFala = { ...c, ...q, q };
      ui.balao(ctx, p.guia.retrato('melhorias'), fala, q.x, q.y, this.cfgFala, q.lado, Math.min(1, 0.4 + Math.abs(p.tempo - this.tFala) / 0.16));
    }
    let dicas;
    if (this.modo === 'confirmar') dicas = [['A', d.confirmar], ['B', d.cancelar]];
    else if (this.modo === 'encaixes') dicas = [['DIR', d.escolher], ['A', d.abrir], ['B', d.voltar]];
    else if (this.modo === 'pecas') {
      const enc = this.encaixeFoco(p), pid = this.pecasDe(p, enc)[this.pecaFoco], ac = pid ? this.acaoPeca(p, enc, pid) : 'maximo';
      dicas = ac === 'maximo' ? [['DIR', d.escolher], ['B', d.voltar]] : [['DIR', d.escolher], ['A', d[ac]], ['B', d.voltar]];
    } else {
      const b = this.botoes(p)[this.foco];
      const acao = this.modo === 'melhorias' ? d.melhorar : b === 'comprar' ? d.comprar : b === 'melhorar' ? d.melhorar : b === 'equipar' ? d.equipar : b === 'robo' ? d.abrir : d.usar;
      dicas = [['DIR', d.trocar], ['A', acao], ['B', d.voltar]];
    }
    if (ui.dedo && this.modo === 'confirmar') dicas = [];   // os dois botões da janela bastam
    const lista = ui.dedo && this.modo === 'melhorias';     // toque: a lista só escolhe; quem compra é o botão
    if (lista) dicas[1][1] = d.comprar;
    ui.dicas(ctx, dicas, W, lista ? { comA: true } : undefined);
  }

  // O veículo da página (ou o que está saindo, na troca).
  desenharVitrine(ctx, p, ui, pos) {
    const id = this.paginas(p)[pos.pagina], im = imagemVitrine(p, id);
    const of = this.oficinaDe(p, id), meu = this.possui(p, id);
    if (!this.aquecendo && of.id === id && (meu || of === this.oficina3d)) {
      if (of.desenharTanque(ctx, this, p, pos.desloc)) {   // o Tatu montado (v0.38.0), ou o Titã em 3D (v0.46.0)
        if (!meu) ui.icone(ctx, 'cadeado', W / 2 + 250 + pos.desloc, H * 0.8, 74, { cor: p.f.ui.cores.amarelo.face });
        return;
      }
      if (of.chegando) return;
    }
    if (im && !im.erro) this.desenharIlustracao(ctx, p, ui, id, im, pos);
    else if (this.ehDroneId(p, id)) this.desenharDrone(ctx, p, pos, id);
    else this.desenharVeiculo(ctx, p, p.f.veiculos[id], pos);
  }

  // Ilustração da vitrine: peça pronta já com a luz do hangar (quente em cima, fria embaixo);
  // bloqueado = escurecida, com cadeado. Parada, sobe/desce e "respira" de leve.
  desenharIlustracao(ctx, p, ui, id, im, pos) {
    const g = p.f.garagem, v = g.vitrine, pl = g.plataforma, drone = this.ehDroneId(p, id);
    const info = v.imagens[drone ? (p.f.suportes[id].garagem.vitrine || id) : id];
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

  tituloEncaixe(p) {
    const enc = this.encaixeFoco(p), t = p.f.textos, dono = this.dono(p);
    const gb = this.fichaPagina(p, dono).garagem;
    return formatar(t.garagemTituloEncaixe, { encaixe: enc.botao || t.garagemModulo + ' ' + enc.id.slice(1), nome: gb.nome, do: gb.feminino ? t.garagemDa : t.garagemDo });
  }

  // Painel da esquerda: nome, Poder, barras grossas (vida, ataque, velocidade) e habilidades.
  // Uma peça só, refeita quando algo muda (página, compra, nível, peças).
  // v0.11.0: as habilidades vêm da ficha MONTADA (peças dos encaixes).
  painelFicha(ctx, p, telas, f, drone) {
    const ui = telas.ui, t = p.f.textos, g = p.f.garagem, L = g.layout, P = L.painelEsquerdo, dedo = ui.dedo, gb = f.garagem, K = p.f.estilo.paleta.contorno;
    const dono = f.id, fm = montar(p.f, p.progresso, dono).ficha;
    const habs = drone ? Object.keys(fm.habilidades) : ENCAIXES.filter((e) => fm.habilidades && fm.habilidades[e]);
    const niv = this.niveis(p, f.id), poder = this.poderPagina(p), esc = JSON.stringify(escolhaDe(p.f, p.progresso, dono));
    // melhoria em foco na lista: a barra dela mostra, em outra cor, quanto vai crescer
    const mf = this.naLista() ? this.melhoriaFoco(p) : null, mm = mf && gb.melhorias[mf], cresce = mm && mm.atributo && (niv[mf] || 0) < mm.niveis.length ? mm.atributo : null;
    const atrs = drone ? ATRIBUTOS_DRONE : ATRIBUTOS, icones = drone ? ICONE_ATRIBUTO_DRONE : ICONE_ATRIBUTO;
    const yb = 24 + L.nome * 1.1 + L.poder * 2, nb = gb.atributos ? atrs.length : 0, yh = yb + nb * L.linhaBarra + 10, h = yh + habs.length * L.linhaHabilidade + 34;
    ui.painel(ctx, P.x, P.y, P.largura, h);
    ui.colar(ctx, ui.peca('ficha|' + f.id + '|' + poder + '|' + JSON.stringify(niv) + '|' + esc + '|' + cresce, P.largura, h, 0, (c) => {
      const w = P.largura, pad = 28;
      ui.escrita(c, gb.nome, pad, 26 + L.nome * 0.5, L.nome, '#fff', K, 'left');
      // Poder deste conjunto, com as melhorias compradas
      const s = formatar(t.garagemPoder, { n: poder }), lp = ui.largura(s, L.poder) + L.poder * 2.5, yp = 30 + L.nome * 1.1 + L.poder * 0.8;
      caminhoRetanguloArredondado(c, pad, yp - L.poder * 0.8, lp, L.poder * 1.6, L.poder * 0.8);
      c.fillStyle = p.f.ui.cores.laranja.face; c.fill(); c.lineWidth = 5; c.strokeStyle = K; c.stroke();
      ui.iconeContornado(c, 'raio', pad + L.poder, yp, L.poder * 0.46, '#fff', 3);
      ui.escrita(c, s, pad + L.poder * 1.75, yp + 2, L.poder, '#fff', K, 'left');
      if (nb) atrs.forEach((k, i) => {
        const y = yb + (i + 0.5) * L.linhaBarra, v = atributoComMelhorias(f, k, niv), base = gb.atributos[k];
        ui.iconeContornado(c, icones[k], pad + 24, y, 21, CORES_ATRIBUTO[k], 4);
        ui.barra(c, pad + 64, y - L.alturaBarra / 2, w - pad * 2 - 64, L.alturaBarra, v / g.escalaAtributos, CORES_ATRIBUTO[k], v > base + 0.01 ? base / g.escalaAtributos : undefined,
          k === cresce ? { frac: atributoComMelhorias(f, k, { ...niv, [mf]: (niv[mf] || 0) + 1 }) / g.escalaAtributos, cor: g.corGanho } : undefined);
      });
      habs.forEach((nome, i) => {
        const y = yh + (i + 0.5) * L.linhaHabilidade, h2 = fm.habilidades[nome], r = L.raioIcone, b = p.f.controles.rotulos[nome];
        const xi = pad + r * (dedo ? 1 : 4);
        if (!dedo) ui.pintarBotaoControle(c, b, pad + r * 1.35, y, r);
        caminhoCirculo(c, xi, y, r); c.fillStyle = '#f0dcb4'; c.fill(); c.lineWidth = 4; c.strokeStyle = K; c.stroke();
        desenharIcone(c, h2.icone || p.f.ajustes.hud.icones[drone ? nome : h2.tipo], xi, y, r * 0.62, K);
        ui.escrita(c, h2.nome, xi + r * 1.5, y + 2, L.habilidade, K, null, 'left');
      });
    }), P.x, P.y);
    return h;
  }

  // Direita (página do tanque ou do drone): "Usar", "Equipar" e "Melhorar", ou preço e "Comprar".
  painelAcoes(ctx, p, telas, f, id) {
    const ui = telas.ui, t = p.f.textos, L = p.f.garagem.layout, P = L.painelDireito, b = t.botoes, cx = P.x + P.largura / 2, wb = P.largura;
    if (this.possui(p, id)) {
      const sel = this.emUso(p, id), bts = this.botoes(p);
      for (let i = 0; i < bts.length; i++) {
        const k = bts[i], usar = k === 'selecionar';
        ui.zonaBotao(cx, P.y + L.alturaBotao / 2 + i * L.linhaBotao, wb, L.alturaBotao, { foco: i === this.foco, escolher: () => { this.foco = i; } });
        ui.botao(ctx, 'gar-' + k, cx, P.y + L.alturaBotao / 2 + i * L.linhaBotao, wb, L.alturaBotao, {
          texto: usar ? (sel ? b.emUso : b.selecionar) : b[k], icone: usar ? (sel ? 'certo' : 'controle') : k === 'equipar' ? 'engrenagem' : k === 'robo' ? 'robo' : 'mais',
          cor: usar ? (sel ? 'cinza' : 'verde') : k === 'equipar' ? 'azul' : k === 'robo' ? 'roxo' : 'laranja', foco: this.modo === 'pagina' && i === this.foco, tam: 48
        });
      }
      return;
    }
    const preco = this.precoTanque(p, id), falta = preco - this.saldo(p);
    ui.painel(ctx, P.x, P.y, P.largura, falta > 0 ? 372 : 300);
    this.preco(ctx, ui, preco, cx, P.y + 74, 64);
    ui.botao(ctx, 'gar-comprar', cx, P.y + 202, wb - 56, L.alturaBotao, { texto: b.comprar, icone: 'carrinho', cor: 'azul', ativo: falta <= 0, foco: this.modo !== 'melhorias' && this.foco === 0, tam: 46 });
    ui.zonaBotao(cx, P.y + 202, wb - 56, L.alturaBotao, { foco: this.foco === 0, escolher: () => { this.foco = 0; } });
    if (this.botoes(p)[1]) ui.zonaBotao(cx, P.y + (falta > 0 ? 372 : 300) + 30 + L.alturaBotao / 2, wb, L.alturaBotao, { foco: this.foco === 1, escolher: () => { this.foco = 1; } });
    if (this.botoes(p)[1]) ui.botao(ctx, 'gar-robo', cx, P.y + (falta > 0 ? 372 : 300) + 30 + L.alturaBotao / 2, wb, L.alturaBotao, { texto: b.robo, icone: 'robo', cor: 'roxo', foco: this.modo === 'pagina' && this.foco === 1, tam: 48 });
    if (falta > 0) {
      const w1 = ui.largura(b.faltam, 32), w2 = ui.largura(String(falta), 38), x0 = cx - (w1 + 64 + w2) / 2;
      ui.texto(ctx, b.faltam, x0, P.y + 314, 32, { alinhar: 'left', cor: '#ff9d7a' });
      ui.diamante(ctx, x0 + w1 + 34, P.y + 312, 36);
      ui.texto(ctx, falta, x0 + w1 + 62, P.y + 314, 38, { alinhar: 'left', cor: p.f.estilo.ui.diamante.claro });
    }
  }

  // Diamante + número, centrado em x.
  preco(ctx, ui, n, x, y, tam) {
    const w = ui.largura(String(n), tam);
    ui.diamante(ctx, x - w / 2 - tam * 0.2, y - 2, tam);
    ui.texto(ctx, n, x - w / 2 + tam * 0.62, y, tam, { alinhar: 'left', cor: ui.e.ui.diamante.claro });
  }

  // Lista de melhorias: ícone, nome, gomos de nível e preço. Embaixo, o efeito da escolhida.
  listaMelhorias(ctx, p, telas, ficha, id) {
    const ui = telas.ui, t = p.f.textos, L = p.f.garagem.layout, P = L.painelDireito, K = p.f.estilo.paleta.contorno, linhas = this.linhas(p);
    const mel = ficha.garagem.melhorias, niv = this.niveis(p, id), alt = L.linhaMelhoria, n = linhas.length, saldo = this.saldo(p), w = P.largura - 36, hl = alt - 12;
    // embaixo da lista: número antes → depois, o efeito em % e, sem a Aurora, a explicação
    const mid = this.melhoriaFoco(p), mf = mel[mid], nf = niv[mid] || 0, larg = P.largura - 44, falas = [];
    const por = (s, tam, cor) => { if (s) falas.push({ ...ui.caber(s, tam, L.textoMinimo, larg, 2), cor }); };
    por(this.valorMelhoria(p, mid), L.valorMelhoria, '#a3480f');
    if (nf < mf.niveis.length) por(formatar(mf.texto, { n: percentualMelhoria(mf, nf + 1) }), L.efeitoMelhoria, K);
    if (!p.f.ui.aurora.guia) falas.push({ ...ui.caber(mf.explica, L.efeitoMelhoria, L.textoMinimo, larg, 3), cor: K });
    let hf = 0;
    for (const q of falas) hf += q.linhas.length * q.tam * 1.22 + 10;
    ui.painel(ctx, P.x, P.y, P.largura, 62 + n * alt + Math.max(74, hf + 26));
    ui.faixa(ctx, t.garagemMelhorias, P.x + P.largura / 2, P.y + 4, 36, 'laranja', 'mais');
    for (let i = 0; i < n; i++) ui.zona(P.x + 18, P.y + 54 + i * alt, w, hl, { foco: i === this.focoLista, escolher: () => { this.focoLista = i; }, fazer: () => {} });   // toque: comprar, só no botão
    for (let i = 0; i < n; i++) {
      const m = mel[linhas[i]], nivel = niv[linhas[i]] || 0, max = m.niveis.length, cheio = nivel >= max, foco = i === this.focoLista && this.modo !== 'confirmar';
      const custo = cheio ? 0 : this.custo(p, m, nivel), pode = custo <= saldo, x = P.x + 18;
      let y = P.y + 54 + i * alt;
      if (foco) {
        const t0 = ui.tempoFoco('mel-' + i), pu = p.f.ui.foco.pulinho;
        if (t0 < pu.duracao) y -= Math.sin(t0 / pu.duracao * Math.PI) * 7;
        ui.anelFoco(ctx, x, y, w, hl, 24);
      }
      ui.colar(ctx, ui.peca('mel|' + ficha.id + '|' + linhas[i] + '|' + nivel + '|' + foco + '|' + pode, w, hl, 5, (g) => {
        caminhoRetanguloArredondado(g, 0, 0, w, hl, 24); g.fillStyle = foco ? '#ffedc0' : '#f3e3c3'; g.fill(); g.lineWidth = 5; g.strokeStyle = K; g.stroke();
        const r = hl * 0.32; caminhoCirculo(g, r + 14, hl / 2, r); g.fillStyle = p.f.ui.cores.laranja.face; g.fill(); g.stroke();
        ui.iconeContornado(g, m.icone, r + 14, hl / 2, r * 0.58, '#fff', 3);
        const xt = r * 2 + 30;
        ui.escrita(g, m.nome, xt, hl * 0.32, L.nomeMelhoria, K, null, 'left');
        for (let k = 0; k < max; k++) { caminhoRetanguloArredondado(g, xt + k * 34, hl * 0.6, 28, 18, 7); g.fillStyle = k < nivel ? '#6fd24a' : '#cbb994'; g.fill(); g.lineWidth = 3.5; g.stroke(); }
        if (cheio) ui.escrita(g, t.garagemMaximo, w - 22, hl * 0.5, L.precoMelhoria, '#8be04f', K, 'right');
        else {
          const cs = String(custo), lc = ui.largura(cs, L.precoMelhoria);
          ui.escrita(g, cs, w - 18, hl * 0.5 + 2, L.precoMelhoria, pode ? ui.e.ui.diamante.claro : '#ff9d7a', K, 'right');
          diamante(g, p.f.estilo, w - 18 - lc - L.precoMelhoria * 0.8, hl * 0.5, L.precoMelhoria * 0.9);
        }
      }), x, y);
    }
    let yf = P.y + 58 + n * alt;
    for (const q of falas) {
      for (const l of q.linhas) { ui.texto(ctx, l, P.x + P.largura / 2, yf + q.tam * 0.61, q.tam, { cor: q.cor, contorno: null }); yf += q.tam * 1.22; }
      yf += 10;
    }
  }

  confirmar(ctx, p, telas) {
    const ui = telas.ui, t = p.f.textos, b = t.botoes, c = this.compra, x = W / 2 - 470;
    telas.veu(ctx, 0.75); ui.semZonas();
    for (const sim of [false, true]) ui.zonaBotao(W / 2 + (sim ? 222 : -222), 634, 410, 128, { foco: this.confirmarSim === sim, escolher: () => { this.confirmarSim = sim; } });
    ui.painel(ctx, x, 330, 940, 420);
    const frase = formatar(c.tipo === 'tanque' ? (c.drone ? t.garagemConfirmarDrone : t.garagemConfirmarCompra) : t.garagemConfirmarPeca, { nome: c.nome });
    ui.faixa(ctx, frase, W / 2, 332, Math.min(56, Math.floor(56 * 820 / ui.largura(frase, 56))), 'azul');
    this.preco(ctx, ui, c.preco, W / 2, 478, 84);
    ui.botao(ctx, 'gar-nao', W / 2 - 222, 634, 410, 128, { texto: b.cancelar, icone: 'voltar', cor: 'cinza', foco: !this.confirmarSim, tam: 44 });
    ui.botao(ctx, 'gar-sim', W / 2 + 222, 634, 410, 128, { texto: b.comprar, icone: 'carrinho', cor: 'azul', foco: this.confirmarSim, tam: 44 });
  }
}

// Encaixes e peças (v0.11.0): src/game/garagem-equipar.js
Object.assign(Garagem.prototype, metodosEquipar);
