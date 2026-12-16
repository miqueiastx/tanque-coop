// Laço principal: física em passo fixo, desenho a cada quadro da tela.
// maxPassos(): limite de passos por quadro (muda com o perfil de qualidade).
// taxa(): quadros por segundo desejados (0 = todos os da tela). Com 30, um quadro da
// tela sim, outro não: sempre 2 passos de física por quadro, sem alternar 1-2-1-2
// (é esse vaivém que o olho sente como engasgo quando a máquina não segura 60).
const FOLGA = 5;      // ms: o relógio da tela oscila; "quase 33 ms" já vale
export function iniciarLoop({ passo, maxPassos, atualizar, desenhar, taxa }) {
  let acumulado = 0;
  let anterior = performance.now();

  function quadro(agora) {
    const alvo = taxa ? taxa() : 0;
    if (alvo && agora - anterior < 1000 / alvo - FOLGA) { requestAnimationFrame(quadro); return; }
    let dt = (agora - anterior) / 1000;
    anterior = agora;
    if (dt > 0.25) dt = 0.25;          // aba ficou parada: não tenta recuperar tudo
    if (alvo && Math.abs(dt - 1 / alvo) < FOLGA / 1000) { dt = 1 / alvo; acumulado = 0; }   // no ritmo: conta exata
    acumulado += dt;
    let n = 0;
    const limite = maxPassos();
    while (acumulado >= passo - 1e-9 && n < limite) {
      atualizar(passo);
      acumulado -= passo;
      n++;
    }
    if (n === limite) acumulado = 0; // máquina lenta: descarta o atraso
    desenhar(dt);
    requestAnimationFrame(quadro);
  }
  requestAnimationFrame(quadro);
}
