// ============================================================================
// GARAGEM — compra de tanques e melhorias (tanque e drone), pelo controle.
// Páginas (◀ ▶): um tanque por página (ordem em data/garagem.js) e, no fim, o drone.
//   Tanque bloqueado: "Comprar" (com confirmação). Sem diamantes, o botão fica
//   apagado e diz quanto falta.
//   Tanque do jogador: "Selecionar" (vai para as partidas) e "Melhorar" (lista
//   das melhorias com nível, efeito do próximo nível e preço).
//   Drone: a lista de melhorias direto (valem para todos os tanques).
// Números, textos e sons: data/garagem.js, fichas (bloco "garagem"), data/textos.js.
// O veículo grande é desenhado pelas mesmas peças do jogo (src/engine/arte-veiculo.js),
// numa resolução maior, em cima da plataforma da imagem do hangar.
// ============================================================================
import { arteDe, novoEstadoAnimacao, resolucaoArte } from '../engine/arte-veiculo.js';
import { Suporte } from '../engine/suporte.js';
import { atributoComMelhorias, percentualMelhoria } from '../engine/melhorias.js';
import { formatar } from '../engine/matematica.js';
import { imagem } from '../engine/imagens.js';
import {
  fonteCss, texto, painel, botao, caminhoCirculo, caminhoRetanguloArredondado, forma, barra
} from '../engine/desenho.js';
import { desenharIcone } from './icones.js';

const W = 1920, H = 1080;
const ENCAIXES = ['lb', 'rb', 'especial'];
const PAINEL_ESQ = { x: 36, y: 170, w: 600 };
const PAINEL_DIR = { x: 1284, y: 170, w: 600 };

export class Garagem {
  constructor() {
    this.pagina = 0;
    this.modo = 'pagina';     // 'pagina' | 'melhorias' | 'confirmar'
    this.foco = 0;            // botão em foco na página
    this.focoLista = 0;       // linha em foco na lista de melhorias
    this.confirmarSim = false;
    this.troca = 1;           // 0..1: animação da plataforma girando (1 = parada)
    this.paginaAntes = 0;
    this.saldoMostrado = 0;   // contador de diamantes (desce animado ao gastar)
    this.saldoDe = 0; this.saldoT = 1;
    this.gasto = null;        // "-500" subindo perto do contador
    this.festa = null;        // faíscas de solda + chave inglesa
    this.faiscas = [];
    this.aviso = ''; this.avisoTempo = 0;
    this.vitrines = new Map();
    this.droneVitrine = null;
  }

  // ------------------------------------------------------------ dados
  paginas(p) { return [...p.f.garagem.tanques, 'drone']; }
  idPagina(p) { return this.paginas(p)[this.pagina]; }
  ehDrone(p) { return this.idPagina(p) === 'drone'; }
  fichaDrone(p) { return p.f.suportes[p.f.garagem.drone]; }
  possui(p, id) { const f = p.f.veiculos[id]; return !p.progresso || p.progresso.possui(id, f.garagem.preco); }
  saldo(p) { return p.progresso ? p.progresso.diamantes : 0; }
  niveis(p, id) { return p.progresso ? p.progresso.niveis(id) : {}; }
  custo(p, m, nivel) { const c = m.custos || p.f.garagem.custosPadrao; return c[nivel]; }

  // Botões da página de um tanque.
  botoes(p) {
    const id = this.idPagina(p);
    if (id === 'drone') return [];
    return this.possui(p, id) ? ['selecionar', 'melhorar'] : ['comprar'];
  }

  // Linhas da lista de melhorias (tanque: + "voltar").
  linhas(p) {
    if (this.ehDrone(p)) return Object.keys(this.fichaDrone(p).garagem.melhorias);
    return [...Object.keys(p.f.veiculos[this.idPagina(p)].garagem.melhorias), 'voltar'];
  }

  // Abre a garagem (do menu principal ou da tela de resultado) na página do tanque em uso.
  abrir(p) {
    const ids = this.paginas(p), sel = p.progresso ? p.progresso.tanqueSelecionado : p.f.partida.tanque;
    this.pagina = Math.max(0, ids.indexOf(sel));
    this.modo = 'pagina'; this.foco = 0; this.focoLista = 0;
    this.troca = 1; this.festa = null; this.faiscas.length = 0; this.gasto = null; this.avisoTempo = 0;
    this.saldoMostrado = this.saldo(p); this.saldoT = 1;
  }

  avisar(s) { this.aviso = s; this.avisoTempo = 2.2; }

  // ------------------------------------------------------------ controle
  atualizar(p, dt) {
    const ent = p.entrada, s = p.sons, g = p.f.garagem, t = p.f.textos;
    const ap = (a) => ent.alguemApertou(a);
    this.animar(p, dt);
    if (this.modo === 'confirmar') {
      if (ap('menuEsquerda') || ap('menuDireita') || ap('menuCima') || ap('menuBaixo')) { this.confirmarSim = !this.confirmarSim; s.interface('menuNavegar'); }
      if (ap('sair')) { this.modo = 'pagina'; s.interface('menuConfirmar'); return; }
      if (!ap('confirmar')) return;
      this.modo = 'pagina';
      if (this.confirmarSim) this.comprar(p); else s.interface('menuConfirmar');
      return;
    }
    // ◀ ▶: troca de página (a plataforma gira)
    const dir = ap('menuEsquerda') ? -1 : (ap('menuDireita') ? 1 : 0);
    if (dir) {
      const n = this.paginas(p).length;
      this.paginaAntes = this.pagina;
      this.pagina = (this.pagina + n + dir) % n;
      this.troca = 0;
      this.foco = 0; this.focoLista = 0;
      // na lista de melhorias, continua nela se o tanque novo for do jogador
      const id = this.idPagina(p);
      if (this.modo === 'melhorias' && id !== 'drone' && !this.possui(p, id)) this.modo = 'pagina';
      if (id === 'drone') this.modo = 'pagina';
      p.sons.tocar(g.sons.trocar);
      return;
    }
    if (this.ehDrone(p) || this.modo === 'melhorias') {
      const n = this.linhas(p).length;
      if (ap('menuCima')) { this.focoLista = (this.focoLista + n - 1) % n; s.interface('menuNavegar'); }
      if (ap('menuBaixo')) { this.focoLista = (this.focoLista + 1) % n; s.interface('menuNavegar'); }
      if (ap('sair')) {
        if (this.modo === 'melhorias') { this.modo = 'pagina'; this.foco = 1; s.interface('menuConfirmar'); }
        else this.sair(p);
        return;
      }
      if (!ap('confirmar')) return;
      const item = this.linhas(p)[this.focoLista];
      if (item === 'voltar') { this.modo = 'pagina'; this.foco = 1; s.interface('menuConfirmar'); return; }
      this.melhorar(p, item);
      return;
    }
    const bts = this.botoes(p);
    if (ap('menuCima')) { this.foco = (this.foco + bts.length - 1) % bts.length; if (bts.length > 1) s.interface('menuNavegar'); }
    if (ap('menuBaixo')) { this.foco = (this.foco + 1) % bts.length; if (bts.length > 1) s.interface('menuNavegar'); }
    if (ap('sair')) { this.sair(p); return; }
    if (!ap('confirmar')) return;
    const b = bts[this.foco], id = this.idPagina(p);
    if (b === 'selecionar') {
      if (p.progresso && p.progresso.tanqueSelecionado !== id) {
        p.progresso.selecionar(id);
        s.interface('menuConfirmar');
        this.avisar(formatar(t.garagemSelecionadoAviso, { nome: p.f.veiculos[id].garagem.nome }));
      } else s.interface('menuNavegar');
    } else if (b === 'melhorar') {
      this.modo = 'melhorias'; this.focoLista = 0; s.interface('menuConfirmar');
    } else if (b === 'comprar') {
      const preco = p.f.veiculos[id].garagem.preco;
      if (this.saldo(p) < preco) { p.sons.tocar(g.sons.negado); this.avisar(formatar(t.garagemFaltamAviso, { n: preco - this.saldo(p) })); return; }
      this.modo = 'confirmar'; this.confirmarSim = false; s.interface('menuConfirmar');
    }
  }

  sair(p) { p.irParaMenu(); }

  comprar(p) {
    const id = this.idPagina(p), f = p.f.veiculos[id], g = p.f.garagem;
    const antes = this.saldo(p);
    if (!p.progresso || !p.progresso.comprarTanque(id, f.garagem.preco)) { p.sons.tocar(g.sons.negado); return; }
    p.sons.tocar(g.sons.comprar);
    this.comecarGasto(antes, f.garagem.preco);
    this.comecarFesta('compra');
    this.foco = 0;   // "Selecionar"
    this.avisar(formatar(p.f.textos.garagemComprado, { nome: f.garagem.nome }));
  }

  melhorar(p, mid) {
    const drone = this.ehDrone(p), id = drone ? null : this.idPagina(p), g = p.f.garagem, t = p.f.textos;
    const ficha = drone ? this.fichaDrone(p) : p.f.veiculos[id];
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
  animar(p, dt) {
    const g = p.f.garagem, fe = g.festa;
    if (this.troca < 1) this.troca = Math.min(1, this.troca + dt / g.veiculo.tempoTroca);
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

  // Veículo de mostruário: o mesmo desenho do jogo, sem física (rodas paradas no lugar).
  vitrine(ficha) {
    let v = this.vitrines.get(ficha.id);
    if (v) return v;
    const r = ficha.rodas;
    v = {
      ficha, direcao: 1, x: 0, y: 0, angulo: 0, vx: 0, piscar: 0, mods: [], giro: 0,
      anguloCano: (ficha.canhao.anguloInicial || 10) * Math.PI / 180,
      anim: novoEstadoAnimacao(r.posicoesX.length),
      visualAtivo: () => null
    };
    v.rodas = r.posicoesX.map((px) => {
      const pos = { x: px, y: r.alturaY };
      return { getPosition: () => pos, getAngle: () => v.giro };
    });
    v.arte = arteDe(ficha, 0);
    this.vitrines.set(ficha.id, v);
    return v;
  }

  // ------------------------------------------------------------ desenho
  desenhar(ctx, p, telas) {
    const e = telas.e, t = p.f.textos, g = p.f.garagem;
    this.fundo(ctx, p);
    // veículo (ou drone) na plataforma; na troca, encolhe e volta (a plataforma gira)
    const k = this.troca, mostrar = k < 0.5 ? this.paginaAntes : this.pagina;
    const escalaX = Math.max(0.04, Math.abs(Math.cos(Math.PI * k)));
    const id = this.paginas(p)[mostrar];
    if (id === 'drone') this.desenharDrone(ctx, p, escalaX);
    else this.desenharVeiculo(ctx, p, p.f.veiculos[id], escalaX);
    this.desenharFaiscas(ctx, p);

    // topo: título, páginas e diamantes
    texto(ctx, e, t.garagem, W / 2, 84, 104, { cor: e.ui.textoDestaque, titulo: true });
    this.pontosPagina(ctx, p, e);
    telas.saldoCanto(ctx, this.saldoMostrado);
    // setas ◀ ▶ dos dois lados dos pontinhos das páginas
    const dx = this.paginas(p).length * 22 + 50;
    this.seta(ctx, e, W / 2 - dx, 158, -1, p.tempo);
    this.seta(ctx, e, W / 2 + dx, 158, 1, p.tempo);

    if (this.ehDrone(p)) {
      this.painelDrone(ctx, p, telas);
    } else {
      const id2 = this.idPagina(p), f = p.f.veiculos[id2];
      this.painelTanque(ctx, p, telas, f);
      if (this.modo === 'melhorias') this.listaMelhorias(ctx, p, telas, f, id2);
      else this.painelAcoes(ctx, p, telas, f, id2);
    }
    // "-500" saindo do contador de diamantes
    if (this.gasto) {
      const a = Math.min(1, (1.4 - this.gasto.t) * 2);
      ctx.globalAlpha = Math.max(0, a);
      telas.h.escrever(ctx, '-' + this.gasto.valor, W - 330, 72 + this.gasto.t * 40, 50, 'right', '#ff8a6b');
      ctx.globalAlpha = 1;
    }
    if (this.modo === 'confirmar') this.confirmar(ctx, p, telas);
    if (this.avisoTempo > 0) {
      ctx.globalAlpha = Math.min(1, this.avisoTempo * 2);
      telas.aviso(ctx, this.aviso, 860);
      ctx.globalAlpha = 1;
    }
    telas.rodape(ctx, this.modo === 'confirmar' ? t.ajudaApagar
      : (this.ehDrone(p) || this.modo === 'melhorias' ? t.ajudaGaragemLista : t.ajudaGaragem));
  }

  fundo(ctx, p) {
    const g = p.f.garagem, cen = p.f.cenarios[g.fundo.cenario], info = cen.camadas[g.fundo.camada];
    const im = imagem(info.arquivo);
    if (im.pronta) {
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(im.img, 0, 0, W, H);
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

  // Sombra oval na plataforma + luz girando (a plataforma "gira" ao trocar de página).
  sombraPlataforma(ctx, p, larguraPx) {
    const pl = p.f.garagem.plataforma, cx = pl.x * W, cy = pl.y * H;
    ctx.save();
    ctx.globalAlpha = 0.35;
    ctx.fillStyle = '#20150d';
    ctx.beginPath(); ctx.ellipse(cx, cy + 4, larguraPx * 0.55, pl.altura * H * 0.32, 0, 0, Math.PI * 2); ctx.fill();
    // brilho correndo pela borda da plataforma
    const a = p.tempo * 0.8 + this.troca * Math.PI;
    ctx.globalAlpha = 0.22;
    ctx.strokeStyle = '#fff3b0';
    ctx.lineWidth = 10;
    ctx.beginPath(); ctx.ellipse(cx, cy, pl.largura * W * 0.47, pl.altura * H * 0.5, 0, a, a + 0.9); ctx.stroke();
    ctx.restore();
  }

  desenharVeiculo(ctx, p, ficha, escalaX) {
    const g = p.f.garagem, gv = g.veiculo, pl = g.plataforma, v = this.vitrine(ficha), a = v.arte;
    // largura do desenho (metros): da roda motriz até a boca do cano
    const esq = Math.min(a.xTras - a.raioMotriz - a.e, -a.hw - 0.3);
    const dir = Math.max(a.hw + 0.5, a.tx + a.cL + 0.2);
    const ppm = Math.min(gv.pixelsPorMetro, gv.larguraMaxima / (dir - esq));
    const cx = pl.x * W - (esq + dir) / 2 * ppm;
    const chao = pl.y * H + Math.sin(p.tempo * gv.velocidadeBalanco * Math.PI * 2) * gv.balanco - 8;
    this.sombraPlataforma(ctx, p, (dir - esq) * ppm * escalaX);
    // animação do mostruário: cano subindo e descendo, olhos piscando, antena
    v.anguloCano = ((ficha.canhao.anguloInicial || 10) + Math.sin(p.tempo * 0.7) * gv.giroCano) * Math.PI / 180;
    v.giro = this.troca < 1 ? this.troca * 6 : v.giro;
    a.atualizar(v, 1 / 60);
    if (this.troca < 0.05) v.anim.antW += 3;
    const solo = a.rodaY - a.r - a.vis.contorno;
    const escala = p.tela.escala || 1;
    const antes = resolucaoArte(ppm * escala);
    ctx.save();
    ctx.translate(pl.x * W, chao);
    ctx.scale(escalaX, 1);
    ctx.translate(-pl.x * W, 0);
    ctx.translate(cx, 0);
    ctx.scale(ppm, -ppm);
    ctx.translate(0, -solo);
    a.desenhar(ctx, v, p.tempo, '#ff3b30');
    ctx.restore();
    resolucaoArte(antes);
    // caixa na tela (para as faíscas)
    this.caixaVeiculo = { x0: cx + esq * ppm, x1: cx + dir * ppm, y0: chao - (a.tTopo + 0.6 - solo) * ppm, y1: chao - 20 };
    // bloqueado: cadeado grande em cima
    if (!this.possui(p, ficha.id) && this.troca >= 0.5) {
      const by = this.caixaVeiculo.y0 - 20;
      this.cadeado(ctx, p, pl.x * W, Math.max(240, by), 58);
    }
    // chave inglesa girando (melhoria) ou selo "NOVO!" (compra)
    if (this.festa) this.desenharFesta(ctx, p);
  }

  desenharDrone(ctx, p, escalaX) {
    const g = p.f.garagem, pl = g.plataforma, fd = this.fichaDrone(p);
    if (!this.droneVitrine || this.droneVitrine.ficha !== fd) {
      this.droneVitrine = new Suporte(fd, p.f.armas[fd.arma]);
    }
    const d = this.droneVitrine;
    d.anguloAlvo = -0.35 + Math.sin(p.tempo * 0.6) * 0.5;
    d.atualizar(1 / 60);
    const ppm = g.veiculo.pixelsPorMetro * g.droneGrande.escala;
    const cy = pl.y * H - g.droneGrande.altura;
    this.sombraPlataforma(ctx, p, 2.2 * ppm * escalaX * 0.6);
    const antes = resolucaoArte(ppm * (p.tela.escala || 1));
    ctx.save();
    ctx.translate(pl.x * W, cy);
    ctx.scale(escalaX * ppm, -ppm);
    d.posicionar(0, 0);
    d.desenhar(ctx, p.tempo);
    ctx.restore();
    resolucaoArte(antes);
    this.caixaVeiculo = { x0: pl.x * W - 1.3 * ppm, x1: pl.x * W + 1.3 * ppm, y0: cy - 0.9 * ppm, y1: cy + 0.9 * ppm };
    if (this.festa) this.desenharFesta(ctx, p);
  }

  desenharFesta(ctx, p) {
    const f = this.festa, c = this.caixaVeiculo, e = p.f.estilo, dur = p.f.garagem.festa.duracao;
    if (!c) return;
    const a = Math.min(1, (dur - f.t) * 3);
    ctx.save();
    ctx.globalAlpha = Math.max(0, a);
    if (f.tipo === 'melhoria') {
      // chave inglesa apertando (vai e volta) num selo creme
      const x = (c.x0 + c.x1) / 2, y = c.y0 - 40, r = 62;
      forma(ctx, () => caminhoCirculo(ctx, x, y, r), { cor: e.ui.painel, contorno: e.paleta.contorno, espessura: 6, sombra: 'rgba(40,24,14,0.35)', deslocamento: 8 });
      ctx.translate(x, y);
      ctx.rotate(Math.sin(f.t * 14) * 0.5);
      desenharIcone(ctx, 'chave', 0, 0, r * 0.62, e.paleta.contorno);
    } else {
      const x = (c.x0 + c.x1) / 2, y = c.y0 - 10, s = 1 + Math.max(0, 0.4 - f.t) * 1.5;
      ctx.translate(x, y); ctx.rotate(-0.08); ctx.scale(s, s);
      painel(ctx, e, -190, -48, 380, 96, { cor: e.ui.sucesso, raio: 48 });
      texto(ctx, e, p.f.textos.garagemNovo, 0, 0, 56, { titulo: true });
    }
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

  cadeado(ctx, p, x, y, s) {
    const e = p.f.estilo;
    ctx.lineWidth = s * 0.24; ctx.strokeStyle = e.paleta.contorno;
    ctx.beginPath(); ctx.arc(x, y - s * 0.35, s * 0.5, Math.PI, 0); ctx.stroke();
    ctx.lineWidth = s * 0.13; ctx.strokeStyle = '#d9cbb3';
    ctx.beginPath(); ctx.arc(x, y - s * 0.35, s * 0.5, Math.PI, 0); ctx.stroke();
    forma(ctx, () => caminhoRetanguloArredondado(ctx, x - s * 0.8, y - s * 0.4, s * 1.6, s * 1.25, s * 0.2), {
      cor: e.ui.botao, contorno: e.paleta.contorno, espessura: 6, sombra: 'rgba(40,24,14,0.35)', deslocamento: 6
    });
    ctx.fillStyle = e.paleta.contorno;
    ctx.beginPath(); ctx.arc(x, y + s * 0.1, s * 0.17, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(x - s * 0.07, y + s * 0.1, s * 0.14, s * 0.4);
  }

  seta(ctx, e, x, y, dir, tempo) {
    const s = 30 + Math.sin(tempo * 4) * 2;
    forma(ctx, () => {
      ctx.beginPath();
      ctx.moveTo(x + dir * s, y); ctx.lineTo(x - dir * s * 0.6, y - s * 0.9); ctx.lineTo(x - dir * s * 0.6, y + s * 0.9);
      ctx.closePath();
    }, { cor: e.ui.botao, contorno: e.paleta.contorno, espessura: 5, sombra: 'rgba(40,24,14,0.35)', deslocamento: 4 });
  }

  pontosPagina(ctx, p, e) {
    const n = this.paginas(p).length, y = 158;
    for (let i = 0; i < n; i++) {
      const x = W / 2 + (i - (n - 1) / 2) * 44, sel = i === this.pagina;
      caminhoCirculo(ctx, x, y, sel ? 14 : 10);
      ctx.fillStyle = sel ? e.ui.textoDestaque : e.ui.painel; ctx.fill();
      ctx.lineWidth = 4; ctx.strokeStyle = e.paleta.contorno; ctx.stroke();
    }
  }

  // Quebra um texto em linhas que cabem em "largura" px.
  quebrar(ctx, e, s, tam, largura) {
    ctx.font = fonteCss(e, tam, false);
    const palavras = s.split(' '), linhas = [];
    let atual = '';
    for (const w of palavras) {
      const prova = atual ? atual + ' ' + w : w;
      if (ctx.measureText(prova).width > largura && atual) { linhas.push(atual); atual = w; } else atual = prova;
    }
    if (atual) linhas.push(atual);
    return linhas;
  }

  // Painel da esquerda: nome, descrição, barras e habilidades do tanque.
  painelTanque(ctx, p, telas, f) {
    const e = telas.e, t = p.f.textos, g = p.f.garagem, P = PAINEL_ESQ, gb = f.garagem;
    const linhas = this.quebrar(ctx, e, gb.descricao, 32, P.w - 60);
    const h = 150 + linhas.length * 40 + 3 * 70 + 50 + 3 * 74;
    painel(ctx, e, P.x, P.y, P.w, h, {});
    let y = P.y + 62;
    telas.textoPainel(ctx, gb.nome, P.x + 30, y, 64, 'left');
    y += 58;
    for (const l of linhas) { telas.textoPainel(ctx, l, P.x + 30, y, 32, 'left'); y += 40; }
    y += 20;
    // barras de atributo (já com as melhorias)
    const niv = this.niveis(p, f.id), nomes = { vida: t.garagemVida, ataque: t.garagemAtaque, velocidade: t.garagemVelocidade };
    const cores = { vida: '#6fd24a', ataque: '#f2865f', velocidade: '#41b8f0' };
    for (const k of ['vida', 'ataque', 'velocidade']) {
      telas.textoPainel(ctx, nomes[k], P.x + 30, y + 16, 34, 'left');
      const v = atributoComMelhorias(f, k, niv), base = gb.atributos[k];
      barra(ctx, e, P.x + 250, y, P.w - 280, 32, v / g.escalaAtributos, cores[k]);
      if (v > base + 0.01) {
        // parte ganha com melhorias: risquinho mostrando onde era a base
        const xb = P.x + 250 + (P.w - 280) * Math.min(1, base / g.escalaAtributos);
        ctx.fillStyle = e.paleta.contorno; ctx.fillRect(xb - 2, y + 4, 4, 24);
      }
      y += 70;
    }
    telas.textoPainel(ctx, t.garagemHabilidades, P.x + 30, y + 10, 36, 'left');
    y += 60;
    for (const enc of ENCAIXES) {
      const h2 = f.habilidades && f.habilidades[enc];
      if (!h2) continue;
      const rot = p.f.controles.rotulos[enc];
      const icone = h2.icone || p.f.ajustes.hud.icones[h2.tipo];
      const x = P.x + 64;
      forma(ctx, () => caminhoCirculo(ctx, x, y, 30), {
        cor: p.f.controles.coresRotulos[rot] || '#8e8070', contorno: e.paleta.contorno, espessura: 4, sombra: 'rgba(40,24,14,0.3)', deslocamento: 4
      });
      telas.h.escrever(ctx, rot, x, y + 2, rot.length > 1 ? 26 : 34, 'center');
      caminhoCirculo(ctx, x + 66, y, 30);
      ctx.fillStyle = e.ui.botaoInativo; ctx.fill();
      ctx.lineWidth = 4; ctx.strokeStyle = e.paleta.contorno; ctx.stroke();
      desenharIcone(ctx, icone, x + 66, y, 19, e.paleta.contorno);
      telas.textoPainel(ctx, h2.nome, x + 112, y + 2, 36, 'left');
      y += 74;
    }
  }

  // Painel da direita (página do tanque): comprar / selecionar / melhorar.
  painelAcoes(ctx, p, telas, f, id) {
    const e = telas.e, t = p.f.textos, P = PAINEL_DIR, gb = f.garagem;
    const possui = this.possui(p, id), sel = p.progresso ? p.progresso.tanqueSelecionado === id : id === p.f.partida.tanque;
    const bts = this.botoes(p);
    painel(ctx, e, P.x, P.y, P.w, possui ? 420 : 470, {});
    const cx = P.x + P.w / 2;
    if (possui) {
      telas.textoPainel(ctx, sel ? t.garagemEmUso : t.garagemPossuido, cx, P.y + 64, 40, 'center', sel ? '#3f7a1f' : null);
      const nomes = { selecionar: sel ? t.garagemSelecionado : t.garagemSelecionar, melhorar: t.garagemMelhorar };
      for (let i = 0; i < bts.length; i++) {
        botao(ctx, e, nomes[bts[i]], cx, P.y + 170 + i * 140, P.w - 90, 108, {
          foco: this.modo === 'pagina' && i === this.foco, tempo: p.tempo,
          cor: bts[i] === 'selecionar' && sel ? e.ui.sucesso : null
        });
      }
    } else {
      telas.textoPainel(ctx, t.garagemBloqueado, cx, P.y + 64, 44, 'center', '#93331f');
      telas.textoPainel(ctx, t.garagemPreco, cx - 30, P.y + 150, 44, 'right');
      telas.saldo(ctx, gb.preco, cx - 10, P.y + 150, 60, 'left');
      const falta = gb.preco - this.saldo(p);
      botao(ctx, e, falta > 0 ? t.garagemSemDiamantes : t.garagemComprar, cx, P.y + 280, P.w - 90, 112, {
        foco: this.modo !== 'melhorias', tempo: p.tempo, ativo: falta <= 0
      });
      if (falta > 0) {
        telas.textoPainel(ctx, t.garagemFaltam, cx - 20, P.y + 400, 38, 'right', '#93331f');
        telas.saldo(ctx, falta, cx, P.y + 400, 46, 'left');
      }
    }
  }

  // Lista de melhorias (tanque em "Melhorar" ou página do drone), no painel da direita.
  listaMelhorias(ctx, p, telas, ficha, id) {
    const e = telas.e, t = p.f.textos, P = PAINEL_DIR, linhas = this.linhas(p);
    const mel = ficha.garagem.melhorias, niv = this.niveis(p, id), altura = 140;
    const temVoltar = linhas[linhas.length - 1] === 'voltar';
    const n = temVoltar ? linhas.length - 1 : linhas.length;
    const h = 86 + n * altura + (temVoltar ? 116 : 6);
    painel(ctx, e, P.x, P.y, P.w, h, {});
    telas.textoPainel(ctx, t.garagemMelhorias, P.x + P.w / 2, P.y + 50, 44, 'center');
    const saldo = this.saldo(p);
    for (let i = 0; i < n; i++) {
      const mid = linhas[i], m = mel[mid], nivel = niv[mid] || 0, max = m.niveis.length;
      const y = P.y + 86 + i * altura, foco = i === this.focoLista;
      const x0 = P.x + 18, w = P.w - 36;
      if (foco) {
        caminhoRetanguloArredondado(ctx, x0 - 6, y - 6, w + 12, altura - 8 + 12, 26);
        ctx.fillStyle = e.ui.foco; ctx.fill();
      }
      forma(ctx, () => caminhoRetanguloArredondado(ctx, x0, y, w, altura - 8, 22), {
        cor: foco ? e.ui.botaoClaro : '#f7e6c4', contorno: e.paleta.contorno, espessura: 4
      });
      // ícone
      caminhoCirculo(ctx, x0 + 52, y + 46, 34);
      ctx.fillStyle = e.ui.painel; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = e.paleta.contorno; ctx.stroke();
      desenharIcone(ctx, m.icone, x0 + 52, y + 46, 21, e.paleta.contorno);
      telas.textoPainel(ctx, m.nome, x0 + 102, y + 30, 36, 'left');
      // 5 marcadores de nível (à direita do nome, embaixo do preço)
      for (let k = 0; k < max; k++) {
        const mx = x0 + 116 + k * 34, my = y + 68;
        caminhoRetanguloArredondado(ctx, mx - 13, my - 10, 26, 20, 6);
        ctx.fillStyle = k < nivel ? '#6fd24a' : '#d9cbb3'; ctx.fill();
        ctx.lineWidth = 3; ctx.strokeStyle = e.paleta.contorno; ctx.stroke();
      }
      // efeito do próximo nível e preço
      if (nivel >= max) {
        telas.textoPainel(ctx, t.garagemNivelMaximo, x0 + w - 20, y + 30, 30, 'right', '#3f7a1f');
        telas.textoPainel(ctx, formatar(m.texto, { n: percentualMelhoria(m, nivel) }), x0 + 102, y + 106, 28, 'left');
      } else {
        const custo = this.custo(p, m, nivel);
        telas.saldo(ctx, custo, x0 + w - 20, y + 30, 38, 'right');
        if (custo > saldo) {
          // sem diamantes: preço riscado em vermelho
          ctx.strokeStyle = '#c0392b'; ctx.lineWidth = 5;
          ctx.beginPath(); ctx.moveTo(x0 + w - 150, y + 32); ctx.lineTo(x0 + w - 16, y + 28); ctx.stroke();
        }
        telas.textoPainel(ctx, formatar(t.garagemProximo, { efeito: formatar(m.texto, { n: percentualMelhoria(m, nivel + 1) }) }),
          x0 + 102, y + 106, 28, 'left');
      }
    }
    if (temVoltar) {
      botao(ctx, e, t.voltar, P.x + P.w / 2, P.y + 86 + n * altura + 52, P.w - 120, 88, { foco: this.focoLista === n, tempo: p.tempo });
    }
  }

  // Página do drone: descrição + habilidades (esquerda) e melhorias (direita).
  painelDrone(ctx, p, telas) {
    const e = telas.e, t = p.f.textos, fd = this.fichaDrone(p), P = PAINEL_ESQ, gb = fd.garagem;
    const linhas = this.quebrar(ctx, e, gb.descricao, 32, P.w - 60);
    const nomes = Object.keys(fd.habilidades);
    painel(ctx, e, P.x, P.y, P.w, 180 + linhas.length * 40 + nomes.length * 74, {});
    let y = P.y + 62;
    telas.textoPainel(ctx, gb.nome, P.x + 30, y, 64, 'left');
    y += 58;
    for (const l of linhas) { telas.textoPainel(ctx, l, P.x + 30, y, 32, 'left'); y += 40; }
    y += 50;
    for (const nome of nomes) {
      const rot = p.f.controles.rotulos[nome] || '?', x = P.x + 64;
      forma(ctx, () => caminhoCirculo(ctx, x, y, 30), {
        cor: p.f.controles.coresRotulos[rot] || '#8e8070', contorno: e.paleta.contorno, espessura: 4, sombra: 'rgba(40,24,14,0.3)', deslocamento: 4
      });
      telas.h.escrever(ctx, rot, x, y + 2, 34, 'center');
      caminhoCirculo(ctx, x + 66, y, 30);
      ctx.fillStyle = e.ui.botaoInativo; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = e.paleta.contorno; ctx.stroke();
      desenharIcone(ctx, fd.habilidades[nome].icone || p.f.ajustes.hud.icones[nome], x + 66, y, 19, e.paleta.contorno);
      telas.textoPainel(ctx, fd.habilidades[nome].nome, x + 112, y + 2, 36, 'left');
      y += 74;
    }
    this.listaMelhorias(ctx, p, telas, fd, null);
  }

  confirmar(ctx, p, telas) {
    const e = telas.e, t = p.f.textos, f = p.f.veiculos[this.idPagina(p)];
    telas.veu(ctx, 0.55);
    painel(ctx, e, W / 2 - 520, 330, 1040, 400, { sombra: '#c98f2a' });
    telas.textoPainel(ctx, formatar(t.garagemConfirmarCompra, { nome: f.garagem.nome }), W / 2, 420, 60, 'center');
    telas.textoPainel(ctx, t.garagemPreco, W / 2 - 30, 510, 44, 'right');
    telas.saldo(ctx, f.garagem.preco, W / 2 - 10, 510, 58, 'left');
    botao(ctx, e, t.cancelar, W / 2 - 230, 630, 400, 104, { foco: !this.confirmarSim, tempo: p.tempo });
    botao(ctx, e, t.garagemComprar, W / 2 + 230, 630, 400, 104, { foco: this.confirmarSim, tempo: p.tempo, cor: this.confirmarSim ? '#9bd65e' : '#86c24c' });
  }
}
