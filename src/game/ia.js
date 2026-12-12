// IA simples: inimigos e piloto automático do drone. Parâmetros vêm das fichas.
import { grausParaRad, aleatorioEntre } from '../engine/matematica.js';

const tmp = { x: 0, y: 0 };

// Ângulo de tiro (arco baixo) para acertar um ponto a (dx, dy) com velocidade v e gravidade g.
export function anguloBalistico(dx, dy, v, g) {
  if (g <= 0.0001) return Math.atan2(dy, dx);
  const adx = Math.abs(dx);
  const v2 = v * v;
  const disc = v2 * v2 - g * (g * adx * adx + 2 * dy * v2);
  const elev = disc < 0 ? Math.PI / 4 : Math.atan2(v2 - Math.sqrt(disc), g * adx);
  return dx >= 0 ? elev : Math.PI - elev;
}

export function controlarInimigo(e, alvo, dt, gravidade, partida) {
  const ia = e.ficha.ia;
  const d = e.dados;
  if (d.atrasoTiro === undefined) { d.atrasoTiro = ia.atrasoPrimeiroTiro; d.tempoMira = 0; }

  if (e.podeDesvirar) e.desvirar(partida.terreno.alturaEm(e.x));

  const dx = alvo.x - e.x;
  const dist = Math.abs(dx);
  let mover = 0;
  if (dist > ia.distanciaPreferida) mover = Math.sign(dx);
  else if (dist < ia.distanciaMinima) mover = -Math.sign(dx);
  e.acelerar(mover);

  d.tempoMira -= dt;
  if (d.tempoMira <= 0) {
    d.tempoMira = ia.intervaloMira;
    e.pontaCano(tmp);
    const g = gravidade * e.arma.gravidadeMult;
    const a = anguloBalistico(alvo.x - tmp.x, alvo.y - tmp.y, e.arma.velocidade, g);
    e.mirarAngulo(a + grausParaRad(aleatorioEntre(-ia.imprecisao, ia.imprecisao)));
  }

  d.atrasoTiro -= dt;
  if (dist <= ia.alcance && d.atrasoTiro <= 0 && e.pronto()) {
    partida.atirarVeiculo(e);
    d.atrasoTiro = Math.random() * ia.pausaExtraTiro;
  }
}

// Drone sozinho: mira no inimigo mais próximo, atira e usa escudo se o tanque apanhar muito.
export function controlarDroneAutomatico(drone, tanque, inimigos, gravidade, partida) {
  const ia = drone.ficha.iaAutomatica;
  let melhor = null, melhorD = Infinity;
  for (let i = 0; i < inimigos.length; i++) {
    const e = inimigos[i];
    if (!e.vivo) continue;
    const dd = Math.abs(e.x - drone.x);
    if (dd < melhorD) { melhorD = dd; melhor = e; }
  }
  if (melhor && melhorD <= ia.alcance) {
    const g = gravidade * drone.arma.gravidadeMult;
    const a = anguloBalistico(melhor.x - drone.x, melhor.y - drone.y, drone.arma.velocidade, g);
    drone.mirarAngulo(a + grausParaRad(aleatorioEntre(-ia.imprecisao, ia.imprecisao)));
    if (drone.pronto()) partida.atirarDrone();
  }
  if (tanque.danoRecente >= ia.danoParaEscudo && drone.podeUsar('escudo')) {
    partida.usarHabilidade('escudo');
  }
}
