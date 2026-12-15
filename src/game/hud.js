// HUD e telas (início, pausa, fim, vitória). Letras grandes para ler na TV a 2-3 m.
// Coordenadas de tela lógica 1920x1080. Cores e tamanhos vêm de data/ajustes.js (bloco hud).
import { formatar } from '../engine/matematica.js';
import { fonteCss, texto, painel, botao, forma, caminhoCirculo, caminhoRetanguloArredondado, barra as barraEstilo } from '../engine/desenho.js';
import { Telas } from './telas.js';
import { desenharIcone } from './icones.js';
import { ESTADOS_MENU } from './menus.js';

// Opções do menu de pausa, na ordem em que aparecem.
export const ITENS_MENU = ['continuar', 'musica', 'efeitos', 'menu', 'lobby'];

const W = 1920, H = 1080;

export class Hud {
  constructor(textos, controles, cfg, estilo) {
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
    this.telas = new Telas(this);   // menus e tela de resultado (src/game/telas.js)
  }

  // Mensagem central. Se já houver uma na tela, entra na fila (no máximo
  // ajustes.hud.mensagens.fila esperando; repetidas são ignoradas).
  mensagem(txt, tempo) {
    const m = { txt, tempo: tempo || 2.2 };
    if (!(this.msgTempo > 0)) { this.msg = m.txt; this.msgTempo = m.tempo; return; }
    if (txt === this.msg || this.filaMsg.some((f) => f.txt === txt)) return;
    if (this.filaMsg.length >= this.cfg.mensagens.fila) this.filaMsg.shift();
    this.filaMsg.push(m);
  }
  dica(linhas, tempo) { this.dicaLinhas = linhas; this.dicaTempo = tempo; }
  atualizar(dt) {
    if (this.msgTempo > 0) this.msgTempo -= dt;
    if (!(this.msgTempo > 0) && this.filaMsg.length) {
      const m = this.filaMsg.shift();
      this.msg = m.txt; this.msgTempo = m.tempo;
    }
    if (this.dicaTempo > 0) this.dicaTempo -= dt;
    if (this.pulsoDiamante > 0) this.pulsoDiamante -= dt;
  }
  limpar() { this.msgTempo = 0; this.dicaTempo = 0; this.filaMsg.length = 0; }

  // Quadro da dica, embaixo do painel do Jogador 1 (aponta para a barra do especial).
  desenharDica(ctx) {
    if (!(this.dicaTempo > 0) || !this.dicaLinhas) return;
    const L = this.cfg.topo;
    const linhas = this.dicaLinhas, x = L.margem, y = L.linhaDica + 34, w = 760, lh = 42, h = 30 + linhas.length * lh;
    ctx.globalAlpha = Math.min(1, this.dicaTempo * 2);
    caminhoRetanguloArredondado(ctx, x, y, w, h, 22);
    ctx.fillStyle = this.estilo.ui.painelEscuro; ctx.fill();
    ctx.lineWidth = 4; ctx.strokeStyle = this.cores.especial; ctx.stroke();
    for (let i = 0; i < linhas.length; i++) {
      this.escrever(ctx, linhas[i], x + 24, y + 36 + i * lh, i === 0 ? 34 : 30, 'left', i === 0 ? this.cores.especial : this.cores.texto);
    }
    ctx.globalAlpha = 1;
  }

  // Aviso discreto quando o navegador não deixa salvar.
  avisoProgresso(ctx, p) {
    if (!p.progresso || p.progresso.disponivel) return;
    ctx.globalAlpha = 0.85;
    this.escrever(ctx, '⚠ ' + this.t.progressoNaoSalvo, W - 40, H - 40, 30, 'right', '#ffb36b');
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
  barra(ctx, x, y, w, h, frac, cor) { barraEstilo(ctx, this.estilo, x, y, w, h, frac, cor); }

  // Diamantes ganhos: "+N" sobe onde o inimigo caiu e depois voa até o contador
  // (posição gravada quando o contador é desenhado). Desenhado depois do contador.
  diamantesVoando(ctx, p) {
    const dv = this.cfg.diamantesVoando, cam = p.camera, alvo = this.alvoDiamantes;
    for (let i = 0; i < p.flutuantes.length; i++) {
      const fl = p.flutuantes[i];
      let x = cam.telaX(fl.x), y = cam.telaY(fl.y);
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
  mudarEscala(e) { this.escalaTexto = e; this.textos.clear(); this.camadaTopo = null; this.camadaVinheta = null; }

  chegouDiamante() { this.pulsoDiamante = this.cfg.diamantesVoando.pulso; }

  // Contador de diamantes da partida (pulsa quando chega um "+N").
  contadorDiamantes(ctx, valor, x, y, tam) {
    const k = this.pulsoDiamante > 0 ? 1 + 0.35 * (this.pulsoDiamante / this.cfg.diamantesVoando.pulso) : 1;
    const c = this.telas.saldo(ctx, valor, x, y, tam * k, 'left');
    this.alvoDiamantes.x = c.x; this.alvoDiamantes.y = c.y;
  }

  corVida(frac) { return frac > this.cfg.vidaBaixa ? this.cores.vida : this.cores.vidaBaixa; }

  desenhar(ctx, p) {
    if (p.estado === 'inicio') { this.telaInicio(ctx, p); this.avisoSom(ctx, p); this.avisoProgresso(ctx, p); return; }
    if (ESTADOS_MENU.includes(p.estado)) { this.telas.desenhar(ctx, p); this.avisoSom(ctx, p); return; }
    // Pausa e resultado: só o menu por cima do jogo (o HUD da partida sai, para não embolar).
    if (p.estado === 'pausa') { this.menuPausa(ctx, p); this.avisoSom(ctx, p); return; }
    // Apresentação do chefão: só as faixas, o cartão e a fala (sem o HUD da partida).
    if (p.estado === 'apresentacao' && p.apres) { p.apres.desenhar(ctx); this.avisoSom(ctx, p); return; }
    if (p.estado === 'fim' || p.estado === 'vitoria') { this.diamantesVoando(ctx, p); this.telas.resultado(ctx, p); this.avisoSom(ctx, p); return; }
    const t = p.tanque, d = p.drone, cam = p.camera, cfg = this.cfg;

    // --- Vinheta vermelha com vida baixa ---
    if (p.pintar.efeitos && t.vivo && t.vida / t.vidaMax < cfg.vidaBaixa) this.vinheta(ctx, p.tempo);

    // --- Barras flutuantes (sobre cada veículo) ---
    if (t.vivo) {
      const b = cfg.barraTanque;
      const x = cam.telaX(t.x), y = cam.telaY(t.y) - b.acima;
      const f = t.vida / t.vidaMax;
      this.barra(ctx, x - b.largura / 2, y, b.largura, b.altura, f, this.corVida(f));
    }
    const bi = cfg.barraInimigo;
    for (let i = 0; i < p.inimigos.length; i++) {
      const e = p.inimigos[i];
      if (!e.vivo || !e.tomouDano || e.chefe) continue; // o chefe usa a barra grande do topo
      const x = cam.telaX(e.x);
      if (x < -100 || x > W + 100) continue;
      this.barra(ctx, x - bi.largura / 2, cam.telaY(e.y) - bi.acima, bi.largura, bi.altura, e.vida / e.vidaMax, this.cores.vidaInimigo);
    }
    for (let i = 0; i < p.torres.length; i++) {
      const tr = p.torres[i];
      if (!tr.vivo || !tr.tomouDano) continue;
      const x = cam.telaX(tr.x);
      if (x < -100 || x > W + 100) continue;
      this.barra(ctx, x - bi.largura / 2, cam.telaY(tr.topo) - bi.acima, bi.largura, bi.altura, tr.vida / tr.vidaMax, this.cores.vidaInimigo);
    }
    if (t.vivo && t.precisaDesvirar) this.avisoDesvirar(ctx, p, t);

    // --- Topo (barras, botões, onda/chefe): camada própria, refeita só onde algo mudou ---
    this.topoEmCamada(ctx, p);
    this.diamantesVoando(ctx, p);

    // --- Mensagem central (ex.: "ONDA 3"); entre ondas ela desce para não
    // cobrir "Onda N completa!" (posições em ajustes.hud.mensagens) ---
    if (this.msgTempo > 0) {
      const M = this.cfg.mensagens;
      const entre = p.estado === 'jogando' && p.ondas.estado === 'pausa';
      const linha = entre ? (p.ondas.proximaEChefe ? M.linhaEntreOndasChefe : M.linhaEntreOndas) : M.linha;
      ctx.globalAlpha = Math.min(1, this.msgTempo * 2);
      this.escrever(ctx, this.msg, W / 2, H * linha, entre ? M.tamanhoEntreOndas : M.tamanho, 'center', this.cores.destaque);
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
    if (hab.tem('especial') && !hab.especialPronto && p.dicaEspecialAtiva) this.escrever(ctx, this.t.especialCarregar, L.margem, L.linhaDica, L.textoBarra, 'left', this.cores.especial);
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
    nova(0, x0 - meio, (p) => {
      const t = p.tanque, hab = p.habTanque, fv = t.vida / t.vidaMax;
      let a = px(fv) * 2 + (fv > self.cfg.vidaBaixa ? 1 : 0);
      if (hab.tem('especial')) a = a * 1000 + px(hab.prontidao('especial')) + (hab.especialPronto ? 400 + self.degrau(0.5 + 0.5 * Math.sin(p.tempo * 8)) * self.passosPulso : 0);
      return a;
    }, (g, p) => self.barrasTanque(g, p));
    // botões LB / RB / Y
    const encs = ['lb', 'rb', 'especial'];
    for (let i = 0; i < encs.length; i++) {
      const x = x0 + i * L.espacoBotoes;
      nova(x - meio, x + meio, (p) => self.assinaturaBotaoTanque(p, encs[i]), (g, p) => self.habilidadeTanque(g, x, L.yBotoes, L.raioBotao, p, encs[i]));
    }
    // centro: onda ou chefe
    nova(x0 + 2 * L.espacoBotoes + meio, xd - 2 * L.espacoBotoes - meio, (p) => self.assinaturaCentro(p), (g, p) => { if (p.chefe) self.barraChefe(g, p); else self.andamentoOnda(g, p); });
    // botões do drone (A / B / X)
    for (let i = 0; i < 3; i++) {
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
    nova(xd + meio, W, (p) => px(p.drone.energia / p.drone.ficha.energia.maxima) * 4 + (p.droneManual ? 2 : 0) + (p.modoSolo() ? 1 : 0), (g, p) => {
      const d = p.drone;
      self.barra(g, bxd, L.linha1 - L.alturaVida / 2, L.larguraBarra, L.alturaVida, d.energia / d.ficha.energia.maxima, self.cores.energia);
      self.escrever(g, p.droneManual ? self.t.drone : (p.modoSolo() ? self.t.droneSolo : self.t.droneAuto), bxd + L.larguraBarra / 2, L.linha1 + 1, L.textoBarra, 'center');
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
    if (this.chefeTopo !== c || this.ondaTopo !== o.numero || this.pontosTopo !== p.pontos) {
      this.chefeTopo = c; this.ondaTopo = o.numero; this.pontosTopo = p.pontos; this.versaoTopo = (this.versaoTopo || 0) + 1;
    }
    const corpo = c ? Math.round(c.vida / c.vidaMax * b.largura) * 2 + (c.estagio > 0 ? 1 : 0) : o.derrotados * 200 + o.restantes;
    return ((this.versaoTopo % 100000) * 10 + pulso) * 1e9 + (p.diamantesPartida % 10000) * 1e5 + corpo % 1e5;
  }

  // Barras do Jogador 1 (tanque): vida e carga do especial.
  barrasTanque(ctx, p) {
    const t = p.tanque, L = this.cfg.topo, bx = L.margem, fv = t.vida / t.vidaMax, hab = p.habTanque;
    this.barra(ctx, bx, L.linha1 - L.alturaVida / 2, L.larguraBarra, L.alturaVida, fv, this.corVida(fv));
    this.escrever(ctx, this.t.tanque, bx + L.larguraBarra / 2, L.linha1 + 1, L.textoBarra, 'center');
    if (!hab.tem('especial')) return;
    if (hab.especialPronto) ctx.globalAlpha = 0.4 + 0.6 * this.degrau(0.5 + 0.5 * Math.sin(p.tempo * 8));
    const pr = hab.prontidao('especial');
    this.barra(ctx, bx, L.linha2 - L.alturaEspecial / 2, L.larguraBarra, L.alturaEspecial, pr, this.cores.especial);
    ctx.globalAlpha = 1;
    const pct = Math.floor(pr * 100);
    this.escrever(ctx, this.texto('pctEsp', this.t.especialPorcento, { n: pct }, pct), bx + L.larguraBarra / 2, L.linha2 + 1, L.textoBarra, 'center');
  }

  // Aviso discreto no canto quando o navegador ainda não liberou o som.
  avisoSom(ctx, p) {
    if (!p.sons.somBloqueado) return;
    ctx.globalAlpha = 0.85;
    this.escrever(ctx, '🔇 ' + this.t.somDesativado, 40, H - 40, 30, 'left', '#ffb36b');
    ctx.globalAlpha = 1;
  }

  // Menu de pausa: painel creme com botões grandes e linhas de volume.
  menuPausa(ctx, p) {
    const e = this.estilo, t = this.t;
    this.telas.veu(ctx, 0.55);
    texto(ctx, e, t.pausado, W / 2, 130, 120, { cor: e.ui.textoDestaque, titulo: true });
    painel(ctx, e, W / 2 - 720, 215, 1440, 730, {});
    const nomes = { continuar: t.menuContinuar, musica: t.menuMusica, efeitos: t.menuEfeitos,
      menu: t.menuVoltarMenu, lobby: t.menuLobby };
    for (let i = 0; i < ITENS_MENU.length; i++) {
      const item = ITENS_MENU[i], sel = i === p.menu.indice, y = 310 + i * 135;
      if (item === 'musica' || item === 'efeitos') this.linhaVolume(ctx, p, item, nomes[item], y, sel);
      else botao(ctx, e, nomes[item], W / 2, y, 760, 104, { foco: sel, tempo: p.tempo });
    }
    this.telas.rodape(ctx, t.ajudaMenu);
  }

  // Linha de volume (0 a 10) do menu de pausa e das opções: faixa arredondada
  // com o nome à esquerda e 10 gomos à direita. Escolhida: anel branco + brilho.
  linhaVolume(ctx, p, item, nome, y, sel, h = 104) {
    const e = this.estilo, u = e.ui, x = W / 2 - 640, w = 1280;
    if (sel) {
      caminhoRetanguloArredondado(ctx, x - 12, y - h / 2 - 12, w + 24, h + 24, e.raios.botao + 12);
      ctx.fillStyle = u.focoBrilho; ctx.fill();
      caminhoRetanguloArredondado(ctx, x - 6, y - h / 2 - 6, w + 12, h + 12, e.raios.botao + 6);
      ctx.fillStyle = u.foco; ctx.fill();
    }
    painel(ctx, e, x, y - h / 2, w, h, { cor: sel ? u.botaoClaro : '#f1e2c4', raio: e.raios.botao });
    this.telas.textoPainel(ctx, nome, x + 40, y, 46, 'left');
    const v = p.sons.volume(item);
    const x0 = x + 590, larg = 40, esp = 9;
    for (let k = 0; k < 10; k++) {
      caminhoRetanguloArredondado(ctx, x0 + k * (larg + esp), y - 26, larg, 52, 10);
      ctx.fillStyle = k < v ? (sel ? u.botaoSombra : u.sucesso) : u.botaoInativo;
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = e.paleta.contorno;
      ctx.stroke();
    }
    const fim = x0 + 10 * (larg + esp) + 20;
    if (v === 0) this.telas.textoPainel(ctx, this.t.menuDesligado, fim, y, 32, 'left', u.perigo);
    else this.telas.textoPainel(ctx, String(v), fim + 10, y, 44, 'left');
    if (sel) {
      texto(ctx, e, '◀', x0 - 34, y, 44, { cor: u.textoDestaque });
    }
  }

  andamentoOnda(ctx, p) {
    const o = p.ondas;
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

  // Barra grande do chefe: nome, vida e marcas dos limiares de estágio.
  barraChefe(ctx, p) {
    const c = p.chefe;
    const cfg = this.cfg.barraChefe;
    const C = this.cfg.topo.centro;
    const bw = cfg.largura, bh = cfg.altura, bx = W / 2 - bw / 2, by = C.linha2 - bh / 2;
    this.escrever(ctx, c.ficha.nome, W / 2, C.linha1, C.titulo, 'center', c.estagio > 0 ? this.cores.derrota : this.cores.destaque);
    this.barra(ctx, bx, by, bw, bh, c.vida / c.vidaMax, this.cores.vidaChefe);
    const est = c.ficha.estagios || [];
    // marcas dos estágios: pinos creme com contorno
    for (let i = 0; i < est.length; i++) {
      const x = bx + bw * est[i].vidaAbaixo;
      caminhoRetanguloArredondado(ctx, x - 5, by - 10, 10, bh + 20, 5);
      ctx.fillStyle = this.estilo.ui.painel; ctx.fill();
      ctx.lineWidth = 3; ctx.strokeStyle = this.estilo.paleta.contorno; ctx.stroke();
    }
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
    const x = Math.max(320, Math.min(1600, cam.telaX(t.x)));
    const y = Math.max(300, cam.telaY(t.y) - 230);
    const corY = this.c.coresRotulos[this.c.rotulos.desvirar] || '#ffffff';
    this.escrever(ctx, this.t.desvirar, x, y, 60, 'center', corY);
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
    this.escrever(ctx, o.rotulo, x, y + 2, Math.round(r * (o.rotulo.length > 1 ? 0.78 : 1.05)), 'center', o.pode ? '#ffffff' : '#d9cbb3');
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
      rotulo, cor: this.c.coresRotulos[rotulo] || '#8e8070', pode: drone.podeUsar(nome),
      anel: ativo ? (h.visual ? h.visual.cor : '#ffffff') : null,
      falta: rec > 0 ? rec / h.recarga : 0, icone: h.icone || this.cfg.icones[nome], nome: comNome ? h.nome : null, tempo: 0
    });
  }

  // Habilidade do tanque (LB, RB, Y): o especial, e quem tiver "piscarPronto" na ficha,
  // pisca amarelo quando está pronto (cor e ritmo em ajustes.hud.prontoPiscando).
  habilidadeTanque(ctx, x, y, r, p, enc) {
    const e = this.estadoBotaoTanque(p, enc);
    if (!e) return;
    const rotulo = this.c.rotulos[enc] || '?', hab = p.habTanque;
    this.botaoHabilidade(ctx, x, y, r, {
      rotulo, cor: this.c.coresRotulos[rotulo] || '#8e8070', pode: e.pode,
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
    e.piscar = piscar && e.pode && !e.ativo && !(enc !== 'especial' && hab.salva);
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

  // Tela de entrada: duas vagas lado a lado, letras grandes (legível a 3 m).
  telaInicio(ctx, p) {
    const e = this.estilo, t = this.t, ent = p.entrada;
    this.telas.veu(ctx, 0.35);
    const pulso = 0.6 + 0.4 * Math.sin(p.tempo * 4);
    texto(ctx, e, t.titulo, W / 2, 105, 130, { cor: e.ui.textoDestaque, titulo: true });
    texto(ctx, e, t.subtitulo, W / 2, 200, 44, { cor: e.ui.texto });
    this.vagaEntrada(ctx, p, 0, W * 0.27, t.vagaJogador1, pulso);
    this.vagaEntrada(ctx, p, 1, W * 0.73, t.vagaJogador2, pulso);
    this.telas.tanqueEmUso(ctx, p, W * 0.27, 722, 'center');   // escolhido na garagem
    if (ent.vaga(0) !== null) {
      const k = 1 + 0.03 * Math.sin(p.tempo * 5);
      ctx.font = fonteCss(e, 60, true);
      const w = ctx.measureText(t.aperteComecar).width + 120;
      painel(ctx, e, W / 2 - w * k / 2, 810 - 56 * k, w * k, 112 * k, { cor: e.ui.sucesso, sombra: '#467a28', raio: 56 });
      texto(ctx, e, t.aperteComecar, W / 2, 810, 60 * k, { titulo: true });
    } else {
      texto(ctx, e, t.primeiroEntra, W / 2, 810, 50, { cor: e.ui.texto });
    }
    this.telas.rodape(ctx, t.tecladoEntrada);
    texto(ctx, e, t.ajudaTeclado, W / 2, H - 135, 28, { cor: e.ui.texto });
  }

  // Cartão de uma vaga (creme; verde quando alguém entrou).
  vagaEntrada(ctx, p, j, cx, titulo, pulso) {
    const e = this.estilo, u = e.ui, ent = p.entrada;
    const w = 780, h = 400, x = cx - w / 2, y = 320;
    const v = ent.vaga(j), ocupada = v !== null;
    painel(ctx, e, x, y, w, h, { cor: ocupada ? '#e3f2c8' : u.painel, sombra: ocupada ? '#9bc46a' : '#e2cfa8' });
    // faixa do título
    painel(ctx, e, x + 40, y - 40, w - 80, 90, { cor: ocupada ? u.sucesso : u.botao, sombra: ocupada ? '#467a28' : u.botaoSombra, raio: 45 });
    texto(ctx, e, titulo, cx, y + 5, 50, { titulo: true });
    this.iconeControle(ctx, cx, y + 160, ocupada, j);
    if (ocupada) {
      const nome = v === 'teclado' ? this.t.vagaTeclado
        : this.texto('vaga' + j, this.t.vagaControle, { n: v + 1 }, v);
      this.telas.textoPainel(ctx, nome, cx, y + 265, 54, 'center', '#3f7a22');
      this.telas.textoPainel(ctx, this.t.vagaPronto + '   •   ' + this.t.vagaSair, cx, y + 340, 36, 'center');
    } else {
      ctx.globalAlpha = pulso;
      this.telas.textoPainel(ctx, this.t.aperteEntrar, cx, y + 275, 54, 'center', '#b8541e');
      ctx.globalAlpha = 1;
      if (j === 1) this.telas.textoPainel(ctx, this.t.droneSozinho, cx, y + 350, 32, 'center');
    }
  }

  // Controle desenhado por código (formato genérico, sem marca).
  iconeControle(ctx, cx, cy, ativo, j) {
    const e = this.estilo, s = 1.1;
    const cor = ativo ? (j === 0 ? e.times.jogador.base : e.ui.energia) : '#b9ad97';
    forma(ctx, () => {
      ctx.beginPath();
      ctx.moveTo(cx - 70 * s, cy - 32 * s);
      ctx.quadraticCurveTo(cx, cy - 48 * s, cx + 70 * s, cy - 32 * s);
      ctx.quadraticCurveTo(cx + 118 * s, cy - 28 * s, cx + 120 * s, cy + 30 * s);
      ctx.quadraticCurveTo(cx + 116 * s, cy + 66 * s, cx + 84 * s, cy + 52 * s);
      ctx.quadraticCurveTo(cx + 60 * s, cy + 22 * s, cx, cy + 22 * s);
      ctx.quadraticCurveTo(cx - 60 * s, cy + 22 * s, cx - 84 * s, cy + 52 * s);
      ctx.quadraticCurveTo(cx - 116 * s, cy + 66 * s, cx - 120 * s, cy + 30 * s);
      ctx.quadraticCurveTo(cx - 118 * s, cy - 28 * s, cx - 70 * s, cy - 32 * s);
      ctx.closePath();
    }, { cor, sombra: 'rgba(78,48,32,0.35)', deslocamento: 10, contorno: e.paleta.contorno, espessura: 6 });
    // cruz e botões
    ctx.fillStyle = e.paleta.contorno;
    ctx.fillRect(cx - 78 * s, cy - 6 * s, 40 * s, 13 * s);
    ctx.fillRect(cx - 64 * s, cy - 20 * s, 13 * s, 40 * s);
    const bt = [[62, -14, '#6fd24a'], [82, 2, '#e0533a'], [42, 2, '#41b8f0'], [62, 18, '#f6c453']];
    for (const [dx, dy, c] of bt) {
      caminhoCirculo(ctx, cx + dx * s, cy + dy * s - 4, 9 * s);
      ctx.fillStyle = ativo ? c : '#8e8070'; ctx.fill();
      ctx.lineWidth = 3; ctx.strokeStyle = e.paleta.contorno; ctx.stroke();
    }
  }
}
