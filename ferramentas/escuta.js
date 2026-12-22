// ============================================================================
// PÁGINA DE ESCUTA (lógica) — veja ferramentas/escuta.html.
// O som de hoje (sintetizado) toca pelo MESMO motor do jogo (src/engine/audio/);
// os candidatos tocam pelos mesmos canais (efeitos/música -> limitador -> master),
// então a comparação é justa. Nada aqui é usado pelo jogo.
// ============================================================================
import efeitosFichas from '../data/audio/efeitos.js';
import musicaFicha from '../data/audio/musica.js';
import volumes from '../data/audio/volumes.js';
import { criarMixer } from '../src/engine/audio/mixer.js';
import { criarEfeitos } from '../src/engine/audio/efeitos.js';
import { criarTocador } from '../src/engine/audio/musica.js';

const CHAVE = 'steel-fauna-escuta-v1';
const ESCOLHAS_PROJETO = '../sons/escolhas-audio.json';
const MANIFESTO = '../sons/candidatos/manifesto.json';
const $ = (s) => document.querySelector(s);

let man = null, eventos = [], categorias = [], catAtual = null;
let escolhas = lerEscolhas();
let foco = { ev: 0, col: 0 };
let efx = null;
const buffers = new Map();     // arquivo -> Promise<{ buf, atraso }>
const tocando = new Set();     // fontes ativas (para "Parar tudo")
let sintContinuo = null, sintTimer = null, sintMusica = null;

// ---------------------------------------------------------------- som
const mixer = criarMixer(volumes, { saida: 'direta' });
const ganho = (v) => Math.pow(v / 10, volumes.curvaVolume);
mixer.aoLiberar(() => {
  if (efx) return;
  efx = criarEfeitos(mixer, efeitosFichas, volumes);
  efx.preparar();
  mixer.definirVolume('musica', ganho(volumes.musica));
  mixer.definirVolume('efeitos', ganho(volumes.efeitos));
  avisar('Som ligado.');
});
for (const ev of ['pointerdown', 'keydown']) window.addEventListener(ev, () => mixer.liberar(ev === 'keydown' ? 'tecla' : 'clique'), true);

function ctx() { return mixer.ctx; }
function pronto() {
  if (!mixer.ativo()) { avisar('Clique em qualquer lugar da página para ligar o som (o navegador exige).'); return false; }
  return true;
}

// MP3 começa com um atraso do codificador/decodificador: pula esse pedaço ao tocar.
function carregar(c) {
  if (!buffers.has(c.arquivo)) {
    buffers.set(c.arquivo, fetch('../' + c.arquivo).then((r) => {
      if (!r.ok) throw new Error('não achei ' + c.arquivo);
      return r.arrayBuffer();
    }).then((b) => ctx().decodeAudioData(b)).then((buf) => {
      // atraso fixo medido no preparo (sons/candidatos/manifesto.json: atrasoMp3); sem ele, procura o começo do som
      if (man.atrasoMp3 !== undefined) return { buf, atraso: man.atrasoMp3 };
      const a = buf.getChannelData(0), b2 = buf.numberOfChannels > 1 ? buf.getChannelData(1) : a;
      let i = 0;
      while (i < a.length && Math.abs((a[i] + b2[i]) / 2) <= 0.001) i++;
      return { buf, atraso: Math.max(0, i / buf.sampleRate - (c.inicioSom || 0)) };
    }));
  }
  return buffers.get(c.arquivo);
}

function destino(ev) { return man.categorias[ev.categoria].contexto.musica ? mixer.saidaMusica : mixer.saidaEfeitos; }

// Toca um candidato. op: quando (s a partir de agora), taxa, db, laco, comecarEm (s do som), durar (s)
async function tocarCand(ev, c, op = {}) {
  if (!pronto()) return null;
  let d;
  try { d = await carregar(c); } catch (e) { avisar(e.message); return null; }
  const C = ctx();
  const fonte = C.createBufferSource();
  fonte.buffer = d.buf;
  fonte.playbackRate.value = op.taxa || 1;
  const g = C.createGain();
  g.gain.value = Math.pow(10, (op.db || 0) / 20);
  fonte.connect(g); g.connect(destino(ev));
  let ini = d.atraso;
  if (op.laco) {
    fonte.loop = true;
    if (c.laco && c.laco.fim !== undefined) { fonte.loopStart = d.atraso + c.laco.inicio; fonte.loopEnd = d.atraso + c.laco.fim; }
    else if (c.laco && c.laco.amostras) { fonte.loopStart = d.atraso; fonte.loopEnd = d.atraso + c.laco.amostras / 44100; }
  }
  if (op.comecarEm !== undefined) ini = d.atraso + op.comecarEm;
  const t = C.currentTime + (op.quando || 0) + 0.02;
  fonte.start(t, Math.max(0, ini));
  if (op.durar) {
    g.gain.setValueAtTime(g.gain.value, t + op.durar);
    g.gain.linearRampToValueAtTime(0, t + op.durar + 0.3);
    fonte.stop(t + op.durar + 0.35);
  }
  tocando.add(fonte);
  fonte.onended = () => tocando.delete(fonte);
  return { fonte, g, t };
}

function pararTudo() {
  for (const f of tocando) { try { f.stop(); } catch (e) { /* já parou */ } }
  tocando.clear();
  if (sintTimer) { clearInterval(sintTimer); sintTimer = null; }
  if (sintContinuo) { sintContinuo.definir(0, false); sintContinuo = null; }
  if (sintMusica) { sintMusica.parar(); sintMusica = null; }
  document.querySelectorAll('.tocando').forEach((b) => b.classList.remove('tocando'));
}

const sorteio = (amp) => (Math.random() * 2 - 1) * amp;

async function ouvir(ev, c, botao) {
  pararTudo();
  marcar(botao);
  const cx = man.categorias[ev.categoria].contexto;
  if (cx.musica) return tocarCand(ev, c, { laco: true });
  if (cx.continuo) return tocarCand(ev, c, { laco: true, durar: 4 });
  return tocarCand(ev, c);
}

// "Em contexto": como no jogo (várias vezes, variando tom e volume; contínuo subindo e descendo).
async function contexto(ev, c, botao) {
  pararTudo();
  marcar(botao);
  const cx = { ...man.categorias[ev.categoria].contexto, ...(ev.contexto || {}) };
  if (cx.musica) {   // ouvir a emenda do laço: 5 s antes do fim, volta para o ponto de laço
    const fim = c.laco ? c.laco.fim : c.duracao;
    avisar('Emenda do laço: começa 5 s antes do fim e volta para ' + (c.laco ? c.laco.inicio.toFixed(1) : '0') + ' s.');
    return tocarCand(ev, c, { laco: true, comecarEm: Math.max(0, fim - 5), durar: 10 });
  }
  if (cx.continuo) {  // motor: parado -> acelerando -> rápido -> parando
    const r = await tocarCand(ev, c, { laco: true, durar: 7.5 });
    if (!r) return;
    const p = r.fonte.playbackRate, g = r.g.gain, t = r.t;
    p.setValueAtTime(0.8, t); p.linearRampToValueAtTime(1.25, t + 2.5); p.setValueAtTime(1.25, t + 4); p.linearRampToValueAtTime(0.8, t + 6.5);
    g.setValueAtTime(0.55, t); g.linearRampToValueAtTime(1, t + 2.5); g.setValueAtTime(1, t + 4); g.linearRampToValueAtTime(0.55, t + 6.5);
    return r;
  }
  for (let i = 0; i < cx.vezes; i++) {
    tocarCand(ev, c, { quando: i * cx.intervalo, taxa: Math.pow(2, sorteio(cx.tom) / 12), db: sorteio(cx.volume) });
  }
}

// Som de hoje (sintetizado, pelo motor do jogo).
function ouvirAtual(ev, emContexto, botao) {
  if (!ev.atual) { avisar('Hoje este evento não tem som.'); return; }
  if (!pronto() || !efx) return;
  pararTudo();
  marcar(botao);
  const [tipo, id, nivel] = ev.atual.includes(':') ? ev.atual.split(':') : ['efeito', ev.atual];
  if (tipo === 'musica') {
    sintMusica = criarTocador(mixer, musicaFicha);
    sintMusica.definirNivel(nivel);
    sintMusica.tocar(id);
    return;
  }
  if (tipo === 'continuo') {
    sintContinuo = efx.continuo(id);
    if (!sintContinuo) return;
    const ini = performance.now(), dur = emContexto ? 7500 : 4000;
    sintTimer = setInterval(() => {
      const s = (performance.now() - ini) / 1000;
      let k = 0.5;
      if (emContexto) k = s < 2.5 ? s / 2.5 : s < 4 ? 1 : Math.max(0, 1 - (s - 4) / 2.5);
      if (s * 1000 > dur) { pararTudo(); return; }
      sintContinuo.definir(k, true);
    }, 50);
    return;
  }
  const cx = { ...man.categorias[ev.categoria].contexto, ...(ev.contexto || {}) };
  const vezes = emContexto && !cx.musica && !cx.continuo ? cx.vezes : 1;
  for (let i = 0; i < vezes; i++) setTimeout(() => efx.tocar(id), i * cx.intervalo * 1000);
}

function marcar(b) { if (b) { b.classList.add('tocando'); setTimeout(() => b.classList.remove('tocando'), 900); } }

// ---------------------------------------------------------------- escolhas
function lerEscolhas() { try { return JSON.parse(localStorage.getItem(CHAVE)) || {}; } catch (e) { return {}; } }
function guardar() { localStorage.setItem(CHAVE, JSON.stringify(escolhas)); atualizarProgresso(); }
function estado(id) { return escolhas[id] || (escolhas[id] = { escolha: null, nenhum: false, nota: '' }); }

function escolher(ev, n) {
  const e = estado(ev.id);
  e.escolha = e.escolha === n ? null : n;
  if (e.escolha) e.nenhum = false;
  guardar(); desenharEvento(ev);
}
function nenhum(ev) {
  const e = estado(ev.id);
  e.nenhum = !e.nenhum;
  if (e.nenhum) e.escolha = null;
  guardar(); desenharEvento(ev);
}

function exportar() {
  const saida = {};
  let esc = 0, nen = 0;
  for (const ev of eventos) {
    const e = escolhas[ev.id] || {};
    const c = e.escolha ? ev.candidatos[e.escolha - 1] : null;
    if (c) esc++;
    if (e.nenhum) nen++;
    saida[ev.id] = {
      nome: ev.nome, categoria: ev.categoria, escolha: e.escolha || null, nenhumServe: !!e.nenhum, nota: e.nota || '',
      ...(c ? { arquivo: c.arquivo, fonte: c.fonte, biblioteca: c.biblioteca, licenca: c.licenca, trecho: c.trecho || null,
        vel: c.vel || 1, laco: c.laco || null, lufs: c.lufs, duracao: c.duracao } : {})
    };
  }
  return {
    leia: 'Escolhas feitas na página ferramentas/escuta.html. escolha = número do candidato (1, 2, ...); ' +
      'arquivo/fonte/trecho dizem de onde veio. nenhumServe = nenhum candidato ficou bom. Ainda NÃO está no jogo.',
    versao: '0.17.1', salvoEm: new Date().toISOString(), manifesto: man.gerado,
    resumo: { eventos: eventos.length, escolhidos: esc, nenhumServe: nen, semResposta: eventos.length - esc - nen },
    eventos: saida
  };
}

async function salvarNoProjeto() {
  try {
    const r = await fetch('/sons-api/escolhas', { method: 'POST', body: JSON.stringify(exportar()) });
    const j = await r.json();
    avisar(r.ok ? 'Salvo em ' + j.ok : 'Não salvou: ' + j.erro);
  } catch (e) { avisar('Não salvou (o servidor sons.py está ligado?). Use "Baixar JSON".'); }
}
function baixar() {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([JSON.stringify(exportar(), null, 2)], { type: 'application/json' }));
  a.download = 'escolhas-audio.json';
  a.click();
}
function carregarArquivo(arq) {
  arq.text().then((t) => {
    const j = JSON.parse(t);
    for (const [id, e] of Object.entries(j.eventos || {})) escolhas[id] = { escolha: e.escolha || null, nenhum: !!e.nenhumServe, nota: e.nota || '' };
    guardar(); desenhar(); avisar('Escolhas carregadas.');
  }).catch(() => avisar('Arquivo inválido.'));
}

// ---------------------------------------------------------------- tela
function avisar(t) {
  const a = $('#aviso');
  a.textContent = t; a.style.display = 'block';
  clearTimeout(avisar.t); avisar.t = setTimeout(() => { a.style.display = 'none'; }, 3200);
}

function atualizarProgresso() {
  let esc = 0, nen = 0;
  for (const ev of eventos) { const e = escolhas[ev.id]; if (e && e.escolha) esc++; else if (e && e.nenhum) nen++; }
  $('#progresso').textContent = `Escolhidos ${esc} · Nenhum serve ${nen} · Faltam ${eventos.length - esc - nen} de ${eventos.length}`;
  for (const b of document.querySelectorAll('nav button')) {
    const evs = eventos.filter((e) => e.categoria === b.dataset.cat);
    const feitos = evs.filter((e) => escolhas[e.id] && (escolhas[e.id].escolha || escolhas[e.id].nenhum)).length;
    b.querySelector('small').textContent = feitos + '/' + evs.length;
  }
}

let soSemEscolha = false;   // filtro "só eventos sem escolha"
function temEscolha(ev) { const e = escolhas[ev.id]; return !!(e && e.escolha); }
function visiveis() { return eventos.filter((e) => e.categoria === catAtual && !(soSemEscolha && temEscolha(e))); }

function desenhar() {
  const nav = $('#categorias');
  nav.innerHTML = '';
  for (const k of categorias) {
    const b = document.createElement('button');
    b.dataset.cat = k;
    const novos = eventos.filter((e) => e.categoria === k && !temEscolha(e) && e.candidatos.some((c) => c.novo)).length;
    b.innerHTML = `<span>${man.categorias[k].nome}${novos ? ' <span class="selo" title="eventos sem escolha com candidatos novos">' + novos + ' NOVO</span>' : ''}</span><small></small>`;
    if (k === catAtual) b.classList.add('ativa');
    b.onclick = () => { catAtual = k; foco = { ev: 0, col: 0 }; desenhar(); };
    nav.appendChild(b);
  }
  const lista = $('#lista');
  lista.innerHTML = '';
  if (!visiveis().length) lista.innerHTML = '<p class="vazio">Todos os eventos desta categoria já têm escolha. Desligue "Só eventos sem escolha" para vê-los.</p>';
  for (const ev of visiveis()) {
    const div = document.createElement('div');
    div.className = 'evento';
    div.id = 'ev-' + ev.id;
    lista.appendChild(div);
    desenharEvento(ev);
  }
  atualizarProgresso();
  aplicarFoco(false);
}

const curto = (s, n) => (s.length > n ? s.slice(0, n - 1) + '…' : s);

function desenharEvento(ev) {
  const div = document.getElementById('ev-' + ev.id);
  if (!div) return;
  const e = estado(ev.id);
  const musica = !!man.categorias[ev.categoria].contexto.musica;
  div.className = 'evento' + (e.escolha ? ' feito' : '') + (e.nenhum ? ' semnada' : '');
  div.innerHTML = `<div class="titulo"><b>${ev.nome}</b><code>${ev.id}</code><span class="onde">tocado em: ${ev.onde}</span></div><div class="linha"></div>`;
  const linha = div.querySelector('.linha');
  // atual (sintetizado)
  const at = document.createElement('div');
  at.className = 'cand atual focavel';
  at.dataset.papel = 'atual';
  at.innerHTML = `<b>Hoje</b><div class="acoes"><button data-a="ouvir">▶</button><button data-a="contexto">${musica ? '—' : '🎯'}</button></div>
    <div class="info">${ev.atual ? 'sintetizado: ' + ev.atual : 'mudo hoje'}</div>`;
  at.querySelector('[data-a=ouvir]').onclick = (x) => ouvirAtual(ev, false, x.currentTarget);
  at.querySelector('[data-a=contexto]').onclick = (x) => ouvirAtual(ev, true, x.currentTarget);
  linha.appendChild(at);
  if (!ev.candidatos.length) {
    const v = document.createElement('span'); v.className = 'vazio'; v.textContent = 'sem candidatos preparados'; linha.appendChild(v);
  }
  ev.candidatos.forEach((c, i) => {
    const n = i + 1;
    const t = document.createElement('div');
    t.className = 'cand focavel' + (e.escolha === n ? ' escolhido' : '');
    t.dataset.papel = 'cand'; t.dataset.n = n;
    const nome = c.fonte.split('/').pop().replace(/\.(wav|ogg|mp3)$/i, '');
    const extra = [];
    if (c.laco && c.laco.tipo) extra.push('laço ' + c.laco.inicio.toFixed(1) + '→' + c.laco.fim.toFixed(1) + ' s (' + c.laco.tipo + ')');
    else if (c.laco) extra.push('laço sem estalo');
    if (c.vel && c.vel !== 1) extra.push('vel ×' + c.vel);
    if (c.reverso) extra.push('ao contrário');
    if (c.camadas) extra.push('+ ' + c.camadas.length + ' camada');
    if (c.limitadorDb) extra.push('limitador ' + c.limitadorDb + ' dB');
    if (c.limitadoPeloPico) extra.push('⚠ ficou mais baixo (pico)');
    t.innerHTML = `<b>${n}${e.escolha === n ? ' ✔ escolhido' : ''}${c.novo ? ' <span class="selo">NOVO</span>' : ''}</b>
      <div class="acoes"><button data-a="ouvir" title="Ouvir">▶</button><button data-a="contexto" title="${musica ? 'Ouvir a emenda do laço' : 'Em contexto'}">${musica ? '↻' : '🎯'}</button><button data-a="escolher" title="Escolher">✔</button></div>
      <div class="info">${c.biblioteca} · ${curto(c.pacote || '', 26)}<br>${curto(nome, 48)}<br>${c.duracao.toFixed(2)} s · ${c.lufs} LUFS · pico ${c.pico} dB${extra.length ? '<br>' + extra.join(' · ') : ''}${c.nota ? '<br><i>' + c.nota + '</i>' : ''}</div>`;
    t.querySelector('[data-a=ouvir]').onclick = (x) => ouvir(ev, c, x.currentTarget);
    t.querySelector('[data-a=contexto]').onclick = (x) => contexto(ev, c, x.currentTarget);
    t.querySelector('[data-a=escolher]').onclick = () => escolher(ev, n);
    linha.appendChild(t);
  });
  const nb = document.createElement('button');
  nb.className = 'nenhum focavel' + (e.nenhum ? ' marcado' : '');
  nb.dataset.papel = 'nenhum';
  nb.textContent = e.nenhum ? '✖ Nenhum serve (marcado)' : 'Nenhum serve';
  nb.onclick = () => nenhum(ev);
  linha.appendChild(nb);
  const nota = document.createElement('input');
  nota.className = 'nota'; nota.placeholder = 'nota (opcional): ex. "o 2 mais curto"';
  nota.value = e.nota || '';
  nota.oninput = () => { estado(ev.id).nota = nota.value; guardar(); };
  nota.onkeydown = (k) => k.stopPropagation();
  linha.appendChild(nota);
  aplicarFoco(false);
}

function focaveis(i) {
  const ev = visiveis()[i];
  const div = ev && document.getElementById('ev-' + ev.id);
  return div ? [...div.querySelectorAll('.focavel')] : [];
}
function aplicarFoco(rolar) {
  document.querySelectorAll('.foco').forEach((x) => x.classList.remove('foco'));
  document.querySelectorAll('.evento.focado').forEach((x) => x.classList.remove('focado'));
  const evs = visiveis();
  if (!evs.length) return;
  foco.ev = Math.max(0, Math.min(evs.length - 1, foco.ev));
  const f = focaveis(foco.ev);
  foco.col = Math.max(0, Math.min(f.length - 1, foco.col));
  const div = document.getElementById('ev-' + evs[foco.ev].id);
  if (div) div.classList.add('focado');
  if (f[foco.col]) { f[foco.col].classList.add('foco'); if (rolar) f[foco.col].scrollIntoView({ block: 'center', behavior: 'smooth' }); }
}
function acaoFoco(acao) {
  const ev = visiveis()[foco.ev];
  const el = focaveis(foco.ev)[foco.col];
  if (!ev || !el) return;
  const papel = el.dataset.papel;
  if (acao === 'atual') return ouvirAtual(ev, false, el);
  if (papel === 'nenhum') { if (acao === 'ouvir' || acao === 'escolher') nenhum(ev); return; }
  if (papel === 'atual') return ouvirAtual(ev, acao === 'contexto', el);
  const n = +el.dataset.n, c = ev.candidatos[n - 1];
  if (acao === 'ouvir') ouvir(ev, c, el);
  else if (acao === 'contexto') contexto(ev, c, el);
  else if (acao === 'escolher') escolher(ev, n);
}
function mover(dEv, dCol) {
  foco.ev += dEv;
  foco.col += dCol;
  if (dEv) foco.col = Math.min(foco.col, focaveis(Math.max(0, Math.min(visiveis().length - 1, foco.ev))).length - 1);
  aplicarFoco(true);
}
function alternarFiltro(v) {
  soSemEscolha = v === undefined ? !soSemEscolha : v;
  $('#soSem').checked = soSemEscolha;
  foco = { ev: 0, col: 0 };
  desenhar();
}
function trocarCategoria(d) {
  const i = categorias.indexOf(catAtual);
  catAtual = categorias[(i + d + categorias.length) % categorias.length];
  foco = { ev: 0, col: 0 };
  desenhar();
}

// ---------------------------------------------------------------- teclado e controle
window.addEventListener('keydown', (k) => {
  if (k.target && /^(INPUT|TEXTAREA)$/.test(k.target.tagName) && k.target.type !== 'checkbox') return;   // escrevendo a nota
  const m = { ArrowUp: () => mover(-1, 0), ArrowDown: () => mover(1, 0), ArrowLeft: () => mover(0, -1), ArrowRight: () => mover(0, 1),
    Enter: () => acaoFoco('ouvir'), ' ': () => acaoFoco('escolher'), c: () => acaoFoco('contexto'), h: () => acaoFoco('atual'),
    n: () => { const ev = visiveis()[foco.ev]; if (ev) nenhum(ev); }, Escape: pararTudo,
    PageUp: () => trocarCategoria(-1), PageDown: () => trocarCategoria(1), f: () => alternarFiltro() };
  const f = m[k.key] || m[k.key.toLowerCase()];
  if (f) { k.preventDefault(); f(); }
});

const antes = {};
const repete = {};
function lerControles() {
  // uma ação com erro não para o controle (o próximo intervalo lê de novo)
  try { lerPads(); } catch (e) { console.error('controle:', e); }
}
function lerPads() {
  const pads = navigator.getGamepads ? navigator.getGamepads() : [];
  const agora = performance.now();
  for (const p of pads) {
    if (!p) continue;
    const b = (i) => !!(p.buttons[i] && p.buttons[i].pressed);
    const ax = p.axes[0] || 0, ay = p.axes[1] || 0;
    const estadoPad = {
      cima: b(12) || ay < -0.6, baixo: b(13) || ay > 0.6, esq: b(14) || ax < -0.6, dir: b(15) || ax > 0.6,
      a: b(0), bb: b(1), x: b(2), y: b(3), lb: b(4), rb: b(5), view: b(8), start: b(9), l3: b(10)
    };
    const ant = antes[p.index] || {};
    const acoes = { cima: () => mover(-1, 0), baixo: () => mover(1, 0), esq: () => mover(0, -1), dir: () => mover(0, 1),
      a: () => acaoFoco('ouvir'), bb: () => acaoFoco('atual'), x: () => acaoFoco('escolher'), y: () => acaoFoco('contexto'),
      lb: () => trocarCategoria(-1), rb: () => trocarCategoria(1), view: pararTudo, start: salvarNoProjeto, l3: () => alternarFiltro() };
    for (const k in acoes) {
      const chave = p.index + k;
      if (estadoPad[k] && !ant[k]) { acoes[k](); repete[chave] = agora + 380; }
      else if (estadoPad[k] && ['cima', 'baixo', 'esq', 'dir'].includes(k) && agora > (repete[chave] || 0)) { acoes[k](); repete[chave] = agora + 140; }
    }
    antes[p.index] = estadoPad;
  }
}
setInterval(lerControles, 33);   // ~30 vezes por segundo (funciona mesmo com a janela atrás de outra)

// ---------------------------------------------------------------- início
$('#parar').onclick = pararTudo;
$('#soSem').onchange = (e) => alternarFiltro(e.target.checked);
$('#salvar').onclick = salvarNoProjeto;
$('#baixar').onclick = baixar;
$('#carregarBtn').onclick = () => $('#carregar').click();
$('#carregar').onchange = (e) => { if (e.target.files[0]) carregarArquivo(e.target.files[0]); };

fetch(MANIFESTO).then((r) => { if (!r.ok) throw new Error(); return r.json(); }).then((m) => {
  man = m;
  eventos = m.eventos;
  categorias = Object.keys(m.categorias).filter((k) => eventos.some((e) => e.categoria === k));
  catAtual = categorias[0];
  desenhar();
  // escolhas já salvas no projeto (sons/escolhas-audio.json): preenchem o que este navegador
  // ainda não tem; o que você marcou aqui (e ainda não salvou) continua valendo
  fetch(ESCOLHAS_PROJETO, { cache: 'no-store' }).then((r) => (r.ok ? r.json() : null)).then((j) => {
    if (!j || !j.eventos) return;
    let n = 0;
    for (const [id, e] of Object.entries(j.eventos)) {
      const aqui = escolhas[id];
      if (aqui && (aqui.escolha || aqui.nenhum || aqui.nota)) continue;
      if (!e.escolha && !e.nenhumServe && !e.nota) continue;
      escolhas[id] = { escolha: e.escolha || null, nenhum: !!e.nenhumServe, nota: e.nota || '' };
      n++;
    }
    if (n) { guardar(); desenhar(); avisar(n + ' escolhas lidas de sons/escolhas-audio.json'); }
  }).catch(() => {});
  window.escuta = { man, escolhas, exportar, mixer, carregar, tocarCand, ouvirAtual, pararTudo, get efx() { return efx; } };   // para testes
}).catch(() => {
  $('#lista').innerHTML = '<p class="vazio">Não achei sons/candidatos/manifesto.json. Rode: <code>python ferramentas/sons/sons.py preparar</code> e abra esta página pelo servidor (<code>python ferramentas/sons/sons.py servir</code>).</p>';
  $('#progresso').textContent = '';
});
