// ============================================================================
// TESTE AUTOMÁTICO DE DESEMPENHO (jogo, v0.11.1) — só dentro do modo laboratório.
// Monta sempre a mesma cena com o código real do jogo (fase 1, Colosso em fúria,
// tanque e drone parados e protegidos, crateras no trecho visível, explosões e
// destroços periódicos, vinheta de vida baixa) e mede etapas de alguns segundos:
// tudo ligado; desligando UM grupo de pintura por vez; tudo desligado; e tudo ligado
// com muitas crateras. No fim mostra uma tabela grande (para uma foto da TV),
// ordenada pelo ganho de cada item, e guarda o resultado no localStorage.
// Números (fase, tempos, quantidades) em data/qualidade.js → laboratorio.teste;
// textos em data/textos.js → labTeste. B (ou Backspace) cancela / fecha a tabela.
// ============================================================================
import { criarCaixa } from '../engine/medidor.js';
import { tudoLigado, GRUPOS } from './laboratorio.js';

const CHAVE = 'tanqueCoop.testeDesempenho';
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
const media = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0);

// info() (src/game/desempenho.js) = { perfil, resolucao, placa, aparelho, contagens() }
export function criarTesteDesempenho(fichas, partida, entrada, info) {
  const lab = fichas.qualidade.laboratorio, cfg = lab.teste, t = fichas.textos.labTeste;
  const caixa = criarCaixa({ ...lab, renovar: 0.5 });
  let estado = 'parado';        // parado | montando | assentando | medindo | tabela
  let etapas = [], ie = 0, tEtapa = 0, ivs = [], jss = [], cont = null, nCont = 0;
  let tInicio = 0, tEspera = 0, guardado = null, tMontar = 0, tExplosao = 0, iExplosao = 0, tPecas = 0, tabela = null, aviso = null;
  const p = partida, f = fichas;

  // ------------------------------------------------------------ montagem da cena
  function listaEtapas() {
    const l = [{ id: 'tudo', fora: [] }];
    for (const id in ITENS) if (id !== 'clima' || p.mapa.clima) l.push({ id, fora: ITENS[id] });
    l.push({ id: 'nada', fora: GRUPOS });
    l.push({ id: 'tudo2', fora: [] });       // referência de novo: confere se a cena mudou durante o teste
    l.push({ id: 'crateras', fora: [], crateras: cfg.craterasMuitas });
    return l;
  }

  function iniciar() {
    if (estado !== 'parado' && estado !== 'tabela') return;
    const cr = f.destruicao.crateras;
    guardado = { random: Math.random, ligada: cr.ligada, marcas: cr.marcas };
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

  function aplicarEtapa(e) {
    Object.assign(p.pintar, tudoLigado());
    for (const g of e.fora) p.pintar[g] = false;
    if (e.crateras) cavarAte(e.crateras);
  }

  function proximaEtapa() {
    if (ie >= 0) fecharEtapa();
    ie++;
    tEtapa = 0; tEspera = 0; ivs = []; jss = []; cont = { part: 0, pecas: 0, crateras: 0 }; nCont = 0;
    if (ie >= etapas.length) { terminar(); return; }
    estado = 'medindo';
    aplicarEtapa(etapas[ie]);
    caixa.renovarJa();
  }

  function fecharEtapa() {
    const e = etapas[ie], s = ordenado(ivs), fora = ivs.map((v, i) => v - jss[i]);
    e.quadros = ivs.length;
    e.mediana = quantil(s, 0.5); e.p95 = quantil(s, 0.95);
    e.js = media(jss); e.fora = media(fora);
    e.part = nCont ? cont.part / nCont : 0; e.pecas = nCont ? cont.pecas / nCont : 0; e.crateras = nCont ? cont.crateras / nCont : 0;
  }

  // Desfaz tudo o que o teste mexeu (a partida continua; o laboratório segue ligado).
  function restaurar() {
    if (!guardado) return;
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
    const ref = etapas[0];
    const r = {
      versao: f.versao, data: new Date().toLocaleString('pt-BR'), ...info.cabecalho(),
      tanque: p.tanque && p.tanque.ficha.nome, segundos: Math.round((performance.now() - tInicio) / 1000),
      etapas: etapas.map((e) => ({ id: e.id, quadros: e.quadros, mediana: +e.mediana.toFixed(1), p95: +e.p95.toFixed(1), js: +e.js.toFixed(1), fora: +e.fora.toFixed(1),
        ganho: +(ref.mediana - e.mediana).toFixed(1), part: Math.round(e.part), pecas: Math.round(e.pecas), crateras: Math.round(e.crateras) }))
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
    // medindo: cena viva, mas sempre igual
    const tq = p.tanque;
    if (tq && tq.vivo) { tq.vida = tq.vidaMax * cfg.vidaTanque; tq.vidaMinima = tq.vida; }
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
    if (estado === 'assentando') { tMontar += iv; if (tMontar >= cfg.assentar * 1000) proximaEtapa(); return; }
    if (estado !== 'medindo' || !iv) return;
    // Chão ainda sendo repintado (crateras novas): o relógio da etapa espera (até "esperaChao" s).
    const sujos = p.cenario && p.cenario.sujos ? p.cenario.sujos.length : 0;
    if (sujos && tEspera < cfg.esperaChao * 1000) { tEspera += iv; return; }
    tEtapa += iv;
    if (tEtapa < cfg.aquecer * 1000) return;
    ivs.push(iv); jss.push(js);
    const c = info.contagens();
    cont.part += c.part; cont.pecas += c.pecas; cont.crateras += c.crateras; nCont++;
    if (tEtapa >= cfg.etapa * 1000) proximaEtapa();
  }

  // ------------------------------------------------------------ desenho
  const nomeEtapa = (id) => (id === 'tudo' ? t.tudo : id === 'tudo2' ? t.tudo2 : id === 'nada' ? t.nada : id === 'crateras' ? t.crateras.replace('{n}', cfg.craterasMuitas) : t.sem + ' ' + t.itens[id]);

  function desenharProgresso(ctx, agora, escala) {
    caixa.desenhar(ctx, agora, escala, () => {
      if (estado === 'montando' || estado === 'assentando') return [[t.titulo, lab.corTitulo], [t.montando, lab.cor], [t.cancelar, lab.cor]];
      const falta = (etapas.length - ie - 1) * cfg.etapa + Math.max(0, cfg.etapa - tEtapa / 1000);
      const m = Math.floor(falta / 60), s = Math.round(falta % 60);
      return [[t.titulo, lab.corTitulo], [t.etapa.replace('{i}', ie + 1).replace('{n}', etapas.length) + ': ' + nomeEtapa(etapas[ie].id), lab.cor],
        [t.falta + ' ' + m + ':' + String(s).padStart(2, '0'), lab.cor], [t.cancelar, lab.cor]];
    });
  }

  // Tabela em tela cheia, desenhada uma vez numa camada própria.
  function pintarTabela(escala) {
    const T = cfg.tabela, W = p.tela.W, H = p.tela.H, r = tabela.dados;
    const c = tabela.canvas || (tabela.canvas = document.createElement('canvas'));
    c.width = Math.round(W * escala); c.height = Math.round(H * escala);
    const g = c.getContext('2d');
    g.setTransform(escala, 0, 0, escala, 0, 0);
    g.fillStyle = T.fundo; g.fillRect(0, 0, W, H);
    const fonte = (tam, b) => (b ? 'bold ' : '') + tam + 'px "Segoe UI", Arial, sans-serif';
    g.textBaseline = 'top';
    let y = T.margem;
    g.fillStyle = T.corTitulo; g.font = fonte(T.titulo, true);
    g.fillText(t.tabelaTitulo + '  ·  Steel Fauna v' + r.versao, T.margem, y); y += T.titulo * 1.25;
    g.font = fonte(T.texto, false); g.fillStyle = T.cor;
    g.fillText(t.perfil + ' ' + r.perfil + '   ·   ' + r.resolucao + '   ·   ' + (r.tanque || ''), T.margem, y); y += T.texto * 1.3;
    g.fillText(t.placa + ' ' + r.placa, T.margem, y); y += T.texto * 1.3;
    g.fillText(r.aparelho + '   ·   ' + r.data + (r.segundos ? '   ·   ' + r.segundos + ' s' : ''), T.margem, y); y += T.texto * 1.3;
    const ref = r.etapas[0];
    g.fillText(t.cena + ' ' + ref.part + ' ' + t.part + ', ' + ref.pecas + ' ' + t.pecas + ', ' + ref.crateras + ' ' + t.crat, T.margem, y); y += T.texto * 1.5;
    const especiais = ['tudo', 'tudo2', 'nada', 'crateras'];
    const itens = r.etapas.filter((e) => !especiais.includes(e.id)).sort((a, b) => b.ganho - a.ganho);
    const extras = r.etapas.filter((e) => e.id !== 'tudo' && especiais.includes(e.id));
    const cols = T.colunas, lh = T.linha;
    const cab = [t.colItem, t.colMediana, t.colP95, t.colJs, t.colFora, t.colGanho];
    g.font = fonte(T.texto, true); g.fillStyle = T.corTitulo;
    cab.forEach((s, i) => g.fillText(s, cols[i], y));
    y += lh;
    const linha = (e, nome, destaque) => {
      if (destaque) { g.fillStyle = T.corDestaque; g.fillRect(T.margem - 10, y - 4, W - T.margem * 2 + 20, lh); }
      const pct = ref.mediana ? Math.round(100 * e.ganho / ref.mediana) : 0;
      const ganho = e === ref ? '—' : (e.ganho > 0 ? '+' : '') + e.ganho.toFixed(1) + ' ms (' + (pct > 0 ? '+' : '') + pct + '%)';
      const vals = [nome, e.mediana.toFixed(1), e.p95.toFixed(1), e.js.toFixed(1), e.fora.toFixed(1), ganho];
      g.font = fonte(T.texto, e === ref);
      vals.forEach((s, i) => { g.fillStyle = i === 5 && e !== ref ? (e.ganho >= T.ganhoForte ? T.corBom : e.ganho < 0 ? T.corRuim : T.cor) : T.cor; g.fillText(String(s), cols[i], y); });
      y += lh;
    };
    linha(ref, nomeEtapa('tudo'), true);
    for (const e of itens) linha(e, nomeEtapa(e.id), false);
    y += lh * 0.3;
    for (const e of extras) linha(e, nomeEtapa(e.id), false);
    g.font = fonte(T.texto, false); g.fillStyle = T.corTitulo;
    g.font = fonte(T.rodape, false);
    g.fillText(t.rodape, T.margem, Math.max(y + 6, H - T.margem * 0.6 - T.rodape));
    tabela.escala = escala;
  }

  function desenhar(ctx, agora, escala) {
    if (estado === 'tabela' && tabela) {
      if (tabela.escala !== escala || !tabela.canvas) pintarTabela(escala);
      ctx.drawImage(tabela.canvas, 0, 0, p.tela.W, p.tela.H);
      return;
    }
    if (estado === 'montando' || estado === 'assentando' || estado === 'medindo') { desenharProgresso(ctx, agora, escala); return; }
    if (aviso && agora < aviso.ate) caixa.desenhar(ctx, agora, escala, () => [[aviso.texto, lab.corDesligado]]);
  }

  return {
    get rodando() { return estado === 'montando' || estado === 'assentando' || estado === 'medindo'; },
    get ocupado() { return estado !== 'parado'; },
    temUltimo: () => !!ultimo(),
    iniciar, cancelar, passo, quadro, desenhar,
    mostrarUltimo() { const r = ultimo(); if (r) mostrar(r); },
    duracao: () => String(Math.round((listaEtapas().length * cfg.etapa + cfg.assentar) / 6) / 10).replace('.', ',')   // minutos (aprox.)
  };
}
