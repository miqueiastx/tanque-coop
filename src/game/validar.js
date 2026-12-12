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

  const p = f.partida;
  exigir(f.veiculos[p.tanque], `data/index.js, partida.tanque: "${p.tanque}" não existe em data/veiculos`);
  exigir(f.suportes[p.drone], `data/index.js, partida.drone: "${p.drone}" não existe em data/suportes`);
  exigir(f.mapas[p.mapa], `data/index.js, partida.mapa: "${p.mapa}" não existe em data/mapas`);
  exigir(f.modos[p.modo], `data/index.js, partida.modo: "${p.modo}" não existe em data/modos`);
  return erros;
}
