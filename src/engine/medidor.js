// ============================================================================
// MEDIDOR DE DESEMPENHO (motor) — conta o tempo de cada quadro e desenha uma
// caixa de texto na tela. Não sabe nada do jogo: quem usa passa o "trabalho"
// (ms gastos em atualizar + desenhar) e uma função que descreve o momento.
// Sem alocação por quadro: anéis de números pré-alocados.
// Números (janela, cores, posição) em data/qualidade.js, bloco "medidor".
// ============================================================================
export function criarMedidor(cfg) {
  const N = 512;                                  // quadros guardados (2 s a até 250 fps)
  const tQuadro = new Float64Array(N), intervalo = new Float32Array(N), trabalho = new Float32Array(N);
  let i0 = 0, n = 0, anterior = 0;
  // Registro do pior quadro: um "balde" por segundo (o pior daquele segundo).
  const S = Math.max(1, Math.round(cfg.registro));
  const baldeMs = new Float32Array(S), baldeSeg = new Float64Array(S), baldeTexto = new Array(S).fill('');
  const linhas = [];

  // Chame uma vez por quadro desenhado. agora: performance.now(); trab: ms de trabalho;
  // descrever(): texto do momento (só é chamado quando o quadro pode entrar no registro).
  function quadro(agora, trab, descrever) {
    if (!anterior) { anterior = agora; return; }
    const iv = agora - anterior;
    anterior = agora;
    const k = (i0 + n) % N;
    tQuadro[k] = agora; intervalo[k] = iv; trabalho[k] = trab;
    if (n < N) n++; else i0 = (i0 + 1) % N;
    const seg = Math.floor(agora / 1000), b = seg % S;
    if (baldeSeg[b] !== seg) { baldeSeg[b] = seg; baldeMs[b] = 0; baldeTexto[b] = ''; }
    if (iv > baldeMs[b]) { baldeMs[b] = iv; baldeTexto[b] = descrever ? descrever() : ''; }
  }

  // Média e pior da janela (s).
  function resumo(agora) {
    const lim = agora - cfg.janela * 1000;
    let soma = 0, somaT = 0, pior = 0, c = 0;
    for (let j = n - 1; j >= 0; j--) {
      const k = (i0 + j) % N;
      if (tQuadro[k] < lim) break;
      soma += intervalo[k]; somaT += trabalho[k]; c++;
      if (intervalo[k] > pior) pior = intervalo[k];
    }
    return { fps: c && soma ? (c * 1000) / soma : 0, media: c ? soma / c : 0, pior, trabalho: c ? somaT / c : 0, quadros: c };
  }

  // Pior quadro do registro (último minuto): { ms, ha (s), texto }.
  function piorRegistro(agora) {
    const seg = Math.floor(agora / 1000);
    let m = 0, qual = -1;
    for (let b = 0; b < S; b++) if (seg - baldeSeg[b] < S && baldeMs[b] > m) { m = baldeMs[b]; qual = b; }
    return qual < 0 ? null : { ms: m, ha: seg - baldeSeg[qual], texto: baldeTexto[qual] };
  }

  const cor = (ms) => (ms <= cfg.bom ? cfg.corBom : ms <= cfg.medio ? cfg.corMedio : cfg.corRuim);

  // Desenha a caixa. extras: lista de [rótulo, valor] do jogo. ctx em coordenadas de tela.
  function desenhar(ctx, agora, extras, rotulos) {
    const r = resumo(agora), p = piorRegistro(agora), t = cfg.tamanho, lh = Math.round(t * 1.25);
    linhas.length = 0;
    linhas.push([rotulos.fps + ' ' + r.fps.toFixed(0) + '   ' + rotulos.quadro + ' ' + r.media.toFixed(1) + ' / ' + rotulos.pior + ' ' + r.pior.toFixed(0) + ' ms', cor(r.pior)]);
    linhas.push([rotulos.trabalho + ' ' + r.trabalho.toFixed(1) + ' ms', cor(r.trabalho)]);
    for (const [a, b] of extras) linhas.push([a + ': ' + b, cfg.cor]);
    if (p) {
      linhas.push([rotulos.registro + ' ' + p.ms.toFixed(0) + ' ms (' + rotulos.ha + ' ' + p.ha + ' s)', cor(p.ms)]);
      if (p.texto) linhas.push([p.texto, cfg.cor]);
    }
    ctx.save();
    ctx.font = 'bold ' + t + 'px "Segoe UI", Arial, sans-serif';
    ctx.textBaseline = 'top';
    ctx.textAlign = 'left';
    ctx.globalAlpha = 1;
    let w = cfg.largura;
    for (const [s] of linhas) w = Math.max(w, ctx.measureText(s).width + 32);
    ctx.fillStyle = cfg.fundo;
    ctx.fillRect(cfg.x, cfg.y, w, linhas.length * lh + 20);
    for (let k = 0; k < linhas.length; k++) {
      ctx.fillStyle = linhas[k][1];
      ctx.fillText(linhas[k][0], cfg.x + 16, cfg.y + 10 + k * lh);
    }
    ctx.restore();
  }

  return { quadro, resumo, piorRegistro, desenhar };
}
