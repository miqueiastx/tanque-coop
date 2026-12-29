// ============================================================================
// ENTRADA — única parte do jogo que conhece controles e teclado.
// O resto do jogo lê apenas AÇÕES por jogador:
//   mover (-1..1), girarMira (-1..1: analógico direito para cima/baixo),
//   miraX/miraY (analógico direito), miraLivreX/miraLivreY (o analógico mais
//   inclinado), e botões em seg[acao] (segurando) e
//   apertou[acao] (acabou de apertar neste passo).
// O mapeamento botão/tecla -> ação vem de data/controles.js.
//
// VAGAS: cada jogador (0 e 1) usa o controle que ocupou a sua vaga (ocupar),
// não a ordem em que os controles foram ligados. Controle sem vaga não comanda
// ninguém. As teclas de cada jogador valem sempre.
// ============================================================================
import { limitar } from './matematica.js';
import { toque } from './toque.js';

const ACOES = ['atirar', 'escudo', 'conserto', 'turbo', 'desvirar', 'pausa', 'confirmar', 'telaCheia',
  'menuCima', 'menuBaixo', 'menuEsquerda', 'menuDireita', 'entrar', 'sair',
  'habilidadeLb', 'habilidadeRb', 'especial'];
export const TECLADO = 'teclado'; // valor de vaga ocupada pelo teclado

function novoEstado() {
  const seg = {}, apertou = {}, anterior = {};
  for (const a of ACOES) { seg[a] = false; apertou[a] = false; anterior[a] = false; }
  return {
    mover: 0, subir: 0, miraX: 0, miraY: 0, miraLivreX: 0, miraLivreY: 0, girarMira: 0,
    seg, apertou, anterior,
    temControle: false,
    // mira "virtual" do teclado: lado (+1 direita / -1 esquerda) e elevação (rad)
    tecladoLado: 1, tecladoElevacao: 0.35, tecladoUsado: false
  };
}

export function criarEntrada(cfg) {
  // Edge do Xbox (versão antiga) transformava o controle em cursor do mouse.
  // Esta propriedade pedia o controle "cru" para a página. Pode não existir mais.
  try {
    if ('gamepadInputEmulation' in navigator) navigator.gamepadInputEmulation = 'gamepad';
  } catch (e) { /* sem suporte: segue normal */ }

  const teclas = Object.create(null);
  const bloquear = new Set(['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', 'Tab',
    'PageUp', 'PageDown', 'Home', 'End', 'Backspace']);
  const tecladoJ2 = new Set();
  for (const grupo of Object.values(cfg.teclado)) for (const lista of Object.values(grupo)) for (const c of lista) bloquear.add(c);
  for (const lista of Object.values(cfg.teclado.jogador2)) for (const c of lista) tecladoJ2.add(c);

  // v0.53.0: botões do jeito do jogador (src/game/botoes.js): trocas[j] = { controle: {acao: [..]}, teclado: {acao: [..]} }.
  // Só valem dentro da partida (naPartida); os menus leem sempre os de data/controles.js.
  let trocas = [null, null], naPartida = false, mudouLugar = false, captura = null;

  let relogio = 0;
  let ultimoUsoJ2 = -1e9;
  let contadorTeclas = 0; // quantas teclas físicas já foram apertadas nesta página
  let usandoTeclado = false; // a última coisa apertada foi uma tecla? (as dicas mostram teclas)
  let contadorBotoes = 0; // quantos botões de controle já foram apertados (qualquer botão)
  const botoesAntes = []; // por índice de controle: quais botões estavam apertados
  const bordas = [];      // por índice de controle: botões que acabaram de ser apertados neste passo
  const vagas = [null, null]; // índice do controle (ou TECLADO) de cada jogador

  const doControle = (e) => {
    if (!e.code || /^Gamepad/i.test(e.key || '') || (e.keyCode >= 195 && e.keyCode <= 218)) return true;
    for (const p of navigator.getGamepads ? navigator.getGamepads() : []) if (p && p.connected && (p.buttons.some((b) => b.pressed) || p.axes.some((v) => Math.abs(v) > 0.3) || performance.now() - p.timestamp < 400)) return true;
    return false;
  };
  window.addEventListener('keydown', (e) => {
    if (bloquear.has(e.code) || captura) e.preventDefault();
    teclas[e.code] = true;
    // esperando a tecla nova: a que o Xbox manda junto com o botão do controle não vale
    if (captura && captura.tipo === 'teclado' && !e.repeat && !doControle(e)) captura.valor = e.code;
    // v0.46.1: no Xbox o navegador manda os botões do controle também como teclas: com o controle em uso, as dicas seguem com os botões dele
    if (!e.repeat) { contadorTeclas++; if (!doControle(e)) usandoTeclado = true; }
    if (tecladoJ2.has(e.code)) ultimoUsoJ2 = relogio;
  }, { passive: false });
  window.addEventListener('keyup', (e) => { teclas[e.code] = false; });
  window.addEventListener('blur', () => { for (const k in teclas) teclas[k] = false; });

  // O botão B do Xbox pode funcionar como "voltar" do navegador. Criamos uma
  // entrada falsa no histórico e, se o navegador voltar, empurramos de novo.
  try {
    history.pushState({ tanqueCoop: true }, '');
    window.addEventListener('popstate', () => { history.pushState({ tanqueCoop: true }, ''); });
  } catch (e) { /* ignorar */ }

  const ordem = [];          // índices dos controles, na ordem em que apareceram
  let pads = [];
  const jogadores = [novoEstado(), novoEstado()];
  const teclaJogadorApertou = [{}, {}], teclaJogadorAntes = [{}, {}];
  const ultimaVibracao = [0, 0];

  function teclaAlguma(lista) {
    if (!lista) return false;
    for (let i = 0; i < lista.length; i++) if (teclas[lista[i]]) return true;
    return false;
  }

  let reservados = null;     // botões que agora são de um painel (modo laboratório), não do jogo
  const teclasAntes = Object.create(null), teclasBorda = Object.create(null);

  function botaoAlgum(pad, lista) {
    if (!pad || !lista) return false;
    for (let i = 0; i < lista.length; i++) {
      if (reservados && reservados.indexOf(lista[i]) >= 0) continue;
      const b = pad.buttons[lista[i]];
      if (b && (b.pressed || b.value > cfg.limiteGatilho)) return true;
    }
    return false;
  }

  // Zona morta radial com reescala (sem "pulo" ao sair da zona morta).
  function eixos(pad, ix, iy, saida) {
    let x = pad.axes[ix] || 0, y = -(pad.axes[iy] || 0); // Y do controle é invertido
    const m = Math.hypot(x, y);
    const dz = cfg.zonaMorta;
    if (m < dz) { saida.x = 0; saida.y = 0; return 0; }
    const k = Math.min(1, (m - dz) / (1 - dz)) / m;
    saida.x = x * k; saida.y = y * k;
    return m;
  }

  const tmpE = { x: 0, y: 0 }, tmpD = { x: 0, y: 0 };

  function atualizarOrdem() {
    pads = navigator.getGamepads ? navigator.getGamepads() : [];
    if (toque.ligado || toqueNaVaga) comToque();
    for (let i = ordem.length - 1; i >= 0; i--) {
      const p = pads[ordem[i]];
      if (!p || !p.connected) ordem.splice(i, 1);
    }
    for (let i = 0; i < pads.length; i++) {
      const p = pads[i];
      if (p && p.connected && ordem.indexOf(i) === -1) ordem.push(i);
    }
  }

  // Modo toque: o controle virtual (os dedos) entra no lugar do 1º controle. Ligou um de verdade: ele assume a vaga
  // do Jogador 1 e os botões da tela somem; desligou: a vaga volta para os dedos.
  let toqueNaVaga = false;
  function comToque() {
    let real = -1;
    for (let i = 0; i < pads.length && real < 0; i++) if (pads[i] && pads[i].connected) real = i;
    toque.comControle(real >= 0);
    if (toque.botoes) pads = [toque.pad];
    if (toque.botoes === toqueNaVaga) return;
    toqueNaVaga = toque.botoes;
    botoesAntes.length = bordas.length = 0;
    if (vagas[0] !== null) vagas[0] = toqueNaVaga ? 0 : real >= 0 ? real : TECLADO;
    if (typeof vagas[1] === 'number') vagas[1] = null;
  }

  // Conta apertos novos de qualquer botão, em qualquer controle (usado para
  // tentar liberar o som com o controle).
  function contarBotoes() {
    for (let i = 0; i < pads.length; i++) {
      const p = pads[i];
      if (!p || !p.connected) continue;
      const antes = botoesAntes[i] || (botoesAntes[i] = []);
      const borda = bordas[i] || (bordas[i] = []);
      for (let b = 0; b < p.buttons.length; b++) {
        const s = p.buttons[b].pressed;
        borda[b] = s && !antes[b];
        if (borda[b]) { contadorBotoes++; usandoTeclado = false; }
        antes[b] = s;
      }
    }
  }

  // Esperando o botão novo (Opções > Botões): primeiro solta o que estava apertado, depois vale o primeiro que descer.
  function lerCaptura() {
    if (!captura || captura.tipo !== 'controle' || captura.valor !== null) return;
    const dono = padConectado(vagas[captura.j]), l = dono ? [dono] : [...pads].filter((p) => p && p.connected);
    let b = -1;
    for (const p of l) for (let k = 0; k < 8 && b < 0; k++) { const q = p.buttons[k]; if (q && (q.pressed || q.value > cfg.limiteGatilho)) b = k; }
    if (b < 0) captura.solto = true; else if (captura.solto) captura.valor = b;
  }

  function padConectado(i) {
    const p = typeof i === 'number' ? pads[i] : null;
    return p && p.connected ? p : null;
  }

  // O controle i acabou de apertar o botão da ação?
  function controleApertou(i, acao) {
    const borda = bordas[i], lista = cfg.botoes[acao];
    if (!borda || !lista || !padConectado(i)) return false;
    for (let k = 0; k < lista.length; k++) if (borda[lista[k]]) return true;
    return false;
  }

  function atualizar(dt) {
    relogio += dt;
    if (toque.botoes) toque.passo();
    atualizarOrdem();
    contarBotoes(); lerCaptura();
    for (const k in teclasAntes) { const s = !!teclas[k]; teclasBorda[k] = s && !teclasAntes[k]; teclasAntes[k] = s; }
    const vg = cfg.velocidadeMiraTeclado * Math.PI / 180;

    for (let j = 0; j < 2; j++) {
      const est = jogadores[j];
      const pad = padConectado(vagas[j]);
      const tec = j === 0 ? cfg.teclado.jogador1 : cfg.teclado.jogador2;
      const ger = cfg.teclado.gerais;
      est.temControle = !!pad;
      const troca = naPartida ? trocas[j] : null, tc = troca && pad !== toque.pad ? troca.controle : null, tt = troca && troca.teclado;

      // --- Movimento ---
      let mover = 0;
      if (pad) {
        const x = pad.axes[cfg.eixos.esquerdoX] || 0;
        if (Math.abs(x) > cfg.zonaMorta) mover = Math.sign(x) * (Math.abs(x) - cfg.zonaMorta) / (1 - cfg.zonaMorta);
        if (botaoAlgum(pad, cfg.botoes.moverEsquerda)) mover = -1;
        if (botaoAlgum(pad, cfg.botoes.moverDireita)) mover = 1;
      }
      if (teclaAlguma(tec.moverEsquerda)) mover -= 1;
      if (teclaAlguma(tec.moverDireita)) mover += 1;
      est.mover = limitar(mover, -1, 1);
      // Subir e descer (v0.54.0, quem voa): analógico esquerdo para cima e para baixo, direcional ou teclas.
      let sobe = 0;
      if (pad) {
        const y = -(pad.axes[cfg.eixos.esquerdoY] || 0);
        if (Math.abs(y) > cfg.zonaMorta) sobe = Math.sign(y) * (Math.abs(y) - cfg.zonaMorta) / (1 - cfg.zonaMorta);
        if (botaoAlgum(pad, cfg.botoes.menuCima)) sobe = 1;
        if (botaoAlgum(pad, cfg.botoes.menuBaixo)) sobe = -1;
      }
      if (teclaAlguma(tec.subir)) sobe += 1;
      if (teclaAlguma(tec.descer)) sobe -= 1;
      est.subir = limitar(sobe, -1, 1);

      // --- Mira ---
      let mx = 0, my = 0, lx = 0, ly = 0;
      if (pad) {
        const me = eixos(pad, cfg.eixos.esquerdoX, cfg.eixos.esquerdoY, tmpE);
        const md = eixos(pad, cfg.eixos.direitoX, cfg.eixos.direitoY, tmpD);
        mx = tmpD.x; my = tmpD.y;
        if (md >= me) { lx = tmpD.x; ly = tmpD.y; } else { lx = tmpE.x; ly = tmpE.y; }
      }
      // Mira do teclado: cima/baixo levantam/abaixam, esquerda/direita escolhem o lado.
      const c = teclaAlguma(tec.mirarCima), b = teclaAlguma(tec.mirarBaixo);
      const e = teclaAlguma(tec.mirarEsquerda), d = teclaAlguma(tec.mirarDireita);
      if (c || b || e || d) est.tecladoUsado = true;
      if (c) est.tecladoElevacao += vg * dt;
      if (b) est.tecladoElevacao -= vg * dt;
      if (e) est.tecladoLado = -1;
      if (d) est.tecladoLado = 1;
      est.tecladoElevacao = limitar(est.tecladoElevacao, -Math.PI / 2, Math.PI / 2);
      if (est.tecladoUsado && mx === 0 && my === 0 && lx === 0 && ly === 0) {
        mx = lx = est.tecladoLado * Math.cos(est.tecladoElevacao);
        my = ly = Math.sin(est.tecladoElevacao);
      }
      est.miraX = mx; est.miraY = my; est.miraLivreX = lx; est.miraLivreY = ly;
      // Giro da mira (-1..1): analógico direito para cima/baixo, ou setas cima/baixo.
      let giro = pad ? tmpD.y : 0;
      if (c) giro += 1;
      if (b) giro -= 1;
      est.girarMira = limitar(giro, -1, 1);

      // --- Botões ---
      const kb = teclaJogadorApertou[j], kbAntes = teclaJogadorAntes[j];
      for (let i = 0; i < ACOES.length; i++) {
        const a = ACOES[i];
        const t = teclaAlguma((tt && tt[a]) || tec[a]);
        kb[a] = t && !kbAntes[a];
        kbAntes[a] = t;
        const s = botaoAlgum(pad, (tc && tc[a]) || cfg.botoes[a]) || t || teclaAlguma(ger[a]);
        // entrou ou saiu da partida com um botão apertado: ele não vira outro comando
        est.apertou[a] = s && !est.anterior[a] && !(mudouLugar && trocas[j] && trocas[j].controle[a]);
        est.anterior[a] = s;
        est.seg[a] = s;
      }
    }
    mudouLugar = false;
  }

  // Vibra o controle do jogador, se o navegador permitir. Falha em silêncio.
  function vibrar(j, forca, duracaoMs) {
    if (!cfg.vibracaoAtiva) return;
    if (relogio - ultimaVibracao[j] < 0.08) return;
    const p = padConectado(vagas[j]);
    const atuador = p && p.vibrationActuator;
    if (!atuador || !atuador.playEffect) return;
    ultimaVibracao[j] = relogio;
    try {
      const r = atuador.playEffect('dual-rumble', {
        duration: duracaoMs, strongMagnitude: limitar(forca, 0, 1), weakMagnitude: limitar(forca * 0.6, 0, 1)
      });
      if (r && r.catch) r.catch(() => {});
    } catch (e) { /* sem vibração */ }
  }

  return {
    atualizar,
    vibrar,
    // --- Botões do jeito do jogador (v0.53.0) ---
    definirTrocas(l) {
      trocas = l;
      tecladoJ2.clear();
      for (const a in cfg.teclado.jogador2) for (const c of l[1].teclado[a] || cfg.teclado.jogador2[a]) tecladoJ2.add(c);
      for (const t of l) for (const v of Object.values(t.teclado)) for (const c of v) bloquear.add(c);
    },
    emPartida(sim) { if (sim !== naPartida) { naPartida = sim; mudouLugar = true; } },
    // Espera um botão (tipo 'controle': 0 a 7) ou tecla ('teclado': code) do jogador j. capturado: o valor, ou null.
    capturar(j, tipo) { captura = { j, tipo, solto: false, valor: null }; },
    pararCaptura() { captura = null; },
    get capturando() { return !!captura; },
    get capturado() { return captura ? captura.valor : null; },
    jogador: (j) => jogadores[j],
    get numControles() { return ordem.length; },
    get contadorTeclas() { return contadorTeclas; },
    get contadorBotoes() { return contadorBotoes; },
    get usandoTeclado() { return usandoTeclado; },
    // Consulta direta (fora do passo do jogo), para telas que rodam antes da partida.
    contarControles() { atualizarOrdem(); return ordem.length; },
    // Verdadeiro se alguém usou as teclas do Jogador 2 recentemente.
    get tecladoJogador2Ativo() { return relogio - ultimoUsoJ2 < cfg.tempoTecladoJogador2; },
    // Algum jogador acabou de apertar a ação?
    // Analógico esquerdo de quem estiver empurrando mais (vagas 1 e 2); y positivo = para baixo (v0.38.0, garagem).
    analogico() {
      let r = { x: 0, y: 0 }, m = 0;
      for (const v of vagas) {
        const pad = padConectado(v);
        if (!pad) continue;
        const x = pad.axes[cfg.eixos.esquerdoX] || 0, y = pad.axes[cfg.eixos.esquerdoY] || 0, q = Math.hypot(x, y);
        if (q > m) { m = q; r = { x, y }; }
      }
      return r;
    },
    // Analógico direito, para os lados: gira o robô na oficina dele (v0.42.0). Sem a folga do meio.
    girar() {
      let r = 0;
      for (const v of vagas) { const pad = padConectado(v), x = pad ? pad.axes[cfg.eixos.direitoX] || 0 : 0; if (Math.abs(x) > 0.18 && Math.abs(x) > Math.abs(r)) r = x; }
      return r;
    },
    alguemApertou: (acao) => jogadores[0].apertou[acao] || jogadores[1].apertou[acao],

    // --- Vagas ---
    vaga: (j) => vagas[j],
    ocupar(j, quem) { vagas[j] = quem; },
    desocupar(j) { vagas[j] = null; },
    // A vaga tem um controle que está ligado agora (ou o teclado)?
    vagaAtiva: (j) => vagas[j] === TECLADO || !!padConectado(vagas[j]),
    // Primeiro controle SEM vaga que acabou de apertar a ação (ou null).
    controleLivreApertou(acao) {
      for (let k = 0; k < ordem.length; k++) {
        const i = ordem[k];
        if (vagas[0] !== i && vagas[1] !== i && controleApertou(i, acao)) return i;
      }
      return null;
    },
    // O que está na vaga j (controle ou teclado) acabou de apertar a ação?
    vagaApertou(j, acao) {
      const v = vagas[j];
      if (v === TECLADO) { const est = jogadores[j]; return est.apertou[acao]; }
      return v !== null && controleApertou(v, acao);
    },
    // Tecla da ação no grupo do jogador j acabou de ser apertada (sem contar controles)?
    tecladoApertou(j, acao) { return teclaJogadorApertou[j][acao] === true; },
    // Algum controle está segurando TODOS estes botões (índices) agora? (atalhos: medidor)
    segurandoBotoes(lista) {
      for (let i = 0; i < pads.length; i++) {
        const p = pads[i];
        if (!p || !p.connected) continue;
        let todos = true;
        for (let k = 0; k < lista.length; k++) if (!(p.buttons[lista[k]] && p.buttons[lista[k]].pressed)) { todos = false; break; }
        if (todos) return true;
      }
      return false;
    },
    // Reserva botões (índices) para um painel: o jogo deixa de ler; null = devolve.
    reservarBotoes(lista) { reservados = lista; },
    // Algum controle acabou de apertar este botão (índice), mesmo reservado?
    botaoApertou(b) {
      for (let i = 0; i < bordas.length; i++) if (bordas[i] && bordas[i][b] && padConectado(i)) return true;
      return false;
    },
    // A tecla (código) acabou de ser apertada neste passo? (passa a ser vigiada na 1ª consulta)
    teclaApertou(codigo) {
      if (!codigo) return false;
      if (!(codigo in teclasAntes)) { teclasAntes[codigo] = !!teclas[codigo]; return false; }
      return teclasBorda[codigo] === true;
    },
    // A tecla (código, ex.: 'F8') está segurada?
    teclaSegurada: (codigo) => !!teclas[codigo]
  };
}
