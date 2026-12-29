// ============================================================================
// SONS DO JOGO — liga o motor de áudio às fichas e ao que acontece na partida:
// volumes do jogador (salvos no navegador), liberação do som por gesto,
// efeitos com posição, motor contínuo do tanque e nível da música.
// Os volumes são guardados por quem cria os sons (opcoes.volumes = { ler, gravar };
// no jogo: o progresso salvo, src/game/progresso-jogo.js).
// ============================================================================
import { criarMixer } from '../engine/audio/mixer.js';
import { criarEfeitos } from '../engine/audio/efeitos.js';
import { criarTocador } from '../engine/audio/musica.js';
import { criarFalas } from '../engine/audio/falas.js';
import { criarTocadorArquivos } from '../engine/audio/arquivos.js';

// Substituto silencioso (testes e partidas sem áudio).
export const sonsMudos = {
  silenciar() {}, tocar() {}, interface() {}, motor() {}, sonsNovos() {}, adiantarMusica() {}, carregarFala() {}, falar() { return { terminou: true, comSom: false, parar() {} }; }, pararFalas() {}, calarEfeitos() {}, testar() {}, estadoTeste: 'nao', continuo() {}, nivelMusica() {}, faixaMusica() {}, definirMeio() {}, definirOuvinte() {}, liberar() {}, conferir() {}, religar() { return 'direta'; },
  volume() { return 0; }, mudarVolume() {}, alternarMudo() {}, get somBloqueado() { return false; }
};

function lerVolumes(padrao, guarda) {
  const v = { musica: padrao.musica, efeitos: padrao.efeitos, vozes: padrao.vozes };
  try {
    const s = guarda ? guarda.ler() : null;
    for (const k of ['musica', 'efeitos', 'vozes']) {
      if (s && Number.isInteger(s[k]) && s[k] >= 0 && s[k] <= 10) v[k] = s[k];
    }
  } catch (e) { /* valor estragado: usa os padrões da ficha */ }
  return v;
}

// audio = fichas.audio. opcoes.contexto/offline/relogio/semRelogio/nivelInicial: para medições offline.
export function criarSons(audio, opcoes = {}) {
  const cfg = audio.volumes;
  // v0.18.0: a mistura (grupos, vozes, limitador) entra no mixer; sons em arquivo em audio.arquivos.
  const mistura = audio.mistura || null;
  const mixer = criarMixer(mistura ? { ...cfg, mistura } : cfg, { ...opcoes, saida: cfg.saidas.includes(opcoes.saida) ? opcoes.saida : cfg.saidas[0] });
  let efeitos = null, musica = null, motor = null, idMotor = null;
  let novos = mistura ? mistura.sonsNovos !== false : false;   // chave "Sons antigos" do laboratório desliga
  const aoFalhar = (id, motivo) => { console.warn('Som em arquivo não carregou (' + id + '): ' + motivo + ' — tocando o sintetizado.'); };
  let continuos = Object.create(null);
  const guarda = opcoes.volumes || null;
  const salvarVolumes = (v) => { if (guarda) { try { guarda.gravar(v); } catch (e) { /* não salvou */ } } };
  const vol = lerVolumes(cfg, guarda);
  const antesDoMudo = { musica: vol.musica || cfg.musica, efeitos: vol.efeitos || cfg.efeitos, vozes: vol.vozes || cfg.vozes };
  const falas = criarFalas(mixer, cfg.falas, opcoes.aoErro);
  let ouvinteX = 0, meiaLargura = 0;
  let nivelPedido = opcoes.nivelInicial || 'calmo';
  let faixaPedida = opcoes.faixaInicial || audio.musica.faixaInicial, reservaPedida = null;
  let teste = { n: 0, estado: 'nao' };   // "Testar som": ver testar()
  const cacheArquivos = Object.create(null);   // efeitos em arquivo já decodificados (sobrevivem ao "Testar som")

  const ganho = (v) => Math.pow(v / 10, cfg.curvaVolume);

  function aplicarVolumes() {
    mixer.definirVolume('musica', ganho(vol.musica));
    mixer.definirVolume('efeitos', ganho(vol.efeitos));
    mixer.definirVolume('vozes', ganho(vol.vozes));
  }

  // Quando o navegador libera o som: prepara efeitos e começa a música.
  mixer.aoLiberar(() => {
    if (!efeitos) {
      efeitos = criarEfeitos(mixer, audio.efeitos, cfg, opcoes.semArquivos ? null : audio.arquivos, { aoFalhar, base: opcoes.base, cache: cacheArquivos });
      efeitos.usarArquivos(novos);
      const sint = criarTocador(mixer, audio.musica, { semRelogio: opcoes.semRelogio });
      musica = mistura && !opcoes.semArquivos ? criarTocadorArquivos(mixer, audio.arquivos, mistura, sint, { aoFalhar, base: opcoes.base }) : sint;
      if (musica.usarArquivos) musica.usarArquivos(novos);
      aplicarVolumes();
      musica.definirNivel(nivelPedido);
      musica.tocar(faixaPedida, reservaPedida);
      // v0.18.1: a música primeiro; depois os efeitos. Com "prepararDepois" (perfil leve), os
      // sintetizados de reserva só são gerados quando os arquivos terminam.
      const ef = efeitos, primeira = mistura && mistura.prepararDepois && musica.primeira;
      const arqs = opcoes.semArquivos ? Promise.resolve() : primeira ? primeira.then(() => ef.carregarArquivos()) : ef.carregarArquivos();
      if (!opcoes.semPreGerar) { if (mistura && mistura.prepararDepois) arqs.then(() => ef.preparar()); else ef.preparar(); }
    }
  });

  // O mixer vai trocar de AudioContext: solta tudo o que pertence ao antigo. A aoLiberar
  // acima monta de novo quando o novo ligar.
  mixer.aoRefazer(() => {
    if (musica) musica.parar();
    falas.pararTudo();
    efeitos = musica = motor = null; idMotor = null;
    continuos = Object.create(null);
  });

  // Qualquer clique, toque ou tecla tenta liberar o som.
  if (!opcoes.contexto) {
    const porClique = () => mixer.liberar('clique');
    const porTecla = () => mixer.liberar('tecla');
    window.addEventListener('pointerdown', porClique, true);
    window.addEventListener('click', porClique, true);
    window.addEventListener('touchend', porClique, true);
    window.addEventListener('keydown', porTecla, true);
  }

  return {
    mixer,
    get efeitos() { return efeitos; },
    get musica() { return musica; },
    liberar: (de) => mixer.liberar(de),
    silenciar: (sim) => mixer.silenciar(sim),   // celular fora do jogo (v0.40.0)
    conferir: (agoraMs) => mixer.conferirRelogio(agoraMs),
    // Som do zero, dentro do gesto. outraSaida = passa para o próximo caminho de cfg.saidas.
    // Toca um efeito de confirmação quando ligar. Devolve o caminho em uso.
    religar(de, outraSaida) {
      const l = cfg.saidas, s = outraSaida ? l[(l.indexOf(mixer.saida) + 1) % l.length] : mixer.saida;
      teste = { n: teste.n + 1, estado: 'nao' };   // um teste em andamento não fala por cima
      mixer.refazer(de, s);
      setTimeout(() => this.interface('testeSom'), 250);
      return s;
    },
    // "Testar som" (chame dentro do clique ou botão): o som nasce de novo e toca um efeito e uma
    // fala curta. fala = { mp3: url, ... }. Se o navegador não deixar, estadoTeste = 'bloqueado'.
    testar(de, fala) {
      const n = teste.n + 1, c = cfg.teste, ini = performance.now();
      teste = { n, estado: 'testando' };
      mixer.refazer(de);
      const ver = () => {
        if (teste.n !== n) return;             // apertaram de novo: vale o teste mais novo
        if (!mixer.ativo()) {
          if (performance.now() - ini < c.espera * 1000) setTimeout(ver, 50);
          else teste.estado = 'bloqueado';
          return;
        }
        teste.estado = 'ok';
        falas.carregar(fala);
        this.interface('testeSom');
        setTimeout(() => { if (teste.n === n) falas.tocar(fala, c.ate); }, c.atrasoFala * 1000);
      };
      setTimeout(ver, 50);
    },
    // 'nao' (nunca ligou), 'testando', 'ok' (ligado) ou 'bloqueado' (o navegador recusou)
    get estadoTeste() { return teste.estado === 'testando' ? 'testando' : mixer.ativo() ? 'ok' : teste.estado === 'bloqueado' ? 'bloqueado' : 'nao'; },

    // Toca o efeito "id"; com x, o som tem posição no mapa.
    tocar(id, x) {
      if (!efeitos || !id) return;
      if (x === undefined) efeitos.tocar(id);
      else efeitos.tocar(id, { x, ouvinteX, meiaLargura });
    },
    definirMeio: (m) => mixer.definirMeio(m),   // v0.55.0: som debaixo d'água
    interface(evento) { this.tocar(cfg.sonsInterface[evento]); },

    // Falas da história (canal "vozes"; a música baixa enquanto alguém fala).
    carregarFala: (url) => falas.carregar(url),
    falar: (url) => falas.tocar(url),
    pararFalas: () => falas.pararTudo(),
    calarEfeitos: () => mixer.calarEfeitos(),   // fim de um filme: nada dele segue tocando
    get ultimaFala() { return falas.ultimo; },
    definirOuvinte(x, meia) { ouvinteX = x; meiaLargura = meia; },

    // Motor contínuo: id da ficha do veículo, intensidade 0..1, ligado sim/não, volume 0..1 (filmes).
    motor(id, intensidade, ligado, volume) {
      if (!efeitos) return;
      if (id !== idMotor) { if (motor) motor.definir(0, false); motor = id ? efeitos.continuo(id) : null; idMotor = id; }
      if (motor) motor.definir(intensidade, ligado, volume);
    },

    // Outros sons contínuos (ex.: rotor do helicóptero). "chave" separa cada um;
    // os nós são criados uma vez e reaproveitados (ligado = false só abaixa o volume).
    continuo(chave, id, intensidade, ligado) {
      if (!efeitos || !id) return;
      let c = continuos[chave];
      if (!c || c.id !== id) {
        if (!ligado) return;
        const som = efeitos.continuo(id);
        if (!som) return;
        c = continuos[chave] = { id, som };
      }
      c.som.definir(intensidade, ligado);
    },

    nivelMusica(nome) {
      nivelPedido = nome;
      if (musica) musica.definirNivel(nome);
    },
    // Faixa de data/audio/musica.js (faixas). A mesma faixa não reinicia.
    // reserva (v0.18.0): faixa sintetizada a tocar se "id" não tiver arquivo (ex.: 'chefe').
    // jaEntra (v0.34.0): no filme não há vinheta antes da faixa de vitória, então ela não espera.
    faixaMusica(id, reserva, jaEntra) {
      faixaPedida = id; reservaPedida = reserva || null;
      if (musica) musica.tocar(id, reserva, jaEntra);
    },
    // Baixa já os bytes de uma faixa em arquivo (ex.: a do chefão), sem decodificar.
    adiantarMusica(id) { if (musica && musica.adiantar) musica.adiantar(id); },
    // Sons novos (arquivos) ligados ou não — chave "Sons antigos" do laboratório.
    sonsNovos(sim) {
      sim = !!sim;
      if (sim === novos) return;
      novos = sim;
      if (efeitos) efeitos.usarArquivos(sim);
      if (musica && musica.usarArquivos) musica.usarArquivos(sim);
      if (motor && motor.parar) motor.parar();     // o motor nasce de novo no próximo quadro
      for (const k in continuos) if (continuos[k].som.parar) continuos[k].som.parar();
      motor = null; idMotor = null; continuos = Object.create(null);
    },
    get usandoSonsNovos() { return novos; },

    // ---- volumes (0 a 10) ----
    volume(canal) { return vol[canal]; },
    mudarVolume(canal, delta) {
      const v = Math.max(0, Math.min(10, vol[canal] + delta));
      if (v === vol[canal]) return false;
      vol[canal] = v;
      if (v > 0) antesDoMudo[canal] = v;
      aplicarVolumes();
      salvarVolumes(vol);
      return true;
    },
    alternarMudo(canal) {
      vol[canal] = vol[canal] > 0 ? 0 : (antesDoMudo[canal] || cfg[canal]);
      aplicarVolumes();
      salvarVolumes(vol);
    },

    // Som ainda bloqueado pelo navegador (e o jogador não desligou tudo).
    get somBloqueado() {
      return mixer.suportado && !mixer.ativo() && (vol.musica > 0 || vol.efeitos > 0 || vol.vozes > 0);
    }
  };
}
