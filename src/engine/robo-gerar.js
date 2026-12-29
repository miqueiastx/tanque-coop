// ============================================================================
// FIGURAS PRONTAS DO ROBÔ (v0.42.0): o boneco 3D (vendor/robo-3d) roda uma vez e vira imagem; o jogo só desenha imagens.
// Usado pelo worker (robo-worker.js) e, onde ele não existe, na própria página (robo-obra.js).
//   lado  = busto sentado na escotilha, olhando de "para a frente do tanque" (0) até "para quem joga" (5);
//   corpo = de frente, inteiro: normal, feliz e triste (menus, telas de fim, robô que pula fora do tanque);
//   giro  = da cintura para cima, 31 direções (viagem pelo mapa, v0.43.0);
//   mapa  = 16 direções x 8 passos + parado; voltas = 8 ângulos (oficina sem WebGL).
// m = o pacote 3D; v = o visual já nas posições das listas do modelo (fichaVisual, em robo.js).
// ============================================================================
export const OLHARES = 6;
// Só os quadros que o jogo usa: [olhar, olhos]. Quem pedir outro recebe o mais parecido (quadroLado).
export const QUADROS_LADO = [[0, 'aberto'], [1, 'aberto'], [2, 'aberto'], [3, 'aberto'], [4, 'aberto'], [5, 'aberto'], [0, 'fechado'], [5, 'fechado'], [3, 'feliz'], [4, 'feliz'], [5, 'feliz']];
export const POSES = ['normal', 'feliz', 'triste'];
export const CAIXA_CORPO = { x: -300, y: -750, w: 600, h: 770 };   // de frente: 100 px por unidade, com o chão em y 0 e o meio em x 0
const ALTO = 790;   // o busto é cortado aqui, em px do desenho (a borda da escotilha fica em 735: o resto some atrás da torre)
const COLUNAS = 4, T10 = Math.tan(10 * Math.PI / 180), SEM_FELIZ = ['coracao', 'estrela'];

const lona = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; return [c, g]; };
// Um palco só (um WebGL) para tudo o que o pedido precisar: muda de tamanho entre uma figura e outra.
export function palco(m) {
  const E = new m.Estudio(64, 64);
  return {
    E,
    tamanho(w, h, traco) {
      E.r.setSize(w, h, false); for (const a of [E.A, E.B, E.N]) a.setSize(w, h);
      E.m.uniforms.p.value.set(1 / w, 1 / h); E.m.uniforms.g.value = traco; E.c.aspect = w / h; E.c.updateProjectionMatrix();
    },
    // câmera de frente: "alto" unidades de altura na foto, com o meio em (x, y)
    olhar(x, y, alto, sobe = 0) { const d = alto / (2 * T10); E.c.position.set(x, y + d * Math.sin(sobe), d * Math.cos(sobe)); E.c.lookAt(x, y, 0); },
    soltar() { for (const a of [E.A, E.B, E.N]) a.dispose(); E.r.dispose(); E.r.forceContextLoss(); }
  };
}
const olhos = (b, qual) => b.olhos({ pisca: qual === 'fechado' ? 1 : qual === 'triste' ? 0.25 : 0, ...(qual === 'feliz' && !SEM_FELIZ.includes(b.L.olho) ? { forma: 'felizes' } : qual === 'triste' ? { forma: 'serios' } : {}) });

async function lado(P, b, escala, folga) {
  const L = Math.round(1050 * escala), A = Math.round(ALTO * escala), n = QUADROS_LADO.length, [solta, s] = lona(L * COLUNAS, A * Math.ceil(n / COLUNAS));
  P.tamanho(L * 2, A * 2, 6.8 * escala);
  for (const q of b.br) { q.o.rotation.set(-0.95, 0, q.s * 0.05); q.c.rotation.set(-0.55, 0, 0); q.m.rotation.set(0.3, 0, 0); }
  for (const q of b.pn) q.o.visible = false;
  b.g.rotation.y = Math.PI / 2 - 0.1; b.anda(0.4);
  P.olhar((525 - 602) / 140, 4.58 - (ALTO / 2 - 363) / 140, ALTO / 140);
  const cx = [];
  for (let i = 0; i < n; i++) {
    const [o, e] = QUADROS_LADO[i], k = o / (OLHARES - 1), x = i % COLUNAS * L, y = Math.floor(i / COLUNAS) * A;
    olhos(b, e); b.cab.rotation.set(-0.02, -1.18 * k, 0.07 * k);
    s.drawImage(P.E.foto(b.g), x, y, L, A); cx.push([x, y]);
    await folga();
  }
  // só a parte usada: a caixa que cabe em todos os quadros (medida numa cópia pequena), até o corte do busto (ALTO)
  const M = 6, w = Math.ceil(L / M), h = Math.ceil(A / M), [m, g] = lona(w, h);
  for (const [x, y] of cx) g.drawImage(solta, x, y, L, A, 0, 0, w, h);
  const d = g.getImageData(0, 0, w, h).data; let x0 = w, x1 = 0, y0 = h;
  for (let y = 1; y < h; y++) for (let x = 1; x < w - 1; x++) if (d[(y * w + x) * 4 + 3] > 12) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); }
  m.width = m.height = 0;
  const X = Math.max(0, (x0 - 1) * M), Y = Math.max(0, (y0 - 1) * M), larg = Math.min(L, (x1 + 2) * M) - X, alt = A - Y, [canvas, c] = lona(larg * COLUNAS, alt * Math.ceil(n / COLUNAS));
  cx.forEach(([x, y], i) => c.drawImage(solta, x + X, y + Y, larg, alt, i % COLUNAS * larg, Math.floor(i / COLUNAS) * alt, larg, alt));
  solta.width = solta.height = 0;
  return { canvas, larg, alt, colunas: COLUNAS, x: X / escala - 300, y: Y / escala, escala };
}

function emPe(b) { b.cab.rotation.set(0, 0, 0); b.corpo.position.y = 0; b.corpo.rotation.set(0, 0, 0); for (const q of b.br) { q.o.rotation.set(0, 0, q.s * 0.07); q.c.rotation.set(-0.12, 0, 0); q.m.rotation.set(0, 0, 0); } for (const q of b.pn) { q.o.visible = true; q.o.rotation.x = q.k.rotation.x = 0; } }
const foto = (P, C) => P.olhar(C.x / 100 + C.w / 200, -(C.y + C.h / 2) / 100, C.h / 100);

async function corpo(P, b, escala, folga) {
  const C = CAIXA_CORPO, larg = Math.round(C.w * escala), alt = Math.round(C.h * escala), [canvas, c] = lona(larg * POSES.length, alt);
  P.tamanho(larg * 2, alt * 2, 6.4 * escala); foto(P, C); b.anda(0.4);
  for (let i = 0; i < POSES.length; i++) {
    const p = POSES[i]; emPe(b); olhos(b, p); b.g.rotation.y = p === 'normal' ? -0.18 : 0;
    if (p === 'feliz') { for (const q of b.br) { q.o.rotation.set(-0.3, 0, q.s * 2.2); q.c.rotation.z = q.s * 0.35; } b.cab.rotation.set(-0.08, 0, 0.07); }
    if (p === 'triste') { for (const q of b.br) q.o.rotation.z = q.s * 0.02; b.cab.rotation.set(0.3, 0, -0.06); }
    c.drawImage(P.E.foto(b.g), i * larg, 0, larg, alt);
    await folga();
  }
  return { canvas, larg, alt, escala };
}

async function voltas(P, b, escala, folga) {
  const C = CAIXA_CORPO, larg = Math.round(C.w * escala), alt = Math.round(C.h * escala), [canvas, c] = lona(larg * 4, alt * 2);
  P.tamanho(larg * 2, alt * 2, 6.4 * escala); foto(P, C); emPe(b); olhos(b, 'aberto'); b.anda(0.4);
  for (let i = 0; i < 8; i++) { b.g.rotation.y = i * Math.PI / 4; c.drawImage(P.E.foto(b.g), i % 4 * larg, (i >> 2) * alt, larg, alt); await folga(); }
  return { canvas, larg, alt, escala };
}

// No mapa a câmera olha de cima (32 graus). peX, peY = onde ficam os pés no quadro.
async function mapa(P, b, escala, folga, m) {
  const larg = 132, alt = 136, U = 15, passos = 8, direcoes = 16, l = Math.round(larg * escala), a = Math.round(alt * escala), [canvas, c] = lona(l * (passos + 1), a * direcoes);
  P.tamanho(l * 2, a * 2, 3 * escala); P.olhar(0, 3.2, alt / U, 32 * Math.PI / 180); emPe(b); olhos(b, 'aberto');
  P.E.c.updateMatrixWorld(); const pe = new m.T.Vector3(0, 0, 0).project(P.E.c);
  for (let d = 0; d < direcoes; d++) {
    b.g.rotation.y = d * Math.PI * 2 / direcoes + Math.PI / 2;
    for (let i = 0; i <= passos; i++) {
      const anda = i < passos, f = i / passos * Math.PI * 2, s = anda ? Math.sin(f) : 0;
      for (const q of b.pn) { const v = s * q.s; q.o.rotation.x = -0.62 * v; q.k.rotation.x = anda ? 0.75 * Math.max(0, Math.cos(f) * -q.s) : 0; }
      for (const q of b.br) q.o.rotation.x = 0.7 * s * q.s;
      b.corpo.position.y = anda ? 0.1 * Math.abs(Math.cos(f)) : 0; b.corpo.rotation.z = anda ? 0.05 * Math.sin(f) : 0; b.anda(i * 0.12);
      c.drawImage(P.E.foto(b.g), i * l, d * a, l, a);
    }
    await folga();
  }
  return { canvas, larg: l, alt: a, escala, passos, direcoes, peX: (pe.x + 1) / 2 * larg, peY: (1 - pe.y) / 2 * alt };
}

// Na viagem (v0.43.0): só da cintura para cima, visto de cima, virando de "de" em "passo" graus. cx, cy = centro da cabeça no quadro.
async function giro(P, b, escala, folga, m) {
  const L = 130, A = 130, U = 15, colunas = 8, poses = 31, de = -112.5, passo = 7.5, l = Math.round(L * escala), a = Math.round(A * escala), [canvas, c] = lona(l * colunas, a * Math.ceil(poses / colunas));
  P.tamanho(l * 2, a * 2, 3 * escala); P.olhar(0, 4.3, A / U, 32 * Math.PI / 180); emPe(b); olhos(b, 'aberto'); for (const q of b.pn) q.o.visible = false; b.anda(0.4);
  P.E.c.updateMatrixWorld(); const h = new m.T.Vector3(0, 4.58, 0).project(P.E.c);
  for (let i = 0; i < poses; i++) { b.g.rotation.y = (de + i * passo) * Math.PI / 180 + Math.PI / 2; c.drawImage(P.E.foto(b.g), i % colunas * l, Math.floor(i / colunas) * a, l, a); if (i % 4 === 3) await folga(); }
  return { canvas, larg: l, alt: a, escala, colunas, poses, de, passo, porUnidade: U * escala, cx: (h.x + 1) / 2 * l, cy: (1 - h.y) / 2 * a };
}

// Nas pinturas (v0.44.0): da cintura para cima, 100 px por unidade, com o centro da cabeça em (360, 420) de um quadro de 760 x 900.
// Embaixo do robô inteiro vai a mesma foto só com o braço da frente. o, c, m = ombro, cotovelo e mão; e = esquerdo, d = direito.
const REPOUSO = (s) => [[-0.72, 0, 0.5 * s], [-0.95, 0, -0.45 * s], [0.35, 0, 0]], ACENO = [[-0.35, 0, 1.45], [-0.25, 0, 1], [0, 1.5, 0.1]];
export const NAS_PINTURAS = {
  aceno: { giro: 0.42, e: REPOUSO(-1), d: ACENO }, alegre: { giro: 0.42, e: REPOUSO(-1), d: ACENO, olhos: 'feliz' },
  festa: { giro: 0.3, e: [[-0.2, 0, -1.75], [-0.2, 0, -0.8], [0, -1.5, -0.1]], d: [[-0.2, 0, 1.75], [-0.2, 0, 0.8], [0, 1.5, 0.1]] },
  borda: { giro: 0.42, e: REPOUSO(-1), d: REPOUSO(1) }, piloto: { giro: 0.42, e: REPOUSO(-1), d: REPOUSO(1) }
};
async function pose(P, b, escala, folga, nome) {
  const L = Math.round(760 * escala), A = Math.round(900 * escala), p = NAS_PINTURAS[nome], alto = 9, d = alto / (2 * T10), x = 0.2, y = 4.28, [canvas, c] = lona(L, A * 2);
  P.tamanho(L * 2, A * 2, 4 * escala); P.E.l.castShadow = false;
  b.anda(0.4); for (const q of b.pn) q.o.visible = false;
  for (const q of b.br) { const k = q.s < 0 ? p.e : p.d; q.o.rotation.set(...k[0]); q.c.rotation.set(...k[1]); q.m.rotation.set(...k[2]); }
  olhos(b, p.olhos || 'aberto'); b.g.rotation.y = p.giro; b.cab.rotation.set(-0.02, 0, 0);
  P.E.c.position.set(x, y + 0.05 * d, d); P.E.c.lookAt(x, y, 0);
  c.drawImage(P.E.foto(b.g), 0, 0, L, A); await folga();
  const some = [], bom = new Set(); b.br.find((q) => q.s < 0).o.traverse((o) => bom.add(o));
  b.g.traverse((o) => { if (o.isMesh && !bom.has(o) && o.visible) { o.visible = false; some.push(o); } });
  c.drawImage(P.E.foto(b.g), 0, A, L, A); for (const o of some) o.visible = true;
  P.E.l.castShadow = true; await folga();
  return { canvas, larg: L, alt: A, escala };
}

// Peças soltas do Titã 3D (tita-figuras.js), só com o que foi comprado montado nele.
async function tita(P, b, q, folga, m) {
  if (!m.PELE.value) m.usaPele(await createImageBitmap(await (await fetch(new URL('../../assets/veiculos/tita-pele.webp', import.meta.url))).blob()));
  return m.pecasTita(P.E, { v: b, niveis: q.niveis, ppm: q.ppm, quadros: q.quadros, olhares: OLHARES }, folga, (w, h) => lona(w, h)[0]);
}

// A folha de passos do Titã para a viagem (v0.47.2), com as peças compradas e só as direções pedidas.
async function viagemTita(P, v, q, folga, m) {
  if (!m.PELE.value) m.usaPele(await createImageBitmap(await (await fetch(new URL('../../assets/veiculos/tita-pele.webp', import.meta.url))).blob()));
  return m.folhaViagemTita(P.E, { v, niveis: q.niveis, direcoes: q.direcoes, fases: q.passos, ppu: q.porUnidade }, folga, (w, h) => lona(w, h)[0]);
}

// O Titã inteiro com o que foi comprado, na pose da garagem (v0.49.1): a vitrine e o cartão dele onde o 3D ao vivo é desligado.
// Pés no pé da figura e o corpo no meio dela. porUnidade = px por unidade do modelo.
async function vitrineTita(P, v, q, folga, m) {
  if (!m.PELE.value) m.usaPele(await createImageBitmap(await (await fetch(new URL('../../assets/veiculos/tita-pele.webp', import.meta.url))).blob()));
  const E = P.E, T = m.T, W = q.largura, H = q.altura, alto = H / q.porUnidade, d = alto / (2 * T10), y = alto / 2 - q.pe, luz = new T.DirectionalLight('#bcd3ff', 0.55);
  for (const o of E.s.children) if (o.isAmbientLight) o.intensity = 1.3;
  luz.position.set(6, 3, 5); E.s.add(luz);
  const t = m.tita(v, q.niveis); t.posa(0, 0); t.g.rotation.y = q.giro; await folga();
  P.tamanho(W * 2, H * 2, 5); E.c.position.set(q.x, y + 0.1 * d, d); E.c.lookAt(q.x, y, 0);
  const [canvas, c] = lona(W, H); c.drawImage(E.foto(t.g), 0, 0, W, H);
  return { canvas, largura: W, altura: H };
}

const FAZ = { lado, corpo, voltas, mapa, giro };
// As listas do modelo passam a ser as da ficha (data/robo.js): preço, ordem, nomes e cores moram num lugar só.
export function usarListas(m, l) { for (const k in l) m[k].splice(0, m[k].length, ...l[k]); }
// quais = { lado: escala, corpo: escala, ... }. folga() é esperada entre os quadros: a placa de vídeo é a mesma do jogo.
export async function gerarFiguras(m, { v, listas, quais }, folga) {
  usarListas(m, listas);
  const P = palco(m), r = {};
  try {
    if (quais.tita) return { tita: await tita(P, v, quais.tita, folga, m) };
    if (quais.vitrineTita) return { vitrineTita: await vitrineTita(P, v, quais.vitrineTita, folga, m) };
    if (quais.viagem) return { viagem: await viagemTita(P, v, quais.viagem, folga, m) };
    const b = m.robo(v);
    for (const k in quais) { r[k] = await (k.startsWith('pose-') ? pose(P, b, quais[k], folga, k.slice(5)) : FAZ[k](P, b, quais[k], folga, m)); if (P.E.r.getContext().isContextLost()) throw new Error('a placa de vídeo caiu'); }
  } finally { P.soltar(); }
  return r;
}
