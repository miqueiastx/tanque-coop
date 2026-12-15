// ============================================================================
// MEDIDOR DE DESEMPENHO (motor) — conta o tempo de cada quadro e desenha caixas
// de texto na tela. Não sabe nada do jogo: quem usa passa os tempos de JS
// ("atualização" = simular; "desenho" = mandar os comandos de pintura) e uma
// função que descreve o momento. Sem alocação por quadro: anéis pré-alocados.
// Números (janela, cores, posição) em data/qualidade.js, bloco "medidor".
// ============================================================================

// Caixa de texto numa camada própria, refeita só a cada "renovar" segundos:
// desenhar muito texto por quadro atrapalharia justamente o que se quer medir.
export function criarCaixa(cfg) {
  const canvas = document.createElement('canvas'), g = canvas.getContext('2d');
  let refeita = -1e9, w = 0, h = 0, esc = 0;
  return {
    renovarJa() { refeita = -1e9; },
    // linhas(): devolve [[texto, cor, fundo?]...]; só é chamada quando a caixa é refeita.
    desenhar(ctx, agora, escala, linhas) {
      if (agora - refeita >= cfg.renovar * 1000 || esc !== escala) {
        refeita = agora; esc = escala;
        const l = linhas(), t = cfg.tamanho, lh = Math.round(t * 1.25), fonte = 'bold ' + t + 'px "Segoe UI", Arial, sans-serif';
        g.font = fonte;
        w = cfg.largura;
        for (let i = 0; i < l.length; i++) w = Math.max(w, Math.ceil(g.measureText(l[i][0]).width) + 32);
        h = l.length * lh + 20;
        canvas.width = Math.ceil(w * escala); canvas.height = Math.ceil(h * escala);   // também limpa
        g.setTransform(escala, 0, 0, escala, 0, 0);
        g.font = fonte; g.textBaseline = 'top';
        g.fillStyle = cfg.fundo; g.fillRect(0, 0, w, h);
        for (let i = 0; i < l.length; i++) {
          if (l[i][2]) { g.fillStyle = l[i][2]; g.fillRect(4, 8 + i * lh, w - 8, lh); }
          g.fillStyle = l[i][1]; g.fillText(l[i][0], 16, 10 + i * lh);
        }
      }
      const x = cfg.direita !== undefined ? cfg.direita - w : cfg.x;
      ctx.drawImage(canvas, x, cfg.y, canvas.width / escala, canvas.height / escala);
    }
  };
}

export function criarMedidor(cfg) {
  const N = 512;                                  // quadros guardados (2 s a até 250 fps)
  const tQuadro = new Float64Array(N), intervalo = new Float32Array(N), atual = new Float32Array(N), desenho = new Float32Array(N);
  let i0 = 0, n = 0, anterior = 0;
  // Registro do pior quadro: um "balde" por segundo (o pior daquele segundo).
  const S = Math.max(1, Math.round(cfg.registro));
  const baldeMs = new Float32Array(S), baldeJs = new Float32Array(S), baldeSeg = new Float64Array(S), baldeTexto = new Array(S).fill('');
  const caixa = criarCaixa(cfg);

  // Chame uma vez por quadro desenhado. agora: performance.now(); at/des: ms de JS em
  // atualização e em comandos de desenho; descrever(): texto do momento (só é chamado
  // quando o quadro entra no registro). Devolve o intervalo desde o quadro anterior.
  function quadro(agora, at, des, descrever) {
    if (!anterior) { anterior = agora; return 0; }
    const iv = agora - anterior;
    anterior = agora;
    const k = (i0 + n) % N;
    tQuadro[k] = agora; intervalo[k] = iv; atual[k] = at; desenho[k] = des;
    if (n < N) n++; else i0 = (i0 + 1) % N;
    const seg = Math.floor(agora / 1000), b = seg % S;
    if (baldeSeg[b] !== seg) { baldeSeg[b] = seg; baldeMs[b] = 0; baldeTexto[b] = ''; }
    if (iv > baldeMs[b]) {
      baldeMs[b] = iv; baldeJs[b] = at + des;
      // abaixo de "bom" não há o que investigar: não monta texto à toa
      baldeTexto[b] = descrever && iv > cfg.bom ? descrever() : '';
    }
    return iv;
  }

  // Média e pior da janela (s).
  function resumo(agora) {
    const lim = agora - cfg.janela * 1000;
    let soma = 0, somaA = 0, somaD = 0, pior = 0, c = 0;
    for (let j = n - 1; j >= 0; j--) {
      const k = (i0 + j) % N;
      if (tQuadro[k] < lim) break;
      soma += intervalo[k]; somaA += atual[k]; somaD += desenho[k]; c++;
      if (intervalo[k] > pior) pior = intervalo[k];
    }
    const a = c ? somaA / c : 0, d = c ? somaD / c : 0;
    return { fps: c && soma ? (c * 1000) / soma : 0, media: c ? soma / c : 0, pior, atualizacao: a, desenho: d, trabalho: a + d, quadros: c };
  }

  // Pior quadro do registro (último minuto): { ms, js, ha (s), texto }.
  function piorRegistro(agora) {
    const seg = Math.floor(agora / 1000);
    let m = 0, qual = -1;
    for (let b = 0; b < S; b++) if (seg - baldeSeg[b] < S && baldeMs[b] > m) { m = baldeMs[b]; qual = b; }
    return qual < 0 ? null : { ms: m, js: baldeJs[qual], ha: seg - baldeSeg[qual], texto: baldeTexto[qual] };
  }

  const cor = (ms) => (ms <= cfg.bom ? cfg.corBom : ms <= cfg.medio ? cfg.corMedio : cfg.corRuim);

  // Desenha a caixa. extras(): lista de [rótulo, valor] do jogo. ctx em coordenadas de tela.
  function desenhar(ctx, agora, escala, extras, rotulos) {
    caixa.desenhar(ctx, agora, escala, () => {
      const r = resumo(agora), p = piorRegistro(agora), l = [], ro = rotulos;
      l.push([ro.fps + ' ' + r.fps.toFixed(0) + '   ' + ro.quadro + ' ' + r.media.toFixed(1) + ' / ' + ro.pior + ' ' + r.pior.toFixed(0) + ' ms', cor(r.pior)]);
      l.push([ro.trabalho + ' ' + r.trabalho.toFixed(1) + ' ms = ' + ro.atualizacao + ' ' + r.atualizacao.toFixed(1) + ' + ' + ro.desenho + ' ' + r.desenho.toFixed(1), cor(r.trabalho)]);
      l.push([ro.resto + ' ' + Math.max(0, r.media - r.trabalho).toFixed(1) + ' ms', cfg.cor]);
      for (const [a, b] of extras()) l.push([a + ': ' + b, cfg.cor]);
      if (p) {
        l.push([ro.registro + ' ' + p.ms.toFixed(0) + ' ms (JS ' + p.js.toFixed(0) + ' ms, ' + ro.ha + ' ' + p.ha + ' s)', cor(p.ms)]);
        if (p.texto) l.push([p.texto, cfg.cor]);
      }
      return l;
    });
  }

  return { quadro, resumo, piorRegistro, desenhar, cor };
}
