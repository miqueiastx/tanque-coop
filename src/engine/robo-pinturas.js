// ============================================================================
// O ROBÔ DO JOGADOR DENTRO DAS PINTURAS (v0.44.0): história, vitrines da garagem e título.
// As pinturas têm a escotilha vazia. Quem pede uma com imagem(url) recebe a pintura JÁ com o robô colado: por isso zoom, câmera e
// brilho valem para os dois juntos, e a escotilha vazia nunca aparece. Lugares: data/robo.js, "pinturas".
// A foto do robô sai do 3D, fora da linha principal, e é solta depois de colada. Demorou, ou não há 3D: robô de sempre (fotos prontas).
// O título não espera nada: abre com o arquivo pronto, ou com a foto do visual do jogador guardada no aparelho na vez anterior.
// Carregado só depois do título (src/main.js).
// ============================================================================
import { fazerFiguras, soltarFigura, obrasPausadas, visitas } from './robo-obra.js';
import { visualRobo, visualPadrao, chaveVisual, fichaVisual, listasRobo } from './robo.js';
import { soltarImagens, imagensProntas, refazerImagem, usarFonte } from './imagens.js';
import { tem3d } from './tem-3d.js';
import { guardarFoto, apagarFoto, fotoDoVisual } from './foto-titulo.js';

let F = null, menor = false;
const Q = { l: 760, a: 900, cx: 360, cy: 420 };   // quadro da foto: 100 px por unidade, com o centro da cabeça em (cx, cy)
export const pinturas = { versao: 0, feitas: 0, reserva: 0, ms: 0 };   // versao entra no nome das peças prontas (vitrine da garagem)
export function configurarPinturas(ficha, leve) { F = ficha; menor = leve; }
const normal = () => chaveVisual(visualRobo()) === chaveVisual(visualPadrao());

// ------------------------------------------------------------ fotos (uma por pose; as pedidas juntas saem num trabalho só)
const fotos = new Map(), tentadas = new Set(); let fila = null, faxina = 0, mao = false;
function foto(pose) {
  const v = visualRobo(), k = chaveVisual(v) + '|' + pose;
  clearTimeout(faxina); faxina = setTimeout(soltarFotos, 15000);
  if (fotos.has(k)) return fotos.get(k);
  if (!tem3d) {   // v0.49.1: uma por pedido, para achar as guardadas; só na garagem ("mao") as que faltam são feitas
    const p = fazerFiguras({ v: fichaVisual(v), listas: listasRobo(), quais: { ['pose-' + pose]: menor ? 0.6 : 1 } }, F.figuras.espera, mao).pronto.then((r) => { if (!r) fotos.delete(k); return r ? r['pose-' + pose] : null; });
    fotos.set(k, p); return p;
  }
  if (!fila || fila.v !== v) {
    const f = fila = { v, quais: {} };
    f.pronto = new Promise((ok) => setTimeout(() => { if (fila === f) fila = null; fazerFiguras({ v: fichaVisual(v), listas: listasRobo(), quais: f.quais }, F.figuras.espera).pronto.then(ok); }, 60));
  }
  fila.quais['pose-' + pose] = menor ? 0.6 : 1;
  const p = fila.pronto.then((r) => { const q = r && r['pose-' + pose]; if (!q) fotos.delete(k); return q || null; });
  fotos.set(k, p); return p;
}
function soltarFotos() { for (const p of fotos.values()) p.then(soltarFigura); fotos.clear(); }
let folha = null;
function fotoNormal(pose) {
  if (!folha) folha = new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => { folha = null; ok(null); }; i.src = F.padrao.poses.arquivo; });
  return folha.then((i) => { const P = F.padrao.poses, n = P.ordem.indexOf(pose); return i && n >= 0 ? { canvas: i, larg: Q.l * P.escala, alt: Q.a * P.escala, escala: P.escala, x: n * Q.l * P.escala } : null; });
}

// ------------------------------------------------------------ colar
// acima = px a mais no alto da vitrine, para a antena ou o chapéu não serem cortados (os pés continuam embaixo).
function colar(base, L, f, acima = 0) {
  const c = document.createElement('canvas'), k = L.ppu / 100; c.width = base.naturalWidth || base.width; c.height = (base.naturalHeight || base.height) + acima;
  const g = c.getContext('2d'), x = L.cabeca[0] - Q.cx * k, y = L.cabeca[1] - Q.cy * k, w = Q.l * k, h = Q.a * k, x0 = f.x || 0;
  g.imageSmoothingQuality = 'high'; g.translate(0, acima); g.drawImage(base, 0, 0); c.acima = acima;
  // o corpo é cortado na borda da escotilha; o braço da frente passa por cima dela
  const r = document.createElement('canvas'); r.width = Math.ceil(w) + 2; r.height = Math.ceil(h) + 2; const b = r.getContext('2d'), dx = x - Math.floor(x), dy = y - Math.floor(y);
  b.imageSmoothingQuality = 'high'; b.drawImage(f.canvas, x0, 0, f.larg, f.alt, dx, dy, w, h);
  if (L.vidro) { b.globalCompositeOperation = 'source-atop'; b.fillStyle = `rgba(${L.vidro.join()})`; b.fillRect(0, 0, r.width, r.height); b.globalCompositeOperation = 'source-over'; }
  g.save(); g.beginPath(); g.rect(0, -acima, c.width, L.borda + acima); g.clip(); g.drawImage(r, Math.floor(x), Math.floor(y)); g.restore();
  if (L.braco) g.drawImage(f.canvas, x0, f.alt, f.larg, f.alt, x, y, w, h);
  r.width = r.height = 0; return c;
}
const espera = (p, s) => Promise.race([p, new Promise((ok) => setTimeout(() => ok(null), s * 1000))]);
// Chamada por imagens.js quando a pintura "url" chega. Devolve a pintura com o robô.
export async function montar(url, base) {
  const L = F.pinturas[url], t0 = performance.now(), chave = chaveVisual(visualRobo()); let f = null, tarde = null;
  if (!normal()) { tarde = foto(L.pose); f = await espera(tarde, F.esperaPintura); }
  const minha = !!f || normal();
  if (!f) { f = await fotoNormal(L.pose); if (!f) f = await (tarde || foto(L.pose)); if (!f) throw new Error('robô sem foto: ' + url); }
  const c = colar(base, L, f, url.includes('/garagem/') ? Math.max(0, Math.ceil(Q.cy * L.ppu / 100 - L.cabeca[1])) : 0); c.robo = minha ? chave : 'reserva'; c.tentou = chave;
  pinturas.feitas++; if (!minha) pinturas.reserva++; pinturas.ms = Math.round(performance.now() - t0); pinturas.versao++;
  if (!minha && tarde) tarde.then((r) => { if (r) c.tentou = null; });   // chegou tarde: a próxima vistoria troca
  return c;
}

// ------------------------------------------------------------ título
const semTitulo = new Set();
async function fazerTitulo() {
  const T = F.titulo, v = visualRobo(), chave = chaveVisual(v);
  const [base, f] = await Promise.all([new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = T.vazia; }), foto(T.lugar.pose)]);
  if (!base || !f || chaveVisual(visualRobo()) !== chave) return null;
  const c = colar(base, T.lugar, f), blob = await new Promise((ok) => c.toBlob(ok, 'image/webp', 0.9)); c.width = c.height = 0;
  if (!blob) return null;
  await guardarFoto(chave, blob); return URL.createObjectURL(blob);
}

// Vistoria (uma vez por segundo, fora da luta): o visual mudou? Refaz as pinturas que estão abertas e a foto do título.
// Na tela, a antiga fica até a nova chegar. aoTrocar(url) = o título novo já pode aparecer.
let ocupado = false, visita = 0;
// naGaragem: onde o 3D é desligado, é o único lugar em que as fotos que faltam são feitas.
export async function vistoriar(tituloNaTela, aoTrocar, naGaragem) {
  if (ocupado || !F || obrasPausadas()) return;
  if (naGaragem && visita !== visitas.n) { visita = visitas.n; tentadas.clear(); for (const k of [...semTitulo]) if (k.endsWith('true')) semTitulo.delete(k); }   // a visita de antes pode ter parado no meio
  ocupado = true; mao = !tem3d && !!naGaragem;
  try {
    const chave = chaveVisual(visualRobo());
    for (const url in F.pinturas) {
      const r = imagensProntas(url);
      if (!r || r.img.robo === undefined || (r.img.tentou === chave && !(mao && r.img.robo === 'reserva' && !tentadas.has(url + chave)))) continue;
      if (mao) tentadas.add(url + chave);
      if (url.includes('/historia/')) soltarImagens([url]); else await refazerImagem(url);   // a cena pede de novo quando abrir
    }
    if (normal()) { if (fotoDoVisual() || trocado) { await apagarFoto(); if (!tituloNaTela && trocado) { trocado = false; usarFonte(F.titulo.arquivo, null); aoTrocar(F.titulo.arquivo); } } }
    else if (pendente && pendente.chave === chave) { if (!tituloNaTela) { usarFonte(F.titulo.arquivo, pendente.url); trocado = true; pendente = null; aoTrocar(F.titulo.arquivo); } }
    else if (fotoDoVisual() !== chave && !semTitulo.has(chave + mao)) { const jeito = chave + mao; semTitulo.add(jeito); const u = await fazerTitulo(); if (u) { semTitulo.delete(jeito); pendente = { chave, url: u }; } else if (obrasPausadas()) semTitulo.delete(jeito); }
  } catch (e) { console.warn('Robô nas pinturas: ' + e); } finally { ocupado = false; }
}
let pendente = null, trocado = !!fotoDoVisual();
