// ============================================================================
// GARAGEM — tela de compra de tanques e melhorias (menu principal > Garagem).
// ----------------------------------------------------------------------------
// O que cada tanque custa, os atributos das barras e as melhorias ficam no
// bloco "garagem" de cada ficha (data/veiculos/*.js e data/suportes/*.js).
// Aqui ficam: a ordem das páginas, o fundo, onde fica a plataforma na imagem,
// os preços padrão das melhorias e a aparência da tela.
// ============================================================================
import vitrines from './garagem-vitrines.js';   // GERADO pelo script

export default {
  // Páginas, na ordem do direcional ◀ ▶ (ou LB/RB): os tanques e, depois, os drones (v0.12.0).
  // O primeiro drone é o que já vem com o jogo (data/index.js, partida.drone).
  tanques: ['tatu', 'jabuti', 'lebre', 'tita'],   // v0.13.0: o Robô Titã entra na fila dos veículos do jogador 1
  drones: ['beija-flor', 'coruja', 'abelha', 'vaga-lume'],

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
    alturaMaxima: 560,      // px (v0.13.0): robôs altos (desenho 'tita') sem ilustração cabem embaixo do balão
    balanco: 3,             // px de sobe-e-desce
    velocidadeBalanco: 1.2, // ciclos por segundo (x 2π)
    giroCano: 10            // graus que o cano sobe e desce devagar
  },
  // VITRINE (v0.9.0): ilustração do veículo em destaque (imagens/garagem/vitrine-*.jpeg).
  // Veículo sem imagem: aparece o desenho por código. Na partida, sempre por código.
  vitrine: {
    imagens: vitrines,
    escala: 0.78,           // tamanho na tela em relação à imagem processada
    larguraMaxima: 690,     // px: nenhum veículo passa disto
    flutuar: { px: 3, velocidade: 0.45 },    // sobe-e-desce leve (px, ciclos/s)
    respirar: 0.007,        // quanto "enche" e "esvazia" na altura (fração)
    inclinar: 1.6           // graus que inclina acelerando/freando na troca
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

  // TAMANHOS DA TELA (v0.9.0: componentes novos, dentro da margem segura da TV). Em pixels da
  // tela 1920x1080. painelEsquerdo = nome, Poder, barras e habilidades; painelDireito =
  // botões / lista de melhorias. Cores e botões: data/ui.js.
  layout: {
    titulo: 56,
    painelEsquerdo: { x: 96, y: 180, largura: 430 },
    painelDireito: { x: 1394, y: 180, largura: 430 },
    nome: 58, poder: 34, alturaBarra: 34, linhaBarra: 62,
    habilidade: 32, raioIcone: 24, linhaHabilidade: 62,
    alturaBotao: 126, linhaBotao: 156,
    linhaMelhoria: 112, nomeMelhoria: 32, efeitoMelhoria: 30, valorMelhoria: 36, textoMinimo: 24,   // textoMinimo: letra menor que a garagem pode usar (TV)
    precoMelhoria: 36,
    pontos: 11, pontosY: 90, aviso: 190,
    setas: { x: [578, 1342], y: 560, tamanho: 38 },  // ◀ ▶ dos lados do veículo
    // tela EQUIPAR (v0.11.0): cartões dos encaixes (ativos à esquerda, módulos à direita),
    // prateleira de peças (grade) e selos dos módulos sobre a vitrine (raio)
    equipar: {
      colunas: [330, 1590], y: 190, especialY: 935, aviso: 870,   // aviso: "Faltam N diamantes" embaixo da grade
      cartao: { largura: 400, altura: 230, espaco: 24 },
      grade: { x: 96, y: 190, colunas: 4, largura: 290, altura: 260, espaco: 14 },
      selo: 42
    }
  },

  // GARAGEM NOVA (v0.38.0): tanque com "oficina" na ficha (src/game/garagem-oficina.js; peças em data/oficina/).
  oficina: {
    corContorno: '#ffd84a',      // contorno da parte escolhida (fixo: não pisca) e plaquinhas
    camera: { seguir: 6, tanque: { x: 575, y: 400, zoom: 1.1 } },   // seguir = pressa da câmera; x, y na cena da oficina
    selos: { x: 1560, y: 262 },                                     // peças de módulo equipadas (à direita, longe do piloto)
    tanqueEquipar: { escala: 0.7, dx: -100 },                       // na tela Equipar ele encolhe para caber entre os cartões
    // bancada: altura total; peca = altura das peças na prateleira; faixa = tira com nome, efeito e botões; vaga = largura de cada peça
    bancada: { altura: 345, peca: 146, faixa: 74, vaga: 330, letra: 32 },
    // segundos: peça velha saindo, nova entrando (entraPonta = a que rosqueia de lado), arma trocada inteira, espera até a
    // demonstração, devolver; varias = quanto acelera quando se experimenta uma peça lá da frente (várias de uma vez);
    // pressa = quantas vezes mais rápido ela termina quando já há outro comando esperando
    tempos: { sai: 0.42, entra: 0.55, entraPonta: 0.85, armaSai: 0.45, armaEntra: 0.8, demonstrar: 0.3, devolver: 0.45, varias: 0.62, pressa: 1.9 },
    sons: { voar: 'garagem_troca', encaixar: 'mola_queda', missil: 'missil_lancamento', motor: 'nitro', bala: 'impacto_tanque' }
  },

  // v0.41.0: "arma da casa" = arma no tanque de onde ela vem (loja.origem, em data/armas/). dano = multiplicador do tiro básico
  // (1.1 = +10%). Poderes, mísseis e especial não mudam, e ele não entra no número do Poder.
  armaDaCasa: { dano: 1.1 },

  // Barras de atributo (vida, ataque, velocidade): valores das fichas de 0 a "escala".
  // corGanho = pedaço da barra que a melhoria em foco vai acrescentar (v0.18.2).
  corGanho: '#fff6c9',
  // v0.18.2: era 10 e as barras mais altas enchiam antes da última melhoria (o Titã chega a 13,5).
  escalaAtributos: 15,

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
  //   Ex.: Blindagem nível 3 = +40% x 0,4 = 16 pontos.
  // Peso de cada melhoria: campo "poder" na própria melhoria, senão estas listas
  // (pela chave da melhoria), senão pesoPadrao.
  // Referência: Tatu sem melhorias = 100; tudo no máximo (tanque + drone) ~ 195.
  poder: {
    base: 100,
    pesosTanque: { vida: 0.4, dano: 0.4, velocidade: 0.3, recarga: 0.5 },
    pesosDrone: { energia: 0.1, regeneracao: 0.1, escudo: 0.15, conserto: 0.1, dano: 0.15 },
    pesoPadrao: 0.3,
    faixaPerto: 0.92,       // de 92% a 100% do recomendado = "perto" (amarelo)
    cores: { acima: '#3f9a2a', perto: '#c98a10', abaixo: '#c0392b' }   // verde, amarelo, vermelho
  },

  // EQUIPAMENTOS (v0.11.0): encaixes e preços. As peças ficam em data/equipamentos/.
  //   encaixes: na ordem da tela. tipo 'ativo' (habilidade de botão: nunca fica vazio) ou
  //     'modulo' (efeito ligado a partida toda; pode ficar vazio). habilidade = nome da
  //     habilidade na partida (tanque: lb/rb; drone: a ação do botão em data/controles.js).
  //     preco = encaixe que precisa ser comprado (uma vez, vale para todos os tanques).
  //   custosPadrao: preço dos níveis 1 a 5 de uma peça (sem "custos" próprios na ficha).
  //   descontoTanque: true = quem já comprou avulso uma peça que vem com um tanque paga
  //     menos por ele (o preço da peça sai do preço do tanque, até "minimoTanque").
  equipamentos: {
    custosPadrao: [100, 200, 300, 450, 650],
    descontoTanque: true, minimoTanque: 200,
    // Teto da soma melhoria + módulo num mesmo campo (v0.11.0, testes com bots): com tudo
    // no máximo o conjunto não fica muito mais forte que na v0.10.3. Só pesa no fim
    // (melhoria alta + módulo); no começo o módulo vale inteiro. "*" = qualquer nome.
    tetos: {
      // v0.38.1: subiram junto com as melhorias (a mesma folga de antes por cima do nível 5)
      'vida': 0.7, 'canhao.multiplicadorDano': 0.65, 'multiplicadorDano': 0.65,
      'motor.velocidade': 0.36, 'motor.torque': 0.36, 'habilidades.*.recarga': 0.44
    },
    encaixes: {
      tanque: [
        { id: 'lb', tipo: 'ativo', habilidade: 'lb', botao: 'LB' },
        { id: 'rb', tipo: 'ativo', habilidade: 'rb', botao: 'RB' },
        { id: 'm1', tipo: 'modulo' },
        { id: 'm2', tipo: 'modulo', preco: 1200 }
      ],
      drone: [
        { id: 'a', tipo: 'ativo', habilidade: 'escudo', botao: 'A' },
        { id: 'b', tipo: 'ativo', habilidade: 'conserto', botao: 'B' },
        { id: 'x', tipo: 'ativo', habilidade: 'turbo', botao: 'X' },
        { id: 'm1', tipo: 'modulo' },
        { id: 'm2', tipo: 'modulo', preco: 1000 }
      ]
    }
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
