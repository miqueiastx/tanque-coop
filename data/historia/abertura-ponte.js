// ============================================================================
// CENA: ABERTURA DA FASE 4 (Terceira Ponte, v0.32.0): toca só na primeira vez (cenaAntes da fase).
// Uma pintura, duas falas, câmera lenta: da ponte inteira para a água e depois para o convento.
// Campos: veja abertura.js.
// RESERVA (v0.33.0): o que toca é o filme de mesmo id em data/historia/filmes.js; isto só entra se ele não montar.
// ============================================================================
export default {
  id: 'abertura-ponte',
  titulo: 'Terceira Ponte',
  quadros: [
    {
      imagem: 'abertura-ponte', duracaoMinima: 8,
      camera: { de: { zoom: 1.0, x: 0.5, y: 0.5 }, para: { zoom: 1.14, x: 0.36, y: 0.6 } },
      fala: 'abertura-ponte-03-aurora', quem: 'narrador',
      legenda: 'A baía parecia tranquila. Parecia... Porque, lá no fundo, uma coisa enorme estava dormindo.'
    },
    {
      imagem: 'abertura-ponte', duracaoMinima: 8,
      camera: { de: { zoom: 1.14, x: 0.36, y: 0.6 }, para: { zoom: 1.18, x: 0.68, y: 0.46 } },
      fala: null, quem: 'aurora', expressao: 'preocupada',
      legenda: 'Pilotos, o polvo do Vórtex tomou a ponte! A cidade inteira está presa do outro lado!'
    }
  ]
};
