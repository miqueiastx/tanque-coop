// ============================================================================
// ARMAS DA GARAGEM NOVA (v0.41.0): as cinco armas grandes, numa folha só, para o Tatu, a Lebre e o Jabuti.
// Todas as posições são contadas a partir do ENCAIXE da arma na torre (o campo "eixo" de cada tanque em data/oficina/):
// x para a frente, y para baixo. Os nomes são loja.desenho de cada arma (data/armas/) + o nível: 'dupla-3'.
//   troca: peças que SAEM antes de a nova entrar: [camada, desenho que sai, o que fica enquanto isso]
//   canoDe: no tiro, do x dado para a frente é cano e corre; antes é soquete, luva, escudo e aletas, que ficam parados
//   recuo: quanto o cano corre (pixels). bocas: altura de cada cano da arma dupla (um clarão em cada um)
//   pecas: [x, y, largura, altura no atlas, x, y a partir do encaixe]. b- = arma sem a peça que sai; o- = a que sai;
//     n- = a que entra, de lado; i- = na bancada. alvo = para onde a peça da bancada voa.
// pecas e alvo são GERADOS junto com assets/garagem/oficina-armas.webp: python ferramentas/processar_oficina.py <pasta> armas
// ============================================================================
export default {
  arquivo: 'assets/garagem/oficina-armas.webp',
  troca: {
    'canhao-2': ['arma', 'o-canhao-2', 'b-canhao-2'], 'canhao-5': ['arma', 'o-canhao-5', 'b-canhao-5'],
    'dupla-2': ['arma', 'o-dupla-2', 'b-dupla-2'], 'dupla-5': ['arma', 'o-dupla-5', 'b-dupla-5'],
    'pesado-2': ['arma', 'o-pesado-2', 'b-pesado-2'], 'pesado-5': ['arma', 'o-pesado-5', 'b-pesado-5'],
    'metra-2': ['arma', 'o-metra-2', 'b-metra-2'], 'metra-3': ['arma', 'o-metra-3', 'b-metra-3'], 'metra-5': ['arma', 'o-metra-5', 'b-metra-5'],
    'raio-2': ['arma', 'o-raio-2', 'b-raio-2'], 'raio-5': ['arma', 'o-raio-5', 'b-raio-5']
  },
  canoDe: { canhao: [95, 95, 95, 204, 240, 240], dupla: [110, 110, 110, 190, 190, 190], pesado: [30, 30, 30, 40, 40, 40], metra: [50, 104, 104, 104, 185, 185] },
  recuo: { canhao: 26, dupla: 5, pesado: 26, metra: 5 },
  bocas: { dupla: [-10, 12] },
  alvo: {
    'canhao-1': [175, -4], 'canhao-2': [338, -4], 'canhao-3': [86, -6], 'canhao-4': [307, -5], 'canhao-5': [432, -3], 'metra-1': [71, 29], 'metra-2': [250, -3],
    'metra-3': [65, 39], 'metra-4': [153, -7], 'metra-5': [300, -1], 'raio-1': [217, -4], 'raio-2': [383, -3], 'raio-3': [144, -4], 'raio-4': [299, -2],
    'raio-5': [447, -1], 'dupla-1': [49, 40], 'dupla-2': [308, -1], 'dupla-3': [141, -2], 'dupla-4': [85, 25], 'dupla-5': [430, 2], 'pesado-1': [106, 0],
    'pesado-2': [316, 0], 'pesado-3': [-19, 9], 'pesado-4': [201, 0], 'pesado-5': [266, 0]
  },
  pecas: {
    'canhao-0': [1341, 1456, 322, 70, 3, -35], 'canhao-1': [1015, 1456, 323, 70, 3, -35], 'canhao-2': [3, 1456, 376, 71, 3, -36],
    'canhao-3': [1438, 1530, 376, 68, 3, -34], 'canhao-4': [813, 1373, 445, 76, 3, -38], 'canhao-5': [1138, 1166, 483, 89, 3, -44],
    'metra-0': [325, 1602, 233, 68, 3, -34], 'metra-1': [436, 1166, 233, 114, 3, -34], 'metra-2': [3, 1166, 319, 115, 3, -35],
    'metra-3': [1025, 1044, 319, 117, 3, -34], 'metra-4': [376, 1044, 319, 118, 3, -35], 'metra-5': [698, 1044, 324, 117, 3, -34],
    'raio-0': [929, 1530, 276, 69, 3, -35], 'raio-1': [685, 1456, 327, 70, 3, -35], 'raio-2': [3, 1530, 510, 69, 3, -35], 'raio-3': [300, 1373, 510, 78, 3, -39],
    'raio-4': [3, 639, 513, 147, 3, -73], 'raio-5': [226, 445, 514, 187, 3, -93], 'b-canhao-2': [382, 1456, 300, 71, 3, -36],
    'o-canhao-2': [182, 1673, 62, 43, 264, -22], 'n-canhao-2': [561, 1602, 115, 65, 264, -32], 'b-canhao-5': [1261, 1373, 405, 76, 3, -38],
    'o-canhao-5': [679, 1602, 114, 65, 334, -32], 'n-canhao-5': [1624, 1166, 152, 89, 334, -44], 'b-metra-2': [325, 1166, 108, 115, 3, -35],
    'o-metra-2': [247, 1673, 133, 40, 103, -20], 'n-metra-2': [1582, 1602, 219, 46, 103, -22], 'b-metra-3': [3, 1602, 319, 68, 3, -34],
    'o-metra-3': [1660, 1284, 74, 83, 31, -3], 'b-metra-5': [1347, 1044, 319, 117, 3, -34], 'o-metra-5': [1804, 1602, 44, 44, 278, -21],
    'n-metra-5': [1089, 1602, 63, 53, 264, -25], 'b-raio-2': [1666, 1456, 109, 70, 3, -35], 'o-raio-2': [1208, 1530, 227, 69, 103, -35],
    'n-raio-2': [516, 1530, 410, 69, 103, -35], 'b-raio-5': [519, 639, 510, 147, 3, -73], 'o-raio-5': [1032, 639, 45, 146, 471, -72],
    'n-raio-5': [743, 445, 158, 187, 359, -93], 'i-canhao-1': [3, 445, 220, 191, 0, 0], 'i-canhao-2': [741, 789, 230, 127, 0, 0],
    'i-canhao-3': [1153, 789, 230, 124, 0, 0], 'i-canhao-4': [1370, 445, 185, 173, 0, 0], 'i-canhao-5': [1276, 639, 230, 138, 0, 0],
    'i-metra-1': [1148, 3, 230, 210, 0, 0], 'i-metra-2': [1558, 445, 230, 150, 0, 0], 'i-metra-3': [236, 3, 220, 230, 0, 0], 'i-metra-4': [1137, 445, 230, 179, 0, 0],
    'i-metra-5': [904, 445, 230, 186, 0, 0], 'i-raio-1': [1505, 236, 230, 204, 0, 0], 'i-raio-2': [1738, 236, 230, 203, 0, 0], 'i-raio-3': [3, 3, 230, 230, 0, 0],
    'i-raio-4': [682, 3, 230, 221, 0, 0], 'i-raio-5': [459, 3, 220, 230, 0, 0], 'dupla-0': [3, 1284, 265, 86, -9, -41], 'dupla-1': [3, 1044, 265, 119, -11, -41],
    'dupla-2': [465, 922, 458, 119, -9, -41], 'dupla-3': [3, 922, 459, 119, -11, -41], 'dupla-4': [926, 922, 458, 119, -9, -41],
    'dupla-5': [1386, 789, 461, 119, -11, -41], 'b-dupla-2': [271, 1044, 102, 119, -9, -41], 'b-dupla-5': [1387, 922, 445, 119, -11, -41],
    'o-dupla-2': [3, 1673, 176, 43, 78, -20], 'n-dupla-2': [1155, 1602, 369, 52, 78, -24], 'o-dupla-5': [1527, 1602, 52, 51, 397, -23],
    'n-dupla-5': [1029, 1602, 57, 56, 393, -26], 'i-dupla-1': [1080, 639, 193, 143, 0, 0], 'i-dupla-2': [796, 1602, 230, 62, 0, 0],
    'i-dupla-3': [974, 789, 176, 126, 0, 0], 'i-dupla-4': [1669, 1044, 230, 117, 0, 0], 'i-dupla-5': [1509, 639, 146, 133, 0, 0],
    'i-pesado-3': [915, 3, 230, 218, 0, 0], 'pesado-4': [3, 236, 499, 206, -108, -109], 'pesado-5': [1381, 3, 509, 206, -108, -109],
    'b-pesado-5': [505, 236, 495, 206, -108, -109], 'pesado-3': [1003, 236, 499, 204, -108, -109], 'i-pesado-4': [1658, 639, 230, 131, 0, 0],
    'o-pesado-5': [377, 789, 361, 130, 30, -81], 'n-pesado-5': [3, 789, 371, 130, 30, -81], 'i-pesado-1': [672, 1166, 230, 107, 0, 0],
    'i-pesado-5': [905, 1166, 230, 91, 0, 0], 'pesado-1': [660, 1284, 315, 84, 5, -41], 'pesado-2': [271, 1284, 386, 84, 5, -41],
    'pesado-0': [1346, 1284, 311, 83, 5, -40], 'n-pesado-2': [978, 1284, 365, 83, 26, -41], 'b-pesado-2': [1737, 1284, 21, 83, 5, -40],
    'o-pesado-2': [3, 1373, 294, 80, 26, -39], 'i-pesado-2': [1669, 1373, 230, 73, 0, 0]
  }
};
