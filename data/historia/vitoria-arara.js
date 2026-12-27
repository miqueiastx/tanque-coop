// ============================================================================
// CENA: VITÓRIA SOBRE A ARARA (v0.36.0). RESERVA: o que toca é o filme de mesmo id em data/historia/filmes-rio.js;
// isto só entra se ele não montar. Não há pintura própria: usa a do título.
// Campos: veja abertura.js.
// ============================================================================
export default {
  id: 'vitoria-arara',
  titulo: 'Vitória: Arara',
  quadros: [
    {
      imagem: 'titulo', duracaoMinima: 6,
      camera: { de: { zoom: 1.0, x: 0.5, y: 0.5 }, para: { zoom: 1.06, x: 0.5, y: 0.5 } },
      fala: 'vitoria-arara-01-vortex', quem: 'vortex', expressao: 'bravo',
      legenda: 'Não, não, não! Minha ararinha! Olha a bagunça de penas... e agora, quem é que vai varrer tudo isso?!'
    },
    {
      imagem: 'titulo', duracaoMinima: 6,
      camera: { de: { zoom: 1.06, x: 0.5, y: 0.5 }, para: { zoom: 1.12, x: 0.5, y: 0.5 } },
      fala: 'vitoria-arara-02-aurora', quem: 'aurora', expressao: 'feliz',
      legenda: 'Conseguimos! Olhem para cima, pilotos: agora o céu é só da lua e das estrelas.'
    },
    {
      imagem: 'titulo', duracaoMinima: 6,
      camera: { de: { zoom: 1.12, x: 0.5, y: 0.5 }, para: { zoom: 1.1800000000000002, x: 0.5, y: 0.5 } },
      fala: 'vitoria-arara-03-narrador', quem: 'narrador',
      legenda: 'E o Rio voltou a dormir ao som do mar. Só o Vórtex ficou acordado, com a vassoura na mão... e outra ideia na cabeça.'
    }
  ]
};
