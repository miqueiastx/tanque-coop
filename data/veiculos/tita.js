// ============================================================================
// FICHA DE VEÍCULO — "Robô Titã" (veículo do Jogador 1, alternativa aos tanques; v0.13.0)
// ----------------------------------------------------------------------------
// Papel: o PESADÃO caro. Muita vida, canhões de antebraço (v0.45.0), sobe
// rampas íngremes melhor que os tanques — mas é LENTO. Não é o melhor em tudo.
// Referência de desenho: imagens/garagem/vitrine-tita.jpeg (verde-oliva e areia com
// camuflagem, cabine de vidro com o robozinho piloto, cabeça de visor ciano e antena,
// lançador de mísseis no ombro, canhões nos braços, propulsores nas costas e nas pernas).
//
// FÍSICA: igual à dos tanques (um casco com rodas e mola), só que as rodas ficam
// ESCONDIDAS: as pernas são só desenho e acompanham o chão (src/engine/arte-tita.js).
// O casco é estável (chassi.estabilidade): o Titã não capota fácil.
// Campos explicados em data/veiculos/tatu.js; aqui só o que muda tem comentário.
// ============================================================================
import pecasImagens from './pecas-imagens.js';   // GERADO: atlas das peças em imagem (v0.14.1)
import partesTita from './partes/tita.js';        // pontos das peças na imagem (v0.14.1)
import pecasRepintadas from './pecas-repintadas.js';   // GERADO: folha repintada (v0.14.3)
import pecasPintadas from './pecas-pintadas.js';       // GERADO: Titã pintado (v0.15.0)
import oficina3d from '../oficina/tita.js';   // a garagem dele, em 3D (v0.46.0)

export default {
  id: 'tita',
  nome: 'Robô Titã',
  // v0.28.0: sem motor de tanque; passos = um som cada vez que um pé toca o chão (parado ou no ar: silêncio)
  sons: { passos: 'passos_tita', dano: 'impacto_tanque', destruido: 'explosao_jogador', desvirar: 'desvirar' },
  vida: 950,              // o Jabuti: 760; o Tatu: 300. Grande: leva mais tiros em cheio (bots v0.13.0)

  // Casco = tronco do robô (a caixa que leva tiro). Centro de massa baixo e
  // estabilidade: passou de 22°, o giro é puxado de volta (como nos chefes).
  // v0.13.1: o Titã ficou 25% maior (era do tamanho de um tanque). Todas as medidas físicas
  // abaixo já estão x1,25 (o desenho acompanha com visual.robo.escala); as densidades caíram
  // na mesma conta (massa igual) e o motor foi corrigido para a roda maior (mesma velocidade).
  chassi: { largura: 2.875, altura: 1.875, chanfro: 0.44, densidade: 0.8, atrito: 0.5, amortecimentoGiro: 1.2,
    centroMassa: { x: 0, y: -0.69 }, estabilidade: { anguloMaximo: 22, giroVolta: 35 },
    // v0.28.0: POSTURA — o robô fica de pé na ladeira. A física inclina o casco com o terreno; o CORPO (desenho,
    // mira, bocas e caixa de acerto) pega só uma parte disso e gira em volta da base dos pés (src/engine/postura.js).
    //   fracao: quanto da inclinação passa para o corpo (0 = sempre reto; 1 = como antes da v0.28.0);
    //   atraso: segundos para acompanhar (tira o tremor do terreno); maximo: graus.
    //   Capotado ou caindo de lado, o corpo volta sozinho para o ângulo físico. Sem o bloco, corpo = casco.
    postura: { fracao: 0.2, atraso: 0.15, maximo: 8 } },
  // Torre = pivô do lançador de mísseis no ombro de trás; raio = área que leva tiro
  // (cabeça e ombros).
  torre: { x: -0.625, y: 1.5625, raio: 0.75 },
  // Rodas escondidas embaixo dos pés. Atrito alto e torque alto = sobe rampas
  // íngremes; velocidade baixa = lento (~6,3 m/s; o Tatu: ~9).
  rodas: {
    raio: 0.5625,
    posicoesX: [-0.9375, 0.9375],
    alturaY: -1.9375,     // pernas compridas: as rodas (pés) ficam bem abaixo do tronco
    densidade: 1.02, atrito: 1.6, suspensaoHz: 4, amortecimento: 0.85
  },
  motor: { velocidade: 11.2, torque: 150 },   // ~6,3 m/s; rampa: ver PROPOSTA-EQUIPAMENTOS 0d

  canhao: {
    arma: 'canhoes-tita',  // canhões de antebraço, só dele (data/armas/canhoes-tita.js); os mísseis do ombro são a peça 'salva'
    anguloMin: -20, anguloMax: 75, anguloInicial: 12,
    velocidadeGiro: 70, expoenteGiro: 1.6,
    linhaMira: null,
    // daqui para baixo: o LANÇADOR do ombro (de onde sai a salva)
    comprimento: 0.275,    // da articulação do ombro até a face da frente do lançador
    saidaY: 0.125,         // v0.13.1: a caixa do lançador fica um pouco acima da articulação (atrás
                           // da cabeça, como na vitrine): os mísseis saem da face, acima do eixo
    espessura: 0.625,
    multiplicadorDano: 1
  },

  // Y: CHUVA DE MÍSSEIS (tipo 'chuva_misseis', v0.13.0). Enche com dano, como os outros
  // especiais. "quantidade" mísseis caem do alto (a "altura" m acima do Titã) sobre a área à
  // frente: de "inicio" a "inicio + area" m na direção para onde ele olha, um a cada
  // "intervalo" s. "guiados" = quantos deles vão nos inimigos que estiverem na área (o resto
  // cai espalhado). No chefe, cada míssil faz só metade do dano (fracaoChefe da arma).
  habilidades: {
    especial: {
      nome: 'Chuva de Mísseis', tipo: 'chuva_misseis', icone: 'chuva',
      carga: 560, pesoTanque: 1, pesoDrone: 1, pesoChefe: 0.06, somPronto: 'especial_pronto',
      arma: 'missil-chuva-tita', quantidade: 14, intervalo: 0.11, guiados: 8,
      inicio: 4, area: 22, altura: 14, curvaMaxima: 120,
      som: 'chuva_misseis'
    }
  },

  // Salva do Ombro no LB e Pulo a Jato no RB (comprados junto com o Titã; trocáveis
  // por qualquer peça e usáveis em qualquer tanque).
  //   bloqueadas (v0.28.0): peças que este veículo não oferece nem equipa. O Soco-Foguete disputaria os braços
  //   com o tiro básico; ele continua à venda para os outros tanques.
  //   desconto: quem já tem o 'soco' avulso paga menos pelo Titã, como antes (ele vale no lugar da 'salva').
  equipamentos: { inicial: { lb: 'salva', rb: 'pulo' }, bloqueadas: ['soco'], desconto: { salva: 'soco' } },

  garagem: {
    nome: 'Titã',
    descricao: 'Robô pesadão: canhões nos braços, salva de mísseis e pulo a jato. Lento.',
    preco: 4000,
    atributos: { vida: 9, ataque: 6.5, velocidade: 2 },
    oficina3d,             // a garagem em 3D (data/oficina/tita.js); sem este campo, ou sem WebGL, vale a de sempre
    poder: 106,            // Poder sem melhorias (data/garagem.js, bloco "poder")
    melhorias: {
      vida: { nome: 'Blindagem', icone: 'vida', atributo: 'vida', texto: '+{n}% de vida',
        explica: 'O robô ganha mais vida e aguenta mais pancada!',
        valor: { rotulo: 'Vida', campo: 'vida' },
        campos: ['vida'], niveis: [1.15, 1.28, 1.4, 1.5, 1.6] },
      dano: { nome: 'Força', icone: 'dano', atributo: 'ataque', texto: '+{n}% de dano',
        explica: 'O tiro e os poderes de ataque ficam mais fortes!',
        valor: { rotulo: 'Dano do tiro', campo: 'canhao.multiplicadorDano', vezes: 'arma.dano' },
        campos: ['canhao.multiplicadorDano'], niveis: [1.15, 1.27, 1.38, 1.49, 1.6] },
      velocidade: { nome: 'Motor', icone: 'velocidade', atributo: 'velocidade', texto: '+{n}% de velocidade',
        explica: 'O robô corre mais e arranca com mais força!',
        valor: { rotulo: 'Velocidade', campo: 'motor.velocidade', vezes: 'rodas.raio' },
        campos: ['motor.velocidade', 'motor.torque'], niveis: [1.06, 1.11, 1.16, 1.21, 1.26] },
      recarga: { nome: 'Oficina', icone: 'recarga', texto: '-{n}% de recarga (LB RB Y)',
        explica: 'LB e RB voltam mais cedo e o especial enche mais rápido!',
        valor: { rotulo: 'Espera do LB', campo: 'habilidades.lb.recarga', unidade: ' s' },
        campos: ['habilidades.lb.recarga', 'habilidades.rb.recarga', 'habilidades.especial.carga'],
        niveis: [0.9, 0.82, 0.75, 0.68, 0.62] }
    }
  },

  empurraoMaximo: 3.5,    // pesado: explosões empurram menos (o Tatu: 5)
  // Desvirar (v0.14.0: aviso em 0,5 s, segurar Y 0,6 s, sozinho 2 s depois do aviso; campos explicados em tatu.js).
  desvirar: { anguloLimite: 70, tempoConfirmar: 0.5, tempoSegurar: 0.2, tempoAutomatico: 2, penalidadeVida: 25, alturaReposicao: 2.5, anguloDePe: 45 },   // anguloDePe: v0.16.1, ver tatu.js
  explosaoMorte: { particulas: 44, cores: ['#ffd166', '#ff7b39', '#7a7a7a', '#3d3d3d'], tamanho: 0.45, tremor: 0.8 },

  // DESENHO: visual.desenho 'tita' = robô em partes (src/engine/arte-tita.js), não o
  // casco de tanque. semRodas: as rodas da física não aparecem.
  //   escala (v0.13.1): o desenho do robô é ampliado por este número. As medidas de robo
  //   (passo, alturaPasso, coxa, canela) são do desenho em escala 1; as físicas (chassi,
  //   torre, rodas, canhão, escape) são as de verdade e devem estar multiplicadas por ela.
  //   passo: metros de cada passada; alturaPasso: quanto o pé sobe (m);
  //   coxa / canela: tamanho dos pedaços da perna (m); piscarVisor: ritmo do brilho do visor.
  //   modo (v0.14.1, TESTE): 'codigo' = desenho por código (reserva) | 'pecas' = peças recortadas da
  //   imagem do Nano Banana (imagens/pecas/tita-pecas.jpeg), no mesmo esqueleto e com a mesma
  //   animação. No modo laboratório, a chave "Titã com peças IA" troca com o jogo rodando.
  //   (v0.15.0) | 'pintado' = Titã PINTADO, recortado das vistas laterais da arte (estilo da vitrine;
  //   src/engine/arte-tita-pintado.js) com o esqueleto do design novo e a caminhada de robo.pintado.
  //   v0.15.1: 'pintado' é o PADRÃO; 'codigo' fica de reserva (aqui ou na chave "Titã por código"
  //   do laboratório, que troca com o jogo rodando).
  //   pintado: atlas + esqueleto (GERADOS por python ferramentas/processar_cenario.py pintado a partir
  //   de data/veiculos/partes/tita-pintado.js).
  //   pecasIA: atlas (gerado) + pontos das peças (data/veiculos/partes/tita.js);
  //   escurecerTras: quanto a perna e o braço de trás ficam mais escuros (0 a 1).
  //   design (v0.14.4): 'novo' = desenho profissional em camadas (src/engine/arte-tita-novo.js, padrão) |
  //   'antigo' = o desenho da v0.13 (src/engine/arte-tita.js), guardado até o coordenador aprovar o novo.
  //   movimento (v0.14.4, só no design novo; ângulos em radianos, distâncias em metros do desenho):
  //     subirDescer: quanto o corpo desce a cada passo; inclinar: tronco para a frente andando;
  //     balancoTronco: balanço do tronco a cada passo; bracos.balanco: braços contra as pernas;
  //     bracos.cotovelo: cotovelo dobra andando; bracos.soco: o braço levanta no Soco-Foguete;
  //     ombreira / saia: acompanha (fração do giro do braço / da coxa), giro (balanço a cada passo),
  //       atraso (quanto o balanço vem depois do passo); saia.abrirNoAr: placas abrem no pulo;
  //     pe.calcanhar: o calcanhar sobe no fim do passo (o pé gira na junta dos dedos);
  //     pe.dedos: a ponta do pé dobra ao sair do chão;
  //     pouso: aterrissagem do Pulo a Jato — afundar (m), duracao (s), atraso (s) e sacudir (das
  //       placas), inclinar (tronco para a frente ao afundar);
  //     escurecerTras: quanto a perna e o braço de trás ficam mais escuros (0 a 1).
  //   repintura (v0.14.3): as peças por código REPINTADAS fora do jogo (imagens/LEIAME.md, "Repintar
  //   peças de veículo"); quando existe, o modo 'pecas' usa ela no lugar das peças do Nano Banana.
  visual: {
    estilo: 'amigavel',
    desenho: 'tita',
    modo: 'pintado',
    robo3d: true,           // as peças vêm do modelo 3D da garagem (src/engine/arte-tita-3d.js); false = o pintado de antes
    evolui: { arma: 'dano', blindagem: 'vida', motor: 'velocidade', lanca: 'recarga' },
    pecasIA: { atlas: pecasImagens.tita, partes: partesTita.pecas, escurecerTras: 0.28 },
    repintura: pecasRepintadas.tita || null,
    pintado: pecasPintadas.tita || null,
    semRodas: true,
    escape: { x: -1.25, y: 0.69 },    // de onde sai a fumacinha (costas)
    robo: {
      escala: 1.25,
      design: 'novo',
      movimento: {
        subirDescer: 0.04, inclinar: 0.05, balancoTronco: 0.025,
        bracos: { balanco: 0.22, cotovelo: 0.16, soco: 0.6 },
        ombreira: { acompanha: 0.45, giro: 0.07, atraso: 0.9 },
        saia: { acompanha: 0.4, giro: 0.06, atraso: 1.2, abrirNoAr: 0.2 },
        pe: { calcanhar: 0.4, dedos: 0.35 },
        pouso: { afundar: 0.26, duracao: 0.5, atraso: 0.07, sacudir: 2.2, inclinar: 0.35 },
        escurecerTras: 0.24
      },
      passo: 1.3, alturaPasso: 0.3, coxa: 0.74, canela: 0.72,
      // v0.28.0: BRAÇOS NA MIRA (arma canhoes-tita). O antebraço fica na linha da mira; a tabela diz para onde o
      // braço (ombro -> cotovelo) aponta em cada ângulo de mira: [mira, braço] em graus (0 = frente, -90 = para baixo).
      //   frente = braço da frente (cotovelo para trás, para não tapar a cabine); tras = braço de trás (esticado, para
      //   aparecer adiante do corpo); balanco: quanto do balanço da caminhada sobra; recuo (m), recuoBraco (rad) e
      //   tempoRecuo (s): o tranco do braço a cada tiro.
      mira: {
        frente: [[-20, -106], [12, -110], [30, -96], [50, -78], [75, -62]],
        tras: [[-20, -84], [12, -84], [45, -76], [75, -62]],
        balanco: 0.25, recuo: 0.2, recuoBraco: 0.3, tempoRecuo: 0.22
      },
      // v0.15.1: caminhada do Titã PINTADO (visual.modo 'pintado'): por cima dos números acima.
      //   passo = comprimento da passada (m do desenho; maior = pernas abrem mais, sem o pé escorregar)
      //   alturaPasso = quanto o pé sobe no passo; movimento.agachar = corpo mais baixo andando (dá folga
      //   ao joelho); movimento.apoio = desce quando os pés estão abertos e sobe na passagem (peso);
      //   pe.calcanhar / pe.dedos = calcanhar sobe e ponta dobra; bracos.atraso / ombreira.atraso =
      //   braço e ombreira vêm depois da perna (radianos do ciclo).
      pintado: {
        passo: 1.7, alturaPasso: 0.38,
        sola: [-0.35, 0.93],   // v0.28.0: calcanhar e ponta do pé a partir do tornozelo (m do desenho): o pé apoia no chão real
        movimento: {
          subirDescer: 0, agachar: 0.1, apoio: 0.07, balancoTronco: 0.04,
          pe: { calcanhar: 0.6, dedos: 0.5 },
          bracos: { balanco: 0.32, atraso: 0.5 },
          ombreira: { giro: 0.1, atraso: 1.3 }
        }
      },
      corVerde: '#6f8a45', corVerdeClaro: '#93ac62', corVerdeEscuro: '#4b5f2f', corSombra: '#3a4a24',
      corAreia: '#c8b37a', corAreiaEscura: '#9f8c57',
      corMetal: '#7d848a', corMetalClaro: '#aab1b6', corMetalEscuro: '#51575c',
      corVidro: '#a9dcea', corVisor: '#5ff3ff', corRobo: '#eef2f5', corOlhos: '#5ff3ff',
      corMisseis: ['#e04a3a', '#f2b33a'], corChama: ['#ffd23f', '#ff7b39', '#fff3b0']
    }
  },
  aparencia: {
    corChassi: '#6f8a45', corBorda: '#3b4a24', corTorre: '#93ac62',
    corCano: '#51575c', corRodas: '#c9c2a8', corEsteira: '#2b2b2b', corDetalhe: '#5ff3ff'
  }
};
