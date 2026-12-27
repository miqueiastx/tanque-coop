// ============================================================================
// OBJETOS DESTRUTÍVEIS (motor) — casas, árvores, cercas... do cenário levam dano
// das explosões próximas e, quando a resistência acaba:
//   'trocar'  vira outra imagem (casa -> casa destruída), soltando pedaços e poeira;
//   'tombar'  gira em volta do pé, bate no chão, quica e some (com "para": cai com outra imagem);
//   'quebrar' parte-se em cacos que voam (src/engine/destrocos.js);
//   'bolas'   desmancha em bolas redondas (boneco de neve).
// Só visual: não tem corpo físico e não bloqueia ninguém.
//
// Desempenho: os cacos de cada TIPO de objeto são cortados uma vez (preparar, no começo
// da partida) e reaproveitados em qualquer tamanho; tombar usa a própria imagem pronta.
// Quem quebra, como e com que força: data/destruicao.js, bloco "objetos".
//
// acoes: lancar(caco, cx, cy, cfg), poeira(x, y, largura, altura, cores, n), som(id, x),
//   diamantes(n, x, y), fogo(x, y, cfg) — cfg = campo "fogo" da regra (v0.30.0: barril da ponte)
// ============================================================================
import { imagem } from './imagens.js';
import { preRenderizar } from './desenho.js';
import { figura, quebrar, bolas } from './destrocos.js';

export const INTEIRO = 0, TROCADO = 1, TOMBANDO = 2, SUMIU = 3;

export class ObjetosDestrutiveis {
  constructor(cenario, cfg) {
    this.c = cenario;
    this.cfg = cfg;
    this.regras = new Map();     // objeto -> regra completa (padrão + a dele) ou null
    this.cacos = new Map();      // objeto -> lista de figuras
    this.ativos = [];            // objetos tombando ou assentando no chão
    this.caco = { fig: null, x: 0, y: 0, ang: 0, sx: 1, modo: 0, escala: 1 };
    const doCenario = (cfg && cfg.ligada && cenario.paisagem && cfg.objetos[cenario.paisagem.id]) || {};
    for (const o of cenario.objetos) {
      if (!this.regras.has(o.objeto)) this.regras.set(o.objeto, doCenario[o.objeto] ? { ...cfg.objetos.padrao, ...doCenario[o.objeto] } : null);
      const r = o.regra = this.regras.get(o.objeto);
      if (r && r.para && cenario.paisagem.objetos[r.para]) o.troca = cenario.versaoTrocada(o, r.para);
    }
    this.restaurar();
  }

  // Tudo inteiro de novo (partida nova).
  restaurar() {
    this.ativos.length = 0;
    for (const o of this.c.objetos) { o.estado = INTEIRO; o.alfa = 1; o.ang = 0; o.resistencia = o.regra ? o.regra.resistencia : 0; }
  }

  // Some com o que estiver entre x0 e x1, sem quebrar nada (lugar de um chefe que fica preso no chão).
  tirar(x0, x1) { for (const o of this.c.objetos) if (o.dir > x0 && o.esq < x1) { o.estado = SUMIU; const i = this.ativos.indexOf(o); if (i >= 0) this.ativos.splice(i, 1); } }

  // Copia o estado de outro cenário do MESMO mapa (a resolução mudou no meio da partida):
  // o que já caiu continua caído.
  herdar(outro) {
    const meus = this.c.objetos, dele = outro.c.objetos;
    for (let i = 0; i < meus.length; i++) {
      const o = meus[i], q = dele[i];
      for (const k of ['estado', 'alfa', 'ang', 'resistencia', 'y', 'yAlvo', 'descendo', 'vy', 'lado', 'vang', 't']) o[k] = q[k];
      if (o.troca && q.troca) { o.troca.y = q.troca.y; o.troca.yAlvo = q.troca.yAlvo; }
      if (outro.ativos.includes(q)) this.ativos.push(o);
    }
  }

  // Corta os cacos de um tipo. Devolve false se a imagem ainda não chegou.
  preparar(nome) {
    if (this.cacos.has(nome)) return true;
    const r = this.regras.get(nome), c = this.c, o = c.objetos.find((q) => q.objeto === nome);
    if (!r || r.acao === 'tombar') { this.cacos.set(nome, []); return true; }
    const im = imagem(o.info.arquivo);
    if (!im.pronta) return false;
    const k = c.tela.escala, res = c.ppm * k;
    const tela = preRenderizar(o.info.largura * k, o.info.altura * k, (g, w, h) => {
      g.imageSmoothingQuality = 'high'; g.drawImage(im.img, 0, 0, w, h);
      if (o.camada === 'atras') c.pintarVeu(g, w, h);
    });
    const f = figura(tela, 0, 0, tela.width, tela.height, 1 / res);
    this.cacos.set(nome, r.acao === 'bolas' ? bolas(f, r.bolas, res) : quebrar(f, r.pedacos[0], r.pedacos[1], res, 3));
    return true;
  }
  // Todos os tipos do mapa (ou só um); ctx = manda os cacos já para a placa de vídeo.
  prepararTudo(ctx, so) {
    for (const nome of this.regras.keys()) {
      if (so && nome !== so) continue;
      if (!this.preparar(nome)) continue;
      const f = this.cacos.get(nome)[0];
      if (f && ctx) ctx.drawImage(f.canvas, f.x, f.y, f.w, f.h, 0, 0, 1, 1);
    }
  }

  // Explosão em (x, y): raio em metros, dano no centro.
  explosao(x, y, raio, dano, acoes) {
    const cf = this.cfg.objetos, lista = this.c.objetos, forca = dano * raio / cf.raioReferencia;
    for (let i = 0; i < lista.length; i++) {
      const o = lista[i];
      if (!o.regra || o.estado !== INTEIRO) continue;
      const R = raio + o.regra.alcance;
      if (o.dir < x - R || o.esq > x + R) continue;
      const folga = (o.dir - o.esq) * 0.1, topo = o.y + o.hPx / this.c.ppm;
      const dx = Math.max(o.esq + folga - x, 0, x - o.dir + folga), dy = Math.max(o.y - y, 0, y - topo);
      const d = Math.sqrt(dx * dx + dy * dy);
      if (d >= R) continue;
      o.resistencia -= forca * (1 - d / R);
      if (o.resistencia <= 0) this.destruir(o, x, y, acoes);
    }
  }

  // v0.28.0 (punho-foguete): o primeiro objeto inteiro que contém o ponto (com folga m), ou null.
  tocar(x, y, m = 0) {
    const lista = this.c.objetos;
    for (let i = 0; i < lista.length; i++) {
      const o = lista[i];
      if (!o.regra || o.estado !== INTEIRO || x < o.esq || x > o.dir) continue;
      const folga = (o.dir - o.esq) * 0.2 - m;
      if (x > o.esq + folga && x < o.dir - folga && y > o.y - m && y < o.y + o.hPx / this.c.ppm * 0.92 + m) return o;
    }
    return null;
  }
  // Pancada direta em um objeto.
  bater(o, dano, x, y, acoes) { o.resistencia -= dano; if (o.resistencia <= 0) this.destruir(o, x, y, acoes); }

  destruir(o, x, y, acoes) {
    const r = o.regra, ppm = this.c.ppm, w = o.wPx / ppm, h = o.hPx / ppm, meio = (o.esq + o.dir) / 2;
    acoes.som(r.som, meio);
    if (r.diamantes) acoes.diamantes(r.diamantes, meio, o.y + h);
    if (r.fogo && acoes.fogo) acoes.fogo(meio, o.y + h * 0.5, r.fogo);   // só o efeito: não machuca ninguém
    acoes.poeira(meio, o.y, w, r.acao === 'tombar' ? h * 0.35 : h, r.cores, r.particulas);
    if (r.acao === 'tombar') {
      o.estado = TOMBANDO; o.lado = x > o.x ? -1 : 1; o.ang = 0.02; o.vang = r.tombar.arranque; o.t = -1;
      this.ativos.push(o);
      return;
    }
    o.estado = o.troca ? TROCADO : SUMIU;
    const l = this.cacos.get(o.objeto) || [], n = Math.ceil(Math.min(l.length, r.pecas) * this.cfg.objetos.fracaoPecas);
    const p = this.caco, sx = o.espelhar ? -1 : 1;
    p.escala = o.esc; p.sx = sx;
    // espalha a escolha pela lista toda (e não só o canto de cima)
    for (let i = 0; i < n; i++) {
      const f = l[Math.floor((i + 0.5) * l.length / n)];
      p.fig = f; p.x = meio + f.cx * sx * o.esc; p.y = o.y + h / 2 + f.cy * o.esc;
      acoes.lancar(p, x, Math.min(y, o.y), r);
    }
  }

  // Alguma coisa mudou no chão entre x0 e x1 (cratera): os objetos descem até ele.
  assentar(x0, x1) {
    const lista = this.c.objetos;
    for (let i = 0; i < lista.length; i++) {
      const o = lista[i];
      if (o.dir < x0 || o.esq > x1 || o.estado === SUMIU) continue;
      o.yAlvo = this.c.alturaObjeto(o);
      if (o.troca) o.troca.yAlvo = this.c.alturaObjeto(o.troca);
      if (!o.descendo && o.estado !== TOMBANDO) this.ativos.push(o);
      o.descendo = true; o.vy = 0;
    }
  }

  atualizar(dt, gravidade, terreno, acoes) {
    for (let i = this.ativos.length - 1; i >= 0; i--) {
      const o = this.ativos[i];
      if (o.descendo) {
        o.vy += gravidade * dt;
        const q = o.vy * dt, a = o.y - q <= o.yAlvo, b = !o.troca || o.troca.y - q <= o.troca.yAlvo;
        o.y = a ? Math.min(o.y, o.yAlvo) : o.y - q;
        if (o.troca) o.troca.y = b ? Math.min(o.troca.y, o.troca.yAlvo) : o.troca.y - q;
        if (a && b) o.descendo = false;
      }
      if (o.estado !== TOMBANDO) { if (!o.descendo) this.ativos.splice(i, 1); continue; }
      const t = o.regra.tombar, h = o.hPx / this.c.ppm;
      if (o.t >= 0) {                       // no chão: espera e some
        o.t += dt;
        o.alfa = Math.min(1, (t.espera + t.sumir - o.t) / t.sumir);
        if (o.alfa <= 0) { o.estado = SUMIU; this.ativos.splice(i, 1); }
        continue;
      }
      // pêndulo invertido: quanto mais tombado, mais rápido cai
      o.vang += 1.5 * gravidade / h * Math.sin(Math.max(0.05, o.ang)) * t.peso * dt;
      o.ang += o.vang * dt;
      // ângulo em que a copa encosta no chão daquele lado
      const L = h * 0.75, fim = Math.PI / 2 - Math.atan2(terreno.alturaEm(o.x + o.lado * L) - o.y - 0.2, L);
      if (o.ang < fim) continue;
      o.ang = fim;
      const px = o.x + o.lado * h * 0.6;
      if (o.vang > 0.7) {
        acoes.poeira(px, terreno.alturaEm(px), h * 0.8, 0.8, o.regra.cores, Math.ceil(o.regra.particulas * Math.min(1, o.vang / 3)));
        if (o.vang > 1.5) acoes.som(o.regra.somQueda || o.regra.som, px);
        o.vang *= -t.quique;
      } else o.t = 0;
    }
  }

  // Objeto tombando: gira em volta do pé. (px, py) = pé na tela interna; z = zoom.
  desenharTombando(ctx, o, canvas, px, py, z, k) {
    const a = o.ang * o.lado, c = Math.cos(a) * z, s = Math.sin(a) * z, enterrado = (this.c.afundar || 0) * this.c.ppm * k;
    ctx.globalAlpha = Math.max(0, o.alfa);
    ctx.setTransform(c, s, -s, c, px, py - enterrado * z);
    ctx.drawImage(canvas, -o.peXPx * k, -o.hPx * k + enterrado);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
  }
}
