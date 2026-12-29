// ============================================================================
// COMPONENTES DE INTERFACE (v0.9.0) — botões-objeto, foco, barra de dicas, pílula,
// painéis, abas, controles deslizantes, chaves, balão da guia, estrelas e logotipo.
// ----------------------------------------------------------------------------
// Nada de conteúdo aqui: cores, tamanhos e tempos vêm da folha (data/ui.js) e do
// estilo (data/estilo.js); textos vêm de quem chama.
// DESEMPENHO: cada peça é pintada UMA vez num canvas próprio (peca) e depois só copiada.
// Animação (foco, pulinho, afundar) = mudar a posição/tamanho da cópia.
// ============================================================================
import { fonteCss, caminhoRetanguloArredondado as ret, diamante, estrela } from '../desenho.js';
import { brilhosGema, LARGURA_GEMA } from '../gema.js';
import { desenharIconeUi, desenharBotaoControle, larguraBotaoControle, BOTOES_CONTROLE, desenharControle } from './icones.js';
import { criarLogo, criarLogoImagem } from './logo.js';
import { imagem } from '../imagens.js';

const PI = Math.PI;
// Interrompe um desenho adiantado quando acaba o tempo reservado para ele (ver adiantar).
const PARADA = { parada: true };

export class Interface {
  // icone(ctx, nome, x, y, s, cor): ícones do próprio jogo (os que não estão em ui/icones.js)
  constructor(estilo, cfg, icone) {
    this.e = estilo; this.u = cfg; this.iconeJogo = icone;
    this.k = 1;                       // resolução interna da tela
    this.pecas = new Map(); this.pixels = 0; this.quadroN = 0;
    this.t = 0; this.teclado = false; // dicas mostram teclas em vez de botões
    this.idFoco = null; this.tFoco = -9;
    this.idApertado = null; this.tApertado = -9;
    this.logos = new Map();
    // Modo toque (v0.40.0): dedo = desenha para o dedo; zonas = onde a tela pode ser tocada (src/game/toque-menus.js);
    // dx = quanto a tela está deslocada (menus por cima da partida larga); minimo = menor letra.
    this.dedo = false; this.zonas = []; this.dx = 0; this.minimo = 0;
    this.medidor = document.createElement('canvas').getContext('2d');
  }

  mudarEscala(k) { this.k = k; this.pecas.clear(); this.logos.clear(); this.pixels = 0; }
  // Joga fora tudo o que está pintado (volta a ser pintado quando aparecer).
  soltar() { this.mudarEscala(this.k); this.ctxVazio = null; this.medidor = document.createElement('canvas').getContext('2d'); }

  // Chamado uma vez por quadro, antes de desenhar a tela.
  quadro(t) { this.t = t; this.quadroN++; }

  // Anota um lugar tocável. foco: true = já selecionado (o toque confirma), false = o toque só seleciona (escolher()),
  // sem foco = vale na hora. acao = botão do controle que o toque aperta (padrão: confirmar).
  zona(x, y, w, h, op = {}) { if (this.dedo && !this.limite) this.zonas.push({ ...op, x: x + this.dx, y, w, h }); }
  // Zona de um botão (x, y = centro).
  zonaBotao(x, y, w, h, op) { this.zona(x - w / 2, y - h / 2, w, h, op); }
  // O que veio antes fica atrás de uma janela: não pode mais ser tocado.
  semZonas() { if (!this.limite) this.zonas.length = 0; }

  // O botão "id" foi apertado: a face afunda por um instante.
  apertar(id) { this.idApertado = id; this.tApertado = this.t; }
  esquecerFoco() { this.idFoco = null; }
  // Guarda quando o foco chegou em "id" e devolve há quantos segundos.
  tempoFoco(id) { if (this.idFoco !== id) { this.idFoco = id; this.tFoco = this.t; } return this.t - this.tFoco; }

  // ------------------------------------------------------------ peças prontas
  // Peça de w x h (com margem m em volta) pintada por fn(g), com (0,0) no canto dela.
  peca(chave, w, h, m, fn) {
    let p = this.pecas.get(chave);
    if (p) { p.q = this.quadroN; return p; }
    const c = document.createElement('canvas'), k = this.k;
    c.width = Math.max(1, Math.ceil((w + m * 2) * k)); c.height = Math.max(1, Math.ceil((h + m * 2) * k));
    const g = c.getContext('2d');
    g.scale(k, k); g.translate(m, m); g.lineJoin = 'round';
    fn(g);
    p = { c, w, h, m, q: this.quadroN, lw: c.width / k, lh: c.height / k };
    this.pecas.set(chave, p);
    this.pixels += c.width * c.height;
    // passou da memória combinada: descarta as peças que não apareceram nos últimos quadros
    if (this.pixels > (this.memoria || this.u.memoria) * 1e6) {
      for (const [ch, v] of this.pecas) if (v.q < this.quadroN - 2) { this.pecas.delete(ch); this.pixels -= v.c.width * v.c.height; }
    }
    if (this.limite) { this.assentar(c); if (performance.now() > this.limite) throw PARADA; }
    return p;
  }

  // O navegador só pinta um canvas de verdade quando ele aparece na tela pela primeira vez. Aqui
  // ele aparece num pontinho (que o fundo cobre em seguida), para o engasgo não ficar para depois.
  assentar(c) {
    const g = this.ctxTela;
    if (!g) return;
    const a = g.globalAlpha;
    g.globalAlpha = 0.01; g.drawImage(c, 0, 0, 2, 2); g.globalAlpha = a;
  }

  // Pinta ADIANTADO as peças que fn(ctx) usaria, gastando até "ms" neste quadro. Devolve true
  // quando já está tudo pronto (chame de novo no próximo quadro enquanto der false).
  adiantar(ms, fn) {
    const id = this.idFoco, t = this.tFoco, ctx = this.ctxVazio || (this.ctxVazio = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d'));
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.save();
    this.limite = performance.now() + ms;
    let pronto = true;
    try { fn(ctx); } catch (e) { if (e !== PARADA) throw e; pronto = false; }
    finally { this.limite = 0; ctx.restore(); this.idFoco = id; this.tFoco = t; }   // mesmo com erro, o relógio desliga
    return pronto;
  }

  // Copia a peça com o canto em (x, y); esc aumenta em volta do centro.
  colar(ctx, p, x, y, esc = 1) {
    if (esc === 1) {
      const k = this.k;
      ctx.drawImage(p.c, Math.round((x - p.m) * k) / k, Math.round((y - p.m) * k) / k, p.lw, p.lh);
    } else {
      const w = p.lw * esc, h = p.lh * esc;
      ctx.drawImage(p.c, x + p.w / 2 - w / 2, y + p.h / 2 - h / 2, w, h);
    }
  }

  // ------------------------------------------------------------ texto
  largura(s, tam) { if (tam < this.minimo) tam = this.minimo; this.medidor.font = fonteCss(this.e, tam, true); return this.medidor.measureText(s).width; }

  // Quebra cada texto em até duas linhas (as mais parelhas possíveis) e acha UMA letra que serve para
  // todos: a pedida ou, se a linha mais comprida não couber em "larg", a maior que couber.
  emDuasLinhas(textos, larg, tam) {
    let maior = 0;
    const linhas = textos.map((s) => {
      const p = s.split(' ');
      let melhor = [s], menor = this.largura(s, tam);
      for (let i = 1; i < p.length; i++) {
        const l = [p.slice(0, i).join(' '), p.slice(i).join(' ')], w = Math.max(this.largura(l[0], tam), this.largura(l[1], tam));
        if (w < menor) { menor = w; melhor = l; }
      }
      maior = Math.max(maior, menor);
      return melhor;
    });
    return { linhas, tam: maior > larg ? Math.floor(tam * larg / maior) : tam };
  }

  escrita(g, s, x, y, tam, cor, contorno, alinhar = 'center', grossura) {
    if (tam < this.minimo) tam = this.minimo;
    g.font = fonteCss(this.e, tam, true); g.textAlign = alinhar; g.textBaseline = 'middle'; g.lineJoin = 'round';
    if (contorno) { g.strokeStyle = contorno; g.lineWidth = grossura || Math.max(5, tam * 0.2); g.strokeText(s, x, y); }
    g.fillStyle = cor; g.fillText(s, x, y);
  }

  // Texto pronto (peça). op: { cor, contorno (null = sem), alinhar, esc, muda: true para números que mudam todo quadro }
  texto(ctx, s, x, y, tam, op = {}) {
    s = String(s); if (tam < this.minimo) tam = this.minimo;
    const cor = op.cor || '#ffffff', ct = op.contorno === undefined ? this.e.paleta.contorno : op.contorno, al = op.alinhar || 'center';
    if (op.muda) { this.escrita(ctx, s, x, y, tam, cor, ct, al); return; }
    const chave = 't|' + s + '|' + tam + '|' + cor + '|' + ct, pronta = this.pecas.get(chave);
    const w = pronta ? pronta.w : this.largura(s, tam), m = Math.ceil(tam * 0.16) + 4, h = tam * 1.3;
    const p = this.peca(chave, w, h, m, (g) => this.escrita(g, s, 0, h / 2, tam, cor, ct, 'left'));
    this.colar(ctx, p, al === 'center' ? x - w / 2 : al === 'right' ? x - w : x, y - h / 2, op.esc || 1);
  }

  // Cabe na caixa (v0.18.2): quebra em até "linhas" linhas e só depois diminui a letra, nunca abaixo
  // de "min". cabe = false: nem assim coube (ferramentas/textos-garagem.html acusa).
  caber(s, tam, min, larg, linhas = 2) {
    tam = Math.max(tam, this.minimo); min = Math.max(min, this.minimo);
    for (let t = tam; ; t -= 1) {
      const l = this.quebrar(s, t, larg), cabe = l.length <= linhas && l.every((x) => this.largura(x, t) <= larg);
      if (cabe || t <= min) return { linhas: l, tam: t, cabe };
    }
  }

  quebrar(s, tam, larg) {
    const l = [];
    let a = '';
    for (const w of s.split(' ')) {
      const p = a ? a + ' ' + w : w;
      if (a && this.largura(p, tam) > larg) { l.push(a); a = w; } else a = p;
    }
    if (a) l.push(a);
    return l;
  }

  // ------------------------------------------------------------ ícones
  iconeCru(g, nome, x, y, s, cor) { if (!desenharIconeUi(g, nome, x, y, s, cor)) this.iconeJogo(g, nome, x, y, s, cor); }
  // ícone claro com contorno grosso (pintado uma vez, dentro de outra peça)
  iconeContornado(g, nome, x, y, s, cor, ct) {
    const o = ct || this.u.botao.contornoIcone;
    for (let i = 0; i < 12; i++) { const a = i * PI / 6; this.iconeCru(g, nome, x + Math.cos(a) * o, y + Math.sin(a) * o, s, this.e.paleta.contorno); }
    this.iconeCru(g, nome, x, y, s, cor);
  }
  icone(ctx, nome, x, y, s, op = {}) {
    const cor = op.cor || '#ffffff', ct = op.contorno !== false;
    const p = this.peca('i|' + nome + '|' + s + '|' + cor + '|' + ct, s * 2.4, s * 2.4, 12, (g) => {
      if (ct) this.iconeContornado(g, nome, s * 1.2, s * 1.2, s, cor); else this.iconeCru(g, nome, s * 1.2, s * 1.2, s, cor);
    });
    this.colar(ctx, p, x - s * 1.2, y - s * 1.2, op.esc || 1);
  }

  // ------------------------------------------------------------ BOTÃO-OBJETO
  // x, y = centro. op: { texto, icone, cor (nome em ui.cores), foco, ativo, redondo, tam,
  //   direita (pinta algo a mais na face: fn(g, w, h)), chave (identifica esse algo) }
  botao(ctx, id, x, y, w, h, op) {
    const b = this.u.botao, ativo = op.ativo !== false, nomeCor = ativo ? (op.cor || 'amarelo') : 'apagado', cor = this.u.cores[nomeCor];
    const r = op.redondo ? h / 2 : Math.min(b.raio, h / 2), hf = h - b.espessura, K = this.e.paleta.contorno;
    let esc = 1, dy = 0;
    if (op.foco) {
      const f = this.u.foco, t = this.tempoFoco(id);
      esc = 1 + (f.escala - 1) * Math.min(1, t / f.crescer);
      if (t < f.pulinho.duracao) dy = -Math.sin(t / f.pulinho.duracao * PI) * f.pulinho.altura;
      this.anelFoco(ctx, x - w / 2, y - h / 2 + dy, w, h, r, esc);
    }
    const base = w + '|' + h + '|' + nomeCor + '|' + (op.redondo ? 1 : 0);
    const pb = this.peca('bb|' + base, w, h, 8, (g) => {
      ret(g, 0, b.espessura, w, hf, r);
      g.lineWidth = b.contorno * 2; g.strokeStyle = K; g.stroke();
      g.fillStyle = cor.base; g.fill();
    });
    const pf = this.peca('bf|' + base + '|' + (op.texto || '') + '|' + (op.icone || '') + '|' + (op.tam || 0) + '|' + (op.chave || ''), w, hf, 10, (g) => {
      ret(g, 0, 0, w, hf, r); g.fillStyle = cor.face; g.fill();
      g.save(); g.clip(); g.fillStyle = 'rgba(0,0,0,0.10)'; g.fillRect(0, hf * 0.62, w, hf); g.restore();   // metade de baixo mais funda
      ret(g, r * 0.5 + 4, Math.max(7, hf * 0.08), w - r - 8, hf * 0.24, hf * 0.12);                          // faixa de brilho
      g.fillStyle = 'rgba(255,255,255,' + b.brilho + ')'; g.fill();
      ret(g, 0, 0, w, hf, r); g.lineWidth = b.contorno; g.strokeStyle = K; g.stroke();
      const tam = op.tam || Math.round(hf * b.texto), si = hf * b.icone, vao = hf * 0.2;
      const lt = op.texto ? this.largura(op.texto, tam) : 0, li = op.icone ? si * 2 : 0;
      let px = w / 2 - (lt + li + (lt && li ? vao : 0)) / 2;
      if (op.icone) { this.iconeContornado(g, op.icone, px + si, hf / 2, si, ativo ? '#ffffff' : '#efe6d4'); px += li + vao; }
      if (op.texto) this.escrita(g, op.texto, px, hf / 2 + tam * 0.05, tam, ativo ? '#ffffff' : '#f3ead9', K, 'left', Math.max(7, tam * 0.2));
      if (op.direita) op.direita(g, w, hf);
    });
    const ap = this.idApertado === id ? this.t - this.tApertado : 9, u = this.u.apertar;
    const afunda = ap < u.duracao ? u.afundar * (ap < u.duracao * 0.6 ? 1 : 1 - (ap / u.duracao - 0.6) / 0.4) : 0;
    this.colar(ctx, pb, x - w / 2, y - h / 2 + dy, esc);
    this.colar(ctx, pf, x - w / 2, y - h / 2 + dy + afunda - (esc - 1) * b.espessura / 2, esc);
    return dy + afunda;
  }

  // Contorno amarelo pulsando (tudo que pode receber foco usa este).
  anelFoco(ctx, x, y, w, h, r, esc = 1) {
    const f = this.u.foco, a = this.u.botao.contorno, l = f.largura, d = a / 2 + l / 2 + 1;
    const ch = Math.round(w) + '|' + Math.round(h) + '|' + Math.round(r);
    const p = this.peca('f|' + ch, w, h, l * 2 + a + 6, (g) => {
      ret(g, -d, -d, w + d * 2, h + d * 2, r + d);
      g.lineWidth = l + 8; g.strokeStyle = this.e.paleta.contorno; g.stroke();
      g.lineWidth = l; g.strokeStyle = f.cor; g.stroke();
    });
    const q = this.peca('g|' + ch, w, h, l * 2 + a + 12, (g) => {
      ret(g, -d, -d, w + d * 2, h + d * 2, r + d); g.lineWidth = l * 0.5; g.strokeStyle = f.corFora; g.stroke();
      ret(g, -d - 9, -d - 9, w + d * 2 + 18, h + d * 2 + 18, r + d + 9); g.lineWidth = 7; g.strokeStyle = f.cor; g.globalAlpha = 0.55; g.stroke();
    });
    this.colar(ctx, p, x, y, esc);
    const al = ctx.globalAlpha;
    ctx.globalAlpha = al * (0.5 + 0.5 * Math.sin(this.t * PI * 2 * f.pulsos));
    this.colar(ctx, q, x, y, esc);
    ctx.globalAlpha = al;
  }

  // ------------------------------------------------------------ PAINEL (x, y = canto)
  painel(ctx, x, y, w, h, tema = 'creme', raio) {
    const P = this.u.painel, t = P.temas[tema], r = raio || P.raio, esp = P.espessura;
    const p = this.peca('p|' + Math.round(w) + '|' + Math.round(h) + '|' + tema + '|' + r, w, h, 10, (g) => {
      ret(g, 0, 0, w, h, r); g.lineWidth = P.contorno * 2; g.strokeStyle = this.e.paleta.contorno; g.stroke(); g.fillStyle = t.base; g.fill();
      ret(g, 0, 0, w, h - esp, r); g.fillStyle = t.face; g.fill();
      ret(g, 5, 5, w - 10, h - esp - 10, r - 5); g.lineWidth = 4; g.strokeStyle = 'rgba(255,255,255,0.6)'; g.stroke();
    });
    this.colar(ctx, p, x, y);
  }

  // Faixa de título (pílula colorida com letra grossa). x, y = centro. Devolve a largura.
  faixa(ctx, s, x, y, tam, cor = 'laranja', icone) {
    const chave = 'x|' + s + '|' + tam + '|' + cor + '|' + icone, pronta = this.pecas.get(chave);
    const li = icone ? tam * 1.15 : 0, w = pronta ? pronta.w : this.largura(s, tam) + tam * 1.5 + li, h = tam * 1.65, c = this.u.cores[cor];
    const p = this.peca(chave, w, h, 10, (g) => {
      const K = this.e.paleta.contorno, r = h * 0.42;
      ret(g, 0, 8, w, h - 8, r); g.lineWidth = 12; g.strokeStyle = K; g.stroke(); g.fillStyle = c.base; g.fill();
      ret(g, 0, 0, w, h - 10, r); g.fillStyle = c.face; g.fill(); g.lineWidth = 6; g.stroke();
      ret(g, r * 0.6, 8, w - r * 1.2, h * 0.2, h * 0.1); g.fillStyle = 'rgba(255,255,255,0.35)'; g.fill();
      if (icone) this.iconeContornado(g, icone, tam * 1.05, (h - 10) / 2, tam * 0.42, '#fff');
      this.escrita(g, s, tam * 0.75 + li, (h - 10) / 2 + tam * 0.05, tam, '#fff', K, 'left');
    });
    this.colar(ctx, p, x - w / 2, y - h / 2);
    return w;
  }

  // ------------------------------------------------------------ BARRA DE DICAS
  // lista: [['A', 'Confirmar'], ['B', 'Voltar'], ...]. Sempre no mesmo lugar, em todas as telas.
  // pos (opcional) = { direita, y }: encostada na borda direita (cenas, onde embaixo fica a legenda).
  // pos.limpa = { tamanho, raio, espaco }: sem o fundo escuro e do tamanho pedido (mapa de fases). Devolve o x onde começa.
  dicas(ctx, lista, W, pos) {
    if (this.dedo) return this.dicasDedo(ctx, lista, W, pos);
    const lp = pos && pos.limpa, d = lp ? { ...this.u.dicas, tamanho: lp.tamanho, raioBotao: lp.raio, espaco: lp.espaco } : this.u.dicas, tc = this.teclado, r = d.raioBotao, K = this.e.paleta.contorno;
    let chave = 'd|' + tc + (lp ? '|limpa' : '');
    for (let i = 0; i < lista.length; i++) chave += '|' + lista[i][0] + ':' + lista[i][1];
    const larg = (b) => (tc && this.u.teclas[b] ? Math.max(r * 2, this.largura(this.u.teclas[b], d.tamanho * 0.86) + 24) : larguraBotaoControle(b, r));
    let p = this.pecas.get(chave);
    if (p) p.q = this.quadroN;
    else {
      let w = lp ? -d.espaco : d.espaco * 0.4;
      for (const [b, s] of lista) w += larg(b) + 12 + (s ? this.largura(s, d.tamanho) + d.espaco : 0);
      p = this.peca(chave, w, d.altura, 6, (g) => {
        if (!lp) { ret(g, 0, 0, w, d.altura, d.altura / 2); g.fillStyle = d.fundo; g.fill(); }
        const y = d.altura / 2;
        let x = lp ? 0 : d.espaco * 0.7;
        for (const [b, s] of lista) {
          const lb = larg(b);
          if (tc && this.u.teclas[b]) {
            ret(g, x, y - r + 3, lb, r * 2, 9); g.fillStyle = '#b8a88c'; g.fill();
            ret(g, x, y - r - 1, lb, r * 2 - 3, 9); g.fillStyle = '#fff3dc'; g.fill(); g.lineWidth = 3; g.strokeStyle = K; g.stroke();
            this.escrita(g, this.u.teclas[b], x + lb / 2, y, d.tamanho * 0.86, K, null);
          } else this.pintarBotaoControle(g, b, x + lb / 2, y - 1, r);
          x += lb + 12;
          this.escrita(g, s, x, y + 2, d.tamanho, '#fff', null, 'left');
          x += s ? this.largura(s, d.tamanho) + d.espaco : 0;
        }
      });
    }
    const x0 = pos && pos.direita !== undefined ? W - pos.direita - p.w : W / 2 - p.w / 2;   // sem "direita": no meio
    this.colar(ctx, p, x0, (pos && pos.y !== undefined ? pos.y : d.y) - d.altura / 2);
    return x0;
  }

  // Modo toque: em vez da barra de dicas, só o Voltar e o que não tem outro botão na tela (Sem fim, Testar, Usar...).
  // pos.comA: a ação principal também vira botão (onde a tela não tem um). pos.botoes = { X: { icone, cor } }: troca o desenho nesta tela.
  dicasDedo(ctx, lista, W, pos) {
    const d = this.u.dedo, l = lista.filter(([b]) => d.botoes[b] && (b !== 'A' || (pos && pos.comA)));
    const w = l.map(([, s]) => this.largura(s, d.letra) + d.altura * 1.05 + 34), total = w.reduce((a, b) => a + b + d.espaco, -d.espaco);
    let x = pos && pos.direita !== undefined ? W - pos.direita - total : W / 2 - total / 2;
    const x0 = x, y = pos && pos.direita !== undefined ? Math.min(pos.y, d.y) : d.y;
    l.forEach(([b, s], i) => {
      const q = pos && pos.botoes && pos.botoes[b] ? { ...d.botoes[b], ...pos.botoes[b] } : d.botoes[b];
      this.botao(ctx, 'dedo-' + b, x + w[i] / 2, y, w[i], d.altura, { texto: s, icone: q.icone, cor: q.cor, tam: d.letra });
      this.zona(x, y - d.altura / 2, w[i], d.altura, { acao: q.acao });
      x += w[i] + d.espaco;
    });
    return x0;
  }

  // tecla: true = é uma tecla do teclado (a tecla X não é o botão X do controle)
  pintarBotaoControle(g, b, x, y, r, tecla = false) {
    if (this.dedo) { if (b.length > 2) this.escrita(g, b, x - r, y + 2, r, '#fff', this.e.paleta.contorno, 'left'); return; }   // toque: o nome do poder, no lugar do botão
    if (tecla || !BOTOES_CONTROLE.test(b)) {   // v0.53.0
      const K = this.e.paleta.contorno, w = larguraBotaoControle(b, r);
      ret(g, x - w / 2, y - r * 0.8 + 3, w, r * 1.7, r * 0.35); g.fillStyle = '#b8a88c'; g.fill(); g.lineWidth = Math.max(2.5, r * 0.14); g.strokeStyle = K; g.stroke();
      ret(g, x - w / 2, y - r * 0.85, w, r * 1.6, r * 0.35); g.fillStyle = '#fff3dc'; g.fill(); g.stroke();
      this.escrita(g, b, x, y, r * (b.length > 1 ? 0.95 : 1.2), K, null); return;
    }
    desenharBotaoControle(g, b, x, y, r, this.u.botoesControle, this.e.paleta.contorno, (c, l, a, e, t) => this.escrita(c, l, a, e, t, '#fff', null));
  }
  // Um botão do controle solto (ícone grande).
  botaoControle(ctx, b, x, y, r, esc = 1) {
    if (this.dedo) return;
    const w = larguraBotaoControle(b, r);
    const p = this.peca('c|' + b + '|' + r, w, r * 2, 10, (g) => this.pintarBotaoControle(g, b, w / 2, r, r));
    this.colar(ctx, p, x - w / 2, y - r, esc);
  }

  // Controle genérico grande.
  controle(ctx, x, y, w, op = {}) {
    const cor = op.cor || '#f4f1ea', h = w * 0.8;
    const p = this.peca('k|' + w + '|' + cor + '|' + !!op.apagado, w, h, 12, (g) => {
      desenharControle(g, w / 2, h * 0.48, w, { cor, apagado: op.apagado, cores: this.u.botoesControle, contorno: this.e.paleta.contorno });
    });
    this.colar(ctx, p, x - w / 2, y - h * 0.48, op.esc || 1);
  }

  // ------------------------------------------------------------ PÍLULA DE DIAMANTES
  // xd = borda direita (margem segura). muda = o número está contando (não guarda a peça do texto).
  pilula(ctx, valor, xd, y, op = {}) {
    const c = this.u.pilula, h = op.altura || c.altura, tam = op.tam || c.tamanho, s = String(valor);
    const w = Math.ceil((this.largura(s, tam) + h * 1.45) / 8) * 8;
    const p = this.peca('l|' + w + '|' + h, w, h, 8, (g) => {
      ret(g, 0, 0, w, h, h / 2); g.fillStyle = c.fundo; g.fill(); g.lineWidth = 6; g.strokeStyle = this.e.paleta.contorno; g.stroke();
      ret(g, 5, 5, w - 10, h - 10, h / 2 - 5); g.lineWidth = 3; g.strokeStyle = 'rgba(255,255,255,0.25)'; g.stroke();
      diamante(g, this.e, h * 0.58, h / 2, h * 0.6);
    });
    this.colar(ctx, p, xd - w, y - h / 2);
    brilhosGema(ctx, this.e, xd - w + h * 0.58, y, h * 0.6);
    this.texto(ctx, s, xd - h * 0.42, y + 2, tam, { alinhar: 'right', cor: this.e.ui.diamante.claro, muda: op.muda });
    return { x: xd - w + h * 0.58, y, w };
  }
  // brilho = prêmio grande: os dois brilhos piscam por cima da pedra
  diamante(ctx, x, y, tam, brilho = false) {
    const w = tam * LARGURA_GEMA, p = this.peca('m|' + tam, w, tam, 5, (g) => diamante(g, this.e, w / 2, tam / 2, tam));
    this.colar(ctx, p, x - w / 2, y - tam / 2);
    if (brilho) brilhosGema(ctx, this.e, x, y, tam);
  }
  estrela(ctx, x, y, r, cheia, esc = 1) {
    const p = this.peca('s|' + r + '|' + cheia, r * 2, r * 2, 10, (g) => estrela(g, this.e, r, r, r, cheia));
    this.colar(ctx, p, x - r, y - r, esc);
  }

  // ------------------------------------------------------------ BARRA GROSSA (atributos); marca = risco mostrando a base
  // ganho (opcional) = { frac, cor }: até onde a barra vai crescer, em outra cor (v0.18.2)
  barra(ctx, x, y, w, h, frac, cor, marca, ganho) {
    const f = Math.round(Math.max(0, Math.min(1, frac)) * 100) / 100, mk = marca === undefined ? -1 : Math.round(marca * 100) / 100;
    const p = this.peca('r|' + w + '|' + h + '|' + f + '|' + cor + '|' + mk + (ganho ? '|' + ganho.frac.toFixed(3) + ganho.cor : ''), w, h, 6, (g) => {
      const r = h / 2, K = this.e.paleta.contorno, lc = Math.max(h, w * f);
      ret(g, 0, 0, w, h, r); g.fillStyle = this.e.ui.fundoBarra; g.fill();
      g.save(); g.clip();
      if (ganho) { ret(g, 0, 0, Math.max(lc, w * Math.min(1, ganho.frac)), h, r); g.fillStyle = ganho.cor; g.fill(); }
      if (f > 0) {
        ret(g, 0, 0, lc, h, r); g.fillStyle = cor; g.fill();
        ret(g, r * 0.6, h * 0.16, Math.max(0, lc - r * 1.2), h * 0.24, h * 0.12); g.fillStyle = 'rgba(255,255,255,0.42)'; g.fill();
      }
      if (mk >= 0) { g.fillStyle = K; g.fillRect(w * mk - 2, 0, 4, h); }
      g.restore();
      ret(g, 0, 0, w, h, r); g.lineWidth = 5; g.strokeStyle = K; g.stroke();
    });
    this.colar(ctx, p, x, y);
  }

  // ------------------------------------------------------------ OPÇÕES: abas, linha, deslizante, chave, escolha
  aba(ctx, s, icone, x, y, w, h, ativa) {
    const c = ativa ? this.u.cores.laranja : this.u.cores.cinza;
    const p = this.peca('a|' + s + '|' + w + '|' + h + '|' + ativa, w, h, 10, (g) => {
      const K = this.e.paleta.contorno;
      g.save(); g.beginPath(); g.rect(-10, -10, w + 20, h + 10); g.clip();   // a aba "entra" no painel embaixo
      ret(g, 0, 0, w, h + 40, 30); g.fillStyle = c.face; g.fill(); g.lineWidth = 7; g.strokeStyle = K; g.stroke();
      ret(g, 16, 9, w - 32, h * 0.18, h * 0.09); g.fillStyle = 'rgba(255,255,255,0.4)'; g.fill();
      g.restore();
      const tam = h * 0.42, si = h * 0.22, lt = this.largura(s, tam), x0 = (w - lt - si * 2 - 16) / 2;
      this.iconeContornado(g, icone, x0 + si, h / 2 + 2, si, '#fff', 4);
      this.escrita(g, s, x0 + si * 2 + 16, h / 2 + 4, tam, '#fff', K, 'left');
    });
    this.colar(ctx, p, x, y);
  }

  // Fundo de uma linha de opção: ícone num selo e nome à esquerda; o controle vai à direita. Devolve o y (pulinho).
  linha(ctx, id, nome, icone, x, y, w, h, foco, corSelo = 'laranja') {
    if (foco) {
      const t = this.tempoFoco(id), pu = this.u.foco.pulinho;
      if (t < pu.duracao) y -= Math.sin(t / pu.duracao * PI) * pu.altura * 0.6;
      this.anelFoco(ctx, x, y, w, h, 28);
    }
    const p = this.peca('n|' + nome + '|' + icone + '|' + w + '|' + h + '|' + foco, w, h, 8, (g) => {
      const K = this.e.paleta.contorno, r = h * 0.34;
      ret(g, 0, 0, w, h, 28); g.fillStyle = foco ? '#ffedc0' : '#f3e3c3'; g.fill(); g.lineWidth = 6; g.strokeStyle = K; g.stroke();
      g.beginPath(); g.arc(h * 0.58, h / 2, r, 0, 7); g.fillStyle = this.u.cores[corSelo].face; g.fill(); g.lineWidth = 5; g.stroke();
      this.iconeContornado(g, icone, h * 0.58, h / 2, r * 0.56, '#fff', 3.5);
      this.escrita(g, nome, h * 1.12, h / 2 + 2, h * 0.4, K, null, 'left');
    });
    this.colar(ctx, p, x, y);
    return y;
  }

  deslizante(ctx, v, n, x, y, w) {
    const h = 34, mg = 34;
    const p = this.peca('z|' + v + '|' + w, w, h * 2, mg, (g) => {
      const K = this.e.paleta.contorno, cy = h, f = w * v / n, am = this.u.cores.amarelo;
      ret(g, 0, cy - h / 2, w, h, h / 2); g.fillStyle = this.e.ui.fundoBarra; g.fill();
      g.save(); g.clip(); g.fillStyle = this.u.cores.verde.face; g.fillRect(0, 0, f, h * 2); g.fillStyle = 'rgba(255,255,255,0.4)'; g.fillRect(0, cy - h * 0.34, f, h * 0.2); g.restore();
      ret(g, 0, cy - h / 2, w, h, h / 2); g.lineWidth = 6; g.strokeStyle = K; g.stroke();
      g.beginPath(); g.arc(f, cy + 4, h * 0.86, 0, 7); g.fillStyle = am.base; g.fill(); g.stroke();
      g.beginPath(); g.arc(f, cy - 1, h * 0.86, 0, 7); g.fillStyle = am.face; g.fill(); g.stroke();
      g.beginPath(); g.ellipse(f, cy - h * 0.42, h * 0.42, h * 0.16, 0, 0, 7); g.fillStyle = 'rgba(255,255,255,0.6)'; g.fill();
    });
    this.colar(ctx, p, x, y - h);
  }

  chave(ctx, ligada, sim, nao, xd, y) {
    const w = 210, h = 70;
    const p = this.peca('v|' + ligada + '|' + sim + nao, w, h, 10, (g) => {
      const K = this.e.paleta.contorno, xb = ligada ? w - h / 2 : h / 2;
      ret(g, 0, 0, w, h, h / 2); g.fillStyle = ligada ? this.u.cores.verde.face : this.u.cores.cinza.base; g.fill(); g.lineWidth = 6; g.strokeStyle = K; g.stroke();
      this.escrita(g, ligada ? sim : nao, ligada ? (w - h) / 2 + 8 : h + (w - h) / 2 - 8, h / 2 + 2, 34, '#fff', K);
      g.beginPath(); g.arc(xb, h / 2 + 4, h * 0.44, 0, 7); g.fillStyle = '#c9b79b'; g.fill(); g.stroke();
      g.beginPath(); g.arc(xb, h / 2 - 1, h * 0.44, 0, 7); g.fillStyle = '#fff3dc'; g.fill(); g.stroke();
    });
    this.colar(ctx, p, xd - w, y - h / 2);
  }

  escolha(ctx, s, xd, y, w, foco) {
    const h = 70;
    const p = this.peca('e|' + s + '|' + w + '|' + foco, w, h, 10, (g) => {
      const K = this.e.paleta.contorno;
      ret(g, 0, 0, w, h, h / 2); g.fillStyle = this.u.cores.azul.face; g.fill(); g.lineWidth = 6; g.strokeStyle = K; g.stroke();
      ret(g, 30, 8, w - 60, 13, 6); g.fillStyle = 'rgba(255,255,255,0.35)'; g.fill();
      this.escrita(g, s, w / 2, h / 2 + 2, 34, '#fff', K);
      for (const d of [-1, 1]) {
        const cx = w / 2 + d * (w / 2 - 32);
        g.beginPath(); g.moveTo(cx + d * 10, h / 2); g.lineTo(cx - d * 8, h / 2 - 15); g.lineTo(cx - d * 8, h / 2 + 15); g.closePath();
        g.lineWidth = 9; g.strokeStyle = K; g.stroke(); g.fillStyle = foco ? this.u.foco.cor : '#fff'; g.fill();
      }
    });
    this.colar(ctx, p, xd - w, y - h / 2);
  }

  // ------------------------------------------------------------ BALÃO DA GUIA
  // im = retrato ({ img, pronta }); (x, y) = centro do retrato; lado = onde fica o balão; u = 0..1 aparecendo.
  balao(ctx, im, s, x, y, cfg, lado, u) {
    if (u <= 0) return;
    const al = ctx.globalAlpha, sobe = Math.sin(this.t * 2.2) * 6, k = u < 1 ? 1 + Math.sin(u * PI) * 0.12 : 1;
    const esq = lado === 'esquerda', chave = 'o|' + s + '|' + lado + '|' + cfg.larguraTexto + '|' + cfg.tamanho + (cfg.semBico ? '|s' : '');
    let p = this.pecas.get(chave);
    if (p) p.q = this.quadroN;
    else {
      const ls = this.quebrar(s, cfg.tamanho, cfg.larguraTexto), lh = cfg.tamanho * 1.28;
      let wt = 0;
      for (const l of ls) wt = Math.max(wt, this.largura(l, cfg.tamanho));
      const w = wt + 64, h = ls.length * lh + 46;
      p = this.peca(chave, w, h, 40, (g) => {
        const K = this.e.paleta.contorno, r = 30;
        const bico = () => { if (cfg.semBico) return g.beginPath(); const a = esq ? w - 3 : 3, d = esq ? 1 : -1; g.beginPath(); g.moveTo(a, h / 2 - 20); g.lineTo(a + d * 32, h / 2 + 6); g.lineTo(a, h / 2 + 20); };
        g.lineWidth = 12; g.strokeStyle = K;
        ret(g, 0, 6, w, h, r); g.stroke(); ret(g, 0, 0, w, h, r); g.stroke(); bico(); g.stroke();
        ret(g, 0, 6, w, h, r); g.fillStyle = '#d9b98a'; g.fill();
        g.fillStyle = '#fffaf0'; ret(g, 0, 0, w, h, r); g.fill(); bico(); g.fill();
        ls.forEach((l, i) => this.escrita(g, l, 32, 25 + lh * (i + 0.5), cfg.tamanho, K, null, 'left'));
      });
    }
    ctx.globalAlpha = al * Math.min(1, u * 1.6);
    let wr = cfg.altura;
    if (im && im.pronta) {
      wr = cfg.altura * im.img.width / im.img.height;
      const r = this.peca('q|' + im.img.src.slice(-18) + '|' + cfg.altura, wr, cfg.altura, 2, (g) => { g.imageSmoothingQuality = 'high'; g.drawImage(im.img, 0, 0, wr, cfg.altura); });
      this.colar(ctx, r, x - wr / 2, y - cfg.altura / 2 + sobe, k);
    }
    this.colar(ctx, p, esq ? x - wr / 2 - 34 - p.w : x + wr / 2 + 34, y - p.h / 2, k);
    ctx.globalAlpha = al;
  }

  // ------------------------------------------------------------ IMAGEM pronta no tamanho certo (w = largura na tela)
  figura(ctx, chave, img, x, y, w, esc = 1) {
    const h = w * img.height / img.width;
    const p = this.peca('w|' + chave + '|' + Math.round(w), w, h, 1, (g) => { g.imageSmoothingQuality = 'high'; g.drawImage(img, 0, 0, w, h); });
    this.colar(ctx, p, x - w / 2, y - h, esc);   // (x, y) = centro da base
    return h;
  }

  // O menor arquivo do logotipo que basta para esta largura na tela (nunca aumenta se houver maior).
  fonteLogo(largura) {
    const a = arquivoLogo(this.u, largura * this.k);
    return a && imagem(a);
  }

  // ------------------------------------------------------------ LOGOTIPO (t = segundos desde que a tela abriu)
  logo(ctx, x, y, largura, t) {
    let l = this.logos.get(largura);
    if (!l) {
      const im = this.fonteLogo(largura);
      if (im && !im.pronta && !im.erro) return;   // ainda baixando: aparece quando chegar
      l = im && im.pronta ? criarLogoImagem(im.img, this.u.logo, largura, this.k) : criarLogo(this.e, this.u.logo, largura, this.k);
      this.logos.set(largura, l);
    }
    l.desenhar(ctx, x, y, t);
  }
}

// w = largura em pixels de verdade. Também usada na abertura, para baixar só o logotipo da tela inicial (v0.41.0).
export function arquivoLogo(u, w) {
  const l = u.logo.imagens || [];
  let m = l[0];
  for (const i of l) if (i.largura >= w ? m.largura < w || i.largura < m.largura : m.largura < w && i.largura > m.largura) m = i;
  return m ? m.arquivo : null;
}

// Fundo ilustrado pintado uma vez no tamanho da tela (com recorte, desfoque e escurecimento).
// cfg = item de ui.fundos; k = resolução interna. Devolve um canvas opaco.
export function prepararFundo(img, cfg, W, H, k) {
  const tela = (w, h, opaco) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); const g = c.getContext('2d', { alpha: !opaco }); g.imageSmoothingQuality = 'high'; return [c, g]; };
  const [c, g] = tela(W * k, H * k, true), z = cfg.zoom || 1, w = c.width * z, h = c.height * z;
  const x = -(w - c.width) * (cfg.x || 0), y = -(h - c.height) * (cfg.y || 0);
  if (cfg.desfoque) {
    // desfoque por redução (igual em todo navegador): encolhe pela metade em passos e estica de volta
    const passos = Math.max(1, Math.round(Math.log2(cfg.desfoque * k)));
    let [a, ga] = tela(c.width, c.height);
    ga.drawImage(img, x, y, w, h);
    const pilha = [];
    for (let i = 0; i < passos; i++) { pilha.push([a.width, a.height]); const [b, gb] = tela(a.width / 2, a.height / 2); gb.drawImage(a, 0, 0, b.width, b.height); a = b; }
    while (pilha.length) { const [lw, lh] = pilha.pop(), [b, gb] = tela(lw, lh); gb.drawImage(a, 0, 0, lw, lh); a = b; }
    g.drawImage(a, 0, 0);
  } else g.drawImage(img, x, y, w, h);
  if (cfg.escurecer) { g.fillStyle = 'rgba(30,18,10,' + cfg.escurecer + ')'; g.fillRect(0, 0, c.width, c.height); }
  if (cfg.esquerda) {
    const r = g.createLinearGradient(0, 0, c.width * 0.6, 0);
    r.addColorStop(0, 'rgba(30,18,10,' + cfg.esquerda + ')'); r.addColorStop(0.55, 'rgba(30,18,10,' + cfg.esquerda * 0.6 + ')'); r.addColorStop(1, 'rgba(30,18,10,0)');
    g.fillStyle = r; g.fillRect(0, 0, c.width * 0.6, c.height);
  }
  return c;
}
