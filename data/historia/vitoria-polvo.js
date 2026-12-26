// ============================================================================
// CENA: VITÓRIA SOBRE O POLVO (fase 4, a última por enquanto, v0.32.0): duas falas sobre a mesma
// pintura (primeiro o Vórtex, depois a Aurora) e "Continua..." no fim.
// Campos: veja abertura.js. SEM VOZ (fala: null): a legenda aparece sempre.
// ============================================================================
export default {
  id: 'vitoria-polvo',
  titulo: 'Vitória: Polvo',
  final: 'Continua...',
  tempoFinal: 3.5,
  quadros: [
    {
      imagem: 'vitoria-polvo', duracaoMinima: 6,
      camera: { de: { zoom: 1.2, x: 0.4, y: 0.52 }, para: { zoom: 1.1, x: 0.44, y: 0.52 } },
      fala: null, quem: 'vortex', expressao: 'bravo',
      legenda: 'Meu polvo! Vocês sabem quanto custa um tentáculo?!'
    },
    {
      imagem: 'vitoria-polvo', duracaoMinima: 6,
      camera: { de: { zoom: 1.1, x: 0.44, y: 0.52 }, para: { zoom: 1.0, x: 0.5, y: 0.5 } },
      fala: null, quem: 'aurora', expressao: 'feliz',
      legenda: 'A ponte está livre! Que dupla incrível, pilotos!'
    }
  ]
};
