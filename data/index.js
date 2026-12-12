// ============================================================================
// REGISTRO CENTRAL DE FICHAS
// ----------------------------------------------------------------------------
// Toda ficha nova precisa de DUAS linhas aqui:
//   1) um "import" no topo
//   2) o nome dela na lista certa (veiculos, chefes, suportes, armas, mapas ou modos)
// O jogo encontra cada ficha pelo campo "id" de dentro dela.
// ============================================================================

// --- Veículos (tanque do jogador e inimigos) ---
import tatu from './veiculos/tatu.js';
import besouro from './veiculos/besouro.js';
import rinoceronte from './veiculos/rinoceronte.js';

// --- Chefões ---
import colosso from './chefes/colosso.js';

// --- Suportes (drone) ---
import beijaFlor from './suportes/beija-flor.js';

// --- Armas ---
import canhaoTatu from './armas/canhao-tatu.js';
import metralhadoraBeijaFlor from './armas/metralhadora-beija-flor.js';
import canhaoInimigo from './armas/canhao-inimigo.js';
import canhaoColosso from './armas/canhao-colosso.js';
import bombaColosso from './armas/bomba-colosso.js';
import missilTatu from './armas/missil-tatu.js';
import missilHelicoptero from './armas/missil-helicoptero.js';
import missilBeijaFlor from './armas/missil-beija-flor.js';

// --- Mapas ---
import camposOndulados from './mapas/campos-ondulados.js';

// --- Modos de jogo ---
import ondas from './modos/ondas.js';

// --- Áudio (sons e música gerados por código) ---
import efeitosAudio from './audio/efeitos.js';
import musicaAudio from './audio/musica.js';
import volumesAudio from './audio/volumes.js';

// --- Configurações gerais ---
import ajustes from './ajustes.js';
import controles from './controles.js';
import textos from './textos.js';

// Transforma uma lista de fichas em um "dicionário" por id.
function porId(lista) {
  const mapa = {};
  for (const ficha of lista) mapa[ficha.id] = ficha;
  return mapa;
}

export const veiculos = porId([tatu, besouro, rinoceronte]);
export const chefes = porId([colosso]);
export const suportes = porId([beijaFlor]);
export const armas = porId([canhaoTatu, metralhadoraBeijaFlor, canhaoInimigo, canhaoColosso, bombaColosso,
  missilTatu, missilHelicoptero, missilBeijaFlor]);
export const mapas = porId([camposOndulados]);
export const modos = porId([ondas]);

// Qual conteúdo é usado numa partida. Troque os ids para usar outras fichas.
export const partida = {
  tanque: 'tatu',            // ficha de data/veiculos/ do Jogador 1
  drone: 'beija-flor',       // ficha de data/suportes/ do Jogador 2
  mapa: 'campos-ondulados',  // ficha de data/mapas/
  modo: 'ondas'              // ficha de data/modos/
};

export const audio = { efeitos: efeitosAudio, musica: musicaAudio, volumes: volumesAudio };

export { ajustes, controles, textos };
