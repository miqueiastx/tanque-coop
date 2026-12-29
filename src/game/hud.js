// HUD da partida (as telas de menu ficam em telas.js). Letras grandes para ler na TV a 2-3 m.
// Coordenadas de tela lógica 1920x1080. Cores e tamanhos vêm de data/ajustes.js (bloco hud).
import { formatar } from '../engine/matematica.js';
import { fonteCss, forma, caminhoCirculo, caminhoRetanguloArredondado, barra as barraEstilo } from '../engine/desenho.js';
import { Telas } from './telas.js';
import { desenharIcone } from './icones.js';
import { toque } from '../engine/toque.js';
import { ESTADOS_MENU } from './menus.js';

let W = 1920;   // na partida pelo celular a tela é mais larga (tela.W)
const H = 1080;
import { Rastro, Paleta, Assinatura } from './barra-vida.js';

export class Hud {
  constructor(textos, controles, cfg, estilo, fichas) {
    this.estilo = estilo;           // data/estilo.js (paleta, fonte, contornos)
    this.t = textos;
    this.c = controles;
    this.cfg = cfg;
    this.cores = cfg.cores;
    this.msg = '';
    this.alvoDiamantes = { x: 1920 / 2, y: 200 };
    this.textos = new Map();        // textos prontos (escrever)
    this.passosPulso = 12;          // degraus de brilho do pisca-pisca do topo (ajustes.graficos.hudPulso)
    this.escalaTexto = 1;           // resolução interna (tela.escala): definida pela partida
    this.pulsoDiamante = 0;
    this.msgTempo = 0;
    this.filaMsg = [];        // mensagens esperando a vez (uma por vez no centro)
    this.dicaLinhas = null;   // dica única (ex.: como o especial carrega)
    this.dicaTempo = 0;
    this.cache = {};
    this.camadaVinheta = null;
    this.paletaVida = new Paleta(cfg.vida.cores, cfg.vida.passagem);
    this.telas = new Telas(this, fichas);   // menus, pausa e resultado (src/game/telas.js)
  }

  // Mensagem central. Se já houver uma na tela, entra na fila (no máximo
  // ajustes.hud.mensagens.fila esperando; repetidas são ignoradas).
  // "{especial}" nos textos vira o botão (ou a tecla) que o jogador usa (v0.53.0).
  comBotao(s) { return s.replace('{especial}', this.c.rotulos.especial); }
  corRotulo(r) { const c = this.c.coresRotulos; return (!this.c.rotulos.tecla && c[r]) || c.LB; }   // tecla: sempre a cor neutra
  mensagem(txt, tempo) {
    const m = { txt, tempo: tempo || 2.2 };
    if (!(this.msgTempo > 0)) { this.msg = m.txt; this.msgTempo = m.tempo; return; }
    if (txt === this.msg || this.filaMsg.some((f) => f.txt === txt)) return;
    if (this.filaMsg.length >= this.cfg.mensagens.fila) this.filaMsg.shift();
    this.filaMsg.push(m);
  }
  dica(linhas, tempo) { this.dicaLinhas = linhas; this.dicaTempo = tempo; }
  atualizar(dt, p) {
    this.atualizarVidas(p, dt);
    if (this.msgTempo > 0) this.msgTempo -= dt;
    if (!(this.msgTempo > 0) && this.filaMsg.length) {
      const m = this.filaMsg.shift();
      this.msg = m.txt; this.msgTempo = m.tempo;
    }
    if (this.dicaTempo > 0 && !this.falando) this.dicaTempo -= dt;   // com alguém falando, a dica espera a vez (v0.18.2)
    if (this.pulsoDiamante > 0) this.pulsoDiamante -= dt;
  }
  limpar() { this.falando = false; this.msgTempo = 0; this.dicaTempo = 0; this.filaMsg.length = 0; }

  // v0.25.0: com o quadro da dica aberto, a mensagem anda para a direita o bastante para não ficar atrás dele.
  centroMensagem(ctx, centro, y, tam) {
    const L = this.cfg.topo, topo = L.linhaDica + 34;
    if (!(this.dicaTempo > 0) || !this.dicaLinhas || this.falando || y + tam / 2 < topo || y - tam / 2 > topo + 30 + this.dicaLinhas.length * this.cfg.quadroDica.linha) return centro;
    if (this.msgMedida !== this.msg + tam) { this.msgMedida = this.msg + tam; ctx.save(); ctx.font = fonteCss(this.estilo, tam, tam >= this.estilo.fonte.tamanhos.subtitulo); this.msgLargura = ctx.measureText(this.msg).width; ctx.restore(); }
    return Math.max(centro, L.margem + this.cfg.quadroDica.largura + 40 + this.msgLargura / 2);
  }

  // Quadro da dica, embaixo do painel do Jogador 1 (aponta para a barra do especial).
  desenharDica(ctx) {
    if (!(this.dicaTempo > 0) || !this.dicaLinhas || this.falando) return;
    const L = this.cfg.topo, Q = this.cfg.quadroDica;
    const linhas = this.dicaLinhas, x = L.margem, y = L.linhaDica + 34, w = Q.largura, lh = Q.linha, h = 30 + linhas.length * lh;
    ctx.globalAlpha = Math.min(1, this.dicaTempo * 2);
    caminhoRetanguloArredondado(ctx, x, y, w, h, 22);
    ctx.fillStyle = this.estilo.ui.painelEscuro; ctx.fill();
    ctx.lineWidth = 4; ctx.strokeStyle = this.cores.especial; ctx.stroke();
    for (let i = 0; i < linhas.length; i++) {
      this.escrever(ctx, linhas[i], x + 24, y + 36 + i * lh, i === 0 ? Q.titulo : Q.texto, 'left', i === 0 ? this.cores.especial : this.cores.texto);
    }
    ctx.globalAlpha = 1;
  }

  // Aviso discreto quando o navegador não deixa salvar.
  avisoProgresso(ctx, p, y = H - 72) {
    if (!p.progresso || p.progresso.disponivel) return;
    ctx.globalAlpha = 0.85;
    this.escrever(ctx, '⚠ ' + this.t.progressoNaoSalvo, W - 96, y, 30, 'right', '#ffb36b');
    ctx.globalAlpha = 1;
  }

  // Monta textos só quando o valor muda (evita criar strings a cada quadro).
  texto(chave, molde, valores, valorChave) {
    const c = this.cache[chave];
    if (c && c.v === valorChave) return c.s;
    const s = formatar(molde, valores);
    this.cache[chave] = { v: valorChave, s };
    return s;
  }

  // Texto com contorno. v0.8.2: cada texto (texto + tamanho + cor) é desenhado UMA vez num
  // canvas pequeno e depois só copiado — strokeText a cada quadro pesava no Xbox. Mesmo visual.
  escrever(ctx, s, x, y, tam, alinhamento, cor) {
    if (tam < this.cfg.textoMinimo) tam = this.cfg.textoMinimo;   // só no celular (data/toque.js)
    // tamanho animado (não inteiro): desenha direto, senão criaria um canvas por quadro
    if (tam !== (tam | 0)) { this.escreverDireto(ctx, s, x, y, tam, alinhamento, cor); return; }
    const k = this.escalaTexto || 1, chave = s + '\u0001' + tam + '\u0001' + (cor || '');
    let e = this.textos.get(chave);
    if (e === undefined || typeof e === 'number') {
      // Só guarda um texto que já apareceu em alguns quadros (números que mudam toda hora
      // não viram canvas à toa): até lá, desenha direto.
      const vezes = (e || 0) + 1;
      if (vezes < 4) {
        if (this.textos.size >= 600) this.textos.delete(this.textos.keys().next().value);
        this.textos.set(chave, vezes);
        this.escreverDireto(ctx, s, x, y, tam, alinhamento, cor);
        return;
      }
      const f = this.estilo.fonte, lw = Math.max(f.contornoMinimo, tam * f.contorno);
      ctx.save();
      ctx.font = fonteCss(this.estilo, tam, tam >= f.tamanhos.subtitulo);
      const w = ctx.measureText(s).width;
      ctx.restore();
      const pad = Math.ceil(lw) + 2, h = Math.ceil(tam * 1.5) + pad * 2;
      const c = document.createElement('canvas');
      c.width = Math.max(1, Math.ceil((w + pad * 2) * k)); c.height = Math.max(1, Math.ceil(h * k));
      const g = c.getContext('2d');
      g.scale(k, k);
      this.escreverDireto(g, s, pad, h / 2, tam, 'left', cor);
      e = { c, w, pad, h };
      this.textos.delete(chave);
      if (this.textos.size >= 600) this.textos.delete(this.textos.keys().next().value);   // mais antigo sai
      this.textos.set(chave, e);
    }
    const x0 = alinhamento === 'center' ? x - e.w / 2 : alinhamento === 'right' ? x - e.w : x;
    ctx.drawImage(e.c, Math.round((x0 - e.pad) * k) / k, Math.round((y - e.h / 2) * k) / k, e.c.width / k, e.c.height / k);
  }

  escreverDireto(ctx, s, x, y, tam, alinhamento, cor) {
    const f = this.estilo.fonte;
    ctx.font = fonteCss(this.estilo, tam, tam >= f.tamanhos.subtitulo);
    ctx.textAlign = alinhamento;
    ctx.textBaseline = 'middle';
    ctx.lineWidth = Math.max(f.contornoMinimo, tam * f.contorno);
    ctx.lineJoin = 'round';
    ctx.strokeStyle = this.estilo.paleta.contorno;
    ctx.strokeText(s, x, y);
    ctx.fillStyle = cor || this.cores.texto;
    ctx.fillText(s, x, y);
  }

  // Barra arredondada com contorno marrom e brilho chapado (src/engine/desenho.js).
  barra(ctx, x, y, w, h, frac, cor, rastro, clarao) { barraEstilo(ctx, this.estilo, x, y, w, h, frac, cor, rastro, clarao); }

  // Diamantes ganhos: "+N" sobe onde o inimigo caiu e depois voa até o contador
  // (posição gravada quando o contador é desenhado). Desenhado depois do contador.
  diamantesVoando(ctx, p) {
    const dv = this.cfg.diamantesVoando, cam = p.camera, alvo = this.alvoDiamantes;
    for (let i = 0; i < p.flutuantes.length; i++) {
      const fl = p.flutuantes[i];
      if (fl.t < 0) continue;
      let x = cam.telaX(fl.x), y = cam.telaY(fl.y);
      // diamante a mais do Ímã Guloso: pisca enquanto sobe
      if (fl.extra && fl.t <= dv.subir) ctx.globalAlpha = 0.45 + 0.55 * (Math.sin(fl.t * 28) > 0 ? 1 : 0);
      if (fl.t > dv.subir) {
        const u = Math.min(1, (fl.t - dv.subir) / dv.voar), e = u * u * (3 - 2 * u);
        x += (alvo.x - x) * e;
        y += (alvo.y - y) * e - Math.sin(u * Math.PI) * 120;
        ctx.globalAlpha = 1 - u * 0.3;
      }
      const tam = dv.tamanho * (fl.t > dv.subir ? 1 - 0.35 * Math.min(1, (fl.t - dv.subir) / dv.voar) : Math.min(1, 0.5 + fl.t * 3));
      this.telas.saldo(ctx, fl.texto, x, y, tam, 'center');
      ctx.globalAlpha = 1;
    }
  }
  // Resolução interna nova: textos e camadas prontos são refeitos.
  mudarEscala(e) { this.telas.mudarEscala(e); this.escalaTexto = e; this.textos.clear(); this.camadaTopo = null; this.camadaVinheta = null; }
  // Entrou ou saiu do modo toque: tamanhos e textos mudaram (src/game/modo-toque.js).
  refazer() { this.cache = {}; this.msgMedida = null; this.camadaTopo = null; }

  chegouDiamante() { this.pulsoDiamante = this.cfg.diamantesVoando.pulso; }

  // Contador de diamantes da partida (pulsa quando chega um "+N").
  contadorDiamantes(ctx, valor, x, y, tam) {
    const k = this.pulsoDiamante > 0 ? 1 + 0.35 * (this.pulsoDiamante / this.cfg.diamantesVoando.pulso) : 1;
    const c = this.telas.saldo(ctx, valor, x, y, tam * k, 'left');
    this.alvoDiamantes.x = c.x; this.alvoDiamantes.y = c.y;
  }

  corVida(frac) { return this.paletaVida.cor(frac); }

  // Rastro de quem tem barra (v0.36.1). Os inimigos comuns só ganham o deles depois do primeiro dano.
  atualizarVidas(p, dt) {
    const V = this.cfg.vida, c = p.chefe;
    this.rastroDe(p.tanque, true).atualizar(dt, p.tanque.vida / p.tanque.vidaMax, V);
    if (p.base) this.rastroDe(p.base, true).atualizar(dt, p.base.vida / p.base.vidaMax, V);
    if (c) {
      const r = this.rastroDe(c, true);
      r.atualizar(dt, c.vida / c.vidaMax, V);
      if (c.estagio > r.estagio) { r.estagio = c.estagio; r.clarao = 1; }
    }
    this.rastrosDe(p.inimigos, dt, V); this.rastrosDe(p.torres, dt, V); this.rastrosDe(p.luta.lista, dt, V);
  }
  rastrosDe(lista, dt, V) { for (let i = 0; i < lista.length; i++) { const e = lista[i]; if (e.tomouDano && e.vivo && !e.chefe) this.rastroDe(e, false).atualizar(dt, e.vida / e.vidaMax, V); } }
  rastroDe(e, atual) { return e.rastroVida || (e.rastroVida = new Rastro(atual ? e.vida / e.vidaMax : 1)); }
  vRastro(e) { return e.rastroVida ? e.rastroVida.v : 0; }

  // Alguém está falando com balão na tela? (Aurora na fase bônus, apresentação do chefão)
  temFala(p) {
    if (p.estado === 'apresentacao') return true;
    const o = p.ondas;
    return !!(p.falaBonus && o && o.bonusModo && o.tempo < 7 && this.telas.u.aurora.guia && (!p.pintar || p.pintar.bonus !== false));
  }

  desenhar(ctx, p) {
    if (W !== p.tela.W) { W = p.tela.W; this.camadaTopo = null; this.camadaVinheta = null; }
    this.falando = this.temFala(p);
    // Menus, pausa e resultado: só a tela por cima (o HUD da partida sai, para não embolar).
    if (p.estado === 'fim' || p.estado === 'vitoria') this.diamantesVoando(ctx, p);
    // a base acabou de cair: só a cena, sem véu nem painel, até o resultado (ficha da base: queda.verRuina)
    if (p.estado === 'fim' && p.tempoFim < p.esperaResultado) { this.avisoSom(ctx, p); return; }
    if (p.estado === 'titulo' || p.estado === 'inicio' || p.estado === 'pausa' || p.estado === 'fim' || p.estado === 'vitoria' || ESTADOS_MENU.includes(p.estado)) {
      if (W === 1920) this.telas.desenhar(ctx, p);
      else { const ui = this.telas.ui; ui.dx = (W - 1920) / 2; ctx.save(); ctx.translate(ui.dx, 0); this.telas.desenhar(ctx, p); ctx.restore(); ui.dx = 0; }
      this.avisoSom(ctx, p);
      return;
    }
    // Apresentação do chefão: só as faixas, o cartão e a fala (sem o HUD da partida).
    if (p.estado === 'apresentacao' && p.apres) { p.apres.desenhar(ctx); this.avisoSom(ctx, p); return; }
    const t = p.tanque, d = p.drone, cam = p.camera, cfg = this.cfg;

    // --- Vinheta vermelha com vida baixa ---
    if (p.pintar.vinheta && t.vivo && t.vida / t.vidaMax < cfg.vidaBaixa) this.vinheta(ctx, p.tempo);

    // --- Barras flutuantes (sobre cada veículo) ---
    if (p.base && (!p.pintar || p.pintar.bonus !== false)) this.barraDaBase(ctx, p);
    if (t.vivo) {
      const b = cfg.barraTanque;
      const x = cam.telaX(t.x), y = cam.telaY(t.y) - b.acima;
      const f = t.vida / t.vidaMax;
      this.barra(ctx, x - b.largura / 2, y, b.largura, b.altura, f, this.corVida(f), this.vRastro(t));
    }
    const bi = cfg.barraInimigo;
    for (let i = 0; i < p.inimigos.length; i++) {
      const e = p.inimigos[i];
      if (!e.vivo || !e.tomouDano || e.chefe) continue; // o chefe usa a barra grande do topo
      const x = cam.telaX(e.x);
      if (x < -100 || x > W + 100) continue;
      this.barra(ctx, x - bi.largura / 2, cam.telaY(e.y) - bi.acima, bi.largura, bi.altura, e.vida / e.vidaMax, this.cores.vidaInimigo, this.vRastro(e));
    }
    for (let i = 0; i < p.torres.length; i++) {
      const tr = p.torres[i];
      if (!tr.vivo || !tr.tomouDano) continue;
      const x = cam.telaX(tr.x);
      if (x < -100 || x > W + 100) continue;
      this.barra(ctx, x - bi.largura / 2, cam.telaY(tr.topo) - bi.acima, bi.largura, bi.altura, tr.vida / tr.vidaMax, this.cores.vidaInimigo, this.vRastro(tr));
    }
    for (const q of p.luta.lista) {
      if (!q.vivo || q.semBarra || q.estado === 'chega' || p.estado === 'apresentacao') continue;
      const x = cam.telaX(q.x);
      if (x > -100 && x < W + 100) this.barra(ctx, x - bi.largura / 2, cam.telaY(q.y) - bi.acima, bi.largura, bi.altura, q.vida / q.vidaMax, this.cores.vidaInimigo, this.vRastro(q));
    }
    if (t.vivo && t.precisaDesvirar && !(t.progressoDesvirar > 0)) this.avisoDesvirar(ctx, p, t);
    if (p.dicaChefe) this.falaDoChefe(ctx, p);
    if (p.falaBonus && (!p.pintar || p.pintar.bonus !== false)) this.falaBonus(ctx, p);

    // --- Topo (barras, botões, onda/chefe): camada própria, refeita só onde algo mudou ---
    this.topoEmCamada(ctx, p);
    if (p.treino && (!p.pintar || p.pintar.objetos !== false)) p.ondas.desenharHud(ctx, p, this, W);
    this.diamantesVoando(ctx, p);
    if (p.ajudaJ2.pede || p.ajudaJ2.brilho) this.pedidoAoJ2(ctx, p);
    // vida consertada pelo Kit Remendo (texto verde que sobe; poucos valores, ficam prontos)
    for (let i = 0; p.numeros && i < p.numeros.length; i++) {
      const n = p.numeros[i];
      ctx.globalAlpha = Math.min(1, (1.6 - n.t) * 2.5);
      this.escrever(ctx, n.texto, cam.telaX(n.x), cam.telaY(n.y), 48, 'center', this.cores.vida);
      ctx.globalAlpha = 1;
    }

    // --- Mensagem central (ex.: "ONDA 3"); entre ondas ela desce para não
    // cobrir "Onda N completa!" (posições em ajustes.hud.mensagens) ---
    if (this.msgTempo > 0) {
      const M = this.cfg.mensagens;
      const entre = p.estado === 'jogando' && p.ondas.estado === 'pausa';
      const linha = entre ? (p.ondas.proximaEChefe ? M.linhaEntreOndasChefe : M.linhaEntreOndas) : M.linha;
      ctx.globalAlpha = Math.min(1, this.msgTempo * 2);
      const tam = entre ? M.tamanhoEntreOndas : M.tamanho;
      this.escrever(ctx, this.msg, this.centroMensagem(ctx, W / 2, H * linha, tam), H * linha, tam, 'center', this.cores.destaque);
      ctx.globalAlpha = 1;
    }
    this.desenharDica(ctx);
    // --- Entre ondas: "Onda 2 completa!" + contagem ---
    if (p.estado === 'jogando' && p.ondas.estado === 'pausa') this.entreOndas(ctx, p);

    this.avisoSom(ctx, p);
  }

  // TOPO DO HUD EM CAMADA PRÓPRIA (v0.8.3): as barras e botões ficam num canvas só deles,
  // dividido em regiões. Cada região tem uma "assinatura" (os números que mudam o desenho
  // dela, arredondados para pixels) e só é limpa e refeita quando a assinatura muda; nos
  // outros quadros a camada pronta é copiada. hudTopoCada = N confere só a cada N quadros.
  topoEmCamada(ctx, p) {
    const k = this.escalaTexto || 1, alt = this.cfg.topo.alturaCamada || 190;
    if (!this.camadaTopo) {
      this.camadaTopo = document.createElement('canvas');
      this.camadaTopo.width = Math.ceil(W * k); this.camadaTopo.height = Math.ceil(alt * k);
      this.gTopo = this.camadaTopo.getContext('2d');
      this.quadroTopo = 0;
      this.regioes = this.regioesDoTopo(alt);
    }
    if (this.quadroTopo++ % (this.topoCada || 1) === 0) {
      const r = this.regioes;
      for (let i = 0; i < r.length; i++) {
        const q = r[i], a = q.assinatura(p);
        if (a === q.ultima && q.p === p.tanque) continue;
        q.ultima = a; q.p = p.tanque;
        const g = this.gTopo, x0 = Math.floor(q.x0 * k), x1 = Math.ceil(q.x1 * k);
        g.setTransform(1, 0, 0, 1, 0, 0);
        g.clearRect(x0, 0, x1 - x0, this.camadaTopo.height);
        g.save();
        g.beginPath(); g.rect(x0, 0, x1 - x0, this.camadaTopo.height); g.clip();
        g.setTransform(k, 0, 0, k, 0, 0);
        q.pintar(g, p);
        g.restore();
      }
    }
    const c = this.camadaTopo;
    ctx.drawImage(c, 0, 0, c.width / k, c.height / k);
    // dica do especial (só nas primeiras partidas): embaixo da barra, por cima dos botões
    const L = this.cfg.topo, hab = p.habTanque;
    if (hab.tem('especial') && !hab.especialPronto && p.dicaEspecialAtiva && !this.falando) this.escrever(ctx, this.comBotao(this.t.especialCarregar), L.margem, L.linhaDica, L.textoBarra, 'left', this.cores.especial);
  }

  // Pisca em degraus (passosPulso por ciclo de brilho): entre dois degraus a região não é refeita.
  degrau(v) { return Math.round(v * this.passosPulso) / this.passosPulso; }

  regioesDoTopo() {
    const L = this.cfg.topo, self = this, r = [];
    const bx = L.margem, bxd = W - L.margem - L.larguraBarra, meio = L.espacoBotoes / 2;
    const x0 = bx + L.larguraBarra + meio + L.raioBotao * 0.2, xd = bxd - meio - L.raioBotao * 0.2;
    const nova = (x0, x1, assinatura, pintar) => r.push({ x0, x1, assinatura, pintar, ultima: NaN, p: null });
    const px = (f) => Math.round(Math.max(0, Math.min(1, f)) * L.larguraBarra);
    // barras do Jogador 1
    const s1 = new Assinatura();
    nova(0, x0 - meio, (p) => {
      const t = p.tanque, hab = p.habTanque, fv = t.vida / t.vidaMax;
      s1.de(px(fv)).de(px(self.vRastro(t))).de(self.paletaVida.indice(fv));
      if (hab.tem('especial')) s1.de(px(hab.prontidao('especial'))).de(hab.especialPronto ? 1 + self.degrau(0.5 + 0.5 * Math.sin(p.tempo * 8)) * self.passosPulso : 0);
      return s1.fim;
    }, (g, p) => self.barrasTanque(g, p));
    // botões LB / RB / Y
    const encs = ['lb', 'rb', 'especial'];
    for (let i = 0; i < encs.length && !toque.botoes; i++) {   // no toque, os botões ficam no polegar
      const x = x0 + i * L.espacoBotoes;
      nova(x - meio, x + meio, (p) => self.assinaturaBotaoTanque(p, encs[i]), (g, p) => self.habilidadeTanque(g, x, L.yBotoes, L.raioBotao, p, encs[i]));
    }
    // centro: onda ou chefe
    nova(x0 + 2 * L.espacoBotoes + meio, xd - 2 * L.espacoBotoes - meio, (p) => self.assinaturaCentro(p), (g, p) => { if (p.chefe) self.barraChefe(g, p); else self.andamentoOnda(g, p); });
    // botões do drone (A / B / X)
    for (let i = 0; i < 3 && !toque.botoes; i++) {
      const x = xd - (2 - i) * L.espacoBotoes;
      nova(x - meio, x + meio, (p) => self.assinaturaBotaoDrone(p, i), (g, p) => {
        const nome = p.drone.nomesHabilidades[i];
        if (!nome) return;
        self.habilidade(g, x, L.yBotoes, L.raioBotao, p.drone, p.tanque, nome, false);
        // Modo solo: etiqueta "J1" em cada botão (o botão é do controle do Jogador 1).
        if (p.modoSolo()) self.etiqueta(g, self.c.rotuloSolo || 'J1', x, L.yBotoes + L.raioBotao + 20);
      });
    }
    // barra do Jogador 2 (drone)
    // v0.29.0: atingido por um dardo, a barra pisca (só duas cores: a região é refeita poucas vezes)
    const alerta = (d) => d.barraPisca > 0 && Math.sin(d.barraPisca * 22) > 0;
    nova(xd + meio, W, (p) => (alerta(p.drone) ? 1e5 : 0) + px(p.drone.energia / p.drone.ficha.energia.maxima) * 4 + (p.droneManual ? 2 : 0) + (p.modoSolo() ? 1 : 0), (g, p) => {
      const d = p.drone;
      self.barra(g, bxd, L.linha1 - L.alturaVida / 2, L.larguraBarra, L.alturaVida, alerta(d) ? 1 : d.energia / d.ficha.energia.maxima, alerta(d) ? self.cores.vidaInimigo : self.cores.energia);
      self.escrever(g, ((q) => p.droneManual ? q.drone : p.modoSolo() ? q.droneSolo : q.droneAuto)(p.tanque.voa ? { ...self.t, ...self.t.copiloto } : self.t), bxd + L.larguraBarra / 2, L.linha1 + 1, L.textoBarra, 'center');
    });
    return r;
  }

  // Recarga em "pizza": 120 fatias (3 graus) bastam para parecer contínua.
  assinaturaBotaoTanque(p, enc) {
    const e = this.estadoBotaoTanque(p, enc);
    if (!e) return -1;
    const pulso = e.piscar ? Math.round(this.degrau(0.5 + 0.5 * Math.sin(p.tempo * this.cfg.prontoPiscando.velocidade)) * this.passosPulso) + 1 : 0;
    return ((Math.round((1 - p.habTanque.prontidao(enc)) * 120) * 2 + (e.pode ? 1 : 0)) * 2 + (e.ativo ? 1 : 0)) * 100 + pulso;
  }
  assinaturaBotaoDrone(p, i) {
    const d = p.drone, nome = d.nomesHabilidades[i];
    if (!nome) return -1;
    const h = d.ficha.habilidades[nome], rec = d.recargas[nome];
    let ativo = 0;
    for (let m = 0; m < p.tanque.mods.length; m++) if (p.tanque.mods[m].def === h) ativo = 1;
    return (((rec > 0 ? Math.round(rec / h.recarga * 120) : 0) * 2 + (d.podeUsar(nome) ? 1 : 0)) * 2 + ativo) * 2 + (p.modoSolo() ? 1 : 0);
  }
  assinaturaCentro(p) {
    const c = p.chefe, o = p.ondas, b = this.cfg.barraChefe;
    // pulso do contador em 8 degraus; números inteiros pequenos viram um número só (exato até 2^53)
    const pulso = this.pulsoDiamante > 0 ? Math.ceil(this.pulsoDiamante / this.cfg.diamantesVoando.pulso * 8) : 0;
    const s = this.sCentro || (this.sCentro = new Assinatura(14));
    if (this.chefeTopo !== c) { this.chefeTopo = c; s.mudou = true; }
    s.de(o.numero).de(p.pontos).de(p.diamantesPartida).de(pulso);
    if (c) {
      const r = c.rastroVida;
      s.de(Math.round(c.vida / c.vidaMax * b.largura)).de(Math.round(this.vRastro(c) * b.largura)).de(c.estagio).de(r ? Math.round(r.brilho * 10) + (r.corNova ? 100 : 0) : 0);
    } else if (o.bonusModo) {
      const fb = p.base ? p.base.vida / p.base.vidaMax : 0;
      s.de(Math.ceil(o.falta)).de(Math.round(fb * 400)).de(p.base ? Math.round(this.vRastro(p.base) * 400) : 0).de(this.piscaBase(p) ? 1 : 0).de(this.paletaVida.indice(fb));
    } else s.de(o.derrotados).de(o.restantes).de(o.totalNaOnda);
    return s.fim;
  }

  // Barras do Jogador 1 (tanque): vida e carga do especial.
  barrasTanque(ctx, p) {
    const t = p.tanque, L = this.cfg.topo, bx = L.margem, fv = t.vida / t.vidaMax, hab = p.habTanque;
    this.barra(ctx, bx, L.linha1 - L.alturaVida / 2, L.larguraBarra, L.alturaVida, fv, this.corVida(fv), this.vRastro(t));
    const n = this.nomeVeiculo(ctx, t.ficha, L);
    this.escrever(ctx, n.s, bx + L.larguraBarra / 2, L.linha1 + 1, n.tam, 'center');
    if (!hab.tem('especial')) return;
    if (hab.especialPronto) ctx.globalAlpha = 0.4 + 0.6 * this.degrau(0.5 + 0.5 * Math.sin(p.tempo * 8));
    const pr = hab.prontidao('especial');
    this.barra(ctx, bx, L.linha2 - L.alturaEspecial / 2, L.larguraBarra, L.alturaEspecial, pr, this.cores.especial);
    ctx.globalAlpha = 1;
    const pct = Math.floor(pr * 100);
    this.escrever(ctx, this.texto('pctEsp', this.t.especialPorcento, { n: pct }, pct), bx + L.larguraBarra / 2, L.linha2 + 1, L.textoBarra, 'center');
  }

  // v0.13.1: nome do veículo em uso na barra de vida ("TATU", "TITÃ"...), em maiúsculas.
  // Vem da ficha: campo "nomeHud" se houver, senão o nome da garagem, senão "nome".
  // Nome comprido diminui a letra até caber na barra. Calculado uma vez por ficha.
  nomeVeiculo(ctx, ficha, L) {
    const c = this.nomesVeiculo || (this.nomesVeiculo = new Map());
    const chave = ficha.id + '|' + L.larguraBarra + '|' + L.textoBarra;
    let n = c.get(chave);
    if (n) return n;
    const base = ficha.nomeHud || (ficha.garagem && ficha.garagem.nome) || ficha.nome || this.t.tanque;
    const s = String(base).toLocaleUpperCase('pt-BR'), f = this.estilo.fonte, cabe = L.larguraBarra - 2 * L.textoBarra;
    let tam = L.textoBarra;
    ctx.save();
    for (; tam > 12; tam--) {
      ctx.font = fonteCss(this.estilo, tam, tam >= f.tamanhos.subtitulo);
      if (ctx.measureText(s).width <= cabe) break;
    }
    ctx.restore();
    n = { s, tam };
    c.set(chave, n);
    return n;
  }

  // Aviso discreto no canto quando o navegador ainda não liberou o som.
  avisoSom(ctx, p) {
    if (!p.sons.somBloqueado) return;
    ctx.globalAlpha = 0.85;
    this.escrever(ctx, '🔇 ' + this.t.somDesativado, 96, p.estado === 'fases' ? 140 : H - 72, 30, 'left', '#ffb36b');
    ctx.globalAlpha = 1;
  }

  andamentoOnda(ctx, p) {
    const o = p.ondas;
    if (o.bonusModo) { this.andamentoBonus(ctx, p, o); return; }
    if (o.treinoModo) { this.escrever(ctx, this.t.treinoTitulo, W / 2, this.cfg.topo.centro.linha1, this.cfg.topo.centro.titulo, 'center'); return; }
    const n = Math.max(1, o.numero);
    const titulo = o.semFimAtivo
      ? this.texto('onda', this.t.ondaSemFim, { n }, n)
      : this.texto('onda', this.t.ondaDeTotal, { n, total: o.totalOndas }, n);
    const C = this.cfg.topo.centro;
    this.escrever(ctx, titulo, W / 2, C.linha1, C.titulo, 'center');
    const bw = C.larguraBarra, bx = W / 2 - bw / 2;
    const frac = o.totalNaOnda > 0 ? o.derrotados / o.totalNaOnda : 0;
    this.barra(ctx, bx, C.linha2 - C.alturaBarra / 2, bw, C.alturaBarra, frac, this.cores.progressoOnda);
    const resta = o.restantes;
    this.escrever(ctx, this.texto('restam', this.t.restam, { n: resta }, resta), W / 2, C.linha2 + 1, C.textoBarra, 'center');
    this.escrever(ctx, this.texto('pontos', this.t.pontos, { n: p.pontos }, p.pontos), W / 2 - 16, C.linha3, C.texto, 'right', this.cores.destaque);
    this.contadorDiamantes(ctx, p.diamantesPartida, W / 2 + 16, C.linha3, C.texto);
  }

  // Fase bônus (v0.14.0): "Defenda a Base 1:05" (tempo que falta), a vida da BASE e os diamantes.
  andamentoBonus(ctx, p, o) {
    const C = this.cfg.topo.centro, s = Math.ceil(o.falta), mm = Math.floor(s / 60), ss = s % 60;
    const relogio = mm + ':' + (ss < 10 ? '0' : '') + ss;
    this.escrever(ctx, this.texto('bonusT', this.t.bonusNome + '  ' + relogio, null, s), W / 2, C.linha1, C.titulo, 'center');
    const bw = C.larguraBarra, bx = W / 2 - bw / 2, b = p.base;
    const frac = b ? b.vida / b.vidaMax : 0, by = C.linha2 - C.alturaBarra / 2, claro = this.piscaBase(p);
    this.barra(ctx, bx, by, bw, C.alturaBarra, frac, this.corBase(frac, claro), b ? this.vRastro(b) : 0);
    if (claro) { caminhoRetanguloArredondado(ctx, bx - 5, by - 5, bw + 10, C.alturaBarra + 10, 12); ctx.lineWidth = 5; ctx.strokeStyle = this.cores.vidaBaixa; ctx.stroke(); }
    this.escrever(ctx, this.t.bonusBase, W / 2, C.linha2 + 1, C.textoBarra, 'center');
    this.escrever(ctx, this.texto('pontos', this.t.pontos, { n: p.pontos }, p.pontos), W / 2 - 16, C.linha3, C.texto, 'right', this.cores.destaque);
    this.contadorDiamantes(ctx, p.diamantesPartida, W / 2 + 16, C.linha3, C.texto);
  }
  // ---- barra da base (v0.19.0; números e cores: ajustes.hud.barraBase) ----
  corBase(frac, claro) { return claro ? this.cfg.barraBase.corPisca : this.corVida(frac); }
  baseNaTela(p) { const x = p.camera.telaX(p.base.x + p.base.hw * 0.4); return x > 0 && p.camera.telaX(p.base.x - p.base.hw) < W; }
  // Agora é a vez "clara" do pisca? Vida muito baixa, ou levou um golpe fora da tela (só a barra do topo usa).
  piscaBase(p) {
    const b = p.base, B = this.cfg.barraBase;
    if (!b || !b.vivo) return false;
    const critica = b.vida / b.vidaMax <= B.piscaAbaixo, longe = b.desdeGolpe < B.avisoTopo && !this.baseNaTela(p);
    return (critica || longe) && (p.tempo * B.piscaVezes * (longe ? 2 : 1)) % 1 < 0.4;
  }
  // A barra grande em cima do prédio.
  barraDaBase(ctx, p) {
    const b = p.base, B = this.cfg.barraBase, cam = p.camera;
    if (!b.vivo || this.falando || !this.baseNaTela(p)) return;
    const frac = b.vida / b.vidaMax, g = B.golpe, k = Math.max(0, 1 - b.desdeGolpe / g.duracao);
    const x = Math.max(B.margem, cam.telaX(b.x) - B.largura / 2) + Math.sin(b.desdeGolpe * 70) * g.tremor * k;
    const y = Math.max(B.topoMinimo, cam.telaY(b.base + B.alturaBase + B.acima) - B.altura) + Math.cos(b.desdeGolpe * 55) * g.tremor * 0.4 * k;
    const claro = frac <= B.piscaAbaixo && (p.tempo * B.piscaVezes) % 1 < 0.4;
    this.barra(ctx, x, y, B.largura, B.altura, frac, this.corBase(frac, claro), this.vRastro(b));
    this.escrever(ctx, this.t.bonusBase, x + B.largura / 2, y + B.altura / 2 + 1, B.texto, 'center');
  }
  // Fase bônus, primeira vez: a Aurora explica em uma fala curta (some sozinha em ~7 s).
  falaBonus(ctx, p) {
    const o = p.ondas;
    if (!p.falaBonus || !o.bonusModo || o.tempo >= 7 || !this.telas.u.aurora.guia) return;
    const alfa = Math.min(1, (2 - o.espera) * 3, (7 - o.tempo) * 2);
    this.telas.ui.balao(ctx, p.guia.retrato('bonus'), this.t.bonusFala, 330, 330, this.telas.u.aurora, 'direita', Math.max(0, alfa));
  }

  // Aurora explicando a luta na primeira vez de um chefe (partida.falarDicaChefe).
  falaDoChefe(ctx, p) {
    const d = p.dicaChefe, T = this.cfg.tempoDicaChefe, l = d.lugar;   // lugar (v0.50.0): apresentacao.dicaLugar da ficha
    this.telas.ui.balao(ctx, p.guia.retrato('bonus'), d.texto, l ? W / 2 + l.x : 330, l ? l.y : 330, l || this.telas.u.aurora, 'direita', Math.max(0, Math.min(1, d.t * 3, (T - d.t) * 2)));
  }

  // Cor da barra do chefe: conta o estágio (a última é sempre a do fim). Durante o clarão, a nova só entra no ponto mais claro.
  corChefe(c) {
    const l = this.cfg.barraChefe.cores, n = (c.ficha.estagios || []).length, r = c.rastroVida, e = Math.max(0, c.estagio - (r && !r.corNova ? 1 : 0));
    return l[n ? Math.round(e * (l.length - 1) / n) : 0];
  }
  // Barra grande do chefe: nome e vida. O estágio aparece na cor, sem riscos (v0.36.1).
  barraChefe(ctx, p) {
    const c = p.chefe;
    const cfg = this.cfg.barraChefe;
    const C = this.cfg.topo.centro;
    const bw = cfg.largura, bh = cfg.altura, bx = W / 2 - bw / 2, by = C.linha2 - bh / 2;
    this.escrever(ctx, c.ficha.nome, W / 2, C.linha1, C.titulo, 'center', c.estagio > 0 ? this.cores.derrota : this.cores.destaque);
    this.barra(ctx, bx, by, bw, bh, c.vida / c.vidaMax, this.corChefe(c), this.vRastro(c), c.rastroVida ? c.rastroVida.brilho : 0);
    this.escrever(ctx, this.texto('pontos', this.t.pontos, { n: p.pontos }, p.pontos), W / 2 - 16, C.linha3, C.texto, 'right', this.cores.destaque);
    this.contadorDiamantes(ctx, p.diamantesPartida, W / 2 + 16, C.linha3, C.texto);
  }

  entreOndas(ctx, p) {
    const o = p.ondas;
    const seg = Math.max(1, Math.ceil(o.timer));
    let l1, l2;
    if (o.ultimaConcluida > 0) {
      l1 = this.texto('ondaOk', this.t.ondaCompleta, { n: o.ultimaConcluida, bonus: o.bonusUltima }, o.ultimaConcluida);
      l2 = this.texto('prox', this.t.proximaOnda, { n: seg }, seg);
    } else {
      l1 = this.t.prepareSe;
      l2 = this.texto('prox1', this.t.primeiraOnda, { n: seg }, seg);
    }
    const E = this.cfg.entreOndas;
    this.escrever(ctx, l1, W / 2, H * E.linha1, E.tamanho1, 'center', this.cores.vitoria);
    this.escrever(ctx, l2, W / 2, H * E.linha2, E.tamanho2, 'center');
    if (o.proximaEChefe) {
      ctx.globalAlpha = 0.65 + 0.35 * Math.sin(p.tempo * 6);
      this.escrever(ctx, this.t.prepareChefe, W / 2, H * E.linhaChefe, E.tamanhoChefe, 'center', this.cores.derrota);
      ctx.globalAlpha = 1;
    }
  }

  // "Segure Y para desvirar" perto do tanque, com barra de progresso e contagem.
  avisoDesvirar(ctx, p, t) {
    const cam = p.camera;
    const x = Math.max(320, Math.min(W - 320, cam.telaX(t.x)));
    const y = Math.max(300, cam.telaY(t.y) - 230);
    const corY = this.corRotulo(this.c.rotulos.desvirar);
    this.escrever(ctx, this.comBotao(this.t.desvirar), x, y, 60, 'center', corY);
    this.barra(ctx, x - 210, y + 44, 420, 30, t.progressoDesvirar, corY);
    const resta = Math.max(0, Math.ceil(t.ficha.desvirar.tempoAutomatico - t.tempoEsperandoDesvirar));
    this.escrever(ctx, this.texto('desvSoz', this.t.desviraSozinho, { n: resta }, resta), x, y + 108, 36, 'center');
  }

  // Etiqueta pequena e legível (fundo escuro, texto dourado), centrada em (x, y).
  // Etiqueta pequena (ex.: "J1" no modo solo) em cima de um botão do HUD.
  etiqueta(ctx, s, x, y) {
    const e = this.estilo;
    caminhoRetanguloArredondado(ctx, x - 32, y - 20, 64, 40, 12);
    ctx.fillStyle = e.ui.painelEscuro; ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = e.paleta.contorno; ctx.stroke();
    this.escrever(ctx, s, x, y + 1, 28, 'center', this.cores.especial);
  }

  // Botão de habilidade no estilo do jogo: disco na cor do botão do controle
  // (cinza quando não dá para usar), rótulo grande, recarga em "pizza" escura,
  // ícone desenhado por código num selo creme e o nome embaixo.
  botaoHabilidade(ctx, x, y, r, o) {
    const e = this.estilo;
    if (o.anel) {
      if (o.pulsar) {
        const pp = this.cfg.prontoPiscando;
        ctx.globalAlpha = pp.minimo + (1 - pp.minimo) * this.degrau(0.5 + 0.5 * Math.sin(o.tempo * pp.velocidade));
      }
      caminhoCirculo(ctx, x, y, r + Math.max(6, r * 0.18));
      ctx.fillStyle = o.anel; ctx.fill();
      ctx.globalAlpha = 1;
    }
    forma(ctx, () => caminhoCirculo(ctx, x, y, r), {
      cor: o.pode ? o.cor : '#8e8070', sombra: 'rgba(40,24,14,0.35)', deslocamento: r * 0.14,
      contorno: e.paleta.contorno, espessura: Math.max(3, r * 0.09)
    });
    if (o.falta > 0.001) {
      ctx.fillStyle = this.cores.recarga;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + o.falta * Math.PI * 2);
      ctx.closePath();
      ctx.fill();
    }
    this.escrever(ctx, o.rotulo, x, y + 2, Math.round(r * (o.rotulo.length > 2 ? 0.62 : o.rotulo.length > 1 ? 0.78 : 1.05)), 'center', o.pode ? '#ffffff' : '#d9cbb3');
    const ic = o.icone;
    if (ic) {
      const bx = x + r * 0.74, by = y + r * 0.7, br = r * 0.4;
      caminhoCirculo(ctx, bx, by, br);
      ctx.fillStyle = e.ui.painel; ctx.fill();
      ctx.lineWidth = Math.max(2.5, r * 0.07); ctx.strokeStyle = e.paleta.contorno; ctx.stroke();
      this.icone(ctx, ic, bx, by, br * 0.62);
    }
    if (o.nome) this.escrever(ctx, o.nome, x, y + r + 32, 30, 'center');
  }

  // Ícones simples, desenhados por código (src/game/icones.js), na cor do contorno.
  icone(ctx, nome, x, y, s) { desenharIcone(ctx, nome, x, y, s, this.estilo.paleta.contorno); }

  habilidade(ctx, x, y, r, drone, tanque, nome, comNome) {
    const h = drone.ficha.habilidades[nome];
    const rotulo = this.c.rotulos[nome] || '?';
    let ativo = false;
    for (let i = 0; i < tanque.mods.length; i++) if (tanque.mods[i].def === h) ativo = true;
    const rec = drone.recargas[nome];
    this.botaoHabilidade(ctx, x, y, r, {
      rotulo, cor: this.corRotulo(rotulo), pode: drone.podeUsar(nome),
      anel: ativo ? (h.visual ? h.visual.cor : '#ffffff') : null,
      falta: rec > 0 ? rec / h.recarga : 0, icone: h.icone || this.cfg.icones[nome], nome: comNome ? h.nome : null, tempo: 0
    });
  }

  // AJUDA AO JOGADOR 2 (v0.56.0): o botão que ele deve apertar pula, grande, por cima do topo.
  pedidoAoJ2(ctx, p) {
    const A = p.ajudaJ2, F = p.f.ajudaJ2.poderes, q = A.pede || A.brilho, L = this.cfg.topo, d = p.drone, i = d.nomesHabilidades.indexOf(q.nome);
    if (i < 0 || p.estado !== 'jogando') return;
    const meio = L.espacoBotoes / 2, x = W - L.margem - L.larguraBarra - meio - L.raioBotao * 0.2 - (2 - i) * L.espacoBotoes, h = d.ficha.habilidades[q.nome], rotulo = this.c.rotulos[q.nome] || '?';
    if (!A.pede) {   // apertou: um anel que abre e some
      q.t += 1 / 60; const k = q.t / 0.5; if (k >= 1) { A.brilho = null; return; }
      ctx.save(); ctx.globalAlpha = 1 - k; ctx.lineWidth = 12 * (1 - k) + 2; ctx.strokeStyle = F.cor; caminhoCirculo(ctx, x, L.yBotoes, L.raioBotao * (1 + 1.6 * k)); ctx.stroke(); ctx.restore();
      return;
    }
    const cresce = Math.min(1, q.t / 0.2), r = L.raioBotao * (1 + (F.tamanho - 1) * cresce) * (1 + F.balanco * Math.sin(q.t * F.ritmo) * cresce), y = L.yBotoes + (r - L.raioBotao) * 0.9;
    this.botaoHabilidade(ctx, x, y, r, { rotulo, cor: this.corRotulo(rotulo), pode: true, anel: F.cor, falta: 0, icone: h.icone || this.cfg.icones[q.nome], nome: null, tempo: 0 });
  }

  // Habilidade do tanque (LB, RB, Y): o especial, e quem tiver "piscarPronto" na ficha,
  // pisca amarelo quando está pronto (cor e ritmo em ajustes.hud.prontoPiscando).
  habilidadeTanque(ctx, x, y, r, p, enc) {
    const e = this.estadoBotaoTanque(p, enc);
    if (!e) return;
    const rotulo = this.c.rotulos[enc] || '?', hab = p.habTanque;
    this.botaoHabilidade(ctx, x, y, r, {
      rotulo, cor: this.corRotulo(rotulo), pode: e.pode,
      anel: e.ativo ? '#ffffff' : (e.piscar ? this.cfg.prontoPiscando.cor : null), pulsar: e.piscar, tempo: p.tempo,
      falta: 1 - hab.prontidao(enc), icone: e.def.icone || this.cfg.icones[e.def.tipo], nome: null
    });
  }

  // { def, pode, ativo, piscar } de um botão do tanque (objeto reaproveitado), ou null.
  estadoBotaoTanque(p, enc) {
    const hab = p.habTanque, def = hab.defs[enc], e = this.estadoBotao || (this.estadoBotao = {});
    if (!def) return null;
    // Tanque destruído: nenhuma habilidade dele pode ser usada (e o corpo dele já não existe).
    const t = p.tanque;
    e.def = def;
    e.pode = t.vivo && hab.podeUsar(enc) && !(enc === 'especial' && (t.capotado || t.precisaDesvirar));
    e.ativo = !!((def.tipo === 'impulso' && hab.impulso) || (def.tipo === 'investida' && hab.investida) ||
      (def.tipo === 'apoio_aereo' && p.apoios.length > 0));
    const piscar = enc === 'especial' ? def.piscarPronto !== false : !!def.piscarPronto;
    e.piscar = piscar && e.pode && !e.ativo && !(enc !== 'especial' && hab.salvas[enc]);
    return e;
  }

  vinheta(ctx, tempo) {
    const v = this.cfg.vinheta;
    if (!this.camadaVinheta) {
      // pré-desenhada pequena e esticada: um degradê de tela cheia por quadro custava caro
      const c = document.createElement('canvas'), k = 1 / 4;
      c.width = W * k; c.height = H * k;
      const gc = c.getContext('2d'), g = gc.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, W * 0.5);
      g.addColorStop(0, 'rgba(0,0,0,0)');
      g.addColorStop(1, v.cor);
      gc.scale(k, k); gc.fillStyle = g; gc.fillRect(0, 0, W, H);
      this.camadaVinheta = c;
    }
    ctx.globalAlpha = v.intensidade * (0.65 + 0.35 * Math.sin(tempo * v.pulsosPorSegundo * Math.PI * 2));
    ctx.drawImage(this.camadaVinheta, 0, 0, W, H);
    ctx.globalAlpha = 1;
  }

  cobrir(ctx, a) {
    ctx.globalAlpha = a;
    ctx.fillStyle = this.cores.cobertura;
    ctx.fillRect(0, 0, W, H);
    ctx.globalAlpha = 1;
  }
}
