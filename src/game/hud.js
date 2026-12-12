// HUD e telas (início, pausa, fim, vitória). Letras grandes para ler na TV a 2-3 m.
// Coordenadas de tela lógica 1920x1080. Cores e tamanhos vêm de data/ajustes.js (bloco hud).
import { formatar } from '../engine/matematica.js';

// Opções do menu de pausa, na ordem em que aparecem.
export const ITENS_MENU = ['continuar', 'musica', 'efeitos', 'lobby'];

const FONTE = '"Segoe UI", Arial, sans-serif';
const W = 1920, H = 1080;

export class Hud {
  constructor(textos, controles, cfg) {
    this.t = textos;
    this.c = controles;
    this.cfg = cfg;
    this.cores = cfg.cores;
    this.msg = '';
    this.msgTempo = 0;
    this.cache = {};
    this.gradVinheta = null;
  }

  mensagem(txt) { this.msg = txt; this.msgTempo = 2.2; }
  atualizar(dt) { if (this.msgTempo > 0) this.msgTempo -= dt; }
  limpar() { this.msgTempo = 0; }

  // Monta textos só quando o valor muda (evita criar strings a cada quadro).
  texto(chave, molde, valores, valorChave) {
    const c = this.cache[chave];
    if (c && c.v === valorChave) return c.s;
    const s = formatar(molde, valores);
    this.cache[chave] = { v: valorChave, s };
    return s;
  }

  escrever(ctx, s, x, y, tam, alinhamento, cor) {
    ctx.font = 'bold ' + tam + 'px ' + FONTE;
    ctx.textAlign = alinhamento;
    ctx.textBaseline = 'middle';
    ctx.lineWidth = Math.max(4, tam * 0.14);
    ctx.lineJoin = 'round';
    ctx.strokeStyle = this.cores.contorno;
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

  corVida(frac) { return frac > this.cfg.vidaBaixa ? this.cores.vida : this.cores.vidaBaixa; }

  desenhar(ctx, p) {
    if (p.estado === 'inicio') { this.telaInicio(ctx, p); this.avisoSom(ctx, p); return; }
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
      if (!e.vivo || !e.tomouDano) continue;
      const x = cam.telaX(e.x);
      if (x < -100 || x > W + 100) continue;
      this.barra(ctx, x - bi.largura / 2, cam.telaY(e.y) - bi.acima, bi.largura, bi.altura, e.vida / e.vidaMax, this.cores.vidaInimigo);
    }
    if (t.vivo) this.painelDrone(ctx, p, d, t);
    if (t.vivo && t.precisaDesvirar) this.avisoDesvirar(ctx, p, t);

    // --- Topo: tanque (esquerda) ---
    const fv = t.vida / t.vidaMax;
    this.escrever(ctx, this.t.tanque, 50, 52, 52, 'left');
    this.barra(ctx, 50, 92, 540, 52, fv, this.corVida(fv));

    // --- Topo: drone (direita) ---
    this.escrever(ctx, p.droneManual ? this.t.drone : this.t.droneAuto, W - 50, 52, 52, 'right');
    this.barra(ctx, W - 590, 92, 540, 34, d.energia / d.ficha.energia.maxima, this.cores.energia);
    const nomes = d.nomesHabilidades;
    for (let i = 0; i < nomes.length; i++) {
      this.habilidade(ctx, W - 115 - (nomes.length - 1 - i) * 160, 225, 62, d, t, nomes[i], true);
    }

    // --- Topo: onda, progresso e pontos (centro) ---
    this.andamentoOnda(ctx, p);

    // --- Mensagem central (ex.: "ONDA 3") ---
    if (this.msgTempo > 0) {
      ctx.globalAlpha = Math.min(1, this.msgTempo * 2);
      this.escrever(ctx, this.msg, W / 2, H * 0.3, 110, 'center', this.cores.destaque);
      ctx.globalAlpha = 1;
    }
    // --- Entre ondas: "Onda 2 completa!" + contagem ---
    if (p.estado === 'jogando' && p.ondas.estado === 'pausa') this.entreOndas(ctx, p);

    if (p.estado === 'pausa') {
      this.menuPausa(ctx, p);
    } else if (p.estado === 'fim' || p.estado === 'vitoria') {
      this.cobrir(ctx, Math.min(0.6, p.tempoFim * 0.6));
      const venceu = p.estado === 'vitoria';
      this.escrever(ctx, venceu ? this.t.vitoria : this.t.fimDeJogo, W / 2, H * 0.34, 160, 'center',
        venceu ? this.cores.vitoria : this.cores.derrota);
      this.escrever(ctx, this.texto('resumo', this.t.resumo, { onda: p.ondas.numero, pontos: p.pontos }, p.pontos * 1000 + p.ondas.numero),
        W / 2, H * 0.5, 66, 'center');
      if (p.tempoFim > 1.2) {
        ctx.globalAlpha = 0.65 + 0.35 * Math.sin(p.tempo * 4);
        this.escrever(ctx, this.t.jogarNovamente, W / 2, H * 0.65, 70, 'center', this.cores.destaque);
        ctx.globalAlpha = 1;
      }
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
    const nomes = { continuar: this.t.menuContinuar, musica: this.t.menuMusica, efeitos: this.t.menuEfeitos, lobby: this.t.menuLobby };
    const y0 = H * 0.36, passo = 120;
    for (let i = 0; i < ITENS_MENU.length; i++) {
      const item = ITENS_MENU[i];
      const sel = i === p.menu.indice;
      const y = y0 + i * passo;
      const cor = sel ? this.cores.destaque : this.cores.texto;
      if (sel) {
        ctx.fillStyle = 'rgba(255,224,102,0.14)';
        ctx.fillRect(W / 2 - 700, y - 50, 1400, 100);
        this.escrever(ctx, '▶', W / 2 - 660, y, 56, 'center', cor);
      }
      const volume = item === 'musica' || item === 'efeitos';
      this.escrever(ctx, nomes[item], volume ? W / 2 - 600 : W / 2, y, 60, volume ? 'left' : 'center', cor);
      if (volume) {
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
    }
    this.escrever(ctx, this.t.ajudaMenu, W / 2, H * 0.9, 32, 'center', '#cfe3ee');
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
    this.escrever(ctx, this.texto('pontos', this.t.pontos, { n: p.pontos }, p.pontos), W / 2, 200, 46, 'center', this.cores.destaque);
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
  }

  // Energia e habilidades do drone, logo abaixo dele.
  painelDrone(ctx, p, d, t) {
    const cfg = this.cfg.painelDrone;
    const cam = p.camera;
    const x = Math.max(160, Math.min(W - 160, cam.telaX(d.x)));
    const y = Math.max(320, Math.min(H - 140, cam.telaY(d.y) + cfg.abaixo));
    this.barra(ctx, x - cfg.largura / 2, y, cfg.largura, cfg.alturaEnergia, d.energia / d.ficha.energia.maxima, this.cores.energia);
    const nomes = d.nomesHabilidades;
    const passo = cfg.raioIcone * 2.5;
    for (let i = 0; i < nomes.length; i++) {
      const cx = x + (i - (nomes.length - 1) / 2) * passo;
      this.habilidade(ctx, cx, y + cfg.alturaEnergia + cfg.raioIcone + 14, cfg.raioIcone, d, t, nomes[i], false);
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

  telaInicio(ctx, p) {
    this.cobrir(ctx, 0.45);
    const n = p.entrada.numControles;
    this.escrever(ctx, this.t.titulo, W / 2, H * 0.2, 150, 'center', this.cores.destaque);
    this.escrever(ctx, this.t.subtitulo, W / 2, H * 0.31, 52, 'center');
    if (n === 0) {
      this.escrever(ctx, this.t.nenhumControle, W / 2, H * 0.44, 46, 'center', '#ffb36b');
    } else {
      this.escrever(ctx, this.texto('ncontroles', this.t.controlesDetectados, { n }, n), W / 2, H * 0.44, 52, 'center');
    }
    this.escrever(ctx, this.t.jogador1, W / 2, H * 0.53, 44, 'center');
    this.escrever(ctx, p.droneManual ? this.t.jogador2Manual : this.t.jogador2Auto, W / 2, H * 0.60, 44, 'center');
    ctx.globalAlpha = 0.65 + 0.35 * Math.sin(p.tempo * 4);
    this.escrever(ctx, this.t.aperteComecar, W / 2, H * 0.74, 80, 'center', this.cores.vitoria);
    ctx.globalAlpha = 1;
    this.escrever(ctx, this.t.tecladoComecar, W / 2, H * 0.82, 36, 'center');
    this.escrever(ctx, this.t.ajudaTeclado, W / 2, H * 0.93, 28, 'center', '#cfe3ee');
  }
}
