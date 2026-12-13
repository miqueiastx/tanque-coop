// ============================================================================
// TELA DE ATIVAÇÃO DOS CONTROLES
// O Edge do Xbox abre no modo "controles de navegação" (analógico vira cursor
// e nada chega à Gamepad API). A página não consegue trocar o modo sozinha,
// então mostramos o passo a passo até um controle chegar. Textos em data/textos.js.
// ============================================================================

export function ehXbox() {
  return /xbox/i.test(navigator.userAgent || '');
}

export function criarAtivacao(textos, entrada, partida, sons) {
  const caixa = document.getElementById('ativacao');
  const titulo = caixa.querySelector('.titulo');
  const lista = caixa.querySelector('ol');
  const dica = caixa.querySelector('.dica');
  const desenho = caixa.querySelector('svg');
  const botao = caixa.querySelector('button.teclado');
  const botaoSom = caixa.querySelector('button.som');
  caixa.querySelector('.jogo').textContent = textos.titulo;
  caixa.querySelector('.esperando').textContent = textos.ativacaoEsperando;
  botao.textContent = textos.botaoTeclado;

  let modoTeclado = false;   // o jogador clicou em "Jogar com teclado/mouse"
  let teclasNoUltimoControle = 0; // no PC, uma tecla apertada depois disso também libera
  let visivel = null;
  let plataforma = null;

  botao.addEventListener('click', () => { modoTeclado = true; botao.blur(); });

  // "Ativar som": um clique com a setinha é um gesto que o navegador sempre aceita.
  let estadoSom = null;
  botaoSom.textContent = textos.botaoSom;
  botaoSom.addEventListener('click', () => {
    sons.liberar('clique');
    setTimeout(() => {
      if (sons.mixer.ativo()) sons.interface('menuConfirmar');
      else { botaoSom.textContent = textos.somRecusado; estadoSom = 'recusado'; }
    }, 150);
  });

  function montarTexto(xbox) {
    titulo.textContent = xbox ? textos.ativacaoTituloXbox : textos.ativacaoTituloPC;
    const passos = xbox ? textos.ativacaoPassosXbox : textos.ativacaoPassosPC;
    lista.textContent = '';
    for (const p of passos) {
      const li = document.createElement('li');
      li.textContent = p;
      lista.appendChild(li);
    }
    dica.textContent = xbox ? textos.ativacaoDicaXbox : '';
    desenho.style.display = xbox ? 'block' : 'none';
  }

  // Chamado a cada quadro. Só mexe no DOM quando algo muda.
  function atualizar() {
    const xbox = ehXbox();
    const n = entrada.contarControles();
    if (n > 0) { modoTeclado = false; teclasNoUltimoControle = entrada.contadorTeclas; }
    // No PC, apertar uma tecla já libera; no Xbox, só o botão (o controle pode gerar teclas).
    const usouTeclado = !xbox && entrada.contadorTeclas > teclasNoUltimoControle;
    const mostrar = n === 0 && !modoTeclado && !usouTeclado;
    if (xbox !== plataforma) { plataforma = xbox; montarTexto(xbox); }
    if (mostrar !== visivel) {
      visivel = mostrar;
      caixa.style.display = mostrar ? 'flex' : 'none';
    }
    if (mostrar) partida.pausar();
    if (mostrar && sons.mixer.ativo() && estadoSom !== 'ok') {
      estadoSom = 'ok';
      botaoSom.textContent = textos.somAtivado;
      botaoSom.classList.add('ok');
    }
  }

  return { atualizar, get visivel() { return visivel; } };
}
