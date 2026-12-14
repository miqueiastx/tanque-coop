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
// v0.7.0: painéis laterais compactos (tamanhos em data/garagem.js, bloco "layout") e
// troca de página com o veículo saindo e entrando andando (bloco "troca").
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
const ATRIBUTOS = ['vida', 'ataque', 'velocidade'];
const CORES_ATRIBUTO = { vida: '#6fd24a', ataque: '#f2865f', velocidade: '#41b8f0' };
const painelEsq = (L) => ({ x: L.painelEsquerdo.x, y: L.painelEsquerdo.y, w: L.painelEsquerdo.largura });
const painelDir = (L) => ({ x: L.painelDireito.x, y: L.painelDireito.y, w: L.painelDireito.largura });

export class Garagem {
  constructor() {
    this.pagina = 0;
    this.modo = 'pagina';     // 'pagina' | 'melhorias' | 'confirmar'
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
    this.tTroca = Infinity; this.poeira.length = 0; this.festa = null; this.faiscas.length = 0; this.gasto = null; this.avisoTempo = 0;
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
    // ◀ ▶: troca de página (o veículo sai andando e o próximo entra)
    const dir = ap('menuEsquerda') ? -1 : (ap('menuDireita') ? 1 : 0);
    if (dir) {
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
      if (this.modo === 'melhorias' && id !== 'drone' && !this.possui(p, id)) this.modo = 'pagina';
      if (id === 'drone') this.modo = 'pagina';
      p.sons.tocar(g.sons.trocar);
      return;
    }
    // A ou B no meio da troca: termina a troca na hora (sem confirmar nada)
    if (this.trocando(p) && (ap('confirmar') || ap('sair'))) { this.tTroca = Infinity; return; }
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
    const e = telas.e, t = p.f.textos, g = p.f.garagem, L = g.layout;
    this.fundo(ctx, p);
    // veículo (ou drone) na plataforma; na troca, sai e entra andando
    const pos = this.posicaoTroca(p);
    const id = this.paginas(p)[pos.pagina];
    if (id === 'drone') this.desenharDrone(ctx, p, pos);
    else this.desenharVeiculo(ctx, p, p.f.veiculos[id], pos);
    this.desenharPoeira(ctx);
    this.desenharFaiscas(ctx, p);

    // topo: título, páginas e diamantes
    texto(ctx, e, t.garagem, W / 2, L.titulo * 0.95, L.titulo, { cor: e.ui.textoDestaque, titulo: true });
    const yPontos = L.titulo * 1.95;
    this.pontosPagina(ctx, p, e, yPontos, L.pontos);
    telas.saldoCanto(ctx, this.saldoMostrado, L.saldo);
    // setas ◀ ▶ dos dois lados dos pontinhos das páginas
    const dx = this.paginas(p).length * L.pontos * 2.6 + L.pontos * 4;
    this.seta(ctx, e, W / 2 - dx, yPontos, -1, p.tempo, L.pontos * 2.4);
    this.seta(ctx, e, W / 2 + dx, yPontos, 1, p.tempo, L.pontos * 2.4);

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
      telas.h.escrever(ctx, '-' + this.gasto.valor, W - 40 - L.saldo * 5, L.saldo * 1.4 + this.gasto.t * 30, L.saldo, 'right', '#ff8a6b');
      ctx.globalAlpha = 1;
    }
    if (this.modo === 'confirmar') this.confirmar(ctx, p, telas);
    if (this.avisoTempo > 0) {
      ctx.globalAlpha = Math.min(1, this.avisoTempo * 2);
      telas.aviso(ctx, this.aviso, H - 150, L.aviso);
      ctx.globalAlpha = 1;
    }
    telas.rodape(ctx, this.modo === 'confirmar' ? t.ajudaApagar
      : (this.ehDrone(p) || this.modo === 'melhorias' ? t.ajudaGaragemLista : t.ajudaGaragem), L.rodape);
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
    const ppm = Math.min(gv.pixelsPorMetro, gv.larguraMaxima / (dir - esq));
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
    if (!andando && a.vis.detalhes.escapamento && !a.semRodas) this.soltarFumaca(p, cx + a.escape.x * ppm, chao - (a.escape.y - solo) * ppm);
    this.desenharFumaca(ctx, p);
    // caixa na tela (para as faíscas)
    this.caixaVeiculo = { x0: cx + esq * ppm, x1: cx + dir * ppm, y0: chao - (a.tTopo + 0.6 - solo) * ppm, y1: chao - 20 };
    if (andando) return;
    // bloqueado: cadeado em cima
    if (!this.possui(p, ficha.id)) {
      const by = this.caixaVeiculo.y0 - 10, L = g.layout;
      this.cadeado(ctx, p, pl.x * W, Math.max(200, by), L.cadeado);
    }
    // chave inglesa girando (melhoria) ou selo "NOVO!" (compra)
    if (this.festa) this.desenharFesta(ctx, p);
  }

  desenharDrone(ctx, p, pos) {
    const g = p.f.garagem, pl = g.plataforma, fd = this.fichaDrone(p);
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
    this.comLuz(ctx, p, { x0: cx - 1.8 * ppm, x1: cx + 1.8 * ppm, y0: cy - 1.4 * ppm, y1: cy + 1.4 * ppm }, (g2) => {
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

  desenharFesta(ctx, p) {
    const f = this.festa, c = this.caixaVeiculo, e = p.f.estilo, dur = p.f.garagem.festa.duracao;
    if (!c) return;
    const a = Math.min(1, (dur - f.t) * 3);
    ctx.save();
    ctx.globalAlpha = Math.max(0, a);
    if (f.tipo === 'melhoria') {
      // chave inglesa apertando (vai e volta) num selo creme
      const x = (c.x0 + c.x1) / 2, y = c.y0 - 30, r = 44;
      forma(ctx, () => caminhoCirculo(ctx, x, y, r), { cor: e.ui.painel, contorno: e.paleta.contorno, espessura: 6, sombra: 'rgba(40,24,14,0.35)', deslocamento: 8 });
      ctx.translate(x, y);
      ctx.rotate(Math.sin(f.t * 14) * 0.5);
      desenharIcone(ctx, 'chave', 0, 0, r * 0.62, e.paleta.contorno);
    } else {
      const x = (c.x0 + c.x1) / 2, y = c.y0 - 10, s = 1 + Math.max(0, 0.4 - f.t) * 1.5;
      ctx.translate(x, y); ctx.rotate(-0.08); ctx.scale(s, s);
      painel(ctx, e, -130, -34, 260, 68, { cor: e.ui.sucesso, raio: 34 });
      texto(ctx, e, p.f.textos.garagemNovo, 0, 0, 40, { titulo: true });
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

  seta(ctx, e, x, y, dir, tempo, tam) {
    const s = tam + Math.sin(tempo * 4) * tam * 0.07;
    forma(ctx, () => {
      ctx.beginPath();
      ctx.moveTo(x + dir * s, y); ctx.lineTo(x - dir * s * 0.6, y - s * 0.9); ctx.lineTo(x - dir * s * 0.6, y + s * 0.9);
      ctx.closePath();
    }, { cor: e.ui.botao, contorno: e.paleta.contorno, espessura: 4, sombra: 'rgba(40,24,14,0.35)', deslocamento: 3 });
  }

  pontosPagina(ctx, p, e, y, r) {
    const n = this.paginas(p).length;
    for (let i = 0; i < n; i++) {
      const x = W / 2 + (i - (n - 1) / 2) * r * 4.4, sel = i === this.pagina;
      caminhoCirculo(ctx, x, y, sel ? r * 1.4 : r);
      ctx.fillStyle = sel ? e.ui.textoDestaque : e.ui.painel; ctx.fill();
      ctx.lineWidth = 3; ctx.strokeStyle = e.paleta.contorno; ctx.stroke();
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

  // Botão de controle (LB, RB, Y, A...) + ícone da habilidade + nome, numa linha.
  linhaHabilidade(ctx, p, telas, x, y, rot, icone, nome) {
    const e = telas.e, L = p.f.garagem.layout, r = L.raioIcone;
    forma(ctx, () => caminhoCirculo(ctx, x + r, y, r), {
      cor: p.f.controles.coresRotulos[rot] || '#8e8070', contorno: e.paleta.contorno, espessura: 3, sombra: 'rgba(40,24,14,0.3)', deslocamento: 3
    });
    telas.h.escrever(ctx, rot, x + r, y + 1, rot.length > 1 ? r * 0.85 : r * 1.1, 'center');
    caminhoCirculo(ctx, x + r * 3.25, y, r);
    ctx.fillStyle = e.ui.botaoInativo; ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = e.paleta.contorno; ctx.stroke();
    desenharIcone(ctx, icone, x + r * 3.25, y, r * 0.63, e.paleta.contorno);
    telas.textoPainel(ctx, nome, x + r * 4.8, y + 1, L.habilidade, 'left');
  }

  // "Poder 112" numa pílula escura, alinhada pela direita em (xd, y).
  pilulaPoder(ctx, p, telas, s, xd, y) {
    const e = telas.e, L = p.f.garagem.layout, tam = L.poder;
    ctx.font = fonteCss(e, tam, false);
    const w = ctx.measureText(s).width + tam * 1.4;
    caminhoRetanguloArredondado(ctx, xd - w, y - tam * 0.8, w, tam * 1.6, tam * 0.8);
    ctx.fillStyle = e.ui.painelEscuro; ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = e.paleta.contorno; ctx.stroke();
    texto(ctx, e, s, xd - w / 2, y + 1, tam, { cor: e.ui.textoDestaque });
  }

  // Painel da esquerda: nome, descrição, barras e habilidades do tanque.
  painelTanque(ctx, p, telas, f) {
    const e = telas.e, t = p.f.textos, g = p.f.garagem, L = g.layout, P = painelEsq(L), gb = f.garagem;
    const pad = 20, x = P.x + pad, larg = P.w - 2 * pad;
    const linhas = this.quebrar(ctx, e, gb.descricao, L.descricao, larg);
    const habs = ENCAIXES.filter((enc) => f.habilidades && f.habilidades[enc]);
    const h = pad + L.nome * 1.1 + linhas.length * L.descricao * 1.3 + 14 + ATRIBUTOS.length * L.linhaBarra
      + L.tituloHabilidades * 1.6 + 12 + habs.length * L.linhaHabilidade + pad * 0.4;
    painel(ctx, e, P.x, P.y, P.w, h, {});
    let y = P.y + pad + L.nome * 0.5;
    telas.textoPainel(ctx, gb.nome, x, y, L.nome, 'left');
    // Poder deste tanque + drone, com as melhorias compradas
    this.pilulaPoder(ctx, p, telas, formatar(t.garagemPoder, { n: p.poder(f.id) }), P.x + P.w - pad, y);
    y += L.nome * 0.6 + L.descricao * 0.75;
    for (const l of linhas) { telas.textoPainel(ctx, l, x, y, L.descricao, 'left'); y += L.descricao * 1.3; }
    y += 14 - L.descricao * 0.75 + L.linhaBarra * 0.5;
    // barras de atributo (já com as melhorias)
    const niv = this.niveis(p, f.id), nomes = { vida: t.garagemVida, ataque: t.garagemAtaque, velocidade: t.garagemVelocidade };
    const xb = x + larg * 0.36, wb = larg * 0.64;
    for (const k of ATRIBUTOS) {
      telas.textoPainel(ctx, nomes[k], x, y, L.rotulo, 'left');
      const v = atributoComMelhorias(f, k, niv), base = gb.atributos[k];
      barra(ctx, e, xb, y - L.alturaBarra / 2, wb, L.alturaBarra, v / g.escalaAtributos, CORES_ATRIBUTO[k]);
      if (v > base + 0.01) {
        // parte ganha com melhorias: risquinho mostrando onde era a base
        const xr = xb + wb * Math.min(1, base / g.escalaAtributos);
        ctx.fillStyle = e.paleta.contorno; ctx.fillRect(xr - 1.5, y - L.alturaBarra / 2 + 2, 3, L.alturaBarra - 4);
      }
      y += L.linhaBarra;
    }
    y += L.tituloHabilidades * 0.6 - L.linhaBarra * 0.5 + 12;
    telas.textoPainel(ctx, t.garagemHabilidades, x, y, L.tituloHabilidades, 'left');
    y += L.tituloHabilidades * 0.6 + L.linhaHabilidade * 0.5;
    for (const enc of habs) {
      const h2 = f.habilidades[enc];
      this.linhaHabilidade(ctx, p, telas, x, y, p.f.controles.rotulos[enc], h2.icone || p.f.ajustes.hud.icones[h2.tipo], h2.nome);
      y += L.linhaHabilidade;
    }
  }

  // Painel da direita (página do tanque): comprar / selecionar / melhorar.
  painelAcoes(ctx, p, telas, f, id) {
    const e = telas.e, t = p.f.textos, L = p.f.garagem.layout, P = painelDir(L), gb = f.garagem;
    const possui = this.possui(p, id), sel = p.progresso ? p.progresso.tanqueSelecionado === id : id === p.f.partida.tanque;
    const bts = this.botoes(p), cx = P.x + P.w / 2, wb = P.w - 60;
    const yStatus = P.y + 20 + L.status * 0.6, y1 = yStatus + L.status * 0.6 + 18 + L.alturaBotao / 2;
    if (possui) {
      painel(ctx, e, P.x, P.y, P.w, y1 - P.y + (bts.length - 1) * L.linhaBotao + L.alturaBotao / 2 + 26, {});
      telas.textoPainel(ctx, sel ? t.garagemEmUso : t.garagemPossuido, cx, yStatus, L.status, 'center', sel ? '#3f7a1f' : null);
      const nomes = { selecionar: sel ? t.garagemSelecionado : t.garagemSelecionar, melhorar: t.garagemMelhorar };
      for (let i = 0; i < bts.length; i++) {
        botao(ctx, e, nomes[bts[i]], cx, y1 + i * L.linhaBotao, wb, L.alturaBotao, {
          foco: this.modo === 'pagina' && i === this.foco, tempo: p.tempo,
          cor: bts[i] === 'selecionar' && sel ? e.ui.sucesso : null
        });
      }
    } else {
      const falta = gb.preco - this.saldo(p);
      const yPreco = yStatus + L.status * 1.5, yBotao = yPreco + L.precoMelhoria * 0.8 + 18 + L.alturaBotao / 2;
      const yFalta = yBotao + L.alturaBotao / 2 + 18 + L.status * 0.6;
      painel(ctx, e, P.x, P.y, P.w, (falta > 0 ? yFalta + L.status * 0.6 : yBotao + L.alturaBotao / 2) + 22 - P.y, {});
      telas.textoPainel(ctx, t.garagemBloqueado, cx, yStatus, L.status, 'center', '#93331f');
      telas.textoPainel(ctx, t.garagemPreco, cx - 10, yPreco, L.status, 'right');
      telas.saldo(ctx, gb.preco, cx, yPreco, L.precoMelhoria * 1.3, 'left');
      botao(ctx, e, falta > 0 ? t.garagemSemDiamantes : t.garagemComprar, cx, yBotao, wb, L.alturaBotao, {
        foco: this.modo !== 'melhorias', tempo: p.tempo, ativo: falta <= 0
      });
      if (falta > 0) {
        telas.textoPainel(ctx, t.garagemFaltam, cx - 10, yFalta, L.status, 'right', '#93331f');
        telas.saldo(ctx, falta, cx, yFalta, L.status * 1.15, 'left');
      }
    }
  }

  // Lista de melhorias (tanque em "Melhorar" ou página do drone), no painel da direita.
  listaMelhorias(ctx, p, telas, ficha, id) {
    const e = telas.e, t = p.f.textos, L = p.f.garagem.layout, P = painelDir(L), linhas = this.linhas(p);
    const mel = ficha.garagem.melhorias, niv = this.niveis(p, id), alt = L.linhaMelhoria;
    const temVoltar = linhas[linhas.length - 1] === 'voltar';
    const n = temVoltar ? linhas.length - 1 : linhas.length;
    const topo = L.tituloMelhorias * 2.2;
    const h = topo + n * alt + (temVoltar ? L.alturaBotao + 30 : 6);
    painel(ctx, e, P.x, P.y, P.w, h, {});
    telas.textoPainel(ctx, t.garagemMelhorias, P.x + P.w / 2, P.y + topo * 0.5, L.tituloMelhorias, 'center');
    const saldo = this.saldo(p), r = alt * 0.3;
    for (let i = 0; i < n; i++) {
      const mid = linhas[i], m = mel[mid], nivel = niv[mid] || 0, max = m.niveis.length;
      const y = P.y + topo + i * alt, foco = i === this.focoLista;
      const x0 = P.x + 12, w = P.w - 24, hl = alt - 6;
      if (foco) {
        caminhoRetanguloArredondado(ctx, x0 - 4, y - 4, w + 8, hl + 8, 20);
        ctx.fillStyle = e.ui.foco; ctx.fill();
      }
      forma(ctx, () => caminhoRetanguloArredondado(ctx, x0, y, w, hl, 16), {
        cor: foco ? e.ui.botaoClaro : '#f7e6c4', contorno: e.paleta.contorno, espessura: 3
      });
      // ícone
      const xi = x0 + r + 10, yi = y + hl / 2, xt = xi + r + 12;
      caminhoCirculo(ctx, xi, yi, r);
      ctx.fillStyle = e.ui.painel; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = e.paleta.contorno; ctx.stroke();
      desenharIcone(ctx, m.icone, xi, yi, r * 0.62, e.paleta.contorno);
      const yNome = y + hl * 0.27, yNiv = y + hl * 0.55, yEf = y + hl * 0.8;
      telas.textoPainel(ctx, m.nome, xt, yNome, L.nomeMelhoria, 'left');
      // marcadores de nível (embaixo do nome)
      const mw = L.efeitoMelhoria * 1.15, mh = L.efeitoMelhoria * 0.8;
      for (let k = 0; k < max; k++) {
        const mx = xt + k * (mw + 6);
        caminhoRetanguloArredondado(ctx, mx, yNiv - mh / 2, mw, mh, 4);
        ctx.fillStyle = k < nivel ? '#6fd24a' : '#d9cbb3'; ctx.fill();
        ctx.lineWidth = 2; ctx.strokeStyle = e.paleta.contorno; ctx.stroke();
      }
      // efeito do próximo nível e preço
      if (nivel >= max) {
        telas.textoPainel(ctx, t.garagemNivelMaximo, x0 + w - 14, yNome, L.efeitoMelhoria, 'right', '#3f7a1f');
        telas.textoPainel(ctx, formatar(m.texto, { n: percentualMelhoria(m, nivel) }), xt, yEf, L.efeitoMelhoria, 'left');
      } else {
        const custo = this.custo(p, m, nivel);
        telas.saldo(ctx, custo, x0 + w - 14, yNome, L.precoMelhoria, 'right');
        if (custo > saldo) {
          // sem diamantes: preço riscado em vermelho
          ctx.strokeStyle = '#c0392b'; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.moveTo(x0 + w - 14 - L.precoMelhoria * 3.6, yNome + 2); ctx.lineTo(x0 + w - 10, yNome - 2); ctx.stroke();
        }
        telas.textoPainel(ctx, formatar(t.garagemProximo, { efeito: formatar(m.texto, { n: percentualMelhoria(m, nivel + 1) }) }),
          xt, yEf, L.efeitoMelhoria, 'left');
      }
    }
    if (temVoltar) {
      botao(ctx, e, t.voltar, P.x + P.w / 2, P.y + topo + n * alt + 12 + L.alturaBotao / 2, P.w - 90, L.alturaBotao * 0.85,
        { foco: this.focoLista === n, tempo: p.tempo });
    }
  }

  // Página do drone: descrição + habilidades (esquerda) e melhorias (direita).
  painelDrone(ctx, p, telas) {
    const e = telas.e, fd = this.fichaDrone(p), L = p.f.garagem.layout, P = painelEsq(L), gb = fd.garagem;
    const pad = 20, x = P.x + pad;
    const linhas = this.quebrar(ctx, e, gb.descricao, L.descricao, P.w - 2 * pad);
    const nomes = Object.keys(fd.habilidades);
    painel(ctx, e, P.x, P.y, P.w, pad * 2.2 + L.nome * 1.1 + linhas.length * L.descricao * 1.3 + L.poder * 2
      + nomes.length * L.linhaHabilidade, {});
    let y = P.y + pad + L.nome * 0.5;
    telas.textoPainel(ctx, gb.nome, x, y, L.nome, 'left');
    y += L.nome * 0.6 + L.descricao * 0.75;
    for (const l of linhas) { telas.textoPainel(ctx, l, x, y, L.descricao, 'left'); y += L.descricao * 1.3; }
    // Poder do conjunto com o tanque em uso (as melhorias do drone valem para todos)
    const emUso = p.tanqueEscolhido(), nomeUso = p.f.veiculos[emUso].garagem.nome;
    y += L.poder * 0.7 - L.descricao * 0.3;
    this.pilulaPoder(ctx, p, telas, formatar(p.f.textos.garagemPoderConjunto, { tanque: nomeUso, n: p.poder(emUso) }), P.x + P.w - pad, y);
    y += L.poder * 1.3;
    y += L.linhaHabilidade * 0.5 - L.descricao * 0.5;
    for (const nome of nomes) {
      const h2 = fd.habilidades[nome];
      this.linhaHabilidade(ctx, p, telas, x, y, p.f.controles.rotulos[nome] || '?', h2.icone || p.f.ajustes.hud.icones[nome], h2.nome);
      y += L.linhaHabilidade;
    }
    this.listaMelhorias(ctx, p, telas, fd, null);
  }

  confirmar(ctx, p, telas) {
    const e = telas.e, t = p.f.textos, f = p.f.veiculos[this.idPagina(p)];
    telas.veu(ctx, 0.5);
    painel(ctx, e, W / 2 - 360, 390, 720, 290, { sombra: '#c98f2a' });
    telas.textoPainel(ctx, formatar(t.garagemConfirmarCompra, { nome: f.garagem.nome }), W / 2, 450, 40, 'center');
    telas.textoPainel(ctx, t.garagemPreco, W / 2 - 16, 514, 30, 'right');
    telas.saldo(ctx, f.garagem.preco, W / 2, 514, 40, 'left');
    botao(ctx, e, t.cancelar, W / 2 - 160, 605, 280, 72, { foco: !this.confirmarSim, tempo: p.tempo });
    botao(ctx, e, t.garagemComprar, W / 2 + 160, 605, 280, 72, { foco: this.confirmarSim, tempo: p.tempo, cor: this.confirmarSim ? '#9bd65e' : '#86c24c' });
  }
}
