// ============================================================================
// MAPA DE FASES — a tela "Escolha a fase" (v0.31.0): uma pintura de tela cheia com um
// marcador redondo por fase, em cima da estrada pintada.
// ----------------------------------------------------------------------------
// Coordenadas em pixels da tela 1920x1080 (x para a direita, y para baixo).
// FASE NOVA: 1) a ficha em data/fases/ e em listaFases (data/index.js); 2) o marcador aqui.
// MAPA MAIS LARGO: acrescente outra pintura em "pinturas". Elas ficam lado a lado, cada uma
// com 1920 px, e a tela rola sozinha até a fase escolhida (x da segunda pintura: de 1920 a 3840).
// ============================================================================
export default {
  // Geradas de imagens/cenarios/mapa/ por: python ferramentas/processar_cenario.py mapa
  pinturas: ['assets/cenarios/mapa/panorama.webp'],
  ceu: '#a9cbd8',           // só esta cor aparece enquanto a pintura não chega

  // Um marcador por fase (id da fase -> centro do marcador).
  marcadores: {
    'fase-1': { x: 262, y: 782 },
    'fase-2': { x: 761, y: 705 },
    'fase-3': { x: 1078, y: 556 },
    'fase-4': { x: 1385, y: 668 }
  },
  // Fases ainda ESCONDIDAS ("escondida: true" na ficha) que já aparecem no fim do mapa, com cadeado e
  // "Em breve". Não podem ser jogadas por aqui e não contam no progresso.
  emBreve: ['fase-4'],

  marcador: { raio: 26, raioEscolhido: 34, anel: 6, brilho: 30, pulso: 0.03 },   // px; pulso = quanto cresce e encolhe
  cores: { normal: '#fff3dc', escolhido: '#f6c453', bloqueado: '#c9c2b8', numero: '#3a2417', anel: '#ffffff', brilho: '255,226,140' },

  titulo: { tamanho: 40 },
  diamantes: { altura: 48, tamanho: 30, fundo: 'rgba(42, 26, 16, 0.62)' },
  // Rodapé: degradê escuro (transparente em cima). nome e linha = altura do meio de cada linha de texto.
  rodape: {
    altura: 190, cor: '30, 18, 10', forca: 0.88,
    nome: { y: 950, tamanho: 50 },
    linha: { y: 1006, tamanho: 28, espaco: 34, cor: '#f6e9cf', destaque: '#ffd84a' },
    botoes: { tamanho: 28, raio: 19, espaco: 30 },
    poder: { acima: '#9be57a', perto: '#ffcf5c', abaixo: '#ff9a86' }   // seu Poder: alcança, perto, abaixo
  }
};
