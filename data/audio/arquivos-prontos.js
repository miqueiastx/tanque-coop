// ============================================================================
// ÁUDIO — GRAVAÇÕES QUE JÁ VIERAM PRONTAS (v0.58.0): Netuno e filmes de Noronha
// ----------------------------------------------------------------------------
// Feito à mão. Fica fora de arquivos.js porque aquele é refeito por "sons.py aplicar" a partir
// das escolhas de ouvido, e estas não passaram por lá: sumiriam na próxima vez.
// Mesmos campos de arquivos.js. atraso: 0 = o navegador já corta o silêncio do começo destes MP3.
// Fontes: docs/LICENCAS-AUDIO.md, seção "Prontos".
// ============================================================================
export default {
  netuno_voo: { arquivo: 'netuno_voo.mp3', duracao: 3.6, pico: -7.6, canais: 1 },
  netuno_vira: { arquivo: 'netuno_vira.mp3', duracao: 1.35, pico: -6.1, canais: 1 },
  netuno_mergulho: { arquivo: 'netuno_mergulho.mp3', duracao: 2.6, pico: -1.4, canais: 1 },
  netuno_nada: { arquivo: 'netuno_nada.mp3', duracao: 7.5, pico: -10.7, canais: 1 },
  netuno_motor: { arquivo: 'netuno_motor.mp3', duracao: 5.5, pico: -9.6, canais: 1, laco: { inicio: 0, fim: 5.5 }, atraso: 0 },
  netuno_motor_mar: { arquivo: 'netuno_motor_mar.mp3', duracao: 5.5, pico: -10.6, canais: 1, laco: { inicio: 0, fim: 5.5 }, atraso: 0 },
  vidro_racha: { arquivo: 'vidro_racha.mp3', duracao: 1.5, pico: -1.4, canais: 1 },
  agua_entra: { arquivo: 'agua_entra.mp3', duracao: 5.2, pico: -3.2, canais: 1 },
  filme_onda: { arquivo: 'filme_onda.mp3', duracao: 3.0, pico: -4.7, canais: 1 }
};
