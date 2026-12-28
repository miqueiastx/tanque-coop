// Carregamento de imagens (cenários) com cache. Nada aqui bloqueia o jogo:
// enquanto a imagem não chega, quem desenha usa uma cor de reserva.
const cache = new Map();

// v0.40.0: até o título aparecer, só baixam as imagens dele; as outras ficam anotadas (para quem pediu, é como
// uma rede lenta). liberarImagens(urls) solta só essas; sem lista, solta todas e para de segurar.
let presas = null, livres = null;
export function segurarImagens(urls) { presas = []; livres = new Set(urls); }
export function liberarImagens(urls) {
  if (!presas) return;
  if (urls) { for (const u of urls) livres.add(u); const vao = presas.filter((q) => livres.has(q.url)); presas = presas.filter((q) => !livres.has(q.url)); for (const q of vao) pedir(q); return; }
  const l = presas; presas = null;
  for (const q of l) pedir(q);
}

// v0.44.0: pinturas que precisam do robô do jogador antes de aparecer (src/engine/robo-pinturas.js). montar(url, img) devolve null
// (imagem comum) ou a promessa da imagem que vale. fontes = outro endereço para a mesma imagem (a foto do título guardada no aparelho).
let montar = () => null; const fontes = new Map();
export function comporImagens(fn) { montar = fn; }
export function usarFonte(url, fonte) { if (fonte) fontes.set(url, Promise.resolve(fonte)); else fontes.delete(url); cache.delete(url); }
export function esperarFonte(url, promessa) { fontes.set(url, promessa); }
export const imagensProntas = (url) => { const r = cache.get(url); return r && r.pronta ? r : null; };
// Monta de novo a mesma pintura (o visual mudou): quem já a usa fica com a antiga até a nova chegar.
export function refazerImagem(url) {
  const r = cache.get(url), base = new Image();
  return new Promise((ok) => { base.onload = () => ok(montar(url, base)); base.onerror = () => ok(null); base.src = url; }).then((c) => { if (c && r) r.img = c; }).catch(() => {});
}
function pedir(r) {
  const f = fontes.get(r.url);
  if (!f) { r.img.src = r.url; return; }
  const normal = () => { fontes.delete(r.url); r.img.src = r.url; };
  f.then((u) => { if (!u) { normal(); return; } r.outra = normal; r.img.src = u; }, normal);
}

// Devolve { img, pronta, erro } para a URL (carrega só uma vez).
export function imagem(url) {
  let r = cache.get(url);
  if (!r) {
    const img = new Image();
    r = { img, url, pronta: false, erro: false };
    img.onload = () => {
      const m = montar(url, img); if (!m) { r.pronta = true; return; }
      m.then((c) => { r.img = c; r.pronta = true; }, (e) => { r.erro = true; console.warn('Pintura sem robô: ' + e); });
    };
    img.onerror = () => { if (r.outra) { const o = r.outra; r.outra = null; o(); return; } r.erro = true; console.warn('Imagem não carregou: ' + url); };
    if (presas && !livres.has(url)) presas.push(r); else pedir(r);
    cache.set(url, r);
  }
  return r;
}

// A imagem já foi pedida e está na memória?
export const temImagem = (url) => cache.has(url);

// Começa a baixar todas as imagens de um cenário (data/cenarios/*.js).
export function preCarregarCenario(cenario) {
  for (const k in cenario.camadas) imagem(cenario.camadas[k].arquivo);
  for (const k in cenario.objetos) imagem(cenario.objetos[k].arquivo);
}

// Promessa que resolve quando as imagens do cenário chegaram (ou falharam), com limite de tempo.
export function esperarCenario(cenario, limiteMs) {
  preCarregarCenario(cenario);
  const lista = [];
  for (const k in cenario.camadas) lista.push(imagem(cenario.camadas[k].arquivo));
  for (const k in cenario.objetos) lista.push(imagem(cenario.objetos[k].arquivo));
  return new Promise((ok) => {
    const t0 = performance.now();
    const ver = () => {
      if (lista.every((r) => r.pronta || r.erro) || performance.now() - t0 > limiteMs) ok();
      else setTimeout(ver, 30);
    };
    ver();
  });
}

// Solta imagens que ninguém vai usar agora (memória). Quem pedir de novo com imagem(url)
// recebe outra, que vem do cache do navegador.
export function soltarImagens(urls) { for (const u of urls) cache.delete(u); }

// Endereços de um cenário (camadas e objetos).
export function urlsCenario(cenario) {
  return [...Object.values(cenario.camadas), ...Object.values(cenario.objetos)].map((o) => o.arquivo);
}

// Memória das imagens abertas agora, em bytes (largura x altura x 4).
export function memoriaImagens() {
  let m = 0;
  for (const r of cache.values()) if (r.pronta) m += (r.img.naturalWidth || r.img.width) * (r.img.naturalHeight || r.img.height) * 4;
  return m;
}
