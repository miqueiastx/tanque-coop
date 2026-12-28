// ============================================================================
// TELA DE ATIVAÇÃO DOS CONTROLES
// O Edge do Xbox abre no modo "controles de navegação" (analógico vira cursor
// e nada chega à Gamepad API). A página não consegue trocar o modo sozinha,
// então mostramos 4 passos ilustrados até um controle chegar. No PC: "nenhum controle".
// v0.9.0: a tela é desenhada no canvas (telas.js, ativacao) com os mesmos componentes do
// jogo. Por cima ficam só dois botões HTML TRANSPARENTES (som e teclado): o clique da
// setinha é o gesto que o navegador aceita para liberar o som.
// ============================================================================

export function ehXbox() {
  return /xbox/i.test(navigator.userAgent || '');
}

export function criarAtivacao(textos, entrada, partida, sons, tela) {
  const caixa = document.getElementById('ativacao');
  const canvas = document.getElementById('jogo');
  const t = textos.ativacao, telas = partida.hud.telas;
  const botoes = { som: caixa.querySelector('button.som'), teclado: caixa.querySelector('button.teclado') };
  botoes.som.setAttribute('aria-label', t.som);
  botoes.teclado.setAttribute('aria-label', t.teclado);
  // o que telas.ativacao() precisa saber
  const estado = { xbox: ehXbox(), som: 'nao', foco: null };

  let modoTeclado = false;        // o jogador clicou em "Teclado"
  let teclasNoUltimoControle = 0; // no PC, uma tecla apertada depois disso também libera
  let visivel = null, quadros = 0;

  for (const nome in botoes) {
    const b = botoes[nome];
    for (const ev of ['pointerenter', 'focus']) b.addEventListener(ev, () => { if (estado.foco !== nome) { estado.foco = nome; sons.interface('menuNavegar'); } });
    for (const ev of ['pointerleave', 'blur']) b.addEventListener(ev, () => { if (estado.foco === nome) estado.foco = null; });
  }
  botoes.teclado.addEventListener('click', () => { modoTeclado = true; telas.ui.apertar('at-teclado'); botoes.teclado.blur(); });
  // "Ativar som", que depois vira "Testar som": um clique com a setinha é um gesto que o
  // navegador aceita. O som nasce de novo DENTRO de cada clique e toca um efeito e uma fala.
  botoes.som.addEventListener('click', () => { telas.ui.apertar('at-som'); partida.testarSom('clique'); });

  // Botões transparentes em cima dos desenhados (o canvas muda de tamanho com a janela).
  function posicionar() {
    const r = canvas.getBoundingClientRect(), k = r.width / tela.W, A = telas.areasAtivacao(estado.xbox);
    for (const nome in botoes) {
      const a = A[nome], s = botoes[nome].style;
      s.left = r.left + (a.x - a.w / 2) * k + 'px'; s.top = r.top + (a.y - a.h / 2) * k + 'px';
      s.width = a.w * k + 'px'; s.height = a.h * k + 'px';
    }
  }

  // Chamado a cada quadro. Só mexe no DOM quando algo muda.
  function atualizar() {
    const xbox = ehXbox(), n = entrada.contarControles();
    if (n > 0) { modoTeclado = false; teclasNoUltimoControle = entrada.contadorTeclas; }
    // No PC, apertar uma tecla já libera; no Xbox, só o botão (o controle pode gerar teclas).
    const usouTeclado = !xbox && entrada.contadorTeclas > teclasNoUltimoControle;
    // no meio da partida quem avisa é o "Controle desligado" (controle-caiu.js, v0.41.0)
    const emJogo = partida.caiu || (partida.estado === 'jogando' && !partida.semControle && typeof entrada.vaga(0) === 'number');
    const mostrar = n === 0 && !modoTeclado && !usouTeclado && !emJogo;
    estado.xbox = xbox;
    if (mostrar !== visivel) {
      visivel = mostrar; quadros = 0;
      caixa.style.display = mostrar ? 'block' : 'none';
      if (!mostrar) estado.foco = null;
    }
    if (!mostrar) return;
    partida.pausar();
    if (quadros++ % 15 === 0) posicionar();
    const som = sons.estadoTeste;
    if (som !== 'testando' && som !== estado.som) {   // testando: o botão fica como estava
      estado.som = som;
      botoes.som.setAttribute('aria-label', som === 'ok' ? t.somTestar : som === 'bloqueado' ? t.somBloqueado : t.som);
    }
  }

  function desenhar() {
    tela.modoTela();
    telas.ativacao(tela.ctx, partida, estado);
  }

  return { atualizar, desenhar, get visivel() { return visivel; } };
}
