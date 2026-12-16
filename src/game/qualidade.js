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

// Sinais do navegador, lidos uma vez: { userAgent, plataforma, placa }.
export function lerSinais() {
  const s = { userAgent: navigator.userAgent || '', plataforma: (navigator.userAgentData && navigator.userAgentData.platform) || '', placa: '' };
  try {
    const gl = document.createElement('canvas').getContext('webgl');
    if (gl) {
      const d = gl.getExtension('WEBGL_debug_renderer_info');
      s.placa = String(gl.getParameter(d ? d.UNMASKED_RENDERER_WEBGL : gl.RENDERER) || '');
      const fim = gl.getExtension('WEBGL_lose_context');
      if (fim) fim.loseContext();       // só queríamos o nome: devolve a memória
    }
  } catch (e) { /* sem WebGL: fica sem este sinal */ }
  return s;
}

const contem = (texto, lista) => { const t = (texto || '').toLowerCase(); return lista.some((x) => t.includes(x.toLowerCase())); };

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
  sobrepor(fichas.ajustes, pf.ajustes || {});
  sobrepor(fichas.audio.volumes, pf.audio || {});
  sobrepor(fichas.destruicao, pf.destruicao || {});
}

// Vigia os quadros durante a partida, só no "auto" com o perfil alta: média acima de
// cfg.quadroLento ms por cfg.segundos de jogo seguidos chama aoLento() uma vez.
export function criarVigiaQuadros(cfg, aoLento) {
  let soma = 0, n = 0, feito = false;
  return (ms, vale) => {
    if (feito) return;
    if (!vale) { soma = 0; n = 0; return; }
    if (!ms || ms > cfg.ignorar) return;      // aba parada ou engasgo isolado
    soma += ms; n++;
    if (soma < cfg.segundos * 1000) return;
    if (soma / n > cfg.quadroLento) { feito = true; aoLento(); }
    soma = 0; n = 0;
  };
}
