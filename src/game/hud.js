// HUD e telas (início, pausa, fim). Letras grandes para ler na TV a 2-3 m.
// Coordenadas de tela lógica 1920x1080.
import { formatar } from '../engine/matematica.js';

const FONTE = '"Segoe UI", Arial, sans-serif';

export class Hud {
  constructor(textos, controles) {
    this.t = textos;
    this.c = controles;
    this.msg = '';
    this.msgTempo = 0;
    this.cache = {};
    this.cores = {
      fundoBarra: 'rgba(0,0,0,0.55)',
      vida: '#5ee36a', vidaBaixa: '#ff5a4f', energia: '#4fd2ff',
      vidaInimigo: '#ff6b5e', texto: '#ffffff', contorno: '#13202b'
    };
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
    ctx.fillStyle = this.cores.fundoBarra;
    ctx.fillRect(x - 4, y - 4, w + 8, h + 8);
    ctx.fillStyle = cor;
    ctx.fillRect(x, y, w * Math.max(0, Math.min(1, frac)), h);
  }

  desenhar(ctx, p) {
    const W = 1920, H = 1080;
    if (p.estado === 'inicio') { this.telaInicio(ctx, p, W, H); return; }

    // --- Tanque (esquerda) ---
    const t = p.tanque;
    this.escrever(ctx, this.t.tanque, 60, 60, 44, 'left');
    const fv = t.vida / t.vidaMax;
    this.barra(ctx, 60, 95, 600, 44, fv, fv > 0.3 ? this.cores.vida : this.cores.vidaBaixa);
    if (t.vivo && t.precisaDesvirar) this.avisoDesvirar(ctx, p, t);

    // --- Drone (direita) ---
    const d = p.drone;
    this.escrever(ctx, p.droneManual ? this.t.drone : this.t.droneAuto, W - 60, 60, 44, 'right');
    this.barra(ctx, W - 660, 95, 600, 30, d.energia / d.ficha.energia.maxima, this.cores.energia);
    const nomes = d.nomesHabilidades;
    for (let i = 0; i < nomes.length; i++) {
      const cx = W - 110 - (nomes.length - 1 - i) * 150;
      this.habilidade(ctx, cx, 210, d, t, nomes[i]);
    }

    // --- Onda e pontos (centro) ---
    this.escrever(ctx, this.texto('onda', this.t.onda, { n: p.ondas.numero }, p.ondas.numero), W / 2, 60, 60, 'center');
    this.escrever(ctx, this.texto('pontos', this.t.pontos, { n: p.pontos }, p.pontos), W / 2, 125, 44, 'center', '#ffe066');

    // --- Mensagem central ---
    if (this.msgTempo > 0) {
      ctx.globalAlpha = Math.min(1, this.msgTempo * 2);
      this.escrever(ctx, this.msg, W / 2, H * 0.33, 96, 'center', '#ffe066');
      ctx.globalAlpha = 1;
    }

    if (p.estado === 'pausa') {
      this.cobrir(ctx, W, H, 0.55);
      this.escrever(ctx, this.t.pausado, W / 2, H * 0.42, 140, 'center');
      this.escrever(ctx, this.t.continuar, W / 2, H * 0.58, 56, 'center');
    } else if (p.estado === 'fim' || p.estado === 'vitoria') {
      this.cobrir(ctx, W, H, Math.min(0.6, p.tempoFim * 0.6));
      const titulo = p.estado === 'fim' ? this.t.fimDeJogo : this.t.vitoria;
      this.escrever(ctx, titulo, W / 2, H * 0.36, 140, 'center', p.estado === 'fim' ? '#ff7b6b' : '#7cff8a');
      this.escrever(ctx, this.texto('resumo', this.t.resumo, { onda: p.ondas.numero, pontos: p.pontos }, p.pontos * 1000 + p.ondas.numero),
        W / 2, H * 0.5, 60, 'center');
      if (p.tempoFim > 1.2) {
        ctx.globalAlpha = 0.65 + 0.35 * Math.sin(p.tempo * 4);
        this.escrever(ctx, this.t.jogarNovamente, W / 2, H * 0.64, 64, 'center', '#ffe066');
        ctx.globalAlpha = 1;
      }
    }
  }

  // "Segure Y para desvirar" perto do tanque, com barra de progresso e contagem.
  avisoDesvirar(ctx, p, t) {
    const cam = p.camera;
    const x = Math.max(320, Math.min(1600, cam.telaX(t.x)));
    const y = Math.max(260, cam.telaY(t.y) - 170);
    const corY = this.c.coresRotulos[this.c.rotulos.desvirar] || '#ffffff';
    this.escrever(ctx, this.t.desvirar, x, y, 56, 'center', corY);
    this.barra(ctx, x - 200, y + 40, 400, 28, t.progressoDesvirar, corY);
    const resta = Math.max(0, Math.ceil(t.ficha.desvirar.tempoAutomatico - t.tempoEsperandoDesvirar));
    this.escrever(ctx, this.texto('desvSoz', this.t.desviraSozinho, { n: resta }, resta), x, y + 100, 34, 'center');
  }

  habilidade(ctx, x, y, drone, tanque, nome) {
    const h = drone.ficha.habilidades[nome];
    const rotulo = this.c.rotulos[nome] || '?';
    const corRotulo = this.c.coresRotulos[rotulo] || '#ffffff';
    const r = 56;
    const pode = drone.podeUsar(nome);
    let ativo = false;
    for (let i = 0; i < tanque.mods.length; i++) if (tanque.mods[i].def === h) ativo = true;

    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    if (ativo) {
      ctx.strokeStyle = h.visual ? h.visual.cor : '#ffffff';
      ctx.lineWidth = 10;
      ctx.beginPath(); ctx.arc(x, y, r + 4, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.globalAlpha = pode ? 1 : 0.35;
    this.escrever(ctx, rotulo, x, y + 2, 64, 'center', corRotulo);
    ctx.globalAlpha = 1;
    const rec = drone.recargas[nome];
    if (rec > 0) {
      const frac = rec / h.recarga;
      ctx.fillStyle = 'rgba(0,0,0,0.55)';
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + frac * Math.PI * 2);
      ctx.closePath();
      ctx.fill();
    }
    this.escrever(ctx, h.nome, x, y + r + 30, 28, 'center');
  }

  cobrir(ctx, W, H, a) {
    ctx.fillStyle = 'rgba(8,14,20,' + a.toFixed(2) + ')';
    ctx.fillRect(0, 0, W, H);
  }

  telaInicio(ctx, p, W, H) {
    this.cobrir(ctx, W, H, 0.45);
    const n = p.entrada.numControles;
    this.escrever(ctx, this.t.titulo, W / 2, H * 0.2, 150, 'center', '#ffe066');
    this.escrever(ctx, this.t.subtitulo, W / 2, H * 0.31, 52, 'center');
    if (n === 0) {
      this.escrever(ctx, this.t.nenhumControle, W / 2, H * 0.44, 46, 'center', '#ffb36b');
    } else {
      this.escrever(ctx, this.texto('ncontroles', this.t.controlesDetectados, { n }, n), W / 2, H * 0.44, 52, 'center');
    }
    this.escrever(ctx, this.t.jogador1, W / 2, H * 0.53, 44, 'center');
    this.escrever(ctx, p.droneManual ? this.t.jogador2Manual : this.t.jogador2Auto, W / 2, H * 0.60, 44, 'center');
    ctx.globalAlpha = 0.65 + 0.35 * Math.sin(p.tempo * 4);
    this.escrever(ctx, this.t.aperteComecar, W / 2, H * 0.74, 80, 'center', '#7cff8a');
    ctx.globalAlpha = 1;
    this.escrever(ctx, this.t.tecladoComecar, W / 2, H * 0.82, 36, 'center');
    this.escrever(ctx, this.t.ajudaTeclado, W / 2, H * 0.93, 28, 'center', '#cfe3ee');
  }
}
