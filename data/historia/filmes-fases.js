// ============================================================================
// ROTEIROS (v0.34.0): abertura do jogo e vitórias das fases 1 a 3. Formato: data/historia/filmes.js. A mais:
//   classe   'atores' = usa os personagens de src/game/filme-atores.js (robôs, Aurora, nave, Vórtex, viagem no mapa)
//   palco    metro mais plano da pista daquele mapa, calculado uma vez (FilmeAtores.lugarPlano) e gravado aqui
//   inimigos veículos do exército (as figuras deles entram no preparo)
//   tiro     true = o tanque atira neste filme (o clarão é ensaiado antes de abrir)
//   boca     15 números por segundo (0 a 9): quanto a boca do Vórtex abre. Trocou a voz? Rode ferramentas/boca_do_vortex.py
// ============================================================================
import { suave, mist, passo30 } from '../../src/game/filme.js';
import { IMAGENS_ATORES } from '../../src/game/filme-atores.js';

const H = 'assets/historia/', FIL = (q) => { q.classe = 'atores'; return q; };
// robô que recebe a onda azul: volta ao normal e pula de alegria
const libertar = (r) => { r.liberto = true; r.treme = false; r.vy = 4.5; r.danca = true; };
const VITORIA = [{ t: 0, faixa: 'vitoria', nivel: 'baixinho' }], aquecer = (imagens, inimigos = []) => [...imagens.map((u) => (f, ctx) => f.aquecerFigura(ctx, u)), ...inimigos.map((q) => (f, ctx) => f.aquecerInimigo(ctx, q))];
// comMotor da viagem: o motor do tanque bem mais baixo que na partida (0 a 1 do volume)
const MOTOR = 0.35;
// metros: palco da abertura e a pista onde o exército marcha
const CASA = 250, MARCHA = 640;
const clarear = (f, dt) => { for (const r of f.robos) if (r.liberto) r.mau = Math.max(0, r.mau - dt * 4); };

// Tomada comum das vitórias: tanque no meio, robôs de olhos vermelhos em volta; a Aurora solta a onda azul.
function festaDosRobos(f, X, dt, t, tOnda) {
  const p = f.p, a = f.aurora;
  if (t > tOnda - 0.9 && !f.feito.vem) { f.feito.vem = 1; f.aurora = { x: X - 4, y: f.altura(X) + 13, esc: 1.15 }; }
  if (a) { a.x = mist(a.x, X + 1.2, passo30(2.4 / 30, dt)); a.y = mist(a.y, f.altura(X) + 6.2, passo30(3 / 30, dt)); }
  if (t > tOnda && !f.feito.onda) { f.feito.onda = 1; f.onda(a.x, a.y, '#6fe4ff', 13, 30, libertar); f.r.sons.tocar('onda_azul', X); }
  clarear(f, dt); if (t > tOnda + 0.8) f.festa(X, dt, 3.2);
}

// o tiro vira um clarão e o logotipo pula na tela
function logotipo(f, ctx, t) {
  const k = suave((t - 7.75) / 0.35); if (k <= 0) return;
  const { W, H: A } = f.r, im = f.imagemDe('assets/logo/logo.webp'), z = 1 + 1.6 * Math.pow(1 - k, 2) + 0.012 * Math.sin(t * 3);
  f.p.tela.modoTela(); ctx.fillStyle = `rgba(255,250,225,${0.9 * Math.max(0, 1 - (t - 7.72) / 0.35)})`; ctx.fillRect(0, 0, W, A);
  ctx.save(); ctx.globalAlpha = k; ctx.translate(W / 2, A * 0.33); ctx.scale(z, z); ctx.imageSmoothingQuality = 'high'; ctx.drawImage(im, -590, -155, 1180, 311); ctx.restore(); ctx.imageSmoothingQuality = 'low';
}
const ABERTURA = [...IMAGENS_ATORES, H + 'covil.webp', H + 'abertura-03.webp'];
export const abertura = FIL({
  id: 'abertura', titulo: 'Abertura', duracao: 46, imagens: ABERTURA, inimigos: ['besouro', 'rinoceronte'], polvo: false, mapa: 'campos-ondulados', palco: CASA, tiro: true, aquecer: [...aquecer(ABERTURA, ['besouro', 'rinoceronte']), ...[[1, 0.27], [1, 0.4], [1, 4], [3, 6], [3, 9]].map(([k, t]) => (f, ctx) => f.ensaiar(ctx, k, t)), (f, ctx) => { logotipo(f, ctx, 7.9); f.enviar(ctx); }],
  musica: [{ t: 0, faixa: 'fase', nivel: 'baixinho' }, { t: 12.6, faixa: 'chefe', nivel: 'baixinho' }, { t: 23.6, faixa: 'fase', nivel: 'baixinho' }],
  falas: [
    { t: 0.7, dura: 12.47, fala: 'abertura-01-narrador', quem: 'narrador', legenda: 'Era uma vez um mundo cheio de robôs ajudantes... até que uma inteligência artificial chamada Vórtex resolveu mandar em tudo.' },
    { t: 14.6, dura: 8.59, fala: 'abertura-02-vortex', quem: 'vortex', expressao: 'normal', boca: '01109508406997643100000037519998500299600313323725541079362633322241112211100000000119309998522034215586622224343111000011221000', legenda: 'Ha-ha! Agora todos os robôs obedecem a mim! Os países serão meus!' },
    { t: 24.6, dura: 8.95, fala: 'abertura-03-narrador', quem: 'narrador', legenda: 'Mas um grupo de cientistas protegeu o último QG: a Base Esperança. E lá nasceu uma nova amiga.' },
    { t: 34.9, dura: 5.54, fala: 'abertura-04-aurora', quem: 'aurora', expressao: 'feliz', legenda: 'Olá, pilotos! Eu sou a Aurora. Juntos, vamos recuperar cada país. Preparados?' }
  ],
  sons: [{ t: 7.2, som: 'sinal_mau' }, { t: 8.6, som: 'sinal_mau' }, { t: 13.9, som: 'chefe_entrada' }, { t: 31.4, som: 'onda_azul' }, { t: 42.0, som: 'canhao_pesado' }, { t: 42.15, som: 'explosao' }],
  planos: [
    // 1. a vida boa dos robôs ajudantes... até o sinal do Vórtex
    {
      de: 0, ate: 13.8,
      montar(f) {
        const X = f.X = CASA; f.limparPista(X - 3, X + 3); f.p.torres.length = 0; f.comTanque = false; f.colocar(f.p.tanque, X + 90); f.feito = {};
        f.robo('regador', X - 5.5, { rega: true }); f.robo('caixa', X - 15, { alvo: 2.6 }); f.robo('alegre', X + 1, { danca: true, alto: 2.3 });
        f.robo('regador', X + 8.5, { rega: true, dir: -1, faixa: 'atras' }); f.robo('caixa', X + 15, { alvo: -2, faixa: 'atras' }); f.robo('alegre', X + 5, { alvo: 1.5, alto: 2.2, faixa: 'atras' });
      },
      passo(f, dt, t) {
        const X = f.X, F = f.feito;
        for (const r of f.robos) { if (!r.hip && r.tipo === 'alegre' && r.alvo) r.alvo = Math.sin(t * 1.1) * 3; if (!r.hip && r.tipo === 'caixa') r.alvo = Math.abs(r.x - X) > 11 ? Math.sign(X - r.x) * 2.4 : r.alvo; }
        const hip = (r) => { r.hip = true; r.alvo = 0; r.danca = false; r.rega = false; r.treme = true; r.quando = f.T; };
        if (t > 7.2 && !F.a) { F.a = 1; f.onda(X + 19, f.altura(X) + 11, '#ff3b30', 11, 46, hip); }
        if (t > 8.6 && !F.b) { F.b = 1; f.onda(X + 19, f.altura(X) + 11, '#ff3b30', 11, 46); }
        for (const r of f.robos) if (r.hip) { r.mau = Math.min(1, r.mau + dt * 3); if (f.T - r.quando > 1.3) r.treme = false; if (t > 11) { r.alvo = 3.4; } }
        const m = suave((t - 7) / 2.5); f.tom = m > 0 ? `rgb(${255 - 25 * m | 0},${255 - 105 * m | 0},${255 - 110 * m | 0})` : null;
        f.passoMundo(dt, 0); if (t > 7.2 && t < 9.5) f.p.camera.trauma = Math.max(f.p.camera.trauma, 0.25);
        f.camera(mist(X - 4, X + 1, suave(t / 9)) + 3 * suave((t - 11) / 3), mist(1.85, 1.38, suave(t / 6.5)), 0.78);
      },
      desenhar(f, ctx) { f.desenharMundo(ctx); }
    },
    // 2. o covil: o Vórtex liga a tela gigante, os robôs marcham e obedecem
    {
      de: 13.8, ate: 19.6, corte: 'escuro', adiantar: MARCHA,
      montar(f) { f.tom = null; f.p.camera.dx = f.p.camera.dy = 0; },
      desenhar(f, ctx, t) {
        const perto = t > 3.05, TELA = [411, 119, 524, 298];
        const de = perto ? { zoom: 1.85, x: 0.5, y: 0.36 } : { zoom: 1.0, x: 0.5, y: 0.5 }, para = perto ? { zoom: 2.05, x: 0.5, y: 0.345 } : { zoom: 1.1, x: 0.5, y: 0.47 };
        f.pintura(ctx, H + 'covil.webp', de, para, suave(perto ? (t - 3.05) / 2.7 : t / 3), t, (c) => {
          const [x, y, w, h] = TELA, liga = suave((t - 0.25) / 0.28), mx = x + w / 2, my = y + h / 2, voz = f.boca('vortex');
          if (liga > 0) {   // a tela acende: um risco que abre
            c.save(); c.beginPath(); c.rect(x, my - h / 2 * Math.pow(liga, 3) - 2, w, h * Math.pow(liga, 3) + 4); c.clip();
            c.drawImage(f.tela('fundo da TV', w, h, (z) => { const g = z.createRadialGradient(w / 2, h / 2, 20, w / 2, h / 2, 330); g.addColorStop(0, '#d8372c'); g.addColorStop(0.55, '#8f1a1a'); g.addColorStop(1, '#3c0a10'); z.fillStyle = g; z.fillRect(0, 0, w, h); }), x, y);
            c.save(); c.translate(mx, my); c.rotate(t * 0.5); c.fillStyle = 'rgba(255,120,90,0.10)'; for (let i = 0; i < 9; i++) { c.rotate(6.283 / 9); c.beginPath(); c.moveTo(0, 0); c.lineTo(420, -70); c.lineTo(420, 70); c.fill(); } c.restore();
            c.strokeStyle = 'rgba(255,96,78,0.8)'; c.lineCap = 'round'; for (const [a, b, r, d] of [[62, 62, 46, 1], [w - 62, 58, 48, -1], [58, h - 52, 40, -1], [w - 58, h - 50, 42, 1]]) f.redemoinho(c, x + a, y + b, r * (1 + 0.12 * voz), t * 2.6 * d);
            c.lineWidth = 3; for (const l of [-1, 1]) for (let i = 0; i < 13; i++) { const a = (6 + 34 * voz) * (0.35 + 0.65 * Math.abs(Math.sin(i * 1.7 + t * 14))); c.beginPath(); c.moveTo(mx + l * (142 + i * 8), my + 6 - a); c.lineTo(mx + l * (142 + i * 8), my + 6 + a); c.stroke(); }
            // gestos: ri de braços abertos, manda nos robôs, puxa o mundo para ele
            const ri = suave((t - 0.75) / 0.2) * (1 - suave((t - 2.35) / 0.4)), manda = suave((t - 2.7) / 0.35) * (1 - suave((t - 4.35) / 0.4)), meu = suave((t - 4.5) / 0.4), bate = 0.16 * voz;
            f.vortex(c, mx + 10 * Math.sin(t * 1.3), y + 236 + 26 * (1 - suave((t - 0.3) / 0.5)) - 6 * manda, 0.585 + 0.03 * suave((t - 3) / 2.5), { rindo: ri, humor: manda > 0.5 ? 'bravo' : 'rindo', inclina: 0.07 * Math.sin(t * 2.3) + 0.05 * manda - 0.06 * meu,
              bracos: [0.12 + 0.18 * ri - 0.25 * manda + 0.1 * meu + bate, 0.15 + 0.45 * ri - 0.1 * manda + 1.15 * meu + bate, 0.12 + 0.18 * ri + 0.35 * manda + 0.1 * meu + bate, 0.15 + 0.45 * ri + 0.75 * manda + 1.15 * meu + bate * 2] });
            c.restore();
            c.fillStyle = 'rgba(20,0,0,0.12)'; for (let q = (t * 30) % 7; q < h; q += 7) c.fillRect(x, y + q, w, 2.4);
            if (liga < 1) { c.fillStyle = `rgba(255,225,215,${1 - liga})`; c.fillRect(x, my - 3, w, 6); }
            // os cantos redondos da moldura por cima (mais leve que recortar a TV inteira)
            c.drawImage(f.tela('cantos da TV', w, h, (z) => { z.drawImage(f.imagemDe(H + 'covil.webp'), -x, -y); z.globalCompositeOperation = 'destination-out'; z.beginPath(); z.roundRect(0, 0, w, h, 16); z.fill(); }), x, y);
          }
          // luz: lampadas de alarme e o clarao da tela no chao
          c.globalCompositeOperation = 'lighter'; const p = 0.20 + 0.18 * Math.sin(t * 6); for (const [a, b, r, k] of [[158, 326, 110, p], [289, 350, 70, p], [1054, 350, 70, p], [1185, 326, 110, p], [18, 312, 90, p], [1326, 312, 90, p], [672, 640, 420, (0.10 + 0.16 * voz) * liga]]) f.clarao(c, 'alarme', [[0, 'rgba(255,60,40,1)'], [1, 'rgba(255,40,20,0)']], a, b, r, k); c.globalCompositeOperation = 'source-over';
          // os robôs entram marchando dos dois lados, no mesmo passo, e param de frente para a tela
          const TIPO = ['caixa', 'alegre', 'regador'], fila = (n, y0, h0, meio, passo, atraso) => { for (let i = 0; i < n; i++) { const l = i < n / 2 ? -1 : 1, j = l < 0 ? n / 2 - 1 - i : i - n / 2, alvo = 672 + l * (meio + j * passo), k = 1 - Math.min(1, Math.max(0, (t - atraso) / 2.5)), an = k > 0.01 ? 1 : 0, s = Math.sin(t * 11 + (i % 2) * 0.35); f.roboPintura(c, TIPO[(i + n) % 3], alvo + l * k * 560, y0, h0, -l, Math.abs(s) * (an ? h0 * 0.045 : h0 * 0.10 * voz), an ? s * 0.045 : 0.03 * Math.sin(t * 5 + i)); } };
          fila(6, 585, 104, 62, 122, -0.7); fila(6, 668, 146, 100, 190, -0.3);
        });
      }
    },
    // 3. o exército marcha
    {
      de: 19.6, ate: 24.2, corte: 'escuro',
      montar(f) {
        const X = f.Y = MARCHA; f.limparPista(X - 30, X + 45); f.robos.length = 0; f.p.particulas.limpar(); f.tom = 'rgb(232,150,140)';
        for (const [q, d] of [['besouro', 2], ['besouro', 8], ['rinoceronte', 15], ['besouro', 22], ['rinoceronte', 29], ['besouro', 36]]) f.inimigo(q, X + d).gas = -1;
        f.nave = { x: X + 14, y: f.altura(X) + 8, dir: -1, esc: 0.95 };
      },
      passo(f, dt, t) { const X = f.Y; f.nave.x = mist(X + 15, X + 2, suave(t / 4.6)); f.nave.y = f.altura(X) + 7.6 + Math.sin(t * 2) * 0.4; f.passoMundo(dt, 0); f.p.camera.trauma = Math.max(f.p.camera.trauma, 0.2); f.camera(X + 5 - t * 1.6, 0.98, 0.8); },
      desenhar(f, ctx) { f.desenharMundo(ctx); }
    },
    // 4. a Base Esperança, e a Aurora nasce
    {
      de: 24.2, ate: 34.3, corte: 'escuro', adiantar: CASA - 10,
      montar(f) { f.tom = null; f.nave = null; for (const e of f.exercito) e.destruir(); f.exercito.length = 0; f.p.camera.dx = f.p.camera.dy = 0; },
      desenhar(f, ctx, t) {
        const k = suave((t - 0.5) / 7), n = suave((t - 7.1) / 1.6);
        f.pintura(ctx, H + 'abertura-03.webp', { zoom: 1.02, x: 0.5, y: 0.5 }, { zoom: 2.5, x: 0.66, y: 0.42 }, k, t, (c) => {
          const im = f.telaPintura(H + 'abertura-03.webp', f.imagemDe(H + 'abertura-03.webp'));
          // cachoeiras correndo: faixas da própria pintura descendo
          for (const [x, y, w, h] of [[1252, 250, 60, 250], [1130, 560, 90, 150], [120, 440, 70, 230]]) { c.save(); c.beginPath(); c.roundRect(x, y, w, h, 18); c.clip(); c.globalAlpha = 0.5; const d = (t * 95) % 40; for (let q = -1; q < h / 40 + 1; q++) c.drawImage(im, x, y + (q & 1) * 40 + 20, w, 40, x, y + q * 40 + d, w, 41); c.globalAlpha = 0.5; c.fillStyle = '#ffffff'; for (let i = 0; i < 9; i++) { const u = (t * 0.9 + i * 0.37) % 1; c.fillRect(x + ((i * 53) % w), y + u * h, 2.4, 22); } c.restore(); }
          // a cúpula pulsa
          c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 3; i++) { const u = (t * 0.33 + i / 3) % 1; c.globalAlpha = 0.4 * Math.sin(Math.PI * u); c.strokeStyle = '#8feaff'; c.lineWidth = 7; c.beginPath(); c.ellipse(715, 520, 445, 440, 0, Math.PI * (1.02 + 0.9 * u), Math.PI * (1.1 + 0.9 * u)); c.stroke(); } c.globalAlpha = 1;
          f.brilhos(c, t, 330, 1080, 150, 560, 22, '#fff0b0');
          f.clarao(c, 'nasce', [[0, 'rgba(210,250,255,1)'], [1, 'rgba(120,220,255,0)']], 890, 304, 60 + 260 * n, 0.25 + 0.75 * n); c.globalCompositeOperation = 'source-over';
        });
        if (n > 0) {   // ela cresce para fora da pintura, com raios de luz
          const { W, H: A } = f.r, x = W * 0.5, y = A * 0.44, e = 0.35 + 0.65 * n + 0.08 * Math.sin(Math.min(1, n) * Math.PI);
          ctx.save(); ctx.translate(x, y); ctx.globalAlpha = 0.5 * n; ctx.rotate(t * 0.25); const raio = f.tela('raio', 140, 1000, (z) => { const g = z.createLinearGradient(0, 1000, 0, 0); g.addColorStop(0, 'rgba(200,246,255,0.8)'); g.addColorStop(1, 'rgba(200,246,255,0)'); z.fillStyle = g; z.beginPath(); z.moveTo(62, 1000); z.lineTo(0, 0); z.lineTo(140, 0); z.lineTo(78, 1000); z.fill(); }); for (let i = 0; i < 14; i++) { ctx.rotate(Math.PI / 7); ctx.drawImage(raio, -70, -1000); } ctx.restore();
          ctx.save(); ctx.translate(x, y); ctx.scale(170 * e, -170 * e); ctx.globalAlpha = Math.min(1, n * 1.6); f.desenharAurora(ctx, { x: 0, y: 0, esc: 1.35 }); ctx.restore();
          if (t > 6.9 && t < 7.6) { ctx.fillStyle = `rgba(235,252,255,${0.85 * (1 - Math.abs(t - 7.25) / 0.35)})`; ctx.fillRect(0, 0, W, A); }
        }
      }
    },
    // 5. o tanque, o drone e a Aurora; o tiro abre o logotipo
    {
      de: 34.3, ate: 80, corte: 'escuro', comMotor: MOTOR,
      montar(f) { const X = f.X; f.p.particulas.limpar(); f.gotas.length = 0; f.comTanque = true; f.colocar(f.p.tanque, X - 15); f.p.drone.posicionar(X - 19, f.altura(X) + 9); f.aurora = { x: X - 9, y: f.altura(X) + 5, esc: 1.1 }; f.feito = {}; },
      passo(f, dt, t) {
        const v = f.p.tanque, X = f.X, F = f.feito, a = f.aurora;
        f.passoMundo(dt, v.x < X - 3.5 ? 0.9 : 0); f.drone(-3 - 1.6 * suave((t - 5.2) / 1.2), 4 - 1.3 * suave((t - 5.2) / 1.2), dt);
        const g = t * 1.5, q = suave((t - 5.2) / 1.2); a.x = mist(v.x + 3.6 + Math.cos(g) * 1.6, v.x + 7.2, q); a.y = mist(v.y + 3.1 + Math.sin(g * 1.3) * 0.7, v.y + 2.6, q);
        if (t > 5.4 && t < 7.2) v.girarMira(1, dt * 0.16);
        if (t > 7.65 && !F.tiro) { F.tiro = 1; f.disparar(); }
        f.camera(v.x + 3.4, mist(1.45, 1.28, suave(t / 3)), 0.8);
      },
      desenhar(f, ctx, t) {
        f.desenharMundo(ctx); logotipo(f, ctx, t);
      }
    }
  ]
});

const palco = (f) => { const X = f.X = f.rot.palco; f.p.torres.length = 0; f.limparPista(X - 14, X + 14); f.comTanque = true; f.colocar(f.p.tanque, X - 1.5); f.p.drone.posicionar(X - 4, f.p.tanque.y + 4); f.feito = {}; for (const [q, d, dir, fx] of [['regador', -9, 1, 'frente'], ['alegre', -6.2, 1, 'atras'], ['caixa', 4.6, -1, 'frente'], ['alegre', 7.6, -1, 'atras'], ['regador', 10.4, -1, 'frente']]) f.robo(q, X + d, { dir, faixa: fx, mau: 1, treme: false, alto: 2.3 }); };

// a viagem e o nome da próxima fase que aparece no fim dela
const parada = (t, texto) => ({ t, cima: 'PRÓXIMA PARADA', texto, tam: 118, y: 0.27 });
const viajar = ([viagem, nome]) => [...[2, 5.75, 6.6].map((t) => (f, ctx) => f.ensaiarViagem(ctx, viagem, t)), (f, ctx) => f.ensaiarTitulo(ctx, nome)];
const COLOSSO = [{ rota: 'campos-canion', dur: 5.0, zoom: 2.7, zoomFim: 2.3, nave: 0.5 }, parada(14.4, 'CÂNION DOURADO')];
const FORTALEZA = [{ rota: 'canion-neve', dur: 5.4, zoom: 2.7, zoomFim: 2.35, nave: 0.9 }, parada(12.8, 'PICOS GELADOS')];
const MAMUTE = [{ rota: 'neve-ponte', dur: 5.8, zoom: 2.7, zoomFim: 2.2, dx: 90, extra: tentaculoNaBaia }, parada(23.0, 'TERCEIRA PONTE')];

export const colosso = FIL({
  id: 'vitoria-colosso', viagem: 'campos-canion', titulo: 'Vitória: Colosso', duracao: 16, imagens: IMAGENS_ATORES, polvo: false, mapa: 'campos-ondulados', palco: 390, musica: VITORIA, aquecer: [...aquecer(IMAGENS_ATORES), ...viajar(COLOSSO)],
  falas: [{ t: 2.9, dura: 5.56, fala: 'vitoria-colosso-aurora', quem: 'aurora', expressao: 'feliz', legenda: 'Conseguimos! Os Campos estão livres! Mas o Vórtex fugiu para o deserto...' }],
  sons: [{ t: 6.0, som: 'missil_voo' }, { t: 14.6, som: 'garagem_melhoria' }],
  planos: [
    {
      de: 0, ate: 9,
      montar(f) { palco(f); },
      passo(f, dt, t) {
        const X = f.X; festaDosRobos(f, X, dt, t, 1.5);
        if (t > 5.6) { const u = (t - 5.6) / 3.2; f.nave = { x: mist(X - 19, X + 24, u), y: f.altura(X) + 6.9 + 2.6 * u * u + Math.sin(t * 4) * 0.3, dir: 1, esc: 0.86, ang: 0.12 + 0.1 * Math.sin(t * 5), pane: true, fumaca: 34 }; if (f.aurora) { f.aurora.cara = 'preocupada'; const q = 1 - suave((t - 5.2) / 0.9); f.aurora.y = Math.min(f.aurora.y, f.altura(X) + 3.7 + 2.5 * q); f.aurora.x = Math.max(f.aurora.x, X + 1.2 + 1.1 * (1 - q)); } }
        f.passoMundo(dt, 0); f.drone(t > 5 && t < 7.6 ? -3.4 : -2.2, t > 5 && t < 7.6 ? 2.9 : 4 + 0.5 * Math.sin(t * 5), dt); f.camera(X + 0.8 + 1.5 * suave((t - 5.6) / 3), mist(1.3, 1.08, suave((t - 4.2) / 1.6)), 0.79);
      },
      desenhar(f, ctx) { f.desenharMundo(ctx); }
    },
    {
      de: 9, ate: 60, corte: 'escuro', comMotor: MOTOR,
      montar(f) { f.robos.length = 0; f.iniciarViagem(COLOSSO[0]); f.titulo = COLOSSO[1]; },
      passo(f, dt, t) { f.passoViagem(dt, t); }, desenhar(f, ctx, t) { f.desenharViagem(ctx, t); }
    }
  ]
});

export const fortaleza = FIL({
  id: 'vitoria-fortaleza', viagem: 'canion-neve', titulo: 'Vitória: Fortaleza', duracao: 14.5, imagens: IMAGENS_ATORES, polvo: false, mapa: 'canion-dourado', palco: 390, musica: VITORIA, aquecer: [...aquecer(IMAGENS_ATORES), ...viajar(FORTALEZA)],
  falas: [{ t: 2.8, dura: 5.29, fala: 'vitoria-fortaleza-aurora', quem: 'aurora', expressao: 'feliz', legenda: 'O Cânion Dourado voltou a brilhar! Próxima parada: as montanhas geladas!' }],
  sons: [{ t: 13.0, som: 'garagem_melhoria' }],
  planos: [
    {
      de: 0, ate: 6.6,
      montar(f) { palco(f); },
      passo(f, dt, t) {
        const X = f.X; festaDosRobos(f, X, dt, t, 1.5); f.passoMundo(dt, t > 5 ? 1 : 0); f.drone(-2.2, 4, dt);
        f.camera(X + 0.8, mist(1.25, 1.12, suave(t / 6)), 0.79);
      },
      desenhar(f, ctx, t) {
        f.desenharMundo(ctx);   // o ouro do cânion acende depois da onda azul
        const k = suave((t - 1.8) / 1.5), { W, H: A } = f.r; if (k <= 0) return;
        ctx.globalCompositeOperation = 'lighter'; const g = ctx.createLinearGradient(0, 0, 0, A); g.addColorStop(0, `rgba(255,190,60,${0.10 * k})`); g.addColorStop(1, `rgba(255,170,40,${0.16 * k})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, A); ctx.globalCompositeOperation = 'source-over';
        for (let i = 0; i < 70 * f.fator; i++) { const a = (i * 0.6180339) % 1, b = (i * 0.7548776) % 1, u = (t * (0.16 + 0.12 * a) + b) % 1; f.estrelinha(ctx, a * W + Math.sin(t + i) * 26, A * 0.88 - u * A * 0.72, (7 + 12 * b) * Math.sin(Math.PI * u) * k * (0.6 + 0.4 * Math.sin(t * 9 + i)), i % 4 ? '#ffd84a' : '#fff6cf'); }
      }
    },
    {
      de: 6.6, ate: 60, corte: 'escuro', comMotor: MOTOR,
      montar(f) { f.robos.length = 0; f.iniciarViagem(FORTALEZA[0]); f.titulo = FORTALEZA[1]; },
      passo(f, dt, t) { f.passoViagem(dt, t); }, desenhar(f, ctx, t) { f.desenharViagem(ctx, t); }
    }
  ]
});

// a pontinha de um tentáculo sai da água da baía
function tentaculoNaBaia(g, t) {
  const k = suave((t - 5.6) / 0.8), x = 1545, y = 640; if (k <= 0) return;   // a pontinha de um tentáculo
  g.save(); g.beginPath(); g.rect(x - 80, y - 170, 160, 170); g.clip(); g.strokeStyle = '#3a1f24'; g.lineCap = 'round'; const pts = []; for (let i = 0; i <= 14; i++) { const s = i / 14; pts.push([x + Math.sin(s * 3.1 + t * 2.2) * 32 * s, y + 6 - 128 * k * s + (1 - k) * 40, 15 * (1 - s * 0.72)]); }
  for (const [cor, m] of [['#3a1f24', 4], ['#8a3b45', 0]]) { g.strokeStyle = cor; for (let i = 1; i < pts.length; i++) { g.lineWidth = pts[i][2] * 2 * 0.8 + m; g.beginPath(); g.moveTo(pts[i - 1][0], pts[i - 1][1]); g.lineTo(pts[i][0], pts[i][1]); g.stroke(); } }
  g.fillStyle = '#d9b0a8'; for (let i = 2; i < 13; i += 2) { g.beginPath(); g.arc(pts[i][0] + pts[i][2] * 0.45, pts[i][1], pts[i][2] * 0.3, 0, 7); g.fill(); } g.restore();
  g.strokeStyle = '#ffffff'; for (let i = 0; i < 3; i++) { const u = (t * 0.8 + i / 3) % 1; g.globalAlpha = 0.8 * (1 - u) * k; g.lineWidth = 2; g.beginPath(); g.ellipse(x, y, 12 + 34 * u, 3 + 8 * u, 0, 0, 7); g.stroke(); } g.globalAlpha = 1;
}

export const mamute = FIL({
  id: 'vitoria-mamute', viagem: 'neve-ponte', titulo: 'Vitória: Mamute', duracao: 25.2, imagens: IMAGENS_ATORES, polvo: false, mapa: 'picos-gelados', palco: 394, musica: VITORIA, aquecer: [...aquecer(IMAGENS_ATORES), ...viajar(MAMUTE)],
  falas: [
    { t: 0.8, dura: 7.73, fala: 'vitoria-mamute-01-vortex', quem: 'vortex', expressao: 'bravo', boca: '2494995972993000000000002599654110000000002954432211364841134212114210000001099755611844212315125232511002201024210', legenda: 'Grrr! Vocês venceram desta vez... mas eu tenho mais robôs escondidos!' },
    { t: 12.3, dura: 3.26, fala: 'vitoria-mamute-02-aurora', quem: 'aurora', expressao: 'preocupada', legenda: 'E nós vamos estar prontos. Bom trabalho, pilotos!' }
  ],
  sons: [{ t: 8.35, som: 'mola_queda' }, { t: 9.0, som: 'missil_voo' }, { t: 21.9, som: 'polvo_agua' }, { t: 23.1, som: 'garagem_melhoria' }],
  planos: [
    // 1. o Vórtex resmunga da nave e leva uma bola de neve
    {
      de: 0, ate: 10.6,
      montar(f) { palco(f); f.nave = { x: f.X + 17, y: f.altura(f.X) + 10, dir: -1, esc: 1.0, fumaca: 14 }; },
      passo(f, dt, t) {
        const X = f.X, n = f.nave, F = f.feito, h = f.altura(X), jog = f.robos[1];
        if (!F.bateu) { n.x = mist(n.x, X + 6.2, passo30(1.6 / 30, dt)); n.y = mist(n.y, h + 6.5 + Math.sin(t * 2.4) * 0.35, passo30(2 / 30, dt)); n.ang = 0.05 * Math.sin(t * 9); }
        if (t > 7.65 && !F.joga) { F.joga = 1; jog.liberto = true; jog.vy = 4; f.bola = { x: jog.x + 0.6, y: h + 2.4, t: 0, x0: jog.x + 0.6, y0: h + 2.4 }; }
        if (f.bola) { const b = f.bola; b.t += dt / 0.7; b.x = mist(b.x0, n.x - 0.5, b.t); b.y = mist(b.y0, n.y + 1.7, b.t) + 2.6 * Math.sin(Math.PI * b.t); if (b.t >= 1) { f.bola = null; F.bateu = f.T; n.neve = true; n.pane = true; n.fumaca = 40; f.p.camera.tremer(0.4); for (let i = 0; i < 40; i++) { const a = Math.random() * 6.28, v = 2 + Math.random() * 6; f.gotas.push({ x: n.x - 0.5, y: n.y + 1.7, vx: Math.cos(a) * v, vy: Math.sin(a) * v + 2, r: 0.08 + Math.random() * 0.16, cor: '#ffffff', t: 0, espuma: 0.95 }); } } }
        if (F.bateu) { const u = f.T - F.bateu; n.ang = u * 7.5 * Math.min(1, u * 2); n.x += dt * (2 + 13 * u); n.y += dt * (5 * Math.sin(u * 5) + 4 * u); }
        clarear(f, dt); f.passoMundo(dt, 0); f.drone(-2.2, 4, dt); f.camera(X + 2.2, mist(1.04, 1.12, suave(t / 6)) - 0.08 * suave((t - 8.3) / 1.2), 0.8);
      },
      desenhar(f, ctx) { f.desenharMundo(ctx); if (f.bola) { const p = f.p; p.camera.aplicar(ctx, p.tela.escala); ctx.fillStyle = '#fff'; ctx.strokeStyle = '#8fa9c4'; ctx.lineWidth = 0.05; ctx.beginPath(); ctx.arc(f.bola.x, f.bola.y, 0.3, 0, 7); ctx.fill(); ctx.stroke(); p.tela.modoTela(); } }
    },
    // 2. os robôs livres
    {
      de: 10.6, ate: 16.3,
      montar(f) { f.nave = null; f.feito = {}; },
      passo(f, dt, t) { const X = f.X; festaDosRobos(f, X, dt, t, 0.9); if (f.aurora) f.aurora.cara = t > 4.2 ? 'feliz' : 'preocupada'; f.passoMundo(dt, 0); f.drone(-2.2, 4 + 0.5 * Math.sin(t * 5), dt); f.camera(X + 0.8 + 1.4 * (1 - suave(t)), mist(1.08, 1.2, suave(t / 5)), 0.8); },
      desenhar(f, ctx) { f.desenharMundo(ctx); }
    },
    // 3. a caminho da ponte... e alguma coisa se mexe na baía
    {
      de: 16.3, ate: 80, corte: 'escuro', comMotor: MOTOR,
      montar(f) { f.robos.length = 0; f.iniciarViagem(MAMUTE[0]); f.titulo = MAMUTE[1]; },
      passo(f, dt, t) { f.passoViagem(dt, t); }, desenhar(f, ctx, t) { f.desenharViagem(ctx, t); }
    }
  ]
});
export default { [abertura.id]: abertura, [colosso.id]: colosso, [fortaleza.id]: fortaleza, [mamute.id]: mamute };
