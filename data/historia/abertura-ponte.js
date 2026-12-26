// ============================================================================
// CENA: ABERTURA DA FASE 4 (Terceira Ponte, v0.32.0): toca só na primeira vez (cenaAntes da fase).
// Uma pintura, duas falas, câmera lenta: da ponte inteira para a água e depois para o convento.
// Campos: veja abertura.js. SEM VOZ (fala: null): a legenda aparece sempre, com tempo folgado
// (data/historia/reproducao.js, "leitura"). Para dar voz: grave, rode o script e ponha o nome em "fala".
// ============================================================================
export default {
  id: 'abertura-ponte',
  titulo: 'Terceira Ponte',
  quadros: [
    {
      imagem: 'abertura-ponte', duracaoMinima: 8,
      camera: { de: { zoom: 1.0, x: 0.5, y: 0.5 }, para: { zoom: 1.14, x: 0.36, y: 0.6 } },
      fala: null, quem: 'narrador',
      legenda: 'A baía parecia tranquila. Mas o Vórtex tinha escondido uma coisa enorme embaixo da ponte...'
    },
    {
      imagem: 'abertura-ponte', duracaoMinima: 8,
      camera: { de: { zoom: 1.14, x: 0.36, y: 0.6 }, para: { zoom: 1.18, x: 0.68, y: 0.46 } },
      fala: null, quem: 'aurora', expressao: 'preocupada',
      legenda: 'Pilotos, a cidade precisa dessa ponte! Atravessem com cuidado... e fiquem de olho na água!'
    }
  ]
};
