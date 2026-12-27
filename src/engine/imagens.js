// Carregamento de imagens (cenários) com cache. Nada aqui bloqueia o jogo:
// enquanto a imagem não chega, quem desenha usa uma cor de reserva.
const cache = new Map();

// Devolve { img, pronta, erro } para a URL (carrega só uma vez).
export function imagem(url) {
  let r = cache.get(url);
  if (!r) {
    const img = new Image();
    r = { img, pronta: false, erro: false };
    img.onload = () => { r.pronta = true; };
    img.onerror = () => { r.erro = true; console.warn('Imagem não carregou: ' + url); };
    img.src = url;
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
  for (const r of cache.values()) if (r.pronta) m += r.img.naturalWidth * r.img.naturalHeight * 4;
  return m;
}
