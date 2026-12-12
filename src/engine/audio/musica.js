// ============================================================================
// MÚSICA (motor) — sequenciador que gera a música em tempo real a partir da
// ficha data/audio/musica.js: andamento, escala, sequência de acordes,
// instrumentos (sintetizados) e camadas com padrões de 'x'.
// A intensidade muda trocando o volume de cada camada ("níveis") com rampas
// suaves, opcionalmente esperando o próximo compasso.
// As notas são agendadas um pouco à frente (antecedencia) no relógio do
// AudioContext, então o ritmo não depende da taxa de quadros do jogo.
// ============================================================================
import { tocarCamadas } from './sintetizador.js';

const midiParaHz = (m) => 440 * Math.pow(2, (m - 69) / 12);

export function criarMusica(mixer, ficha) {
  const dPasso = 60 / ficha.bpm / 4;                  // semicolcheia
  const dCompasso = dPasso * ficha.passosPorCompasso;
  const nomes = Object.keys(ficha.camadas);
  const camadas = {};
  let filtro = null;
  let passo = 0, tProx = 0, t0 = 0;
  let nivel = null, tTroca = -1e9;
  let timer = null;
  let notas = 0;

  // Pré-calcula, para cada posição do padrão, o volume do toque e qual toque é (ordem).
  for (const nome of nomes) {
    const c = ficha.camadas[nome];
    const toques = [];
    let k = 0;
    for (const ch of c.padrao) {
      if (ch === 'X') toques.push({ vol: 1, ordem: k++ });
      else if (ch === 'x') toques.push({ vol: c.volumeFraco === undefined ? 0.65 : c.volumeFraco, ordem: k++ });
      else toques.push(null);
    }
    camadas[nome] = { c, toques, inst: ficha.instrumentos[c.instrumento], ganho: null, alvo: 0, zerouEm: -1e9 };
  }

  function montar() {
    const ctx = mixer.ctx;
    if (!ctx || filtro) return !!filtro;
    filtro = ctx.createBiquadFilter();
    filtro.type = 'lowpass';
    filtro.Q.value = 0.7;
    filtro.frequency.value = 20000;
    filtro.connect(mixer.saidaMusica);
    for (const nome of nomes) {
      const g = ctx.createGain();
      g.gain.value = 0;
      g.connect(filtro);
      camadas[nome].ganho = g;
    }
    return true;
  }

  // Nota MIDI do n-ésimo tom do acorde do grau "grau" da escala.
  function notaDoAcorde(grau, indice, oitava) {
    const e = ficha.escala;
    const s = grau + indice * 2;
    const semitom = e[((s % e.length) + e.length) % e.length] + 12 * Math.floor(s / e.length);
    return ficha.tonica + semitom + 12 * (oitava || 0);
  }

  function agendarPasso(t) {
    const compasso = Math.floor(passo / ficha.passosPorCompasso);
    const grau = ficha.progressao[compasso % ficha.progressao.length];
    for (const nome of nomes) {
      const L = camadas[nome];
      // Camada muda e já silenciada: não agenda nada (economiza CPU).
      if (L.alvo <= 0 && t > L.zerouEm + ficha.transicao.tempo + 0.5) continue;
      const toque = L.toques[passo % L.toques.length];
      if (!toque) continue;
      const c = L.c;
      const dur = (c.passos || 1) * dPasso;
      if (c.acorde) {
        for (let i = 0; i < (c.tonsAcorde || 3); i++) {
          notas += tocarCamadas(mixer, L.inst.camadas, {
            quando: t, nota: midiParaHz(notaDoAcorde(grau, i, c.oitava)), duracaoNota: dur,
            volume: toque.vol * (c.volume === undefined ? 1 : c.volume), destino: L.ganho, canal: 'musica'
          });
        }
      } else {
        let nota;
        if (c.notas) nota = midiParaHz(notaDoAcorde(grau, c.notas[toque.ordem % c.notas.length], c.oitava));
        notas += tocarCamadas(mixer, L.inst.camadas, {
          quando: t, nota, duracaoNota: dur,
          volume: toque.vol * (c.volume === undefined ? 1 : c.volume), destino: L.ganho, canal: 'musica'
        });
      }
    }
  }

  // Agenda todas as notas até o instante tFim (relógio do AudioContext).
  function agendarAte(tFim) {
    while (tProx < tFim) {
      agendarPasso(tProx);
      tProx += dPasso;
      passo++;
    }
  }

  function tique() {
    if (!mixer.ativo() || !montar()) return;
    const agora = mixer.agora();
    if (tProx < agora) {               // atrasou (aba escondida): pula os passos perdidos
      const n = Math.ceil((agora - tProx) / dPasso);
      passo += n;
      tProx += n * dPasso;
    }
    agendarAte(agora + ficha.antecedencia);
  }

  // Começa a tocar (chamar quando o som for liberado). semRelogio: para testes offline.
  let iniciado = false;
  function iniciar(semRelogio) {
    if (iniciado || !montar()) return;
    iniciado = true;
    t0 = tProx = mixer.agora() + 0.1;
    passo = 0;
    if (nivel) aplicarNivel(nivel, true);
    if (!semRelogio && !timer) timer = setInterval(tique, ficha.intervaloAgendamento * 1000);
  }

  function aplicarNivel(nome, imediato) {
    const N = ficha.niveis[nome];
    if (!N || !filtro) return;
    const ctx = mixer.ctx;
    const agora = mixer.agora();
    const tr = ficha.transicao;
    let ini = agora;
    if (!imediato && tr.esperarCompasso && !N.imediato) {
      ini = t0 + Math.ceil((agora - t0) / dCompasso) * dCompasso;
      if (ini - agora > dCompasso) ini = agora;
    }
    const tc = (imediato ? 0.05 : (N.imediato ? 0.3 : tr.tempo)) / 3; // setTarget chega a ~95% em 3 constantes
    for (const nomeC of nomes) {
      const L = camadas[nomeC];
      const alvo = N.volumes[nomeC] || 0;
      if (alvo <= 0 && L.alvo > 0) L.zerouEm = ini;
      L.alvo = alvo;
      const g = L.ganho.gain;
      g.cancelScheduledValues(agora);
      g.setValueAtTime(g.value, agora);
      g.setTargetAtTime(alvo, ini, tc);
    }
    const f = filtro.frequency;
    f.cancelScheduledValues(agora);
    f.setValueAtTime(f.value, agora);
    f.setTargetAtTime(N.filtro, ini, tc);
  }

  // Pede um nível de intensidade (nome de ficha.niveis). Chamado a cada quadro;
  // só troca de verdade quando muda, respeitando o tempo mínimo entre trocas.
  function definirNivel(nome) {
    if (nome === nivel) return;
    const agora = mixer.agora();
    const urgente = (ficha.niveis[nome] && ficha.niveis[nome].imediato) ||
      (nivel && ficha.niveis[nivel] && ficha.niveis[nivel].imediato);
    if (!urgente && nivel && agora - tTroca < ficha.transicao.tempoMinimoNivel) return;
    nivel = nome;
    tTroca = agora;
    aplicarNivel(nome, false);
  }

  return {
    iniciar, tique, agendarAte, definirNivel,
    get nivel() { return nivel; },
    get notas() { return notas; },
    volumeCamada(nome) { const L = camadas[nome]; return L && L.ganho ? L.ganho.gain.value : 0; },
    parar() { if (timer) clearInterval(timer); timer = null; }
  };
}
