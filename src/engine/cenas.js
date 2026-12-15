// ============================================================================
// CENAS (motor) — reproduz uma cena da história em "quadrinho animado":
// quadros em tela cheia com faixas de cinema, câmera lenta em cada quadro (zoom
// e deslizamento de um ponto inicial a um final), dissolve entre quadros, fala
// de cada quadro (arquivo de voz) com legenda numa faixa embaixo e o retrato de quem fala.
//
// O quadro avança sozinho quando a fala termina (mais um respiro) ou depois da
// duração mínima, o que vier por último. Toque curto em A = próximo quadro;
// segurar A ou Menu = pular a cena inteira (com indicação na tela).
//
// Tudo vem de fichas: a cena (data/historia/<id>.js), os personagens, os tempos
// e tamanhos (data/historia/reproducao.js), os arquivos processados
// (data/historia/arquivos.js) e os textos (data/textos.js). O motor não conhece
// nenhuma cena.
// ============================================================================
import { texto, fonteCss, caminhoRetanguloArredondado, caminhoCirculo } from './desenho.js';
import { imagem } from './imagens.js';

const suave = (k) => 0.5 - 0.5 * Math.cos(Math.PI * Math.min(1, Math.max(0, k)));
const misturar = (a, b, k) => a + (b - a) * k;

export class ReprodutorCena {
  // cena = ficha; rec = { arquivos, personagens, cfg, textos, estilo, sons, legendas, W, H }
  constructor(cena, rec) {
    this.cena = cena;
    this.r = rec;
    this.cfg = rec.cfg;
    this.estado = 'carregando';
    this.tGeral = 0;          // desde o começo da cena
    this.i = -1;              // quadro atual
    this.t = 0;               // tempo no quadro atual
    this.anterior = null;     // quadro saindo (dissolve): { q, t }
    this.fala = null;
    this.segurando = 0;       // segundos segurando A/Menu (pular)
    this.tempoA = 0;          // segundos com A apertado (toque curto = avançar)
    this.esperaSoltar = true; // o A que abriu a cena ainda pode estar apertado
    this.tFinal = 0;
    this.tSaida = 0;
    this.pulou = false;
    // baixa tudo já (imagens e falas)
    for (const q of cena.quadros) {
      const u = this.urlQuadro(q);
      if (u) imagem(u);
      if (q.fala) rec.sons.carregarFala(this.urlFala(q));
    }
    for (const id in rec.personagens) { const u = this.urlRetrato(id); if (u) imagem(u); }
  }

  urlQuadro(q) { const a = this.r.arquivos.quadros[q.imagem]; return a ? a.arquivo : null; }
  // { mp3: url, m4a: url } (o motor escolhe o formato que o navegador toca)
  urlFala(q) { const a = this.r.arquivos.falas[q.fala]; return a ? (a.arquivos || a.arquivo) : null; }
  urlRetrato(id) {
    const p = this.r.personagens[id], a = p && p.retrato ? this.r.arquivos.retratos[p.retrato] : null;
    return a ? a.arquivo : null;
  }
  duracaoFala(q) { const a = q.fala ? this.r.arquivos.falas[q.fala] : null; return a ? a.duracao : 0; }

  // Quanto o quadro fica na tela (sem contar o dissolve para o próximo).
  duracaoQuadro(q) {
    const c = this.cfg, fala = q.fala ? c.atrasoFala + this.duracaoFala(q) + c.respiro : 0;
    return Math.max(q.duracaoMinima || c.duracaoMinima, fala);
  }

  get terminou() { return this.estado === 'fim'; }
  get quadro() { return this.i >= 0 ? this.cena.quadros[this.i] : null; }

  pronto() {
    for (const q of this.cena.quadros) {
      const u = this.urlQuadro(q);
      if (u) { const im = imagem(u); if (!im.pronta && !im.erro) return false; }
    }
    return true;
  }

  // ent = { segA, segMenu }: A e Menu segurados por algum jogador neste passo.
  atualizar(dt, ent) {
    const c = this.cfg;
    this.tGeral += dt;
    // ---- entrada: toque curto em A avança; segurar A ou Menu pula a cena
    if (this.esperaSoltar) { if (!ent.segA && !ent.segMenu) this.esperaSoltar = false; }
    else if (this.estado !== 'saindo' && this.estado !== 'fim') {
      if (ent.segA || ent.segMenu) {
        this.segurando += dt;
        if (ent.segA) this.tempoA += dt;
        if (this.segurando >= c.segurarPular) { this.pular(); return; }
      } else {
        if (this.tempoA > 0 && this.tempoA < c.toqueCurto && this.estado === 'tocando' && this.t > c.travaAvancar) this.proximo();
        this.segurando = 0;
        this.tempoA = 0;
      }
    }
    switch (this.estado) {
      case 'carregando':
        if (this.pronto() || this.tGeral > c.esperarCarregar) this.proximo();
        break;
      case 'tocando': {
        this.t += dt;
        if (this.anterior) { this.anterior.t += dt; if (this.t >= c.transicao) this.anterior = null; }
        const q = this.quadro;
        if (q.fala && !this.fala && this.t >= c.atrasoFala) this.fala = this.r.sons.falar(this.urlFala(q));
        if (this.t >= this.duracaoQuadro(q)) this.proximo();
        break;
      }
      case 'final':
        this.tFinal += dt;
        if (this.anterior) this.anterior.t += dt;
        if (this.tFinal >= this.cena.tempoFinal || this.tFinal >= c.tempoFinal) this.estado = 'saindo';
        break;
      case 'saindo':
        this.tSaida += dt;
        if (this.anterior) this.anterior.t += dt;
        if (this.tSaida >= (this.pulou ? c.saidaPulando : c.saida)) { this.estado = 'fim'; this.r.sons.pararFalas(); }
        break;
    }
  }

  proximo() {
    if (this.fala) { this.fala.parar(); this.fala = null; }
    if (this.i >= 0) this.anterior = { q: this.quadro, t: this.t };
    if (this.i + 1 < this.cena.quadros.length) {
      this.i++;
      this.t = 0;
      this.estado = 'tocando';
    } else if (this.cena.final) {
      this.estado = 'final';
      this.tFinal = 0;
    } else {
      this.estado = 'saindo';
      this.tSaida = 0;
    }
  }

  pular() {
    this.pulou = true;
    this.r.sons.pararFalas();
    if (this.fala) { this.fala.parar(); this.fala = null; }
    this.estado = 'saindo';
    this.tSaida = 0;
  }

  // ------------------------------------------------------------------ desenho
  desenhar(ctx) {
    const { W, H } = this.r, c = this.cfg;
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, W, H);
    // quadros (o que sai embaixo, o que entra por cima com transparência crescente)
    if (this.anterior) this.desenharQuadro(ctx, this.anterior.q, this.anterior.t, 1);
    const q0 = this.quadro;
    if (this.estado === 'tocando') this.desenharQuadro(ctx, q0, this.t, Math.min(1, this.t / c.transicao));
    else if (q0 && (!this.anterior || this.anterior.q !== q0)) this.desenharQuadro(ctx, q0, this.t, 1);
    // "Continua..." escurece o último quadro e aparece no meio
    if (this.estado === 'final' || (this.estado === 'saindo' && this.tFinal > 0)) {
      const k = suave(this.tFinal / c.transicao);
      ctx.fillStyle = 'rgba(0,0,0,' + (0.75 * k) + ')';
      ctx.fillRect(0, 0, W, H);
      ctx.globalAlpha = k;
      texto(ctx, this.r.estilo, this.cena.final, W / 2, H / 2, c.tamanhoFinal, { cor: this.r.estilo.ui.textoDestaque, titulo: true });
      ctx.globalAlpha = 1;
    }
    // faixas de cinema
    const fx = c.faixas * H * suave(this.tGeral / c.entrada);
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, W, fx);
    ctx.fillRect(0, H - fx, W, fx);
    // legenda + retrato
    const q = this.quadro;
    if (q && this.estado === 'tocando' && this.r.legendas && q.legenda) {
      const a = Math.min(1, Math.max(0, (this.t - c.atrasoFala * 0.5) / 0.3)) * Math.min(1, (this.duracaoQuadro(q) + c.transicao * 0.5 - this.t) / 0.3);
      if (a > 0) this.desenharLegenda(ctx, q, Math.min(1, a));
    } else if (q && this.estado === 'tocando' && q.quem && this.t > c.atrasoFala * 0.5) {
      this.desenharLegenda(ctx, q, 1, true);
    }
    this.desenharAjuda(ctx, fx);
    // escurece no fim
    if (this.estado === 'saindo' || this.estado === 'fim') {
      ctx.fillStyle = 'rgba(0,0,0,' + Math.min(1, this.tSaida / (this.pulou ? c.saidaPulando : c.saida)) + ')';
      ctx.fillRect(0, 0, W, H);
    } else if (this.estado === 'carregando') {
      ctx.globalAlpha = Math.min(1, this.tGeral);
      texto(ctx, this.r.estilo, this.r.textos.cenaCarregando, W / 2, H / 2, 44, {});
      ctx.globalAlpha = 1;
    }
  }

  // Quadro com a câmera lenta: zoom e centro (0..1 da imagem) de "de" até "para".
  desenharQuadro(ctx, q, t, alfa) {
    const u = this.urlQuadro(q);
    if (!u || alfa <= 0) return;
    const im = imagem(u);
    if (!im.pronta) return;
    const { W, H } = this.r, c = this.cfg, img = im.img;
    const cam = q.camera || {}, de = cam.de || { zoom: 1, x: 0.5, y: 0.5 }, para = cam.para || de;
    const k = suave(t / (this.duracaoQuadro(q) + c.transicao));
    const zoom = misturar(de.zoom || 1, para.zoom || 1, k);
    const s = Math.max(W / img.width, H / img.height) * zoom;
    const vw = W / s, vh = H / s;
    let cx = misturar(de.x ?? 0.5, para.x ?? 0.5, k) * img.width, cy = misturar(de.y ?? 0.5, para.y ?? 0.5, k) * img.height;
    cx = Math.max(vw / 2, Math.min(img.width - vw / 2, cx));
    cy = Math.max(vh / 2, Math.min(img.height - vh / 2, cy));
    ctx.globalAlpha = alfa;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, cx - vw / 2, cy - vh / 2, vw, vh, 0, 0, W, H);
    ctx.globalAlpha = 1;
  }

  // Retrato redondo de quem fala (r = raio; comNome = nome embaixo).
  desenharRetrato(ctx, quem, x, y, alfa, r, comNome) {
    const p = this.r.personagens[quem], L = this.cfg.legenda, e = this.r.estilo;
    if (!p) return;
    const u = this.urlRetrato(quem);
    r = r || L.retrato / 2;
    ctx.globalAlpha = alfa;
    if (u) {
      const im = imagem(u);
      caminhoCirculo(ctx, x, y, r);
      ctx.fillStyle = p.fundoRetrato || '#fff3dc';
      ctx.fill();
      if (im.pronta) {
        ctx.save();
        caminhoCirculo(ctx, x, y, r - 3);
        ctx.clip();
        const img = im.img, sc = (r * 2 * (p.zoomRetrato || 1)) / Math.max(img.width, img.height);
        const w = img.width * sc, h = img.height * sc;
        ctx.drawImage(img, x - w / 2 + (p.ajusteRetrato ? p.ajusteRetrato.x * r : 0), y - h / 2 + (p.ajusteRetrato ? p.ajusteRetrato.y * r : 0), w, h);
        ctx.restore();
      }
      caminhoCirculo(ctx, x, y, r);
      ctx.lineWidth = Math.max(3, r * 0.08);
      ctx.strokeStyle = p.cor;
      ctx.stroke();
      if (comNome) texto(ctx, e, p.nome, x, y + r + L.tamanhoNome * 0.6, L.tamanhoNome, { cor: p.cor, titulo: true });
    }
    ctx.globalAlpha = 1;
  }

  // Quebra o texto em linhas de até "largura" (a primeira linha tem "recuo" a menos).
  quebrar(ctx, txt, tam, largura, recuo) {
    ctx.font = fonteCss(this.r.estilo, tam, false);
    const linhas = [];
    let atual = '';
    for (const pal of txt.split(' ')) {
      const tent = atual ? atual + ' ' + pal : pal;
      const lim = largura - (linhas.length ? 0 : recuo);
      if (ctx.measureText(tent).width > lim && atual) { linhas.push(atual); atual = pal; } else atual = tent;
    }
    if (atual) linhas.push(atual);
    return linhas;
  }

  // Legenda: UMA faixa na parte de baixo (sobre a faixa de cinema), com o retrato
  // pequeno ao lado e o nome de quem fala na cor do personagem no começo do texto.
  // Até "maxLinhas" linhas: se não couber, a letra diminui até "tamanhoMinimo".
  // Sem legenda (opção desligada): só o retrato pequeno com o nome.
  desenharLegenda(ctx, q, alfa, semTexto) {
    const { W, H } = this.r, c = this.cfg, L = c.legenda, e = this.r.estilo;
    const p = this.r.personagens[q.quem], comRetrato = !!(p && this.urlRetrato(q.quem));
    const rr = L.retrato / 2;
    const prefixo = p ? p.nome + ': ' : '';
    let tam = L.tamanho, linhas = [], recuo = 0;
    if (!semTexto) {
      for (;;) {
        ctx.font = fonteCss(e, tam, true);
        recuo = prefixo ? ctx.measureText(prefixo).width : 0;
        linhas = this.quebrar(ctx, q.legenda, tam, L.larguraMax, recuo);
        if (linhas.length <= L.maxLinhas || tam <= L.tamanhoMinimo) break;
        tam -= 2;
      }
    }
    const passo = tam * 1.22;
    let largura = 0;
    if (!semTexto) {
      ctx.font = fonteCss(e, tam, false);
      linhas.forEach((l, i) => { largura = Math.max(largura, ctx.measureText(l).width + (i ? 0 : recuo)); });
    }
    const altTexto = semTexto ? 0 : linhas.length * passo;
    const blocoL = (comRetrato ? L.retrato + L.espaco : 0) + largura;
    const fl = this.legendaFlutuante;   // apresentação do chefe: caixa acima da faixa de baixo
    let alt, by, x0 = semTexto ? L.margem : W / 2 - blocoL / 2;
    ctx.globalAlpha = alfa;
    if (fl) {
      alt = Math.max(altTexto, comRetrato ? L.retrato : 0) + L.folga * 2;
      by = fl.base - fl.margem - alt;
      caminhoRetanguloArredondado(ctx, x0 - fl.folgaLados, by, blocoL + fl.folgaLados * 2, alt, fl.raio);
      ctx.fillStyle = L.fundo;
      ctx.fill();
    } else {
      alt = Math.max(c.faixas * H, Math.max(altTexto, comRetrato ? L.retrato : 0) + L.folga * 2);
      by = H - alt;
      // faixa (por cima da faixa de cinema; se a legenda for mais alta, invade pouco o quadro)
      ctx.fillStyle = L.fundo;
      ctx.fillRect(0, by, W, alt);
    }
    const cy = by + alt / 2;
    if (comRetrato) {
      this.desenharRetrato(ctx, q.quem, x0 + rr, cy, alfa, rr, false);
      x0 += L.retrato + L.espaco;
      if (semTexto) texto(ctx, e, p.nome, x0, cy, L.tamanhoNome, { cor: p.cor, titulo: true, alinhamento: 'left' });
      ctx.globalAlpha = alfa;
    }
    let y = cy - altTexto / 2 + passo / 2;
    linhas.forEach((l, i) => {
      let x = x0;
      if (i === 0 && prefixo) {
        texto(ctx, e, prefixo, x, y, tam, { cor: p.cor, titulo: true, alinhamento: 'left' });
        x += recuo;
      }
      texto(ctx, e, l, x, y, tam, { cor: '#ffffff', alinhamento: 'left' });
      y += passo;
    });
    ctx.globalAlpha = 1;
  }

  // Ajuda no canto (faixa de cima) e o anel de "pular" enquanto segura.
  desenharAjuda(ctx, fx) {
    const { W } = this.r, c = this.cfg, e = this.r.estilo;
    if (this.estado === 'saindo' || this.estado === 'fim' || this.estado === 'final') return;
    const A = c.ajuda, y = Math.max(A.tamanho, fx / 2);
    if (this.segurando > 0.12 && !this.esperaSoltar) {
      const k = Math.min(1, this.segurando / c.segurarPular), x = W - 70, r = 26;
      caminhoCirculo(ctx, x, y, r);
      ctx.lineWidth = 8;
      ctx.strokeStyle = 'rgba(255,255,255,0.25)';
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + k * Math.PI * 2);
      ctx.strokeStyle = e.ui.textoDestaque;
      ctx.stroke();
      texto(ctx, e, this.r.textos.cenaPulando, x - r - 20, y, A.tamanho * 1.3, { alinhamento: 'right', cor: e.ui.textoDestaque });
    } else {
      ctx.globalAlpha = A.alfa;
      texto(ctx, e, this.r.textos.cenaAjuda, W - 40, y, A.tamanho, { alinhamento: 'right', cor: '#ffffff' });
      ctx.globalAlpha = 1;
    }
  }
}
