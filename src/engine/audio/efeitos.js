// ============================================================================
// EFEITOS SONOROS (motor) — toca um efeito pelo id da ficha (data/audio/efeitos.js),
// aplicando as regras de cada efeito:
//   variacao: { tom (semitons), volume (fração) } -> cada repetição soa um pouco diferente
//   intervaloMinimo: segundos mínimos entre duas repetições do mesmo efeito
//   maxSimultaneos: quantas cópias do mesmo efeito podem soar juntas
//   prioridade: 1 (baixa) a 3 (alta) -> quem pode ser cortado quando faltam vozes
// E, se o som tem posição no mapa, abaixa o volume com a distância e põe no
// lado certo (esquerda/direita) — números em data/audio/volumes.js (posicional).
// ============================================================================
import { tocarCamadas, criarContinuo } from './sintetizador.js';
import { criarMixer } from './mixer.js';

export function duracaoDoSom(camadas) {
  let d = 0;
  for (const c of camadas) d = Math.max(d, (c.atraso || 0) + (c.ataque || 0.005) + c.duracao + (c.soltar || 0));
  return d;
}

// Gera o som de um efeito uma vez, num buffer (OfflineAudioContext), usando o
// mesmo sintetizador. Tocar depois custa 1 nó em vez de um por camada.
function preGerar(ctxVivo, def, cfg) {
  const C = window.OfflineAudioContext || window.webkitOfflineAudioContext;
  const taxa = ctxVivo.sampleRate;
  const dur = duracaoDoSom(def.camadas) + 0.05;
  const off = new C(1, Math.ceil(taxa * dur), taxa);
  const m = criarMixer({ ...cfg, maxVozes: 999, maxVozesMusica: 999 }, { contexto: off, offline: true, relogio: () => 0 });
  tocarCamadas(m, def.camadas, { quando: 0, destino: off.destination, canal: 'efeitos', prioridade: 1 });
  return off.startRendering();
}

export function criarEfeitos(mixer, fichas, cfg) {
  const buffers = Object.create(null);  // id -> AudioBuffer pré-gerado
  let preparado = null;
  const ultimo = Object.create(null);
  const tocando = Object.create(null);  // id -> lista de horários de término
  let disparos = 0;
  const contagem = Object.create(null); // id -> vezes que tocou (para testes)

  // op: { x, ouvinteX, meiaLargura, volume, quando }
  function tocar(id, op) {
    if (!id || !mixer.ativo()) return false;
    const def = fichas[id];
    if (!def || def.continuo) return false;
    const t = op && op.quando !== undefined ? op.quando : mixer.agora();
    if (def.intervaloMinimo && ultimo[id] !== undefined && t - ultimo[id] < def.intervaloMinimo) return false;
    const lista = tocando[id] || (tocando[id] = []);
    for (let i = lista.length - 1; i >= 0; i--) if (lista[i] <= t) lista.splice(i, 1);
    if (def.maxSimultaneos && lista.length >= def.maxSimultaneos) return false;

    let volume = def.volume === undefined ? 1 : def.volume;
    let fatorTom = 1;
    const v = def.variacao;
    if (v) {
      if (v.tom) fatorTom = Math.pow(2, ((Math.random() * 2 - 1) * v.tom) / 12);
      if (v.volume) volume *= 1 + (Math.random() * 2 - 1) * v.volume;
    }
    if (op && op.volume !== undefined) volume *= op.volume;

    let pan = 0;
    if (op && op.x !== undefined && op.ouvinteX !== undefined) {
      const p = cfg.posicional;
      const dx = op.x - op.ouvinteX;
      const dist = Math.abs(dx);
      if (dist > p.distanciaInicio) {
        const k = Math.min(1, (dist - p.distanciaInicio) / (p.distanciaFim - p.distanciaInicio));
        volume *= 1 - k * (1 - p.volumeMinimo);
      }
      if (op.meiaLargura) pan = Math.max(-1, Math.min(1, dx / op.meiaLargura)) * p.estereo;
    }

    const buf = buffers[id];
    let durReal;
    if (buf) {
      // Caminho rápido: toca o buffer pré-gerado (1 voz, 1 nó novo).
      if (!mixer.reservar(1, def.prioridade || 1, 'efeitos')) return false;
      const ctx = mixer.ctx;
      const ini = Math.max(t, ctx.currentTime);
      durReal = buf.duration / fatorTom;
      const k = mixer.canalSimples(mixer.saidaEfeitos, pan !== 0);
      k.livreEm = ini + durReal + 0.03;
      const g = k.ganho.gain;
      g.cancelScheduledValues(ctx.currentTime);
      g.setValueAtTime(volume, ini);
      g.setValueAtTime(0, ini + durReal + 0.01);
      if (k.pan) { k.pan.pan.cancelScheduledValues(ctx.currentTime); k.pan.pan.setValueAtTime(pan, ini); }
      const fonte = ctx.createBufferSource();
      fonte.buffer = buf;
      fonte.playbackRate.value = fatorTom;
      fonte.connect(k.ganho);
      fonte.start(ini);
      fonte.onended = () => { try { fonte.disconnect(); } catch (e) { /* já desconectada */ } };
      mixer.registrar({
        fim: ini + durReal + 0.02, prioridade: def.prioridade || 1, canal: 'efeitos',
        parar() {
          const a = ctx.currentTime;
          try {
            g.cancelScheduledValues(a); g.setValueAtTime(g.value, a); g.linearRampToValueAtTime(0, a + 0.015);
            fonte.stop(a + 0.02); k.livreEm = a + 0.03;
          } catch (e) { /* já parou */ }
        }
      });
    } else {
      // Ainda não pré-gerado: sintetiza ao vivo (1 voz por camada).
      const n = tocarCamadas(mixer, def.camadas, {
        quando: t, volume, fatorTom, pan,
        destino: mixer.saidaEfeitos, prioridade: def.prioridade || 1, canal: 'efeitos'
      });
      if (!n) return false;
      durReal = duracaoDoSom(def.camadas);
    }
    ultimo[id] = t;
    lista.push(t + durReal);
    disparos++;
    contagem[id] = (contagem[id] || 0) + 1;
    return true;
  }

  function continuo(id) {
    const def = fichas[id];
    if (!def || !def.continuo || !mixer.ctx) return null;
    return criarContinuo(mixer, def);
  }

  // Pré-gera todos os efeitos curtos (assíncrono; até terminar, toca ao vivo).
  function preparar() {
    if (preparado) return preparado;
    const ctx = mixer.ctx;
    if (!ctx || !(window.OfflineAudioContext || window.webkitOfflineAudioContext)) return (preparado = Promise.resolve(0));
    const ini = performance.now();
    const ids = Object.keys(fichas).filter((id) => !fichas[id].continuo);
    preparado = ids.reduce((p, id) => p.then(() => preGerar(ctx, fichas[id], cfg)
      .then((b) => { buffers[id] = b; }, () => { /* falhou: esse efeito continua ao vivo */ })), Promise.resolve())
      .then(() => { tempoPreparo = performance.now() - ini; return ids.length; });
    return preparado;
  }
  let tempoPreparo = 0;

  return { tocar, continuo, preparar, get tempoPreparo() { return tempoPreparo; },
    get preGerados() { return Object.keys(buffers).length; }, get disparos() { return disparos; }, get contagem() { return contagem; } };
}
