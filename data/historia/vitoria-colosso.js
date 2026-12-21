// ============================================================================
// CENA: VITÓRIA SOBRE O COLOSSO (fase 1) — toca na primeira vitória da fase,
// depois do chefe cair e antes da tela de resultado. Campos: veja abertura.js.
// O quadro é PROVISÓRIO: para trocar, salve a imagem nova com o mesmo nome em
// imagens/historia/ e rode o script (ver imagens/LEIAME.md).
// ============================================================================
export default {
  id: 'vitoria-colosso',
  titulo: 'Vitória: Colosso',
  quadros: [
    {
      imagem: 'vitoria-colosso', duracaoMinima: 5,
      camera: { de: { zoom: 1.14, x: 0.45, y: 0.55 }, para: { zoom: 1.0, x: 0.5, y: 0.5 } },
      fala: 'vitoria-colosso-aurora', quem: 'aurora', expressao: 'feliz',
      legenda: 'Conseguimos! Os Campos estão livres! Mas o Vórtex fugiu para o deserto...'
    }
  ]
};
