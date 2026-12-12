import { ONDAS, FILTROS } from '../engine/audio/sintetizador.js';

// Confere as fichas antes de começar e devolve uma lista de erros em português.
// Assim, se uma ficha nova tiver um erro de digitação, a tela diz exatamente qual.

const CAMPOS_VEICULO = ['nome', 'vida', 'chassi', 'torre', 'rodas', 'motor', 'canhao', 'desvirar', 'explosaoMorte', 'aparencia'];
const CAMPOS_ARMA = ['nome', 'velocidade', 'gravidadeMult', 'intervaloTiro', 'dispersao', 'tempoVida',
  'dano', 'raioExplosao', 'impulso', 'projetil', 'explosao', 'disparo'];
const CAMPOS_IA = ['distanciaPreferida', 'distanciaMinima', 'alcance', 'imprecisao', 'atrasoPrimeiroTiro', 'pausaExtraTiro', 'intervaloMira'];
const CAMPOS_DESVIRAR = ['anguloLimite', 'tempoConfirmar', 'tempoSegurar', 'tempoAutomatico', 'penalidadeVida', 'alturaReposicao'];
const CAMPOS_HABILIDADE = ['nome', 'custo', 'duracao', 'recarga', 'efeito'];

export function validarFichas(f) {
  const erros = [];
  const exigir = (cond, msg) => { if (!cond) erros.push(msg); };
  const faltando = (obj, campos, onde) => {
    for (const c of campos) exigir(obj && obj[c] !== undefined, `${onde}: falta o campo "${c}"`);
  };

  for (const [id, v] of Object.entries(f.veiculos)) {
    const onde = `veículo "${id}"`;
    faltando(v, CAMPOS_VEICULO, onde);
    if (v.canhao) exigir(f.armas[v.canhao.arma], `${onde}: a arma "${v.canhao.arma}" não existe em data/armas`);
    if (v.rodas) exigir(Array.isArray(v.rodas.posicoesX) && v.rodas.posicoesX.length >= 1, `${onde}: rodas.posicoesX precisa ter pelo menos uma roda`);
    if (v.ia) faltando(v.ia, CAMPOS_IA, `${onde} (bloco ia)`);
    if (v.desvirar) faltando(v.desvirar, CAMPOS_DESVIRAR, `${onde} (bloco desvirar)`);
  }
  for (const [id, a] of Object.entries(f.armas)) faltando(a, CAMPOS_ARMA, `arma "${id}"`);

  for (const [id, s] of Object.entries(f.suportes)) {
    const onde = `suporte "${id}"`;
    faltando(s, ['nome', 'seguir', 'arma', 'mira', 'energia', 'habilidades', 'iaAutomatica', 'aparencia'], onde);
    exigir(f.armas[s.arma], `${onde}: a arma "${s.arma}" não existe em data/armas`);
    if (s.mira) faltando(s.mira, ['velocidadeMaxima', 'expoente', 'limiarAnalogico', 'suavidade'], `${onde} (bloco mira)`);
    for (const [nome, h] of Object.entries(s.habilidades || {})) {
      faltando(h, CAMPOS_HABILIDADE, `${onde}, habilidade "${nome}"`);
      exigir(f.controles.botoes[nome], `${onde}: a habilidade "${nome}" não tem botão em data/controles.js (botoes.${nome})`);
    }
  }

  for (const [id, m] of Object.entries(f.modos)) {
    (m.ondas || []).forEach((onda, i) => {
      for (const g of onda.inimigos || []) {
        const v = f.veiculos[g.tipo];
        exigir(v, `modo "${id}", onda ${i + 1}: o inimigo "${g.tipo}" não existe em data/veiculos`);
        if (v) exigir(v.ia, `modo "${id}", onda ${i + 1}: o veículo "${g.tipo}" não tem bloco "ia" (precisa para ser inimigo)`);
      }
    });
    exigir((m.ondas || []).length > 0, `modo "${id}": a lista "ondas" está vazia`);
  }

  if (f.audio) validarAudio(f, exigir, faltando);

  const p = f.partida;
  exigir(f.veiculos[p.tanque], `data/index.js, partida.tanque: "${p.tanque}" não existe em data/veiculos`);
  exigir(f.suportes[p.drone], `data/index.js, partida.drone: "${p.drone}" não existe em data/suportes`);
  exigir(f.mapas[p.mapa], `data/index.js, partida.mapa: "${p.mapa}" não existe em data/mapas`);
  exigir(f.modos[p.modo], `data/index.js, partida.modo: "${p.modo}" não existe em data/modos`);
  return erros;
}

// ---------------------------------------------------------------- áudio
function validarCamadas(camadas, onde, exigir, continuo) {
  exigir(Array.isArray(camadas) && camadas.length > 0, `${onde}: "camadas" precisa ser uma lista com pelo menos uma camada`);
  (camadas || []).forEach((c, i) => {
    const o = `${onde}, camada ${i + 1}`;
    exigir(c.tipo === 'onda' || c.tipo === 'ruido', `${o}: tipo "${c.tipo}" não existe (use 'onda' ou 'ruido')`);
    if (c.tipo === 'onda') exigir(ONDAS.includes(c.onda || 'sine'), `${o}: onda "${c.onda}" não existe (use ${ONDAS.join(', ')})`);
    if (c.filtro) exigir(FILTROS.includes(c.filtro.tipo || 'lowpass'), `${o}: filtro "${c.filtro.tipo}" não existe (use ${FILTROS.join(', ')})`);
    if (continuo) {
      exigir(typeof c.volumeMin === 'number' && typeof c.volumeMax === 'number', `${o}: som contínuo precisa de volumeMin e volumeMax`);
      if (c.tipo === 'onda') exigir(c.freqMin > 0 && c.freqMax > 0, `${o}: som contínuo precisa de freqMin e freqMax`);
      if (c.filtro) exigir(c.filtro.freqMin > 0 && c.filtro.freqMax > 0, `${o}: filtro de som contínuo precisa de freqMin e freqMax`);
    } else if (c.forma !== 'sustentada') {
      exigir(c.duracao > 0, `${o}: falta "duracao" (segundos, maior que 0)`);
    }
  });
}

function validarAudio(f, exigir, faltando) {
  const ef = f.audio.efeitos, mu = f.audio.musica, vo = f.audio.volumes;
  for (const [id, e] of Object.entries(ef)) validarCamadas(e.camadas, `som "${id}" (data/audio/efeitos.js)`, exigir, e.continuo);

  // Um id citado numa ficha precisa existir em data/audio/efeitos.js.
  const som = (id, onde, continuo) => {
    if (id === undefined || id === null || id === '') return;
    const e = ef[id];
    exigir(e, `${onde}: o som "${id}" não existe em data/audio/efeitos.js`);
    if (e && continuo !== undefined) {
      exigir(!!e.continuo === continuo, continuo
        ? `${onde}: o som "${id}" precisa ser contínuo (continuo: true)`
        : `${onde}: o som "${id}" é contínuo; aqui precisa ser um som curto`);
    }
  };
  for (const [id, a] of Object.entries(f.armas)) if (a.sons) for (const [k, v] of Object.entries(a.sons)) som(v, `arma "${id}", sons.${k}`, false);
  for (const [id, v] of Object.entries(f.veiculos)) if (v.sons) for (const [k, s] of Object.entries(v.sons)) som(s, `veículo "${id}", sons.${k}`, k === 'motor');
  for (const [id, s] of Object.entries(f.suportes)) {
    for (const [nome, h] of Object.entries(s.habilidades || {})) {
      if (h.sons) for (const [k, v] of Object.entries(h.sons)) som(v, `suporte "${id}", habilidade "${nome}", sons.${k}`, false);
    }
  }
  faltando(vo, ['musica', 'efeitos', 'master', 'maxVozes', 'maxVozesMusica', 'compressor', 'posicional', 'sonsInterface'], 'data/audio/volumes.js');
  for (const [k, v] of Object.entries(vo.sonsInterface || {})) som(v, `data/audio/volumes.js, sonsInterface.${k}`, false);

  const om = 'data/audio/musica.js';
  faltando(mu, ['bpm', 'passosPorCompasso', 'tonica', 'escala', 'progressao', 'transicao', 'instrumentos', 'camadas', 'niveis'], om);
  for (const [id, inst] of Object.entries(mu.instrumentos || {})) validarCamadas(inst.camadas, `${om}, instrumento "${id}"`, exigir, false);
  for (const [id, c] of Object.entries(mu.camadas || {})) {
    exigir(mu.instrumentos && mu.instrumentos[c.instrumento], `${om}, camada "${id}": o instrumento "${c.instrumento}" não existe em "instrumentos"`);
    exigir(typeof c.padrao === 'string' && /^[Xx.]+$/.test(c.padrao), `${om}, camada "${id}": o padrão só pode ter X, x e ponto`);
  }
  for (const [id, n] of Object.entries(mu.niveis || {})) {
    exigir(n.filtro > 0, `${om}, nível "${id}": falta "filtro" (Hz)`);
    for (const c of Object.keys(n.volumes || {})) exigir(mu.camadas && mu.camadas[c], `${om}, nível "${id}": a camada "${c}" não existe em "camadas"`);
  }
  for (const n of ['calmo', 'combate', 'tenso', 'pausa', 'fim']) exigir(mu.niveis && mu.niveis[n], `${om}: falta o nível "${n}" em "niveis"`);
}
