// ============================================================================
// MIXER DE ÁUDIO (motor) — cria o AudioContext e os canais:
//   grupos (tiros, explosoes, interface, avisos, motores) ─> efeitos ─┐
//   música ─> grupo música ─> abafador (falas) ─> abafador (eventos) ─┼─> compressor ─> master ─> limitador ─> alto-falantes
//   vozes (falas) ─> grupo falas ─────────────────────────────────────┘
// (v0.18.0: grupos, abafador por evento e limitador final vêm de data/audio/mistura.js,
// passado em cfg.mistura; sem ele, tudo vai direto para "efeitos" como antes.)
// Saída: 'direta' (o normal), 'folgada' (contexto com buffer maior) ou 'elemento' (o som sai
// por um <audio>, outro caminho dentro do navegador). refazer() joga fora o AudioContext e
// cria outro: conserta o caso do contexto "running" que não sai no alto-falante.
// Um medidor de pico fica ligado na saída: diz se o jogo está mesmo mandando som.
// O "abafador" baixa a música enquanto alguém fala (ducking) e volta depois.
// Também controla o limite de vozes simultâneas (cada oscilador ou ruído
// tocando conta como 1 voz) e a "liberação" do som pelo navegador.
// Os números (volumes, limites, compressor) vêm de data/audio/volumes.js.
// ============================================================================

export function audioSuportado() {
  return typeof window !== 'undefined' && !!(window.AudioContext || window.webkitAudioContext);
}

// cfg = data/audio/volumes.js
// opcoes.contexto: um contexto pronto (ex.: OfflineAudioContext para medir CPU).
// opcoes.offline + opcoes.relogio: medição offline (relógio virtual, sem esperar liberação).
export function criarMixer(cfg, opcoes = {}) {
  let ctx = null;
  let medidor = null, amostras = null, elemento = null, saida = opcoes.saida || 'direta', refeitos = 0, semGesto = false, refeitoNoGesto = false;
  let relogioT = 0, relogioEm = 0, socorros = 0;
  let master, efeitos, musica, canalFalas, abafador, compressor, ruido = null;
  let limitador = null, grupoMusica = null, grupoFalas = null, abafadorEventos = null, abafarAte = 0, abafarFator = 1;
  const mistura = cfg.mistura || null;
  let meio = null, filtros = null;      // v0.55.0: debaixo d'água { efeitos, musica } = corte em Hz
  const grupos = Object.create(null);   // nome -> GainNode (tiros, explosoes, interface, avisos, motores)
  const vozes = [];             // { fim, prioridade, canal, parar }
  let picoVozes = 0, picoEfeitos = 0;
  let origem = '';              // o que liberou o som por último: clique, tecla, controle, automatico
  const tentativas = { clique: 0, tecla: 0, controle: 0 };
  const ouvintes = [];          // avisados quando o contexto passa a 'running'
  let volMusica = 1, volEfeitos = 1, volVozes = 1;

  function montarGrafo() {
    compressor = ctx.createDynamicsCompressor();
    const c = cfg.compressor;
    compressor.threshold.value = c.limiar;
    compressor.knee.value = c.joelho;
    compressor.ratio.value = c.razao;
    compressor.attack.value = c.ataque;
    compressor.release.value = c.soltura;
    master = ctx.createGain();
    master.gain.value = cfg.master;
    efeitos = ctx.createGain();
    musica = ctx.createGain();
    canalFalas = ctx.createGain();
    abafador = ctx.createGain();
    efeitos.gain.value = volEfeitos;
    musica.gain.value = volMusica;
    canalFalas.gain.value = volVozes;
    grupoMusica = ctx.createGain();
    grupoFalas = ctx.createGain();
    abafadorEventos = ctx.createGain();
    abafarAte = 0; abafarFator = 1;
    grupoMusica.gain.value = mistura ? mistura.canais.musica : 1;
    grupoFalas.gain.value = mistura ? mistura.canais.falas : 1;
    musica.connect(grupoMusica);
    grupoMusica.connect(abafador);
    abafador.connect(abafadorEventos);
    filtros = null; ligarMeio();
    canalFalas.connect(grupoFalas);
    grupoFalas.connect(compressor);
    compressor.connect(master);
    for (const k in grupos) delete grupos[k];
    if (mistura) {
      for (const nome of Object.keys(mistura.vozes.porGrupo)) {
        const g = ctx.createGain();
        g.gain.value = mistura.canais[nome] === undefined ? 1 : mistura.canais[nome];
        g.connect(efeitos);
        grupos[nome] = g;
      }
    }
    // Limitador final (o compressor acima segura o grosso; este garante o teto).
    let fim = master;
    if (mistura && mistura.limitador) {
      const L = mistura.limitador;
      limitador = ctx.createDynamicsCompressor();
      limitador.threshold.value = L.teto;
      limitador.knee.value = L.joelho;
      limitador.ratio.value = L.razao;
      limitador.attack.value = L.ataque;
      limitador.release.value = L.soltura;
      master.connect(limitador);
      fim = limitador;
    }
    if (saida === 'elemento' && ctx.createMediaStreamDestination) {
      const fluxo = ctx.createMediaStreamDestination();
      fim.connect(fluxo);
      elemento = new Audio();
      elemento.srcObject = fluxo.stream;
      const p = elemento.play();
      if (p && p.catch) p.catch(() => {});   // recusado: tocarElemento() tenta no próximo gesto
    } else fim.connect(ctx.destination);
    if (!opcoes.contexto && ctx.createAnalyser) {
      medidor = ctx.createAnalyser(); medidor.fftSize = 2048;
      fim.connect(medidor);
      amostras = new Float32Array(medidor.fftSize);
    }
    // Ruído branco compartilhado (2 s em laço), usado por todos os sons de ruído.
    const n = Math.floor(ctx.sampleRate * 2);
    ruido = ctx.createBuffer(1, n, ctx.sampleRate);
    const d = ruido.getChannelData(0);
    let s = 12345;
    for (let i = 0; i < n; i++) { s = (s * 1103515245 + 12345) & 0x7fffffff; d[i] = (s / 0x3fffffff) - 1; }
    if (ctx.addEventListener) ctx.addEventListener('statechange', avisarEstado);
    else ctx.onstatechange = avisarEstado;
    relogioT = 0; relogioEm = 0;
  }

  // Som debaixo d'água: um filtro nos efeitos e outro na música. As falas passam por fora. Fora da água os filtros nem existem.
  function ligarMeio() {
    if (filtros) for (const f of filtros) f.disconnect();
    efeitos.disconnect(); abafadorEventos.disconnect(); filtros = null;
    if (!meio) { efeitos.connect(compressor); abafadorEventos.connect(compressor); return; }
    filtros = [[efeitos, meio.efeitos], [abafadorEventos, meio.musica]].map(([de, corte]) => {
      const f = ctx.createBiquadFilter(), t = ctx.currentTime; f.type = 'lowpass'; f.Q.value = 0.4;
      f.frequency.setValueAtTime(12000, t); f.frequency.exponentialRampToValueAtTime(corte, t + 0.8);
      de.connect(f); f.connect(compressor); return f;
    });
  }
  function definirMeio(m) { m = m || null; if (m === meio) return; meio = m; if (ctx) ligarMeio(); }

  function avisarEstado() {
    if (ctx && ctx.state === 'running') for (const f of ouvintes) f();
  }

  function garantir(de) {
    if (ctx) return ctx;
    if (opcoes.contexto) ctx = opcoes.contexto;
    else {
      if (!audioSuportado()) return null;
      const C = window.AudioContext || window.webkitAudioContext;
      try { ctx = new C({ latencyHint: saida === 'folgada' ? 'playback' : cfg.latencia }); } catch (e) { ctx = new C(); }
      semGesto = !houveGesto();
    }
    montarGrafo();
    if (ctx.state === 'running' && !origem) origem = de || 'automatico';
    return ctx;
  }
  if (opcoes.contexto) garantir();

  // O navegador já viu um gesto de verdade nesta página? (sem a API: supõe que sim)
  function houveGesto() { const a = navigator.userActivation; return !a || a.hasBeenActive; }

  // Contexto novo no lugar do atual (chame dentro de um gesto). Quem usa o mixer recria os
  // seus nós em aoRefazer.
  const aoRefazerLista = [];
  function refazer(de, novaSaida) {
    if (opcoes.contexto) return;
    if (novaSaida) saida = novaSaida;
    if (elemento) { elemento.pause(); elemento.srcObject = null; elemento = null; }
    const velho = ctx;
    for (const f of aoRefazerLista) f();
    ctx = null; medidor = null; origem = '';
    vozes.length = 0; canais.clear(); simples.length = 0;
    if (velho) { velho.onstatechange = null; if (velho.removeEventListener) velho.removeEventListener('statechange', avisarEstado); try { const p = velho.close(); if (p && p.catch) p.catch(() => {}); } catch (e) { /* já fechado */ } }
    refeitos++;
    if (!garantir(de)) return;
    if (ctx.state === 'running') avisarEstado(); else liberar(de);
  }

  // De tempos em tempos: contexto "running" com o relógio parado perdeu o alto-falante
  // (console voltou do descanso, saída de som trocada). Refaz, no máximo 3 vezes.
  function conferirRelogio(agoraMs) {
    if (!ctx || opcoes.contexto || ctx.state !== 'running' || document.hidden) { relogioEm = 0; return; }
    if (!relogioEm || ctx.currentTime !== relogioT) { relogioT = ctx.currentTime; relogioEm = agoraMs; return; }
    if (agoraMs - relogioEm > cfg.relogioParado * 1000 && socorros < 3) { socorros++; refazer('relogio'); }
  }

  // Maior amostra (0 a 1) que saiu nos últimos ~40 ms. null = sem medidor.
  function pico() {
    if (!medidor) return null;
    medidor.getFloatTimeDomainData(amostras);
    let m = 0;
    for (let i = 0; i < amostras.length; i++) { const a = Math.abs(amostras[i]); if (a > m || a !== a) m = a; }
    return m;
  }

  // Tenta tirar o contexto de "suspenso". Só funciona dentro de um gesto do
  // usuário que o navegador aceite; por isso chamamos em clique, tecla E botão
  // de controle, e anotamos qual deles funcionou.
  function liberar(de) {
    const primeiro = !ctx;
    if (!garantir(de)) return;
    // Contexto que nasceu antes de qualquer gesto: no primeiro clique ou tecla, nasce de novo.
    if (!primeiro && semGesto && !refeitoNoGesto && (de === 'clique' || de === 'tecla') && houveGesto()) { refeitoNoGesto = true; refazer(de); return; }
    if (elemento && elemento.paused) { const p = elemento.play(); if (p && p.catch) p.catch(() => {}); }
    if (ctx.state === 'running') return;
    if (tentativas[de] !== undefined) tentativas[de]++;
    try {
      const p = ctx.resume();
      const ok = () => { if (ctx.state === 'running') { origem = de; avisarEstado(); } };
      if (p && p.then) p.then(ok, () => {}); else ok();
    } catch (e) { /* navegador recusou: tentamos no próximo gesto */ }
  }

  // Celular (v0.40.0): saiu do jogo = tudo parado no ponto em que estava; voltou = continua dali.
  function silenciar(sim) {
    if (!ctx || opcoes.contexto) return;
    try { const p = sim ? ctx.suspend() : ctx.resume(); if (p && p.catch) p.catch(() => {}); } catch (e) { /* o próximo toque libera */ }
  }

  function agora() { return opcoes.relogio ? opcoes.relogio() : (ctx ? ctx.currentTime : 0); }
  function ativo() { return !!ctx && (opcoes.offline || ctx.state === 'running'); }

  // Volumes de 0 a 1 (já com a curva aplicada por quem chama).
  function definirVolume(canal, v) {
    if (canal === 'musica') volMusica = v; else if (canal === 'vozes') volVozes = v; else volEfeitos = v;
    if (!ctx) return;
    const g = canal === 'musica' ? musica.gain : canal === 'vozes' ? canalFalas.gain : efeitos.gain;
    const t = ctx.currentTime;
    g.cancelScheduledValues(t);
    g.setValueAtTime(g.value, t);
    g.linearRampToValueAtTime(v, t + 0.05);
  }

  // Ducking: leva o volume da música a "fator" (0..1) em "rampa" segundos.
  function abafarMusica(fator, rampa) {
    if (!ctx) return;
    const g = abafador.gain, t = ctx.currentTime;
    g.cancelScheduledValues(t);
    g.setValueAtTime(g.value, t);
    g.linearRampToValueAtTime(fator, t + Math.max(0.01, rampa));
  }

  // Música abaixa por causa de um efeito (explosão gigante, chefão chegando) e volta suave.
  // Independente das falas: os dois abafadores se multiplicam.
  // a = { fator, descer, segurar, voltar } (data/audio/mistura.js, abafarMusica).
  function abafarPorEvento(a) {
    if (!ctx || !abafadorEventos) return;
    const g = abafadorEventos.gain, t = ctx.currentTime;
    const ativo = t < abafarAte;
    const alvo = ativo ? Math.min(abafarFator, a.fator) : a.fator;   // dois ao mesmo tempo: vale o mais fundo
    abafarFator = alvo;
    abafarAte = Math.max(ativo ? abafarAte : 0, t + a.descer + a.segurar);
    g.cancelScheduledValues(t);
    g.setValueAtTime(g.value, t);
    g.linearRampToValueAtTime(alvo, t + Math.max(0.01, a.descer));
    g.setValueAtTime(alvo, abafarAte);
    g.linearRampToValueAtTime(1, abafarAte + Math.max(0.05, a.voltar));
  }

  // ---- vozes ----
  function limpar() {
    const t = agora();
    for (let i = vozes.length - 1; i >= 0; i--) if (vozes[i].fim <= t) vozes.splice(i, 1);
  }

  function contar(canal) {
    limpar();
    if (!canal) return vozes.length;
    let n = 0;
    for (let i = 0; i < vozes.length; i++) if (!vozes[i].cortada && (vozes[i].canal === canal || (canal === 'efeitos' && vozes[i].canal !== 'musica'))) n++;
    return n;
  }

  // Corta vozes (as mais antigas primeiro) que "pode(v)" aceitar, até sobrar espaço.
  function cortar(usadas, n, limite, pode) {
    for (let i = 0; i < vozes.length && usadas + n > limite; i++) {
      const v = vozes[i];
      if (v.cortada || !pode(v)) continue;
      v.cortada = true;
      v.parar();
      v.fim = agora() + 0.03;
      usadas--;
    }
    return usadas;
  }

  // Corta todos os efeitos que estão tocando (a música e as falas seguem).
  function calarEfeitos() { for (const v of vozes) if (v.canal !== 'musica' && !v.cortada) { v.cortada = true; v.parar(); v.fim = agora() + 0.03; } }

  // Abre espaço para n vozes novas no canal ('musica', 'efeitos' ou um grupo da mistura:
  // 'tiros', 'explosoes'...). Se passar do limite, corta as vozes mais antigas de
  // prioridade menor ou igual. Grupos: limite do grupo E limite total de efeitos.
  // Devolve false se não couber.
  function reservar(n, prioridade, canal) {
    limpar();
    if (canal === 'musica') {
      const usadas = cortar(contar('musica'), n, cfg.maxVozesMusica, (v) => v.canal === 'musica' && v.prioridade <= prioridade);
      return usadas + n <= cfg.maxVozesMusica;
    }
    const V = mistura && mistura.vozes;
    const limGrupo = V && V.porGrupo[canal] !== undefined ? V.porGrupo[canal] : null;
    const limTotal = V ? V.total : cfg.maxVozes;
    if (limGrupo !== null) {
      const ug = cortar(contar(canal), n, limGrupo, (v) => v.canal === canal && v.prioridade <= prioridade);
      if (ug + n > limGrupo) return false;
    }
    const ut = cortar(contar('efeitos'), n, limTotal, (v) => v.canal !== 'musica' && v.prioridade <= prioridade);
    return ut + n <= limTotal;
  }

  // ---- canais reaproveitáveis ----
  // Criar nós de áudio custa caro (principalmente filtros). Cada canal é
  // filtro -> volume -> [lado] -> destino, criado uma vez e reaproveitado
  // quando fica livre. Por som, só a fonte (oscilador/ruído) é criada.
  const canais = new Map(); // destino -> lista de canais
  let canaisCriados = 0;
  function canal(destino, comPan) {
    let lista = canais.get(destino);
    if (!lista) { lista = []; canais.set(destino, lista); }
    const t = agora();
    for (let i = 0; i < lista.length; i++) {
      const c = lista[i];
      if (c.livreEm <= t && (!comPan || c.pan)) return c;
    }
    const filtro = ctx.createBiquadFilter();
    const ganho = ctx.createGain();
    ganho.gain.value = 0;
    filtro.connect(ganho);
    let pan = null;
    if (comPan && ctx.createStereoPanner) {
      pan = ctx.createStereoPanner();
      ganho.connect(pan);
      pan.connect(destino);
    } else ganho.connect(destino);
    const c = { filtro, ganho, pan, livreEm: 0 };
    lista.push(c);
    canaisCriados++;
    return c;
  }

  // Canal sem filtro (volume -> [lado] -> destino), para efeitos pré-gerados.
  const simples = [];
  function canalSimples(destino, comPan) {
    const t = agora();
    for (let i = 0; i < simples.length; i++) {
      const c = simples[i];
      if (c.livreEm <= t && c.destino === destino && (!comPan || c.pan)) return c;
    }
    const ganho = ctx.createGain();
    ganho.gain.value = 0;
    let pan = null;
    if (comPan && ctx.createStereoPanner) {
      pan = ctx.createStereoPanner();
      ganho.connect(pan);
      pan.connect(destino);
    } else ganho.connect(destino);
    const c = { ganho, pan, destino, livreEm: 0 };
    simples.push(c);
    canaisCriados++;
    return c;
  }

  function registrar(voz) {
    vozes.push(voz);
    const n = vozes.length;
    if (n > picoVozes) picoVozes = n;
    if (voz.canal !== 'musica') {   // efeitos tocando de verdade (sem música e sem as que estão sendo cortadas)
      const t = agora();
      let e = 0;
      for (let i = 0; i < vozes.length; i++) { const v = vozes[i]; if (!v.cortada && v.canal !== 'musica' && v.fim > t) e++; }
      if (e > picoEfeitos) picoEfeitos = e;
    }
  }

  return {
    garantir,
    liberar,
    ativo,
    agora,
    definirVolume,
    abafarMusica,
    abafarPorEvento, definirMeio,
    get meio() { return meio; },
    // Nó de saída de um grupo da mistura (sem a mistura: o canal de efeitos).
    grupo(nome) { return grupos[nome] || efeitos; },
    get grupos() { return grupos; },
    get mistura() { return mistura; },
    reservar, calarEfeitos,
    registrar,
    contar,
    canal,
    canalSimples,
    get canaisCriados() { return canaisCriados; },
    refazer, conferirRelogio, silenciar, pico,
    aoRefazer(f) { aoRefazerLista.push(f); },
    get saida() { return saida; },
    get refeitos() { return refeitos; },
    // Ganhos reais neste instante (o que o navegador está aplicando, não o pedido).
    get ganhos() { return ctx ? { master: master.gain.value, musica: musica.gain.value, efeitos: efeitos.gain.value, vozes: canalFalas.gain.value, abafador: abafador.gain.value, abafadorEventos: abafadorEventos ? abafadorEventos.gain.value : 1, limitadorReducao: limitador ? limitador.reduction : 0 } : null; },
    aoLiberar(f) { ouvintes.push(f); if (ativo()) f(); },
    get ctx() { return ctx; },
    get estado() { return ctx ? ctx.state : (audioSuportado() ? 'nao-criado' : 'sem-suporte'); },
    get origem() { return origem; },
    get tentativas() { return tentativas; },
    get saidaEfeitos() { return efeitos; },
    get saidaMusica() { return musica; },
    get saidaVozes() { return canalFalas; },
    get ruido() { return ruido; },
    get picoVozes() { return picoVozes; },
    get picoEfeitos() { return picoEfeitos; },
    zerarPico() { picoVozes = 0; picoEfeitos = 0; },
    get suportado() { return audioSuportado() || !!opcoes.contexto; }
  };
}
