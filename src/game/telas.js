// ============================================================================
// TELAS de menu: menu principal, seleção de fase, opções, "apagar progresso"
// e a tela de resultado. Letras grandes (legível a 3 m), tela lógica 1920x1080.
// Usa as ferramentas de desenho do HUD (escrever, barra, cobrir...).
// ============================================================================
import { ITENS_PRINCIPAL, ITENS_OPCOES } from './menus.js';
import { diamante as desenharDiamante, fonteCss } from '../engine/desenho.js';

const W = 1920, H = 1080;

export class Telas {
  constructor(hud) {
    this.h = hud;
    this.t = hud.t;
    this.cores = hud.cores;
    this.centroIcone = { x: 0, y: 0 };
  }

  desenhar(ctx, p) {
    switch (p.estado) {
      case 'menu': this.menuPrincipal(ctx, p); break;
      case 'fases': this.selecaoFase(ctx, p); break;
      case 'opcoes': this.opcoes(ctx, p); break;
      case 'apagar': this.apagar(ctx, p); break;
    }
    const m = p.menus;
    if (m.avisoTempo > 0) {
      ctx.globalAlpha = Math.min(1, m.avisoTempo * 2);
      this.h.escrever(ctx, m.aviso, W / 2, H - 200, 52, 'center', this.cores.destaque);
      ctx.globalAlpha = 1;
    }
  }

  // Diamante desenhado por código (azul/ciano), sem depender de emoji.
  diamante(ctx, x, y, r) { desenharDiamante(ctx, this.h.estilo, x, y, r * 2); }

  // "◆ 340" com o diamante desenhado; alinhamento 'left', 'right' ou 'center'.
  // Devolve o centro do ícone (o HUD usa para o "+N" voar até ele).
  saldo(ctx, valor, x, y, tam, alinhamento) {
    const h = this.h;
    ctx.font = fonteCss(h.estilo, tam, tam >= h.estilo.fonte.tamanhos.subtitulo);
    const s = String(valor);
    const w = ctx.measureText(s).width, r = tam * 0.45, esp = tam * 0.28;
    const total = r * 2 + esp + w;
    const x0 = alinhamento === 'right' ? x - total : (alinhamento === 'center' ? x - total / 2 : x);
    this.diamante(ctx, x0 + r, y, r);
    h.escrever(ctx, s, x0 + r * 2 + esp, y, tam, 'left', h.estilo.ui.diamante.claro);
    this.centroIcone.x = x0 + r; this.centroIcone.y = y;
    return this.centroIcone;
  }

  opcaoLista(ctx, texto, y, sel, tam, cor) {
    const c = sel ? this.cores.destaque : (cor || this.cores.texto);
    if (sel) {
      ctx.fillStyle = 'rgba(255,224,102,0.14)';
      ctx.fillRect(W / 2 - 560, y - 52, 1120, 104);
      this.h.escrever(ctx, '▶', W / 2 - 520, y, 54, 'center', c);
    }
    this.h.escrever(ctx, texto, W / 2, y, tam || 66, 'center', c);
  }

  rodape(ctx, texto) {
    this.h.escrever(ctx, texto, W / 2, H - 70, 34, 'center', '#cfe3ee');
  }

  menuPrincipal(ctx, p) {
    const h = this.h, t = this.t, m = p.menus;
    h.cobrir(ctx, 0.62);
    h.escrever(ctx, t.titulo, W / 2, 140, 130, 'center', this.cores.destaque);
    h.escrever(ctx, t.menuPrincipalSub, W / 2, 235, 44, 'center');
    if (p.progresso) this.saldo(ctx, p.progresso.diamantes, W - 60, 70, 56, 'right');
    const nomes = { fases: t.menuJogarFases, semFim: t.menuSemFim, opcoes: t.menuOpcoes, apagar: t.menuApagar };
    for (let i = 0; i < ITENS_PRINCIPAL.length; i++) {
      const item = ITENS_PRINCIPAL[i];
      this.opcaoLista(ctx, nomes[item], 400 + i * 130, i === m.principal, 70, item === 'apagar' ? '#ffb3a8' : null);
    }
    this.rodape(ctx, t.ajudaMenuPrincipal);
    h.avisoProgresso(ctx, p);
  }

  selecaoFase(ctx, p) {
    const h = this.h, t = this.t, m = p.menus, pr = p.progresso;
    const ordem = p.f.ordemFases;
    h.cobrir(ctx, 0.7);
    h.escrever(ctx, t.escolhaFase, W / 2, 110, 96, 'center', this.cores.destaque);
    if (pr) this.saldo(ctx, pr.diamantes, W - 60, 70, 56, 'right');
    // Até 3 cards por vez; com mais fases, a janela acompanha a escolha.
    const porTela = 3, cw = 540, ch = 600, gap = 50;
    const ini = Math.max(0, Math.min(m.fase - 1, ordem.length - porTela));
    const fim = Math.min(ordem.length, ini + porTela);
    const n = fim - ini, x0 = W / 2 - (n * cw + (n - 1) * gap) / 2;
    for (let i = ini; i < fim; i++) {
      const fase = p.f.fases[ordem[i]];
      const x = x0 + (i - ini) * (cw + gap), y = 200;
      const sel = i === m.fase;
      const liberada = !pr || pr.liberada(fase.id);
      const reg = pr ? pr.registro(fase.id) : null;
      const concluida = !!(reg && reg.concluida);
      ctx.fillStyle = liberada ? 'rgba(10,30,40,0.85)' : 'rgba(20,20,20,0.85)';
      ctx.fillRect(x, y, cw, ch);
      const mapa = p.f.mapas[fase.mapa];
      // faixa com as cores do mapa
      const g = ctx.createLinearGradient(0, y, 0, y + 150);
      g.addColorStop(0, mapa.cores.ceuTopo); g.addColorStop(1, mapa.cores.ceuBase);
      ctx.fillStyle = g;
      ctx.fillRect(x, y, cw, 150);
      ctx.fillStyle = mapa.chao.camadas[0].cor;
      ctx.fillRect(x, y + 120, cw, 30);
      ctx.fillStyle = mapa.chao.grama.cor;
      ctx.fillRect(x, y + 114, cw, 8);
      ctx.lineWidth = sel ? 10 : 4;
      ctx.strokeStyle = sel ? this.cores.destaque : (concluida ? this.cores.vitoria : 'rgba(255,255,255,0.3)');
      ctx.strokeRect(x, y, cw, ch);
      const cx = x + cw / 2;
      h.escrever(ctx, h.texto('numFase' + i, t.faseNumero, { n: i + 1 }, i), cx, y + 60, 54, 'center');
      h.escrever(ctx, fase.nome, cx, y + 210, fase.nome.length > 16 ? 44 : 52, 'center', liberada ? this.cores.destaque : '#9aa5ad');
      if (!liberada) {
        h.escrever(ctx, '🔒 ' + t.faseBloqueada, cx, y + 330, 50, 'center', '#ff9a8a');
        h.escrever(ctx, t.faseBloqueadaDica, cx, y + 400, 30, 'center', '#cfe3ee');
      } else {
        h.escrever(ctx, concluida ? '✓ ' + t.faseConcluida : t.faseLiberada, cx, y + 290, 46, 'center',
          concluida ? this.cores.vitoria : this.cores.texto);
        const est = reg ? reg.estrelas : 0;
        h.escrever(ctx, '★'.repeat(est) + '☆'.repeat(3 - est), cx, y + 360, 60, 'center', est ? '#ffd54a' : '#7d8a93');
        const rec = reg && reg.melhorPontos ? reg.melhorPontos : 0;
        h.escrever(ctx, rec ? h.texto('rec' + i, t.melhorPontuacao, { n: rec }, rec) : t.semRecorde, cx, y + 430, 34, 'center');
        const chefe = fase.ondas.length && fase.ondas[fase.ondas.length - 1].chefe;
        if (chefe) h.escrever(ctx, h.texto('ch' + i, t.faseChefe, { nome: p.f.chefes[chefe].nome }, chefe), cx, y + 490, 32, 'center', '#ffb3a8');
        if (fase.recompensa && fase.recompensa.diamantes) {
          h.escrever(ctx, t.faseRecompensa, cx - 40, y + 550, 32, 'center');
          this.saldo(ctx, fase.recompensa.diamantes, cx + 120, y + 550, 34, 'center');
        }
      }
    }
    if (ini > 0) h.escrever(ctx, '◀', 60, 200 + ch / 2, 80, 'center', this.cores.destaque);
    if (fim < ordem.length) h.escrever(ctx, '▶', W - 60, 200 + ch / 2, 80, 'center', this.cores.destaque);
    this.rodape(ctx, t.ajudaFases);
    h.avisoProgresso(ctx, p);
  }

  opcoes(ctx, p) {
    const h = this.h, t = this.t, m = p.menus;
    h.cobrir(ctx, 0.7);
    h.escrever(ctx, t.menuOpcoes, W / 2, 160, 110, 'center', this.cores.destaque);
    const nomes = { musica: t.menuMusica, efeitos: t.menuEfeitos, voltar: t.voltar };
    for (let i = 0; i < ITENS_OPCOES.length; i++) {
      const item = ITENS_OPCOES[i], y = 380 + i * 140, sel = i === m.opcoes;
      if (item === 'voltar') this.opcaoLista(ctx, nomes[item], y, sel, 64);
      else h.linhaVolume(ctx, p, item, nomes[item], y, sel);
    }
    this.rodape(ctx, t.ajudaOpcoes);
  }

  apagar(ctx, p) {
    const h = this.h, t = this.t, a = p.menus.apagar;
    h.cobrir(ctx, 0.8);
    const titulo = a.etapa === 1 ? t.apagarPergunta1 : t.apagarPergunta2;
    const detalhe = a.etapa === 1 ? t.apagarDetalhe1 : t.apagarDetalhe2;
    h.escrever(ctx, titulo, W / 2, 330, 80, 'center', this.cores.derrota);
    h.escrever(ctx, detalhe, W / 2, 440, 44, 'center');
    const ops = a.etapa === 1 ? [t.nao, t.simApagar] : [t.cancelar, t.apagarTudo];
    for (let i = 0; i < 2; i++) {
      const sel = (i === 1) === a.sim;
      const x = W / 2 + (i === 0 ? -330 : 330), y = 640;
      ctx.fillStyle = sel ? (i === 1 ? 'rgba(255,90,79,0.35)' : 'rgba(255,224,102,0.2)') : 'rgba(0,0,0,0.5)';
      ctx.fillRect(x - 280, y - 70, 560, 140);
      ctx.lineWidth = sel ? 8 : 3;
      ctx.strokeStyle = sel ? (i === 1 ? this.cores.derrota : this.cores.destaque) : 'rgba(255,255,255,0.3)';
      ctx.strokeRect(x - 280, y - 70, 560, 140);
      h.escrever(ctx, ops[i], x, y, 58, 'center', sel ? this.cores.texto : '#b8c4cc');
    }
    this.rodape(ctx, t.ajudaApagar);
  }

  // Resultado no fim da partida (desenhado por cima do jogo).
  resultado(ctx, p) {
    const h = this.h, t = this.t, r = p.resultado;
    if (!r) return;
    const k = Math.min(1, p.tempoFim * 1.2);
    h.cobrir(ctx, 0.8 * k);
    ctx.globalAlpha = k;
    const venceu = r.venceu;
    h.escrever(ctx, venceu ? t.vitoria : t.fimDeJogo, W / 2, 150, 140, 'center', venceu ? this.cores.vitoria : this.cores.derrota);
    const sub = p.fase ? h.texto('resFase', t.resultadoFase, { nome: p.fase.nome }, p.fase.id)
      : h.texto('resSemFim', t.resultadoSemFim, { n: p.ondas.numero }, p.ondas.numero);
    h.escrever(ctx, sub, W / 2, 255, 50, 'center');
    if (venceu && p.fase) h.escrever(ctx, '★'.repeat(r.estrelas) + '☆'.repeat(3 - r.estrelas), W / 2, 345, 84, 'center', '#ffd54a');
    let y = venceu && p.fase ? 450 : 380;
    h.escrever(ctx, h.texto('resPts', t.resultadoPontos, { n: r.pontos }, r.pontos), W / 2, y, 60, 'center');
    if (r.recorde) h.escrever(ctx, t.novoRecorde, W / 2 + 430, y, 40, 'left', this.cores.destaque);
    y += 85;
    h.escrever(ctx, t.resultadoDiamantes, W / 2 - 60, y, 56, 'right');
    this.saldo(ctx, '+' + r.diamantes, W / 2 - 30, y, 56, 'left');
    if (r.bonus) h.escrever(ctx, h.texto('resBonus', t.resultadoBonus, { n: r.bonus }, r.bonus), W / 2 + 250, y, 36, 'left', '#cfe3ee');
    y += 75;
    h.escrever(ctx, t.resultadoSaldo, W / 2 - 60, y, 42, 'right', '#cfe3ee');
    this.saldo(ctx, r.saldo, W / 2 - 30, y, 42, 'left');
    if (r.novaLiberada) {
      y += 80;
      ctx.globalAlpha = k * (0.7 + 0.3 * Math.sin(p.tempo * 5));
      h.escrever(ctx, h.texto('resLib', t.faseNovaLiberada, { nome: p.f.fases[r.novaLiberada].nome }, r.novaLiberada),
        W / 2, y, 54, 'center', this.cores.destaque);
      ctx.globalAlpha = k;
    }
    // Botões (aparecem depois de um instante, para ninguém pular sem querer).
    if (p.tempoFim > p.f.ajustes.hud.tempoAntesResultado) {
      const nomes = { proxima: t.proximaFase, denovo: t.jogarDeNovo, menu: t.irMenu };
      const n = r.opcoes.length, bw = 480, gap = 40, x0 = W / 2 - (n * bw + (n - 1) * gap) / 2, by = 900;
      for (let i = 0; i < n; i++) {
        const sel = i === r.indice, x = x0 + i * (bw + gap);
        ctx.fillStyle = sel ? 'rgba(255,224,102,0.22)' : 'rgba(0,0,0,0.55)';
        ctx.fillRect(x, by - 60, bw, 120);
        ctx.lineWidth = sel ? 8 : 3;
        ctx.strokeStyle = sel ? this.cores.destaque : 'rgba(255,255,255,0.3)';
        ctx.strokeRect(x, by - 60, bw, 120);
        h.escrever(ctx, nomes[r.opcoes[i]], x + bw / 2, by, 50, 'center', sel ? this.cores.destaque : this.cores.texto);
      }
      h.escrever(ctx, t.ajudaResultado, W / 2, H - 40, 30, 'center', '#cfe3ee');
    }
    ctx.globalAlpha = 1;
    h.avisoProgresso(ctx, p);
  }
}
