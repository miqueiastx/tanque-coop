// ============================================================================
// ROTEIROS DOS FILMES (v0.33.0) — tocados por src/game/filme.js. Tempos em segundos desde o começo.
//   falas   t = quando começa; dura = duração do arquivo de voz; fala, quem, expressao e legenda como nas cenas
//   sons    eventos de som no tempo certo (lado = metros à esquerda ou à direita do centro da tela)
//   musica  faixa ('fase' = a da fase, 'chefe' ou 'vitoria') e nível (data/audio/mistura.js, musica.niveis) a partir de t.
//           Peça a faixa nova uns segundos antes, num nível baixinho: ela leva um tempo para ficar pronta
//   planos  tomadas: de, ate, corte ('escuro' = passa pelo preto), montar, passo e desenhar;
//           mar = som do mar (0 = na superfície, 1 = no fundo); comMotor = ouve-se o tanque (true, ou 0 a 1 = volume);
//           adiantar = enquanto este plano é só pintura, prepara o chão da ponte em volta desse metro
//   mapa    mapa que serve de palco; palco = metro da pista onde a história acontece; carros = usa os carros da ponte
// Como fazer um filme: docs/COMO-PERSONALIZAR.md
// ============================================================================
import { suave, mist } from '../../src/game/filme.js';

const PONTE = 'assets/historia/abertura-ponte.webp', FIM = 'assets/historia/vitoria-polvo.webp';
// a pista da ponte na pintura (pontos em pixels da imagem de 1344 x 756)
const PISTA = [[112, 374], [300, 346], [480, 319], [600, 316], [760, 327], [1000, 352], [1344, 402]];
const naPista = (x) => { for (let i = 1; i < PISTA.length; i++) if (x <= PISTA[i][0]) { const a = PISTA[i - 1], b = PISTA[i]; return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]); } return 402; };
const M = 450;   // metros: o ponto mais alto da ponte, onde o Polvo sobe

function baia(f, ctx, t) {
  f.pintura(ctx, PONTE, { zoom: 1.02, x: 0.5, y: 0.45 }, { zoom: 1.5, x: 0.37, y: 0.78 }, suave(t / 7.6), t, (c) => {
    f.brilhos(c, t, 40, 760, 415, 740, 60, '#fff0c0');
    for (let i = 0; i < 9; i++) { const dir = i % 2 ? 1 : -1, x = 112 + ((((i * 171 + dir * t * (13 + i % 3 * 3)) % 1232) + 1232) % 1232), y = naPista(x), e = 0.5 + 0.9 * x / 1344; c.fillStyle = ['#c8402c', '#f2b632', '#ffffff', '#3f78a8', '#5b8f4a'][i % 5]; c.fillRect(x - 4 * e, y - 7 * e, 8 * e, 3.6 * e); c.fillStyle = '#ffe9a0'; c.fillRect(x + dir * 4 * e - 0.8, y - 5 * e, 1.8, 1.6); }
    f.gaivotas(c, t, [[180, 250, 20, 13, 0], [230, 275, 21, 10, 1.4], [120, 285, 19, 9, 2.6], [820, 180, -14, 11, 3], [880, 200, -13, 8, 4.4]]);
  }, AGUA_PONTE);
}

// a água de cada pintura (polígonos em pixels da imagem)
const AGUA_PONTE = [[[0, 445], [295, 445], [295, 528], [548, 528], [548, 455], [740, 466], [980, 512], [1150, 536], [1344, 582], [1344, 756], [0, 756]]];
const AGUA_FIM = [[[590, 400], [880, 400], [1000, 470], [620, 470]], [[0, 400], [235, 400], [235, 470], [0, 470]]];
const TITULO = { t: 38.4, cima: 'FASE 4', texto: 'TERCEIRA PONTE' }, CONTINUA = { t: 26.6, texto: 'Continua...', y: 0.5, tam: 110, escurecer: 0.6 };
const MAR = { x: 1010, y: 905, zoom: 1, escuro: 0.5, bolhas: 0 };

export const abertura = {
  id: 'abertura-ponte', titulo: 'Terceira Ponte', duracao: 41.5, imagens: [PONTE], mapa: 'terceira-ponte', palco: M, carros: true,
  falas: [
    { t: 0.6, dura: 11.26, fala: 'abertura-ponte-01-narrador', quem: 'narrador', legenda: 'A baía parecia tranquila. Parecia... Porque, lá no fundo, uma coisa enorme estava dormindo.' },
    { t: 12.6, dura: 8.89, fala: 'abertura-ponte-02-vortex', quem: 'vortex', expressao: 'normal', legenda: 'Acorda, meu polvo! Está na hora de pegar uma ponte... só pra mim! Ha, ha, ha!' },
    { t: 28.4, dura: 5.78, fala: 'abertura-ponte-03-aurora', quem: 'aurora', expressao: 'preocupada', legenda: 'Pilotos, o polvo do Vórtex tomou a ponte! A cidade inteira está presa do outro lado!' },
    { t: 34.6, dura: 3.37, fala: 'abertura-ponte-04-aurora', quem: 'aurora', expressao: 'feliz', legenda: 'Liguem os motores. Vamos abrir esse caminho, juntos!' }
  ],
  sons: [{ t: 6.6, som: 'polvo_agua' }, { t: 14.3, som: 'polvo_olho' }, { t: 23.0, som: 'polvo_agua' }, { t: 24.6, som: 'polvo_aviso' }, { t: 27.0, som: 'polvo_agua' }, { t: 28.1, som: 'polvo_pancada' }, { t: 38.3, som: 'chefe_entrada' }],
  musica: [{ t: 0, faixa: 'fase', nivel: 'baixinho' }, { t: 6.6, faixa: 'fase', nivel: 'fundo' }, { t: 16, faixa: 'chefe', nivel: 'fundo' }, { t: 22.8, faixa: 'chefe', nivel: 'chefe' }],
  // antes do primeiro quadro, com a tela preta: pinta uma vez o que cada plano estreia
  aquecer: [(f, ctx) => baia(f, ctx, 0), (f, ctx) => f.fundoDoMar(ctx, 0, MAR), (f, ctx) => { f.zzz(ctx, 0, 0, 50); f.desenharTitulo(ctx, { ...TITULO, t: -1 }); }],
  planos: [
    // 1. a baía, tranquila
    { de: 0, ate: 6.6, mar: 0, adiantar: M, desenhar: baia },
    // 2. mergulho: o Polvo dormindo; o Vórtex acorda ele
    {
      de: 6.6, ate: 21.8, mar: 1, adiantar: M,
      montar(f) { f.limparPista(M - 90, M + 60); f.chamarPolvo(M); f.mexerPolvo(M, 0); f.tent.length = 0; for (const [d, v] of [[-3.6, 0], [2.6, 1], [4.6, 2]]) { const t = f.novoTentaculo(M + d, v); t.lado = d < 0 ? -1 : 1; t.estado = 'morto'; t.vivo = false; } },
      passo(f, dt, t) {
        const p = f.p, c = f.polvo; p.tempo += dt;
        const acordou = t > 7.7, subiu = Math.max(0, t - 13.6);
        c.abrirOlho(acordou && !(t > 8.15 && t < 8.35) && !(t > 8.6 && t < 8.75)); c.atualizar(dt, 0);
        f.luz = mist(f.luz, acordou ? c.olho : 0, 1 - Math.pow(0.85, dt * 30));
        for (const q of f.tent) { if (!acordou) { q.tempo += dt * 0.35; q.passar('mole', 1, 0); for (let i = 0; i < q.n; i++) q.angulos[i] = 40 * (1 - q.s[i]) - 8 + 10 * Math.sin(q.tempo * 2 + q.s[i] * 5 + q.fase); q.funda = 0; q.montar(() => f.altura(M), 0); } else { if (q.estado === 'morto') { q.vivo = true; q.mudar('alto'); q.espera = 99; } q.funda = 0; q.atualizar(dt, 1, () => f.altura(M)); } }
        f.subiu = subiu;
      },
      desenhar(f, ctx, t) {
        const s = f.subiu || 0, treme = t > 7 && t < 8.4 ? Math.sin(t * 70) * 5 : 0;
        const o = { x: 1010 + treme, y: 905 - 420 * s * s + Math.sin(t * 1.3) * 4, zoom: 0.92 + 0.012 * t + 0.1 * suave((t - 7.4) / 1.4), escuro: mist(0.82, 0.38, f.luz), bolhas: s > 0 ? 60 : 0 };
        const k = suave(t / 0.9), { W, H } = f.r;
        if (k < 1) {   // a linha da água sobe pela tela: a câmera mergulha
          baia(f, ctx, 6.6 + t); f.p.tela.modoTela(); ctx.save(); ctx.beginPath(); ctx.moveTo(0, H); const y0 = H * (1 - k) * 1.05 - 30 * k;
          const linha = () => { for (let x = 0; x <= W; x += 24) ctx.lineTo(x, y0 + Math.sin(x / 90 + t * 9) * 26 + Math.sin(x / 37 - t * 7) * 9); }; linha(); ctx.lineTo(W, H); ctx.clip();
          f.fundoDoMar(ctx, t, o); ctx.restore(); f.p.tela.modoTela(); ctx.beginPath(); ctx.moveTo(-10, y0); linha(); ctx.strokeStyle = '#e8fbf7'; ctx.lineWidth = 16; ctx.stroke(); return;
        }
        f.fundoDoMar(ctx, t, o);
        if (t < 7.2) for (let i = 0; i < 3; i++) { const u = ((t * 0.42 + i / 3) % 1); ctx.globalAlpha = Math.sin(u * Math.PI) * 0.9; f.zzz(ctx, 760 - u * 130 + Math.sin(u * 9) * 18, 480 - u * 250, 44 + 46 * u); ctx.globalAlpha = 1; }
      }
    },
    // 3. na ponte: trânsito, tremor, os tentáculos e a cabeça tomam a pista
    {
      de: 21.8, ate: 32.3, corte: 'escuro', mar: 0,
      montar(f) {
        f.tent.length = 0; f.luz = 0; f.polvo.atras = true; f.mexerPolvo(M + 9, -16); f.polvo.abrirOlho(false); f.comTanque = false; f.feito = {};
        f.colocar(f.p.tanque, M - 70); f.p.particulas.limpar();
        f.carro('carro', M - 38, 13, 'frente', false); f.carro('onibus', M - 27, 11, 'frente', false); f.carro('van', M - 2, 12, 'frente', false);
        f.carro('carro', M + 26, -12, 'atras', true); f.carro('van', M + 40, -12, 'atras', true);
      },
      passo(f, dt, t) {
        const F = f.feito, p = f.p;
        if (t > 0.9 && !F.a) { F.a = 1; p.camera.tremer(0.45); for (const c of f.carros) if (c.faixa === 'frente' && c.x < M - 6) c.alvo = 0; }
        if (t > 1.2 && !F.b) { F.b = 1; p.camera.tremer(0.5); f.novoTentaculo(M + 6, 0); f.respingo(M + 6, f.altura(M + 6) + 1, 70, 1.3); }
        if (t > 1.9 && !F.c) { F.c = 1; f.novoTentaculo(M + 13, 1); f.respingo(M + 13, f.altura(M + 13) + 1, 60, 1.2); }
        if (t > 2.8 && !F.d) { F.d = 1; f.tent[0].avisar(M - 5); }
        if (t > 4.7 && !F.e) { F.e = 1; for (const c of f.carros) if (c.x < M) { c.alvo = -9; } }
        if (t > 4.6 && t < 6.3) { const u = (t - 4.6) / 1.7; f.mexerPolvo(M + 9, -15 + 29 * Math.sin(Math.min(1, u) * 2.0) * 0.62 - Math.max(0, u - 0.5) * 6.1, 0.12 * Math.sin(u * 5)); if (u > 0.42 && f.polvo.atras) { f.polvo.atras = false; } if (!F.g) { F.g = 1; f.respingo(M + 9, f.altura(M + 9) + 1, 130, 1.7); p.camera.tremer(0.5); } }
        if (t >= 6.3 && !F.h) { F.h = 1; f.mexerPolvo(M + 9, 0); p.camera.tremer(1); p.particulas.poeira(M + 9, f.altura(M + 9), 26, p.f.efeitos.poeira.cratera, p.mapa.chao.poeira, 5, 5); f.respingo(M + 9, f.altura(M + 9), 60, 0.8); }
        if (t > 7.6) f.polvo.abrirOlho(true);
        f.passoMundo(dt, 0);
        f.camera(mist(M - 5, M + 2, suave((t - 1) / 3)), mist(1.02, 0.86, suave((t - 1) / 4)) + 0.14 * suave((t - 7) / 3.5), 0.76);
      },
      desenhar(f, ctx) { f.desenharMundo(ctx); }
    },
    // 4. o tanque e o drone chegam
    {
      de: 32.3, ate: 37.9, corte: 'escuro', comMotor: true,
      montar(f) { f.carros.length = 0; f.comTanque = true; f.colocar(f.p.tanque, M - 46); f.p.drone.posicionar(M - 49, f.p.tanque.y + 5); f.p.particulas.limpar(); },
      passo(f, dt, t) {
        const p = f.p, v = p.tanque; f.passoMundo(dt, t < 4.2 ? 1 : 0); f.drone(-2.6, 3.7, dt);
        if (t > 3.2) v.girarMira(t < 4.6 ? 1 : 0, dt * 0.35);
        f.camera(v.x + mist(5, 2.2, suave(t / 4)), mist(1.25, 1.55, suave((t - 1.5) / 3.5)), 0.74);
      },
      desenhar(f, ctx) { f.desenharMundo(ctx); }
    },
    // 5. frente a frente
    {
      de: 37.9, ate: 60, comMotor: true,
      montar(f) { const v = f.p.tanque; f.colocar(v, M - 11.5); f.p.drone.posicionar(M - 16, v.y + 5); f.p.particulas.limpar(); f.polvo.abrirOlho(true); f.titulo = TITULO; f.p.camera.tremer(0.5); },
      passo(f, dt, t) { f.passoMundo(dt, 0); f.drone(-1.5, 4.2, dt); f.camera(M + 0.4, mist(0.88, 0.94, suave(t / 4)), 0.8); },
      desenhar(f, ctx) { f.desenharMundo(ctx); }
    }
  ]
};

// a baía em paz, com a cabeça do Polvo boiando
function fim(f, ctx, t) {
  f.pintura(ctx, FIM, { zoom: 1.45, x: 0.33, y: 0.5 }, { zoom: 1.02, x: 0.5, y: 0.5 }, suave(t / 9), t, (c) => {
    f.brilhos(c, t, 20, 900, 400, 640, 50, '#fff2cc');
    for (let i = 0; i < 9; i++) { const u = (t * 0.22 + i / 9) % 1, x = (i % 2 ? 540 : 452) + u * 60 + Math.sin(u * 7 + i) * 9, y = 205 - u * 150; c.globalAlpha = 0.5 * Math.sin(Math.PI * u); c.fillStyle = '#8d8580'; c.beginPath(); c.arc(x, y, 9 + 26 * u, 0, 7); c.fill(); } c.globalAlpha = 1;
    f.gaivotas(c, t, [[60, 120, 17, 14, 0], [100, 150, 18, 11, 1.2], [980, 150, -15, 12, 2.4], [700, 90, 12, 10, 4]]);
  }, AGUA_FIM);
}

export const vitoria = {
  id: 'vitoria-polvo', titulo: 'Vitória: Polvo', duracao: 29.5, imagens: [FIM], mapa: 'terceira-ponte', palco: M, carros: true,
  falas: [
    { t: 0.9, dura: 6.55, fala: 'vitoria-polvo-01-vortex', quem: 'vortex', expressao: 'bravo', legenda: 'Não, não, não! Meu polvo! Vocês sabem quanto custa um tentáculo?!' },
    { t: 8.9, dura: 5.27, fala: 'vitoria-polvo-02-aurora', quem: 'aurora', expressao: 'feliz', legenda: 'A ponte está livre! Olhem só: a cidade inteira está buzinando pra vocês!' },
    { t: 15.9, dura: 10.1, fala: 'vitoria-polvo-03-narrador', quem: 'narrador', legenda: 'E a baía voltou a dormir em paz. Mas, bem longe dali, o Vórtex já tinha outra ideia...' }
  ],
  sons: [{ t: 0.5, som: 'explosao' }, { t: 1.6, som: 'explosao' }, { t: 2.9, som: 'explosao_inimigo' }, { t: 4.3, som: 'explosao' }, { t: 6.9, som: 'polvo_agua' }, { t: 9.0, som: 'buzina_carro', lado: -8 }, { t: 9.8, som: 'buzina_onibus', lado: 9 }, { t: 10.9, som: 'buzina_carro', lado: 5 }, { t: 11.7, som: 'buzina_onibus', lado: -6 }, { t: 12.6, som: 'buzina_carro', lado: -3 }, { t: 13.4, som: 'buzina_carro', lado: 8 }, { t: 14.1, som: 'buzina_onibus', lado: 0 }],
  musica: [{ t: 0, faixa: 'chefe', nivel: 'baixinho' }, { t: 5.4, faixa: 'vitoria', nivel: 'baixinho' }, { t: 8.2, faixa: 'vitoria', nivel: 'fim' }],
  aquecer: [(f, ctx) => fim(f, ctx, 0), (f, ctx) => f.desenharTitulo(ctx, { ...CONTINUA, t: -1 })],
  planos: [
    // 1. o Polvo solta fumaça, tomba e cai no mar
    {
      de: 0, ate: 8.2, mar: 0,
      montar(f) { f.limparPista(M - 90, M + 60); f.chamarPolvo(M + 9); f.mexerPolvo(M + 9, 0); f.comTanque = true; f.colocar(f.p.tanque, M - 9); f.p.drone.posicionar(M - 12, f.p.tanque.y + 5); f.feito = {}; f.novoTentaculo(M + 1, 0); f.novoTentaculo(M + 15, 1); for (const q of f.tent) { q.t = 5; q.funda = 0; q.mudar('alto'); q.espera = 99; } },
      passo(f, dt, t) {
        const F = f.feito, p = f.p, c = f.polvo, y = f.altura(M + 9);
        c.abrirOlho(t < 1 || (t < 3.4 && Math.sin(t * 11) > 0));
        for (const [q, x, h] of [[0.5, 7, 3], [1.6, 11, 5], [2.9, 8, 5.5], [4.3, 11, 2.5]]) if (t > q && !F[q]) { F[q] = 1; p.particulas.explosao(M + x, y + h, c.ficha.explosaoMorte, 1.8); f.faiscas(M + x, y + h, 22); p.camera.tremer(0.45); }
        if (t > 1.7 && !F.a) { F.a = 1; f.tent[0].vivo = false; f.tent[0].mudar('morto'); }
        if (t > 3 && !F.b) { F.b = 1; const q = f.tent[f.tent.length - 1]; q.vivo = false; q.mudar('morto'); }
        if (t < 5.2 && f.chance(dt, 15)) f.fumaca(M + 9 + (Math.random() - 0.5) * 6, y + 3 + Math.random() * 3);
        const u = Math.max(0, t - 5.3);   // desprende, dá um pulinho para trás e some atrás da ponte
        if (u > 0.42 && !c.atras) c.atras = true;
        f.mexerPolvo(M + 9 + 1.6 * u, u > 0 ? 7.2 * u - 10.5 * u * u : 0, t < 5.3 ? Math.sin(t * 31) * 0.018 * Math.min(1, t) : -0.45 * u);
        if (u > 0 && !F.c) { F.c = 1; p.camera.tremer(0.6); p.particulas.poeira(M + 9, y, 20, p.f.efeitos.poeira.cratera, p.mapa.chao.poeira, 5, 4); }
        if (u > 1.5 && !F.d) { F.d = 1; f.respingo(M + 11.5, y + 1, 190, 2.0); p.camera.tremer(0.8); }
        f.passoMundo(dt, 0); f.drone(-1.2, 4.2, dt);
        f.camera(mist(M + 1, M + 2.5, suave(t / 6)), mist(0.93, 1.0, suave(t / 5)), 0.78);
      },
      desenhar(f, ctx) { f.desenharMundo(ctx); }
    },
    // 2. a cidade volta a passar, buzinando
    {
      de: 8.2, ate: 15.2, corte: 'escuro', comMotor: true,
      montar(f) {
        f.polvo.atras = true; f.mexerPolvo(M + 9, -60); f.tent.length = 0; f.p.particulas.limpar(); f.colocar(f.p.tanque, M - 3); f.p.drone.posicionar(M - 6, f.p.tanque.y + 5);
        f.carro('carro', M - 24, 8, 'meio', false); f.carro('van', M - 34, 8, 'meio', false); f.carro('onibus', M - 47, 8, 'meio', false); f.carro('carro', M + 22, -7.5, 'atras', true); f.carro('van', M + 44, -8, 'atras', true); f.carro('carro', M - 62, 8, 'meio', false);   // 'meio': quem vai passa por trás do tanque, nunca o cobre
      },
      passo(f, dt, t) {
        const p = f.p; f.passoMundo(dt, Math.sin(t * 5) > 0.2 ? 0.35 : -0.35);
        for (const c of f.carros) c.buzina = Math.abs(c.x - p.tanque.x) < 11 ? 1 : 0;
        const a = Math.max(0, t - 1) * 3.1, d = p.drone, k = suave(t - 1); d.x = mist(d.x, p.tanque.x + Math.cos(a) * 4.2, k); d.y = mist(d.y, p.tanque.y + 5.4 + Math.sin(a) * 1.7, k);
        if (f.chance(dt, 4)) { const x = p.tanque.x + (Math.random() - 0.5) * 22, y = p.tanque.y + 6 + Math.random() * 4; f.fogos(x, y, ['#ffd91f', '#6fe4ff', '#ff7a66', '#8fe36a'][(x * 7 | 0) & 3]); }
        f.camera(M - 1 + t * 0.3, mist(1.12, 1.0, suave(t / 6)), 0.78);
      },
      desenhar(f, ctx) { f.desenharMundo(ctx); }
    },
    // 3. a baía em paz
    {
      de: 15.2, ate: 60, corte: 'escuro', mar: 0,
      montar(f) { f.titulo = CONTINUA; },
      desenhar: fim
    }
  ]
};
export default { [abertura.id]: abertura, [vitoria.id]: vitoria };
