// ============================================================================
// EFEITOS DOS ATIVOS NOVOS (v0.11.2): Chicletão, Mola Maluca, Guarda-chuva de Aço,
// Chuva de Estalinhos e Bexiga de Tinta — o que fazem no mundo e o desenho.
// Números, cores e sons: data/equipamentos/*-ativos.js e data/armas/.
//
// Desempenho (Xbox limitado pela placa de vídeo):
//  - todo desenho é uma figurinha pré-desenhada uma vez (atlas) e só copiada:
//    guarda-chuva, chiclete nas rodas, poça, mancha de tinta e mola;
//  - nada de tela cheia, filtro ou composição aditiva;
//  - as partículas saem do mesmo estoque das outras (data/ajustes.js, limites):
//    o total na tela não aumenta, só divide o espaço;
//  - grupo "Habilidades novas" do modo laboratório desliga estes desenhos.
// ============================================================================
import { preRenderizar } from '../engine/desenho.js';
import { multPoderes } from '../engine/melhorias.js';
import { guardar } from '../engine/atlas.js';
import { aoLimparGraficos } from '../engine/graficos.js';
import { aplicarModificador, multiplicador } from '../engine/modificadores.js';
import { BRASA, FAISCA } from '../engine/particulas.js';

const figuras = new Map();
let contorno = '#4e3020';

export function configurarEfeitosAtivos(estilo) { contorno = estilo.paleta.contorno; }
// O atlas foi refeito (resolução nova): as figuras também precisam ser.
export function limparFigurasAtivos() { figuras.clear(); }
aoLimparGraficos(limparFigurasAtivos);

// Figurinha desenhada uma vez, de cabeça para baixo (o mundo do jogo tem y para cima).
// desenhar(g, w, h) desenha como numa imagem comum (y para baixo).
function figura(chave, w, h, desenhar) {
  let f = figuras.get(chave);
  if (!f) {
    f = guardar(preRenderizar(w, h, (g) => { g.translate(0, h); g.scale(1, -1); g.lineJoin = 'round'; g.lineCap = 'round'; desenhar(g, w, h); }));
    figuras.set(chave, f);
  }
  return f;
}
function colar(ctx, f, x, y, w, h) { ctx.drawImage(f.canvas, f.x, f.y, f.w, f.h, x, y, w, h); }

// ---------------------------------------------------------------- figuras
const FIG = {
  // Guarda-chuva aberto: cúpula em gomos de duas cores, rebites e cabo em gancho.
  guardachuva(vis) {
    return figura('gc|' + vis.cor + vis.corListra, 192, 132, (g, w) => {
      const cx = w / 2, cy = 74, r = 88, n = 6, passo = 2 * r / n;
      // contorno da cúpula: meia-lua em cima, borda de baixo em ondinhas entre as varetas
      const cupula = () => {
        g.beginPath(); g.arc(cx, cy, r, Math.PI, 0);
        for (let i = n - 1; i >= 0; i--) { const x0 = cx - r + (i + 1) * passo, x1 = x0 - passo; g.quadraticCurveTo((x0 + x1) / 2, cy - 16, x1, cy); }
        g.closePath();
      };
      // cabo em gancho
      g.lineWidth = 6; g.strokeStyle = contorno;
      g.beginPath(); g.moveTo(cx, cy - 20); g.lineTo(cx, 116); g.arc(cx - 10, 116, 10, 0, Math.PI); g.stroke();
      // gomos de duas cores (só dentro da cúpula)
      g.save(); cupula(); g.clip();
      g.fillStyle = vis.cor; g.fillRect(0, 0, w, cy + 4);
      g.fillStyle = vis.corListra;
      for (let i = 1; i < n; i += 2) {
        // gomo: do topo até a borda, esticado para os lados (o recorte da cúpula acerta a forma)
        const xa = cx + (cx - r + i * passo - cx) * 1.9, xb = cx + (cx - r + (i + 1) * passo - cx) * 1.9;
        g.beginPath(); g.moveTo(cx, cy - r); g.lineTo(xa, cy + 60); g.lineTo(xb, cy + 60); g.closePath(); g.fill();
      }
      // brilho de lata
      g.strokeStyle = 'rgba(255,255,255,0.55)'; g.lineWidth = 6;
      g.beginPath(); g.arc(cx, cy, r * 0.75, Math.PI * 1.15, Math.PI * 1.4); g.stroke();
      g.restore();
      g.lineWidth = 6; g.strokeStyle = contorno; cupula(); g.stroke();
      // varetas e ponteira
      g.lineWidth = 3;
      for (let i = 1; i < n; i++) { g.beginPath(); g.moveTo(cx, cy - r); g.lineTo(cx - r + i * passo, cy - 2); g.stroke(); }
      g.beginPath(); g.arc(cx, cy - r - 4, 6, 0, Math.PI * 2); g.fillStyle = vis.corListra; g.fill(); g.lineWidth = 4; g.stroke();
    });
  },
  // Chiclete grudado: massa rosa com fios e bolhas (cobre as rodas).
  chiclete(vis) {
    return figura('ch|' + vis.cor, 200, 72, (g, w, h) => {
      g.fillStyle = vis.cor; g.strokeStyle = contorno; g.lineWidth = 5;
      g.beginPath(); g.moveTo(8, h - 8);
      const ondas = [[30, 18], [62, 30], [96, 12], [130, 26], [164, 16], [192, h - 30]];
      let x = 8;
      for (const [px, py] of ondas) { g.quadraticCurveTo((x + px) / 2, py - 14, px, py); x = px; }
      g.lineTo(w - 8, h - 8); g.closePath(); g.fill(); g.stroke();
      // fios esticados
      g.lineWidth = 4; g.strokeStyle = vis.cor;
      for (const fx of [40, 110, 160]) { g.beginPath(); g.moveTo(fx, h - 10); g.quadraticCurveTo(fx + 6, h - 2, fx + 2, h); g.stroke(); }
      // bolhas
      g.lineWidth = 3; g.strokeStyle = contorno; g.fillStyle = vis.corClara || '#ffd0e6';
      for (const [bx, by, br] of [[58, 40, 9], [120, 44, 6], [150, 34, 5]]) { g.beginPath(); g.arc(bx, by, br, 0, Math.PI * 2); g.fill(); g.stroke(); }
    });
  },
  // Poça rosa no chão (fica onde a bola caiu).
  poca(vis) {
    return figura('po|' + vis.cor, 180, 40, (g, w, h) => {
      g.fillStyle = vis.cor; g.strokeStyle = contorno; g.lineWidth = 4;
      g.beginPath(); g.ellipse(w / 2, h * 0.62, w / 2 - 6, h * 0.3, 0, 0, Math.PI * 2); g.fill(); g.stroke();
      g.fillStyle = vis.corClara || '#ffd0e6';
      g.beginPath(); g.ellipse(w * 0.38, h * 0.55, 18, 5, 0, 0, Math.PI * 2); g.fill();
    });
  },
  // Mancha de tinta (bexiga): borrão com pingos, na cor da ficha.
  tinta(vis) {
    return figura('ti|' + vis.cor, 128, 128, (g, w) => {
      const cx = w / 2, cy = 60;
      g.fillStyle = vis.cor; g.strokeStyle = contorno; g.lineWidth = 4;
      g.beginPath();
      for (let i = 0; i <= 14; i++) {
        const a = i / 14 * Math.PI * 2, r = (i % 2 ? 30 : 44) + (i % 3) * 4;
        const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r * 0.9;
        if (i) g.lineTo(x, y); else g.moveTo(x, y);
      }
      g.closePath(); g.fill(); g.stroke();
      // pingos escorrendo para baixo (tinta fresca) e um respingo solto em cima
      for (const [px, topo, fim, pr] of [[cx - 20, 88, 110, 7], [cx + 8, 92, 118, 6], [cx + 30, 82, 100, 5]]) {
        g.beginPath(); g.moveTo(px - pr * 0.7, topo); g.lineTo(px - pr * 0.6, fim); g.arc(px, fim, pr, Math.PI, 0, true); g.lineTo(px + pr * 0.7, topo); g.closePath();
        g.fill(); g.stroke();
        g.beginPath(); g.rect(px - pr * 0.7 + 2, topo - 8, pr * 1.4 - 4, 12); g.fill();   // emenda sem contorno com a mancha
      }
      g.beginPath(); g.arc(cx + 46, 18, 6, 0, Math.PI * 2); g.fill(); g.stroke();
      g.fillStyle = 'rgba(255,255,255,0.4)'; g.beginPath(); g.ellipse(cx - 12, cy - 14, 12, 7, -0.5, 0, Math.PI * 2); g.fill();
    });
  },
  // Mola de metal (embaixo do tanque no pulo).
  mola(vis) {
    return figura('mo|' + vis.cor, 56, 128, (g, w, h) => {
      const voltas = 6, passo = (h - 16) / voltas;
      g.lineWidth = 9; g.strokeStyle = contorno;
      const caminho = () => { g.beginPath(); g.moveTo(8, 8); for (let i = 0; i < voltas; i++) { g.lineTo(w - 8, 8 + passo * (i + 0.5)); g.lineTo(8, 8 + passo * (i + 1)); } };
      caminho(); g.stroke();
      g.lineWidth = 5; g.strokeStyle = vis.cor; caminho(); g.stroke();
      g.fillStyle = contorno; g.fillRect(2, h - 10, w - 4, 8); g.fillRect(2, 2, w - 4, 8);
    });
  }
};

// Cria (e manda para a GPU) as figuras dos ativos equipados. habilidades = fichas montadas.
export function prepararFigurasAtivos(ctx, habilidades) {
  for (const h of habilidades) {
    if (!h) continue;
    const l = [h.visual, h.efeitoAlvo && h.efeitoAlvo.visual, h.acao && h.acao.efeitoAlvo && h.acao.efeitoAlvo.visual];
    for (const vis of l) {
      if (!vis || !FIG[vis.tipo]) continue;
      colar(ctx, FIG[vis.tipo](vis), 0, 0, 1, 1);
      if (vis.poca) colar(ctx, FIG.poca(vis), 0, 0, 1, 1);
    }
  }
}

// ---------------------------------------------------------------- efeitos no alvo
// Efeito que fica em quem foi acertado (chiclete, tinta). No chefe vale só a fração
// "chefe" do efeito (ex.: 0,25 = um quarto da lentidão). Cópias feitas uma vez.
const doChefe = new WeakMap();
function efeitoPara(ef, chefe) {
  if (!chefe || ef.chefe === undefined || ef.chefe === 1) return ef;
  let c = doChefe.get(ef);
  if (!c) {
    const e = {};
    for (const k in ef.efeito) { const v = ef.efeito[k]; e[k] = typeof v === 'number' ? 1 + (v - 1) * ef.chefe : v; }
    c = { duracao: ef.duracao, efeito: e, visual: ef.visual };
    doChefe.set(ef, c);
  }
  return c;
}

// Chamado pela explosão de uma arma com "efeitoAlvo" (src/game/partida.js, explodir).
export function marcarAlvo(p, v, ef) {
  aplicarModificador(v, efeitoPara(ef, v.chefe));
}

// Respingo e poça onde a arma com efeito caiu.
export function respingo(p, x, y, ef) {
  const vis = ef.visual || {}, pt = p.particulas, n = Math.ceil((vis.respingo || 0) * pt.densidade);
  const cores = vis.cores || [vis.cor];
  for (let i = 0; i < n; i++) {
    const a = Math.PI * (0.15 + 0.7 * Math.random()), v = 3 + Math.random() * 5;
    pt.emitir(x, y + 0.2, Math.cos(a) * v, Math.sin(a) * v, 0.5 + Math.random() * 0.4, 0.1 + Math.random() * 0.1, cores[i % cores.length], -14, BRASA);
  }
  if (vis.poca) {
    const l = p.pocas, chao = p.terreno.alturaEm(x);
    if (y - chao < 1.5) {
      if (l.length >= 4) l.shift();
      l.push({ x, y: chao, t: 0, dur: ef.duracao || 3, vis, larg: vis.larguraPoca || 2.4 });
    }
  }
}

export function atualizarPocas(p, dt) {
  const l = p.pocas;
  for (let i = l.length - 1; i >= 0; i--) { l[i].t += dt; if (l[i].t >= l[i].dur) l.splice(i, 1); }
}

// ---------------------------------------------------------------- tanque
// Guarda-chuva de Aço: efeito no próprio tanque (mesmo formato do Escudo do drone).
export function protecao(p, v, d) {
  aplicarModificador(v, d);
  if (d.visual) p.particulas.anel(v.x, v.y + v.hh + 1, v.hw + 0.8, d.visual.cor);
  p.entrada.vibrar(0, 0.3, 100);
}

// Faíscas no guarda-chuva quando um tiro bate nele (no máximo uma vez a cada 0,12 s).
export function faiscasProtecao(p, v) {
  const m = modComVisual(v, 'guardachuva');
  if (!m || p.tempo - (p.tFaiscaGc || 0) < 0.12) return;
  p.tFaiscaGc = p.tempo;
  const vis = m.def.visual, y = v.y + v.hh + 1.2;
  for (let k = 0; k < 4; k++) {
    const a = Math.PI * (0.2 + 0.6 * Math.random()), s = 4 + Math.random() * 5;
    p.particulas.emitir(v.x + (Math.random() - 0.5) * v.hw * 2, y, Math.cos(a) * s, Math.sin(a) * s, 0.25 + Math.random() * 0.2, 0.08, k % 2 ? '#fff3b0' : vis.corFaisca || '#ffd23f', -10, FAISCA);
  }
}

// Mola Maluca: pousou. Machuca e empurra quem estiver perto, poeira e tranco.
export function quedaMola(p, v, d, queda, equipeJogador) {
  const raio = d.raio, x = v.x, base = v.y - v.hh;
  const mult = multPoderes(v) * v.multDano * multiplicador(v, 'danoCausadoMult') * (d.multDano || 1);
  const forte = Math.min(1, Math.max(0.5, queda / (d.quedaCheia || 7)));   // pulinho baixo bate mais fraco
  for (let i = 0; i < p.alvos.length; i++) {
    const e = p.alvos[i];
    if (!e.vivo || e.equipe === equipeJogador) continue;
    const dx = e.x - x, dist = Math.max(0, Math.abs(dx) - e.hw);
    if (dist > raio || Math.abs(e.y - base) > (e.hh || 1) + 2.5) continue;
    const k = forte * (1 - 0.5 * dist / raio);
    const real = p.estado === 'vitoria' ? 0 : e.receberDano(d.dano * mult * k);
    if (real > 0) p.carregarEspecial(d, real, e);
    e.aplicarImpulso(Math.sign(dx || 1) * (d.empurrao || 0) * k, (d.empurraoVertical || 0) * k);
  }
  // poeira do chão e anel
  const pt = p.particulas, cores = p.mapa.chao.cratera.respingo, n = Math.ceil((d.poeira || 10) * pt.densidade), yc = p.terreno.alturaEm(x) + 0.1;
  for (let i = 0; i < n; i++) {
    const lado = i % 2 ? 1 : -1, s = 3 + Math.random() * 6;
    pt.emitir(x + lado * v.hw * (0.6 + Math.random() * 0.5), yc, lado * s, 1 + Math.random() * 3, 0.5 + Math.random() * 0.4, 0.12 + Math.random() * 0.1, cores[i % cores.length], -12, BRASA);
  }
  const P = p.f.efeitos.poeira.impacto;
  pt.poeira(x, yc, P.quantidade * 2, P, p.mapa.chao.poeira, v.hw * 1.2, 5);
  pt.anel(x, yc, raio, d.visual ? d.visual.corAnel || '#fff3b0' : '#fff3b0');
  p.camera.tremer(d.tremor ?? 0.5);
  p.sons.tocar(d.somQueda, x);
  p.entrada.vibrar(0, 0.8, 200);
}

// ---------------------------------------------------------------- drone
// Ações do drone que não são efeito no tanque (habilidade.acao):
//   chuva      = "quantidade" projéteis caem nos inimigos perto do tanque (Estalinhos)
//   arremesso  = um projétil no inimigo mais perto, chefe primeiro (Bexiga de Tinta)
// Os projéteis saem do drone numa curva calculada para cair no alvo em "tempoVoo" s.
const armasBexiga = new WeakMap();
export function acaoDrone(p, def, equipeJogador) {
  const ac = def.acao, d = p.drone, t = p.tanque, base = p.f.armas[ac.arma];
  // v0.12.0: Olhar de Coruja (carrega e solta um tiro que atravessa) e Enxame (mini-abelhas)
  if (ac.tipo === 'carregado') {
    d.carga = { t: ac.carga, def, faisca: 0 };
    if (ac.somCarga) p.sons.tocar(ac.somCarga, d.x);
    return;
  }
  if (ac.tipo === 'apagao') { p.apagao.soltar(p, def); return; }   // v0.37.0
  if (ac.tipo === 'ima') { p.pelicano.ligarIma(p, def); return; }   // v0.54.0
  if (ac.tipo === 'enxame') {
    p.abelhas.adicionar(ac.quantidade, base, ac, def.duracao);
    if (ac.som) p.sons.tocar(ac.som, t.x);
    return;
  }
  let arma = base;
  if (ac.efeitoAlvo) {
    // duração do efeito = a da habilidade (o Abraço Comprido aumenta)
    let c = armasBexiga.get(def);
    if (!c || c.base !== base) { c = { base, arma: { ...base, efeitoAlvo: { ...ac.efeitoAlvo, duracao: def.duracao } } }; armasBexiga.set(def, c); }
    arma = c.arma;
  }
  const lista = p.alvosAcao || (p.alvosAcao = []);
  lista.length = 0;
  for (let i = 0; i < p.alvos.length; i++) { const e = p.alvos[i]; if (e.vivo && Math.abs(e.x - t.x) <= ac.alcance) lista.push(e); }
  lista.sort((a, b) => (ac.tipo === 'arremesso' && (a.chefe ? 0 : 1) - (b.chefe ? 0 : 1)) || Math.abs(a.x - t.x) - Math.abs(b.x - t.x));
  const g = p.mapa.gravidade * base.gravidadeMult, mult = (d.ficha.multiplicadorDano || 1) * (ac.multDano || 1);   // multDano: nível da peça
  const n = ac.tipo === 'chuva' ? ac.quantidade : 1, usados = Math.min(lista.length, ac.alvosMaximo || 1);
  for (let i = 0; i < n; i++) {
    const e = usados ? lista[i % usados] : null;
    const tx = e ? e.x + (Math.random() - 0.5) * Math.min(e.hw, 1.5) : t.x + t.direcao * (4 + i * 1.3);
    const ty = e ? (e.topo !== undefined ? (e.topo + e.base) / 2 : e.y) : p.terreno.alturaEm(tx);
    const T = ac.tempoVoo * (n > 1 ? 0.8 + 0.4 * Math.random() : 1);
    const x0 = d.x + (Math.random() - 0.5) * 0.4, y0 = d.y - 0.3;
    p.projeteis.disparar(arma, x0, y0, (tx - x0) / T, (ty - y0) / T + 0.5 * g * T, equipeJogador, mult);
  }
  p.sons.tocar(ac.som, d.x);
}

// Olhar de Coruja carregando (v0.12.0): faíscas âmbar puxadas para a boca da arma e, no fim,
// o tiro reto no inimigo mais alinhado com a mira (ou o mais perto do drone).
const bocaCarga = { x: 0, y: 0 };
export function atualizarCarga(p, dt, equipeJogador, mostrar) {
  const d = p.drone, c = d.carga;
  c.t -= dt;
  d.pontaArma(bocaCarga);
  const ac = c.def.acao, cor = (c.def.visual && c.def.visual.cor) || '#ffb437';
  c.faisca -= dt;
  if (mostrar && c.faisca <= 0) {
    c.faisca = 0.05;
    const a = Math.random() * Math.PI * 2, r = 0.9;
    p.particulas.emitir(bocaCarga.x + Math.cos(a) * r, bocaCarga.y + Math.sin(a) * r, -Math.cos(a) * 7, -Math.sin(a) * 7, 0.13, 0.09, cor, 0, FAISCA);
  }
  if (c.t > 0) return;
  d.carga = null;
  if (!p.tanque.vivo) return;
  const arma = p.f.armas[ac.arma], cone = ac.cone * Math.PI / 180;
  let alvo = p.alvoNoCone(d.x, d.y, d.angulo, cone, ac.alcance);
  if (!alvo) {
    let md = ac.alcance * ac.alcance;
    for (let i = 0; i < p.alvos.length; i++) {
      const e = p.alvos[i];
      if (!e.vivo) continue;
      const dx = e.x - d.x, dy = e.y - d.y, d2 = dx * dx + dy * dy;
      if (d2 < md) { md = d2; alvo = e; }
    }
  }
  let ang = d.angulo;
  if (alvo) {
    const ey = alvo.topo !== undefined ? (alvo.topo + alvo.base) / 2 : alvo.y;
    ang = Math.atan2(ey - bocaCarga.y, alvo.x - bocaCarga.x);
    d.anguloAlvo = ang; d.angulo = ang;      // o drone vira junto (a criança vê para onde foi)
  }
  const mult = (d.ficha.multiplicadorDano || 1) * (ac.multDano || 1);
  p.projeteis.disparar(arma, bocaCarga.x, bocaCarga.y, Math.cos(ang) * arma.velocidade, Math.sin(ang) * arma.velocidade, equipeJogador, mult);
  p.efeitoDisparo(bocaCarga.x, bocaCarga.y, ang, arma);
  p.particulas.anel(bocaCarga.x, bocaCarga.y, 0.9, cor);
  if (ac.som) p.sons.tocar(ac.som, d.x);
  p.entrada.vibrar(1, 0.5, 120);
}

// ---------------------------------------------------------------- desenho
function modComVisual(v, tipo) {
  for (let i = 0; i < v.mods.length; i++) { const vis = v.mods[i].def.visual; if (vis && vis.tipo === tipo) return v.mods[i]; }
  return null;
}
// some nos últimos "s" segundos do efeito
const sumir = (m, s) => Math.min(1, m.restante / s);

// Marcas em quem está com efeito (chiclete nas rodas, tinta) e o guarda-chuva aberto.
export function desenharMarcasVeiculo(ctx, v, tempo) {
  if (!v.mods.length) return;
  for (let i = 0; i < v.mods.length; i++) {
    const m = v.mods[i], vis = m.def.visual;
    if (!vis || !FIG[vis.tipo]) continue;
    const torre = v.topo !== undefined;
    if (vis.tipo === 'chiclete') {
      const r = v.ficha.rodas, base = torre ? v.base : r ? v.y + r.alturaY - r.raio : v.y - v.hh;
      // no chefe o efeito é menor (1/4), e o chiclete também: só um pouco nas esteiras
      const k = v.chefe ? 0.5 : 1;
      const w = v.hw * 2.15, h = (torre ? 1 : r ? r.raio * 2.6 : 1) * k * (1 + 0.06 * Math.sin(tempo * 9));
      ctx.globalAlpha = sumir(m, 0.4) * (v.chefe ? 0.85 : 1);
      colar(ctx, FIG.chiclete(vis), v.x - w / 2, base - 0.1, w, h);
    } else if (vis.tipo === 'tinta') {
      const s = Math.min(v.hw * 1.6, 3.8), cy = torre ? (v.base + v.topo) / 2 : (v.corpo ? v.corpo().y : v.y) + v.hh * 0.25;
      ctx.globalAlpha = 0.9 * sumir(m, 0.6);
      colar(ctx, FIG.tinta(vis), v.x - s / 2 + v.hw * 0.1, cy - s / 2, s, s);
    } else if (vis.tipo === 'guardachuva') {
      const ab = Math.min(1, (m.def.duracao - m.restante) / 0.18) * Math.min(1, m.restante / 0.2);
      const w = v.hw * 2.4 * (0.3 + 0.7 * ab), h = v.hw * 2.4 * 0.69;
      ctx.save();
      const q = v.corpo ? v.corpo() : v;
      ctx.translate(q.x, q.y); ctx.rotate(q.angulo * 0.7);
      colar(ctx, FIG.guardachuva(vis), -w / 2, v.hh + 0.1, w, h);
      ctx.restore();
    }
  }
  ctx.globalAlpha = 1;
}

// Mola esticada embaixo do tanque no começo do pulo.
export function desenharMola(ctx, v, mola) {
  if (!mola || !mola.def.visual) return;
  const ext = Math.max(0, 1 - mola.t / 0.35), h = 0.35 + ext * 1.7, w = Math.min(1.3, v.hw * 0.6);
  const r = v.ficha.rodas, base = r ? v.y + r.alturaY - r.raio * 0.5 : v.y - v.hh;
  colar(ctx, FIG.mola(mola.def.visual), v.x - w / 2, base - h, w, h);
}

export function desenharPocas(ctx, p) {
  const l = p.pocas;
  for (let i = 0; i < l.length; i++) {
    const q = l[i], h = q.larg * 0.22;
    ctx.globalAlpha = Math.min(1, (q.dur - q.t) / 0.5);
    colar(ctx, FIG.poca(q.vis), q.x - q.larg / 2, q.y - h * 0.45, q.larg, h);
  }
  ctx.globalAlpha = 1;
}
