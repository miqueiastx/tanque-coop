// ============================================================================
// FICHA DE CHEFÃO — "Tubarão-robô" (fase 6, Fernando de Noronha, v0.55.0)
// ----------------------------------------------------------------------------
// Ele vem do fundo da tela. A luta (src/game/tubarao.js), um ataque por vez:
//   1) RONDA: passa pequeno e azulado lá atrás; nada o acerta;
//   2) BOTE: cresce de frente com a boca abrindo, no lugar marcado, e morde. A BOCA aberta é o ponto fraco. Um torpedo do
//      jogador dentro dela no fim do aviso cancela a mordida e ele fica tonto, levando dano cheio;
//   3) INVESTIDA: a faixa pisca e ele atravessa; 4) TORPEDOS: três, lentos, que podem ser destruídos.
// Metros, segundos e graus. Nas áreas "acerto", x é para a FRENTE dele e y para cima, em unidades do desenho (x visual.escala = metros).
// ============================================================================
export default {
  id: 'tubarao',
  nome: 'TUBARÃO-ROBÔ',
  luta: 'tubarao',
  vida: 11000,
  pontos: 3200,
  pontosBonus: 5400,
  diamantes: 90,
  duracaoDerrota: 4.2,
  subirNaDerrota: 1.5,        // metros por segundo, de barriga para cima
  zoom: 0.78,
  sons: { entrada: 'tubarao_ronco', estagio: 'tubarao_ronco', destruido: 'chefe_derrotado', blindado: 'polvo_blindado' },
  apresentacao: {             // os filmes ficam para outra versão
    fala: 'chefe-tubarao-vortex', quem: 'vortex', expressao: 'normal',
    legenda: 'Conheçam o meu tubarão! Ele tem duzentos dentes... e não escova nenhum!',
    subtitulo: 'O dentuço de Fernando de Noronha',
    zoom: [0.84, 0.92],
    dica: 'tubaraoDica', dicaFala: 'dica-tubarao-aurora',
    dicaLugar: { x: -610, y: 1000, altura: 104, larguraTexto: 580, tamanho: 30 }
  },
  piscarDano: { duracao: 0.06, intensidade: 0.3 },

  chassi: { largura: 9, altura: 4 },   // só o tamanho (câmera, explosões): ele não tem corpo físico
  blindagem: 0.25,            // fora da boca, só esta fração do dano entra
  acerto: [{ x: 2.6, y: -0.1, raio: 0.95 }, { x: 0.9, y: 0, raio: 1.1 }, { x: -0.9, y: 0.05, raio: 0.85 }, { x: -2.7, y: 0.1, raio: 0.55 }],
  acertoFrente: 1.5,          // de frente: um círculo só, com este raio
  boca: { raio: 1.1, lado: 0.75, dano: 2, mira: { cor: '#ffd23f', contorno: '#2a160c' } },   // lado = tamanho do alvo quando ele está de perfil

  voo: {                      // o nado
    altura: 7, teto: 13, margem: 9,
    chegada: 13, velocidadeChegada: 14,
    olhar: 4, camera: 9,      // a câmera: quantos metros à frente com ele no fundo; até onde o acompanha
    nado: 11                  // quadros do nado por segundo
  },
  longe: { tamanho: 0.3, azul: 0.78, tempo: 1 },   // lá no fundo: tamanho, quanto da cor da água, segundos para chegar lá
  ronda: { tempo: 4, altura: 10, ondula: 1.2, passa: 13 },   // passa = até onde vai do outro lado do jogador

  bote: {
    aviso: 2.1,               // do lugar marcado aparecer até a mordida. Nunca encurta nos estágios
    fim: 0.68,                // daqui em diante (fração do aviso) o torpedo na boca cancela a mordida
    cancela: 'torpedo-pelicano',
    adiante: 2.5, piso: 3.4,  // o lugar fica um pouco à frente do jogador; altura mínima
    raio: 3.8, miolo: 0.6,    // área que machuca; fração do corpo do jogador que conta (raspão não machuca)
    cresce: 1.4, boca: 0.4,     // tamanho na hora da mordida; quanto a boca fica abaixo do meio dele
    dano: 78, tremor: 0.4, depois: 0.55,
    somAviso: 'tubarao_ronco', som: 'tubarao_mordida',
    marca: { cor: '#ff8a1f', contorno: '#2a0f0c' }
  },
  investida: {
    aviso: 1.7, meia: 2.2, miolo: 0.45, velocidade: 25, corpo: 4.2, fora: 9, sobe: 0, pelaFrente: 0.7,
    dano: 72, tremor: 0.4, somAviso: 'tubarao_ronco', som: 'tubarao_passa'
  },
  torpedos: {
    aviso: 1.7, chega: 0.9, depois: 0.7, distancia: 12.5, velocidade: 26,
    quantidade: 3, intervalo: 0.75, leque: 16,
    vida: 80, raio: 0.75, anda: 6.2, curva: 46, segue: 3.2, dura: 6, dano: 38,
    somAviso: 'tubarao_ronco', som: 'tubarao_torpedo', somQuebra: 'formiga_explode',
    explosao: { particulas: 18, cores: ['#fff1a8', '#ffb347', '#ff7a2e'], tamanho: 0.32, tremor: 0.2 }
  },
  tonto: {
    tempo: 4, distancia: 10, velocidade: 24, mensagem: 'ELE FICOU TONTO! ATIRE!', som: 'arara_turbina',
    fala: 'tubarao-caiu-aurora',   // só na primeira vez da luta: "Isso! Ele ficou tonto! É agora, pilotos!"
    explosao: { particulas: 36, cores: ['#fff1a8', '#ffb347', '#ff7a2e', '#5a5a5a'], tamanho: 0.45, tremor: 0.4 }
  },
  cansaco: { depois: 25, conta: 0.01, tempo: 4, distancia: 10, velocidade: 24, mensagem: 'ELE CANSOU! ATIRE NA BOCA!', som: 'tubarao_ronco' },   // conta = fração da vida que precisa entrar pela boca para valer como abertura

  visual: { desenho: 'tubarao', escala: 1.3, agua: '#1d7596' },   // metros por unidade do desenho; cor da água lá no fundo
  explosaoMorte: { particulas: 90, cores: ['#fff1a8', '#ffb347', '#4f86b4', '#e9e4d4'], tamanho: 0.7, tremor: 1 },

  comportamento: { primeiroAtaque: 2.6, pausaEntreAtaques: 1 },   // a pausa entre ataques é a ronda
  entrada: { distancia: 34, alturaQueda: 6, tempoCamera: 2 },

  ataques: [
    { tipo: 'bote', peso: 5, recarga: 0, quantidade: 1 },
    { tipo: 'investida', peso: 2, recarga: 11 },
    { tipo: 'torpedos', peso: 3, recarga: 9 }
  ],
  estagios: [
    {
      vidaAbaixo: 0.6, mensagem: 'O TUBARÃO FICOU BRAVO!', brilho: '#ff8c1a', cadencia: 1.1, dano: 1.1, ronda: 3.3,
      ataques: [
        { tipo: 'bote', peso: 5, recarga: 0, quantidade: 1 },
        { tipo: 'investida', peso: 3, recarga: 9 },
        { tipo: 'torpedos', peso: 3, recarga: 9 }
      ]
    },
    {
      vidaAbaixo: 0.3, mensagem: 'CUIDADO: DOIS BOTES!', brilho: '#ff3b30', cadencia: 1.15, dano: 1.2, ronda: 2.7,
      ataques: [
        { tipo: 'bote', peso: 6, recarga: 0, quantidade: 2 },
        { tipo: 'investida', peso: 3, recarga: 9 },
        { tipo: 'torpedos', peso: 2, recarga: 10 }
      ]
    }
  ]
};
