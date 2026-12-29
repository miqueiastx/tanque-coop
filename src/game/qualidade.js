// ============================================================================
// QUALIDADE (jogo) — escolhe o perfil (data/qualidade.js) e sobrepõe os valores
// dele nas fichas ANTES de o jogo montar a tela, o áudio e a partida.
// "auto" usa "leve" quando, nesta ordem:
//   1. o navegador se identifica como Xbox (userAgent ou userAgentData);
//   2. a placa de vídeo tem nome de Xbox (o userAgent pode vir "de PC");
//   3. este aparelho já mostrou quadros lentos numa partida (vigiaQuadros) e isso
//      ficou lembrado no progresso.
// Senão, o padrão da ficha ("alta"). O motivo aparece no medidor de desempenho.
// ============================================================================

import { tem3d } from '../engine/tem-3d.js';

// Sinais do navegador, lidos uma vez: { userAgent, plataforma, placa }.
// v0.18.1: o nome da placa vem de um WebGL aberto só para isso, que pesa no console. Ele fica
// lembrado neste aparelho, e quem já se identificou como Xbox não precisa dele para abrir o jogo
// (lerPlaca roda depois, na fila da abertura).
const CHAVE_PLACA = 'tanqueCoop.placa';
export function lerSinais(cfg) {
  const s = { userAgent: navigator.userAgent || '', plataforma: (navigator.userAgentData && navigator.userAgentData.platform) || '', placa: '' };
  try { s.placa = localStorage.getItem(CHAVE_PLACA) || ''; } catch (e) { /* sem armazenamento */ }
  if (tem3d && !s.placa && !contem(s.userAgent, cfg.navegador) && !contem(s.plataforma, cfg.navegador)) lerPlaca(s);
  return s;
}
export function lerPlaca(s) {
  if (s.placa) return s;
  try {
    const gl = document.createElement('canvas').getContext('webgl');
    if (gl) {
      const d = gl.getExtension('WEBGL_debug_renderer_info');
      s.placa = String(gl.getParameter(d ? d.UNMASKED_RENDERER_WEBGL : gl.RENDERER) || '');
      const fim = gl.getExtension('WEBGL_lose_context');
      if (fim) fim.loseContext();       // só queríamos o nome: devolve a memória
    }
    if (s.placa) localStorage.setItem(CHAVE_PLACA, s.placa);
  } catch (e) { /* sem WebGL: fica sem este sinal */ }
  return s;
}

const contem = (texto, lista) => { const t = (texto || '').toLowerCase(); return lista.some((x) => t.includes(x.toLowerCase())); };

// O aparelho se identifica como Xbox (pelo navegador ou pela placa de vídeo)?
export const pareceXbox = (cfg, s) => contem(s.userAgent, cfg.navegador) || contem(s.plataforma, cfg.navegador) || contem(s.placa, cfg.placas);

// Opção salva ('auto' | 'alta' | 'leve') + sinais + lembrança -> { perfil, opcao, motivo }.
// motivo (textos em data/textos.js, medidorMotivos): manual, navegador, placa, quadros, padrao.
export function escolherPerfil(cfg, opcao, sinais, lembrado) {
  if (opcao && opcao !== 'auto' && cfg.perfis[opcao]) return { perfil: opcao, opcao, motivo: 'manual' };
  const a = cfg.auto, r = (perfil, motivo) => ({ perfil, opcao: 'auto', motivo });
  if (contem(sinais.userAgent, a.navegador) || contem(sinais.plataforma, a.navegador)) return r('leve', 'navegador');
  if (contem(sinais.placa, a.placas)) return r('leve', 'placa');
  if (lembrado && lembrado.leve) return r('leve', 'quadros');
  return r(a.padrao, 'padrao');
}

// Copia "de" para dentro de "para", entrando nos objetos (listas e números são trocados).
function sobrepor(para, de) {
  for (const k in de) {
    const v = de[k];
    if (v && typeof v === 'object' && !Array.isArray(v) && para[k] && typeof para[k] === 'object') sobrepor(para[k], v);
    else para[k] = v;
  }
}

// Aplica o perfil nas fichas (ao abrir o jogo, ou quando o "auto" desce no meio da partida).
export function aplicarQualidade(fichas, nome) {
  const pf = fichas.qualidade.perfis[nome];
  if (!pf) return;
  sobreporTudo(fichas, pf);
}
function sobreporTudo(fichas, pf) {
  sobrepor(fichas.ajustes, pf.ajustes || {});
  sobrepor(fichas.audio.volumes, pf.audio || {});
  sobrepor(fichas.audio.mistura || {}, pf.mistura || {});
  sobrepor(fichas.destruicao, pf.destruicao || {});
}

// RESOLUÇÃO (v0.23.1): 'auto' = a do perfil; '720p' | '1080p' (cfg.resolucoes) valem com qualquer perfil.
// base = ajustes.escalaRender da ficha, lida antes de aplicar qualquer perfil.
export function escalaDoPerfil(cfg, perfil, base) { const a = cfg.perfis[perfil].ajustes; return (a && a.escalaRender) || base; }
export function escalaEscolhida(cfg, opcao, perfil, base) { return cfg.resolucoes[opcao] || escalaDoPerfil(cfg, perfil, base); }

// Modo seguro (v0.18.1): o perfil leve com o bloco "seguro" da ficha por cima.
export function aplicarSeguro(fichas) {
  aplicarQualidade(fichas, fichas.qualidade.seguro.perfil);
  sobreporTudo(fichas, fichas.qualidade.seguro);
}

// Vigia os quadros durante a partida: média acima de cfg.quadroLento ms por cfg.segundos de jogo
// seguidos chama aoLento() uma vez. No "auto" com o perfil alta, desce para o leve; na Alta escolhida
// à mão (v0.22.0), só avisa. "partida" = número da partida: quando muda, pode chamar de novo.
export function criarVigiaQuadros(cfg, aoLento) {
  let soma = 0, n = 0, feito = false, qual;
  return (ms, vale, partida) => {
    if (partida !== qual) { qual = partida; feito = false; soma = 0; n = 0; }
    if (feito) return;
    if (!vale) { soma = 0; n = 0; return; }
    if (!ms || ms > cfg.ignorar) return;      // aba parada ou engasgo isolado
    soma += ms; n++;
    if (soma < cfg.segundos * 1000) return;
    if (soma / n > cfg.quadroLento) { feito = true; aoLento(); }
    soma = 0; n = 0;
  };
}
