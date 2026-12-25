// ============================================================================
// TESTE AUTOMÁTICO DE DESEMPENHO (jogo, v0.11.1; refeito na v0.22.0) — começa por Opções > Tela
// ("Testar desempenho") ou pela primeira linha do modo laboratório.
// Monta sempre a mesma cena com o código real do jogo (fase 1, Colosso em fúria,
// tanque e drone parados e protegidos, crateras no trecho visível, explosões e
// destroços periódicos, vinheta de vida baixa). Primeiro AQUECE: joga fora os quadros até o
// tempo de quadro parar de mudar. Depois mede etapas de alguns segundos: tudo ligado (no começo,
// no meio e no fim: a referência é a mediana das três); UM grupo de pintura desligado por vez; o
// chefe desenhado direto da <img> e a suavização "alta" ligada, como antes da v0.22; três resoluções; torres e
// aeronave na tela (v0.23.0); tudo desligado; e muitas
// crateras. No fim mostra uma tabela grande (para uma foto da TV) e guarda o resultado no
// localStorage. As etapas encolhem se for preciso, para caber no limite de tempo da ficha.
// Números (fase, tempos, quantidades) em data/qualidade.js → laboratorio.teste;
// textos em data/textos.js → labTeste. B (ou Backspace) cancela / fecha a tabela.
// ============================================================================
import { criarCaixa } from '../engine/medidor.js';
import { tudoLigado, GRUPOS } from './laboratorio.js';

const CHAVE = 'tanqueCoop.testeDesempenho2';   // 2 = formato da v0.22.0
const BOTAO_B = 1;

// Itens que o teste desliga um por vez, na ordem em que roda (nomes em textos.labTeste.itens).
// Cada item = grupos de partida.pintar (src/game/laboratorio.js) que ficam desligados.
const ITENS = {
  vinheta: ['vinheta'], furia: ['furia'], brilhos: ['brilhos'], particulas: ['particulas'], fumaca: ['fumaca'],
  pecas: ['pecas'], deformacao: ['deformacao'], marcas: ['marcas'], cacheChao: ['cacheChao'], chefe: ['chefe'],
  hud: ['hud'], fundos: ['ceu', 'meio'], objetos: ['objetos'], clima: ['clima'], tremor: ['tremor'], projeteis: ['projeteis']
};

// Sorteio com semente (mulberry32): a cena sai igual em toda rodada.
function sorteio(semente) {
  let a = semente >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const ordenado = (a) => Float64Array.from(a).sort();
const quantil = (s, q) => (s.length ? s[Math.min(s.length - 1, Math.floor(s.length * q))] : 0);
const mediana = (a) => quantil(ordenado(a), 0.5);
const media = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0);

// info() (src/game/desempenho.js) = { perfil, resolucao, placa, aparelho, contagens() }
export function criarTesteDesempenho(fichas, partida, entrada, info) {
  const lab = fichas.qualidade.laboratorio, cfg = lab.teste, t = fichas.textos.labTeste;
  const caixa = criarCaixa({ ...lab, renovar: 0.5 });
  let estado = 'parado';        // parado | montando | assentando | aquecendo | medindo | tabela
  let etapas = [], ie = 0, tEtapa = 0, ivs = [], jss = [], cont = null, nCont = 0;
  let tInicio = 0, tEspera = 0, guardado = null, tMontar = 0, tExplosao = 0, iExplosao = 0, tPecas = 0, tabela = null, aviso = null;
  let duraEtapa = cfg.etapa, tFora = 0, janela = [], tJanela = 0, tAquece = 0, antesJanela = 0, repouso = null, estavel = false, desenhos = 0;
  let extras = [], aeronave = null, tTiro = 0;   // etapa "com torres e apoio aéreo"
  const p = partida, f = fichas;

  // Conta os drawImage (de qualquer canvas) só enquanto o teste roda.
  const proto = CanvasRenderingContext2D.prototype;
  let original = null;
  function contarDesenhos(sim) {
    if (sim && !original) { const o = original = proto.drawImage; desenhos = 0; proto.drawImage = function (...a) { desenhos++; return o.apply(this, a); }; }
    else if (!sim && original) { proto.drawImage = original; original = null; }
  }

  // ------------------------------------------------------------ montagem da cena
  const doPerfil = (e) => (Math.abs(e.escala - (guardado ? guardado.escala : p.tela.escala)) < 0.01 ? 1 : 0);
  function listaEtapas() {
    const itens = Object.keys(ITENS).filter((id) => id !== 'clima' || p.mapa.clima).map((id) => ({ id, fora: ITENS[id] }));
    const metade = Math.ceil(itens.length / 2);
    return [
      { id: 'tudo', fora: [] }, ...itens.slice(0, metade),
      { id: 'tudo2', fora: [] }, { id: 'chefeImagem', fora: [], com: ['chefeImagem'] },   // lado a lado: novo e antigo
      { id: 'suaveAlta', fora: [], com: ['suaveAlta'] },   // como a v0.21 ficava depois da cena de abertura
      { id: 'efeitosAntigos', fora: [], com: ['efeitosAntigos'] },   // v0.25.0: explosões e fumaça de bolinhas
      { id: 'comApoio', fora: [], apoio: true },           // v0.23.0: torres na tela e a aeronave do tanque atirando
      ...itens.slice(metade), { id: 'nada', fora: GRUPOS },
      // a resolução do perfil fica por último: ela e a etapa seguinte não precisam refazer nada
      ...cfg.resolucoes.map((escala) => ({ id: 'res' + Math.round(escala * 100), fora: [], escala })).sort((a, b) => doPerfil(a) - doPerfil(b)),
      { id: 'tudo3', fora: [] },
      { id: 'crateras', fora: [], crateras: cfg.craterasMuitas }    // por último: as crateras não saem mais
    ];
  }

  function iniciar() {
    if (estado !== 'parado' && estado !== 'tabela') return;
    const cr = f.destruicao.crateras;
    guardado = { random: Math.random, ligada: cr.ligada, marcas: cr.marcas, escala: p.tela.escala };
    Math.random = sorteio(cfg.semente);
    estado = 'montando'; tMontar = 0; tabela = null; aviso = null; tInicio = performance.now();
    entrada.reservarBotoes([12, 13, 14, 15, BOTAO_B]);
    p.abandonar();
    p.jogar({ tipo: 'fase', id: cfg.fase });
    caixa.renovarJa();
  }

  // Cava crateras no trecho visível (fora da parede da borda e longe do tanque), em grade
  // regular, até a lista do terreno ter "total" marcas.
  function cavarAte(total) {
    const cr = f.destruicao.crateras, ter = p.terreno, cam = p.camera, raio = cfg.cratera.raio;
    const lo = Math.max(cam.x - cam.meiaLargura + 0.5, p.mapa.terreno.paredeBorda + raio + 0.2);
    const hi = Math.min(cam.x + cam.meiaLargura - 0.5, ter.comprimento - p.mapa.terreno.paredeBorda - raio - 0.2);
    const tx = p.tanque.x, livre = (hi - lo) - 2 * cfg.folgaTanque, d = Math.max(0.05, livre / (total + 4));
    cr.ligada = true; cr.marcas = Math.max(guardado.marcas, total);
    for (let rodada = 0; rodada < 10 && ter.crateras.length < total; rodada++) {
      for (let x = lo + ((rodada * 0.618034) % 1) * d; x < hi && ter.crateras.length < total; x += d) {
        if (Math.abs(x - tx) < cfg.folgaTanque) continue;
        p.abrirCratera(cfg.cratera, x, ter.alturaEm(x));
      }
    }
    cr.ligada = false;          // as bombas do chefe não cavam mais: o número fica fixo
  }

  function montarCena() {
    p.semControle = true;
    p.ondas.estado = 'teste';   // nenhuma onda nova
    const antes = p.estado;
    p.estado = 'teste';         // sem a apresentação do chefe
    p.surgirChefe(cfg.chefe, 1, 1);
    p.estado = antes;
    const c = p.chefe, est = c.ficha.estagios || [];
    if (est.length) {
      const piso = Math.min(...est.map((e) => e.vidaAbaixo)) * cfg.fracaoFuria * c.vidaMax;
      c.vida = piso; c.vidaMinima = piso;          // fúria até o fim do teste
    }
    cavarAte(cfg.crateras);
    etapas = listaEtapas(); ie = -1;
    estado = 'assentando'; tMontar = 0;      // o chefe cai e para, o chão termina de ser repintado
  }

  const trocasRestantes = () => etapas.slice(ie).filter((e) => e.escala && !doPerfil(e)).length + 1;
  function aplicarEtapa(e) {
    Object.assign(p.pintar, tudoLigado());
    for (const g of e.fora) p.pintar[g] = false;
    for (const g of e.com || []) p.pintar[g] = true;
    const escala = e.escala || guardado.escala, trocou = Math.abs(escala - p.tela.escala) > 1e-6;
    if (trocou) p.mudarResolucao(escala);       // os desenhos são refeitos: esta etapa espera mais antes de medir
    repouso = trocou ? { t: 0, tj: 0, antes: 0, janela: [] } : null;
    tFora = Math.min(cfg.aquecer, duraEtapa * 0.35) * 1000;
    if (e.crateras) cavarAte(e.crateras);
    tirarApoio();
    if (e.apoio) porApoio();
  }

  // Etapa "Com torres e apoio aéreo": torres nos lugares da ficha (metros a partir do tanque) e o especial do
  // tanque escolhido, parado no meio da tela e atirando sempre no mesmo ritmo.
  function porApoio() {
    const cam = p.camera, ap = cfg.apoio;
    extras = ap.torres.filter((q) => f.torres[q.tipo]).map((q) => {
      const tr = p.criarTorre(q.tipo, cam.x + q.x * cam.meiaLargura, false);
      tr.dados.semPontos = true;
      return tr;
    });
    const h = p.tanque && Object.values(p.fichaTanque.habilidades || {}).find((d) => d && d.tipo === 'apoio_aereo');
    aeronave = h ? p.chamarApoio(h, p.tanque) : null;
    if (aeronave) aeronave.t = aeronave.def.duracao * 0.5;
    tTiro = ap.intervaloTiro;
  }
  function tirarApoio() {
    for (const tr of extras) for (const l of [p.torres, p.veiculos]) { const i = l.indexOf(tr); if (i >= 0) l.splice(i, 1); }
    if (aeronave) { const i = p.apoios.indexOf(aeronave); if (i >= 0) p.apoios.splice(i, 1); }
    extras = []; aeronave = null;
  }
  function manterApoio(dt) {
    for (const tr of extras) { tr.vida = tr.vidaMax; tr.vivo = true; }
    if (!aeronave) return;
    aeronave.t = Math.min(aeronave.t, aeronave.def.duracao * 0.5);       // fica no meio do voo
    tTiro -= dt;
    if (tTiro <= 0) { tTiro = cfg.apoio.intervaloTiro; if (aeronave.disparados) aeronave.disparados--; }
  }

  function proximaEtapa() {
    if (ie >= 0) fecharEtapa();
    ie++;
    tEtapa = 0; tEspera = 0; ivs = []; jss = []; cont = { part: 0, pecas: 0, crateras: 0, desenhos: 0 }; nCont = 0;
    if (ie >= etapas.length) { terminar(); return; }
    estado = 'medindo';
    // o que resta do limite, dividido pelas etapas que faltam
    duraEtapa = Math.max(cfg.etapaMinima, Math.min(cfg.etapa, (cfg.maximo - (performance.now() - tInicio) / 1000 - trocasRestantes() * cfg.aquecerResolucao) / (etapas.length - ie)));
    aplicarEtapa(etapas[ie]);
    caixa.renovarJa();
  }

  function fecharEtapa() {
    const e = etapas[ie], s = ordenado(ivs), fora = ivs.map((v, i) => v - jss[i]);
    e.quadros = ivs.length;
    e.mediana = quantil(s, 0.5); e.p95 = quantil(s, 0.95);
    e.js = media(jss); e.fora = media(fora);
    e.desenhos = nCont ? cont.desenhos / nCont : 0;
    e.part = nCont ? cont.part / nCont : 0; e.pecas = nCont ? cont.pecas / nCont : 0; e.crateras = nCont ? cont.crateras / nCont : 0;
  }

  // Desfaz tudo o que o teste mexeu (a partida continua; o laboratório segue ligado).
  function restaurar() {
    contarDesenhos(false);
    tirarApoio();
    if (!guardado) return;
    p.mudarResolucao(guardado.escala);
    Math.random = guardado.random;
    const cr = f.destruicao.crateras;
    cr.ligada = guardado.ligada; cr.marcas = guardado.marcas;
    Object.assign(p.pintar, tudoLigado());
    // vidas continuam protegidas enquanto o laboratório estiver ligado (ele zera ao sair)
    if (p.ondas && p.ondas.estado === 'teste') p.ondas.estado = 'ativa';
    guardado = null;
  }

  function terminar() {
    restaurar();
    // referência = a etapa do meio (mediana) entre as três de "tudo ligado"
    const tres = etapas.filter((e) => /^tudo/.test(e.id)).sort((a, b) => a.mediana - b.mediana), ref = tres[1];
    const arruma = (e) => ({ id: e.id, escala: e.escala, quadros: e.quadros, mediana: +e.mediana.toFixed(1), fps: e.mediana ? Math.round(1000 / e.mediana) : 0, p95: +e.p95.toFixed(1), js: +e.js.toFixed(1), fora: +e.fora.toFixed(1),
      desenhos: Math.round(e.desenhos), ganho: +(ref.mediana - e.mediana).toFixed(1), part: Math.round(e.part), pecas: Math.round(e.pecas), crateras: Math.round(e.crateras) });
    const r = {
      variacao: ref.mediana ? (tres[2].mediana - tres[0].mediana) / ref.mediana : 0, aquecimento: Math.round(tAquece / 1000), estavel, ref: { ...arruma(ref), id: 'ref' },
      versao: f.versao, data: new Date().toLocaleString('pt-BR'), ...info.cabecalho(),
      tanque: p.tanque && p.tanque.ficha.nome, segundos: Math.round((performance.now() - tInicio) / 1000),
      etapas: etapas.map(arruma)
    };
    try { localStorage.setItem(CHAVE, JSON.stringify(r)); } catch (_) { /* sem espaço: só mostra */ }
    mostrar(r);
  }

  function cancelar() {
    if (estado === 'tabela') { fecharTabela(); return; }
    if (estado === 'parado') return;
    restaurar();
    estado = 'parado';
    p.semControle = false;
    entrada.reservarBotoes(null);
    aviso = { texto: t.cancelado, ate: performance.now() + 3000 };
  }

  function mostrar(r) {
    tabela = { dados: r, canvas: null, escala: 0 };
    estado = 'tabela';
    p.semControle = true;
    entrada.reservarBotoes([12, 13, 14, 15, BOTAO_B]);
  }
  function fecharTabela() {
    tabela = null; estado = 'parado';
    p.semControle = false;
    entrada.reservarBotoes(null);
  }
  function ultimo() {
    try { const s = localStorage.getItem(CHAVE); return s ? JSON.parse(s) : null; } catch (_) { return null; }
  }

  // ------------------------------------------------------------ a cada passo do jogo
  function passo(dt) {
    if (estado === 'parado') return;
    if (entrada.botaoApertou(BOTAO_B) || entrada.teclaApertou(lab.teclas.cancelar)) { cancelar(); return; }
    if (estado === 'tabela') return;
    if (estado === 'montando') {
      if (p.estado === 'cena' && p.cena && p.cena.estado !== 'saindo' && p.cena.estado !== 'carregando') p.cena.pular();
      if (p.estado !== 'jogando') return;
      if (!p.chefe) montarCena();
      return;
    }
    if (p.estado === 'pausa') p.estado = 'jogando';   // a aba saiu da frente: segue de onde parou
    // medindo: cena viva, mas sempre igual
    const tq = p.tanque;
    if (tq && tq.vivo) { tq.vida = tq.vidaMax * cfg.vidaTanque; tq.vidaMinima = tq.vida; }
    if (extras.length || aeronave) manterApoio(dt);
    tExplosao -= dt;
    if (tExplosao <= 0) {
      tExplosao = cfg.intervaloExplosao;
      if (info.contagens().part < cfg.particulas) {
        const dx = cfg.explosoes[iExplosao++ % cfg.explosoes.length], x = tq.x + dx;
        p.particulas.explosao(x, p.terreno.alturaEm(x) + 1, f.armas[cfg.arma].explosao, cfg.raioExplosao);
      }
    }
    tPecas -= dt;
    if (tPecas <= 0) {
      tPecas = cfg.intervaloPecas;
      if (p.destrocos.ativas < cfg.destrocos && tq) {
        const l = p.pecasDe(tq), c = p.cfgDestruicao(tq);
        for (let i = 0; i < Math.min(2, l.length); i++) p.lancarPeca(l[(iExplosao + i) % l.length], tq.x + cfg.pecasX, tq.y, c, false, 0);
      }
    }
  }

  // ------------------------------------------------------------ a cada quadro desenhado
  function quadro(iv, js) {
    if (estado === 'montando') { tMontar += iv; return; }
    if (estado === 'assentando') { tMontar += iv; if (tMontar >= cfg.assentar * 1000) { estado = 'aquecendo'; janela = []; tJanela = tAquece = antesJanela = 0; estavel = false; contarDesenhos(true); caixa.renovarJa(); } return; }
    const nDes = desenhos; desenhos = 0;
    if (!iv || iv > cfg.ignorar) return;         // aba parada: não conta
    if (estado === 'aquecendo') { aquecer(iv); return; }
    if (estado !== 'medindo') return;
    // Chão ainda sendo repintado (crateras novas): o relógio da etapa espera (até "esperaChao" s).
    const sujos = p.cenario && p.cenario.sujos ? p.cenario.sujos.length : 0;
    if (repouso) {                    // resolução nova: espera o quadro assentar (até "aquecerResolucao" s)
      const q = repouso;
      q.t += iv; q.tj += iv; q.janela.push(iv);
      if (q.tj < 800 && q.t < cfg.aquecerResolucao * 1000) return;
      const m = mediana(q.janela), firme = !sujos && q.antes && Math.abs(m - q.antes) <= 0.12 * q.antes;
      q.antes = m; q.tj = 0; q.janela = [];
      if (firme || q.t >= cfg.aquecerResolucao * 1000) repouso = null;
      return;
    }
    if (sujos && tEspera < cfg.esperaChao * 1000) { tEspera += iv; return; }
    tEtapa += iv;
    if (tEtapa < tFora) return;
    ivs.push(iv); jss.push(js);
    const c = info.contagens();
    cont.part += c.part; cont.pecas += c.pecas; cont.crateras += c.crateras; cont.desenhos += nDes; nCont++;
    if (tEtapa >= duraEtapa * 1000) proximaEtapa();
  }

  // Aquecimento: compara a mediana de cada janela com a da anterior. Quando param de mudar (ou no
  // limite de tempo), a medição começa. Nada daqui entra na tabela, só quanto tempo levou.
  function aquecer(iv) {
    const a = cfg.aquecimento;
    tAquece += iv; tJanela += iv; janela.push(iv);
    if (tJanela < a.janela * 1000) return;
    const m = mediana(janela);
    estavel = antesJanela > 0 && tAquece >= a.minimo * 1000 && Math.abs(m - antesJanela) <= a.tolerancia * antesJanela;
    antesJanela = m; janela = []; tJanela = 0;
    if (estavel || tAquece >= a.maximo * 1000) proximaEtapa();
  }

  // ------------------------------------------------------------ desenho
  const nomeEtapa = (e) => (e.escala ? t.resolucao.replace('{p}', Math.round(e.escala * 100)).replace('{r}', Math.round(p.tela.W * e.escala) + 'x' + Math.round(p.tela.H * e.escala))
    : e.id === 'crateras' ? t.crateras.replace('{n}', cfg.craterasMuitas) : t.itens[e.id] ? t.sem + ' ' + t.itens[e.id] : t[e.id]);

  function desenharProgresso(ctx, agora, escala) {
    caixa.desenhar(ctx, agora, escala, () => {
      if (estado !== 'medindo') return [[t.titulo, lab.corTitulo], [estado === 'aquecendo' ? t.aquecendo : t.montando, lab.cor], [t.cancelar, lab.cor]];
      const falta = (etapas.length - ie - 1) * duraEtapa + Math.max(0, duraEtapa - tEtapa / 1000);
      const m = Math.floor(falta / 60), s = Math.floor(falta % 60);
      return [[t.titulo, lab.corTitulo], [t.etapa.replace('{i}', ie + 1).replace('{n}', etapas.length) + ': ' + nomeEtapa(etapas[ie]), lab.cor],
        [t.falta + ' ' + m + ':' + String(s).padStart(2, '0'), lab.cor], [t.cancelar, lab.cor]];
    });
  }

  // Tabela em tela cheia, desenhada uma vez numa camada própria. Dois quadros lado a lado, para a
  // letra ficar grande na foto: à esquerda cada item desligado; à direita a referência e as comparações.
  function pintarTabela(escala) {
    const T = cfg.tabela, W = p.tela.W, H = p.tela.H, r = tabela.dados, M = T.margem, larg = W - 2 * M;
    const c = tabela.canvas || (tabela.canvas = document.createElement('canvas'));
    c.width = Math.round(W * escala); c.height = Math.round(H * escala);
    const g = c.getContext('2d');
    g.setTransform(escala, 0, 0, escala, 0, 0);
    g.fillStyle = T.fundo; g.fillRect(0, 0, W, H);
    const fonte = (tam, b) => (b ? 'bold ' : '') + tam + 'px "Segoe UI", Arial, sans-serif';
    const escrever = (s, x, y, tam, cor, b, max, lado) => { g.font = fonte(tam, b); g.fillStyle = cor; g.textAlign = lado || 'left'; g.fillText(String(s), x, y, max); };
    g.textBaseline = 'middle';
    let y = M + T.titulo / 2;
    escrever(t.tabelaTitulo + '  ·  Steel Fauna v' + r.versao, M, y, T.titulo, T.corTitulo, true, larg); y += T.titulo * 1.3;
    // perfil e resolução em destaque
    g.fillStyle = T.corDestaque; g.fillRect(M - 12, y - T.perfil * 0.72, larg + 24, T.perfil * 1.44);
    escrever(t.perfil + ' ' + r.perfil + '   ·   ' + r.resolucao, M, y, T.perfil, T.corPerfil, true, larg); y += T.perfil * 1.3;
    escrever(t.placa + ' ' + r.placa + '   ·   ' + r.aparelho, M, y, T.pequeno, T.cor, false, larg); y += T.pequeno * 1.35;
    const ref = r.ref;
    escrever(r.data + '   ·   ' + r.segundos + ' s   ·   ' + (r.estavel ? t.aqueceu : t.naoAqueceu).replace('{s}', r.aquecimento) + '   ·   ' + (r.tanque || '') + '   ·   ' +
      ref.part + ' ' + t.part + ', ' + ref.pecas + ' ' + t.pecas + ', ' + ref.crateras + ' ' + t.crat, M, y, T.pequeno, T.cor, false, larg); y += T.pequeno * 1.45;
    const varia = r.variacao > cfg.variacaoMaxima;
    escrever((varia ? t.variou : t.firme).replace('{p}', Math.round(r.variacao * 100)), M, y, T.pequeno, varia ? T.corRuim : T.corBom, varia, larg); y += T.pequeno * 1.6;

    const topo = y, lh = T.linha, meio = W / 2, wCol = meio - M - T.vao / 2;
    const quadroDe = (x0, titulo, blocos) => {
      let yy = topo;
      const col = T.colunas.map((k) => x0 + k), wNome = T.colunas[0] - T.larguraMediana;
      escrever(titulo, x0, yy, T.cabecalho, T.corTitulo, true, wNome);
      [t.colMediana, t.colFps, t.colJs, t.colDesenhos, t.colGanho].forEach((s, i) => escrever(s, col[i], yy, T.cabecalho, T.corTitulo, true, undefined, 'right'));
      yy += lh;
      blocos.forEach((b, k) => {
        if (k) { g.fillStyle = T.corLinha; g.fillRect(x0, yy - lh / 2 + T.vaoBloco / 2 - 1, wCol, 2); yy += T.vaoBloco; }
        for (const e of b) {
          const eRef = e === ref, pct = ref.mediana ? Math.round(100 * e.ganho / ref.mediana) : 0;
          if (eRef) { g.fillStyle = T.corDestaque; g.fillRect(x0 - 12, yy - lh / 2, wCol + 24, lh); }
          escrever(eRef ? t.referencia : nomeEtapa(e), x0, yy, T.texto, T.cor, eRef, wNome);
          const vals = [e.mediana.toFixed(1), e.fps, e.js.toFixed(1), e.desenhos, eRef ? '—' : (e.ganho > 0 ? '+' : '') + e.ganho.toFixed(1) + ' (' + (pct > 0 ? '+' : '') + pct + '%)'];
          vals.forEach((s, i) => escrever(s, col[i], yy, T.texto, i === 4 && !eRef ? (e.ganho >= T.ganhoForte ? T.corBom : e.ganho <= -T.ganhoForte ? T.corRuim : T.cor) : T.cor, eRef || i === 0, i === 4 ? T.larguraGanho : undefined, 'right'));
          yy += lh;
        }
      });
    };
    const de = (...ids) => ids.map((id) => r.etapas.find((e) => e.id === id)).filter(Boolean);
    quadroDe(M, t.quadroItens, [r.etapas.filter((e) => e.id in ITENS).sort((a, b) => b.ganho - a.ganho)]);
    quadroDe(meio + T.vao / 2, t.quadroComparar, [[...de('tudo', 'tudo2', 'tudo3'), ref], de('efeitosAntigos', 'comApoio', 'chefeImagem', 'suaveAlta'), r.etapas.filter((e) => e.escala).sort((a, b) => b.escala - a.escala), de('nada', 'crateras')]);
    escrever(t.rodape, M, H - M * 0.75, T.rodape, T.corTitulo, false, larg);
    tabela.escala = escala;
  }

  function desenhar(ctx, agora, escala) {
    if (estado === 'tabela' && tabela) {
      if (tabela.escala !== escala || !tabela.canvas) pintarTabela(escala);
      ctx.drawImage(tabela.canvas, 0, 0, p.tela.W, p.tela.H);
      return;
    }
    if (rodando()) { const n = desenhos; desenharProgresso(ctx, agora, escala); desenhos = n; return; }   // a caixa do teste não entra na conta
    if (aviso && agora < aviso.ate) caixa.desenhar(ctx, agora, escala, () => [[aviso.texto, lab.corDesligado]]);
  }

  const rodando = () => estado !== 'parado' && estado !== 'tabela';
  return {
    get rodando() { return rodando(); },
    get ocupado() { return estado !== 'parado'; },
    temUltimo: () => !!ultimo(),
    iniciar, cancelar, passo, quadro, desenhar,
    mostrarUltimo() { const r = ultimo(); if (r) mostrar(r); },
    duracao: () => String(Math.round(Math.min(cfg.maximo, listaEtapas().length * cfg.etapa + cfg.assentar + cfg.aquecimento.minimo) / 6) / 10).replace('.', ',')   // minutos (aprox.)
  };
}
