// ============================================================================
// FICHA DE INIMIGO VOADOR — "Mosquito-robô" (v0.29.0)
// Ele ameaça o DRONE, não o tanque: rouba energia. Nunca tira vida de ninguém.
// Não tem corpo físico (como as torres e o drone): voa por cima do chão e dos outros inimigos.
// Por isso não tem os blocos "chassi", "rodas", "motor" nem "canhao"; o que ele faz está em "voador".
// Distâncias em metros, tempos em segundos, ângulos em graus.
//
// O CICLO: paira -> AVISO (para no ar, olho brilha) -> solta 1 dardo -> paira...
//   levou dano durante o aviso -> o dardo é cancelado, ele dá um tranco para trás e volta a pairar
//   o tanque andou             -> o drone vai junto e o dardo erra (ele não persegue)
// ============================================================================
import pecas from './pecas-pintadas-mosquito.js';   // GERADO por processar_cenario.py pintado-voador mosquito

export default {
  id: 'mosquito',
  nome: 'Mosquito-robô',
  // chegar = zumbido curto ao aparecer; aviso = zumbido subindo; dardo = o disparo; acerto = drone atingido
  sons: { chegar: 'mosquito_chega', aviso: 'mosquito_aviso', dardo: 'mosquito_dardo', acerto: 'drone_atingido' },
  vida: 30,
  pontos: 150,
  diamantes: 3,

  ia: { tipo: 'voador' },      // o comportamento está no bloco "voador"

  // Onde os tiros pegam: círculos (x para a frente, y para cima, a partir do centro). As asas não contam.
  acerto: [
    { x: -0.95, y: -0.16, raio: 0.6 },    // barriga de vidro
    { x: 0, y: 0.1, raio: 0.75 },         // corpo
    { x: 0.8, y: 0.05, raio: 0.5 }        // cabeça
  ],

  voador: {
    maximoVivos: 2,            // nunca mais que isto no ar ao mesmo tempo (o próximo da onda espera)

    // Onde ele fica: "adiante" metros à frente do drone e "altura" acima dele (a menor e a maior: ele sobe e desce entre as duas).
    adiante: 9,
    altura: [3, 5],
    vaivem: 1.1,               // quanto passeia para os lados enquanto paira
    alturaSolo: 2.6,           // nunca chega mais perto do chão que isto (morros)
    espaco: 4,                 // distância mínima entre dois mosquitos
    velocidade: 13,            // m/s, a maior velocidade de voo
    suavidade: 2.2,            // rapidez para chegar no lugar (mais = mais grudado)
    giroMaximo: 38,            // quanto o corpo pode inclinar para apontar o ferrão
    // Sempre inteiro na tela: folga = metros até a borda; topo = fração da altura reservada às barras do topo.
    tela: { folga: 0.3, topo: 0.14 },

    pairar: 3.5,               // tempo entre um dardo e o próximo aviso
    aviso: 1.2,                // tempo do aviso: é a chance de acertar e cancelar
    tranco: { tempo: 0.5, forca: 7 },   // dardo cancelado: tempo tonto e velocidade para trás (m/s)

    dardo: {
      velocidade: 14,          // m/s, sempre reto
      raio: 0.16,              // tamanho dele na hora de acertar o drone
      miolo: 0.45,             // fração do drone que conta como acerto (1 = o desenho todo). Pequeno = raspão não conta, e andar desvia
      duracao: 2.5,            // some depois disto
      energia: 35,             // energia que o drone perde (nunca fica abaixo de 0)
      pausa: 1.5,              // tempo em que a energia do drone não volta
      piscar: 1.2,             // tempo da barra de energia piscando
      cor: '#fff3a0', corRastro: '#ff7a2e', comprimento: 0.7, rastro: 0.2   // rastro = segundos de caminho desenhados atrás
    },

    // Depois de "depois" segundos vivo, ele cansa: desce até "altura" metros acima do tanque (na linha do
    // canhão) e espera "pairar" entre os dardos. Assim a onda não trava com quem tem a mira ruim.
    cansaco: { depois: 35, altura: 1.6, pairar: 6 },

    desligado: 1.2,            // Apagão do Vaga-lume: quantos metros desce, macio, enquanto está desligado

    // Derrotado: solta as asas, cai girando e explode no chão (só machuca inimigos: data/armas/queda-mosquito.js).
    queda: { arma: 'queda-mosquito', gravidade: 0.8, giro: 380, tempoMaximo: 4 }
  },

  // Desenho com as peças da arte (src/engine/arte-voador.js).
  visual: {
    desenho: 'voador',
    voador: pecas,
    estilo: 'brutal',
    tamanho: 1,                // multiplica o desenho e as áreas de acerto
    asas: { bate: 62, abre: 24, meio: -6, borrao: 0.32 },   // velocidade (rad/s), graus para cada lado, posição do meio, transparência do rastro (0 = sem; no perfil Leve não aparece)
    balanco: 0.1,              // sobe e desce parado no ar (metros)
    olho: { cor: '#ff3a24', raio: 0.3, raioAviso: 1.25 },   // brilho do olho pairando e no fim do aviso (metros)
    tinta: 0.3                 // corpo avermelhando nas piscadas do aviso (0 = sem)
  }
};
