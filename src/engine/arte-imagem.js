// ============================================================================
// ARTE POR IMAGEM (motor) — desenha um veículo a partir de uma imagem recortada
// em partes (ferramentas/processar_chefes.py -> atlas + data/chefes/imagens.js),
// com animação para não parecer uma figura parada deslizando:
//   - rodas girando conforme o veículo anda e a faixa de baixo da esteira correndo;
//   - casco balançando na suspensão (parte de cima separada da de baixo);
//   - canhões com giro leve (só alguns graus, para não mostrar o recorte), coice e
//     clarão a cada tiro (os tiros se alternam entre os canhões que atiram);
//   - morteiro com coice e clarão ao lançar a bomba (a fumaça sai pelo jogo);
//   - olhos do robô brilhando e piscando; luzes de alerta piscando;
//   - torrinhas saindo dos nichos ao invocar;
//   - fúria (estágio > 0): tinta vermelha pulsando e aura em volta;
//   - piscada de dano: o atlas tingido, pré-renderizado (sem custo por quadro).
// Tudo que é pesado (atlas tingidos, aura) é feito UMA vez em preparar(), antes
// da luta. Números da animação: ficha do chefe, visual.animacao.
//
// Sistema de coordenadas: os pontos das partes são pixels da imagem original
// (virada para a esquerda). Com ctx no sistema do casco (x para a frente, y para
// cima), translate + scale(-e, -e) leva para "pixels da imagem" — dá para
// desenhar o atlas direto, com os mesmos números da ficha de partes.
// ============================================================================
import { imagem, soltarImagens } from './imagens.js';
import { aoLimparGraficos, guardaGraficos } from './graficos.js';
import { guardar } from './atlas.js';
import { preRenderizar } from './desenho.js';
import { figura, quebrar, REDONDO } from './destrocos.js';
import { soltaDe, resolucao } from './arte-veiculo.js';

const grausRad = (g) => g * Math.PI / 180;
const limitar = (v, a, b) => (v < a ? a : v > b ? b : v);

const VAZIA = [], NENHUMA = {};

const PADRAO = {
  balanco: 0.05,          // m: quanto o casco desce/sobe andando
  balancoParado: 0.01,    // m: vibração do motor parado
  frequencia: 15,         // balanço por segundo (rad/s)
  giroCanhao: 6,          // graus: o quanto o cano acompanha a mira (para cima e para baixo)
  coice: 0.3,             // m: recuo do cano a cada tiro
  tempoCoice: 0.25,       // s
  coiceMorteiro: 0.25,    // m
  tempoMorteiro: 0.45,    // s
  clarao: 0.1,            // s
  tamanhoClarao: 0.9,     // m
  piscarOlhos: [2, 5],    // s entre uma piscada e outra
  tempoPiscada: 0.12,
  brilhoOlhos: 1,         // raio do brilho (em raios do olho) a mais
  tempoNicho: 1.4,        // s: torrinha sai e volta
  furia: { cor: '#ff2a1a', tinta: 0.35, aura: 0.55, raioAura: 14, pulso: 4, fumaca: 2.5 }
};

// Qualidade (data/qualidade.js): tinta = segunda passada vermelha da fúria.
// brilhos = olhos, luzes e clarões (somados com 'lighter'); o teste de desempenho desliga.
let TINTA = true, AURA = true, BRILHOS = true;
export function configurarArteImagem(op) { TINTA = op.tinta !== false; AURA = op.aura !== false; BRILHOS = op.brilhos !== false; }

// Fábrica (com cache por ficha), usada por arteDe em arte-veiculo.js.
export function criarArteImagem(ficha) { return new ArteImagem(ficha); }

// Uma parte do atlas do chefe, deslocada (dx, dy) em pixels da imagem.
function parte(ctx, atlas, p, dx, dy) {
  const a = p.atlas;
  ctx.drawImage(atlas, a[0], a[1], a[2], a[3], p.em[0] + dx, p.em[1] + dy, a[2], a[3]);
}

class ArteImagem {
  constructor(ficha) {
    this.ficha = ficha;
    this.id = ficha.id;
    const vis = ficha.visual || {};
    const d = this.d = vis.imagem;
    this.an = { ...PADRAO, ...(vis.animacao || {}), furia: { ...PADRAO.furia, ...((vis.animacao || {}).furia || {}) } };
    this.e = d.escala;
    const r = ficha.rodas;
    this.yChao = r.alturaY - r.raio + (vis.ajusteY || 0);
    this.hw = ficha.chassi.largura / 2;
    this.hh = ficha.chassi.altura / 2;
    this.semRodas = !(d.rodas && d.rodas.length);
    // o que o jogo lê (fumaça do escapamento, fumaça preta, partes extras)
    this.vis = { detalhes: { escapamento: !!d.escapamento }, fumacaEscape: vis.fumacaEscape || { intervalo: 0.35, vida: 1.2, tamanho: 0.5, cor: '#8a8488' }, furia: this.an.furia };
    this.escape = d.escapamento ? this.local(d.escapamento[0], d.escapamento[1]) : { x: -this.hw * 0.8, y: this.hh };
    this.motor = d.motor ? this.local(d.motor[0], d.motor[1]) : { x: 0, y: 0 };
    // canhões: ângulo de repouso (sistema do casco) e comprimento
    this.canhoes = (d.canhoes || []).map((c, i) => {
      const p = this.local(c.pivo[0], c.pivo[1]), b = this.local(c.boca[0], c.boca[1]);
      return { ...c, i, pl: p, bl: b, a0: Math.atan2(b.y - p.y, b.x - p.x), comp: Math.hypot(b.x - p.x, b.y - p.y) };
    });
    this.atiram = this.canhoes.filter((c) => c.atira);
    if (!this.atiram.length && this.canhoes.length) this.atiram = [this.canhoes[0]];
    const m = d.morteiro;
    if (m) {
      const p = this.local(m.pivo[0], m.pivo[1]), b = this.local(m.boca[0], m.boca[1]);
      this.morteiro = { ...m, pl: p, bl: b, a: Math.atan2(b.y - p.y, b.x - p.x) };
    }
    this.url = d.arquivo;
    this.img = imagem(this.url);
    this.pronto = false;
    // assim que o atlas chegar, já pré-renderiza (fúria e aura): nada pesado durante a luta
    if (!this.img.pronta) this.img.img.addEventListener('load', () => this.preparar(), { once: true });
    this.tingidos = new Map();   // cor|alfa -> canvas do atlas tingido
    this.aura = null;
    guardaGraficos(this);
  }

  // Joga fora o que foi pré-renderizado (o desenho se perdeu, ou a luta é de outro chefe).
  // Volta sozinho em preparar(). soltarImagem: solta também o atlas (baixa de novo quando precisar).
  esquecerGraficos(soltarImagem) {
    this.tingidos.clear(); this.aura = null; this.figuras = null; this.pronto = false;
    if (!soltarImagem) return;
    soltarImagens([this.url]);
    this.solta = true;
  }
  // O atlas de volta (se tinha sido solto): começa a baixar já.
  pedirImagem() {
    if (this.solta || !this.img) { this.solta = false; this.img = imagem(this.url); }
    return this.img;
  }

  // Ponto da imagem original (pixels) -> sistema do casco (metros).
  local(px, py) {
    return { x: (this.d.origemX - px) * this.e, y: this.yChao + (this.d.chao - py) * this.e };
  }

  // Pré-renderiza o que é pesado (atlas tingido da fúria e aura). Chame antes da luta;
  // se a imagem ainda não chegou, faz quando chegar (no primeiro desenho).
  preparar() {
    if (this.pronto || !this.pedirImagem().pronta) return this.pronto;
    const f = this.an.furia;
    if (TINTA) this.tingido(f.cor, 1);   // sem a tinta da fúria (perfil leve), nem prepara
    this.aura = this.criarAura(f.cor, f.raioAura);
    this.pronto = true;
    return true;
  }

  tingido(cor, alfa) {
    const chave = cor + '|' + alfa;
    let c = this.tingidos.get(chave);
    if (c) return c;
    const im = this.img.img;
    c = document.createElement('canvas');
    c.width = im.width; c.height = im.height;
    const g = c.getContext('2d');
    g.drawImage(im, 0, 0);
    g.globalCompositeOperation = 'source-atop';
    g.globalAlpha = alfa;
    g.fillStyle = cor;
    g.fillRect(0, 0, c.width, c.height);
    this.tingidos.set(chave, c);
    return c;
  }

  // Silhueta inteira (casco + canhões + morteiro) borrada, na cor da fúria.
  criarAura(cor, raio) {
    const d = this.d, im = this.img.img, pad = raio * 3;
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    // só o que não gira (canos e morteiro se movem: o buraco da aura apareceria como sombra)
    const partes = [d.cima, d.baixo, ...(d.nichos || []), ...(d.esteiras || []),
      ...(d.rodas || []).map((r) => ({ atlas: r.atlas, em: [r.x - r.atlas[2] / 2, r.y - r.atlas[3] / 2] }))].filter(Boolean);
    for (const p of partes) {
      x0 = Math.min(x0, p.em[0]); y0 = Math.min(y0, p.em[1]);
      x1 = Math.max(x1, p.em[0] + p.atlas[2]); y1 = Math.max(y1, p.em[1] + p.atlas[3]);
    }
    const w = Math.ceil(x1 - x0 + pad * 2), h = Math.ceil(y1 - y0 + pad * 2);
    const sil = document.createElement('canvas');
    sil.width = w; sil.height = h;
    const g = sil.getContext('2d');
    for (const p of partes) g.drawImage(im, p.atlas[0], p.atlas[1], p.atlas[2], p.atlas[3], p.em[0] - x0 + pad, p.em[1] - y0 + pad, p.atlas[2], p.atlas[3]);
    g.globalCompositeOperation = 'source-in';
    g.fillStyle = cor;
    g.fillRect(0, 0, w, h);
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const g2 = c.getContext('2d');
    g2.filter = 'blur(' + raio + 'px)';
    g2.drawImage(sil, 0, 0);
    g2.filter = 'none';
    g2.globalCompositeOperation = 'destination-out';   // só a borda de fora (o meio fica vazio)
    g2.drawImage(sil, 0, 0);
    return { canvas: c, x: x0 - pad, y: y0 - pad };
  }

  // ---------------------------------------------------------- animação
  atualizar(v, dt) {
    const s = v.anim, an = this.an;
    if (s.recuos === undefined) {
      s.recuos = new Float32Array(Math.max(1, this.canhoes.length));
      s.claroes = new Float32Array(Math.max(1, this.canhoes.length));
      s.canoTiro = 0; s.distancia = 0; s.olho = an.piscarOlhos[0]; s.invocar = 0; s.claraoMorteiro = 0;
    }
    for (let i = 0; i < s.recuos.length; i++) {
      s.recuos[i] = Math.max(0, s.recuos[i] - dt / an.tempoCoice);
      s.claroes[i] = Math.max(0, s.claroes[i] - dt);
    }
    if (s.morteiro) { s.morteiro = Math.max(0, s.morteiro - dt / an.tempoMorteiro); }
    s.claraoMorteiro = Math.max(0, s.claraoMorteiro - dt);
    s.invocar = Math.max(0, s.invocar - dt / an.tempoNicho);
    s.olho -= dt;
    if (s.olho < -an.tempoPiscada) s.olho = an.piscarOlhos[0] + Math.random() * (an.piscarOlhos[1] - an.piscarOlhos[0]);
    // distância andada para a frente (gira rodas e corre a esteira)
    s.distancia += v.vx * v.direcao * dt;
    s.clarao = Math.max(0, (s.clarao || 0) - dt);
  }

  // Um tiro saiu: o canhão da vez recua e clareia; o próximo tiro sai do outro.
  marcarTiro(v) {
    const s = v.anim;
    if (s.recuos === undefined) this.atualizar(v, 0);
    const c = this.atiram[s.canoTiro % this.atiram.length];
    if (!c) return;
    s.recuos[c.i] = 1;
    s.claroes[c.i] = this.an.clarao;
    s.canoTiro = (s.canoTiro + 1) % this.atiram.length;
  }

  marcarMorteiro(v) { v.anim.morteiro = 1; v.anim.claraoMorteiro = this.an.clarao * 1.5; }
  marcarInvocar(v) { v.anim.invocar = 1; }

  // Ângulo de desenho do cano i (sistema do casco): segue a mira só alguns graus.
  anguloCano(v, c) {
    const g = grausRad(this.an.giroCanhao);
    return c.a0 + limitar((v.anguloCano || 0) - c.a0, -g, g);
  }

  // Boca do canhão que atira na próxima vez, no sistema do casco (com o giro leve e o coice).
  bocaCanhao(v, saida) {
    const s = v.anim, c = this.atiram[(s.canoTiro || 0) % this.atiram.length];
    if (!c) { saida.x = 0; saida.y = 0; return saida; }
    const a = this.anguloCano(v, c);
    saida.x = c.pl.x + Math.cos(a) * c.comp;
    saida.y = c.pl.y + Math.sin(a) * c.comp;
    return saida;
  }

  // Boca do morteiro no sistema do casco (as bombas gigantes saem daqui).
  bocaMorteiro(saida) {
    const m = this.morteiro;
    saida.x = m.bl.x; saida.y = m.bl.y; saida.angulo = m.a;
    return saida;
  }

  // v0.16.3: o jogo pede o escapamento por aqui (nos tanques pintados ele vem da arte)
  escapeAtual() { return this.escape; }
  pontoNoMundo(v, p, saida) {
    const a = v.angulo, ca = Math.cos(a), sa = Math.sin(a), lx = p.x * v.direcao;
    saida.x = v.x + lx * ca - p.y * sa;
    saida.y = v.y + lx * sa + p.y * ca;
    return saida;
  }

  // ---------------------------------------------------------- destruição
  // Partes inteiras que se soltam uma a uma enquanto o chefe explode, na ordem do show:
  // canhões e morteiro entremeados com as rodas e torrinhas. Depois de solta, a parte
  // some do desenho (v.anim.fora).
  partesSoltas(cfg) {
    const grandes = this.canhoes.map((c) => 'c' + c.i), pequenas = [];
    if (this.d.morteiro) grandes.push('m');
    (this.d.nichos || []).forEach((n, i) => pequenas.push('n' + i));
    (this.d.rodas || []).slice(0, cfg.rodas).forEach((r, i) => pequenas.push('r' + i));
    const l = [], passo = Math.max(1, Math.round(pequenas.length / (grandes.length + 1)));
    while (grandes.length || pequenas.length) {
      l.push(...pequenas.splice(0, passo));
      if (grandes.length) l.push(grandes.shift());
    }
    return l;
  }

  figuraParte(id, p) {
    if (!this.figuras) this.figuras = new Map();
    if (!this.figuras.has(id)) {
      const a = p.atlas;
      this.figuras.set(id, figura(this.img.img, a[0], a[1], a[2], a[3], this.e));
    }
    return this.figuras.get(id);
  }

  // Uma parte como destroço { nome, fig, x, y, ang, sx, modo }, no lugar em que está agora.
  soltarParte(v, id) {
    if (!this.img.pronta) return null;
    const d = this.d, i = +id.slice(1), l = [];
    const p = id[0] === 'c' ? this.canhoes[i] : id[0] === 'm' ? d.morteiro : id[0] === 'n' ? d.nichos[i] : d.rodas[i];
    const em = id[0] === 'r' ? [p.x - p.atlas[2] / 2, p.y - p.atlas[3] / 2] : p.em;
    const c = this.pontoNoMundo(v, this.local(em[0] + p.atlas[2] / 2, em[1] + p.atlas[3] / 2), { x: 0, y: 0 });
    // a imagem olha para a esquerda: o espelho é o contrário da direção
    const giro = id[0] === 'c' ? v.direcao * (this.anguloCano(v, p) - p.a0) : 0;
    soltaDe(l, id, this.figuraParte(id, p), c.x, c.y, v.angulo + giro, -v.direcao, id[0] === 'r' ? REDONDO : 0);
    return l[0] || null;
  }

  // O que sobrou para a explosão final: o corpo em pedaços + as partes ainda presas.
  pecasDoVeiculo(v, cfg) {
    if (!this.img.pronta) return [];
    const l = [], R = resolucao(), fora = (v.anim && v.anim.fora) || {};
    for (const [id, p, col, lin] of [['cima', this.d.cima, cfg.pedacos[0], cfg.pedacos[1]], ['baixo', this.d.baixo, cfg.pedacos[0], 1]]) {
      if (!p) continue;
      const c = this.pontoNoMundo(v, this.local(p.em[0] + p.atlas[2] / 2, p.em[1] + p.atlas[3] / 2), { x: 0, y: 0 });
      for (const f of quebrar(this.figuraParte(id, p), col, lin, R, 11)) soltaDe(l, 'casco', f, c.x, c.y, v.angulo, -v.direcao);
    }
    for (const id of this.partesSoltas(cfg)) { if (fora[id]) continue; const s = this.soltarParte(v, id); if (s) l.push(s); }
    return l;
  }

  // ---------------------------------------------------------- desenho
  desenhar(ctx, v, tempo, corDano) {
    if (!this.img.pronta) return;
    if (!this.pronto) this.preparar();
    const d = this.d, s = v.anim, an = this.an, e = this.e;
    if (s.recuos === undefined) this.atualizar(v, 0);
    const pd = v.ficha.piscarDano;
    const atlas = v.piscar > 0 && corDano ? this.tingido(corDano, pd ? pd.intensidade : 0.45) : this.img.img;
    const furia = v.estagio > 0 ? an.furia : null;
    const pulso = furia ? 0.5 + 0.5 * Math.sin(tempo * furia.pulso * Math.PI * 2 / 2) : 0;

    ctx.save();
    ctx.translate(v.x, v.y);
    ctx.rotate(v.angulo);
    ctx.scale(v.direcao, 1);
    // sistema do casco -> pixels da imagem
    ctx.translate(d.origemX * e, this.yChao + d.chao * e);
    ctx.scale(-e, -e);

    if (furia && this.aura && AURA) {
      ctx.globalAlpha = furia.aura * (0.55 + 0.45 * pulso);
      ctx.drawImage(this.aura.canvas, this.aura.x, this.aura.y);
      ctx.globalAlpha = 1;
    }

    // balanço do casco: andando (seno) + vibração parado; px para baixo = positivo
    const vel = Math.min(1, Math.abs(v.vx) / 3);
    const bal = ((an.balanco * vel) * Math.sin(tempo * an.frequencia + this.hw) + an.balancoParado * Math.sin(tempo * 41)) / e;

    this.camadas(ctx, v, atlas, tempo, bal);
    if (furia && furia.tinta > 0 && TINTA) {
      // tinta da fúria: silhueta vermelha lisa por cima, sem repetir o que se sobrepõe
      ctx.globalAlpha = furia.tinta * (0.4 + 0.6 * pulso);
      this.camadas(ctx, v, this.tingido(furia.cor, 1), tempo, bal, true);
      ctx.globalAlpha = 1;
    }

    if (BRILHOS) {
      ctx.translate(0, bal);
      this.desenharOlhos(ctx, v, tempo, furia);
      this.desenharLuzes(ctx, v, tempo);
      this.desenharClaroes(ctx, v);
    }
    ctx.restore();
  }

  // Todas as partes do atlas (uma passada). bal = balanço do casco em px.
  // soTinta: passada da tinta da fúria (só casco, morteiro e canos, sem o trecho do cano
  // que fica dentro do casco), para a cor não dobrar onde as peças se sobrepõem.
  camadas(ctx, v, atlas, tempo, bal, soTinta) {
    const d = this.d, s = v.anim, fora = s.fora || NENHUMA;   // fora: partes que já voaram (chefe morrendo)
    // parte de baixo (esteira e rodas), presa ao chassi
    if (d.baixo && !soTinta) parte(ctx, atlas, d.baixo, 0, 0);
    if (soTinta) {
      if (d.baixo) {   // sem a sobra que repete a parte de cima (senão a cor dobra na emenda)
        ctx.save(); ctx.beginPath(); ctx.rect(-1e4, d.corte, 2e4, 1e4); ctx.clip(); parte(ctx, atlas, d.baixo, 0, 0); ctx.restore();
      }
      ctx.save();
      ctx.translate(0, bal);
      if (d.morteiro && !fora.m) parte(ctx, atlas, d.morteiro, 0, 0);
      for (const c of this.canhoes) {
        if (fora['c' + c.i]) continue;
        ctx.save();
        if (c.estender && c.estender.length) {
          ctx.beginPath();
          ctx.rect(-1e4, -1e4, 2e4, 2e4);
          const e = c.estender;
          ctx.moveTo(e[0], e[1]);
          for (let i = 2; i < e.length; i += 2) ctx.lineTo(e[i], e[i + 1]);
          ctx.closePath();
          ctx.clip('evenodd');
        }
        this.cano(ctx, v, c, atlas);
        ctx.restore();
      }
      parte(ctx, atlas, d.cima, 0, 0);
      ctx.restore();
      return;
    }
    // faixa de baixo da esteira correndo para trás (ela está parada em relação ao chão)
    const distPx = s.distancia / this.e;
    // (duas cópias cortadas na imagem de origem: recortar com clip() custa caro na placa de vídeo)
    const esteiras = d.esteiras || VAZIA, rodas = d.rodas || VAZIA;
    for (let i = 0; i < esteiras.length; i++) {
      const est = esteiras[i], a = est.atlas, w = a[2], h = a[3], p = est.passo, x = est.em[0], y = est.em[1];
      const k = ((distPx % p) + p) % p, resto = p - k;
      if (w - k > 0) ctx.drawImage(atlas, a[0], a[1], w - k, h, x + k, y, w - k, h);
      if (w - resto > 0) ctx.drawImage(atlas, a[0] + resto, a[1], w - resto, h, x, y, w - resto, h);
    }
    // rodas girando (rolando para a frente = para a esquerda na imagem = anti-horário)
    for (let i = 0; i < rodas.length; i++) {
      if (s.fora && fora['r' + i]) continue;
      const r = rodas[i], a = r.atlas, w = a[2], h = a[3];
      ctx.save();
      ctx.translate(r.x, r.y);
      ctx.rotate(-distPx / r.r);
      ctx.drawImage(atlas, a[0], a[1], w, h, -w / 2, -h / 2, w, h);
      ctx.restore();
    }
    // daqui para cima, tudo balança junto com o casco
    ctx.save();
    ctx.translate(0, bal);
    // canhões e morteiro atrás do casco (o mantelete e o suporte escondem a emenda)
    for (let i = 0; i < this.canhoes.length; i++) if (!s.fora || !fora['c' + i]) this.cano(ctx, v, this.canhoes[i], atlas);
    const m = d.morteiro;
    if (m && !fora.m) {
      const k = s.morteiro || 0, coice = Math.sin(Math.min(1, k) * Math.PI) * this.an.coiceMorteiro / this.e;
      const ux = m.pivo[0] - m.boca[0], uy = m.pivo[1] - m.boca[1], L = Math.hypot(ux, uy) || 1;
      parte(ctx, atlas, m, ux / L * coice, uy / L * coice);
    }
    parte(ctx, atlas, d.cima, 0, 0);
    // torrinhas dos nichos: saem e voltam ao invocar
    const nichos = d.nichos || VAZIA, kn = s.invocar > 0 ? Math.sin(Math.PI * (1 - s.invocar)) : 0;
    for (let i = 0; i < nichos.length; i++) {
      if (s.fora && fora['n' + i]) continue;
      const n = nichos[i];
      parte(ctx, atlas, n, n.direcao[0] * n.sair * kn, n.direcao[1] * n.sair * kn);
    }
    ctx.restore();
  }

  // Um cano: giro leve em volta do pivô e coice para trás.
  cano(ctx, v, c, atlas) {
    const a = this.anguloCano(v, c) - c.a0;   // no sistema do casco (+ = para cima)
    const rec = v.anim.recuos[c.i] * this.an.coice / this.e;
    const ux = (c.pivo[0] - c.boca[0]), uy = (c.pivo[1] - c.boca[1]), L = Math.hypot(ux, uy) || 1;
    ctx.save();
    ctx.translate(c.pivo[0], c.pivo[1]);
    ctx.rotate(a);           // pixels da imagem: + gira a boca (à esquerda) para cima
    ctx.translate(-c.pivo[0] + ux / L * rec, -c.pivo[1] + uy / L * rec);
    parte(ctx, atlas, c, 0, 0);
    ctx.restore();
  }

  desenharOlhos(ctx, v, tempo, furia) {
    const d = this.d, s = v.anim, an = this.an;
    if (!d.olhos) return;
    const fechado = s.olho < 0;
    if (fechado && d.palpebra) {
      const [x0, y0, x1, y1] = d.palpebra;
      ctx.fillStyle = d.corPalpebra || '#555';
      ctx.beginPath();
      const r = (y1 - y0) / 2;
      ctx.moveTo(x0 + r, y0); ctx.lineTo(x1 - r, y0); ctx.arc(x1 - r, y0 + r, r, -Math.PI / 2, Math.PI / 2);
      ctx.lineTo(x0 + r, y1); ctx.arc(x0 + r, y0 + r, r, Math.PI / 2, Math.PI * 1.5);
      ctx.fill();
      return;
    }
    const k = 0.6 + 0.4 * Math.sin(tempo * (furia ? 9 : 3));
    const spr = brilho(d.corOlhos || '#ff4030', true);   // pré-desenhado (sem gradiente por quadro)
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = k;
    for (const o of d.olhos) {
      const R = o.r * (1.5 + an.brilhoOlhos * k);
      ctx.drawImage(spr.canvas, spr.x, spr.y, spr.w, spr.h, o.x - R, o.y - R, R * 2, R * 2);
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
  }

  desenharLuzes(ctx, v, tempo) {
    const lista = this.d.luzes;
    if (!lista) return;
    const furia = v.estagio > 0 ? 2 : 1;
    for (const l of lista) {
      const k = l.piscar ? 0.5 + 0.5 * Math.sin((tempo * l.piscar * furia + (l.fase || 0)) * Math.PI * 2) : 1;
      if (k < 0.35) {
        // apagada: escurece a lâmpada
        ctx.globalAlpha = 0.55 * (1 - k / 0.35);
        ctx.fillStyle = '#2a0c08';
        ctx.beginPath(); ctx.arc(l.x, l.y, l.r, 0, Math.PI * 2); ctx.fill();
        ctx.globalAlpha = 1;
        continue;
      }
      const R = l.r * (2.2 + 1.4 * k);
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = k;
      const b = brilho(l.cor, false);
      ctx.drawImage(b.canvas, b.x, b.y, b.w, b.h, l.x - R, l.y - R, R * 2, R * 2);
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
    }
  }

  // Clarão nas bocas: canhões (a cada tiro) e morteiro (ao lançar).
  desenharClaroes(ctx, v) {
    const s = v.anim, an = this.an, raio = an.tamanhoClarao / this.e;
    for (const c of this.canhoes) {
      const t = s.claroes[c.i];
      if (t <= 0) continue;
      const a = this.anguloCano(v, c) - c.a0;
      const ca = Math.cos(a), sa = Math.sin(a), bx = c.boca[0] - c.pivo[0], by = c.boca[1] - c.pivo[1];
      const x = c.pivo[0] + bx * ca - by * sa, y = c.pivo[1] + bx * sa + by * ca;
      const dir = Math.atan2(c.boca[1] - c.pivo[1], c.boca[0] - c.pivo[0]) + a;
      clarao(ctx, x, y, dir, raio * (0.6 + 0.6 * t / an.clarao), Math.min(1, t / an.clarao * 1.6));
    }
    const m = this.d.morteiro;
    if (m && s.claraoMorteiro > 0) {
      const t = s.claraoMorteiro / (an.clarao * 1.5);
      clarao(ctx, m.boca[0], m.boca[1], Math.atan2(m.boca[1] - m.pivo[1], m.boca[0] - m.pivo[0]), raio * (0.7 + 0.7 * t), Math.min(1, t * 1.6));
    }
  }
}

// Clarão de tiro em (x, y) apontando para "ang" (pixels da imagem): figura pronta no atlas.
const R_CLARAO = 96, CL = { x0: -0.15, x1: 1.35, y: 1.0 };   // raio de desenho e caixa (em raios)
let figuraClarao = null;
function clarao(ctx, x, y, ang, r, alfa) {
  if (!figuraClarao) {
    const R = R_CLARAO;
    figuraClarao = guardar(preRenderizar((CL.x1 - CL.x0) * R, CL.y * 2 * R, (g) => {
      g.translate(-CL.x0 * R, CL.y * R);
      const gr = g.createRadialGradient(R * 0.3, 0, 0, R * 0.3, 0, R);
      gr.addColorStop(0, 'rgba(255,250,215,1)');
      gr.addColorStop(0.35, 'rgba(255,200,70,0.9)');
      gr.addColorStop(1, 'rgba(255,110,20,0)');
      g.fillStyle = gr;
      g.beginPath();
      g.moveTo(-R * 0.1, 0);
      for (let i = 0; i <= 10; i++) {
        const t = i / 10, aa = (t - 0.5) * 1.6, rr = (i % 2 ? 0.55 : 1) * R * 1.3;
        g.lineTo(Math.cos(aa) * rr, Math.sin(aa) * rr);
      }
      g.closePath();
      g.fill();
    }));
  }
  const f = figuraClarao;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(ang);
  ctx.globalAlpha = alfa;
  ctx.globalCompositeOperation = 'lighter';
  ctx.drawImage(f.canvas, f.x, f.y, f.w, f.h, CL.x0 * r, -CL.y * r, (CL.x1 - CL.x0) * r, CL.y * 2 * r);
  ctx.restore();
}

// O atlas foi refeito (resolução nova): brilhos e clarão também precisam ser.
export function limparFigurasChefe() { brilhos.clear(); figuraClarao = null; }
aoLimparGraficos(() => limparFigurasChefe());

// Brilho redondo pré-desenhado por cor (olhos: miolo claro; luzes: cor lisa).
const brilhos = new Map();
function brilho(cor, olho) {
  const chave = cor + (olho ? '|o' : '|l');
  let c = brilhos.get(chave);
  if (c) return c;
  c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, olho ? 0 : 3, 32, 32, 32);
  if (olho) { gr.addColorStop(0, 'rgba(255,240,220,0.55)'); gr.addColorStop(0.35, hexAlfa(cor, 0.5)); }
  else gr.addColorStop(0, hexAlfa(cor, 0.75));
  gr.addColorStop(1, hexAlfa(cor, 0));
  g.fillStyle = gr;
  g.fillRect(0, 0, 64, 64);
  c = guardar(c);
  brilhos.set(chave, c);
  return c;
}

function hexAlfa(hex, a) {
  const n = parseInt(hex.slice(1), 16);
  return 'rgba(' + ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a.toFixed(3) + ')';
}
