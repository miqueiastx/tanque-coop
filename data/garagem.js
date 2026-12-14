// ============================================================================
// GARAGEM — tela de compra de tanques e melhorias (menu principal > Garagem).
// ----------------------------------------------------------------------------
// O que cada tanque custa, os atributos das barras e as melhorias ficam no
// bloco "garagem" de cada ficha (data/veiculos/*.js e data/suportes/*.js).
// Aqui ficam: a ordem das páginas, o fundo, onde fica a plataforma na imagem,
// os preços padrão das melhorias e a aparência da tela.
// ============================================================================
export default {
  // Páginas, na ordem do direcional ◀ ▶. O drone é a última página.
  tanques: ['tatu', 'jabuti', 'lebre'],
  drone: 'beija-flor',

  // Fundo: imagem processada por ferramentas/processar_cenario.py (data/cenarios/garagem.js).
  fundo: { cenario: 'garagem', camada: 'hangar', corReserva: '#6f7a68' },
  // Plataforma giratória na imagem (frações da tela: 0 = esquerda/topo, 1 = direita/base).
  //   x, y = centro da superfície da plataforma; largura = largura da elipse.
  plataforma: { x: 0.5, y: 0.83, largura: 0.5, altura: 0.11 },
  // Veículo em cima da plataforma: pixels por metro (zoom), com limite de largura
  // (o veículo maior encolhe para caber), balanço e cano subindo e descendo.
  // v0.7.0: veículo maior (era 150 px/m e 760 px) — ele e o hangar são os protagonistas.
  veiculo: {
    pixelsPorMetro: 180,
    larguraMaxima: 920,     // px: nenhum veículo passa disto
    balanco: 3,             // px de sobe-e-desce
    velocidadeBalanco: 1.2, // ciclos por segundo (x 2π)
    giroCano: 10            // graus que o cano sobe e desce devagar
  },
  // TROCA DE PÁGINA (v0.7.0; antes o veículo "virava como papel"): o veículo atual
  // sai andando pela lateral e o próximo entra andando até a plataforma (esteiras
  // girando e poeirinha). Apertar ◀ ▶ de novo no meio da troca pula para a próxima;
  // A ou B terminam a troca na hora.
  troca: {
    saida: 0.2,             // segundos saindo
    entrada: 0.3,           // segundos entrando (desacelera até parar na plataforma)
    distancia: 1150,        // px que o veículo anda para sair/entrar (passa da borda da tela)
    poeira: { porSegundo: 70, cores: ['#c9b08a', '#a89272', '#d8c6a3'], tamanho: [10, 26], vida: 0.5 }
  },
  // Drone na página dele: escala = zoom em relação ao dos tanques; altura = px acima da plataforma.
  droneGrande: { escala: 1.25, altura: 260 },
  // Veículo "vivo" na plataforma (v0.7.1). Tudo só na garagem; a partida não muda.
  vida: {
    giroTorre: { amplitude: 26, velocidade: 0.4 },  // graus que a torre vira para a câmera e volta; velocidade em ciclos/s
    olhar: { amplitude: 0.3, velocidade: 0.5 },     // quanto o piloto vira a cabeça (radianos) olhando em volta
    acenar: { cada: 6, duracao: 1.8 },             // o piloto acena a cada 6 s, por 1,8 s
    fumaca: { intervalo: 0.3, cor: '#8f8983', tamanho: [9, 18], subida: 60, vida: 1.5, opacidade: 0.5 },  // fumacinha do escapamento (px)
    solavanco: { cada: 2.4, px: 4, duracao: 0.22 }, // trancos pequenos do motor ligado: a cada 2,4 s, 4 px, a esteira anda um tiquinho
    droneFlutuar: { px: 16, velocidade: 0.5 }       // sobe-e-desce do drone na vitrine (px, ciclos/s); a sombra acompanha
  },
  // Luz do hangar no veículo e sombra projetada na plataforma (v0.7.1).
  luz: {
    topo: 'rgba(255,226,165,0.24)',   // luz quente das lâmpadas, de cima para baixo
    base: 'rgba(22,28,52,0.22)',      // embaixo, mais frio e escuro
    sombra: { opacidade: 0.42, penumbra: 0.18, deslocX: 22, achatar: 0.3 }  // sombra na plataforma (deslocX px: a lâmpada fica um pouco à esquerda)
  },

  // TAMANHOS DA TELA (v0.7.0: textos ~40% menores que na v0.6, painéis laterais
  // estreitos). Em pixels da tela 1920x1080. painelEsquerdo = nome, descrição,
  // barras e habilidades; painelDireito = botões / lista de melhorias.
  layout: {
    titulo: 58,
    painelEsquerdo: { x: 30, y: 124, largura: 430 },
    painelDireito: { x: 1460, y: 124, largura: 430 },
    nome: 38, descricao: 19, rotulo: 19, alturaBarra: 16, linhaBarra: 36,
    tituloHabilidades: 21, habilidade: 20, raioIcone: 19, linhaHabilidade: 46,
    status: 22, alturaBotao: 62, linhaBotao: 84,
    tituloMelhorias: 24, linhaMelhoria: 82, nomeMelhoria: 21, efeitoMelhoria: 16, precoMelhoria: 22,
    saldo: 36, rodape: 22, aviso: 30, cadeado: 44, pontos: 8, poder: 20
  },

  // Barras de atributo (vida, ataque, velocidade): valores das fichas de 0 a "escala".
  escalaAtributos: 10,

  // Preço padrão de cada nível das melhorias (1 → 5), em diamantes.
  // Uma melhoria pode ter "custos" próprios na ficha para trocar estes.
  // v0.7.0 (economia mais lenta): era 50/100/175/275/400. Uma melhoria completa custa
  // 2950; as 4 de um tanque, 11800. Preços dos tanques: bloco "garagem" de cada ficha
  // (Jabuti 1500, Lebre 2500; faixa de ~4000 reservada para o futuro robô).
  custosPadrao: [150, 300, 500, 800, 1200],

  // PODER do conjunto tanque + drone (v0.7.0): aparece na garagem, na tela de
  // entrada e no mapa, comparado com o "poderRecomendado" de cada fase (data/fases/).
  //   Poder = poder base do tanque (campo "poder" do bloco garagem da ficha; sem ele, "base")
  //         + soma, em cada melhoria comprada, de (peso x percentual ganho).
  //   Ex.: Blindagem nível 3 = +30% x 0,4 = 12 pontos.
  // Peso de cada melhoria: campo "poder" na própria melhoria, senão estas listas
  // (pela chave da melhoria), senão pesoPadrao.
  // Referência: Tatu sem melhorias = 100; tudo no máximo (tanque + drone) ~ 190.
  poder: {
    base: 100,
    pesosTanque: { vida: 0.4, dano: 0.4, velocidade: 0.3, recarga: 0.5 },
    pesosDrone: { energia: 0.1, regeneracao: 0.1, escudo: 0.15, conserto: 0.1, dano: 0.15 },
    pesoPadrao: 0.3,
    faixaPerto: 0.92,       // de 92% a 100% do recomendado = "perto" (amarelo)
    cores: { acima: '#3f9a2a', perto: '#c98a10', abaixo: '#c0392b' }   // verde, amarelo, vermelho
  },

  // Sons (ids de data/audio/efeitos.js)
  sons: { comprar: 'garagem_compra', melhorar: 'garagem_melhoria', negado: 'garagem_negado', trocar: 'garagem_troca' },

  // Festa da compra/melhoria: faíscas de solda e chave inglesa girando.
  festa: {
    duracao: 1.4,           // segundos
    faiscas: 70,            // quantas faíscas
    coresFaisca: ['#fff3b0', '#ffd23f', '#ff9f43', '#ffffff'],
    tempoDiamantes: 0.9     // segundos do contador de diamantes descendo
  }
};
