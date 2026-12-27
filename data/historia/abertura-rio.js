// ============================================================================
// CENA: ABERTURA DA FASE 5 (v0.36.0). RESERVA: o que toca é o filme de mesmo id em data/historia/filmes-rio.js;
// isto só entra se ele não montar. Não há pintura própria: usa a do título.
// Campos: veja abertura.js.
// ============================================================================
export default {
  id: 'abertura-rio',
  titulo: 'Rio: a noite da arara',
  quadros: [
    {
      imagem: 'titulo', duracaoMinima: 6,
      camera: { de: { zoom: 1.0, x: 0.5, y: 0.5 }, para: { zoom: 1.06, x: 0.5, y: 0.5 } },
      fala: 'abertura-rio-01-narrador', quem: 'narrador',
      legenda: 'Já era noite quando eles chegaram ao Rio de Janeiro. A lua estava cheia... e alguma coisa enorme voava lá em cima.'
    },
    {
      imagem: 'titulo', duracaoMinima: 6,
      camera: { de: { zoom: 1.06, x: 0.5, y: 0.5 }, para: { zoom: 1.12, x: 0.5, y: 0.5 } },
      fala: 'abertura-rio-02-vortex', quem: 'vortex', expressao: 'normal',
      legenda: 'Perderam o sono, é? Que peninha! Esta noite, quem manda no céu do Rio... sou eu! Ha, ha, ha!'
    },
    {
      imagem: 'titulo', duracaoMinima: 6,
      camera: { de: { zoom: 1.12, x: 0.5, y: 0.5 }, para: { zoom: 1.1800000000000002, x: 0.5, y: 0.5 } },
      fala: 'abertura-rio-03-aurora', quem: 'aurora', expressao: 'preocupada',
      legenda: 'Pilotos, a cidade está toda acesa, mas os robôs tomaram a praia. Vamos devolver a noite para quem mora aqui!'
    }
  ]
};
