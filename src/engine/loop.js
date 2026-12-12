// Laço principal: física em passo fixo, desenho a cada quadro da tela.
export function iniciarLoop({ passo, maxPassos, atualizar, desenhar }) {
  let acumulado = 0;
  let anterior = performance.now();

  function quadro(agora) {
    let dt = (agora - anterior) / 1000;
    anterior = agora;
    if (dt > 0.25) dt = 0.25;          // aba ficou parada: não tenta recuperar tudo
    acumulado += dt;
    let n = 0;
    while (acumulado >= passo && n < maxPassos) {
      atualizar(passo);
      acumulado -= passo;
      n++;
    }
    if (n === maxPassos) acumulado = 0; // máquina lenta: descarta o atraso
    desenhar(dt);
    requestAnimationFrame(quadro);
  }
  requestAnimationFrame(quadro);
}
