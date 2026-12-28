// ============================================================================
// ROTEIROS DA FASE 5 (v0.36.0): abertura e vitória no Rio. Formato e regras: filmes.js e filmes-fases.js.
// ============================================================================
import { suave, mist, passo30 } from '../../src/game/filme.js';
import { IMAGENS_ATORES } from '../../src/game/filme-atores.js';
import { desenharArara, poseVoo, imagensDaArara } from '../../src/engine/arte-arara.js';

const ORLA = 400, K = 0.0145, MOTOR = 0.35, LUA = 'assets/cenarios/rio/fundo.webp', MAPA2 = 'assets/cenarios/mapa/panorama-2.webp', COVIL = 'assets/historia/covil.webp';
const IMAGENS = [...IMAGENS_ATORES, ...imagensDaArara, LUA, MAPA2];
const aquecer = (l) => l.map((u) => (f, ctx) => f.aquecerFigura(ctx, u));
const lim = (v, a, b) => Math.max(a, Math.min(b, v));
const VIAGEM = { rota: 'costa-rio', dur: 7.0, zoom: 2.75, zoomFim: 2.1, dx: 60 };
const clarear = (f, dt) => { for (const r of f.robos) if (r.liberto) r.mau = Math.max(0, r.mau - dt * 4); };
const libertar = (r) => { r.liberto = true; r.treme = false; r.vy = 4.5; r.danca = true; };

// a Arara recortada contra a lua
function silhueta(f, c, x, y, esc, q) {
  const T = f.tela('silhueta', 900, 620, () => {}), z = T.getContext('2d'); z.setTransform(1, 0, 0, 1, 0, 0); z.globalCompositeOperation = 'source-over'; z.clearRect(0, 0, 900, 620);
  z.translate(400, 330); z.scale(0.72, 0.72); desenharArara(z, q); z.setTransform(1, 0, 0, 1, 0, 0); z.globalCompositeOperation = 'source-atop'; z.fillStyle = '#0c1030'; z.globalAlpha = 0.93; z.fillRect(0, 0, 900, 620); z.globalAlpha = 1;
  c.drawImage(T, x - 400 * esc, y - 330 * esc, 900 * esc, 620 * esc);
}

export const aberturaRio = {
  id: 'abertura-rio', viagem: 'costa-rio', classe: 'atores', titulo: 'Rio: a noite da arara', duracao: 38, imagens: IMAGENS, polvo: false, mapa: 'orla-do-rio', palco: ORLA,
  aquecer: [...aquecer(IMAGENS), ...[2, 5, 6.8].map((t) => (f, ctx) => f.ensaiarViagem(ctx, VIAGEM, t)), (f, ctx) => f.ensaiar(ctx, 1, 2.6)],
  musica: [{ t: 0, faixa: 'fase', nivel: 'baixinho' }, { t: 14.0, faixa: 'chefe', nivel: 'baixinho' }, { t: 26.8, faixa: 'fase', nivel: 'baixinho' }],
  falas: [
    { t: 0.7, dura: 13.39, fala: 'abertura-rio-01-narrador', quem: 'narrador', legenda: 'Já era noite quando eles chegaram ao Rio de Janeiro. A lua estava cheia... e alguma coisa enorme voava lá em cima.' },
    { t: 15.0, dura: 11.67, fala: 'abertura-rio-02-vortex', quem: 'vortex', expressao: 'normal', boca: '9942134874321121224982221134692000000007995000443222567400011210100000004999553195576201111000599989975495465369943643552210000022239658774110000000000099209800560023000100000', legenda: 'Perderam o sono, é? Que peninha! Esta noite, quem manda no céu do Rio... sou eu! Ha, ha, ha!' },
    { t: 28.0, dura: 7.6, fala: 'abertura-rio-03-aurora', quem: 'aurora', expressao: 'preocupada', legenda: 'Pilotos, a cidade está toda acesa, mas os robôs tomaram a praia. Vamos devolver a noite para quem mora aqui!' }
  ],
  sons: [{ t: 9.0, som: 'arara_asa' }, { t: 10.2, som: 'arara_asa' }, { t: 12.1, som: 'arara_grito' }, { t: 12.3, som: 'arara_rasante' }, { t: 14.6, som: 'missil_voo' }, { t: 23.9, som: 'arara_grito' }, { t: 24.4, som: 'arara_rasante' }, { t: 36.0, som: 'garagem_melhoria' }],
  planos: [
    // 1. a estrada da costa, até a avenida da praia
    {
      de: 0, ate: 7.2, comMotor: MOTOR, adiantar: ORLA,
      montar(f) { f.p.torres.length = 0; f.iniciarViagem(VIAGEM); },
      passo(f, dt, t) { f.passoViagem(dt, t); }, desenhar(f, ctx, t) { f.desenharViagem(ctx, t); }
    },
    // 2. a lua... e uma sombra enorme passa na frente dela
    {
      de: 7.2, ate: 14.4, corte: 'escuro',
      montar(f) { f.via = null; f.aurora = null; },
      desenhar(f, ctx, t) {
        f.pintura(ctx, LUA, { zoom: 1.25, x: 0.74, y: 0.3 }, { zoom: 2.3, x: 0.79, y: 0.2 }, suave(t / 5.5), t, (c) => {
          for (let i = 0; i < 46 * f.fator; i++) { const a = (i * 0.6180339) % 1, b = (i * 0.7548776) % 1; f.estrelinha(c, 480 + a * 690, 8 + b * 260, 2.6 * Math.max(0, Math.sin(t * (1.1 + a) + i * 2)) ** 3, '#ffffff'); }
          c.globalCompositeOperation = 'lighter'; f.clarao(c, 'luar', [[0, 'rgba(205,222,255,0.5)'], [1, 'rgba(160,190,255,0)']], 929, 130, 130, 0.7 + 0.15 * Math.sin(t * 1.2)); c.globalCompositeOperation = 'source-over';
          // bem longe, ela cruza a lua da direita para a esquerda
          const u = (t - 1.5) / 3.0; if (u > 0 && u < 1) { const q = poseVoo(t, 6.2); q.bomba = true; silhueta(f, c, mist(1190, 640, u), 142 - 26 * Math.sin(u * 3.1) + q.sobe * 0.08, mist(0.15, 0.24, u), q); }
          // nuvem passando na frente
          for (const [x, y, r, v] of [[760, 205, 60, 5], [1010, 60, 44, -4]]) { c.globalAlpha = 0.34; for (let i = 0; i < 6; i++) f.clarao(c, 'nuvem', [[0, 'rgba(96,104,156,0.95)'], [0.6, 'rgba(80,88,140,0.5)'], [1, 'rgba(70,78,130,0)']], x + t * v + i * r * 0.62, y + 8 * Math.sin(i * 2.1), r * (0.7 + 0.35 * Math.sin(i * 1.7 + 1)), 0.6); c.globalAlpha = 1; }
        });
        // e volta, rasante, por cima da câmera
        const w = (t - 4.7) / 1.9; if (w > 0 && w < 1) {
          const { W, H } = f.r, q = poseVoo(t, 3.4); q.asa = mist(q.asa, 0.02, 0.6); q.asaLonge = mist(q.asaLonge, -0.05, 0.6); q.giro = -0.10; q.turbina = 1.6; q.bico = w > 0.2 ? 1 : 0.2; q.raio = 0.8;
          ctx.save(); ctx.translate(mist(W * 1.35, -W * 0.45, w), H * (0.30 + 0.30 * w)); const e = mist(1.1, 2.6, w * w); ctx.scale(e, e); desenharArara(ctx, q); ctx.restore();
        }
      }
    },
    // 3. a orla tomada: o Vórtex se exibe na nave, com a arara dando voltas
    {
      de: 14.4, ate: 27.4, corte: 'escuro',
      montar(f) {
        const X = f.X = ORLA; f.p.torres.length = 0; f.p.particulas.limpar(); f.limparPista(X - 5, X + 5); f.comTanque = false; f.colocar(f.p.tanque, X + 90); f.feito = {}; f.robos.length = 0;
        for (const [q, d, dir, fx] of [['caixa', -11, 1, 'atras'], ['regador', -8, 1, 'frente'], ['alegre', -4.6, 1, 'atras'], ['caixa', 4.4, -1, 'atras'], ['alegre', 8.2, -1, 'frente'], ['regador', 11.4, -1, 'atras']]) f.robo(q, X + d, { dir, faixa: fx, mau: 1, alto: 2.3 });
        f.nave = { x: X + 20, y: f.altura(X) + 13, dir: -1, esc: 1.15, fumaca: 12 };
      },
      passo(f, dt, t) {
        const X = f.X, h = f.altura(X), n = f.nave, voz = f.boca('vortex');
        n.x = mist(n.x, X + 0.6 + 1.1 * Math.sin(t * 0.8), passo30(2.1 / 30, dt)); n.y = mist(n.y, h + 6.3 + 0.35 * Math.sin(t * 2.2), passo30(2.4 / 30, dt)); n.ang = 0.04 * Math.sin(t * 2.7) + (t > 9.6 ? 0.06 * Math.sin(t * 24) * voz : 0);
        for (const r of f.robos) if (voz > 0.55 && r.y === 0 && t > 2) r.vy = 1.6 + 1.2 * voz;   // pulam no ritmo da fala
        // a arara: volta larga ao fundo e, no "sou eu", um rasante que balança a câmera
        const v = (a, b) => (t - a) / b, q = poseVoo(t); q.bomba = true; f.arara = null;
        let u = v(1.6, 5.2); if (u > 0 && u < 1) f.arara = { x: X + mist(24, -24, u), y: h + 11.6 - 2.2 * Math.sin(Math.PI * u) + q.sobe * 0.008, esc: K * 0.62, q, sombra: false };
        u = v(9.0, 2.5); if (u > 0 && u < 1) { q.asa = mist(q.asa, 0.05, 0.75); q.asaLonge = mist(q.asaLonge, 0, 0.75); q.turbina = 1.7; q.bico = 1; q.raio = 0.7; q.giro = 0.22 - 0.4 * u; f.arara = { x: X + mist(27, -31, u), y: h + mist(12, 9.2, Math.sin(Math.PI * u)) - 3.4 * Math.sin(Math.PI * u), esc: K * 1.1, q }; if (u > 0.3 && u < 0.7) f.p.camera.trauma = Math.max(f.p.camera.trauma, 0.32); }
        f.passoMundo(dt, 0); f.camera(X + 0.5 * Math.sin(t * 0.5), mist(1.02, 1.2, suave((t - 1) / 7)) - 0.16 * suave((t - 8.7) / 0.7), 0.82);
      },
      desenhar(f, ctx) { f.desenharMundo(ctx); }
    },
    // 4. a dupla chega; a sombra dela passa por cima, e o nome da fase
    {
      de: 27.4, ate: 80, corte: 'escuro', comMotor: MOTOR,
      montar(f) { const X = f.X; f.nave = null; f.arara = null; f.robos.length = 0; f.p.particulas.limpar(); f.limparPista(X - 2, X + 2); f.comTanque = true; f.colocar(f.p.tanque, X - 16); f.p.drone.posicionar(X - 20, f.altura(X) + 8); f.aurora = { x: X - 10, y: f.altura(X) + 5, esc: 1.1, cara: 'preocupada' }; f.feito = {}; f.titulo = { t: 35.9, cima: 'FASE 5', texto: 'ORLA DO RIO', tam: 124, y: 0.27 }; },
      passo(f, dt, t) {
        const v = f.p.tanque, X = f.X, a = f.aurora, g = t * 1.5;
        f.passoMundo(dt, v.x < X - 3 ? 0.85 : 0); f.drone(-3, 4, dt); a.x = v.x + 4.2 + Math.cos(g) * 1.3; a.y = v.y + 3 + Math.sin(g * 1.3) * 0.6; if (t > 4.6) a.cara = 'feliz';
        // no fim, a sombra da arara varre o calçadão e ela aparece lá no alto
        const u = (t - 5.9) / 2.6; f.arara = null; if (u > 0 && u < 1) { const q = poseVoo(t, 4.2); f.arara = { x: X + mist(30, -30, u), y: f.altura(X) + 12.4, esc: K * 0.95, q }; }
        f.camera(v.x + 2.6, mist(1.4, 1.02, suave((t - 3.4) / 2.6)), 0.82);
      },
      desenhar(f, ctx) { f.desenharMundo(ctx); }
    }
  ]
};

const FIM = [...IMAGENS, COVIL];
export const vitoriaArara = {
  id: 'vitoria-arara', classe: 'atores', titulo: 'Vitória: Arara', duracao: 37, imagens: FIM, polvo: false, mapa: 'orla-do-rio', palco: ORLA,
  aquecer: [...aquecer(FIM), (f, ctx) => f.ensaiar(ctx, 2, 1), (f, ctx) => f.ensaiar(ctx, 3, 3), (f, ctx) => f.ensaiar(ctx, 3, 6.4)],
  musica: [{ t: 0, faixa: 'vitoria', nivel: 'baixinho' }],
  falas: [
    { t: 2.9, dura: 9.86, fala: 'vitoria-arara-01-vortex', quem: 'vortex', expressao: 'bravo', boca: '498443420100999877541077653553210000006976779555443333345332220000021098579976932672146208995321100000000010354167210010296862487551199206958862200', legenda: 'Não, não, não! Minha ararinha! Olha a bagunça de penas... e agora, quem é que vai varrer tudo isso?!' },
    { t: 15.6, dura: 6.11, fala: 'vitoria-arara-02-aurora', quem: 'aurora', expressao: 'feliz', legenda: 'Conseguimos! Olhem para cima, pilotos: agora o céu é só da lua e das estrelas.' },
    { t: 23.4, dura: 11.29, fala: 'vitoria-arara-03-narrador', quem: 'narrador', legenda: 'E o Rio voltou a dormir ao som do mar. Só o Vórtex ficou acordado, com a vassoura na mão... e outra ideia na cabeça.' }
  ],
  sons: [{ t: 0.3, som: 'arara_grito' }, { t: 1.95, som: 'explosao' }, { t: 2.0, som: 'investida_impacto' }, { t: 11.95, som: 'mola_queda' }, { t: 13.1, som: 'missil_voo' }, { t: 32.9, som: 'garagem_melhoria' }],
  planos: [
    // 1. ela cai; o Vórtex reclama da bagunça e ganha uma vassoura
    {
      de: 0, ate: 15.0,
      montar(f) {
        const X = f.X = ORLA; f.p.torres.length = 0; f.limparPista(X - 13, X + 15); f.comTanque = true; f.colocar(f.p.tanque, X - 6.5); f.p.drone.posicionar(X - 9, f.p.tanque.y + 4); f.feito = {}; f.penas = [];
        for (const [q, d, dir, fx] of [['regador', -11, 1, 'frente'], ['alegre', -2.2, 1, 'atras'], ['alegre', 20.5, -1, 'frente'], ['caixa', 16.8, -1, 'atras']]) f.robo(q, X + d, { dir, faixa: fx, mau: 1, alto: 2.3 });
        f.vaso = null;
      },
      passo(f, dt, t) {
        const X = f.X, h = f.altura(X + 5.5), F = f.feito, A = { x: X + 4.6, y: h + 2.1 };
        // queda em parafuso
        if (t < 1.95) { const u = t / 1.95, q = poseVoo(t, 13); q.bomba = false; q.garraAberta = true; q.bico = 1; q.turbina = 0; q.giro = -0.35 * Math.sin(t * 7) - 0.45 * u; f.arara = { x: mist(X + 19, A.x, u), y: mist(h + 14, A.y, u * u), esc: K, q }; if (f.chance(dt, 60 * f.fator)) f.p.particulas.emitir(f.arara.x + 1, f.arara.y, 2, 1.5, 1.4, 0.9, '#3b3532', 0.5, 3); if (f.chance(dt, 7)) f.soltarPenas(f.arara.x, f.arara.y, 1); }
        else {
          if (!F.caiu) { F.caiu = 1; f.p.particulas.explosao(A.x, h + 0.6, f.p.f.armas['bomba-colosso']?.explosao || f.p.tanque.arma.explosao, 4.2); f.p.camera.tremer(1); f.soltarPenas(A.x, h + 2.4, f.leve ? 14 : 26); for (const r of f.robos) r.vy = 3.5; }
          const s = t - 1.95, tr = Math.exp(-s * 2.2) * Math.sin(s * 22);
          f.arara = { meio: true, x: A.x, y: A.y + 0.05 * tr, esc: K, q: { t, apagada: true, asa: 0.60 + 0.12 * tr, asaLonge: 0.30 + 0.1 * tr, cauda: -0.22, cabeca: -0.42 + 0.03 * Math.sin(t * 1.6), perna: 0.95, garraAberta: true, bico: 0.55 + 0.1 * Math.sin(t * 2), giro: 0.12, turbina: 0, raio: Math.max(0, Math.sin(t * 17)) * 0.25 * Math.exp(-s * 0.25) } };
          if (f.chance(dt, 9 * f.fator)) f.p.particulas.emitir(A.x + 1.4, A.y + 0.8, 0.4, 1.6, 2, 0.7, '#4a4442', 0.6, 3);
        }
        // a nave chega, reclama e vai embora com a vassoura
        const n = f.nave || (t > 1.7 ? (f.nave = { x: X + 22, y: h + 11, dir: -1, esc: 1.0, pane: false, fumaca: 14 }) : null), voz = f.boca('vortex');
        if (n && t < 12.9) { n.x = mist(n.x, X + 10.0 + 0.5 * Math.sin(t * 1.3), passo30(2.3 / 30, dt)); n.y = mist(n.y, h + 7.4 + 0.4 * Math.sin(t * 2.6) + 0.5 * voz, passo30(3 / 30, dt)); n.ang = 0.05 * Math.sin(t * 3) + 0.10 * voz * Math.sin(t * 19); }
        else if (n) { const u = t - 12.9; n.dir = 1; n.x += dt * (1 + 15 * u); n.y += dt * (2.2 + 3.2 * u); n.ang = 0.16; }
        // o robozinho de regador larga tudo e traz a vassoura
        const r = f.robos[2]; if (t > 5.6 && t < 11.7) { r.alvo = lim((X + 13.4 - r.x) * 1.6, -2.6, 2.6); } else r.alvo = 0;
        if (t > 11.9 && t < 12.6) { const u = (t - 11.9) / 0.7; f.vaso = { x: mist(r.x - 0.6, n.x - 1.6, u), y: mist(f.altura(r.x) + 1.8, n.y - 1.1, u) + 1.6 * Math.sin(Math.PI * u), a: -0.6 + 7.2 * u }; if (!F.pula) { F.pula = 1; r.vy = 4; } }
        else if (t >= 12.6 && n) f.vaso = { x: n.x - 1.2 * n.dir, y: n.y - 0.9, a: n.dir > 0 ? -2.5 + 0.35 * Math.sin(t * 14) : -0.9 + 0.3 * Math.sin(t * 14) };
        else f.vaso = t > 5.6 ? { x: r.x - 0.75, y: f.altura(r.x) + 0.7 + r.y + 0.06 * Math.sin(t * 20), a: 1.35 } : null;
        f.passoMundo(dt, 0); f.drone(-2.4, 4.2, dt); f.camera(X + 3 + 2.9 * suave((t - 2.2) / 1.6), mist(1.02, 1.08, suave((t - 2.4) / 3)) - 0.12 * suave((t - 12.6) / 1), 0.79);
      },
      desenhar(f, ctx) { f.desenharMundo(ctx); if (f.vaso) { const p = f.p; p.camera.aplicar(ctx, p.tela.escala); f.vassoura(ctx, f.vaso.x, f.vaso.y, f.vaso.a, 2.5); p.tela.modoTela(); } }
    },
    // 2. a onda azul, a festa e o céu
    {
      de: 15.0, ate: 23.0,
      montar(f) { f.nave = null; f.vaso = null; f.feito = {}; for (const r of f.robos) r.alvo = 0; },
      passo(f, dt, t) {
        const X = f.X, h = f.altura(X), F = f.feito;
        if (!F.vem) { F.vem = 1; f.aurora = { x: X - 12, y: h + 12, esc: 1.15 }; }
        const a = f.aurora; a.x = mist(a.x, X - 1.6, passo30(2.6 / 30, dt)); a.y = mist(a.y, h + 5.6 + 2.2 * suave((t - 3) / 2), passo30(3 / 30, dt));
        if (t > 1.1 && !F.onda) { F.onda = 1; f.onda(a.x, a.y, '#6fe4ff', 13, 32, libertar); f.r.sons.tocar('onda_azul', X); }
        clarear(f, dt); if (t > 1.9) f.festa(X + 2, dt, 2.6); f.arara.q.t = t;
        f.passoMundo(dt, 0); f.drone(-2.4, 4.2 + 0.4 * Math.sin(t * 4), dt); const s = suave((t - 2.6) / 2.8); f.camera(X + 5.9 - 4.6 * suave(t / 2.2), mist(0.96, 0.92, s), 0.79 + 0.12 * s);
      },
      desenhar(f, ctx) { f.desenharMundo(ctx); }
    },
    // 3. a cidade dorme
    {
      de: 23.0, ate: 27.5, corte: 'escuro',
      montar(f) { f.aurora = null; f.arara = null; f.penas = []; f.robos.length = 0; f.comTanque = false; },
      desenhar(f, ctx, t) { f.pintura(ctx, MAPA2, { zoom: 1.5, x: 0.70, y: 0.42 }, { zoom: 1.25, x: 0.84, y: 0.36 }, suave(t / 4.6), t, (c) => f.noiteNoMapa(c, t), f.leve ? null : [[[1660, 540], [1900, 545], [2170, 552], [2290, 540], [2534, 520], [2534, 600], [2300, 790], [2150, 812], [1980, 800], [1830, 750], [1700, 670], [1640, 610]]]); }
    },
    // 4. o covil no escuro: só a TV acesa, a vassoura... e a ideia
    {
      de: 27.5, ate: 80, corte: 'escuro',
      montar(f) { f.titulo = { t: 35.3, texto: 'CONTINUA...', tam: 104, y: 0.86 }; },
      desenhar(f, ctx, t) {
        const [x, y, w, h] = [411, 119, 524, 298], mx = x + w / 2, ideia = suave((t - 5.3) / 0.35);
        f.pintura(ctx, COVIL, { zoom: 1.05, x: 0.5, y: 0.5 }, { zoom: 1.72, x: 0.5, y: 0.37 }, suave(t / 6), t, (c) => {
          c.fillStyle = 'rgba(4,6,24,0.58)'; c.fillRect(0, 0, 1344, 756);
          c.save(); c.beginPath(); c.roundRect(x, y, w, h, 16); c.clip();
          c.drawImage(f.tela('TV à noite', w, h, (z) => { const g = z.createRadialGradient(w / 2, h / 2, 20, w / 2, h / 2, 330); g.addColorStop(0, '#6d2430'); g.addColorStop(0.6, '#3d1426'); g.addColorStop(1, '#1a0a1c'); z.fillStyle = g; z.fillRect(0, 0, w, h); }), x, y);
          if (ideia > 0) f.clarao(c, 'ideia', [[0, 'rgba(255,214,110,0.9)'], [1, 'rgba(255,170,60,0)']], mx, y + 70, 330, 0.55 * ideia);
          const va = 0.42 * Math.sin(t * 3.4) * (1 - ideia), esc = 0.5, bx = mx + 26 * Math.sin(t * 1.7) * (1 - ideia), by = y + 206 - 9 * ideia * Math.abs(Math.sin((t - 5.3) * 6)) * Math.exp(-(t - 5.3) * 1.2);
          // penas no chão da tela, que ele varre de um lado para o outro
          for (let i = 0; i < 7; i++) { c.save(); c.translate(mx - 190 + i * 62 + 14 * Math.sin(t * 3.4 + i), y + h - 12 - Math.abs(Math.sin(t * 3.4 + i)) * 5); c.rotate(Math.sin(t * 3.4 + i * 1.3) * 0.5); c.fillStyle = i % 2 ? '#3f7fbf' : '#e0a93a'; c.strokeStyle = '#1d1a26'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(-15, 0); c.quadraticCurveTo(-3, -7, 15, -1); c.quadraticCurveTo(0, 5, -15, 0); c.fill(); c.stroke(); c.restore(); }
          f.vortex(c, bx, by, esc, { rindo: ideia * 0.8, humor: ideia > 0.4 ? 'rindo' : 'bravo', inclina: 0.10 * Math.sin(t * 3.4) * (1 - ideia) - 0.05 * ideia, vassoura: 0.5 * va - 0.12 * ideia, bracos: [0.40 + 0.25 * va + 0.12 * ideia, 0.20 + 0.1 * va, -0.35 + 0.55 * ideia, 0.7 + 0.75 * ideia] });
          c.fillStyle = 'rgba(20,0,10,0.14)'; for (let q = (t * 30) % 7; q < h; q += 7) c.fillRect(x, y + q, w, 2.4);
          c.restore();
          // a ideia: uma lâmpada acende em cima da TV dele
          if (ideia > 0) { const lx = bx + 74, ly = by - 158 - 6 * ideia, s = ideia * (1 + 0.25 * Math.max(0, 1 - (t - 5.3) * 2)); c.save(); c.translate(lx, ly); c.scale(s, s); c.rotate(0.12 * Math.sin(t * 5)); c.lineWidth = 3; c.strokeStyle = '#3a2410'; c.fillStyle = '#ffe07a'; c.beginPath(); c.arc(0, -8, 17, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#9aa0a8'; c.beginPath(); c.roundRect(-7, 7, 14, 12, 3); c.fill(); c.stroke(); c.strokeStyle = '#ffe9a0'; c.lineCap = 'round'; for (let i = 0; i < 7; i++) { const a = Math.PI + i * Math.PI / 6; c.beginPath(); c.moveTo(Math.cos(a) * 25, -8 + Math.sin(a) * 25); c.lineTo(Math.cos(a) * (33 + 3 * Math.sin(t * 9 + i)), -8 + Math.sin(a) * (33 + 3 * Math.sin(t * 9 + i))); c.stroke(); } c.restore(); }
          c.globalCompositeOperation = 'lighter'; f.clarao(c, 'tv no chao', [[0, 'rgba(255,120,110,1)'], [1, 'rgba(255,60,60,0)']], 672, 600, 400, 0.14 + 0.12 * ideia); for (const [a, b] of [[158, 326], [289, 350], [1054, 350], [1185, 326]]) f.clarao(c, 'alarme', [[0, 'rgba(255,60,40,1)'], [1, 'rgba(255,40,20,0)']], a, b, 60, 0.12 + 0.08 * Math.sin(t * 2 + a)); c.globalCompositeOperation = 'source-over';
        });
      }
    }
  ]
};
export default { [aberturaRio.id]: aberturaRio, [vitoriaArara.id]: vitoriaArara };
