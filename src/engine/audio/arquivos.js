// ============================================================================
// SONS EM ARQUIVO (motor, v0.18.0) — decodifica os MP3 escolhidos e toca:
//   decodificarArquivo   baixa e decodifica um arquivo (44 100 Hz: menos memória)
//   criarContinuoArquivo som contínuo (motor) em laço, acompanhando a intensidade
//   criarTocadorArquivos música em arquivo, uma faixa por vez, com a música
//                        sintetizada (criarTocador) como reserva
// Música no Xbox: só a faixa do momento fica decodificada; a anterior é solta
// depois do cruzamento. Se um arquivo falhar, toca o sintetizado e a partida segue.
// Números (volumes, níveis, cruzamento, esperas): data/audio/mistura.js.
// ============================================================================

import { ocuparVez } from '../vez.js';

const TAXA = 44100;

// Baixa (ou usa os bytes já baixados) e decodifica. Devolve { buf, bytes }.
// taxa: amostras por segundo (menos = menos memória; os pontos do laço são em segundos e não mudam).
// mono: junta os dois canais num só.
export function decodificarArquivo(url, canais, bytesProntos, taxa = TAXA, mono = false) {
  const C = window.OfflineAudioContext || window.webkitOfflineAudioContext;
  return (bytesProntos ? Promise.resolve(bytesProntos) : baixarBytes(url)).then((ab) => {
    const n = ab.byteLength;
    let ctx;
    try { ctx = new C(Math.max(1, canais || 1), 1, taxa); } catch (e) { ctx = new C(Math.max(1, canais || 1), 1, TAXA); }   // taxa recusada
    return new Promise((ok, erro) => {
      const p = ctx.decodeAudioData(ab, (b) => ok({ buf: mono ? juntarCanais(ctx, b) : b, bytes: n }), (e) => erro(e || new Error('não decodificou ' + url)));
      if (p && p.catch) p.catch(erro);
    });
  });
}

function baixarBytes(url) {
  return fetch(url).then((r) => {
    if (!r.ok) throw new Error('HTTP ' + r.status + ' em ' + url);
    return r.arrayBuffer();
  });
}

function juntarCanais(ctx, b) {
  if (b.numberOfChannels < 2) return b;
  const r = ctx.createBuffer(1, b.length, b.sampleRate), s = r.getChannelData(0), e = b.getChannelData(0), d = b.getChannelData(1);
  for (let i = 0; i < s.length; i++) s[i] = (e[i] + d[i]) * 0.5;
  return r;
}

// Som contínuo de arquivo: o laço inteiro repete; a intensidade (0..1) muda a
// velocidade (tom) e o volume. def = a ficha sintetizada do mesmo som (volume,
// entrar, soltar); laco = { inicio, fim, atraso, nivel, destino }.
export function criarContinuoArquivo(mixer, def, buf, laco) {
  const ctx = mixer.ctx;
  if (!ctx) return null;
  const saida = ctx.createGain();
  saida.gain.value = 0;
  saida.connect(laco.destino || mixer.saidaEfeitos);
  const fonte = ctx.createBufferSource();
  fonte.buffer = buf;
  fonte.loop = true;
  fonte.loopStart = laco.atraso + (laco.inicio || 0);
  fonte.loopEnd = Math.min(buf.duration, laco.atraso + laco.fim);
  fonte.connect(saida);
  fonte.start(0, laco.atraso);
  const vel = def.velocidadeArquivo || { min: 0.85, max: 1.25 };     // tom em marcha lenta e no máximo
  const vol = def.volumeArquivo || { min: 0.55, max: 1 };
  let ligadoAntes = false, kAntes = -1;
  return {
    vozes: 1,
    // volume (v0.34.0): 0 a 1, por cima da ficha (ex.: o motor mais baixo nos filmes)
    definir(intensidade, ligado, volume = 1) {
      const t = ctx.currentTime;
      const k = Math.max(0, Math.min(1, intensidade));
      if (ligado !== ligadoAntes) {
        saida.gain.setTargetAtTime(ligado ? volume * laco.nivel * (vol.min + (vol.max - vol.min) * Math.max(0, kAntes)) : 0, t, ligado ? (def.entrar || 0.15) : (def.soltar || 0.08));
        ligadoAntes = ligado;
      }
      if (!ligado || Math.abs(k - kAntes) < 0.03) return;
      kAntes = k;
      fonte.playbackRate.setTargetAtTime(vel.min + (vel.max - vel.min) * k, t, 0.1);
      saida.gain.setTargetAtTime(volume * laco.nivel * (vol.min + (vol.max - vol.min) * k), t, 0.1);
    },
    parar() { try { fonte.stop(); } catch (e) { /* já parou */ } }
  };
}

// Música: faixas em arquivo com a música sintetizada de reserva.
// arquivos = data/audio/arquivos.js; mistura = data/audio/mistura.js;
// reserva = criarTocador (src/engine/audio/musica.js).
// tocar(id, idReserva): toca o arquivo da faixa "id"; sem arquivo (ou falhou, ou
// sons novos desligados), toca a faixa sintetizada idReserva (ou id).
export function criarTocadorArquivos(mixer, arquivos, mistura, reserva, opcoes = {}) {
  const M = mistura.musica, MEM = M.memoria || {};
  const musicas = (arquivos && arquivos.musica) || {};
  const atraso = (arquivos && arquivos.atrasoMp3) || 0;
  const base = opcoes.base || (typeof document !== 'undefined' ? document.baseURI : '');
  let usar = mistura.sonsNovos !== false;
  let pedido = null, pedidoReserva = null, nivel = null, geracao = 0;
  let atual = null;                     // { id, fonte, ganho, buf }
  const saindo = new Set();             // faixas descendo (ainda na memória por um instante)
  const bytes = Object.create(null);    // id -> Promise<ArrayBuffer> (adiantado)
  const falhou = Object.create(null);   // id -> motivo
  const registro = [];
  let semEspera = false;                // a faixa pedida entra assim que estiver pronta
  let primeira = null;                  // promessa da primeira faixa decodificada
  let nivelG = null, filtro = null, ctxDe = null, ultimoDecodificar = 0;
  const anotar = (o) => { registro.push({ t: +mixer.agora().toFixed(2), ...o }); if (registro.length > 60) registro.shift(); };
  const url = (id) => new URL(arquivos.pasta + musicas[id].arquivo, base).href;
  const nivelArq = () => (mistura.nivelArquivos && mistura.nivelArquivos.musica !== undefined ? mistura.nivelArquivos.musica : 1);
  const temArquivo = (id) => usar && !!musicas[id] && !falhou[id];

  function montar() {
    const ctx = mixer.ctx;
    if (!ctx) return false;
    if (ctxDe === ctx) return true;
    ctxDe = ctx;
    nivelG = ctx.createGain();
    filtro = ctx.createBiquadFilter();
    filtro.type = 'lowpass';
    filtro.Q.value = 0.7;
    nivelG.connect(filtro);
    filtro.connect(mixer.saidaMusica);
    aplicarNivel(true);
    return true;
  }

  function aplicarNivel(imediato) {
    if (!nivelG) return;
    const N = (M.niveis && M.niveis[nivel]) || { volume: 1, filtro: 22000 };
    const t = mixer.ctx.currentTime, r = imediato ? 0.01 : M.rampaNivel / 3;
    nivelG.gain.cancelScheduledValues(t);
    nivelG.gain.setTargetAtTime(N.volume, t, r);
    filtro.frequency.cancelScheduledValues(t);
    filtro.frequency.setTargetAtTime(Math.min(N.filtro, mixer.ctx.sampleRate / 2 - 100), t, r);
  }

  function soltar(f, tempo) {
    if (!f) return;
    const ctx = mixer.ctx, t = ctx.currentTime;
    f.ganho.gain.cancelScheduledValues(t);
    f.ganho.gain.setValueAtTime(f.ganho.gain.value, t);
    f.ganho.gain.linearRampToValueAtTime(0, t + Math.max(0.02, tempo));
    saindo.add(f);
    try { f.fonte.stop(t + tempo + 0.05); } catch (e) { /* já parou */ }
    f.fonte.onended = () => { try { f.fonte.disconnect(); f.ganho.disconnect(); } catch (e) { /* já solto */ } saindo.delete(f); f.buf = null; };
  }

  function iniciar(id, buf) {
    if (!montar()) return;
    const ctx = mixer.ctx, m = musicas[id], ent = (!semEspera && M.entrada && M.entrada[id]) || {};
    const fonte = ctx.createBufferSource();
    fonte.buffer = buf;
    fonte.loop = true;
    const la = m.laco || { inicio: 0, fim: buf.duration - atraso };
    fonte.loopStart = atraso + la.inicio;
    fonte.loopEnd = Math.min(buf.duration, atraso + la.fim);
    const ganho = ctx.createGain();
    ganho.gain.value = 0;
    fonte.connect(ganho);
    ganho.connect(nivelG);
    const t = ctx.currentTime, t0 = t + (ent.esperar || 0) + 0.02;
    ganho.gain.setValueAtTime(0, t0);
    ganho.gain.linearRampToValueAtTime(nivelArq(), t0 + (ent.subir || M.troca));
    fonte.start(t0, atraso);
    soltar(atual, ent.esperar ? Math.min(M.troca, ent.esperar) : M.troca);
    atual = { id, fonte, ganho, buf, t0 };
    anotar({ faixa: id, arquivo: true, nivel });
  }

  // PONTE (v0.18.1): copia só os próximos segundos da faixa que está tocando, continua por eles e
  // solta a faixa inteira. Assim a nova é decodificada sem as duas na memória, e sem silêncio.
  function fazerPonte() {
    const f = atual, ctx = mixer.ctx;
    if (!f || !f.buf || f.ponte || !MEM.ponte || !ctx) return;
    const b = f.buf, sr = b.sampleRate, L0 = f.fonte.loopStart, L1 = f.fonte.loopEnd, t = ctx.currentTime + 0.06;
    let pos = atraso + Math.max(0, t - f.t0);
    if (pos > L1) pos = L0 + (pos - L0) % (L1 - L0);
    const n = Math.floor(MEM.ponte * sr), r = ctx.createBuffer(b.numberOfChannels, n, sr);
    for (let c = 0; c < b.numberOfChannels; c++) {
      const de = b.getChannelData(c), para = r.getChannelData(c), fim = Math.floor(L1 * sr), volta = Math.floor((L1 - L0) * sr);
      for (let i = 0, p = Math.floor(pos * sr); i < n; i++, p++) { if (p >= fim) p -= volta; para[i] = de[p]; }
    }
    const fonte = ctx.createBufferSource(), ganho = ctx.createGain(), v = nivelArq();
    fonte.buffer = r;
    fonte.connect(ganho); ganho.connect(nivelG);
    // o volume segue de onde está; nos últimos 2/3 da ponte a faixa vai sumindo devagar
    ganho.gain.setValueAtTime(0, ctx.currentTime);
    ganho.gain.setValueAtTime(Math.min(v, f.ganho.gain.value || v), t);
    ganho.gain.linearRampToValueAtTime(v, t + MEM.ponte / 3);
    ganho.gain.linearRampToValueAtTime(0, t + MEM.ponte);
    fonte.start(t);
    f.ganho.gain.cancelScheduledValues(ctx.currentTime);
    f.ganho.gain.setValueAtTime(f.ganho.gain.value, ctx.currentTime);
    f.ganho.gain.setValueAtTime(0, t);
    try { f.fonte.stop(t + 0.02); } catch (e) { /* já parou */ }
    f.fonte.onended = () => { try { f.fonte.disconnect(); f.ganho.disconnect(); f.fonte.buffer = null; } catch (e) { /* já solto */ } };
    f.buf = null; f.fonte = null;
    atual = { id: f.id, fonte, ganho, buf: r, t0: t, ponte: true };
    anotar({ faixa: f.id, ponte: true, nivel });
  }

  function carregar(id) {
    const ini = performance.now();
    const pronto = bytes[id];
    delete bytes[id];
    // primeiro os bytes (a rede pode demorar), só depois a vez e a ponte
    return (pronto || Promise.resolve(null)).then((b) => b || baixarBytes(url(id))).then((b) => ocuparVez(() => { fazerPonte(); return decodificarArquivo(url(id), 2, b, MEM.taxa, MEM.mono); }, true))
      .then((r) => { ultimoDecodificar = performance.now() - ini; return r.buf; });
  }

  const api = {
    tocar(id, idReserva, jaEntra) {
      idReserva = idReserva || null;   // v0.18.1: undefined e null valiam como pedidos diferentes, e a música do menu era decodificada duas vezes ao liberar o som
      if (id === pedido && idReserva === pedidoReserva) return;
      pedido = id; pedidoReserva = idReserva; semEspera = !!jaEntra;
      const g = ++geracao;
      if (!temArquivo(id)) {
        if (atual) { soltar(atual, M.troca); atual = null; }
        reserva.tocar(idReserva || id);
        anotar({ faixa: idReserva || id, arquivo: false, nivel });
        return;
      }
      if (atual && atual.id === id && !atual.ponte) { reserva.silenciar(M.troca); return; }
      if (!mixer.ctx) return;
      const vindo = carregar(id);
      if (!primeira) primeira = vindo.catch(() => null);
      vindo.then((buf) => {
        if (g !== geracao) return;                 // pediram outra faixa enquanto decodificava
        reserva.silenciar(M.troca);
        iniciar(id, buf);
      }, (e) => {
        falhou[id] = String((e && e.message) || e);
        if (opcoes.aoFalhar) opcoes.aoFalhar(id, falhou[id]);
        if (g !== geracao) return;
        pedido = null;
        api.tocar(id, idReserva);                  // agora sem arquivo: vai para a reserva
      });
    },
    definirNivel(n) {
      reserva.definirNivel((M.niveis && M.niveis[n] && M.niveis[n].como) || n);   // "como": nível que a música sintetizada usa no lugar
      if (n === nivel) return;
      nivel = n;
      if (montar()) aplicarNivel(false);
    },
    // Baixa só os bytes (sem decodificar) para a troca não esperar a rede.
    adiantar(id) {
      if (!temArquivo(id) || bytes[id] || (atual && atual.id === id)) return;
      bytes[id] = fetch(url(id)).then((r) => (r.ok ? r.arrayBuffer() : null)).catch(() => null);
    },
    usarArquivos(sim) {
      sim = !!sim;
      if (sim === usar) return;
      usar = sim;
      const p = pedido, r = pedidoReserva;
      pedido = null;
      if (!sim) reserva.parar();
      if (p) api.tocar(p, r);
    },
    parar() {
      geracao++;
      if (atual) { try { atual.fonte.stop(); } catch (e) { /* já parou */ } atual = null; }
      for (const f of saindo) { try { f.fonte.stop(); } catch (e) { /* já parou */ } }
      saindo.clear();
      pedido = null; ctxDe = null; nivelG = null; filtro = null;
      reserva.parar();
    },
    // Termina quando a primeira faixa pedida estiver decodificada (ou falhar).
    get primeira() { return primeira || Promise.resolve(); },
    tique() { reserva.tique(); },
    agendarAte(t) { reserva.agendarAte(t); },
    get faixa() { return atual ? atual.id : reserva.faixa; },
    get arquivo() { return atual ? atual.id : null; },
    get nivel() { return nivel; },
    get notas() { return reserva.notas; },
    get registro() { return registro; },
    get falhas() { return falhou; },
    get tempoDecodificar() { return ultimoDecodificar; },
    // Bytes de áudio decodificado na memória agora (faixa atual + as que estão saindo).
    get memoria() {
      let m = 0;
      for (const f of [atual, ...saindo]) if (f && f.buf) m += f.buf.length * f.buf.numberOfChannels * 4;
      return m;
    },
    get posicao() {
      if (!atual || !mixer.ctx) return null;
      return atual;
    },
    volumeCamada(nome) { return reserva.volumeCamada(nome); },
    get usandoArquivos() { return usar; }
  };
  return api;
}
