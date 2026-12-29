// ============================================================================
// MODO LABORATÓRIO (jogo) — para descobrir, no próprio Xbox, o que pesa na
// pintura: liga/desliga cada grupo de desenho e troca a resolução interna com a
// partida rodando, e guarda o FPS médio de cada combinação para fotografar.
// Só funciona com a partida em andamento; sair da partida desfaz tudo.
// Atalhos, resoluções e proteção da vida: data/qualidade.js, bloco "laboratorio".
// ============================================================================
import { criarCaixa } from '../engine/medidor.js';

// Grupos de pintura, na ordem da lista (nomes em data/textos.js → labGrupos).
// v0.11.1: "efeitos" virou vinheta (vida baixa), furia (tinta e aura do chefe) e clima;
// entraram chefe, brilhos (olhos/luzes/clarões somados), fumaca e tremor (da câmera).
export const GRUPOS = ['ceu', 'meio', 'objetos', 'terreno', 'deformacao', 'marcas', 'cacheChao', 'veiculos', 'chefe', 'furia', 'brilhos',
  'pecas', 'particulas', 'fumaca', 'projeteis', 'habilidadesNovas', 'dronesNovos', 'tita', 'bonus', 'hud', 'vinheta', 'clima', 'tremor'];
// Botões do direcional (mapeamento padrão dos controles): cima, baixo, esquerda, direita.
const DIRECIONAL = [12, 13, 14, 15];

// v0.14.1: ESCOLHAS = chaves de comparação que começam DESLIGADAS (não são grupos de pintura).
export const ESCOLHAS = ['titaPecas', 'titaCodigo', 'tanquesCodigo', 'dronesCodigo', 'torresCodigo', 'apoioCodigo', 'colossoAntigo', 'efeitosAntigos', 'sonsAntigos', 'chefeImagem', 'suaveAlta'];   // v0.16.0: tanques pintados x código; v0.18.0: sons novos x sintetizados; v0.22.0: chefe direto da <img> e suavização "alta" na tela

export function tudoLigado() { const o = {}; for (const g of GRUPOS) o[g] = true; for (const g of ESCOLHAS) o[g] = false; return o; }

// teste = teste automático (src/game/teste-desempenho.js): as duas primeiras linhas da lista.
export function criarLaboratorio(fichas, partida, entrada, medidor, teste) {
  const cfg = fichas.qualidade.laboratorio, t = fichas.textos;
  const caixa = criarCaixa(cfg);
  // v0.30.0: fases escondidas ("Fase 4 (em construção)"): ► sai da partida atual e abre a fase
  const escondidas = Object.keys(fichas.fases).filter((id) => fichas.fases[id].escondida);
  // v0.32.0: ► começa direto no Polvo; v0.36.0: ou na Arara (nada entra no progresso)
  const DIRETO = { polvo: ['fase-4', t.labPolvo], arara: ['fase-5', t.labArara], tubarao: ['fase-6', t.labTubarao] };
  const linhas = ['teste', 'ultimo', 'polvo', 'arara', 'tubarao', ...escondidas, ...GRUPOS, ...ESCOLHAS, 'resolucao'];
  let sozinho = false;      // teste pedido em Opções > Tela: no fim, volta para o menu
  let ligado = false, indice = 0, escalaInicial = 1;
  let n = 0, somaMs = 0, somaJs = 0, desde = 0;    // média desta combinação
  const historico = [];

  const largura = (e) => Math.round(partida.tela.W * e) + 'x' + Math.round(partida.tela.H * e);
  function nomeCombinacao() {
    const fora = GRUPOS.filter((g) => !partida.pintar[g]).map((g) => t.labGrupos[g]);
    const com = ESCOLHAS.filter((g) => partida.pintar[g]).map((g) => ' · ' + t.labGrupos[g]).join('');
    return largura(partida.tela.escala) + ' · ' + (fora.length === 0 ? t.labTudo : fora.length === GRUPOS.length ? t.labNada : t.labSem + ' ' + fora.join(', ')) + com;
  }
  const media = () => (n ? { fps: 1000 * n / somaMs, ms: somaMs / n, js: somaJs / n, seg: somaMs / 1000 } : null);
  // Guarda a combinação que acabou (se durou o bastante) e começa outra conta.
  function fechar() {
    const m = media();
    if (m && m.seg >= cfg.minimoHistorico) {
      const nome = nomeCombinacao(), texto = m.fps.toFixed(1) + ' FPS  ' + m.ms.toFixed(1) + ' ms  ' + nome;
      const k = historico.findIndex((h) => h.nome === nome);
      if (k >= 0) historico.splice(k, 1);
      historico.push({ nome, texto, ms: m.ms });
      if (historico.length > cfg.historico) historico.shift();
    }
    zerar();
  }
  function zerar() { n = 0; somaMs = 0; somaJs = 0; desde = 0; caixa.renovarJa(); }

  function proteger(sim) {
    for (const [v, f] of [[partida.tanque, cfg.vidaMinimaTanque], [partida.chefe, cfg.vidaMinimaChefe]]) if (v) v.vidaMinima = sim ? Math.min(v.vidaMinima || Infinity, v.vidaMax * f, v.vida) : 0;
  }

  function alternar() {
    if (!ligado) {
      if (partida.estado !== 'jogando' && !sozinho) return;
      ligado = true; indice = 0; escalaInicial = partida.tela.escala; historico.length = 0;
      entrada.reservarBotoes(DIRECIONAL);
    } else {
      teste.cancelar(); teste.cancelar();       // para o teste e fecha a tabela
      ligado = false;
      entrada.reservarBotoes(null);
      proteger(false);
      Object.assign(partida.pintar, tudoLigado());
      partida.mudarResolucao(escalaInicial);
    }
    zerar();
  }

  function mudar(sentido) {
    const item = linhas[indice];
    if (item === 'teste') { if (sentido > 0) teste.iniciar(); return; }
    if (item === 'ultimo') { if (sentido > 0) teste.mostrarUltimo(); return; }
    if (DIRETO[item]) { if (sentido > 0) { alternar(); partida.abandonar(); partida.jogar({ tipo: 'fase', id: DIRETO[item][0], direto: true }); } return; }
    if (escondidas.includes(item)) { if (sentido > 0) { alternar(); partida.abandonar(); partida.jogar({ tipo: 'fase', id: item }); } return; }
    fechar();
    if (item === 'resolucao') {
      const r = cfg.resolucoes;
      let k = 0;
      for (let i = 1; i < r.length; i++) if (Math.abs(r[i] - partida.tela.escala) < Math.abs(r[k] - partida.tela.escala)) k = i;
      partida.mudarResolucao(r[(k + sentido + r.length) % r.length]);
    } else partida.pintar[item] = !partida.pintar[item];
    zerar();
  }

  return {
    get ligado() { return ligado; },
    alternar,
    // Opções > Tela > "Testar desempenho": liga o laboratório e já começa (o teste abre a fase sozinho).
    testarSozinho() {
      if (teste.ocupado) return;
      sozinho = true;
      if (!ligado) alternar();
      teste.iniciar();
    },
    // A cada passo do jogo (os "acabou de apertar" valem só no passo).
    passo(dt) {
      if (!ligado) return;
      if (teste.ocupado) { teste.passo(dt); return; }   // o teste cuida de tudo (e do B)
      if (sozinho) {
        sozinho = false; alternar();
        partida.resultado = partida.resultado || {};    // partida de teste: não entra no progresso
        partida.irParaMenu(true);
        return;
      }
      if (partida.estado === 'pausa') { entrada.reservarBotoes(null); return; }       // o menu de pausa usa o direcional
      if (partida.estado !== 'jogando') { alternar(); return; }                        // a partida acabou: desfaz
      entrada.reservarBotoes(DIRECIONAL);
      proteger(true);
      const ap = (b, tecla) => entrada.botaoApertou(b) || entrada.teclaApertou(tecla);
      const k = cfg.teclas;
      if (ap(12, k.cima)) { indice = (indice + linhas.length - 1) % linhas.length; caixa.renovarJa(); }
      if (ap(13, k.baixo)) { indice = (indice + 1) % linhas.length; caixa.renovarJa(); }
      if (ap(14, k.esquerda)) mudar(-1);
      if (ap(15, k.direita)) mudar(1);
    },
    // Uma vez por quadro desenhado: iv = intervalo (ms), js = ms de JS.
    quadro(iv, js) {
      if (ligado) teste.quadro(iv, js);
      if (!ligado || teste.ocupado || partida.estado !== 'jogando' || !iv) return;
      desde += iv;
      if (desde < cfg.espera * 1000) return;       // ignora o começo (troca de resolução refaz desenhos)
      n++; somaMs += iv; somaJs += js;
    },
    get testando() { return teste.ocupado; },
    desenhar(ctx, agora, escala) {
      if (!ligado) return;
      teste.desenhar(ctx, agora, escala);
      if (teste.ocupado) return;
      caixa.desenhar(ctx, agora, escala, () => {
        const l = [[t.labTitulo, cfg.corTitulo], [t.labAjuda, cfg.cor]];
        for (let i = 0; i < linhas.length; i++) {
          const g = linhas[i], esc = i === indice ? cfg.corEscolhido : null, ini = i === indice ? '▶ ' : '    ';
          if (g === 'teste') { l.push([ini + t.labTeste.linha.replace('{m}', teste.duracao()), cfg.corTitulo, esc]); continue; }
          if (g === 'ultimo') { l.push([ini + (teste.temUltimo() ? t.labTeste.linhaUltimo : t.labTeste.semUltimo), teste.temUltimo() ? cfg.cor : cfg.corDesligado, esc]); continue; }
          if (DIRETO[g]) { l.push([ini + DIRETO[g][1] + ' ' + t.labAbrir, cfg.corTitulo, esc]); continue; }
          if (escondidas.includes(g)) { l.push([ini + t.labEscondida.replace('{n}', g.replace('fase-', '')) + ' ' + t.labAbrir, cfg.corTitulo, esc]); continue; }
          const res = g === 'resolucao', on = res || partida.pintar[g];
          const valor = res ? '◀ ' + largura(partida.tela.escala) + ' ▶' : on ? t.labLigado : t.labDesligado;
          l.push([ini + (res ? t.labResolucao : t.labGrupos[g]) + ': ' + valor, on ? cfg.cor : cfg.corDesligado, esc]);
        }
        const m = media();
        l.push([m ? t.labAgora + ' ' + m.fps.toFixed(1) + ' FPS  ' + m.ms.toFixed(1) + ' ms  (JS ' + m.js.toFixed(1) + ')  ' + m.seg.toFixed(0) + ' s' : t.labMedindo, m ? medidor.cor(m.ms) : cfg.cor]);
        if (historico.length) l.push([t.labHistorico, cfg.corTitulo]);
        for (const h of historico) l.push([h.texto.length > cfg.letras ? h.texto.slice(0, cfg.letras - 1) + '…' : h.texto, medidor.cor(h.ms)]);
        return l;
      });
    }
  };
}
