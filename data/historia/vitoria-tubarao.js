// ============================================================================
// CENA DA FASE 6. RESERVA: o que toca é o filme de mesmo id em data/historia/filmes-noronha.js;
// isto só entra se ele não montar. Não há pintura própria: usa a do título.
// ============================================================================
export default {
  id: 'vitoria-tubarao',
  titulo: 'Vitória: Tubarão',
  quadros: [
    {
      imagem: 'titulo', duracaoMinima: 6,
      camera: { de: { zoom: 1.00, x: 0.5, y: 0.5 }, para: { zoom: 1.06, x: 0.5, y: 0.5 } },
      fala: 'vitoria-tubarao-01-vortex', quem: 'vortex', expressao: 'bravo',
      legenda: 'Ah, não! Meu tubarão virou boia! E agora, quem vai me dar carona para casa?!'
    },
    {
      imagem: 'titulo', duracaoMinima: 6,
      camera: { de: { zoom: 1.06, x: 0.5, y: 0.5 }, para: { zoom: 1.12, x: 0.5, y: 0.5 } },
      fala: 'vitoria-tubarao-02-aurora', quem: 'aurora', expressao: 'feliz',
      legenda: 'Conseguimos! Olhem só: as tartarugas já estão voltando!'
    },
    {
      imagem: 'titulo', duracaoMinima: 6,
      camera: { de: { zoom: 1.12, x: 0.5, y: 0.5 }, para: { zoom: 1.18, x: 0.5, y: 0.5 } },
      fala: 'vitoria-tubarao-03-narrador', quem: 'narrador',
      legenda: 'E Noronha voltou a ser dos bichos do mar. O Vórtex foi embora remando... bem devagar, porque esqueceu um dos remos.'
    }
  ]
};
