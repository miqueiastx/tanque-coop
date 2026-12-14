// ============================================================================
// MIXER DE ÁUDIO (motor) — cria o AudioContext e os canais:
//   efeitos ──────────────┐
//   música ─> abafador ───┼─> compressor/limitador ─> master ─> alto-falantes
//   vozes (falas) ────────┘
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
  let master, efeitos, musica, canalFalas, abafador, compressor, ruido = null;
  const vozes = [];             // { fim, prioridade, canal, parar }
  let picoVozes = 0;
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
    efeitos.connect(compressor);
    musica.connect(abafador);
    abafador.connect(compressor);
    canalFalas.connect(compressor);
    compressor.connect(master);
    master.connect(ctx.destination);
    // Ruído branco compartilhado (2 s em laço), usado por todos os sons de ruído.
    const n = Math.floor(ctx.sampleRate * 2);
    ruido = ctx.createBuffer(1, n, ctx.sampleRate);
    const d = ruido.getChannelData(0);
    let s = 12345;
    for (let i = 0; i < n; i++) { s = (s * 1103515245 + 12345) & 0x7fffffff; d[i] = (s / 0x3fffffff) - 1; }
    if (ctx.addEventListener) ctx.addEventListener('statechange', avisarEstado);
    else ctx.onstatechange = avisarEstado;
  }

  function avisarEstado() {
    if (ctx && ctx.state === 'running') for (const f of ouvintes) f();
  }

  function garantir(de) {
    if (ctx) return ctx;
    if (opcoes.contexto) ctx = opcoes.contexto;
    else {
      if (!audioSuportado()) return null;
      const C = window.AudioContext || window.webkitAudioContext;
      try { ctx = new C({ latencyHint: cfg.latencia }); } catch (e) { ctx = new C(); }
    }
    montarGrafo();
    if (ctx.state === 'running' && !origem) origem = de || 'automatico';
    return ctx;
  }
  if (opcoes.contexto) garantir();

  // Tenta tirar o contexto de "suspenso". Só funciona dentro de um gesto do
  // usuário que o navegador aceite; por isso chamamos em clique, tecla E botão
  // de controle, e anotamos qual deles funcionou.
  function liberar(de) {
    if (!garantir(de)) return;
    if (ctx.state === 'running') return;
    if (tentativas[de] !== undefined) tentativas[de]++;
    try {
      const p = ctx.resume();
      const ok = () => { if (ctx.state === 'running') { origem = de; avisarEstado(); } };
      if (p && p.then) p.then(ok, () => {}); else ok();
    } catch (e) { /* navegador recusou: tentamos no próximo gesto */ }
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

  // ---- vozes ----
  function limpar() {
    const t = agora();
    for (let i = vozes.length - 1; i >= 0; i--) if (vozes[i].fim <= t) vozes.splice(i, 1);
  }

  function contar(canal) {
    limpar();
    if (!canal) return vozes.length;
    let n = 0;
    for (let i = 0; i < vozes.length; i++) if (vozes[i].canal === canal) n++;
    return n;
  }

  // Abre espaço para n vozes novas no canal. Se passar do limite, corta as
  // vozes mais antigas de prioridade menor ou igual. Devolve false se não couber.
  function reservar(n, prioridade, canal) {
    limpar();
    const limite = canal === 'musica' ? cfg.maxVozesMusica : cfg.maxVozes;
    let usadas = contar(canal);
    if (usadas + n <= limite) return true;
    for (let i = 0; i < vozes.length && usadas + n > limite; i++) {
      const v = vozes[i];
      if (v.canal !== canal || v.prioridade > prioridade || v.cortada) continue;
      v.cortada = true;
      v.parar();
      v.fim = agora() + 0.03;
      usadas--;
    }
    return usadas + n <= limite;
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
  }

  return {
    garantir,
    liberar,
    ativo,
    agora,
    definirVolume,
    abafarMusica,
    reservar,
    registrar,
    contar,
    canal,
    canalSimples,
    get canaisCriados() { return canaisCriados; },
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
    zerarPico() { picoVozes = 0; },
    get suportado() { return audioSuportado() || !!opcoes.contexto; }
  };
}
