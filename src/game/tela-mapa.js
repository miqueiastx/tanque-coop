// ============================================================================
// MAPA DE FASES (tela "Escolha a fase"): ilustração que atravessa regiões, caminho
// tracejado e marcadores. Regiões, marcadores e cores: data/mapa-fases.js. Botões,
// dicas e pílula: componentes de src/engine/ui/ (data/ui.js).
// ============================================================================
import {
  diamante as desenharDiamante, fonteCss, texto, estrela, forma,
  caminhoCirculo, caminhoRetanguloArredondado, preRenderizar, espessuraContorno
} from '../engine/desenho.js';
import { imagem } from '../engine/imagens.js';
import { desenharBotaoControle } from '../engine/ui/icones.js';

const W = 1920, H = 1080;

export class TelaMapa {
  constructor(hud) {
    this.h = hud;
    this.t = hud.t;
    this.cores = hud.cores;
    this.e = hud.estilo;
    this.centroIcone = { x: 0, y: 0 };
    this.mapaPronto = null;    // ilustração do mapa de fases (canvas), feita uma vez
    this.rolagem = null;       // rolagem horizontal do mapa de fases (px)
  }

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

  // Véu marrom por cima do jogo (atrás dos menus).
  veu(ctx, a) {
    ctx.globalAlpha = a;
    ctx.fillStyle = this.e.ui.cobrir;
    ctx.fillRect(0, 0, W, H);
    ctx.globalAlpha = 1;
  }

  // Texto escuro sobre painel creme.
  textoPainel(ctx, s, x, y, tam, alinhamento, cor) {
    texto(ctx, this.e, s, x, y, tam, { cor: cor || this.e.ui.textoEscuro, contorno: this.e.ui.painel, alinhamento });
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

    const k = this.ui.k;   // v0.18.1: na resolução da tela (antes sempre 1920x1080: 2,25x mais memória no leve)
    this.mapaPronto = preRenderizar(L * k, H * k, (g) => {
      g.scale(k, k);
      g.imageSmoothingQuality = 'high';
      // 1) céu + camadas de imagem de cada região, cada uma por cima da anterior,
      //    aparecendo aos poucos ao longo de "transicao" px em volta da divisa.
      regioes.forEach((r, i) => {
        const cen = cens[r.cenario];
        const reg = preRenderizar(L * k, H * k, (c) => {
          c.scale(k, k);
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
        g.drawImage(reg, 0, 0, L, H);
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

  // Ilustração + caminho tracejado (refeito só quando uma fase é liberada). O trecho até uma
  // fase bloqueada fica apagado.
  mapaComCaminho(p) {
    const mf = p.f.mapaFases, ordem = p.f.ordemFases, pr = p.progresso, e = this.e;
    const chave = ordem.map((id) => (!pr || pr.liberada(id) ? 1 : 0)).join('');
    if (this.caminhoPronto && this.chaveCaminho === chave) return this.caminhoPronto;
    const ilu = this.ilustracaoMapa(p);
    if (!ilu) return null;
    this.chaveCaminho = chave;
    const k = this.ui.k;
    return (this.caminhoPronto = preRenderizar(mf.largura * k, H * k, (g) => {
      g.scale(k, k);
      g.drawImage(ilu, 0, 0, mf.largura, H);
      const cm = mf.caminho;
      g.lineCap = 'round';
      g.setLineDash([cm.traco, cm.espaco]);
      for (let i = 0; i + 1 < ordem.length; i++) {
        const a = mf.marcadores[ordem[i]], b = mf.marcadores[ordem[i + 1]];
        g.beginPath(); g.moveTo(a.x, a.y);
        g.quadraticCurveTo((a.x + b.x) / 2, (a.y + b.y) / 2 + cm.curva * (i % 2 ? -1 : 1), b.x, b.y);
        g.lineWidth = cm.largura + 10; g.strokeStyle = e.paleta.contorno; g.stroke();
        g.lineWidth = cm.largura; g.strokeStyle = chave[i + 1] === '1' ? cm.cor : cm.corBloqueado; g.stroke();
      }
    }, true));
  }

  mapaFases(ctx, p) {
    const t = this.t, m = p.menus, pr = p.progresso, e = this.e, ui = this.ui, mg = this.u.margem;
    const mf = p.f.mapaFases, ordem = p.f.ordemFases;
    const sel = Math.max(0, Math.min(m.fase, ordem.length - 1));
    const pos = (i) => mf.marcadores[ordem[i]];
    // rolagem: acompanha a fase escolhida, sem passar das bordas
    const alvo = Math.max(0, Math.min(mf.largura - W, pos(sel).x - W / 2));
    this.rolagem = this.rolagem === null ? alvo : this.rolagem + (alvo - this.rolagem) * 0.18;
    const ox = -Math.round(this.rolagem);

    const ilu = this.mapaComCaminho(p);
    if (ilu) ctx.drawImage(ilu, ox, 0, mf.largura, H);
    else { ctx.fillStyle = e.paleta.ceuTopo; ctx.fillRect(0, 0, W, H); }

    for (let i = 0; i < ordem.length; i++) {
      const x = pos(i).x + ox;
      if (x > -200 && x < W + 200) this.marcador(ctx, p, i, x, pos(i).y, i === sel);
    }

    // cabeçalho, setas de rolagem e painel da fase escolhida
    const tam = 56, tw = ui.largura(t.escolhaFase, tam) + tam * 1.5;
    ui.faixa(ctx, t.escolhaFase, mg.x + tw / 2, mg.y + 46, tam, 'amarelo');
    if (pr) ui.pilula(ctx, pr.diamantes, W - mg.x, mg.y + this.u.pilula.altura / 2);
    if (this.rolagem > 4) ui.icone(ctx, 'voltar', mg.x + 30, 600, 36);
    if (this.rolagem < mf.largura - W - 4) ui.icone(ctx, 'proximo', W - mg.x - 30, 600, 36);
    this.infoFase(ctx, p, sel);
    const idSel = ordem[sel], comBonus = !!(p.f.bonusDaFase[idSel] && (!pr || pr.bonusLiberado(idSel)));
    ui.dicas(ctx, comBonus ? [['A', t.dicas.jogar], ['Y', t.dicas.bonus], ['X', t.dicas.semFim], ['B', t.dicas.voltar]]
      : [['A', t.dicas.jogar], ['X', t.dicas.semFim], ['B', t.dicas.voltar]], W);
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
    const r = mf.raioMarcador * (chefe ? 1.12 : 1);
    let esc = 1;
    if (foco) {
      esc = 1.1 + 0.03 * Math.sin(p.tempo * 6);
      const t0 = this.ui.tempoFoco('fase-' + i), pu = this.u.foco.pulinho;
      if (t0 < pu.duracao) y -= Math.sin(t0 / pu.duracao * Math.PI) * pu.altura;
      this.ui.colar(ctx, this.pecaMarcador(i, r, 'foco', (g, x, y) => {
        caminhoCirculo(g, x, y, r + 17); g.fillStyle = this.u.foco.cor; g.fill(); g.lineWidth = 5; g.strokeStyle = e.paleta.contorno; g.stroke();
        caminhoCirculo(g, x, y, r + 8); g.fillStyle = '#ffffff'; g.fill();
      }), x - 200, y - 200, esc);
    }
    const estrelas = concluida ? reg.estrelas || 0 : 0;
    // v0.14.0: selo da fase bônus ao lado (cadeado até as 3 estrelas)
    const bonus = p.f.bonusDaFase[id] ? (estrelas >= 3 ? 2 : 1) : 0;
    this.ui.colar(ctx, this.pecaMarcador(i, r, (liberada ? 1 : 0) + '|' + concluida + '|' + estrelas + '|' + bonus, (g, x, y) => this.pintarMarcador(g, p, i, x, y, r, liberada, concluida, estrelas, chefe, bonus)), x - 200, y - 200, esc);
  }
  pecaMarcador(i, r, estado, pintar) { return this.ui.peca('fase' + i + '|' + r + '|' + estado, 400, 400, 0, (g) => pintar(g, 200, 200)); }

  pintarMarcador(ctx, p, i, x, y, r, liberada, concluida, n, chefe, bonus) {
    const e = this.e, mf = p.f.mapaFases, t = this.t;
    const cor = !liberada ? mf.cores.bloqueada : (concluida ? mf.cores.concluida : mf.cores.liberada);
    forma(ctx, () => caminhoCirculo(ctx, x, y, r), {
      cor, sombra: 'rgba(78,48,32,0.35)', deslocamento: r * 0.16,
      contorno: e.paleta.contorno, espessura: espessuraContorno(e, r * 2)
    });
    if (liberada) texto(ctx, e, String(i + 1), x, y + 2, r * 1.05, { titulo: true });
    else this.cadeado(ctx, x, y, r * 0.5);
    if (chefe) this.coroa(ctx, x, y - r - 4, r * 0.5, mf.cores.chefe);
    if (concluida) {
      for (let k = 0; k < 3; k++) estrela(ctx, e, x + (k - 1) * r * 0.72, y + r + 14 + (k === 1 ? 8 : 0), r * 0.32, k < n);
    }
    if (bonus && liberada) this.seloBonus(ctx, x + r * 1.55, y - r * 0.55, r * 0.46, bonus === 2);
    const ny = y + r + (concluida ? 70 : 38);
    texto(ctx, e, this.h.texto('mNum' + i, t.faseNumero, { n: i + 1 }, i), x, ny, 32, { cor: liberada ? e.ui.texto : e.ui.textoApagado });
  }

  // Selo redondo da fase bônus "Defenda a Base": forte laranja (liberada) ou cinza com cadeado.
  seloBonus(ctx, x, y, s, livre) {
    const e = this.e;
    forma(ctx, () => caminhoCirculo(ctx, x, y, s), {
      cor: livre ? '#ff9b2e' : '#a89a8a', sombra: 'rgba(78,48,32,0.35)', deslocamento: s * 0.16,
      contorno: e.paleta.contorno, espessura: espessuraContorno(e, s * 2)
    });
    this.ui.iconeContornado(ctx, 'forte', x, y + s * 0.05, s * 0.58, livre ? '#fff6dc' : '#ded4c6', 3);
    if (!livre) this.cadeado(ctx, x + s * 0.72, y + s * 0.62, s * 0.42);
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

  // Painel embaixo com a fase escolhida: nome, recorde, chefe, Poder e prêmio (uma peça pronta).
  infoFase(ctx, p, i) {
    const e = this.e, t = this.t, h = this.h, pr = p.progresso, ui = this.ui, K = e.paleta.contorno;
    const id = p.f.ordemFases[i], fase = p.f.fases[id];
    const liberada = !pr || pr.liberada(id), reg = pr ? pr.registro(id) : null;
    const pontos = reg && reg.melhorPontos ? reg.melhorPontos : 0, rep = !!(pr && pr.concluida(id));
    const faixa = liberada && fase.poderRecomendado ? p.faixaPoderFase(fase) : '';
    // v0.14.0: + os 3 critérios das estrelas (marcados os já conseguidos) e a linha da fase bônus
    const metas = pr ? pr.metas(id) : [false, false, false], crit = p.f.ajustes.progresso.estrelas;
    const temBonus = !!p.f.bonusDaFase[id], bonusLivre = temBonus && (!pr || pr.bonusLiberado(id));
    const recBonus = temBonus && pr ? pr.recordeBonus(id).melhor : 0;
    const w = 1240, hh = liberada ? (temBonus ? 268 : 212) : 128, x = W / 2 - w / 2, y = 952 - hh;
    ui.painel(ctx, x, y, w, hh, liberada ? 'creme' : 'vermelho');
    ui.colar(ctx, ui.peca('info|' + id + '|' + liberada + '|' + pontos + '|' + rep + '|' + faixa + '|' + metas.join() + '|' + bonusLivre + '|' + recBonus, w, hh, 0, (g) => {
      const esc = (s, a, b, tam, al) => ui.escrita(g, s, a, b, tam, K, null, al);
      esc(fase.nome, 44, 40, 46, 'left');
      if (!liberada) { ui.iconeContornado(g, 'cadeado', 66, 86, 20, '#fff', 3); esc(t.faseBloqueadaDica, 104, 88, 34, 'left'); return; }
      let px = 44;
      const chefe = fase.ondas.length && fase.ondas[fase.ondas.length - 1].chefe;
      if (chefe) { ui.iconeContornado(g, 'chefe', 64, 86, 19, '#ffb59c', 3); const nome = p.f.chefes[chefe].nome; esc(nome, 98, 88, 32, 'left'); px = 98 + ui.largura(nome, 32) + 44; }
      ui.iconeContornado(g, 'estrela', px + 18, 86, 18, '#ffd91f', 3); esc(pontos ? h.texto('rec' + i, t.pontos, { n: pontos }, pontos) : t.semRecorde, px + 50, 88, 32, 'left');
      // Poder recomendado (verde: alcança; amarelo: perto; vermelho: abaixo) e prêmio da fase
      if (faixa) {
        const s = h.texto('poderRec' + i, t.garagemPoder, { n: fase.poderRecomendado }, fase.poderRecomendado), ws = ui.largura(s, 32) + 84;
        caminhoRetanguloArredondado(g, w - 40 - ws, 14, ws, 48, 24);
        g.fillStyle = p.f.garagem.poder.cores[faixa]; g.fill(); g.lineWidth = 5; g.strokeStyle = K; g.stroke();
        ui.iconeContornado(g, 'raio', w - 40 - ws + 34, 38, 15, '#fff', 3);
        ui.escrita(g, s, w - 64, 40, 32, '#fff', K, 'right');
      }
      if (fase.recompensa && fase.recompensa.diamantes) {
        const valor = rep ? Math.round(fase.recompensa.diamantes * (fase.recompensa.repetida ?? p.f.ajustes.progresso.bonusRepetido)) : fase.recompensa.diamantes;
        const s = '+' + valor, lw = ui.largura(s, 36);
        esc(s, w - 48, 90, 36, 'right');
        desenharDiamante(g, e, w - 48 - lw - 30, 88, 36);
      }
      // critérios das estrelas: estrela cheia + ícone colorido = já conseguido
      const cw = (w - 88) / crit.length, corFalta = ui.u.resultado.criterios.corFalta;
      const { linhas, tam } = ui.emDuasLinhas(crit.map((c) => c.texto), cw - 100, 34);
      crit.forEach((c, k) => {
        const cx = 44 + k * cw, ok = !!metas[k];
        estrela(g, e, cx + 22, 156, 22, ok);
        ui.iconeContornado(g, c.icone, cx + 66, 156, 19, ok ? '#ffffff' : '#d8cfc2', 3);
        linhas[k].forEach((s, n, l) => ui.escrita(g, s, cx + 98, 158 + (n - (l.length - 1) / 2) * 35, tam, ok ? K : corFalta, null, 'left'));
      });
      if (temBonus) {
        g.globalAlpha = 0.25; g.fillStyle = K; g.fillRect(40, 204, w - 80, 3); g.globalAlpha = 1;
        this.seloBonus(g, 70, 234, 22, bonusLivre);
        if (bonusLivre) {
          ui.escrita(g, t.bonusLivre, 106, 236, 32, K, null, 'left');
          const bw = ui.largura(t.bonusLivre, 32);
          desenharBotaoControle(g, 'Y', 106 + bw + 34, 234, 20, ui.u.botoesControle, K, (c, l, a, b2, tt) => ui.escrita(c, l, a, b2, tt, '#fff', null));
          if (recBonus) {
            const s = '+' + recBonus, lw = ui.largura(s, 30);
            ui.escrita(g, h.texto('recB' + i, t.bonusRecorde, { n: '' }, 0), w - 92 - lw, 236, 28, '#7a6a58', null, 'right');
            ui.escrita(g, s, w - 48, 236, 30, K, null, 'right');
            desenharDiamante(g, e, w - 48 - lw - 22, 234, 28);
          }
        } else ui.escrita(g, t.bonusBloqueado, 106, 236, 30, '#7a6a58', null, 'left');
      }
    }), x, y);
  }
}
