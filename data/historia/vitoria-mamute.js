// ============================================================================
// CENA: VITÓRIA SOBRE O MAMUTE (fase 3, a última por enquanto): duas falas sobre
// o mesmo quadro (primeiro o Vórtex, depois a Aurora) e "Continua..." no fim.
// Campos: veja abertura.js. Quadro PROVISÓRIO (troque pelo script).
// ============================================================================
export default {
  id: 'vitoria-mamute',
  titulo: 'Vitória: Mamute',
  final: 'Continua...',
  tempoFinal: 3.5,
  quadros: [
    {
      imagem: 'vitoria-mamute', duracaoMinima: 5,
      camera: { de: { zoom: 1.16, x: 0.62, y: 0.45 }, para: { zoom: 1.06, x: 0.56, y: 0.48 } },
      fala: 'vitoria-mamute-01-vortex', quem: 'vortex', expressao: 'bravo',
      legenda: 'Grrr! Vocês venceram desta vez... mas eu tenho mais robôs escondidos!'
    },
    {
      imagem: 'vitoria-mamute', duracaoMinima: 4,
      camera: { de: { zoom: 1.06, x: 0.56, y: 0.48 }, para: { zoom: 1.0, x: 0.5, y: 0.5 } },
      fala: 'vitoria-mamute-02-aurora', quem: 'aurora', expressao: 'preocupada',
      legenda: 'E nós vamos estar prontos. Bom trabalho, pilotos!'
    }
  ]
};
