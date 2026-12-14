// ============================================================================
// FALAS (motor) — toca arquivos de voz (as falas da história) no canal "vozes"
// do mixer e baixa a música enquanto alguém fala (ducking), voltando depois.
// Os arquivos são baixados cedo (carregar) e decodificados quando o som já está
// liberado pelo navegador. Os números vêm de data/audio/volumes.js (falas).
// ============================================================================

// mixer = src/engine/audio/mixer.js; cfg = { abafarMusica, rampaAbaixar, rampaVoltar }
export function criarFalas(mixer, cfg) {
  const bytes = new Map();        // url -> Promise<ArrayBuffer | null>
  const prontos = new Map();      // url -> AudioBuffer
  const decodificando = new Map();
  const tocando = new Set();

  function carregar(url) {
    if (!url) return;
    baixar(url);
    if (mixer.ativo()) decodificar(url);
  }

  function baixar(url) {
    if (!bytes.has(url)) {
      bytes.set(url, fetch(url).then((r) => (r.ok ? r.arrayBuffer() : null)).catch(() => {
        console.warn('Fala não carregou: ' + url);
        return null;
      }));
    }
  }

  function decodificar(url) {
    if (prontos.has(url)) return Promise.resolve(prontos.get(url));
    if (decodificando.has(url)) return decodificando.get(url);
    baixar(url);
    const p = bytes.get(url).then((b) => {
      if (!b || !mixer.ctx) return null;
      // decodeAudioData "consome" o ArrayBuffer: decodifica uma cópia
      return mixer.ctx.decodeAudioData(b.slice(0)).then((buf) => { prontos.set(url, buf); return buf; });
    }).catch(() => { console.warn('Fala não decodificou: ' + url); return null; });
    decodificando.set(url, p);
    return p;
  }

  function abafar() {
    if (tocando.size) mixer.abafarMusica(cfg.abafarMusica, cfg.rampaAbaixar);
    else mixer.abafarMusica(1, cfg.rampaVoltar);
  }

  // Toca a fala. Devolve { terminou, comSom, parar() }. Sem som liberado, nada toca
  // (comSom = false) e quem chamou segue pelo tempo da ficha.
  function tocar(url) {
    const h = { terminou: false, comSom: false, parado: false, fonte: null };
    h.parar = () => {
      h.parado = true;
      if (h.fonte) { try { h.fonte.stop(); } catch (e) { /* já parou */ } }
      fim();
    };
    const fim = () => {
      h.terminou = true;
      if (tocando.delete(h)) abafar();
    };
    if (!url || !mixer.ativo()) { h.terminou = true; return h; }
    h.comSom = true;
    decodificar(url).then((buf) => {
      if (!buf || h.parado) { fim(); return; }
      const ctx = mixer.ctx, f = ctx.createBufferSource();
      f.buffer = buf;
      f.connect(mixer.saidaVozes);
      f.onended = fim;
      h.fonte = f;
      tocando.add(h);
      abafar();
      f.start();
    });
    return h;
  }

  // Corta todas as falas (ex.: pular a cena).
  function pararTudo() { for (const h of [...tocando]) h.parar(); }

  return { carregar, tocar, pararTudo, get falando() { return tocando.size > 0; } };
}
