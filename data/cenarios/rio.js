// ============================================================================
// Imagens do cenário "rio" (Orla do Rio, v0.35.0): tamanho em pixels e o "pé" de cada objeto
// (peX/peY de 0 a 1 dentro da imagem: o ponto que encosta no chão).
// ESCRITO À MÃO, ao contrário dos outros cenários: as imagens chegaram prontas (recortadas e com luz de
// noite) e não há originais em imagens/. ferramentas/processar_cenario.py se recusa a mexer neste cenário.
// Trocou uma imagem? Salve com o mesmo nome em assets/cenarios/rio/ e acerte aqui o tamanho e o pé.
// "poste-apagado" sai de ferramentas/apagar_poste.py (é a que aparece quando o poste tomba).
// ============================================================================
export default {
  id: 'rio',
  camadas: {
    fundo: { arquivo: 'assets/cenarios/rio/fundo.webp', largura: 1174, altura: 756 },
    'meio-alternado': { arquivo: 'assets/cenarios/rio/meio-alternado.webp', largura: 2153, altura: 495 }
  },
  objetos: {
    'coqueiro': { arquivo: 'assets/cenarios/rio/objetos/coqueiro.webp', largura: 252, altura: 330, peX: 0.298, peY: 1 },
    'quiosque': { arquivo: 'assets/cenarios/rio/objetos/quiosque.webp', largura: 319, altura: 281, peX: 0.495, peY: 1 },
    'guarda-sol': { arquivo: 'assets/cenarios/rio/objetos/guarda-sol.webp', largura: 282, altura: 227, peX: 0.599, peY: 1 },
    'posto-salva-vidas': { arquivo: 'assets/cenarios/rio/objetos/posto-salva-vidas.webp', largura: 228, altura: 276, peX: 0.333, peY: 1 },
    'pranchas': { arquivo: 'assets/cenarios/rio/objetos/pranchas.webp', largura: 245, altura: 238, peX: 0.251, peY: 1 },
    'barco': { arquivo: 'assets/cenarios/rio/objetos/barco.webp', largura: 320, altura: 153, peX: 0.319, peY: 1 },
    'banco': { arquivo: 'assets/cenarios/rio/objetos/banco.webp', largura: 326, altura: 83, peX: 0.497, peY: 1 },
    'poste': { arquivo: 'assets/cenarios/rio/objetos/poste.webp', largura: 222, altura: 358, peX: 0.500, peY: 1 },
    'poste-apagado': { arquivo: 'assets/cenarios/rio/objetos/poste-apagado.webp', largura: 222, altura: 358, peX: 0.500, peY: 1 },
    'quiosque-destruido': { arquivo: 'assets/cenarios/rio/objetos/quiosque-destruido.webp', largura: 319, altura: 281, peX: 0.495, peY: 1 },
    'posto-destruido': { arquivo: 'assets/cenarios/rio/objetos/posto-destruido.webp', largura: 228, altura: 276, peX: 0.333, peY: 1 },
    // v0.36.0: a barreira da ponte com a luz da noite (vermelho 66%, verde 70%, azul 86%)
    'barreira': { arquivo: 'assets/cenarios/rio/objetos/barreira.webp', largura: 190, altura: 120, peX: 0.24, peY: 1 }
  }
};
