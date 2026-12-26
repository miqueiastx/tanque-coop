// ============================================================================
// FALAS (motor) — toca arquivos de voz (as falas da história) no canal "vozes"
// do mixer e baixa a música enquanto alguém fala (ducking), voltando depois.
// Cada fala vem em mais de um formato (ex.: { mp3: url, m4a: url }, na ordem de
// preferência). O motor tenta os formatos que o navegador diz tocar
// (canPlayType) e, se baixar ou decodificar falhar, passa para o próximo. Se
// nenhum der certo, avisa (aoErro) e quem chamou segue pelo tempo da ficha.
// Os números vêm de data/audio/volumes.js (falas).
// ============================================================================

const TIPOS = { mp3: 'audio/mpeg', m4a: 'audio/mp4; codecs="mp4a.40.2"', ogg: 'audio/ogg; codecs="opus"', webm: 'audio/webm; codecs="opus"', wav: 'audio/wav' };

// O navegador diz que toca este formato? ('' = não toca)
function tocavel(fmt) {
  if (typeof Audio === 'undefined') return true;
  try { return new Audio().canPlayType(TIPOS[fmt] || 'audio/' + fmt) !== ''; } catch (e) { return true; }
}

// fonte = 'url' ou { formato: url, ... } (ordem = preferência). Devolve [{ fmt, url }].
export function opcoesFala(fonte) {
  if (!fonte) return [];
  if (typeof fonte === 'string') return [{ fmt: fonte.split('.').pop(), url: fonte }];
  const todas = Object.keys(fonte).map((fmt) => ({ fmt, url: fonte[fmt] }));
  const boas = todas.filter((o) => tocavel(o.fmt));
  // os que o navegador diz não tocar ficam por último (ainda são tentados)
  return boas.concat(todas.filter((o) => !boas.includes(o)));
}

// mixer = src/engine/audio/mixer.js; cfg = { abafarMusica, rampaAbaixar, rampaVoltar }
// aoErro(mensagem): chamado quando uma fala não deu para tocar em nenhum formato.
export function criarFalas(mixer, cfg, aoErro) {
  const bytes = new Map();         // url -> Promise<ArrayBuffer>
  const prontos = new Map();       // chave -> { buf, fmt }
  const decodificando = new Map(); // chave -> Promise<{ buf, fmt } | { erro }>
  const tocando = new Set();
  const abertas = new Set();       // pedidas e não terminadas (também as que ainda estão decodificando)
  let ultimo = { estado: 'nenhuma', formato: '', erro: '' };

  const chave = (fonte) => (typeof fonte === 'string' ? fonte : JSON.stringify(fonte));

  function baixar(url) {
    if (!bytes.has(url)) {
      const p = fetch(url).then((r) => {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.arrayBuffer();
      });
      p.catch(() => bytes.delete(url)); // falhou: tenta baixar de novo da próxima vez
      bytes.set(url, p);
    }
    return bytes.get(url);
  }

  function carregar(fonte) {
    const ops = opcoesFala(fonte);
    if (!ops.length) return;
    baixar(ops[0].url).catch(() => {}); // baixa cedo só o formato preferido
    if (mixer.ativo()) decodificar(fonte);
  }

  // decodeAudioData "consome" o ArrayBuffer: decodifica uma cópia. Aceita também
  // navegadores que só respondem por callback.
  function decodificarBytes(b) {
    return new Promise((ok, falha) => {
      const p = mixer.ctx.decodeAudioData(b.slice(0), ok, (e) => falha(e || new Error('formato não suportado')));
      if (p && p.catch) p.catch(falha);
    });
  }

  function decodificar(fonte) {
    const k = chave(fonte);
    if (prontos.has(k)) return Promise.resolve(prontos.get(k));
    if (decodificando.has(k)) return decodificando.get(k);
    if (!mixer.ctx) return Promise.resolve({ erro: 'som ainda não liberado' });
    const ops = opcoesFala(fonte);
    const erros = [];
    const tentar = (i) => {
      if (i >= ops.length) {
        decodificando.delete(k); // deixa tentar de novo numa próxima vez
        return { erro: erros.join('; ') || 'sem arquivo' };
      }
      const o = ops[i];
      return baixar(o.url).then(decodificarBytes).then((buf) => {
        const r = { buf, fmt: o.fmt };
        prontos.set(k, r);
        return r;
      }, (e) => {
        erros.push(o.fmt + ': ' + ((e && (e.message || e.name)) || e));
        return tentar(i + 1);
      });
    };
    const p = tentar(0);
    decodificando.set(k, p);
    return p;
  }

  function abafar() {
    if (tocando.size) mixer.abafarMusica(cfg.abafarMusica, cfg.rampaAbaixar);
    else mixer.abafarMusica(1, cfg.rampaVoltar);
  }

  // Toca a fala (ate = só os primeiros segundos). Devolve { terminou, comSom, erro, formato, parar() }. Sem som
  // liberado, nada toca (comSom = false) e quem chamou segue pelo tempo da ficha.
  function tocar(fonte, ate) {
    const h = { terminou: false, comSom: false, parado: false, fonte: null, erro: '', formato: '' };
    const fim = () => {
      h.terminou = true; abertas.delete(h);
      if (tocando.delete(h)) abafar();
    };
    h.parar = () => {
      h.parado = true;
      if (h.fonte) { try { h.fonte.stop(); } catch (e) { /* já parou */ } }
      fim();
    };
    if (!fonte) { h.terminou = true; return h; }
    if (!mixer.ativo()) {
      h.terminou = true;
      h.erro = 'som bloqueado pelo navegador (' + mixer.estado + ')';
      ultimo = { estado: 'sem som', formato: '', erro: h.erro };
      return h;
    }
    h.comSom = true; abertas.add(h);
    ultimo = { estado: 'carregando', formato: '', erro: '' };
    decodificar(fonte).then((r) => {
      if (r.erro) {
        h.erro = r.erro;
        ultimo = { estado: 'erro', formato: '', erro: r.erro };
        const nomes = opcoesFala(fonte).map((o) => o.url.split('/').pop()).join(' / ');
        if (aoErro) aoErro('Fala não tocou: ' + nomes + ' — ' + r.erro);
        fim();
        return;
      }
      if (h.parado) { fim(); return; }
      const f = mixer.ctx.createBufferSource();
      f.buffer = r.buf;
      f.connect(mixer.saidaVozes);
      f.onended = () => { if (ultimo.estado === 'tocando') ultimo = { ...ultimo, estado: 'terminou' }; fim(); };
      h.fonte = f;
      h.formato = r.fmt;
      tocando.add(h);
      abafar();
      if (ate) f.start(0, 0, ate); else f.start();
      ultimo = { estado: 'tocando', formato: r.fmt, erro: '' };
    }).catch((e) => {
      h.erro = String(e && e.message || e);
      if (aoErro) aoErro('Fala não tocou: ' + h.erro);
      fim();
    });
    return h;
  }

  // Corta todas as falas (ex.: pular a cena).
  function pararTudo() { for (const h of [...abertas]) h.parar(); }

  return {
    carregar, tocar, pararTudo,
    get falando() { return tocando.size > 0; },
    // Diagnóstico (página de teste): estado, formato escolhido e erro da última fala.
    get ultimo() { return ultimo; }
  };
}
