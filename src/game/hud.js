// HUD e telas (início, pausa, fim, vitória). Letras grandes para ler na TV a 2-3 m.
// Coordenadas de tela lógica 1920x1080. Cores e tamanhos vêm de data/ajustes.js (bloco hud).
import { formatar } from '../engine/matematica.js';
import { fonteCss } from '../engine/desenho.js';
import { Telas } from './telas.js';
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
    this.pulsoDiamante = 0;
    this.msgTempo = 0;
    this.dicaLinhas = null;   // dica única (ex.: como o especial carrega)
    this.dicaTempo = 0;
    this.cache = {};
    this.gradVinheta = null;
    this.telas = new Telas(this);   // menus e tela de resultado (src/game/telas.js)
  }

  mensagem(txt, tempo) { this.msg = txt; this.msgTempo = tempo || 2.2; }
  dica(linhas, tempo) { this.dicaLinhas = linhas; this.dicaTempo = tempo; }
  atualizar(dt) {
    if (this.msgTempo > 0) this.msgTempo -= dt;
    if (this.dicaTempo > 0) this.dicaTempo -= dt;
    if (this.pulsoDiamante > 0) this.pulsoDiamante -= dt;
  }
  limpar() { this.msgTempo = 0; this.dicaTempo = 0; }

  // Quadro da dica, embaixo do painel do Jogador 1 (aponta para a barra do especial).
  desenharDica(ctx) {
    if (!(this.dicaTempo > 0) || !this.dicaLinhas) return;
    const linhas = this.dicaLinhas, x = 40, y = 450, w = 900, lh = 50, h = 40 + linhas.length * lh;
    ctx.globalAlpha = Math.min(1, this.dicaTempo * 2);
    ctx.fillStyle = 'rgba(0,0,0,0.72)';
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = this.cores.especial;
    ctx.lineWidth = 5;
    ctx.strokeRect(x, y, w, h);
    for (let i = 0; i < linhas.length; i++) {
      this.escrever(ctx, linhas[i], x + 30, y + 45 + i * lh, i === 0 ? 40 : 34, 'left', i === 0 ? this.cores.especial : this.cores.texto);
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

  escrever(ctx, s, x, y, tam, alinhamento, cor) {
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

  barra(ctx, x, y, w, h, frac, cor) {
    const b = Math.max(2, Math.round(h * 0.18));
    ctx.fillStyle = this.cores.fundoBarra;
    ctx.fillRect(x - b, y - b, w + b * 2, h + b * 2);
    ctx.fillStyle = cor;
    ctx.fillRect(x, y, w * Math.max(0, Math.min(1, frac)), h);
  }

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
    const t = p.tanque, d = p.drone, cam = p.camera, cfg = this.cfg;

    // --- Vinheta vermelha com vida baixa ---
    if (t.vivo && t.vida / t.vidaMax < cfg.vidaBaixa) this.vinheta(ctx, p.tempo);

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

    // --- Topo: tanque (esquerda): vida, carga do especial e habilidades LB/RB/Y ---
    const fv = t.vida / t.vidaMax;
    this.escrever(ctx, this.t.tanque, 50, 52, 52, 'left');
    this.barra(ctx, 50, 92, 540, 52, fv, this.corVida(fv));
    const hab = p.habTanque;
    if (hab.tem('especial')) {
      const cheio = hab.especialPronto;
      if (cheio) ctx.globalAlpha = 0.7 + 0.3 * Math.sin(p.tempo * 8);
      const pr = hab.prontidao('especial');
      this.barra(ctx, 50, 156, 540, 30, pr, this.cores.especial);
      ctx.globalAlpha = 1;
      const pct = Math.floor(pr * 100);
      this.escrever(ctx, this.texto('pctEsp', this.t.especialPorcento, { n: pct }, pct), 320, 172, 28, 'center');
      // Regra visível enquanto não enche: "Cause dano para carregar".
      if (!cheio) this.escrever(ctx, this.t.especialCarregar, 50, 410, 32, 'left', this.cores.especial);
    }
    const encs = ['lb', 'rb', 'especial'];
    for (let i = 0; i < encs.length; i++) this.habilidadeTanque(ctx, 115 + i * 160, 270, 62, p, encs[i]);

    // --- Topo: drone (direita): energia e habilidades A/B/X só aqui ---
    const solo = p.modoSolo();
    this.escrever(ctx, p.droneManual ? this.t.drone : (solo ? this.t.droneSolo : this.t.droneAuto), W - 50, 52, 52, 'right');
    this.barra(ctx, W - 590, 92, 540, 34, d.energia / d.ficha.energia.maxima, this.cores.energia);
    const nomes = d.nomesHabilidades;
    for (let i = 0; i < nomes.length; i++) {
      const hx = W - 115 - (nomes.length - 1 - i) * 160;
      this.habilidade(ctx, hx, 225, 62, d, t, nomes[i], true);
      // Modo solo: etiqueta "J1" em cada botão (o botão é do controle do Jogador 1).
      if (solo) this.etiqueta(ctx, this.c.rotuloSolo || 'J1', hx - 50, 172);
    }

    // --- Topo: onda, progresso e pontos (centro); na luta do chefe, a barra dele ---
    if (p.chefe) this.barraChefe(ctx, p); else this.andamentoOnda(ctx, p);
    this.diamantesVoando(ctx, p);

    // --- Mensagem central (ex.: "ONDA 3") ---
    if (this.msgTempo > 0) {
      ctx.globalAlpha = Math.min(1, this.msgTempo * 2);
      this.escrever(ctx, this.msg, W / 2, H * 0.3, 110, 'center', this.cores.destaque);
      ctx.globalAlpha = 1;
    }
    this.desenharDica(ctx);
    // --- Entre ondas: "Onda 2 completa!" + contagem ---
    if (p.estado === 'jogando' && p.ondas.estado === 'pausa') this.entreOndas(ctx, p);

    if (p.estado === 'pausa') {
      this.menuPausa(ctx, p);
    } else if (p.estado === 'fim' || p.estado === 'vitoria') {
      this.telas.resultado(ctx, p);
    }
    this.avisoSom(ctx, p);
  }

  // Aviso discreto no canto quando o navegador ainda não liberou o som.
  avisoSom(ctx, p) {
    if (!p.sons.somBloqueado) return;
    ctx.globalAlpha = 0.85;
    this.escrever(ctx, '🔇 ' + this.t.somDesativado, 40, H - 40, 30, 'left', '#ffb36b');
    ctx.globalAlpha = 1;
  }

  // Menu de pausa: opções navegáveis pelo direcional.
  menuPausa(ctx, p) {
    this.cobrir(ctx, 0.6);
    this.escrever(ctx, this.t.pausado, W / 2, H * 0.2, 130, 'center');
    const nomes = { continuar: this.t.menuContinuar, musica: this.t.menuMusica, efeitos: this.t.menuEfeitos,
      menu: this.t.menuVoltarMenu, lobby: this.t.menuLobby };
    const y0 = H * 0.33, passo = 110;
    for (let i = 0; i < ITENS_MENU.length; i++) {
      const item = ITENS_MENU[i];
      const sel = i === p.menu.indice;
      const y = y0 + i * passo;
      if (item === 'musica' || item === 'efeitos') { this.linhaVolume(ctx, p, item, nomes[item], y, sel); continue; }
      const cor = sel ? this.cores.destaque : this.cores.texto;
      if (sel) {
        ctx.fillStyle = 'rgba(255,224,102,0.14)';
        ctx.fillRect(W / 2 - 700, y - 50, 1400, 100);
        this.escrever(ctx, '▶', W / 2 - 660, y, 56, 'center', cor);
      }
      this.escrever(ctx, nomes[item], W / 2, y, 60, 'center', cor);
    }
    this.escrever(ctx, this.t.ajudaMenu, W / 2, H * 0.92, 32, 'center', '#cfe3ee');
  }

  // Linha de volume (0 a 10) do menu de pausa e das opções.
  linhaVolume(ctx, p, item, nome, y, sel) {
    const cor = sel ? this.cores.destaque : this.cores.texto;
    if (sel) {
      ctx.fillStyle = 'rgba(255,224,102,0.14)';
      ctx.fillRect(W / 2 - 700, y - 50, 1400, 100);
      this.escrever(ctx, '▶', W / 2 - 660, y, 56, 'center', cor);
    }
    this.escrever(ctx, nome, W / 2 - 600, y, 60, 'left', cor);
    const v = p.sons.volume(item);
    const x0 = W / 2 + 80, larg = 40, esp = 8;
    for (let k = 0; k < 10; k++) {
      ctx.fillStyle = k < v ? (sel ? this.cores.destaque : this.cores.energia) : 'rgba(255,255,255,0.18)';
      ctx.fillRect(x0 + k * (larg + esp), y - 22, larg, 44);
    }
    const rot = v === 0 ? this.t.menuDesligado : String(v);
    this.escrever(ctx, rot, x0 + 10 * (larg + esp) + 40, y, 48, 'left', v === 0 ? this.cores.derrota : cor);
    if (sel) {
      this.escrever(ctx, '◀', x0 - 40, y, 44, 'center', cor);
      this.escrever(ctx, '▶', x0 + 10 * (larg + esp) + 4, y, 44, 'center', cor);
    }
  }

  andamentoOnda(ctx, p) {
    const o = p.ondas;
    const n = Math.max(1, o.numero);
    const titulo = o.semFimAtivo
      ? this.texto('onda', this.t.ondaSemFim, { n }, n)
      : this.texto('onda', this.t.ondaDeTotal, { n, total: o.totalOndas }, n);
    this.escrever(ctx, titulo, W / 2, 50, 62, 'center');
    const bw = 440, bx = W / 2 - bw / 2;
    const frac = o.totalNaOnda > 0 ? o.derrotados / o.totalNaOnda : 0;
    this.barra(ctx, bx, 96, bw, 26, frac, this.cores.progressoOnda);
    const resta = o.restantes;
    this.escrever(ctx, this.texto('restam', this.t.restam, { n: resta }, resta), W / 2, 150, 40, 'center');
    this.escrever(ctx, this.texto('pontos', this.t.pontos, { n: p.pontos }, p.pontos), W / 2 - 20, 200, 46, 'right', this.cores.destaque);
    this.contadorDiamantes(ctx, p.diamantesPartida, W / 2 + 20, 200, 46);
  }

  // Barra grande do chefe: nome, vida e marcas dos limiares de estágio.
  barraChefe(ctx, p) {
    const c = p.chefe;
    const cfg = this.cfg.barraChefe;
    const bw = cfg.largura, bh = cfg.altura, bx = W / 2 - bw / 2, by = 92;
    this.escrever(ctx, c.ficha.nome, W / 2, 50, 62, 'center', c.estagio > 0 ? this.cores.derrota : this.cores.destaque);
    this.barra(ctx, bx, by, bw, bh, c.vida / c.vidaMax, this.cores.vidaChefe);
    const est = c.ficha.estagios || [];
    ctx.fillStyle = this.cores.texto;
    for (let i = 0; i < est.length; i++) {
      const x = bx + bw * est[i].vidaAbaixo;
      ctx.fillRect(x - 3, by - 10, 6, bh + 20);
    }
    this.escrever(ctx, this.texto('pontos', this.t.pontos, { n: p.pontos }, p.pontos), W / 2 - 20, 180, 46, 'right', this.cores.destaque);
    this.contadorDiamantes(ctx, p.diamantesPartida, W / 2 + 20, 180, 46);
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
    this.escrever(ctx, l1, W / 2, H * 0.27, 100, 'center', this.cores.vitoria);
    this.escrever(ctx, l2, W / 2, H * 0.36, 64, 'center');
    if (o.proximaEChefe) {
      ctx.globalAlpha = 0.65 + 0.35 * Math.sin(p.tempo * 6);
      this.escrever(ctx, this.t.prepareChefe, W / 2, H * 0.47, 90, 'center', this.cores.derrota);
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
  etiqueta(ctx, texto, x, y) {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.75)';
    ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x - 30, y - 19, 60, 38, 10) : ctx.rect(x - 30, y - 19, 60, 38); ctx.fill();
    this.escrever(ctx, texto, x, y + 1, 28, 'center', this.cores.especial);
  }

  habilidade(ctx, x, y, r, drone, tanque, nome, comNome) {
    const h = drone.ficha.habilidades[nome];
    const rotulo = this.c.rotulos[nome] || '?';
    const corRotulo = this.c.coresRotulos[rotulo] || '#ffffff';
    const pode = drone.podeUsar(nome);
    let ativo = false;
    for (let i = 0; i < tanque.mods.length; i++) if (tanque.mods[i].def === h) ativo = true;

    ctx.fillStyle = this.cores.fundoIcone;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    if (ativo) {
      ctx.strokeStyle = h.visual ? h.visual.cor : '#ffffff';
      ctx.lineWidth = Math.max(4, r * 0.18);
      ctx.beginPath(); ctx.arc(x, y, r + ctx.lineWidth / 2, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.globalAlpha = pode ? 1 : 0.35;
    this.escrever(ctx, rotulo, x, y + 2, Math.round(r * 1.1), 'center', corRotulo);
    ctx.globalAlpha = 1;
    const rec = drone.recargas[nome];
    if (rec > 0) {
      ctx.fillStyle = this.cores.recarga;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + (rec / h.recarga) * Math.PI * 2);
      ctx.closePath();
      ctx.fill();
    }
    if (comNome) this.escrever(ctx, h.nome, x, y + r + 30, 30, 'center');
  }

  // Ícone de habilidade do tanque: rótulo do botão (LB, RB, Y), recarga em
  // "pizza" escura; o especial pulsa dourado quando está pronto.
  habilidadeTanque(ctx, x, y, r, p, enc) {
    const hab = p.habTanque, def = hab.defs[enc];
    if (!def) return;
    const rotulo = this.c.rotulos[enc] || '?';
    // Tanque destruído: nenhuma habilidade dele pode ser usada (e o corpo dele já não existe).
    const t = p.tanque;
    const pode = t.vivo && hab.podeUsar(enc) && !(enc === 'especial' && (t.capotado || t.precisaDesvirar));
    ctx.fillStyle = this.cores.fundoIcone;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    const ativo = (def.tipo === 'impulso' && hab.impulso) || (def.tipo === 'apoio_aereo' && p.apoios.length > 0);
    if (ativo || (enc === 'especial' && pode)) {
      ctx.strokeStyle = enc === 'especial' ? this.cores.especial : '#ffffff';
      ctx.lineWidth = Math.max(4, r * 0.18);
      if (enc === 'especial' && pode && !ativo) ctx.globalAlpha = 0.6 + 0.4 * Math.sin(p.tempo * 8);
      ctx.beginPath(); ctx.arc(x, y, r + ctx.lineWidth / 2, 0, Math.PI * 2); ctx.stroke();
      ctx.globalAlpha = 1;
    }
    ctx.globalAlpha = pode ? 1 : 0.35;
    this.escrever(ctx, rotulo, x, y + 2, Math.round(r * (rotulo.length > 1 ? 0.8 : 1.1)), 'center',
      this.c.coresRotulos[rotulo] || '#ffffff');
    ctx.globalAlpha = 1;
    const falta = 1 - hab.prontidao(enc);
    if (falta > 0.001) {
      ctx.fillStyle = this.cores.recarga;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + falta * Math.PI * 2);
      ctx.closePath();
      ctx.fill();
    }
    this.escrever(ctx, def.nome, x, y + r + 30, 30, 'center');
  }

  vinheta(ctx, tempo) {
    const v = this.cfg.vinheta;
    if (!this.gradVinheta) {
      const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, W * 0.5);
      g.addColorStop(0, 'rgba(0,0,0,0)');
      g.addColorStop(1, v.cor);
      this.gradVinheta = g;
    }
    ctx.globalAlpha = v.intensidade * (0.65 + 0.35 * Math.sin(tempo * v.pulsosPorSegundo * Math.PI * 2));
    ctx.fillStyle = this.gradVinheta;
    ctx.fillRect(0, 0, W, H);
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
    this.cobrir(ctx, 0.55);
    const ent = p.entrada;
    const pulso = 0.6 + 0.4 * Math.sin(p.tempo * 4);
    this.escrever(ctx, this.t.titulo, W / 2, 120, 120, 'center', this.cores.destaque);
    this.escrever(ctx, this.t.subtitulo, W / 2, 210, 46, 'center');
    this.vagaEntrada(ctx, ent, 0, W * 0.27, this.t.vagaJogador1, pulso);
    this.vagaEntrada(ctx, ent, 1, W * 0.73, this.t.vagaJogador2, pulso);
    if (ent.vaga(0) !== null) {
      ctx.globalAlpha = pulso;
      this.escrever(ctx, this.t.aperteComecar, W / 2, 800, 76, 'center', this.cores.vitoria);
      ctx.globalAlpha = 1;
    } else {
      this.escrever(ctx, this.t.primeiroEntra, W / 2, 800, 52, 'center');
    }
    this.escrever(ctx, this.t.tecladoEntrada, W / 2, 900, 34, 'center', '#cfe3ee');
    this.escrever(ctx, this.t.ajudaTeclado, W / 2, 960, 26, 'center', '#cfe3ee');
  }

  vagaEntrada(ctx, ent, j, cx, titulo, pulso) {
    const w = 780, h = 400, x = cx - w / 2, y = 290;
    const v = ent.vaga(j), ocupada = v !== null;
    ctx.fillStyle = 'rgba(0,0,0,0.5)';
    ctx.fillRect(x, y, w, h);
    ctx.lineWidth = 8;
    ctx.strokeStyle = ocupada ? this.cores.vitoria : 'rgba(255,255,255,0.35)';
    ctx.strokeRect(x, y, w, h);
    this.escrever(ctx, titulo, cx, y + 75, 64, 'center', ocupada ? this.cores.vitoria : this.cores.texto);
    if (ocupada) {
      const nome = v === 'teclado' ? this.t.vagaTeclado
        : this.texto('vaga' + j, this.t.vagaControle, { n: v + 1 }, v);
      this.escrever(ctx, nome, cx, y + 180, 64, 'center', this.cores.vitoria);
      this.escrever(ctx, this.t.vagaPronto, cx, y + 265, 52, 'center');
      this.escrever(ctx, this.t.vagaSair, cx, y + 345, 40, 'center', '#cfe3ee');
    } else {
      ctx.globalAlpha = pulso;
      this.escrever(ctx, this.t.aperteEntrar, cx, y + 210, 62, 'center', this.cores.destaque);
      ctx.globalAlpha = 1;
      if (j === 1) this.escrever(ctx, this.t.droneSozinho, cx, y + 320, 38, 'center', '#cfe3ee');
    }
  }
}
