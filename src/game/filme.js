// ============================================================================
// FILMES (v0.33.0) — cenas ANIMADAS com as peças do próprio jogo: a ponte, o tanque, o drone e o Polvo de
// verdade, dirigidos por um roteiro (data/historia/filmes.js). Substitui os quadros parados nas fases que
// tiverem filme. Herda de ReprodutorCena a legenda, o retrato de quem fala e a dica "A Pular".
//
// Um filme é uma lista de PLANOS (tomadas) e uma lista de FALAS, as duas em segundos desde o começo.
// Cada plano: { de, ate, montar(f), passo(f, dt, t), desenhar(f, ctx, t), corte: 'seco'|'escuro', mar, comMotor }
//
// O PALCO é separado da partida (montarPalco): mundo físico, tanque, drone, câmera e partículas são só do filme.
// Da partida ele empresta o chão e os objetos da pista, e devolve tudo como estava (soltar): por isso pontos,
// resultado, torres, câmera e chefe da partida nunca mudam, mesmo pulando no meio ou se der erro.
// ============================================================================
import { ReprodutorCena } from '../engine/cenas.js';
import { imagem, temImagem, soltarImagens } from '../engine/imagens.js';
import { Chefe } from '../engine/chefe.js';
import { Tentaculo } from '../engine/tentaculo.js';
import { texto } from '../engine/desenho.js';
import { Particulas, FAISCA, FUMACA } from '../engine/particulas.js';
import { Camera } from '../engine/camera.js';
import { criarVeiculo, criarSuporte } from '../engine/aeronave.js';
import { criarMundo, criarChao } from '../engine/fisica.js';

const lim = (v, a, b) => Math.max(a, Math.min(b, v));
export const suave = (k) => { k = lim(k, 0, 1); return k * k * (3 - 2 * k); };
export const mist = (a, b, k) => a + (b - a) * k;
// Aproximação por quadro escrita para 30 quadros por segundo, valendo em qualquer passo (o jogo roda a 60).
export const passo30 = (k, dt) => 1 - Math.pow(1 - k, dt * 30);
const CARROS = { carro: 4.3, van: 5.2, onibus: 9.6 };   // comprimento em metros
const DO_OBJETO = ['estado', 'alfa', 'ang', 'resistencia', 'y', 'yAlvo', 'descendo', 'vy', 'lado', 'vang', 't'];

// Imagens que um filme usa além das peças da partida (o preparo da fase baixa antes).
export const imagensDoFilme = (roteiro, fichas) => [...roteiro.imagens, ...(roteiro.inimigos || []).map((id) => fichas.veiculos[id].visual).filter((v) => v.modo === 'pintado').map((v) => v.pintado.arquivo), ...(roteiro.carros ? Object.keys(CARROS).map((o) => fichas.cenarios.ponte.objetos[o].arquivo) : [])];

// As imagens que só o filme usa saem da memória quando ele acaba (ou quando outra coisa vai ser jogada).
export function pedirDoFilme(p, urls) {
  const s = p.imagensFilme || (p.imagensFilme = new Set());
  for (const u of urls) { if (!temImagem(u)) s.add(u); imagem(u); }
}
export function soltarDoFilme(p) {
  if (!p.imagensFilme) return;
  soltarImagens(p.imagensFilme); for (const u of p.imagensFilme) p.aquecidos.delete('img|' + u);
  p.imagensFilme = null;
}

export class Filme extends ReprodutorCena {
  constructor(roteiro, partida, rec) {
    super({ id: roteiro.id, titulo: roteiro.titulo, final: null, quadros: roteiro.falas.map((q) => ({ imagem: null, ...q })) }, rec);
    this.partida = partida; this.rot = roteiro; this.T = 0; this.plano = -1; this.estado = 'carregando';
    this.tent = []; this.carros = []; this.gotas = []; this.polvo = null; this.somFeito = 0;
    this.titulo = null; this.luz = 0; this.sorte = 7; this.tEspera = 0; this.quadro60 = 0; this.telas = new Map();
    this.leve = partida.qualidade.perfil === 'leve'; this.fator = this.leve ? 0.5 : 1;   // menos gotas, bolhas e brilhos
    // a duração de cada fala vem do arquivo de voz: trocar a gravação não corta nada
    this.dura = roteiro.falas.map((q) => this.duracaoFala(q) || q.dura);
    this.imagens = imagensDoFilme(roteiro, partida.f);
    pedirDoFilme(partida, this.imagens);
    // v0.58.0: trocas: [{ t, solta: [folhas], pede: [folhas] }] = folhas que saem e entram no meio do filme. As que vão entrar já descem
    // para o cache do navegador, sem abrir (não gastam memória de imagem).
    // semChefe: a folha do chefão da fase sai já no começo (partida nova pede de novo).
    if (roteiro.semChefe) for (const id in partida.artesChefes || {}) { partida.artesChefes[id].esquecerGraficos(true); partida.aquecidos.delete('chefe|' + id); }
    this.trocas = (roteiro.trocas || []).slice(); this.esquentar = [];
    for (const q of this.trocas) for (const u of q.pede) fetch(u).then((r) => r.blob()).catch(() => {});
    this.montarPalco(partida);
  }

  // Tudo o que não for trocado aqui (fichas, chão, cenário, tela) é lido da partida.
  montarPalco(q) {
    const p = this.p = Object.create(q), pt = q.particulas, x = this.rot.palco, ft = q.fichaTanque;
    const objetos = q.cenario.objetos;
    this.guardado = { crateras: q.terreno.crateras.map((c) => ({ ...c })), blocos: q.cenario.maxBlocos,
      objetos: objetos.map((o) => { const g = {}; for (const k of DO_OBJETO) g[k] = o[k]; return g; }), ativos: q.cenario.destrutiveis.ativos.slice() };
    if (this.limparChao) this.limparChao(q);
    q.cenario.maxBlocos += 6;   // o chão do filme não expulsa o da partida
    p.mundo = criarMundo(q.mapa.gravidade); p.chao = criarChao(p.mundo, q.terreno, q.mapa.atritoChao);
    p.tanque = criarVeiculo(p.mundo, ft, q.f.armas[ft.canhao.arma], x, this.altura(x) + 1.5, 1, q.tanque.equipe);
    p.tanque.terreno = q.terreno;
    if (p.tanque.voa) { const c = p.tanque.chassi, V = c.getPosition().constructor; c.setTransform(new V(x, this.altura(x) + ft.voo.altura[0]), 0); }   // no filme, o Netuno voa baixo
    p.drone = criarSuporte(q.fichaDrone, q.f.armas[q.fichaDrone.arma], p.tanque); p.drone.posicionar(x - 3, p.tanque.y + 5);
    p.camera = new Camera(q.camera.cfg, this.r.W, q.camera.H); p.camera.ppmBase = q.camera.ppmBase; p.camera.posicionar(x, p.tanque.y);
    p.particulas = new Particulas(pt.n, pt.na, pt.f, pt.ne);
    p.particulas.densidade = pt.densidade; p.particulas.maximo = pt.maximo; p.particulas.camadas = pt.camadas;   // as telas de camada são as mesmas
    p.torres = []; p.veiculos = [p.tanque]; p.inimigos = []; p.chefe = null; p.sinaisModulos = {}; p.tempo = q.tempo;
    p.tmpFumaca = { x: 0, y: 0 };
  }
  // Fim, pulo ou erro: devolve o que era da partida, cala os sons do filme e solta as telas extras.
  soltar() {
    if (this.solto) return;
    this.solto = true;
    const q = this.partida, g = this.guardado, cen = q.cenario, s = this.r.sons;
    s.pararFalas(); this.calarContinuos(); s.calarEfeitos();
    if (g) {
      const marcas = q.terreno.crateras, tinha = JSON.stringify(marcas) !== JSON.stringify(g.crateras) ? [...marcas, ...g.crateras] : [];
      if (g.amostras) q.terreno.amostras.set(g.amostras);
      if (tinha.length) { marcas.length = 0; marcas.push(...g.crateras); for (const c of tinha) cen.terrenoMudou(c.x - c.raio - 1, c.x + c.raio + 1); while (cen.sujos.length) cen.repintar(cen.sujos.shift()); }
      cen.objetos.forEach((o, i) => Object.assign(o, g.objetos[i]));
      cen.destrutiveis.ativos.length = 0; cen.destrutiveis.ativos.push(...g.ativos);
      cen.maxBlocos = g.blocos; cen.podarBlocos(q.camera);
    }
    for (const c of q.particulas.camadas) c.cheia = false;
    for (const c of this.telas.values()) c.width = c.height = 0;
    this.telas.clear();
    soltarDoFilme(q);
    if (this.pecasRetrato) { for (const c of this.pecasRetrato.values()) c.width = c.height = 0; this.pecasRetrato = null; }
    this.tent = []; this.carros = []; this.gotas = []; this.polvo = null;
  }
  // Um erro no filme nunca trava a fase: avisa no console, solta tudo e acaba (não conta como assistido).
  falhou(e) {
    console.warn('Filme "' + this.rot.id + '" parou: ' + ((e && e.stack) || e));
    this.erro = e; this.pulou = true; this.estado = 'fim';
    try { this.soltar(); } catch (e2) { console.warn('Filme: ' + e2); }
  }
  pular() { super.pular(); this.calarContinuos(); }
  calarContinuos() { this.r.sons.continuo('mar', 'fundo_do_mar', 0, false); }
  pronto() { return this.imagens.every((u) => { const im = imagem(u); return im.pronta || im.erro; }); }
  // Com a tela ainda preta: cria o Polvo e pinta uma vez, numa escala minúscula, o que cada plano estreia
  // (um item de roteiro.aquecer por quadro). Devolve true quando acabou.
  aquecer() {
    const l = this.rot.aquecer || [], i = this.aquecido = (this.aquecido ?? -1) + 1, ctx = this.p.tela.ctx;
    if (!i) { if (this.rot.polvo === false) return false; this.chamarPolvo(this.rot.palco); this.mexerPolvo(this.rot.palco, -60); return false; }
    if (i > l.length) return true;
    ctx.save(); ctx.globalAlpha = 0.01;
    try { ctx.setTransform(0.001, 0, 0, 0.001, 0, 0); l[i - 1](this, ctx); } finally { ctx.restore(); this.p.tela.modoTela(); }
    return false;
  }
  // Música e motor deste instante (partida.atualizarSom). comMotor pode ser um número: 0.35 = motor mais baixo.
  get musica() { let m = this.rot.musica[0]; for (const q of this.rot.musica) if (this.T >= q.t) m = q; return m; }
  get comMotor() { return this.estado === 'tocando' && this.plano >= 0 && this.rot.planos[this.plano].comMotor; }
  // A música do chefe ainda vai entrar neste filme?
  get faltaChefe() { return this.rot.musica.some((q) => q.faixa === 'chefe' && q.t > this.T); }
  // Acontece ou não neste quadro, "vezes" por segundo em média, com qualquer passo.
  chance(dt, vezes) { return Math.random() < dt * vezes; }
  get terminou() { return this.estado === 'fim'; }
  rnd() { this.sorte = (this.sorte * 16807) % 2147483647; return this.sorte / 2147483647; }

  atualizar(dt, ent) { try { this.avancar(dt, ent); } catch (e) { this.falhou(e); } }
  desenhar(ctx) {
    if (this.erro) { this.partida.tela.modoTela(); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, this.r.W, this.r.H); return; }
    try { this.pintar(ctx); } catch (e) { for (let i = 0; i < 12; i++) ctx.restore(); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; this.falhou(e); }
  }

  avancar(dt, ent) {
    if (this.estado === 'fim') return;
    if (this.estado === 'carregando') { this.tEspera += dt; if (!this.pronto() && this.tEspera < this.cfg.esperarCarregar) return; if (!this.aquecer()) return; this.estado = 'tocando'; }
    if (this.estado === 'saindo') {
      this.T += dt; this.tSaida += dt;
      // a tela escurece: o chão em volta do tanque da partida fica pronto agora, um pedaço por quadro
      const g = this.volta || (this.volta = this.partida.cenario.passosPreparar(this.partida.camera)); g.next();
      if (this.tSaida > (this.pulou ? this.cfg.saidaPulando : this.cfg.saida)) { this.estado = 'fim'; this.soltar(); }
      return;
    }
    if (this.pediuPular(ent, this.T > this.cfg.travaPular)) { this.pular(); return; }
    // espera: na troca, o relógio do filme para (até tantos segundos) enquanto a folha nova abre
    if (this.espera > 0) { this.espera -= dt; if (this.esquentar.length) return; this.espera = 0; }
    this.T += dt; this.tGeral = this.T;
    // folha que se perdeu no meio do filme (memória cheia): pede de novo
    if ((this.tFolhas = (this.tFolhas || 0) + dt) > 0.5) { this.tFolhas = 0; for (const u of this.partida.imagensFilme || []) if (!temImagem(u)) imagem(u); }
    if (this.trocas.length && this.T >= this.trocas[0].t) this.trocar(this.trocas.shift());
    const R = this.rot, sons = this.r.sons;
    let k = R.planos.findIndex((q) => this.T < q.ate); if (k < 0) k = R.planos.length - 1;
    if (k !== this.plano) { this.plano = k; const q = R.planos[k]; if (q.montar) q.montar(this); }
    const q = R.planos[k];
    if (q.adiantar && ++this.quadro60 % 4 === 0) this.adiantarPalco(q.adiantar);
    if (q.passo) q.passo(this, dt, this.T - q.de);
    if (q.mar !== undefined) sons.continuo('mar', 'fundo_do_mar', q.mar, true); else this.calarContinuos();
    while (this.somFeito < R.sons.length && R.sons[this.somFeito].t <= this.T) { const s = R.sons[this.somFeito++]; sons.tocar(s.som, this.p.camera.x + (s.lado || 0)); }
    const qf = R.falas.findIndex((f, i) => this.T >= f.t && this.T < f.t + this.dura[i] + 0.5);
    if (qf !== this.i) {
      if (this.fala) { this.fala.parar(); this.fala = null; }
      this.i = qf; if (qf >= 0) this.fala = sons.falar(this.urlFala(this.cena.quadros[qf]));
    }
    this.t = qf >= 0 ? this.T - R.falas[qf].t + this.cfg.atrasoFala : 0;
    if (this.T >= R.duracao) { this.estado = 'saindo'; this.tSaida = 0; }
  }
  trocar(q) {
    const p = this.partida, s = p.imagensFilme, fora = s ? q.solta.filter((u) => s.has(u)) : [];
    soltarImagens(fora); for (const u of fora) { s.delete(u); p.aquecidos.delete('img|' + u); }
    pedirDoFilme(p, q.pede); this.esquentar = q.pede.slice(); this.espera = q.espera || 0;
  }
  // Enquanto a cena é só uma pintura, deixa pronto o chão do próximo plano do mundo (um pedaço por vez).
  adiantarPalco(x) {
    if (this.adiantaX !== x) { this.adiantaX = x; const c = new Camera(this.p.camera.cfg, this.p.camera.W, this.p.camera.H); c.ppmBase = this.p.camera.ppmBase; c.x = x; this.adianta = this.p.cenario.passosPreparar(c); }
    this.adianta.next();
  }

  // ------------------------------------------------------------ palco
  altura(x) { return this.p.terreno.alturaEm(x); }
  // Tira do caminho o que está parado na pista entre x0 e x1 (soltar devolve).
  limparPista(x0, x1) { const p = this.p; p.cenario.destrutiveis.tirar(x0, x1); }
  colocar(v, x) {
    const c = v.chassi.getPosition(), dx = x - c.x, dy = this.altura(x) - this.altura(c.x), V = c.constructor;
    for (const b of [v.chassi, ...v.rodas]) { const q = b.getPosition(); b.setTransform(new V(q.x + dx, q.y + dy), 0); b.setLinearVelocity(new V(0, 0)); }
    v.atualizar(0.0001, 0);
  }
  chamarPolvo(x, y) {
    if (this.polvo) { this.polvo.x0 = x; this.mexerPolvo(x, 0); return this.polvo; }
    const p = this.p, c = new Chefe(p.mundo, p.f.chefes.polvo, p.f.armas, x, y ?? this.altura(x) + 0.5, -1, 2);
    for (const b of [c.chassi, ...c.rodas]) b.setType('static');
    c.x0 = x; this.polvo = c; return c;
  }
  // Leva a cabeça para (x, altura acima da pista, giro) sem física.
  mexerPolvo(x, sobe, giro) {
    const c = this.polvo, r = c.ficha.rodas, q = c.chassi.getPosition(), V = q.constructor, m = c.ficha.chassi.largura / 2;
    const a = this.altura(x - m), b = this.altura(x + m), ang = Math.atan2(b - a, 2 * m) + (giro || 0), y = (a + b) / 2 + r.raio - r.alturaY + sobe, ca = Math.cos(ang), sa = Math.sin(ang);
    c.chassi.setTransform(new V(x, y), ang);
    c.rodas.forEach((w, i) => w.setTransform(new V(x + r.posicoesX[i] * ca - r.alturaY * sa, y + r.posicoesX[i] * sa + r.alturaY * ca), ang));
  }
  novoTentaculo(x, vez) { const t = new Tentaculo(this.p.f.chefes.polvo.tentaculos, { ficha: this.p.f.chefes.polvo }, x, 2, vez); t.espera = 99; t.montar((q) => this.altura(q), 0); this.tent.push(t); return t; }
  // Água: gotas redondas que esticam na direção em que voam, e uma coluna de espuma.
  respingo(x, y, n, forca) {
    n = Math.ceil(n * this.fator);
    for (let k = 0; k < n; k++) { const a = (55 + Math.random() * 70) * Math.PI / 180, v = (4 + Math.random() * 10) * forca; this.gotas.push({ x: x + (Math.random() - 0.5) * 4 * forca, y: y - 0.5, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: 0.05 + Math.random() * Math.random() * 0.24, cor: ['#ffffff', '#d9f1f5', '#a9d8e0', '#8fc4cf'][k & 3], t: 0 }); }
    for (let k = 0; k < n / 5; k++) this.gotas.push({ x: x + (Math.random() - 0.5) * 4.5 * forca, y: y - 0.6, vx: (Math.random() - 0.5) * 3, vy: (2 + Math.random() * 5) * forca, r: 0.35 + Math.random() * 0.6, cor: '#eefafb', t: 0, espuma: 0.55 });
  }
  fogos(x, y, cor) { const n = this.leve ? 16 : 26; this.r.sons.tocar('fogos', x); for (let i = 0; i < n; i++) { const b = i / n * 6.283, v = i % 2 ? 5 : 3; this.gotas.push({ x, y, vx: Math.cos(b) * v, vy: Math.sin(b) * v + 1.5, r: 0.1, cor: i % 5 ? cor : '#ffffff', t: 0, fogo: true }); } }
  // Drone num lugar fixo em relação ao tanque (dx, dy em metros), com um balanço.
  drone(dx, dy, dt) { const d = this.p.drone, v = this.p.tanque, k = Math.min(1, dt * 5); d.x += (v.x + dx - d.x) * k; d.y += (v.y + dy + Math.sin(this.T * 2.3) * 0.22 - d.y) * k; }
  desenharGotas(ctx) {
    for (const g of this.gotas) {
      const v = Math.hypot(g.vx, g.vy), e = g.espuma ? 1 : 1 + Math.min(2.2, v * 0.13); ctx.globalAlpha = g.fogo ? lim(1.5 - g.t * 1.3, 0, 1) : g.espuma ? g.espuma * Math.max(0, 1 - g.t / 0.9) : 0.92;
      ctx.fillStyle = g.cor; ctx.beginPath(); ctx.ellipse(g.x, g.y, g.r * e, g.espuma ? g.r * (1 + g.t) : g.r / Math.sqrt(e), g.espuma ? 0 : Math.atan2(g.vy, g.vx), 0, 7); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  faiscas(x, y, n) { for (let k = 0; k < n; k++) { const a = Math.random() * 6.28, v = 3 + Math.random() * 7; this.p.particulas.emitir(x, y, Math.cos(a) * v, Math.sin(a) * v, 0.3 + Math.random() * 0.4, 0.1, k % 3 ? '#ffd23f' : '#fff', -12, FAISCA); } }
  fumaca(x, y, cor) { this.p.particulas.emitir(x, y, (Math.random() - 0.5), 1.5 + Math.random() * 1.5, 1.6, 0.6 + Math.random() * 0.5, cor || '#6b625c', 0.7, FUMACA); }
  carro(objeto, x, v, faixa, espelho) { const c = { objeto, x, v, alvo: v, faixa, espelho, quica: this.rnd() * 6, freio: 0 }; this.carros.push(c); return c; }

  // Física e animação do palco, sem jogador, sem inimigos e sem ondas.
  passoMundo(dt, mover) {
    const p = this.p, t = p.tanque, f = p.f.ajustes.fisica;
    t.acelerar(mover || 0); t.atualizar(dt, 0);
    p.mundo.step(dt, f.iteracoesVelocidade, f.iteracoesPosicao);
    if (this.polvo) this.polvo.atualizar(dt, 0);
    p.drone.seguir(t.x, t.y, t.direcao, p.terreno, dt); p.drone.atualizar(dt);
    p.veiculos = this.polvo ? [t, this.polvo] : [t];
    p.fumacasVeiculos(dt);
    for (let i = this.tent.length - 1; i >= 0; i--) {
      const q = this.tent[i], ev = q.atualizar(dt, 1, (x) => this.altura(x));
      if (ev === 'bateu') { p.camera.tremer(0.6); p.particulas.poeira(q.alvoX, this.altura(q.alvoX), 14, p.f.efeitos.poeira.cratera, p.mapa.chao.poeira, 1.6, 3); this.faiscas(q.alvoX, this.altura(q.alvoX) + 0.3, 16); p.abrirCratera({ raio: 1.3, profundidade: 0.1 }, q.alvoX, this.altura(q.alvoX)); this.r.sons.tocar('polvo_pancada', q.alvoX); }
      if (ev === 'agua') { this.respingo(q.bx, this.altura(q.bx) + 1, 40, 1.1); this.r.sons.tocar('polvo_agua', q.bx); }
      if (!q.chassi) this.tent.splice(i, 1);
    }
    for (const c of this.carros) {
      const antes = c.v; c.v += lim(c.alvo - c.v, -14 * dt, 7 * dt); c.freio = mist(c.freio, lim((antes - c.v) / dt / 14, -1, 1) * Math.sign(antes || 1), passo30(0.2, dt));
      c.x += c.v * dt;
      if (Math.abs(antes) > 5 && c.alvo === 0 && this.chance(dt, 15)) p.particulas.poeira(c.x, this.altura(c.x), 1, p.f.efeitos.poeira.cratera, '#e8e2d8', 1, 1);
    }
    for (let i = this.gotas.length - 1; i >= 0; i--) { const g = this.gotas[i]; g.t += dt; g.vy -= 15 * dt * (g.fogo ? 0.28 : g.espuma ? 0.5 : 1); if (g.fogo) { g.vx *= 1 - 1.4 * dt; if (g.t > 1.2) g.t = 9; } g.x += g.vx * dt; g.y += g.vy * dt; if (g.t > 0.3 && g.y < this.altura(g.x) - (g.espuma ? 0.4 : 4) || g.t > 3) this.gotas.splice(i, 1); }
    p.particulas.atualizar(dt);
    const cam = p.camera, tr = cam.cfg.tremor; cam.trauma = Math.max(0, cam.trauma - tr.decaimento * dt);
    const s = cam.trauma * cam.trauma * tr.maximoPx * tr.geral; cam.dx = (Math.random() * 2 - 1) * s; cam.dy = (Math.random() * 2 - 1) * s;
    p.tempo += dt;
  }
  // Câmera do filme: centro x, zoom e onde a pista fica na altura da tela (0 a 1).
  camera(x, zoom, piso) { const c = this.p.camera; c.zoom = c.zoomAlvo = zoom; c.pulso = 0; c.x = x; c.y = this.altura(x) + (piso - 0.5) * 2 * c.meiaAltura; }

  desenharCarros(ctx, faixa) {
    const p = this.p, cam = p.camera, k = p.tela.escala, ob = p.f.cenarios.ponte.objetos;
    for (const c of this.carros) {
      if (c.faixa !== faixa || Math.abs(c.x - cam.x) > cam.meiaLargura + 8) continue;
      const o = ob[c.objeto], im = imagem(o.arquivo); if (!im.pronta) continue;
      const w = CARROS[c.objeto], h = w * o.altura / o.largura, a = Math.atan2(this.altura(c.x + 1) - this.altura(c.x - 1), 2), y = this.altura(c.x) + (faixa === 'frente' ? -0.3 : faixa === 'meio' ? 0 : 0.12);
      ctx.save(); cam.aplicar(ctx, k); ctx.translate(c.x, y); ctx.rotate(a);
      ctx.globalAlpha = 0.3; ctx.fillStyle = '#1a1210'; ctx.beginPath(); ctx.ellipse(0, 0.02, w * 0.48, 0.14, 0, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
      const q = Math.abs(c.v) > 0.5 ? Math.sin(p.tempo * 19 + c.quica) * 0.025 : 0;
      ctx.rotate(-c.freio * 0.035); ctx.translate(0, q); ctx.scale(c.espelho ? -1 : 1, -1);
      ctx.drawImage(im.img, -w / 2, -h, w, h);
      if (c.buzina > 0) { ctx.scale(c.espelho ? -1 : 1, 1); ctx.strokeStyle = '#fff6d0'; ctx.lineWidth = 0.09; ctx.lineCap = 'round'; const lado = c.espelho ? -1 : 1, z = 0.8 + 0.3 * Math.sin(p.tempo * 30); for (const g of [-0.5, 0, 0.5]) { ctx.beginPath(); ctx.moveTo(lado * (w / 2 + 0.25) * 1, -h * 0.6 + g * 0.5); ctx.lineTo(lado * (w / 2 + 0.25 + 0.7 * z), -h * 0.6 + g * 1.4); ctx.stroke(); } }
      ctx.restore();
    }
  }
  // O mundo, na ordem de partida.desenhar(), sem HUD e com o trânsito. Faixas dos carros: 'atras' (pista de lá),
  // 'meio' (pista de cá, passando por trás do tanque) e 'frente' (na beirada, na frente dele).
  desenharMundo(ctx) {
    const p = this.p, cam = p.camera, k = p.tela.escala, cen = p.cenario, atras = this.polvo && this.polvo.atras;
    p.particulas.semFumaca = false; p.particulas.antigos = false; ctx.imageSmoothingQuality = 'low';
    cen.opcoesChao(true, true, true);
    cen.desenharFundo(ctx, cam, true, true, true);
    cam.aplicar(ctx, k);
    if (atras) this.polvo.desenhar(ctx, p.tempo, null);
    for (const t of this.tent) t.desenhar(ctx, true, null);
    cen.desenharChao(ctx, cam); cen.desenharObjetos(ctx, cam, 'atras');
    cam.aplicar(ctx, k);
    for (const t of this.tent) if (t.estado !== 'desce' && t.estado !== 'caido') t.desenhar(ctx, false, null);
    this.desenharCarros(ctx, 'atras'); this.desenharCarros(ctx, 'meio'); cam.aplicar(ctx, k);
    if (this.polvo && !atras) this.polvo.desenhar(ctx, p.tempo, null);
    if (this.comTanque) p.tanque.desenhar(ctx, p.tempo, null);
    for (const t of this.tent) if (t.estado === 'desce' || t.estado === 'caido') t.desenhar(ctx, false, null);
    this.desenharCarros(ctx, 'frente'); cam.aplicar(ctx, k);
    p.particulas.desenhar(ctx, cam, k);
    cam.aplicar(ctx, k); this.desenharGotas(ctx);
    if (this.comTanque) p.drone.desenhar(ctx, p.tempo);
    p.tela.modoTela();
  }

  // ------------------------------------------------------------ pintura viva
  // imagem inteira com câmera; "vida(ctx, t, escala)" desenha por cima em coordenadas da imagem.
  pintura(ctx, url, de, para, k, t, vida, ondaDe) {
    const im = imagem(url), { W, H } = this.r; if (!im.pronta) return;
    const g = im.img, z = mist(de.zoom, para.zoom, k), s = Math.max(W / g.width, H / g.height) * z, vw = W / s, vh = H / s;
    const cx = lim(mist(de.x, para.x, k) * g.width, vw / 2, g.width - vw / 2), cy = lim(mist(de.y, para.y, k) * g.height, vh / 2, g.height - vh / 2);
    ctx.save(); ctx.scale(s, s); ctx.translate(-(cx - vw / 2), -(cy - vh / 2));
    ctx.drawImage(this.telaPintura(url, g), 0, 0);
    // ondaDe = polígonos (pontos em pixels da imagem) só com água: nada de concreto nem de pedra ondulando.
    // Só as fatias que aparecem na tela (no perfil leve, mais grossas).
    if (ondaDe) {
      const a = this.telaAgua(url, g, ondaDe), e = this.leve ? 8 : 4, topo = a.topo, fim = Math.min(g.height, cy + vh / 2);
      const x0 = Math.max(0, Math.floor(cx - vw / 2) - 3), lw = Math.min(g.width - x0, Math.ceil(vw) + 6);
      for (let y = topo + Math.max(0, Math.floor((cy - vh / 2 - topo) / e)) * e; y < fim; y += e) { const f = (y - topo) / (g.height - topo), d = Math.sin(y * 0.16 + t * 2.1) * (0.5 + 1.6 * f), h = Math.min(e + 0.4, g.height - y); ctx.drawImage(a, x0, y - topo, lw, h, x0 + d, y, lw, h); }
    }
    vida(ctx, t); ctx.restore();
  }
  // Telas extras, feitas uma vez e soltas no fim do filme (soltar).
  tela(chave, w, h, pintar) {
    let c = this.telas.get(chave);
    if (!c) { c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h); this.telas.set(chave, c); pintar(c.getContext('2d'), c); }
    return c;
  }
  telaPintura(url, img) { return this.tela(url, img.width, img.height, (g) => g.drawImage(img, 0, 0)); }
  // Só a água da pintura (o resto transparente): dispensa recortar a tela a cada quadro.
  telaAgua(url, img, pols) {
    const topo = Math.min(...pols.flat().map((q) => q[1]));
    const c = this.tela(url + '|agua', img.width, img.height - topo, (g) => { g.beginPath(); for (const pol of pols) pol.forEach(([x, y], i) => (i ? g.lineTo(x, y - topo) : g.moveTo(x, y - topo))); g.clip(); g.drawImage(img, 0, -topo); });
    c.topo = topo; return c;
  }
  // Texto grande que muda de tamanho: a letra é desenhada uma vez e a tela só estica a figura.
  letras(ctx, txt, tam, cor, x, y, escala = 1) {
    const k = this.p.tela.escala, w = tam * (txt.length * 0.85 + 1), h = tam * 1.7;
    const c = this.tela('txt|' + txt + tam, w * k, h * k, (g) => { g.scale(k, k); texto(g, this.r.estilo, txt, w / 2, h / 2, tam, { cor, titulo: true }); });
    ctx.drawImage(c, x - w / 2 * escala, y - h / 2 * escala, w * escala, h * escala);
  }
  gaivotas(ctx, t, lista) {
    ctx.strokeStyle = '#5d4a42'; ctx.fillStyle = '#fffaf0'; ctx.lineJoin = 'round';
    for (const [x, y, v, tam, f] of lista) {
      const px = x + v * t, py = y + Math.sin(t * 0.9 + f) * 6, b = Math.sin(t * 5.5 + f) * 0.55 + 0.25, dir = v < 0 ? -1 : 1;
      ctx.lineWidth = Math.max(0.45, tam * 0.045);   // corpo e asas claros e cheios, com o contorno fino
      ctx.beginPath(); ctx.ellipse(px + dir * tam * 0.1, py + tam * 0.1, tam * 0.4, tam * 0.15, dir * 0.12, 0, 7); ctx.fill(); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(px - tam, py - tam * b); ctx.quadraticCurveTo(px - tam * 0.45, py - tam * (b * 0.9 + 0.32), px, py - tam * 0.1); ctx.quadraticCurveTo(px + tam * 0.45, py - tam * (b * 0.9 + 0.32), px + tam, py - tam * b);
      ctx.quadraticCurveTo(px + tam * 0.45, py - tam * (b * 0.5 - 0.06), px, py + tam * 0.24); ctx.quadraticCurveTo(px - tam * 0.45, py - tam * (b * 0.5 - 0.06), px - tam, py - tam * b); ctx.fill(); ctx.stroke();
    }
  }
  brilhos(ctx, t, x0, x1, y0, y1, n, cor) {
    ctx.fillStyle = cor; n = Math.ceil(n * this.fator);
    for (let i = 0; i < n; i++) { const a = (i * 0.6180339) % 1, b = (i * 0.7548776) % 1, f = Math.sin(t * (1.3 + a) + i * 2.4); if (f < 0.1) continue; const y = y0 + b * (y1 - y0), w = (5 + 22 * b) * f; ctx.globalAlpha = 0.75 * f; ctx.beginPath(); ctx.ellipse(x0 + a * (x1 - x0) + Math.sin(t + i) * 4, y, w, 0.8 + 1.1 * b, 0, 0, 7); ctx.fill(); }
    ctx.globalAlpha = 1;
  }

  zzz(ctx, x, y, tam) { this.letras(ctx, 'Z', 90, '#d8f6f2', x, y, tam / 90); }

  // ------------------------------------------------------------ fundo do mar
  fundoDoMar(ctx, t, o) {
    const { W, H } = this.r, p = this.p, k = p.tela.escala;
    // o que não se mexe (cor da água, pilares da ponte ao longe e as pedras do fundo) vem pronto de duas telas
    const morro = (g, y, amp, l, cor, d) => { g.fillStyle = cor; g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W + 30; x += 30) g.lineTo(x, y + Math.sin(x / l + d) * amp + Math.sin(x / l * 2.7 + d) * amp * 0.35); g.lineTo(W, H); g.fill(); };
    ctx.drawImage(this.tela('mar', W * k, H * k, (z) => {
      z.scale(k, k); const g = z.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#3f9aa0'); g.addColorStop(0.35, '#1d6474'); g.addColorStop(1, '#0a2438'); z.fillStyle = g; z.fillRect(0, 0, W, H);
      for (const [x, w, a] of [[250, 90, 0.5], [1640, 120, 0.6]]) { z.globalAlpha = a; z.fillStyle = '#12394c'; z.fillRect(x, 0, w, H); z.fillStyle = '#1c4c5f'; z.fillRect(x, 0, w * 0.3, H); z.globalAlpha = 1; }
      morro(z, 860, 40, 260, '#0d3247', 1);
    }), 0, 0, W, H);
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 6; i++) { const x = 160 + i * 330 + Math.sin(t * 0.35 + i) * 60, w = 70 + 40 * Math.sin(i * 2 + t * 0.5); const q = ctx.createLinearGradient(0, 0, 0, H * 0.85); q.addColorStop(0, 'rgba(150,230,215,' + (0.13 + 0.05 * Math.sin(t * 0.8 + i * 2)) + ')'); q.addColorStop(1, 'rgba(150,230,215,0)'); ctx.fillStyle = q; ctx.beginPath(); ctx.moveTo(x - w, 0); ctx.lineTo(x + w, 0); ctx.lineTo(x + w * 2.2 - 260, H * 0.85); ctx.lineTo(x - w * 2.2 - 260, H * 0.85); ctx.fill(); }
    ctx.globalCompositeOperation = 'source-over';
    // algas do fundo, em camadas
    const alga = (x, y, h, cor, f) => { ctx.strokeStyle = cor; ctx.lineCap = 'round'; for (const q of [-1, 0, 1]) { ctx.lineWidth = 13 - Math.abs(q) * 3; ctx.beginPath(); ctx.moveTo(x + q * 13, y); const s = Math.sin(t * 1.2 + f + q) * 24; ctx.bezierCurveTo(x + q * 24 + s * 0.3, y - h * 0.4, x + q * 10 - s, y - h * 0.7, x + q * 26 + s, y - h * (1 - Math.abs(q) * 0.25)); ctx.stroke(); } };
    alga(420, 900, 190, '#14506a', 0); alga(1500, 890, 230, '#14506a', 2);
    // o Polvo, pintado à parte para receber a cor da água
    const c = this.polvo;
    if (c && o.polvo !== false) {
      const m = this.tela('polvo', ctx.canvas.width, ctx.canvas.height, () => {});
      const z = m.getContext('2d'); z.setTransform(1, 0, 0, 1, 0, 0); z.clearRect(0, 0, m.width, m.height);
      const ppm = 74 * o.zoom, X = o.x * k, Y = o.y * k, por = () => z.setTransform(ppm * k, 0, 0, -ppm * k, X - c.x0 * ppm * k, Y + this.altura(c.x0) * ppm * k);
      por(); for (const q of this.tent) { q.desenhar(z, true, null); q.desenhar(z, false, null); }
      por(); c.desenhar(z, p.tempo, null);
      z.setTransform(1, 0, 0, 1, 0, 0); z.globalCompositeOperation = 'source-atop'; z.globalAlpha = o.escuro; z.fillStyle = '#0b3348'; z.fillRect(0, 0, m.width, m.height); z.globalAlpha = 1; z.globalCompositeOperation = 'source-over';
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(m, 0, 0); p.tela.modoTela();
      if (this.luz > 0) {   // o olho aceso ilumina a água
        const ex = o.x - 2.75 * ppm, ey = o.y - (c.y - this.altura(c.x0) + 2.55) * ppm, r = 520 * o.zoom * (0.9 + 0.1 * Math.sin(t * 9));
        ctx.globalCompositeOperation = 'lighter'; const q = ctx.createRadialGradient(ex, ey, 10, ex, ey, r); q.addColorStop(0, 'rgba(255,190,70,' + 0.75 * this.luz + ')'); q.addColorStop(0.25, 'rgba(255,140,40,' + 0.28 * this.luz + ')'); q.addColorStop(1, 'rgba(255,120,30,0)');
        ctx.fillStyle = q; ctx.fillRect(ex - r, ey - r, 2 * r, 2 * r); ctx.globalCompositeOperation = 'source-over';
      }
    }
    const pedras = this.tela('pedras', W * k, 140 * k, (z) => { z.scale(k, k); z.translate(0, 140 - H); morro(z, 985, 26, 210, '#071b2b', 3); });
    ctx.drawImage(pedras, 0, H - 140, W, 140); alga(120, 1080, 300, '#0b2c40', 4); alga(1800, 1080, 260, '#0b2c40', 1); alga(1230, 1100, 150, '#0b2c40', 3);
    // bolhas
    const bolha = this.tela('bolha', 48, 48, (z) => { z.strokeStyle = 'rgba(205,245,240,0.75)'; z.fillStyle = 'rgba(190,240,235,0.16)'; z.lineWidth = 4; z.beginPath(); z.arc(24, 24, 21, 0, 7); z.fill(); z.stroke(); });
    for (let i = 0; i < 26 + (o.bolhas || 0); i += this.leve ? 2 : 1) { const a = (i * 0.6180339) % 1, v = 60 + 120 * ((i * 0.7548776) % 1) + (o.bolhas ? 260 : 0), y = H + 60 - ((t * v + a * 1700 * (1 + (i % 3))) % (H + 160)), r = 5 + 15 * ((i * 0.5698403) % 1); const x = (i < 26 ? a * W : o.x + (a - 0.5) * 900) + Math.sin(t * 2 + i) * 12; ctx.drawImage(bolha, x - r, y - r, 2 * r, 2 * r); }
  }

  // ------------------------------------------------------------ quadro
  pintar(ctx) {
    const { W, H } = this.r, c = this.cfg, R = this.rot, q = R.planos[Math.max(0, this.plano)], t = this.T - q.de;
    this.p.tela.modoTela(); ctx.globalAlpha = 1;
    if (this.plano < 0 || this.estado === 'fim') { ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); return; }
    if (this.esquentar.length) {   // folha que entrou no meio do filme: uma por quadro, pintada minúscula, para não engasgar quando aparecer
      const im = imagem(this.esquentar[0]);
      if (im.pronta || im.erro) { this.esquentar.shift(); if (im.pronta) { ctx.save(); ctx.globalAlpha = 0.01; ctx.drawImage(im.img, 0, 0, 1, 1); ctx.restore(); } }
    }
    q.desenhar(this, ctx, t);
    this.p.tela.modoTela(); ctx.globalAlpha = 1;
    if (q.corte === 'escuro' && t < 0.5) { ctx.fillStyle = 'rgba(0,0,0,' + (1 - t / 0.5) + ')'; ctx.fillRect(0, 0, W, H); }
    if (this.T < 0.8) { ctx.fillStyle = 'rgba(0,0,0,' + (1 - this.T / 0.8) + ')'; ctx.fillRect(0, 0, W, H); }
    const prox = R.planos[this.plano + 1]; if (prox && prox.corte === 'escuro' && q.ate - this.T < 0.4) { ctx.fillStyle = 'rgba(0,0,0,' + (1 - (q.ate - this.T) / 0.4) + ')'; ctx.fillRect(0, 0, W, H); }
    if (this.titulo) this.desenharTitulo(ctx, this.titulo);
    const fx = c.faixas * H * suave(this.T / c.entrada);
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, fx); ctx.fillRect(0, H - fx, W, fx);
    if (this.i >= 0) { const f = R.falas[this.i], a = lim((this.T - f.t) / 0.25, 0, 1) * lim((f.t + this.dura[this.i] + 0.5 - this.T) / 0.3, 0, 1), qd = this.cena.quadros[this.i]; if (a > 0) this.desenharLegenda(ctx, qd, a, !this.comLegenda(qd)); }
    if (this.r.podePular && this.estado === 'tocando') this.dicaPular(1);
    if (this.estado === 'saindo') { ctx.fillStyle = 'rgba(0,0,0,' + Math.min(1, this.tSaida / (this.pulou ? c.saidaPulando : c.saida)) + ')'; ctx.fillRect(0, 0, W, H); }
  }
  desenharTitulo(ctx, o) {
    const { W, H } = this.r, t = this.T - o.t; if (t < 0) return;
    const k = lim(t / 0.35, 0, 1), z = 1 + 0.9 * Math.pow(1 - k, 3); ctx.save(); ctx.globalAlpha = k;
    if (o.escurecer) { ctx.fillStyle = 'rgba(0,0,0,' + o.escurecer * k + ')'; ctx.fillRect(0, 0, W, H); }
    ctx.translate(W / 2, H * (o.y || 0.26)); ctx.scale(z, z);
    if (o.cima) this.letras(ctx, o.cima, 46, '#ffffff', 0, -92);
    this.letras(ctx, o.texto, o.tam || 130, this.r.estilo.ui.textoDestaque, 0, 0); ctx.restore();
  }
}
