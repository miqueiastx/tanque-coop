// ============================================================================
// CENA DA FASE 6. RESERVA: o que toca é o filme de mesmo id em data/historia/filmes-noronha.js;
// isto só entra se ele não montar. Não há pintura própria: usa a do título.
// ============================================================================
export default {
  id: 'abertura-noronha',
  titulo: 'Noronha: o rei do fundo do mar',
  quadros: [
    {
      imagem: 'titulo', duracaoMinima: 6,
      camera: { de: { zoom: 1.00, x: 0.5, y: 0.5 }, para: { zoom: 1.06, x: 0.5, y: 0.5 } },
      fala: 'abertura-noronha-01-narrador', quem: 'narrador',
      legenda: 'Longe da praia, no meio do mar, fica Fernando de Noronha. A água é tão clara que dá para ver os peixinhos... e foi lá que o Vórtex se escondeu.'
    },
    {
      imagem: 'titulo', duracaoMinima: 6,
      camera: { de: { zoom: 1.06, x: 0.5, y: 0.5 }, para: { zoom: 1.12, x: 0.5, y: 0.5 } },
      fala: 'abertura-noronha-02-vortex', quem: 'vortex', expressao: 'normal',
      legenda: 'Agora eu sou o rei do fundo do mar! Aqui ninguém me acha! Glub, glub... opa, entrou água na minha TV!'
    },
    {
      imagem: 'titulo', duracaoMinima: 6,
      camera: { de: { zoom: 1.12, x: 0.5, y: 0.5 }, para: { zoom: 1.18, x: 0.5, y: 0.5 } },
      fala: 'abertura-noronha-03-aurora', quem: 'aurora', expressao: 'preocupada',
      legenda: 'Pilotos, o Netuno sabe mergulhar! Respirem fundo... e vamos devolver o mar para as tartarugas!'
    }
  ]
};
