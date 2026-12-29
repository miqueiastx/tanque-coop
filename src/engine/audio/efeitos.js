// ============================================================================
// EFEITOS SONOROS (motor) — toca um efeito pelo id da ficha (data/audio/efeitos.js),
// aplicando as regras de cada efeito:
//   variacao: { tom (semitons), volume (fração) } -> cada repetição soa um pouco diferente
//   intervaloMinimo: segundos mínimos entre duas repetições do mesmo efeito
//   maxSimultaneos: quantas cópias do mesmo efeito podem soar juntas
//   prioridade: 1 (baixa) a 3 (alta) -> quem pode ser cortado quando faltam vozes
// E, se o som tem posição no mapa, abaixa o volume com a distância e põe no
// lado certo (esquerda/direita) — números em data/audio/volumes.js (posicional).
// v0.18.0: se o efeito tem ARQUIVO (data/audio/arquivos.js) e os sons novos estão
// ligados, toca o arquivo (pulando o atraso do MP3), no grupo e com a variação de
// data/audio/mistura.js. Arquivo que ainda não carregou ou falhou: toca o sintetizado.
// ============================================================================
import { tocarCamadas, criarContinuo } from './sintetizador.js';
import { criarContinuoArquivo, decodificarArquivo } from './arquivos.js';
import { criarMixer } from './mixer.js';
import { ocuparVez } from '../vez.js';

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

// arquivos = data/audio/arquivos.js (ou null); opcoes.base = endereço da pasta do jogo.
export function criarEfeitos(mixer, fichas, cfg, arquivos, opcoes = {}) {
  const buffers = Object.create(null);  // id -> AudioBuffer pré-gerado
  const mistura = mixer.mistura;
  const grupoDe = Object.create(null);  // id -> grupo da mistura
  if (mistura) for (const g in mistura.grupos) for (const id of mistura.grupos[g]) grupoDe[id] = g;
  const arq = (arquivos && arquivos.efeitos) || {};
  const atrasoMp3 = (arquivos && arquivos.atrasoMp3) || 0;
  // id -> AudioBuffer do arquivo. opcoes.cache: guardado fora, sobrevive ao "Testar som"
  // (o AudioBuffer serve em qualquer AudioContext): não baixa nem decodifica de novo.
  const bufArq = opcoes.cache || Object.create(null);
  const falhas = Object.create(null);   // id -> motivo
  let usarArquivos = !mistura || mistura.sonsNovos !== false;
  let carregando = null, tempoArquivos = 0, bytesArquivos = 0;
  const contagemArquivo = Object.create(null);
  const grupo = (id) => (mistura ? grupoDe[id] || 'tiros' : 'efeitos');
  const prioridadeDe = (id, def) => (mistura ? (mistura.vozes.prioridade[grupo(id)] || 1) * 10 : 0) + ((def && def.prioridade) || 1);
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
    const reserva = def.arquivoDe;   // v0.27.0: sem arquivo próprio, usa o de outro efeito (depois a pessoa pode escolher um só dele)
    const ba = usarArquivos ? bufArq[id] || bufArq[reserva] || null : null;
    const grp = grupo(id);
    let maxSim = def.maxSimultaneos;
    if (ba && mistura) maxSim = Math.min(maxSim || mistura.vozes.porEvento, mistura.vozes.porEvento);
    if (maxSim && lista.length >= maxSim) return false;

    let volume, fatorTom = 1;
    if (ba) {
      // Arquivo: volume do grupo para arquivos e variação da mistura (tom em semitons, volume em dB).
      volume = mistura ? (mistura.nivelArquivos[grp] === undefined ? 1 : mistura.nivelArquivos[grp]) : 1;
      const aj = mistura && mistura.ajusteArquivo && mistura.ajusteArquivo[bufArq[id] ? id : reserva];
      if (aj) volume *= Math.pow(10, aj / 20);
      const v = mistura && mistura.variacao[grp];
      if (v) {
        if (v.tom) fatorTom = Math.pow(2, ((Math.random() * 2 - 1) * v.tom) / 12);
        if (v.volumeDb) volume *= Math.pow(10, ((Math.random() * 2 - 1) * v.volumeDb) / 20);
      }
    } else {
      volume = def.volume === undefined ? 1 : def.volume;
      const v = def.variacao;
      if (v) {
        if (v.tom) fatorTom = Math.pow(2, ((Math.random() * 2 - 1) * v.tom) / 12);
        if (v.volume) volume *= 1 + (Math.random() * 2 - 1) * v.volume;
      }
    }
    if (op && op.volume !== undefined) volume *= op.volume;
    const destino = mixer.grupo ? mixer.grupo(grp) : mixer.saidaEfeitos;
    const prio = prioridadeDe(id, def);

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

    const buf = ba || buffers[id];
    const pulo = ba ? atrasoMp3 : 0;   // arquivo: pula o silêncio do começo do MP3
    let durReal;
    if (buf) {
      // Caminho rápido: toca o buffer (arquivo ou pré-gerado): 1 voz, 1 nó novo.
      if (!mixer.reservar(1, prio, grp)) return false;
      const ctx = mixer.ctx;
      const ini = Math.max(t, ctx.currentTime);
      durReal = Math.max(0.01, buf.duration - pulo) / fatorTom;
      const k = mixer.canalSimples(destino, pan !== 0);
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
      fonte.start(ini, pulo);
      fonte.onended = () => { try { fonte.disconnect(); } catch (e) { /* já desconectada */ } };
      mixer.registrar({
        fim: ini + durReal + 0.02, prioridade: prio, canal: grp,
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
        destino, prioridade: prio, canal: grp
      });
      if (!n) return false;
      durReal = duracaoDoSom(def.camadas);
    }
    ultimo[id] = t;
    lista.push(t + durReal);
    disparos++;
    contagem[id] = (contagem[id] || 0) + 1;
    if (ba) contagemArquivo[id] = (contagemArquivo[id] || 0) + 1;
    const ab = mistura && mistura.abafarMusica && mistura.abafarMusica[id];
    if (ab && mixer.abafarPorEvento) mixer.abafarPorEvento(ab);
    return true;
  }

  function continuo(id) {
    const def = fichas[id];
    if (!def || !def.continuo || !mixer.ctx) return null;
    const destino = mixer.grupo ? mixer.grupo(grupo(id)) : mixer.saidaEfeitos;
    const ba = usarArquivos ? bufArq[id] : null;
    if (ba && arq[id] && arq[id].laco) {
      const nivel = mistura ? (mistura.nivelArquivos[grupo(id)] === undefined ? 1 : mistura.nivelArquivos[grupo(id)]) : 1;
      return criarContinuoArquivo(mixer, def, ba, { ...arq[id].laco, atraso: arq[id].atraso ?? atrasoMp3, nivel, destino });
    }
    return criarContinuo(mixer, def, destino);
  }

  // Carrega os arquivos dos efeitos (assíncrono; até terminar, cada um toca o sintetizado).
  // Decodifica na taxa da mistura (taxaEfeitos), menos memória que na taxa do console.
  function carregarArquivos() {
    if (carregando) return carregando;
    const ids = Object.keys(arq).filter((id) => fichas[id] && !bufArq[id]);
    if (!ids.length || !mixer.ctx) return (carregando = Promise.resolve(0));
    const ini = performance.now();
    const base = opcoes.base || (typeof document !== 'undefined' ? document.baseURI : '');
    // (perfil leve: um arquivo por vez, sem disputar com os desenhos — engine/vez.js)
    carregando = Promise.all(ids.map((id) => ocuparVez(() => decodificarArquivo(new URL(arquivos.pasta + arq[id].arquivo, base).href, arq[id].canais || 1, null, mistura && mistura.taxaEfeitos))
      .then((r) => { bufArq[id] = r.buf; bytesArquivos += r.bytes; },
        (e) => { falhas[id] = String((e && e.message) || e); if (opcoes.aoFalhar) opcoes.aoFalhar(id, falhas[id]); })))
      .then(() => { tempoArquivos = performance.now() - ini; return Object.keys(bufArq).length; });
    return carregando;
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

  return { tocar, continuo, preparar, carregarArquivos,
    // Liga/desliga os sons novos (chave do laboratório). Os arquivos continuam carregados.
    usarArquivos(sim) { usarArquivos = !!sim; },
    get usandoArquivos() { return usarArquivos; },
    get arquivosCarregados() { return Object.keys(bufArq); },
    bufferArquivo(id) { return bufArq[id] || null; },
    get falhasArquivos() { return falhas; },
    get tempoArquivos() { return tempoArquivos; },
    get bytesArquivos() { return bytesArquivos; },
    // Memória dos arquivos decodificados (bytes: amostras x canais x 4).
    get memoriaArquivos() { let m = 0; for (const k in bufArq) m += bufArq[k].length * bufArq[k].numberOfChannels * 4; return m; },
    get contagemArquivo() { return contagemArquivo; },
    get tempoPreparo() { return tempoPreparo; },
    get preGerados() { return Object.keys(buffers).length; }, get disparos() { return disparos; }, get contagem() { return contagem; } };
}
