// ============================================================================
// DESEMPENHO (jogo) — liga o medidor do motor (src/engine/medidor.js) ao jogo:
// conta partículas, projéteis, veículos e vozes de áudio, descreve o momento
// (fase, onda, chefe, fúria, ataque, aeronave) e cuida do atalho de ligar/desligar.
// Números e cores em data/qualidade.js; textos em data/textos.js.
// ============================================================================
import { criarMedidor } from '../engine/medidor.js';

export function criarDesempenho(fichas, partida, entrada) {
  const cfg = fichas.qualidade.medidor, t = fichas.textos;
  const medidor = criarMedidor(cfg);
  const rotulos = { fps: 'FPS', quadro: t.medidorQuadro, pior: t.medidorPior, trabalho: t.medidorTrabalho, registro: t.medidorRegistro, ha: t.medidorHa };
  let segurando = 0, travado = false, ultimo = 0;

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
    return { part, proj, veic, vozes };
  }

  // Texto completo do momento (vai para o registro do pior quadro).
  function descrever() {
    const c = contagens();
    return momento() + ' · ' + c.part + ' ' + t.medidorParticulas + ', ' + c.proj + ' ' + t.medidorProjeteis;
  }

  const ligado = () => partida.opcaoHistoria('desempenho') === true;

  return {
    medidor,
    // Botões do atalho, menos o da tela cheia: se estiverem segurados, o View não troca a tela cheia.
    get atalhoArmado() {
      const outros = cfg.atalho.botoes.filter((b) => !fichas.controles.botoes.telaCheia.includes(b));
      return outros.length > 0 && entrada.segurandoBotoes(outros);
    },
    // Uma vez por quadro, depois do desenho. trab = ms de atualizar + desenhar.
    quadro(agora, trab) {
      medidor.quadro(agora, trab, descrever);
      // atalho: segurar os botões (ou a tecla) por "segundos" alterna o medidor
      const dt = ultimo ? (agora - ultimo) / 1000 : 0;
      ultimo = agora;
      const seg = entrada.segurandoBotoes(cfg.atalho.botoes) || (cfg.atalho.tecla && entrada.teclaSegurada(cfg.atalho.tecla));
      if (!seg) { segurando = 0; travado = false; return; }
      if (travado) return;
      segurando += dt;
      // a tecla não precisa esperar
      if (segurando >= cfg.atalho.segundos || (cfg.atalho.tecla && entrada.teclaSegurada(cfg.atalho.tecla))) {
        travado = true;
        if (partida.progresso) partida.progresso.definirOpcao('desempenho', !ligado());
      }
    },
    desenhar(ctx, agora) {
      if (!ligado()) return;
      const c = contagens();
      medidor.desenhar(ctx, agora, [
        [t.medidorParticulas, c.part + '   ' + t.medidorProjeteis + ': ' + c.proj],
        [t.medidorVeiculos, c.veic + '   ' + t.medidorVozes + ': ' + c.vozes],
        [t.medidorMomento, momento()]
      ], rotulos);
    }
  };
}
