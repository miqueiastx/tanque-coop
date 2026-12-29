// ============================================================================
// FICHA DE MAPA — "Campo de treino" (v0.53.0, área de teste da garagem)
// O cenário é o dos Campos Ondulados; o chão é uma pista curta e plana com um degrau e uma rampa.
// ============================================================================
import campos from './campos-ondulados.js';

const { objetos } = campos.paisagem;
export default {
  ...campos,
  id: 'campo-de-treino',
  nome: 'Campo de Treino',
  terreno: {
    ...campos.terreno,
    comprimento: 132,        // 12 m de paredão em cada ponta: sobram uns 108 m, 90 deles para andar e atirar
    camadas: [],
    // Relevo desenhado ponto a ponto: [metros a partir da esquerda, altura]. Entre dois pontos, linha reta.
    perfil: [[0, 0], [21, 0], [22, 0.6], [30, 0.6], [31, 0], [36, 0], [44, 2.4], [48, 2.4], [54, 0], [132, 0]],
    pontas: [15, 117],       // o tanque não passa daqui (metros)
    firme: true              // as explosões deixam a marca mas não cavam (o treino não tem fim)
  },
  posicaoInicial: 58,
  paisagem: {
    ...campos.paisagem,
    objetos: {
      ...objetos,
      lista: [
        { objeto: 'arvore', x: 16, escala: 0.95, camada: 'atras' },
        { objeto: 'cerca', x: 52, escala: 0.6, camada: 'atras' },
        { objeto: 'feno', x: 66, escala: 0.55, camada: 'atras' },
        { objeto: 'cipreste', x: 94, escala: 0.9, camada: 'atras' },
        { objeto: 'arvore', x: 118, escala: 1, camada: 'atras' },
        { objeto: 'pedra-pequena', x: 40, escala: 0.6, camada: 'frente' }
      ],
      espalhar: { ...objetos.espalhar, inicio: 131, fim: 131 }
    }
  }
};
