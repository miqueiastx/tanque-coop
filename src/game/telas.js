// ============================================================================
// TELAS de menu: menu principal, MAPA DE FASES, opções, "apagar progresso" e
// a tela de resultado, no estilo de docs/GUIA-DE-ESTILO.md (botões grandes com
// contorno, foco bem visível, painéis creme). Tela lógica 1920x1080.
// Cores e fonte: data/estilo.js; mapa de fases: data/mapa-fases.js.
// ============================================================================
import { ITENS_PRINCIPAL, ITENS_OPCOES } from './menus.js';
import {
  diamante as desenharDiamante, fonteCss, botao, painel, texto, estrela, forma,
  caminhoCirculo, caminhoRetanguloArredondado, preRenderizar, espessuraContorno
} from '../engine/desenho.js';
import { imagem } from '../engine/imagens.js';

const W = 1920, H = 1080;

export class Telas {
  constructor(hud) {
    this.h = hud;
    this.t = hud.t;
    this.cores = hud.cores;
    this.e = hud.estilo;
    this.centroIcone = { x: 0, y: 0 };
    this.mapaPronto = null;    // ilustração do mapa de fases (canvas), feita uma vez
    this.rolagem = null;       // rolagem horizontal do mapa de fases (px)
  }

  desenhar(ctx, p) {
    switch (p.estado) {
      case 'menu': this.menuPrincipal(ctx, p); break;
      case 'fases': this.mapaFases(ctx, p); break;
      case 'garagem': p.menus.garagem.desenhar(ctx, p, this); break;
      case 'opcoes': this.opcoes(ctx, p); break;
      case 'apagar': this.apagar(ctx, p); break;
      case 'historia': this.historia(ctx, p); break;
    }
    const m = p.menus;
    if (m.avisoTempo > 0) {
      ctx.globalAlpha = Math.min(1, m.avisoTempo * 2);
      this.aviso(ctx, m.aviso, H - 230);
      ctx.globalAlpha = 1;
    }
  }

  // ------------------------------------------------------------ peças comuns
  diamante(ctx, x, y, r) { desenharDiamante(ctx, this.e, x, y, r * 2); }

  // "◆ 340" com o diamante desenhado; alinhamento 'left', 'right' ou 'center'.
  // Devolve o centro do ícone (o HUD usa para o "+N" voar até ele).
  saldo(ctx, valor, x, y, tam, alinhamento) {
    const h = this.h;
    ctx.font = fonteCss(this.e, tam, tam >= this.e.fonte.tamanhos.subtitulo);
    const s = String(valor);
    const w = ctx.measureText(s).width, r = tam * 0.45, esp = tam * 0.28;
    const total = r * 2 + esp + w;
    const x0 = alinhamento === 'right' ? x - total : (alinhamento === 'center' ? x - total / 2 : x);
    this.diamante(ctx, x0 + r, y, r);
    h.escrever(ctx, s, x0 + r * 2 + esp, y, tam, 'left', this.e.ui.diamante.claro);
    this.centroIcone.x = x0 + r; this.centroIcone.y = y;
    return this.centroIcone;
  }

  // Saldo guardado no canto superior direito, numa pílula escura.
  // tam (opcional): tamanho do número (padrão 50; a garagem usa menor).
  saldoCanto(ctx, valor, tam = 50) {
    const k = tam / 50;
    ctx.font = fonteCss(this.e, tam, false);
    const w = ctx.measureText(String(valor)).width + tam * 1.5 + 60 * k;
    caminhoRetanguloArredondado(ctx, W - 40 * k - w, 30 * k, w, 84 * k, 42 * k);
    ctx.fillStyle = this.e.ui.painelEscuro;
    ctx.fill();
    ctx.lineWidth = 5 * k;
    ctx.strokeStyle = this.e.paleta.contorno;
    ctx.stroke();
    this.saldo(ctx, valor, W - 40 * k - w / 2, 72 * k, tam, 'center');
  }

  // Véu marrom por cima do jogo (atrás dos menus).
  veu(ctx, a) {
    ctx.globalAlpha = a;
    ctx.fillStyle = this.e.ui.cobrir;
    ctx.fillRect(0, 0, W, H);
    ctx.globalAlpha = 1;
  }

  titulo(ctx, s, y, tam, cor) {
    texto(ctx, this.e, s, W / 2, y, tam, { cor: cor || this.e.ui.textoDestaque, titulo: true });
  }

  // Texto escuro sobre painel creme.
  textoPainel(ctx, s, x, y, tam, alinhamento, cor) {
    texto(ctx, this.e, s, x, y, tam, { cor: cor || this.e.ui.textoEscuro, contorno: this.e.ui.painel, alinhamento });
  }

  // Faixa escura de ajuda no pé da tela.
  rodape(ctx, s, tam = 32) {
    const k = tam / 32;
    ctx.font = fonteCss(this.e, tam, false);
    const w = Math.min(W - 80, ctx.measureText(s).width + 80 * k);
    caminhoRetanguloArredondado(ctx, W / 2 - w / 2, H - 30 - 62 * k, w, 62 * k, 31 * k);
    ctx.fillStyle = this.e.ui.painelEscuro;
    ctx.fill();
    texto(ctx, this.e, s, W / 2, H - 30 - 31 * k, tam, { cor: this.e.ui.texto });
  }

  // "Tanque: Jabuti" numa pílula escura (só leitura; a escolha é feita na garagem).
  tanqueEmUso(ctx, p, x, y, alinhamento) {
    const f = p.f.veiculos[p.tanqueEscolhido()];
    const poder = p.poder(f.id);
    const s = this.h.texto('tanqueUso', this.t.tanqueEmUso, { nome: f.garagem ? f.garagem.nome : f.nome, poder }, f.id + poder);
    const tam = 36;
    ctx.font = fonteCss(this.e, tam, false);
    const w = ctx.measureText(s).width + 60, x0 = alinhamento === 'left' ? x : x - w / 2;
    caminhoRetanguloArredondado(ctx, x0, y - 32, w, 64, 32);
    ctx.fillStyle = this.e.ui.painelEscuro;
    ctx.fill();
    ctx.lineWidth = 4; ctx.strokeStyle = this.e.paleta.contorno; ctx.stroke();
    texto(ctx, this.e, s, x0 + w / 2, y, tam, { cor: this.e.ui.texto });
  }

  // Aviso curto numa pílula amarela.
  aviso(ctx, s, y, tam = 46) {
    const k = tam / 46;
    ctx.font = fonteCss(this.e, tam, true);
    const w = ctx.measureText(s).width + 100 * k;
    painel(ctx, this.e, W / 2 - w / 2, y - 50 * k, w, 100 * k, { cor: this.e.ui.botaoClaro, raio: 50 * k });
    this.textoPainel(ctx, s, W / 2, y, tam, 'center');
  }

  // ------------------------------------------------------------ menu principal
  menuPrincipal(ctx, p) {
    const t = this.t, m = p.menus;
    this.veu(ctx, 0.35);
    this.titulo(ctx, t.titulo, 175, 150);
    texto(ctx, this.e, t.menuPrincipalSub, W / 2, 285, 48, { cor: this.e.ui.texto });
    if (p.progresso) this.saldoCanto(ctx, p.progresso.diamantes);
    const nomes = { fases: t.menuJogarFases, garagem: t.menuGaragem, semFim: t.menuSemFim, historia: t.menuHistoria, opcoes: t.menuOpcoes, apagar: t.menuApagar };
    // espaçamento cabe até 6 botões acima do rodapé
    const passo = Math.min(116, 500 / Math.max(1, ITENS_PRINCIPAL.length - 1)), alt = Math.min(96, passo - 12);
    for (let i = 0; i < ITENS_PRINCIPAL.length; i++) {
      const item = ITENS_PRINCIPAL[i], foco = i === m.principal;
      botao(ctx, this.e, nomes[item], W / 2, 395 + i * passo, 780, alt, {
        foco, tempo: p.tempo, cor: item === 'apagar' ? (foco ? '#f7b3a1' : '#e99a85') : null
      });
    }
    this.rodape(ctx, t.ajudaMenuPrincipal);
    this.h.avisoProgresso(ctx, p);
  }

  // ------------------------------------------------------------ mapa de fases
  // Ilustração do mapa, desenhada uma vez num canvas fora da tela (espera as
  // imagens chegarem; até lá, só o céu). O mapa é dividido em REGIÕES (faixas
  // na horizontal, cada uma com um cenário de data/cenarios): céu, camadas de
  // imagem, cor dos morros e objetos de cada região, misturados nas divisas.
  ilustracaoMapa(p) {
    if (this.mapaPronto) return this.mapaPronto;
    const mf = p.f.mapaFases, cens = p.f.cenarios, L = mf.largura, e = this.e;
    const regioes = mf.regioes, t = mf.transicao;
    const regiaoEm = (x) => regioes.find((r) => x < r.ate) || regioes[regioes.length - 1];
    const deco = mf.decoracao.map((d) => {
      const cen = cens[d.cenario || regiaoEm(d.x).cenario];
      return { d, info: cen.objetos[d.objeto], im: imagem(cen.objetos[d.objeto].arquivo) };
    });
    const camadas = [];
    for (const r of regioes) for (const k of ['fundo', 'meio']) {
      const info = cens[r.cenario].camadas[r[k].imagem];
      camadas.push(imagem(info.arquivo));
    }
    if ([...camadas, ...deco.map((o) => o.im)].some((im) => !im.pronta && !im.erro)) return null;
    // começo de cada região (a primeira começa em 0)
    const inicio = regioes.map((r, i) => (i ? regioes[i - 1].ate : 0));

    this.mapaPronto = preRenderizar(L, H, (g) => {
      g.imageSmoothingQuality = 'high';
      // 1) céu + camadas de imagem de cada região, cada uma por cima da anterior,
      //    aparecendo aos poucos ao longo de "transicao" px em volta da divisa.
      regioes.forEach((r, i) => {
        const cen = cens[r.cenario];
        const reg = preRenderizar(L, H, (c) => {
          c.imageSmoothingQuality = 'high';
          c.fillStyle = r.ceu;
          c.fillRect(0, 0, L, H);
          for (const k of ['fundo', 'meio']) {
            const cf = r[k], info = cen.camadas[cf.imagem], im = imagem(info.arquivo);
            if (!im.pronta) continue;
            const w = info.largura * cf.escala, hh = info.altura * cf.escala;
            for (let x = -((((cf.deslocamento || 0) % w) + w) % w); x < L; x += w) c.drawImage(im.img, Math.round(x), cf.topo, Math.ceil(w) + 1, hh);
            if (cf.veu) {
              c.globalAlpha = cf.veu.alfa; c.fillStyle = cf.veu.cor;
              c.fillRect(0, k === 'fundo' ? 0 : cf.topo, L, k === 'fundo' ? cf.topo + hh : hh);
              c.globalAlpha = 1;
            }
          }
          if (i > 0) {
            const a = Math.max(0, inicio[i] - t / 2), b = Math.min(L, inicio[i] + t / 2);
            const gr = c.createLinearGradient(a, 0, b, 0);
            gr.addColorStop(0, 'rgba(0,0,0,0)');
            gr.addColorStop(1, 'rgba(0,0,0,1)');
            c.globalCompositeOperation = 'destination-in';
            c.fillStyle = gr;
            c.fillRect(0, 0, L, H);
            c.clearRect(0, 0, a, H);
          }
        });
        g.drawImage(reg, 0, 0);
      });
      // 2) morros por código, com contorno marrom; a cor muda de região para região
      mf.morros.forEach((m, i) => {
        const gr = g.createLinearGradient(0, 0, L, 0);
        regioes.forEach((r, k) => {
          const cor = r.morros[i];
          if (k > 0) gr.addColorStop(Math.min(1, Math.max(0, (inicio[k] + t / 2) / L)), cor);
          if (k < regioes.length - 1) gr.addColorStop(Math.min(1, Math.max(0, (r.ate - t / 2) / L)), cor);
          else gr.addColorStop(1, cor);
          if (k === 0) gr.addColorStop(0, cor);
        });
        g.beginPath();
        g.moveTo(-10, H + 10);
        for (let x = -10; x <= L + 10; x += 10) {
          const y = m.y + Math.sin(x / m.onda + i * 1.7) * m.amplitude + Math.sin(x / (m.onda * 0.37) + i) * m.amplitude * 0.3;
          g.lineTo(x, y);
        }
        g.lineTo(L + 10, H + 10);
        g.closePath();
        g.fillStyle = gr;
        g.fill();
        g.lineWidth = mf.contornoMorros;
        g.lineJoin = 'round';
        g.strokeStyle = e.paleta.contorno;
        g.stroke();
      });
      // 3) objetos das folhas, de trás (y menor) para a frente
      deco.sort((a, b) => a.d.y - b.d.y).forEach(({ d, info, im }) => {
        if (!im.pronta) return;
        const w = info.largura * d.escala, hh = info.altura * d.escala;
        g.save();
        if (d.espelhar) { g.translate(d.x * 2, 0); g.scale(-1, 1); }
        g.drawImage(im.img, d.x - info.peX * w, d.y - hh, w, hh);
        g.restore();
      });
    });
    return this.mapaPronto;
  }

  mapaFases(ctx, p) {
    const t = this.t, m = p.menus, pr = p.progresso, e = this.e;
    const mf = p.f.mapaFases, ordem = p.f.ordemFases;
    const sel = Math.max(0, Math.min(m.fase, ordem.length - 1));
    const pos = (i) => mf.marcadores[ordem[i]];
    // rolagem: acompanha a fase escolhida, sem passar das bordas
    const alvo = Math.max(0, Math.min(mf.largura - W, pos(sel).x - W / 2));
    this.rolagem = this.rolagem === null ? alvo : this.rolagem + (alvo - this.rolagem) * 0.18;
    const ox = -Math.round(this.rolagem);

    const ilu = this.ilustracaoMapa(p);
    if (ilu) ctx.drawImage(ilu, ox, 0);
    else { ctx.fillStyle = e.paleta.ceuTopo; ctx.fillRect(0, 0, W, H); }

    // caminho tracejado: de cada marcador ao próximo (apagado se o próximo está bloqueado)
    const cm = mf.caminho;
    ctx.lineCap = 'round';
    for (let i = 0; i + 1 < ordem.length; i++) {
      const a = pos(i), b = pos(i + 1);
      const liberado = !pr || pr.liberada(ordem[i + 1]);
      const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2 + cm.curva * (i % 2 ? -1 : 1);
      const tracar = () => { ctx.beginPath(); ctx.moveTo(a.x + ox, a.y); ctx.quadraticCurveTo(mx + ox, my, b.x + ox, b.y); };
      ctx.setLineDash([cm.traco, cm.espaco]);
      tracar();
      ctx.lineWidth = cm.largura + 10;
      ctx.strokeStyle = e.paleta.contorno;
      ctx.stroke();
      tracar();
      ctx.lineWidth = cm.largura;
      ctx.strokeStyle = liberado ? cm.cor : cm.corBloqueado;
      ctx.stroke();
    }
    ctx.setLineDash([]);

    // marcadores
    for (let i = 0; i < ordem.length; i++) {
      const x = pos(i).x + ox;
      if (x > -200 && x < W + 200) this.marcador(ctx, p, i, x, pos(i).y, i === sel);
    }

    // cabeçalho, setas de rolagem e painel da fase escolhida
    const tam = 64;
    ctx.font = fonteCss(e, tam, true);
    const tw = ctx.measureText(t.escolhaFase).width + 90;
    painel(ctx, e, 40, 30, tw, 96, { cor: e.ui.botao, sombra: e.ui.botaoSombra, raio: 48 });
    texto(ctx, e, t.escolhaFase, 40 + tw / 2, 76, tam, { titulo: true });
    this.tanqueEmUso(ctx, p, 40 + tw + 30, 78, 'left');
    if (pr) this.saldoCanto(ctx, pr.diamantes);
    if (this.rolagem > 4) texto(ctx, e, '◀', 50, 600, 80, { cor: e.ui.textoDestaque });
    if (this.rolagem < mf.largura - W - 4) texto(ctx, e, '▶', W - 50, 600, 80, { cor: e.ui.textoDestaque });
    this.infoFase(ctx, p, sel);
    this.rodape(ctx, t.ajudaFases);
    this.h.avisoProgresso(ctx, p);
  }

  // Marcador redondo: bloqueada (cadeado), liberada (amarelo) ou concluída
  // (verde, com estrelas). Fase com chefe: maior e com coroa.
  marcador(ctx, p, i, x, y, foco) {
    const e = this.e, mf = p.f.mapaFases, pr = p.progresso, t = this.t;
    const id = p.f.ordemFases[i], fase = p.f.fases[id];
    const liberada = !pr || pr.liberada(id), reg = pr ? pr.registro(id) : null;
    const concluida = !!(reg && reg.concluida);
    const chefe = fase.ondas.length && fase.ondas[fase.ondas.length - 1].chefe;
    let r = mf.raioMarcador * (chefe ? 1.12 : 1);
    if (foco) {
      r *= 1.1 + 0.03 * Math.sin(p.tempo * 6);
      caminhoCirculo(ctx, x, y, r + 20); ctx.fillStyle = e.ui.focoBrilho; ctx.fill();
      caminhoCirculo(ctx, x, y, r + 11); ctx.fillStyle = e.ui.foco; ctx.fill();
    }
    const cor = !liberada ? mf.cores.bloqueada : (concluida ? mf.cores.concluida : mf.cores.liberada);
    forma(ctx, () => caminhoCirculo(ctx, x, y, r), {
      cor, sombra: 'rgba(78,48,32,0.35)', deslocamento: r * 0.16,
      contorno: e.paleta.contorno, espessura: espessuraContorno(e, r * 2)
    });
    if (liberada) texto(ctx, e, String(i + 1), x, y + 2, r * 1.05, { titulo: true });
    else this.cadeado(ctx, x, y, r * 0.5);
    if (chefe) this.coroa(ctx, x, y - r - 4, r * 0.5, mf.cores.chefe);
    if (concluida) {
      const n = reg.estrelas || 0;
      for (let k = 0; k < 3; k++) estrela(ctx, e, x + (k - 1) * r * 0.72, y + r + 14 + (k === 1 ? 8 : 0), r * 0.32, k < n);
    }
    const ny = y + r + (concluida ? 70 : 38);
    texto(ctx, e, this.h.texto('mNum' + i, t.faseNumero, { n: i + 1 }, i), x, ny, 32, { cor: liberada ? e.ui.texto : e.ui.textoApagado });
  }

  cadeado(ctx, x, y, s) {
    const e = this.e;
    ctx.beginPath();
    ctx.arc(x, y - s * 0.3, s * 0.5, Math.PI, 0);
    ctx.lineWidth = s * 0.3;
    ctx.strokeStyle = e.paleta.contorno;
    ctx.stroke();
    forma(ctx, () => caminhoRetanguloArredondado(ctx, x - s * 0.8, y - s * 0.35, s * 1.6, s * 1.2, s * 0.25), {
      cor: '#8e8070', contorno: e.paleta.contorno, espessura: 4
    });
    caminhoCirculo(ctx, x, y + s * 0.2, s * 0.18);
    ctx.fillStyle = e.paleta.contorno;
    ctx.fill();
  }

  coroa(ctx, x, y, s, cor) {
    const e = this.e;
    const pts = [x - s, y, x - s, y - s * 0.8, x - s * 0.5, y - s * 0.35, x, y - s, x + s * 0.5, y - s * 0.35, x + s, y - s * 0.8, x + s, y];
    forma(ctx, () => {
      ctx.beginPath(); ctx.moveTo(pts[0], pts[1]);
      for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]);
      ctx.closePath();
    }, { cor, sombra: '#93331f', deslocamento: s * 0.15, contorno: e.paleta.contorno, espessura: 4 });
  }

  // Painel embaixo com os detalhes da fase escolhida.
  infoFase(ctx, p, i) {
    const e = this.e, t = this.t, h = this.h, pr = p.progresso;
    const id = p.f.ordemFases[i], fase = p.f.fases[id];
    const liberada = !pr || pr.liberada(id), reg = pr ? pr.registro(id) : null;
    const w = 1300, x = W / 2 - w / 2, y = 852, hh = 124;
    painel(ctx, e, x, y, w, hh, { raio: 40 });
    const nome = h.texto('infoNome' + i, '{f}  •  {nome}', { f: h.texto('mNum' + i, t.faseNumero, { n: i + 1 }, i), nome: fase.nome }, id);
    this.textoPainel(ctx, nome, x + 44, y + 42, 46, 'left');
    let linha;
    if (!liberada) linha = t.faseBloqueadaDica;
    else {
      const rec = reg && reg.melhorPontos ? h.texto('rec' + i, t.melhorPontuacao, { n: reg.melhorPontos }, reg.melhorPontos) : t.semRecorde;
      const chefe = fase.ondas.length && fase.ondas[fase.ondas.length - 1].chefe;
      linha = chefe ? h.texto('lin' + i, '{r}  •  {c}', { r: rec, c: h.texto('ch' + i, t.faseChefe, { nome: p.f.chefes[chefe].nome }, chefe) }, rec) : rec;
    }
    this.textoPainel(ctx, linha, x + 44, y + 92, 32, 'left', liberada ? null : e.ui.perigo);
    // Poder recomendado (verde: seu Poder alcança; amarelo: perto; vermelho: abaixo)
    // e prêmio da fase (cheio na primeira vitória; repetida paga menos).
    if (liberada && fase.poderRecomendado) {
      const cp = p.f.garagem.poder, faixa = p.faixaPoderFase(fase), cor = cp.cores[faixa];
      const s = h.texto('poderRec' + i, t.fasePoderRecomendado, { n: fase.poderRecomendado }, fase.poderRecomendado);
      const xr = x + w - 40;
      ctx.font = fonteCss(e, 30, false);
      const ws = ctx.measureText(s).width;
      caminhoRetanguloArredondado(ctx, xr - ws - 70, y + 16, ws + 70, 50, 25);
      ctx.fillStyle = cor; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = e.paleta.contorno; ctx.stroke();
      caminhoCirculo(ctx, xr - ws - 40, y + 41, 11);
      ctx.fillStyle = '#ffffff'; ctx.fill();
      texto(ctx, e, s, xr - 18, y + 41, 30, { cor: '#ffffff', alinhamento: 'right' });
    }
    if (liberada && fase.recompensa && fase.recompensa.diamantes) {
      const rep = pr && pr.concluida(id);
      const valor = rep ? Math.round(fase.recompensa.diamantes * (fase.recompensa.repetida ?? p.f.ajustes.progresso.bonusRepetido)) : fase.recompensa.diamantes;
      this.textoPainel(ctx, rep ? t.faseRecompensaRepetida : t.faseRecompensa, x + w - 150, y + 94, 28, 'right');
      this.saldo(ctx, valor, x + w - 135, y + 94, 36, 'left');
    }
  }

  // ------------------------------------------------------------ opções
  opcoes(ctx, p) {
    const t = this.t, m = p.menus;
    this.veu(ctx, 0.45);
    this.titulo(ctx, t.menuOpcoes, 120, 110);
    painel(ctx, this.e, W / 2 - 720, 215, 1440, 740, {});
    const nomes = { musica: t.menuMusica, efeitos: t.menuEfeitos, vozes: t.menuVozes, legendas: t.menuLegendas,
      apresentacaoChefe: t.menuApresentacao, voltar: t.voltar };
    const valores = {
      legendas: (v) => (v ? t.legendasLigadas : t.legendasDesligadas),
      apresentacaoChefe: (v) => (v === 'sempre' ? t.apresentacaoSempre : t.apresentacaoPrimeira)
    };
    for (let i = 0; i < ITENS_OPCOES.length; i++) {
      const item = ITENS_OPCOES[i], y = 290 + i * 116, sel = i === m.opcoes;
      if (item === 'voltar') botao(ctx, this.e, nomes[item], W / 2, y + 10, 520, 96, { foco: sel, tempo: p.tempo });
      else if (valores[item]) this.linhaEscolha(ctx, p, nomes[item], valores[item](p.opcaoHistoria(item)), y, sel);
      else this.h.linhaVolume(ctx, p, item, nomes[item], y, sel);
    }
    this.rodape(ctx, t.ajudaOpcoesNovas);
  }

  // Linha de escolha das Opções (legendas, apresentação): nome à esquerda, valor à direita com ◀ ▶.
  linhaEscolha(ctx, p, nome, valor, y, sel) {
    const e = this.e, u = e.ui, x = W / 2 - 640, w = 1280, h = 104;
    if (sel) {
      caminhoRetanguloArredondado(ctx, x - 12, y - h / 2 - 12, w + 24, h + 24, e.raios.botao + 12);
      ctx.fillStyle = u.focoBrilho; ctx.fill();
      caminhoRetanguloArredondado(ctx, x - 6, y - h / 2 - 6, w + 12, h + 12, e.raios.botao + 6);
      ctx.fillStyle = u.foco; ctx.fill();
    }
    painel(ctx, e, x, y - h / 2, w, h, { cor: sel ? u.botaoClaro : '#f1e2c4', raio: e.raios.botao });
    this.textoPainel(ctx, nome, x + 40, y, 46, 'left');
    const cx = x + w - 300;
    caminhoRetanguloArredondado(ctx, cx - 220, y - 30, 440, 60, 30);
    ctx.fillStyle = sel ? u.botaoSombra : u.sucesso;
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = e.paleta.contorno;
    ctx.stroke();
    texto(ctx, e, valor, cx, y, 38, { cor: '#ffffff', titulo: true });
    if (sel) {
      texto(ctx, e, '◀', cx - 252, y, 44, { cor: u.textoDestaque });
      texto(ctx, e, '▶', cx + 252, y, 44, { cor: u.textoDestaque });
    }
  }

  // ------------------------------------------------------------ história
  // Lista simples das cenas (data/historia/): liberadas com o título; as outras bloqueadas.
  historia(ctx, p) {
    const t = this.t, m = p.menus, h = p.f.historia, e = this.e;
    this.veu(ctx, 0.45);
    this.titulo(ctx, t.historiaTitulo, 150, 120);
    const n = h.ordem.length, passo = Math.min(130, 560 / Math.max(1, n - 1));
    for (let i = 0; i < n; i++) {
      const id = h.ordem[i], livre = m.cenaLiberada(p, id);
      botao(ctx, e, livre ? h.cenas[id].titulo : '🔒  ' + t.historiaBloqueada, W / 2, 330 + i * passo, 900, Math.min(104, passo - 18), {
        foco: i === m.historia, ativo: livre, tempo: p.tempo
      });
    }
    if (m.avisoTempo > 0) this.aviso(ctx, m.aviso, 930, 40);
    this.rodape(ctx, t.ajudaHistoria);
  }

  // ------------------------------------------------------------ apagar progresso
  apagar(ctx, p) {
    const t = this.t, a = p.menus.apagar, e = this.e;
    this.veu(ctx, 0.6);
    const titulo = a.etapa === 1 ? t.apagarPergunta1 : t.apagarPergunta2;
    const detalhe = a.etapa === 1 ? t.apagarDetalhe1 : t.apagarDetalhe2;
    painel(ctx, e, W / 2 - 760, 230, 1520, 560, {});
    texto(ctx, e, titulo, W / 2, 340, 84, { cor: e.ui.perigo, titulo: true });
    this.textoPainel(ctx, detalhe, W / 2, 450, 42, 'center');
    const ops = a.etapa === 1 ? [t.nao, t.simApagar] : [t.cancelar, t.apagarTudo];
    for (let i = 0; i < 2; i++) {
      const foco = (i === 1) === a.sim;
      botao(ctx, e, ops[i], W / 2 + (i === 0 ? -340 : 340), 640, 560, 120, {
        foco, tempo: p.tempo, cor: i === 1 ? (foco ? '#f7866d' : '#e0533a') : null
      });
    }
    this.rodape(ctx, t.ajudaApagar);
  }

  // ------------------------------------------------------------ resultado
  // Resultado no fim da partida (desenhado por cima do jogo).
  resultado(ctx, p) {
    const h = this.h, t = this.t, r = p.resultado, e = this.e;
    if (!r) return;
    const k = Math.min(1, p.tempoFim * 1.2);
    this.veu(ctx, 0.55 * k);
    ctx.globalAlpha = k;
    const venceu = r.venceu, comEstrelas = venceu && p.fase;
    painel(ctx, e, W / 2 - 720, 215, 1440, 590, {});
    // faixa do título por cima do painel
    painel(ctx, e, W / 2 - 520, 110, 1040, 160, {
      cor: venceu ? e.ui.sucesso : e.ui.perigo, sombra: venceu ? '#467a28' : '#93331f', raio: 50
    });
    texto(ctx, e, venceu ? t.vitoria : t.fimDeJogo, W / 2, 186, 120, { titulo: true });
    const sub = p.fase ? h.texto('resFase', t.resultadoFase, { nome: p.fase.nome }, p.fase.id)
      : h.texto('resSemFim', t.resultadoSemFim, { n: p.ondas.numero }, p.ondas.numero);
    this.textoPainel(ctx, sub, W / 2, 315, 44, 'center');
    let y = 315;
    if (comEstrelas) {
      // estrelas aparecem uma a uma
      for (let i = 0; i < 3; i++) {
        const u = Math.max(0, Math.min(1, (p.tempoFim - 0.4 - i * 0.25) * 4));
        const s = 54 * (u < 1 ? 0.6 + u * 0.6 : 1);
        estrela(ctx, e, W / 2 + (i - 1) * 150, 410 - (i === 1 ? 14 : 0), s, i < r.estrelas && u > 0.5);
      }
      y = 410;
    }
    y += 105;
    this.textoPainel(ctx, h.texto('resPts', t.resultadoPontos, { n: r.pontos }, r.pontos), W / 2, y, 64, 'center');
    if (r.recorde) {
      ctx.save(); ctx.translate(W / 2 + 480, y - 10); ctx.rotate(-0.12);
      painel(ctx, e, -160, -38, 320, 76, { cor: e.ui.textoDestaque, raio: 38 });
      this.textoPainel(ctx, t.novoRecorde, 0, 0, 34, 'center');
      ctx.restore();
    }
    y += 85;
    this.textoPainel(ctx, t.resultadoDiamantes, W / 2 - 40, y, 48, 'right');
    this.saldo(ctx, '+' + r.diamantes, W / 2 - 10, y, 54, 'left');
    if (r.bonus) {
      const s = r.bonusRepetido ? t.resultadoBonusRepetido : t.resultadoBonus;
      this.textoPainel(ctx, h.texto(r.bonusRepetido ? 'resBonusR' : 'resBonus', s, { n: r.bonus }, r.bonus), W / 2 + 230, y, 32, 'left');
    }
    y += 70;
    this.textoPainel(ctx, t.resultadoSaldo, W / 2 - 40, y, 38, 'right');
    this.saldo(ctx, r.saldo, W / 2 - 10, y, 42, 'left');
    if (r.dicaGaragem) {
      // derrota com Poder abaixo do recomendado: "Melhore seu tanque na garagem"
      this.aviso(ctx, t.dicaGaragemPoder, 690, 40);
      const d = r.dicaGaragem, cor = p.f.garagem.poder.cores.abaixo;
      this.textoPainel(ctx, h.texto('resPoder', t.dicaGaragemPoderNumeros, d, d.poder * 1000 + d.recomendado), W / 2, 765, 32, 'center', cor);
    }
    if (r.novaLiberada) {
      ctx.globalAlpha = k * (0.75 + 0.25 * Math.sin(p.tempo * 5));
      this.aviso(ctx, h.texto('resLib', t.faseNovaLiberada, { nome: p.f.fases[r.novaLiberada].nome }, r.novaLiberada), 742);
      ctx.globalAlpha = k;
    }
    // Botões (aparecem depois de um instante, para ninguém pular sem querer).
    if (p.tempoFim > p.f.ajustes.hud.tempoAntesResultado) {
      const nomes = { proxima: t.proximaFase, denovo: t.jogarDeNovo, garagem: t.irGaragem, menu: t.irMenu };
      const n = r.opcoes.length, bw = n > 3 ? 410 : 500, gap = n > 3 ? 34 : 50, x0 = W / 2 - (n * bw + (n - 1) * gap) / 2;
      for (let i = 0; i < n; i++) {
        botao(ctx, e, nomes[r.opcoes[i]], x0 + i * (bw + gap) + bw / 2, 950, bw, 112, { foco: i === r.indice, tempo: p.tempo });
      }
    }
    ctx.globalAlpha = 1;
    h.avisoProgresso(ctx, p);
  }
}
