// ============================================================================
// QUALIDADE (jogo) — escolhe o perfil (data/qualidade.js) e sobrepõe os valores
// dele nas fichas ANTES de o jogo montar a tela, o áudio e a partida.
// "auto": "leve" no Xbox (pelo userAgent), "alta" no resto.
// ============================================================================

// Nome do perfil para a opção salva ('auto' | 'alta' | 'leve') e o navegador.
export function escolherPerfil(cfg, opcao, userAgent) {
  if (opcao && opcao !== 'auto' && cfg.perfis[opcao]) return opcao;
  return userAgent && userAgent.indexOf(cfg.auto.xbox) >= 0 ? 'leve' : cfg.auto.padrao;
}

// Copia "de" para dentro de "para", entrando nos objetos (listas e números são trocados).
function sobrepor(para, de) {
  for (const k in de) {
    const v = de[k];
    if (v && typeof v === 'object' && !Array.isArray(v) && para[k] && typeof para[k] === 'object') sobrepor(para[k], v);
    else para[k] = v;
  }
}

// Aplica o perfil nas fichas (uma vez, ao abrir o jogo).
export function aplicarQualidade(fichas, nome) {
  const pf = fichas.qualidade.perfis[nome];
  if (!pf) return;
  sobrepor(fichas.ajustes, pf.ajustes || {});
  sobrepor(fichas.audio.volumes, pf.audio || {});
  sobrepor(fichas.destruicao, pf.destruicao || {});
}
