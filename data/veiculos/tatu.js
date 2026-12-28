// ============================================================================
// FICHA DE VEÍCULO — "Tatu Blindado" (tanque inicial do Jogador 1)
// ----------------------------------------------------------------------------
// Unidades: distâncias em METROS, tempos em SEGUNDOS, ângulos em GRAUS.
// O motor do jogo lê esta ficha e monta o tanque sozinho. Para criar outro
// tanque, copie este arquivo, mude o "id" e registre-o em data/index.js
// (e em data/garagem.js, lista "tanques", para ele aparecer na garagem).
// ============================================================================
import pecasPintadas from './pecas-pintadas-tatu.js';   // GERADO: Tatu pintado (v0.16.0)
import evolucaoTatu from './evolucao-tatu.js';   // GERADO: peças que a garagem acopla (v0.38.0)

import oficina from '../oficina/tatu.js';   // garagem nova: peças grandes (v0.38.0)
import apoioPintado from '../apoio/pecas-pintadas-helicoptero.js';   // GERADO: helicoptero pintado (v0.23.0)

export default {
  // Identificador único (minúsculas, sem espaços). Outras fichas usam este nome.
  id: 'tatu',
  // Nome mostrado na tela.
  nome: 'Tatu Blindado',
  // Sons (ids de data/audio/efeitos.js):
  //   motor = som contínuo que acompanha a velocidade; dano = ao levar dano;
  //   destruido = explosão ao ser destruído; desvirar = ao desvirar.
  sons: { motor: 'motor_tanque', dano: 'impacto_tanque', destruido: 'explosao_jogador', desvirar: 'desvirar' },
  // Pontos de vida máximos.
  vida: 300,

  // Corpo principal (a "caixa" do tanque).
  chassi: {
    largura: 3.4,          // comprimento do casco, da traseira à frente
    altura: 0.9,           // altura do casco
    chanfro: 0.35,         // tamanho do corte diagonal nos cantos de cima (0 = caixa reta)
    densidade: 1.2,        // mais densidade = mais pesado (mais difícil de capotar, mais lento para subir)
    atrito: 0.4,           // atrito do casco quando ele raspa no chão
    amortecimentoGiro: 0.3 // freia o giro no ar (0 = gira livre; 2 = quase não gira)
    // Centro de massa (opcional; sem ele, fica no meio do casco), em metros a partir
    // do centro. Mais para trás (x negativo) e mais alto (y positivo) = empina mais
    // fácil, mas CAPOTA mais. Muito sensível: 0.05 já faz diferença. Exemplo:
    //   centroMassa: { x: -0.25, y: 0.2 }
    // (a v0.2 usava esse exemplo e capotava demais; foi retirado na v0.2.1)
  },

  // Torre: onde fica o pivô do canhão, medido a partir do centro do casco.
  torre: {
    x: -0.2,               // para frente (+) ou para trás (-)
    y: 0.5,                // para cima
    raio: 0.65             // tamanho da cúpula desenhada (também conta como área que leva tiro)
  },

  // Rodas (ligadas ao casco por suspensão com mola).
  rodas: {
    raio: 0.42,
    posicoesX: [-1.25, 0, 1.25], // posição de cada roda ao longo do casco (pode ter 2, 3, 4...)
    alturaY: -0.6,         // quão abaixo do centro do casco ficam as rodas
    densidade: 1.0,
    atrito: 0.95,          // aderência ao chão (mais = sobe morro melhor, mas empina e capota mais)
    suspensaoHz: 4.5,      // dureza da mola (mais = suspensão dura)
    amortecimento: 0.7     // 0 = pula como mola; 1 = sem quicar
  },

  // Motor (aplicado em todas as rodas).
  motor: {
    velocidade: 22,        // giro máximo das rodas (radianos/segundo). 22 x raio 0,42 ≈ 9 m/s
    torque: 35             // força do motor. Torque alto faz o tanque empinar ao arrancar
  },

  // Canhão principal.
  canhao: {
    arma: 'canhao-tatu',   // id de uma ficha em data/armas/
    anguloMin: -30,        // mira mais baixa (graus; 0 = reto para frente). -30 permite atirar morro abaixo
    anguloMax: 80,         // mira mais alta
    anguloInicial: 15,
    // O analógico direito (para cima/baixo) GIRA o canhão; soltando, ele fica parado onde está.
    velocidadeGiro: 70,    // graus por segundo com o analógico todo inclinado
    expoenteGiro: 1.6,     // curva do analógico: 1 = linear; maior = toque leve gira bem devagar (mais precisão)
    // Pontilhado que mostra a saída do tiro. null = desligado (padrão desde a v0.2.1).
    // Para religar, troque null por um bloco assim:
    //   linhaMira: {
    //     comprimento: 7,      // até onde vai o pontilhado (metros ao longo do tiro)
    //     pontos: 9,           // quantos pontinhos
    //     tamanho: 0.08,       // tamanho de cada ponto
    //     cor: '#ffffff',
    //     corContorno: '#1b2630' // borda escura para aparecer no céu claro
    //   },
    linhaMira: null,
    comprimento: 1.7,      // tamanho do cano
    espessura: 0.22,
    multiplicadorDano: 1   // multiplica o dano da arma só neste veículo
  },

  // Habilidades do Jogador 1, em 3 encaixes (botões em data/controles.js):
  //   lb e rb   -> recarga por tempo (segundos)
  //   especial  -> enche com o dano que os jogadores causam (Y; fica pronto quando
  //                a carga chega ao valor "carga")
  // Cada uma usa um TIPO do motor:
  //   missil_teleguiado: arma, alcance (m), cone (graus para cada lado do cano),
  //                      curvaMaxima (graus/s que o míssil consegue virar), som,
  //                      quantidade (mísseis por acionamento), intervalo (s entre eles)
  // Qualquer encaixe aceita piscarPronto: true = o botão pisca amarelo quando pronto
  // (o Y do especial sempre pisca; cor e ritmo em data/ajustes.js, hud.prontoPiscando).
  //   impulso:           nitro. Vai para o lado do analógico esquerdo na hora do
  //                      acionamento (neutro = para a frente do tanque).
  //                      impulsoInicial (m/s de tranco na saída), duracao (s),
  //                      aceleracao (m/s² extra ao longo do casco), multVelocidade
  //                      (o limite de velocidade das rodas vezes isto durante o nitro),
  //                      velocidadeMaxima (m/s: acima disso para de empurrar),
  //                      retorno (s para voltar ao limite normal, sem tranco),
  //                      vertical (m/s para cima no tranco; 0 = desligado),
  //                      limiarDirecao (quanto inclinar o analógico para escolher o lado),
  //                      giroMaximo (graus/s: limita o giro, para não capotar),
  //                      rastro (cor), som, visual (chama, linhas, câmera)
  //   apoio_aereo:       aeronave que cruza a tela atirando mísseis guiados.
  //                      duracao (s), altura (m acima do tanque), arma, misseis,
  //                      inicioDisparo/fimDisparo (fração do voo em que atira),
  //                      anguloSaida (graus abaixo da horizontal), curvaMaxima,
  //                      som (chegada), somRotorContinuo (som contínuo do rotor,
  //                      mais alto perto da câmera) + rotorDistancia { perto, longe }
  //                      (m), somSaida,
  //                      aparencia (cores, tamanho, opacidade)
  // Carga do especial: enche com o DANO que os jogadores causam.
  //   carga = quanto dano enche a barra; pesoTanque / pesoDrone = quanto vale cada
  //   ponto de dano do tanque / do drone; pesoChefe = quanto vale o dano no chefão
  //   (ele tem muita vida; sem isso o especial enche demais na luta do chefe);
  //   somPronto = som quando enche.
  habilidades: {
    // LB e RB (v0.11.0): são EQUIPAMENTOS (data/equipamentos/), escolhidos na garagem.
    // As peças que vêm com este tanque ficam no bloco "equipamentos" abaixo.
    especial: {
      nome: 'Apoio aéreo', tipo: 'apoio_aereo',
      carga: 500, pesoTanque: 1, pesoDrone: 1, pesoChefe: 0.06, somPronto: 'especial_pronto',  // v0.2.4: 7000, sem pesoChefe
      duracao: 5, altura: 7.5, arma: 'missil-helicoptero', misseis: 10,
      inicioDisparo: 0.25, fimDisparo: 0.7, anguloSaida: 35, curvaMaxima: 220,
      // v0.5.1: o rotor era um "tuc" grave repetido, 26 dB abaixo do canhão (inaudível).
      som: 'helicoptero_chegada', somRotorContinuo: 'helicoptero_rotor_continuo',
      rotorDistancia: { perto: 8, longe: 45 },
      somSaida: 'helicoptero_saida',
      // Helicóptero de guerra (v0.7.1, imagens/referencias/helicoptero.jpeg; desenho em
      // src/engine/arte-aereos.js): corpo oliva com camuflagem de areia, cabine-bolha com
      // robô piloto de olhos ciano, rotor de 4 pás, rotor de cauda, casulo de foguetes,
      // metralhadora no queixo e patins. Até a v0.7.0 era azul-claro, no estilo do drone.
      //   tamanho: escala do desenho; casulo: boca do casulo (metros, x para a frente) —
      //   é de lá que os mísseis saem; velocidadeRotor: giro das pás (rad/s); raioRotor (m).
      // v0.23.0: modo 'pintado' (src/engine/arte-aereo-pintado.js) ou 'codigo' (reserva); inclinacao = graus do nariz
      aparencia: { modo: 'pintado', pintado: apoioPintado, inclinacao: -4.6,
        tamanho: 1.1, opacidade: 1, velocidadeRotor: 22, raioRotor: 2.9,
        corCorpo: '#6f7d3c', corAreia: '#c9b47c', corClaro: '#93a257', corEscuro: '#4c5828',
        corVidro: '#bfe9f5', corMetal: '#8a9198', corMetalEscuro: '#5b6168', corRotor: '#5f666c',
        corPontaPa: '#c9b47c', corRobo: '#eef2f5', corOlhos: '#3ff0ff', corFuro: '#c0392b',
        corMissil: '#e0b23a', casulo: { x: 0.55, y: -0.4 } }
    }
  },

  // EQUIPAMENTOS (v0.11.0): peças que vêm com o tanque (ids de data/equipamentos/) e onde
  // ficam no começo. ajustes = números próprios de uma peça só neste tanque.
  equipamentos: { inicial: { lb: 'missil', rb: 'nitro' } },

  // GARAGEM (v0.6.0): como o tanque aparece na loja e o que dá para melhorar.
  //   nome/descricao: textos da tela; preco: diamantes (0 = já vem com o jogo).
  //   atributos: barras de 0 a 10 (data/garagem.js, escalaAtributos) — só aparência;
  //              as melhorias ligadas a um atributo aumentam a barra junto.
  //   melhorias: cada uma multiplica os "campos" da ficha (caminho com pontos)
  //              pelo valor do nível: niveis[0] = nível 1 ... niveis[4] = nível 5.
  //              texto: efeito mostrado ({n} = percentual); icone: desenho do HUD
  //              (vida, dano, velocidade, recarga, energia, escudo, chave);
  //              custos (opcional): preços próprios; sem ele, vale custosPadrao de data/garagem.js.
  garagem: {
    nome: 'Tatu',
    descricao: 'Equilibrado: canhão firme, mísseis teleguiados e nitro.',
    preco: 0,
    // v0.38.0: armas que este tanque aceita no tiro básico (a primeira vem com ele; preço e nome no bloco "loja" de cada
    // arma, em data/armas/). Com a lista, a melhoria "dano" vira o nível da arma equipada e a página usa a garagem nova.
    oficina,               // a garagem nova (data/oficina/tatu.js); sem este campo, vale a de sempre
    armas: ['canhao-tatu', 'metralhadora-dupla', 'canhao-jabuti', 'metralhadora-giratoria', 'canhao-raio'],   // v0.41.0: as armas de um tanque servem nos outros (loja.origem)
    atributos: { vida: 4.5, ataque: 4.5, velocidade: 5 },
    poder: 100,            // Poder sem melhorias (data/garagem.js, bloco "poder")
    // v0.18.2: explica = o que a melhoria faz no jogo (a Aurora fala; sem ela, aparece no painel).
    // valor = número de verdade mostrado como "antes → depois": rotulo, campo da ficha, vezes
    // (opcional: outro campo que multiplica; 'arma.dano' = dano da arma) e unidade.
    melhorias: {
      vida: { nome: 'Blindagem', icone: 'vida', atributo: 'vida', texto: '+{n}% de vida',
        explica: 'O tanque ganha mais vida e aguenta mais pancada!',
        valor: { rotulo: 'Vida', campo: 'vida' },
        campos: ['vida'], niveis: [1.15, 1.28, 1.4, 1.5, 1.6] },
      dano: { nome: 'Munição', icone: 'dano', atributo: 'ataque', texto: '+{n}% de dano',
        explica: 'O tiro e os poderes de ataque ficam mais fortes!',
        valor: { rotulo: 'Dano do tiro', campo: 'canhao.multiplicadorDano', vezes: 'arma.dano' },
        campos: ['canhao.multiplicadorDano'], niveis: [1.15, 1.27, 1.38, 1.49, 1.6] },
      velocidade: { nome: 'Motor', icone: 'velocidade', atributo: 'velocidade', texto: '+{n}% de velocidade',
        explica: 'O tanque corre mais e arranca com mais força!',
        valor: { rotulo: 'Velocidade', campo: 'motor.velocidade', vezes: 'rodas.raio' },
        campos: ['motor.velocidade', 'motor.torque'], niveis: [1.06, 1.11, 1.16, 1.21, 1.26] },
      recarga: { nome: 'Oficina', icone: 'recarga', texto: '-{n}% de recarga (LB RB Y)',
        explica: 'LB e RB voltam mais cedo e o especial enche mais rápido!',
        valor: { rotulo: 'Espera do LB', campo: 'habilidades.lb.recarga', unidade: ' s' },
        campos: ['habilidades.lb.recarga', 'habilidades.rb.recarga', 'habilidades.especial.carga'],
        niveis: [0.9, 0.82, 0.75, 0.68, 0.62] }
    }
  },

  // Empurrão máximo de uma explosão (v0.6.1): a velocidade do casco muda no máximo
  // isto (m/s) por explosão, por mais forte que ela seja (morteiro, bomba do chefe).
  // Sem o campo, não há limite. Mais alto = voa mais longe com as explosões.
  empurraoMaximo: 5,

  // Desvirar quando capotado (segurar Y / tecla R).
  desvirar: {
    anguloLimite: 75,      // inclinação (graus) a partir da qual o tanque conta como capotado
    // v0.14.0: mais rápido (antes 1 / 1 / 5): o aviso aparece logo e ninguém fica esperando.
    tempoConfirmar: 0.5,   // segundos inclinado além do limite até aparecer o aviso "Segure Y"
    tempoSegurar: 0.2,     // segundos segurando Y para desvirar; conta desde que capotou no chão, sem esperar o aviso (v0.18.2)
    tempoAutomatico: 2,    // se ninguém segurar Y, desvira sozinho estes segundos DEPOIS do aviso
                           // (0,5 + 2 = 2,5 s desde que capotou)
    penalidadeVida: 20,    // vida perdida ao desvirar
    alturaReposicao: 2,    // altura acima do chão onde o tanque reaparece
    anguloDePe: 45         // v0.16.1: depois do aviso, a contagem continua até voltar a menos disto (graus)
  },

  // Explosão quando o veículo é destruído.
  explosaoMorte: {
    particulas: 40,
    cores: ['#ffd166', '#ff7b39', '#7a7a7a', '#3d3d3d'],
    tamanho: 0.4,
    tremor: 0.7
  },

  // Cores do desenho (formato CSS: '#rrggbb').
  // Desenho em partes (src/engine/arte-veiculo.js). "estilo" escolhe o molde
  // de data/visuais.js; qualquer campo do molde pode ser trocado aqui
  // (cores, detalhes, piloto...). Veja docs/COMO-PERSONALIZAR.md.
  visual: {
    // v0.16.0: MODO DO DESENHO. 'pintado' (PADRÃO) = o Tatu montado com peças recortadas da arte
    //   (três vistas laterais; src/engine/arte-tanque-pintado.js): rodas girando, esteira correndo,
    //   cano na mira, piloto pintado. 'codigo' = o desenho por código de antes (reserva; também
    //   pela chave "Tanques por código" do laboratório). Os números e a física não mudam.
    //   pintado: atlas + medidas GERADOS por python ferramentas/processar_cenario.py pintado-tanque tatu
    //   a partir de data/veiculos/partes/tatu-pintado.js (passo a passo em imagens/LEIAME.md).
    modo: 'pintado',
    pintado: pecasPintadas,
    // v0.38.0: PEÇAS QUE EVOLUEM. evolucao = atlas e lugares (GERADO); evolui = qual melhoria (nível 0 a 5) manda em
    //   cada parte do desenho. Só o desenho e a ponta do cano mudam. Sem estes dois campos, o tanque é desenhado como antes.
    evolucao: evolucaoTatu,
    evolui: { arma: 'dano', blindagem: 'vida', motor: 'velocidade', lanca: 'recarga' },
    estilo: 'amigavel',     // verde, arredondado, robô de cabeça redonda e olhos ciano
    // v0.5.1: mais perto de imagens/referencias/tanque-jogador.jpg — verde oliva,
    // esteira mais grossa e rodagem completa.
    esteira: 0.16,          // espessura da esteira (metros)
    cores: {
      casco: '#7b914c', cascoClaro: '#97ad62', cascoEscuro: '#5f6b40',
      cano: '#738a47', canoClaro: '#90a75e', canoEscuro: '#56653a',
      rodas: '#a3a184', rodasMiolo: '#6e6c57', pneu: '#3b3733',
      esteira: '#3f3a36', esteiraElos: '#6e665e'
    },
    // Rodagem SÓ DE DESENHO (a física continua com as 3 rodas de "rodas" acima):
    //   rodas: quantas rodas de apoio aparecem embaixo; raioRoda: tamanho delas;
    //   abertura: quanto elas passam além da primeira/última roda real (metros);
    //   motriz (trás, dentada) e guia (frente): raio, altura (acima das rodas
    //   reais) e x (empurra para trás/frente); roletes: rodinhas de retorno em
    //   cima (posição de 0 = trás a 1 = frente) com raioRolete;
    //   corDentro: cor que aparece entre as rodas (dentro da esteira).
    // Para voltar ao desenho antigo (só as rodas reais), apague "rodagem".
    rodagem: {
      rodas: 5, raioRoda: 0.27, abertura: -0.05,
      motriz: { raio: 0.31, altura: 0.12, x: 0.05 },
      guia: { raio: 0.27, altura: 0.15, x: 0 },
      roletes: [0.37, 0.63], raioRolete: 0.1,
      corDentro: '#3e462f'
    }
  },
  aparencia: {
    corChassi: '#5b8c3a',
    corBorda: '#2f4d1d',
    corTorre: '#6fa347',
    corCano: '#3b4a2c',
    corRodas: '#c9c2a8',
    corEsteira: '#2b2b2b',
    corDetalhe: '#f2d14b'
  }
};
