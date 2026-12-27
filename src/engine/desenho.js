// Desenho no estilo do jogo (cartoon com contorno marrom e sombra chapada).
// Funções genéricas: cores, espessuras e fontes vêm sempre de um objeto de
// estilo (data/estilo.js) passado por quem chama. Usadas por menus e HUD, e
// pensadas para as próximas etapas (tanques, projéteis, terreno destrutível).
//
// Desempenho: nada aqui cria gradiente, sombra (shadowBlur) ou filtro. Para
// desenhos estáticos complexos, use preRenderizar() uma vez e desenhe a imagem.

// ------------------------------------------------------------------ caminhos
export function caminhoRetanguloArredondado(ctx, x, y, w, h, r) {
  const rr = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.lineTo(x + w - rr, y);
  ctx.arcTo(x + w, y, x + w, y + rr, rr);
  ctx.lineTo(x + w, y + h - rr);
  ctx.arcTo(x + w, y + h, x + w - rr, y + h, rr);
  ctx.lineTo(x + rr, y + h);
  ctx.arcTo(x, y + h, x, y + h - rr, rr);
  ctx.lineTo(x, y + rr);
  ctx.arcTo(x, y, x + rr, y, rr);
  ctx.closePath();
}

export function caminhoCirculo(ctx, x, y, r) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.closePath();
}

export function caminhoPoligono(ctx, pontos) {
  ctx.beginPath();
  ctx.moveTo(pontos[0], pontos[1]);
  for (let i = 2; i < pontos.length; i += 2) ctx.lineTo(pontos[i], pontos[i + 1]);
  ctx.closePath();
}

// Espessura do contorno (px de tela) pelo maior lado do desenho.
export function espessuraContorno(estilo, tamanho) {
  const c = estilo.contorno;
  if (tamanho < c.limitePequeno) return c.pequeno;
  if (tamanho < c.limiteMedio) return c.medio;
  return c.grande;
}

// ------------------------------------------------------------------ formas
// Pinta uma forma no estilo do jogo. "caminho" é uma função que traça o
// caminho no ctx (ex.: () => caminhoCirculo(ctx, x, y, r)).
// op: { cor, sombra?, brilho?, deslocamento? (px), contorno?, espessura? }
//   sombra: cor da "lua" de sombra embaixo/direita (sem sombra se omitida)
//   brilho: cor de um brilho chapado em cima/esquerda (opcional)
export function forma(ctx, caminho, op) {
  const d = op.deslocamento || 0;
  if (op.sombra && d > 0) {
    caminho();
    ctx.fillStyle = op.sombra;
    ctx.fill();
    ctx.save();
    caminho();
    ctx.clip();
    ctx.translate(-d * 0.6, -d);
    caminho();
    ctx.fillStyle = op.cor;
    ctx.fill();
    if (op.brilho) {
      ctx.translate(-d * 0.6, -d);
      ctx.globalCompositeOperation = 'source-atop';
      caminho();
      ctx.translate(d * 1.2, d * 2);
      ctx.fillStyle = op.brilho;
      ctx.fill();
    }
    ctx.restore();
  } else {
    caminho();
    ctx.fillStyle = op.cor;
    ctx.fill();
  }
  if (op.contorno) {
    caminho();
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.lineWidth = op.espessura || 4;
    ctx.strokeStyle = op.contorno;
    ctx.stroke();
  }
}

// ------------------------------------------------------------------ texto
// Fonte CSS a partir do estilo (com fonte reserva enquanto a principal carrega).
export function fonteCss(estilo, tamanho, titulo) {
  const f = estilo.fonte;
  return (titulo ? f.pesoTitulo : f.peso) + ' ' + Math.round(tamanho) + 'px ' + f.familia + ', ' + f.reserva;
}

// Texto com contorno (legível sobre qualquer fundo). op: { cor, contorno, alinhamento, titulo, base }
export function texto(ctx, estilo, s, x, y, tamanho, op) {
  const f = estilo.fonte;
  ctx.font = fonteCss(estilo, tamanho, op && op.titulo);
  ctx.textAlign = (op && op.alinhamento) || 'center';
  ctx.textBaseline = (op && op.base) || 'middle';
  ctx.lineJoin = 'round';
  ctx.lineWidth = Math.max(f.contornoMinimo, tamanho * f.contorno);
  ctx.strokeStyle = (op && op.contorno) || estilo.paleta.contorno;
  ctx.strokeText(s, x, y);
  ctx.fillStyle = (op && op.cor) || estilo.ui.texto;
  ctx.fillText(s, x, y);
}

// ------------------------------------------------------------------ interface
// Painel arredondado com contorno (creme por padrão).
export function painel(ctx, estilo, x, y, w, h, op) {
  const u = estilo.ui;
  forma(ctx, () => caminhoRetanguloArredondado(ctx, x, y, w, h, (op && op.raio) || estilo.raios.painel), {
    cor: (op && op.cor) || u.painel,
    sombra: op && op.sombra,
    deslocamento: op && op.sombra ? Math.min(w, h) * estilo.sombreado.deslocamento * 0.5 : 0,
    contorno: u.painelBorda,
    espessura: espessuraContorno(estilo, Math.max(w, h))
  });
}

// Botão grande para navegação por controle. op: { foco, ativo (padrão true), tempo, cor, corTexto }
// Com foco: maior, anel branco grosso e brilho amarelo pulsando — dá para ver da TV.
export function botao(ctx, estilo, s, cx, cy, w, h, op) {
  const u = estilo.ui, foco = op && op.foco, ativo = !op || op.ativo !== false;
  const k = foco ? 1.06 + 0.02 * Math.sin(((op && op.tempo) || 0) * 6) : 1;
  const bw = w * k, bh = h * k, x = cx - bw / 2, y = cy - bh / 2, r = estilo.raios.botao;
  if (foco) {
    caminhoRetanguloArredondado(ctx, x - 12, y - 12, bw + 24, bh + 24, r + 12);
    ctx.fillStyle = u.focoBrilho;
    ctx.fill();
    caminhoRetanguloArredondado(ctx, x - 6, y - 6, bw + 12, bh + 12, r + 6);
    ctx.fillStyle = u.foco;
    ctx.fill();
  }
  const cor = (op && op.cor) || (ativo ? (foco ? u.botaoClaro : u.botao) : u.botaoInativo);
  forma(ctx, () => caminhoRetanguloArredondado(ctx, x, y, bw, bh, r), {
    cor, sombra: ativo ? u.botaoSombra : 'rgba(0,0,0,0.12)', deslocamento: bh * 0.12,
    contorno: estilo.paleta.contorno, espessura: espessuraContorno(estilo, bw)
  });
  const tam = Math.min(estilo.fonte.tamanhos.botao, bh * 0.52) * k;
  texto(ctx, estilo, s, cx, cy - bh * 0.03, tam, { cor: (op && op.corTexto) || (ativo ? u.texto : u.textoApagado), titulo: true });
}

// Barra (vida, energia...): trilho escuro arredondado com contorno e brilho chapado.
// v0.36.1: rastro = até onde vai o creme do que acabou de perder; clarao (0 a 1) clareia a parte cheia.
export function barra(ctx, estilo, x, y, w, h, frac, cor, rastro = 0, clarao = 0) {
  const u = estilo.ui, r = Math.min(estilo.raios.barra, h / 2);
  const f = Math.max(0, Math.min(1, frac));
  caminhoRetanguloArredondado(ctx, x, y, w, h, r);
  ctx.fillStyle = u.fundoBarra;
  ctx.fill();
  if (rastro > f) {
    caminhoRetanguloArredondado(ctx, x, y, Math.max(h * 0.6, w * Math.min(1, rastro)), h, r);
    ctx.fillStyle = u.rastroBarra;
    ctx.fill();
  }
  if (f > 0) {
    const pw = Math.max(h * 0.6, w * f), hs = h * 0.4;
    caminhoRetanguloArredondado(ctx, x, y, pw, h, r);
    ctx.fillStyle = cor;
    ctx.fill();
    if (clarao > 0) { const a = ctx.globalAlpha; ctx.globalAlpha = a * clarao * 0.85; ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.globalAlpha = a; }
    ctx.beginPath();   // sombra leve embaixo, com os mesmos cantos
    ctx.moveTo(x, y + h - hs); ctx.lineTo(x + pw, y + h - hs);
    ctx.arcTo(x + pw, y + h, x + pw - r, y + h, Math.min(r, hs, pw / 2)); ctx.arcTo(x, y + h, x, y + h - hs, Math.min(r, hs, pw / 2));
    ctx.closePath(); ctx.fillStyle = u.sombraBarra; ctx.fill();
    caminhoRetanguloArredondado(ctx, x + h * 0.25, y + h * 0.16, Math.max(0, pw - h * 0.5), h * 0.22, h * 0.11);
    ctx.fillStyle = estilo.paleta.brilho;
    ctx.fill();
  }
  caminhoRetanguloArredondado(ctx, x, y, w, h, r);
  ctx.lineWidth = Math.max(3, Math.min(6, h * 0.16));
  ctx.strokeStyle = estilo.paleta.contorno;
  ctx.stroke();
}

// Diamante (dinheiro do jogo): pedra lapidada vista de frente, azul/ciano.
export function diamante(ctx, estilo, cx, cy, tam) {
  const d = estilo.ui.diamante, h = tam, w = tam * 1.1;
  const topo = cy - h * 0.42, meio = cy - h * 0.1, base = cy + h * 0.5;
  const xl = cx - w / 2, xr = cx + w / 2;
  const contorno = () => caminhoPoligono(ctx, [xl + w * 0.2, topo, xr - w * 0.2, topo, xr, meio, cx, base, xl, meio]);
  contorno();
  ctx.fillStyle = d.base;
  ctx.fill();
  // facetas chapadas
  caminhoPoligono(ctx, [xl + w * 0.2, topo, cx, topo, cx - w * 0.14, meio, xl, meio]);
  ctx.fillStyle = d.claro;
  ctx.fill();
  caminhoPoligono(ctx, [cx, base, xr, meio, cx + w * 0.14, meio]);
  ctx.fillStyle = d.escuro;
  ctx.fill();
  caminhoPoligono(ctx, [xl, meio, cx - w * 0.14, meio, cx, base]);
  ctx.fillStyle = d.claro;
  ctx.globalAlpha *= 0.55;
  ctx.fill();
  ctx.globalAlpha /= 0.55;
  // linhas internas finas
  ctx.lineWidth = Math.max(1.5, tam * 0.04);
  ctx.strokeStyle = d.escuro;
  ctx.beginPath();
  ctx.moveTo(xl, meio); ctx.lineTo(xr, meio);
  ctx.moveTo(cx - w * 0.14, meio); ctx.lineTo(cx, topo);
  ctx.moveTo(cx + w * 0.14, meio); ctx.lineTo(cx, topo);
  ctx.stroke();
  // contorno
  contorno();
  ctx.lineJoin = 'round';
  ctx.lineWidth = Math.max(2.5, tam * 0.09);
  ctx.strokeStyle = estilo.paleta.contorno;
  ctx.stroke();
  // brilho
  ctx.fillStyle = d.brilho;
  caminhoPoligono(ctx, [xl + w * 0.26, topo + h * 0.08, xl + w * 0.38, topo + h * 0.08, xl + w * 0.2, meio - h * 0.04]);
  ctx.fill();
}

// Estrela de 5 pontas (resultado e mapa de fases).
export function estrela(ctx, estilo, cx, cy, r, cheia, cor) {
  const pts = [];
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.48 : r;
    pts.push(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr);
  }
  forma(ctx, () => caminhoPoligono(ctx, pts), {
    cor: cheia ? (cor || estilo.ui.textoDestaque) : estilo.ui.fundoBarra,
    sombra: cheia ? estilo.ui.botaoSombra : null, deslocamento: r * 0.18,
    contorno: estilo.paleta.contorno, espessura: Math.max(3, r * 0.16)
  });
}

// ------------------------------------------------------------------ pré-render
// Desenha uma vez num canvas fora da tela e devolve o canvas (para drawImage).
// opaco = true: a figura não tem transparência (a placa de vídeo copia sem misturar).
export function preRenderizar(largura, altura, desenhar, opaco) {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.ceil(largura));
  c.height = Math.max(1, Math.ceil(altura));
  desenhar(c.getContext('2d', { alpha: !opaco }), c.width, c.height);
  return c;
}
