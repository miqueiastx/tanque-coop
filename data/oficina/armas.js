// ============================================================================
// ARMAS DA GARAGEM NOVA (v0.41.0): as cinco armas grandes, numa folha só, para o Tatu, a Lebre e o Jabuti.
// Todas as posições são contadas a partir do ENCAIXE da arma na torre (o campo "eixo" de cada tanque em data/oficina/):
// x para a frente, y para baixo. Os nomes são loja.desenho de cada arma (data/armas/) + o nível: 'dupla-3'.
//   troca: peças que SAEM antes de a nova entrar: [camada, desenho que sai, o que fica enquanto isso]
//   canoDe: no tiro, do x dado para a frente é cano e corre; antes é soquete, luva, escudo e aletas, que ficam parados
//   recuo: quanto o cano corre (pixels). bocas: altura de cada cano da arma dupla (um clarão em cada um)
//   bocal: na chegada, a rosca some dentro do bocal da torre: [x da borda, meia largura e meia altura da curva dela]
//   pecas: [x, y, largura, altura no atlas, x, y a partir do encaixe]. b- = arma sem a peça que sai; o- = a que sai;
//     n- = a que entra, de lado; i- = na bancada. alvo = para onde a peça da bancada voa.
// pecas e alvo são GERADOS junto com assets/garagem/oficina-armas.webp: python ferramentas/processar_oficina.py <pasta> armas
// ============================================================================
export default {
  arquivo: 'assets/garagem/oficina-armas.webp',
  troca: {
    'canhao-2': ['arma', 'o-canhao-2', 'b-canhao-2'], 'canhao-5': ['arma', 'o-canhao-5', 'b-canhao-5'],
    'dupla-2': ['arma', 'o-dupla-2', 'b-dupla-2'], 'dupla-5': ['arma', 'o-dupla-5', 'b-dupla-5'],
    'pesado-2': ['arma', 'o-pesado-2', null], 'pesado-5': ['arma', 'o-pesado-5', 'b-pesado-5'],
    'metra-2': ['arma', 'o-metra-2', 'b-metra-2'], 'metra-3': ['arma', 'o-metra-3', 'b-metra-3'], 'metra-5': ['arma', 'o-metra-5', 'b-metra-5'],
    'raio-2': ['arma', 'o-raio-2', 'b-raio-2'], 'raio-5': ['arma', 'o-raio-5', 'b-raio-5']
  },
  canoDe: { canhao: [95, 95, 95, 204, 240, 240], dupla: [110, 110, 110, 190, 190, 190], pesado: [30, 30, 30, 40, 40, 69], metra: [50, 104, 104, 104, 185, 185] },
  recuo: { canhao: 26, dupla: 5, pesado: 26, metra: 5 },
  bocas: { dupla: [-10, 12] },
  bocal: { 'pesado-2': [-3, 14, 60], 'pesado-5': [15, 14, 60] },
  alvo: {
    'canhao-1': [175, -4], 'canhao-2': [338, -4], 'canhao-3': [86, -6], 'canhao-4': [307, -5], 'canhao-5': [432, -3], 'metra-1': [71, 29], 'metra-2': [250, -3],
    'metra-3': [65, 39], 'metra-4': [153, -7], 'metra-5': [300, -1], 'raio-1': [217, -4], 'raio-2': [383, -3], 'raio-3': [144, -4], 'raio-4': [299, -2],
    'raio-5': [447, -1], 'dupla-1': [49, 40], 'dupla-2': [308, -1], 'dupla-3': [141, -2], 'dupla-4': [85, 25], 'dupla-5': [430, 2], 'pesado-1': [106, 0],
    'pesado-2': [316, 0], 'pesado-3': [-19, 9], 'pesado-4': [201, 0], 'pesado-5': [266, 0]
  },
  pecas: {
    'canhao-0': [1341, 1479, 322, 70, 3, -35], 'canhao-1': [1015, 1479, 323, 70, 3, -35], 'canhao-2': [3, 1479, 376, 71, 3, -36],
    'canhao-3': [1438, 1553, 376, 68, 3, -34], 'canhao-4': [843, 1394, 445, 76, 3, -38], 'canhao-5': [236, 1300, 483, 89, 3, -44],
    'metra-0': [325, 1625, 233, 68, 3, -34], 'metra-1': [1313, 1180, 233, 114, 3, -34], 'metra-2': [880, 1180, 319, 115, 3, -35],
    'metra-3': [3, 1180, 319, 117, 3, -34], 'metra-4': [1285, 1058, 319, 118, 3, -35], 'metra-5': [1607, 1058, 324, 117, 3, -34],
    'raio-0': [929, 1553, 276, 69, 3, -35], 'raio-1': [685, 1479, 327, 70, 3, -35], 'raio-2': [3, 1553, 510, 69, 3, -35], 'raio-3': [330, 1394, 510, 78, 3, -39],
    'raio-4': [236, 639, 513, 147, 3, -73], 'raio-5': [226, 445, 514, 187, 3, -93], 'b-canhao-2': [382, 1479, 300, 71, 3, -36],
    'o-canhao-2': [451, 1696, 62, 43, 264, -22], 'n-canhao-2': [794, 1625, 115, 65, 264, -32], 'b-canhao-5': [1291, 1394, 405, 76, 3, -38],
    'o-canhao-5': [912, 1625, 114, 65, 334, -32], 'n-canhao-5': [722, 1300, 152, 89, 334, -44], 'b-metra-2': [1202, 1180, 108, 115, 3, -35],
    'o-metra-2': [516, 1696, 133, 40, 103, -20], 'n-metra-2': [3, 1696, 219, 46, 103, -22], 'b-metra-3': [3, 1625, 319, 68, 3, -34],
    'o-metra-3': [1878, 1300, 74, 83, 31, -3], 'b-metra-5': [325, 1180, 319, 117, 3, -34], 'o-metra-5': [225, 1696, 44, 44, 278, -21],
    'n-metra-5': [1322, 1625, 63, 53, 264, -25], 'b-raio-2': [1666, 1479, 109, 70, 3, -35], 'o-raio-2': [1208, 1553, 227, 69, 103, -35],
    'n-raio-2': [516, 1553, 410, 69, 103, -35], 'b-raio-5': [752, 639, 510, 147, 3, -73], 'o-raio-5': [1265, 639, 45, 146, 471, -72],
    'n-raio-5': [743, 445, 158, 187, 359, -93], 'i-canhao-1': [3, 445, 220, 191, 0, 0], 'i-canhao-2': [618, 792, 230, 127, 0, 0],
    'i-canhao-3': [1030, 792, 230, 124, 0, 0], 'i-canhao-4': [1370, 445, 185, 173, 0, 0], 'i-canhao-5': [3, 792, 230, 138, 0, 0],
    'i-metra-1': [1148, 3, 230, 210, 0, 0], 'i-metra-2': [3, 639, 230, 150, 0, 0], 'i-metra-3': [236, 3, 220, 230, 0, 0], 'i-metra-4': [1137, 445, 230, 179, 0, 0],
    'i-metra-5': [904, 445, 230, 186, 0, 0], 'i-raio-1': [1157, 236, 230, 204, 0, 0], 'i-raio-2': [1390, 236, 230, 203, 0, 0], 'i-raio-3': [3, 3, 230, 230, 0, 0],
    'i-raio-4': [682, 3, 230, 221, 0, 0], 'i-raio-5': [459, 3, 220, 230, 0, 0], 'dupla-0': [877, 1300, 265, 86, -9, -41], 'dupla-1': [912, 1058, 265, 119, -11, -41],
    'dupla-2': [1280, 933, 458, 119, -9, -41], 'dupla-3': [818, 933, 459, 119, -11, -41], 'dupla-4': [3, 1058, 458, 119, -9, -41],
    'dupla-5': [354, 933, 461, 119, -11, -41], 'b-dupla-2': [1180, 1058, 102, 119, -9, -41], 'b-dupla-5': [464, 1058, 445, 119, -11, -41],
    'o-dupla-2': [272, 1696, 176, 43, 78, -20], 'n-dupla-2': [1388, 1625, 369, 52, 78, -24], 'o-dupla-5': [1760, 1625, 52, 51, 397, -23],
    'n-dupla-5': [1262, 1625, 57, 56, 393, -26], 'i-dupla-1': [1708, 639, 193, 143, 0, 0], 'i-dupla-2': [1029, 1625, 230, 62, 0, 0],
    'i-dupla-3': [851, 792, 176, 126, 0, 0], 'i-dupla-4': [647, 1180, 230, 117, 0, 0], 'i-dupla-5': [236, 792, 146, 133, 0, 0], 'i-pesado-3': [915, 3, 230, 218, 0, 0],
    'pesado-4': [3, 236, 499, 206, -108, -109], 'b-pesado-5': [505, 236, 147, 206, -108, -109], 'pesado-5': [1381, 3, 528, 206, -108, -109],
    'pesado-3': [655, 236, 499, 204, -108, -109], 'n-pesado-3': [1623, 236, 309, 195, -105, -109], 'n-pesado-5': [1558, 445, 427, 168, -7, -89],
    'o-pesado-5': [1313, 639, 392, 145, -1, -81], 'i-pesado-4': [385, 792, 230, 131, 0, 0], 'n-pesado-2': [1263, 792, 419, 122, -28, -61],
    'o-pesado-2': [3, 933, 348, 122, -28, -61], 'i-pesado-1': [1549, 1180, 230, 107, 0, 0], 'i-pesado-5': [3, 1300, 230, 91, 0, 0],
    'pesado-1': [1547, 1300, 328, 83, -8, -41], 'pesado-2': [1145, 1300, 399, 83, -8, -41], 'pesado-0': [3, 1394, 324, 82, -8, -40],
    'i-pesado-2': [561, 1625, 230, 66, 0, 0]
  }
};
