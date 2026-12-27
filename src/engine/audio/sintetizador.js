// ============================================================================
// SINTETIZADOR (motor) — monta um som a partir de "camadas" descritas na ficha.
// Cada camada é um oscilador ('onda') ou um ruído ('ruido'), com envelope de
// volume, varredura de frequência opcional e filtro opcional.
// O motor não tem nenhum som pronto: todo timbre vem de data/audio/.
//
// Campos de uma camada:
//   tipo: 'onda' | 'ruido'
//   onda: 'sine' | 'square' | 'sawtooth' | 'triangle'      (só para 'onda')
//   freq / freqFinal: Hz fixos (efeitos e bateria)
//   tom / tomFinal: multiplicam a nota tocada (instrumentos da música)
//   volume, atraso, ataque, duracao, soltar, forma: 'percussiva' | 'sustentada'
//   filtro: { tipo: 'lowpass'|'highpass'|'bandpass', freq, freqFinal, q }
// ============================================================================

export const ONDAS = ['sine', 'square', 'sawtooth', 'triangle'];
export const FILTROS = ['lowpass', 'highpass', 'bandpass'];
const MIN = 0.0001;

// Toca as camadas de um som. op:
//   quando (s, tempo do AudioContext), nota (Hz, só música), duracaoNota (s),
//   volume (multiplica tudo), fatorTom (multiplica frequências), pan (-1..1),
//   destino (nó de saída), prioridade, canal ('efeitos' | 'musica').
// Devolve quantas vozes tocou (0 se não coube no limite).
export function tocarCamadas(mixer, camadas, op) {
  const ctx = mixer.ctx;
  if (!ctx) return 0;
  if (!mixer.reservar(camadas.length, op.prioridade || 1, op.canal)) return 0;
  // Relógio do mixer (igual a ctx.currentTime no jogo; virtual nas gravações offline,
  // onde os canais reaproveitados não podem apagar as notas já agendadas).
  const agora = Math.max(ctx.currentTime, mixer.agora());
  const quando = Math.max(op.quando || 0, agora);
  const fator = op.fatorTom || 1;
  const pan = op.pan ? Math.max(-1, Math.min(1, op.pan)) : 0;

  for (let i = 0; i < camadas.length; i++) {
    const c = camadas[i];
    const ini = quando + (c.atraso || 0);
    const ataque = Math.max(0.001, c.ataque || 0.005);
    const sustentada = c.forma === 'sustentada';
    const dur = sustentada && op.duracaoNota ? op.duracaoNota : c.duracao;
    const soltar = sustentada ? (c.soltar || 0.05) : 0;
    const fim = sustentada ? ini + Math.max(dur, ataque) + soltar : ini + ataque + dur;
    const vol = Math.max(MIN, (c.volume === undefined ? 1 : c.volume) * (op.volume === undefined ? 1 : op.volume));

    // fonte (único nó criado por som)
    let fonte;
    if (c.tipo === 'ruido') {
      fonte = ctx.createBufferSource();
      fonte.buffer = mixer.ruido;
      fonte.loop = true;
      if (c.tom) fonte.playbackRate.value = c.tom * fator;
    } else {
      fonte = ctx.createOscillator();
      fonte.type = c.onda || 'sine';
      const f0 = (c.freq !== undefined ? c.freq : (op.nota || 440) * (c.tom || 1)) * fator;
      fonte.frequency.setValueAtTime(f0, ini);
      const f1 = c.freqFinal !== undefined ? c.freqFinal * fator
        : (c.tomFinal !== undefined ? (op.nota || 440) * c.tomFinal * fator : 0);
      if (f1 > 0) fonte.frequency.exponentialRampToValueAtTime(f1, ini + (c.tempoVarredura || (fim - ini)));
    }

    // canal reaproveitado: filtro -> volume -> [lado] -> destino
    const k = mixer.canal(op.destino, pan !== 0);
    k.livreEm = fim + 0.03;
    const fl = k.filtro;
    fl.frequency.cancelScheduledValues(agora);
    if (c.filtro) {
      fl.type = c.filtro.tipo || 'lowpass';
      fl.Q.value = c.filtro.q === undefined ? 1 : c.filtro.q;
      fl.frequency.setValueAtTime(c.filtro.freq * fator, ini);
      if (c.filtro.freqFinal) fl.frequency.exponentialRampToValueAtTime(c.filtro.freqFinal * fator, fim);
    } else {
      fl.type = 'allpass';          // sem filtro: passa tudo sem mudar o volume
      fl.frequency.setValueAtTime(1000, ini);
    }
    if (k.pan) {
      k.pan.pan.cancelScheduledValues(agora);
      k.pan.pan.setValueAtTime(pan, ini);
    }

    // envelope de volume
    const g = k.ganho.gain;
    g.cancelScheduledValues(agora);
    g.setValueAtTime(MIN, ini);
    g.linearRampToValueAtTime(vol, ini + ataque);
    if (sustentada) g.setValueAtTime(vol, Math.max(ini + ataque, fim - soltar));
    g.exponentialRampToValueAtTime(MIN, fim);
    g.setValueAtTime(0, fim + 0.01);

    fonte.connect(fl);
    if (c.tipo === 'ruido') fonte.start(ini, Math.random() * 1.5);
    else fonte.start(ini);
    fonte.stop(fim + 0.02);
    fonte.onended = () => { try { fonte.disconnect(); } catch (e) { /* já desconectada */ } };

    mixer.registrar({
      fim: fim + 0.02,
      prioridade: op.prioridade || 1,
      canal: op.canal,
      parar() {
        const t = ctx.currentTime;
        try {
          g.cancelScheduledValues(t);
          g.setValueAtTime(g.value, t);
          g.linearRampToValueAtTime(0, t + 0.015);
          fonte.stop(t + 0.02);
          k.livreEm = t + 0.03;
        } catch (e) { /* já parou */ }
      }
    });
  }
  return camadas.length;
}

// Som contínuo (ex.: motor, rotor). Cada camada tem faixas que acompanham a
// "intensidade" (0 a 1): freqMin..freqMax, volumeMin..volumeMax e filtro.
// modulacao (opcional): { freq (Hz), profundidade (0 a 1), onda } faz o volume da
// camada pulsar sozinho (ex.: as pás do rotor), sem custo por quadro.
// destino (v0.18.0): nó de saída (o grupo "motores" da mistura); sem ele, o canal de efeitos.
export function criarContinuo(mixer, def, destino) {
  const ctx = mixer.ctx;
  if (!ctx) return null;
  const saida = ctx.createGain();
  saida.gain.value = 0;
  saida.connect(destino || mixer.saidaEfeitos);
  const partes = [];
  for (const c of def.camadas) {
    let fonte;
    if (c.tipo === 'ruido') {
      fonte = ctx.createBufferSource();
      fonte.buffer = mixer.ruido;
      fonte.loop = true;
    } else {
      fonte = ctx.createOscillator();
      fonte.type = c.onda || 'sawtooth';
      fonte.frequency.value = c.freqMin;
    }
    let ultimo = fonte, filtro = null;
    if (c.filtro) {
      filtro = ctx.createBiquadFilter();
      filtro.type = c.filtro.tipo || 'lowpass';
      filtro.Q.value = c.filtro.q === undefined ? 1 : c.filtro.q;
      filtro.frequency.value = c.filtro.freqMin;
      fonte.connect(filtro);
      ultimo = filtro;
    }
    const g = ctx.createGain();
    g.gain.value = c.volumeMin;
    ultimo.connect(g);
    let fim = g;
    if (c.modulacao) {
      // volume final = volume da camada x (1 - prof/2 + prof/2 * onda do LFO)
      const mod = ctx.createGain();
      const prof = c.modulacao.profundidade === undefined ? 0.8 : c.modulacao.profundidade;
      mod.gain.value = 1 - prof / 2;
      const lfo = ctx.createOscillator();
      lfo.type = c.modulacao.onda || 'sine';
      lfo.frequency.value = c.modulacao.freq;
      const amp = ctx.createGain();
      amp.gain.value = prof / 2;
      lfo.connect(amp);
      amp.connect(mod.gain);
      g.connect(mod);
      lfo.start();
      fim = mod;
    }
    fim.connect(saida);
    fonte.start();
    partes.push({ c, fonte, filtro, g });
  }
  const suav = def.suavidade || 0.08;
  let ligadoAntes = false;
  let kAntes = -1, tAntes = -1;
  const cada = def.atualizarCada || 0.1;
  return {
    vozes: partes.length,
    // Desliga de vez (v0.18.0: troca entre sons novos e antigos).
    parar() {
      const t = ctx.currentTime;
      saida.gain.setTargetAtTime(0, t, 0.03);
      for (const p of partes) { try { p.fonte.stop(t + 0.15); } catch (e) { /* já parou */ } }
    },
    // intensidade 0..1; ligado = false silencia (pausa, tanque destruído).
    definir(intensidade, ligado, volume = 1) {
      const t = ctx.currentTime;
      const k = Math.max(0, Math.min(1, intensidade));
      if (ligado !== ligadoAntes) {
        saida.gain.setTargetAtTime(ligado ? def.volume * volume : 0, t, ligado ? (def.entrar || 0.15) : (def.soltar || 0.08));
        ligadoAntes = ligado;
      }
      if (!ligado) { kAntes = -1; return; }
      // Só reprograma quando a intensidade muda de verdade e no máximo a cada
      // "atualizarCada" segundos (cada chamada custa CPU; a suavidade cobre o resto).
      if (Math.abs(k - kAntes) < 0.03 || t - tAntes < cada) return;
      kAntes = k;
      tAntes = t;
      for (const p of partes) {
        const c = p.c;
        if (p.fonte.frequency) p.fonte.frequency.setTargetAtTime(c.freqMin + (c.freqMax - c.freqMin) * k, t, suav);
        if (p.filtro) p.filtro.frequency.setTargetAtTime(c.filtro.freqMin + (c.filtro.freqMax - c.filtro.freqMin) * k, t, suav);
        p.g.gain.setTargetAtTime(c.volumeMin + (c.volumeMax - c.volumeMin) * k, t, suav);
      }
    }
  };
}
