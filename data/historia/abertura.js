// ============================================================================
// CENA: ABERTURA — toca antes da fase 1 só na primeira vez.
// Cada quadro:
//   imagem         nome do quadro (imagens/historia/<nome>.jpg, processado pelo script)
//   duracaoMinima  segundos na tela, no mínimo (se a fala for maior, espera a fala)
//   camera         movimento lento durante o quadro: de { zoom, x, y } até { zoom, x, y }
//                  zoom 1 = imagem inteira na tela; x e y = centro (0 a 1; 0.5 = meio)
//   fala           nome da fala (falas/<nome>.wav, processada pelo script); null = sem voz
//   legenda        texto na tela (pode desligar em Opções)
//   quem           quem fala (data/historia/personagens.js)
//   expressao      (v0.14.1) cara do retrato nesta fala (ex.: 'feliz' ou 'preocupada' para a Aurora,
//                  'normal' ou 'bravo' para o Vórtex); sem ela, a padrão do personagem
// Mais: titulo (nome da cena), final (texto no fim; ex.: 'Continua...').
// ============================================================================
export default {
  id: 'abertura',
  titulo: 'Abertura',
  quadros: [
    {
      imagem: 'abertura-01', duracaoMinima: 6,
      camera: { de: { zoom: 1.12, x: 0.42, y: 0.55 }, para: { zoom: 1.0, x: 0.5, y: 0.5 } },
      fala: 'abertura-01-narrador', quem: 'narrador',
      legenda: 'Era uma vez um mundo cheio de robôs ajudantes... até que uma inteligência artificial chamada Vórtex resolveu mandar em tudo.'
    },
    {
      imagem: 'abertura-02', duracaoMinima: 5,
      camera: { de: { zoom: 1.0, x: 0.5, y: 0.5 }, para: { zoom: 1.15, x: 0.5, y: 0.4 } },
      fala: 'abertura-02-vortex', quem: 'vortex', expressao: 'normal',
      legenda: 'Ha-ha! Agora todos os robôs obedecem a mim! Os países serão meus!'
    },
    {
      imagem: 'abertura-03', duracaoMinima: 6,
      camera: { de: { zoom: 1.12, x: 0.6, y: 0.45 }, para: { zoom: 1.02, x: 0.45, y: 0.5 } },
      fala: 'abertura-03-narrador', quem: 'narrador',
      legenda: 'Mas um grupo de cientistas protegeu o último QG: a Base Esperança. E lá nasceu uma nova amiga.'
    },
    {
      imagem: 'abertura-04', duracaoMinima: 5,
      camera: { de: { zoom: 1.0, x: 0.5, y: 0.5 }, para: { zoom: 1.12, x: 0.55, y: 0.45 } },
      fala: 'abertura-04-aurora', quem: 'aurora', expressao: 'feliz',
      legenda: 'Olá, pilotos! Eu sou a Aurora. Juntos, vamos recuperar cada país. Preparados?'
    }
  ]
};
