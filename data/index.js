// ============================================================================
// REGISTRO CENTRAL DE FICHAS
// ----------------------------------------------------------------------------
// Toda ficha nova precisa de DUAS linhas aqui:
//   1) um "import" no topo
//   2) o nome dela na lista certa (veiculos, chefes, suportes, armas, torres, mapas, modos ou fases)
// O jogo encontra cada ficha pelo campo "id" de dentro dela.
// ============================================================================

// --- Veículos (tanque do jogador e inimigos) ---
import tatu from './veiculos/tatu.js';
import jabuti from './veiculos/jabuti.js';
import lebre from './veiculos/lebre.js';
import tita from './veiculos/tita.js';
import netuno from './veiculos/netuno.js';   // v0.54.0: drone grande de dois pilotos
import besouro from './veiculos/besouro.js';
import formiga from './veiculos/formiga.js';
import mosquito from './veiculos/mosquito.js';
import minaMar from './veiculos/mina-mar.js';
import formigaMar from './veiculos/formiga-mar.js';
import rinoceronte from './veiculos/rinoceronte.js';

// --- Chefões ---
import colosso from './chefes/colosso.js';
import fortaleza from './chefes/fortaleza.js';
import mamute from './chefes/mamute.js';
import polvo from './chefes/polvo.js';
import arara from './chefes/arara.js';
import tubarao from './chefes/tubarao.js';

// --- Suportes (drone) ---
import beijaFlor from './suportes/beija-flor.js';
import coruja from './suportes/coruja.js';
import abelha from './suportes/abelha.js';
import vagaLume from './suportes/vaga-lume.js';
import copilotoNetuno from './suportes/copiloto-netuno.js';

// --- Armas ---
import canhaoTatu from './armas/canhao-tatu.js';
import metralhadoraGiratoria from './armas/metralhadora-giratoria.js';   // v0.38.0: armas à venda na garagem
import canhaoRaio from './armas/canhao-raio.js';
import metralhadoraBeijaFlor from './armas/metralhadora-beija-flor.js';
import canhaoInimigo from './armas/canhao-inimigo.js';
import canhaoColosso from './armas/canhao-colosso.js';
import bombaColosso from './armas/bomba-colosso.js';
import missilTatu from './armas/missil-tatu.js';
import proaNetuno from './armas/proa-netuno.js';
import ventreNetuno from './armas/ventre-netuno.js';
import bombaNetuno from './armas/bomba-netuno.js';
import ondaNetuno from './armas/onda-netuno.js';
import missilTita from './armas/missil-tita.js';
import canhoesTita from './armas/canhoes-tita.js';
import missilChuvaTita from './armas/missil-chuva-tita.js';
import missilHelicoptero from './armas/missil-helicoptero.js';
import canhaoJabuti from './armas/canhao-jabuti.js';
import minaJabuti from './armas/mina-jabuti.js';
import bombaFormiga from './armas/bomba-formiga.js';
import quedaMosquito from './armas/queda-mosquito.js';
import bombaBombardeiro from './armas/bomba-bombardeiro.js';
import metralhadoraDupla from './armas/metralhadora-dupla.js';
import fogueteLebre from './armas/foguete-lebre.js';
import chiclete from './armas/chiclete.js';
import estalinho from './armas/estalinho.js';
import bexigaTinta from './armas/bexiga-tinta.js';
import tiroJato from './armas/tiro-jato.js';
import missilBeijaFlor from './armas/missil-beija-flor.js';
import lunetaCoruja from './armas/luneta-coruja.js';
import olharCoruja from './armas/olhar-coruja.js';
import raioVagaLume from './armas/raio-vaga-lume.js';
import ferraoAbelha from './armas/ferrao-abelha.js';
import ferraoMiniAbelha from './armas/ferrao-mini-abelha.js';
import metralhadoraTorre from './armas/metralhadora-torre.js';
import canhaoTorre from './armas/canhao-torre.js';
import canhaoFortaleza from './armas/canhao-fortaleza.js';
import morteiroFortaleza from './armas/morteiro-fortaleza.js';
import canhaoMamute from './armas/canhao-mamute.js';
import bombaMamute from './armas/bomba-mamute.js';
import canhaoPolvo from './armas/canhao-polvo.js';
import canhaoArara from './armas/canhao-arara.js';
import bombaArara from './armas/bomba-arara.js';
import bombaMar from './armas/bomba-mar.js';
import torpedoNetuno from './armas/torpedo-netuno.js';

// --- Torres (inimigos parados na estrada) ---
import torreMetralhadora from './torres/torre-metralhadora.js';
import torreCanhao from './torres/torre-canhao.js';

// --- Mapas ---
import camposOndulados from './mapas/campos-ondulados.js';
import campoDeTreino from './mapas/campo-de-treino.js';   // área de teste (v0.53.0)
import canionDourado from './mapas/canion-dourado.js';
import picosGelados from './mapas/picos-gelados.js';
import terceiraPonte from './mapas/terceira-ponte.js';
import orlaDoRio from './mapas/orla-do-rio.js';
import noronha from './mapas/noronha.js';

// --- Modos de jogo ---
import ondas from './modos/ondas.js';
import semFim from './modos/sem-fim.js';

// --- Fases ---
import fase1 from './fases/fase-1.js';
import fase2 from './fases/fase-2.js';
import fase3 from './fases/fase-3.js';
import fase4 from './fases/fase-4.js';
import fase5 from './fases/fase-5.js';
import fase6 from './fases/fase-6.js';

// --- Fases bônus "Defenda a Base" (v0.14.0): uma por fase, liberada com as 3 estrelas dela ---
import baseEsperanca from './bonus/base-esperanca.js';
import defendaCampos from './bonus/defenda-campos.js';
import defendaCanion from './bonus/defenda-canion.js';
import defendaNeve from './bonus/defenda-neve.js';
import defendaPonte from './bonus/defenda-ponte.js';
import defendaRio from './bonus/defenda-rio.js';

// --- Áudio (sons e música gerados por código) ---
import efeitosAudio from './audio/efeitos.js';
import musicaAudio from './audio/musica.js';
import volumesAudio from './audio/volumes.js';
import misturaAudio from './audio/mistura.js';     // v0.18.0: grupos, vozes, limitador
import arquivosEscolhidos from './audio/arquivos.js';   // v0.18.0: sons escolhidos (gerado por sons.py aplicar)
import arquivosProntos from './audio/arquivos-prontos.js';   // v0.58.0: gravações que já vieram prontas (à mão)
const arquivosAudio = { ...arquivosEscolhidos, efeitos: { ...arquivosEscolhidos.efeitos, ...arquivosProntos } };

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

// Versão do jogo. Ao publicar, mude também em versao.json e no começo do carregador (index.html).
export const versao = '0.58.0';

export const veiculos = porId([tatu, jabuti, lebre, tita, netuno, besouro, rinoceronte, formiga, mosquito, minaMar, formigaMar]);
export const chefes = porId([colosso, fortaleza, mamute, polvo, arara, tubarao]);
export const suportes = porId([beijaFlor, coruja, abelha, vagaLume, copilotoNetuno]);

// --- Equipamentos (v0.11.0): peças da garagem (ativos e módulos, do tanque e do drone) ---
// Peça nova: escreva o bloco num destes arquivos (o nome do bloco é o id da peça).
import tanqueAtivos from './equipamentos/tanque-ativos.js';
import tanqueModulos from './equipamentos/tanque-modulos.js';
import droneAtivos from './equipamentos/drone-ativos.js';
import droneModulos from './equipamentos/drone-modulos.js';
function catalogo(lista) {
  const r = {};
  for (const [pecas, tipo, para] of lista) for (const id in pecas) r[id] = { ...pecas[id], id, tipo, para };
  return r;
}
export const equipamentos = catalogo([[tanqueAtivos, 'ativo', 'tanque'], [tanqueModulos, 'modulo', 'tanque'],
  [droneAtivos, 'ativo', 'drone'], [droneModulos, 'modulo', 'drone']]);
export const armas = porId([canhaoTatu, metralhadoraGiratoria, canhaoRaio, metralhadoraBeijaFlor, canhaoInimigo, canhaoColosso, bombaColosso,
  missilTatu, missilHelicoptero, missilBeijaFlor, metralhadoraTorre, canhaoTorre,
  canhaoFortaleza, morteiroFortaleza, canhaoMamute, bombaMamute, canhaoPolvo, canhaoArara, bombaArara, bombaMar, torpedoNetuno, canhaoJabuti, minaJabuti, bombaFormiga, quedaMosquito, bombaBombardeiro,
  metralhadoraDupla, fogueteLebre, tiroJato, chiclete, estalinho, bexigaTinta,
  lunetaCoruja, olharCoruja, ferraoAbelha, ferraoMiniAbelha, raioVagaLume, missilTita, missilChuvaTita, canhoesTita, proaNetuno, ventreNetuno, bombaNetuno, ondaNetuno]);
export const torres = porId([torreMetralhadora, torreCanhao]);
export const mapas = porId([camposOndulados, canionDourado, picosGelados, terceiraPonte, orlaDoRio, noronha, campoDeTreino]);
export const modos = porId([ondas, semFim]);

// Fases, NA ORDEM em que liberam (concluir uma libera a próxima).
const listaFases = [fase1, fase2, fase3, fase4, fase5, fase6];
// v0.30.0: fases escondidas (campo "escondida" na ficha): existem no jogo, mas ficam fora do mapa e do progresso.
const fasesEscondidas = [];
export const fases = porId([...listaFases, ...fasesEscondidas]);
export const ordemFases = listaFases.map((f) => f.id);
// Fases bônus: por id e "qual bônus é de qual fase" (o mapa mostra o selo ao lado da fase).
export const bonus = porId([defendaCampos, defendaCanion, defendaNeve, defendaPonte, defendaRio]);
export const bonusDaFase = Object.fromEntries(Object.values(bonus).map((b) => [b.fase, b.id]));
export const bases = porId([baseEsperanca]);

// Qual conteúdo é usado numa partida. Troque os ids para usar outras fichas.
// Estilo visual (paleta, contornos, fonte): docs/GUIA-DE-ESTILO.md
export { default as estilo } from './estilo.js';
// Interface dos menus: botões, foco, dicas, logotipo, fundos, Aurora guia (v0.9.0)
export { default as ui } from './ui.js';
// Estilos de veículo (desenho em partes): moldes 'amigavel' e 'brutal'.
export { default as visuais } from './visuais.js';
// Imagens processadas por ferramentas/processar_cenario.py (tamanhos e pés)
import cenarioCampos from './cenarios/campos.js';
import cenarioCanion from './cenarios/canion.js';
import cenarioNeve from './cenarios/neve.js';
import cenarioPonte from './cenarios/ponte.js';
import cenarioRio from './cenarios/rio.js';
import cenarioNoronha from './cenarios/noronha.js';
import cenarioGaragem from './cenarios/garagem.js';
export const cenarios = porId([cenarioCampos, cenarioCanion, cenarioNeve, cenarioPonte, cenarioRio, cenarioNoronha, cenarioGaragem]);
// Garagem (compra de tanques e melhorias): páginas, fundo, preços padrão
export { default as garagem } from './garagem.js';
// Área de teste (v0.53.0): alvos, placas e regras do treino
export { default as areaTeste } from './area-teste.js';
export { default as ajudaJ2 } from './ajuda-j2.js';   // v0.56.0
// --- O robô do jogador (v0.39.0): partes, opções, preços e cores ---
export { default as robo } from './robo.js';
// --- O jogo no celular (v0.40.0): botões na tela, câmera e HUD do modo toque ---
export { default as toque } from './toque.js';
// Medidor de desempenho e perfis de qualidade (v0.8.2)
export { default as qualidade } from './qualidade.js';
// Explosões, fogo, fumaça e poeira (v0.25.0)
export { default as efeitos } from './efeitos.js';
export { default as efeitosFiguras } from './efeitos-figuras.js';
// Destruição: peças que voam (v0.10.0)
export { default as destruicao } from './destruicao.js';
// Tela "Escolha a fase": pinturas, marcadores e medidas. ordemMapa = as fases do jogo e, no fim, as "em breve"
import viagem from './viagem.js';
import mapaFases from './mapa-fases.js';
export { mapaFases, viagem };
export const ordemMapa = [...ordemFases, ...mapaFases.emBreve];

export const partida = {
  tanque: 'tatu',            // tanque INICIAL do Jogador 1 (já vem com o jogo; os outros
                             // são comprados na garagem, e o escolhido fica no progresso salvo)
  drone: 'beija-flor',       // ficha de data/suportes/ do Jogador 2
  // Menu principal > "Modo sem fim": mapa (data/mapas/) e modo (data/modos/)
  semFim: { mapa: 'campos-ondulados', modo: 'sem-fim', musica: 'campos' }
};

export const audio = { efeitos: efeitosAudio, musica: musicaAudio, volumes: volumesAudio, mistura: misturaAudio, arquivos: arquivosAudio };

// --- História (v0.8.0): cenas em quadrinhos, personagens e como tocar ---
// Cena nova: crie data/historia/<id>.js, importe aqui e ponha na lista "cenas".
// Para tocar numa fase: cenaAntes / cenaVitoria na ficha da fase.
import historiaArquivos from './historia/arquivos.js';     // GERADO pelo script
import historiaPersonagens from './historia/personagens.js';
import historiaReproducao from './historia/reproducao.js';
import cenaAbertura from './historia/abertura.js';
import cenaVitoriaColosso from './historia/vitoria-colosso.js';
import cenaVitoriaFortaleza from './historia/vitoria-fortaleza.js';
import cenaVitoriaMamute from './historia/vitoria-mamute.js';
import cenaAberturaPonte from './historia/abertura-ponte.js';
import cenaVitoriaPolvo from './historia/vitoria-polvo.js';
import cenaAberturaRio from './historia/abertura-rio.js';
import cenaVitoriaArara from './historia/vitoria-arara.js';
import filmesPonte from './historia/filmes.js';        // v0.33.0: cenas animadas com as peças do jogo (fase 4)
import filmesFases from './historia/filmes-fases.js';   // v0.34.0: abertura do jogo e vitórias das fases 1 a 3
import filmesRio from './historia/filmes-rio.js';    // v0.36.0: abertura e vitória da fase 5
import filmesNoronha from './historia/filmes-noronha.js';   // v0.58.0: abertura e vitória da fase 6
import cenaAberturaNoronha from './historia/abertura-noronha.js';
import cenaVitoriaTubarao from './historia/vitoria-tubarao.js';
export const historia = {
  arquivos: historiaArquivos,
  personagens: historiaPersonagens,
  reproducao: historiaReproducao,
  // roteiros: a cena de mesmo id vira filme (a cena parada fica de reserva)
  filmes: { ...filmesFases, ...filmesPonte, ...filmesRio, ...filmesNoronha },
  // NA ORDEM em que aparecem no menu "História"
  cenas: porId([cenaAbertura, cenaVitoriaColosso, cenaVitoriaFortaleza, cenaVitoriaMamute, cenaAberturaPonte, cenaVitoriaPolvo, cenaAberturaRio, cenaVitoriaArara, cenaAberturaNoronha, cenaVitoriaTubarao]),
  ordem: ['abertura', 'vitoria-colosso', 'vitoria-fortaleza', 'vitoria-mamute', 'abertura-ponte', 'vitoria-polvo', 'abertura-rio', 'vitoria-arara', 'abertura-noronha', 'vitoria-tubarao']
};

export { ajustes, controles, textos };
