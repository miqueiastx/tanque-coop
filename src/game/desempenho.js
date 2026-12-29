// ============================================================================
// DESEMPENHO (jogo) — liga o medidor do motor (src/engine/medidor.js) ao jogo:
// conta partículas, projéteis, veículos e vozes de áudio, descreve o momento
// (fase, onda, chefe, fúria, ataque, aeronave) e cuida dos atalhos de ligar/desligar
// (medidor e modo laboratório: src/game/laboratorio.js).
// Números e cores em data/qualidade.js; textos em data/textos.js.
// ============================================================================
import { criarMedidor } from '../engine/medidor.js';
import { tem3d, motivo3d } from '../engine/tem-3d.js';
import { perdas } from '../engine/vigia-desenho.js';
import { criarLaboratorio } from './laboratorio.js';

export function criarDesempenho(fichas, partida, entrada) {
  const cfg = fichas.qualidade.medidor, t = fichas.textos;
  const medidor = criarMedidor(cfg);
  const rotulos = { fps: 'FPS', quadro: t.medidorQuadro, pior: t.medidorPior, trabalho: t.medidorTrabalho, atualizacao: t.medidorAtualizacao, desenho: t.medidorDesenho, resto: t.medidorResto, registro: t.medidorRegistro, ha: t.medidorHa };
  // v0.41.0: o teste automático (8 KB) só é baixado depois que o título aparece (trazer). Antes disso, este não faz nada.
  let teste = { iniciar() {}, cancelar() {}, passo() {}, quadro() {}, desenhar() {}, mostrarUltimo() {}, temUltimo: () => false, duracao: () => '…', ocupado: false };
  const lab = criarLaboratorio(fichas, partida, entrada, medidor, {
    iniciar: () => teste.iniciar(), cancelar: () => teste.cancelar(), passo: (dt) => teste.passo(dt), quadro: (iv, js) => teste.quadro(iv, js),
    desenhar: (c, a, e) => teste.desenhar(c, a, e), mostrarUltimo: () => teste.mostrarUltimo(), temUltimo: () => teste.temUltimo(),
    duracao: () => teste.duracao(), get ocupado() { return teste.ocupado; }
  });
  const soltos = [cfg.atalho, fichas.qualidade.laboratorio.atalho].map((a) => ({ a, outros: a.botoes.filter((b) => !fichas.controles.botoes.telaCheia.includes(b)), segurando: 0, travado: false }));
  let ultimo = 0;

  const contar = (arr) => { let c = 0; for (let i = 0; i < arr.length; i++) if (arr[i] > 0) c++; return c; };

  function momento() {
    const p = partida;
    let s = p.estado;
    if (p.estado === 'cena' && p.cena) s = t.medidorCena + ' ' + p.cena.cena.id;
    else if (p.apres && p.chefe) s = t.medidorApresentacao + ' ' + p.chefe.ficha.nome;
    else if (p.estado === 'jogando' || p.estado === 'pausa') {
      const nome = p.fase ? p.fase.id : (p.selecao && p.selecao.tipo) || '';
      s = nome + ' · ' + t.medidorOnda + ' ' + (p.ondas ? p.ondas.numero + 1 : '?');
      const c = p.chefe;
      if (c && c.vivo) {
        s += ' · ' + c.ficha.nome;
        if (c.estagio > 0) s += ' ' + t.medidorFuria;
        if (c.ataque) s += ' · ' + c.ataque.def.tipo;
      }
      if (p.apoios && p.apoios.length) s += ' · ' + t.medidorAeronave;
    }
    return s;
  }

  function contagens() {
    const p = partida;
    const part = p.particulas ? contar(p.particulas.vida) : 0;
    const proj = p.projeteis ? contar(p.projeteis.ativo) : 0;
    const veic = p.veiculos ? p.veiculos.length : 0;
    const vozes = p.sons && p.sons.mixer && p.sons.mixer.ativo() ? p.sons.mixer.contar() : 0;
    const pecas = p.destrocos ? p.destrocos.ativas : 0, crateras = p.terreno && p.terreno.crateras ? p.terreno.crateras.length : 0;
    return { part, proj, veic, vozes, pecas, crateras };
  }

  // Texto completo do momento (vai para o registro do pior quadro).
  function descrever() {
    const c = contagens();
    return momento() + ' · ' + c.part + ' ' + t.medidorParticulas + ', ' + c.proj + ' ' + t.medidorProjeteis + ', ' + c.pecas + ' ' + t.medidorPecas;
  }

  const ligado = () => partida.opcaoHistoria('desempenho') === true;

  // Segurou o atalho pelo tempo da ficha (ou apertou a tecla)? Verdadeiro uma vez por aperto.
  function atalho(s, dt) {
    const tecla = s.a.tecla && entrada.teclaSegurada(s.a.tecla);
    if (!tecla && !entrada.segurandoBotoes(s.a.botoes)) { s.segurando = 0; s.travado = false; return false; }
    if (s.travado) return false;
    s.segurando += dt;
    if (!tecla && s.segurando < s.a.segundos) return false;   // a tecla não precisa esperar
    s.travado = true;
    return true;
  }
  // "Auto → Leve (navegador do Xbox)" ou "Alta (escolha nas Opções)"
  const nomes = t.opcoes.valores.qualidade;
  function nomePerfil() {
    const q = partida.qualidade, perfil = nomes[q.perfil] || q.perfil;
    return (q.opcao === 'auto' ? nomes.auto + ' → ' : '') + perfil + ' (' + (t.medidorMotivos[q.motivo] || q.motivo) + ')';
  }
  // "1920x1080 (escolhida)": sem o parêntese, é a resolução do perfil
  const nomeResolucao = () => { const c = partida.tela.ctx.canvas; return c.width + 'x' + c.height + (partida.qualidade.resolucao && partida.qualidade.resolucao !== 'auto' ? ' (' + t.medidorEscolhida + ')' : ''); };
  // Como o navegador se identifica: sistema (entre parênteses no userAgent) e versão do Edge; e a placa de vídeo.
  const si = partida.sinais, ua = si.userAgent;
  const curto = (s, n) => (s.length > n ? s.slice(0, n - 1) + '…' : s);
  const aparelho = curto(((ua.match(/\(([^)]*)\)/) || [])[1] || ua || '?') + ' · ' + ((ua.match(/Edg\w*\/\d+/) || ua.match(/Chrome\/\d+/) || [''])[0]), 62);
  const placa = curto(((si.placa.match(/^ANGLE \([^,]*, (.*)\)$/) || [])[1] || si.placa || '?').replace(/\(0x\w+\)\s*/, ''), 52);
  // Blocos de chão prontos e quantas pinturas de chão houve por segundo (média desde a última leitura).
  let pintAntes = 0, pintT = 0, ritmo = 0;
  function chao() {
    const c = partida.cenario, ag = performance.now();
    if (!c) return '—';
    if (ag - pintT > 1000) { ritmo = Math.max(0, c.pinturasChao - pintAntes) * 1000 / (ag - pintT); pintAntes = c.pinturasChao; pintT = ag; }
    return c.blocos.size + ' ' + t.medidorBlocos + ', ' + ritmo.toFixed(1) + ' ' + t.medidorRefeitos;
  }
  // Som: estado do contexto, o que o liberou, taxa, saída, pico que está saindo e ganhos reais.
  const picos = new Array(8).fill(0);
  let iPico = 0;
  function audio() {
    const s = partida.sons, m = s && s.mixer;
    if (!m) return [];
    const g = m.ganhos, n = (v) => v.toFixed(2), l = t.opcoes.saidas[m.saida];
    const lido = m.pico();
    if (lido !== null) { picos[iPico++ % picos.length] = lido; }
    const pc = lido === null ? null : Math.max(...picos);   // o maior dos últimos 2 s
    return [
      [t.medidorAudio, (t.medidorEstado[m.estado] || m.estado) + (m.origem ? ' (' + (t.medidorOrigem[m.origem] || m.origem) + ')' : '') + (m.ctx ? '   ' + m.ctx.sampleRate + ' Hz   ' + l + (m.refeitos ? ' ×' + (m.refeitos + 1) : '') + '   ' + t.medidorPico + ' ' + (pc === null ? '?' : n(pc)) : '')],
      [t.medidorVolumes, g ? t.medidorGeral + ' ' + n(g.master) + '   ' + t.medidorMusica + ' ' + n(g.musica) + '   ' + t.medidorEfeitos + ' ' + n(g.efeitos) + '   ' + t.medidorFalas + ' ' + n(g.vozes) : '—']
    ];
  }
  // Teste automático (modo laboratório): cabeçalho da tabela e contagens.
  const trazer = () => import('./teste-desempenho.js').then((m) => { teste = m.criarTesteDesempenho(fichas, partida, entrada, {
    contagens,
    cabecalho: () => ({ perfil: nomePerfil(), resolucao: nomeResolucao() + (partida.opcaoHistoria('taxa') === 30 ? ' (' + t.opcoes.valores.taxa[30] + ')' : ''), placa, aparelho })
  }); }).catch(() => {});
  // v0.46.1: 3D ligado ou não, e a memória das imagens abertas e das telas de desenho (contada uma vez por segundo).
  let mem = '', memT = -9999;
  function memoria() {
    const ag = performance.now();
    if (ag - memT > 1000) { memT = ag; try { const m = partida.memoriaGraficos(), mb = (n) => Math.round(n / 1048576) + ' MB'; mem = t.medidorImagens + ': ' + mb(m.imagens) + '   ' + t.medidorTelas + ': ' + mb(m.canvas); } catch (e) { mem = '—'; } }
    return mem;
  }
  const extras = () => {
    const c = contagens();
    return [
      [t.medidorQualidade, nomePerfil() + '   ' + nomeResolucao() + (partida.opcaoHistoria('taxa') === 30 ? '   ' + t.opcoes.valores.taxa[30] : '')],
      [t.medidorAparelho, aparelho],
      [t.medidorPlaca, placa],
      [t.medidor3d, (tem3d ? t.medidor3dLigado : t.medidor3dDesligado) + ' (' + (t.medidor3dMotivos[motivo3d] || motivo3d) + ')   ' + memoria()],
      [t.medidorPerdas, perdas.vezes ? perdas.vezes + ' (' + perdas.ultimo + ')' : t.medidorNenhum],
      [t.medidorParticulas, c.part + '   ' + t.medidorProjeteis + ': ' + c.proj],
      [t.medidorPecas, c.pecas + '   ' + t.medidorCrateras + ': ' + c.crateras + '   ' + t.medidorChao + ': ' + chao()],
      [t.medidorVeiculos, c.veic + '   ' + t.medidorVozes + ': ' + c.vozes],
      ...audio(),
      [t.medidorMomento, momento()]
    ];
  };

  return {
    medidor, lab, trazer,
    // Botões do atalho, menos o da tela cheia: se estiverem segurados, o View não troca a tela cheia.
    get atalhoArmado() {
      for (let i = 0; i < soltos.length; i++) if (soltos[i].outros.length && entrada.segurandoBotoes(soltos[i].outros)) return true;
      return false;
    },
    // Uma vez por quadro, depois do desenho. at/des = ms de JS em atualizar e em desenhar.
    quadro(agora, at, des = 0) {
      const iv = medidor.quadro(agora, at, des, descrever);
      lab.quadro(iv, at + des);
      const dt = ultimo ? (agora - ultimo) / 1000 : 0;
      ultimo = agora;
      if (atalho(soltos[0], dt) && partida.progresso) partida.progresso.definirOpcao('desempenho', !ligado());
      if (atalho(soltos[1], dt)) lab.alternar();
      return iv;
    },
    // A cada passo do jogo (partida.atualizar).
    passo(dt) { lab.passo(dt); },
    desenhar(ctx, agora, escala) {
      if ((ligado() || lab.ligado) && !lab.testando) medidor.desenhar(ctx, agora, escala, extras, rotulos);   // no teste: só o progresso
      lab.desenhar(ctx, agora, escala);
    }
  };
}
