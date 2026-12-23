// IA simples: inimigos e piloto automático do drone. Parâmetros vêm das fichas.
import { grausParaRad, aleatorioEntre, anguloBalistico } from '../engine/matematica.js';
export { anguloBalistico };

const tmp = { x: 0, y: 0 };


export function controlarInimigo(e, alvo, dt, gravidade, partida) {
  const ia = e.ficha.ia;
  const d = e.dados;
  if (d.atrasoTiro === undefined) { d.atrasoTiro = ia.atrasoPrimeiroTiro; d.tempoMira = 0; }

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
// usarHabilidades = false: só segue, mira e atira (modo solo: o Jogador 1 aciona as habilidades).
export function controlarDroneAutomatico(drone, tanque, inimigos, gravidade, partida, usarHabilidades = true) {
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
    drone.pivoArma(tmp);   // a mira parte de onde a arma gira (v0.18.2)
    const a = anguloBalistico(melhor.x - tmp.x, melhor.y - tmp.y, drone.arma.velocidade, g);
    drone.mirarAngulo(a + grausParaRad(aleatorioEntre(-ia.imprecisao, ia.imprecisao)));
    if (drone.pronto()) partida.atirarDrone();
  }
  // v0.11.0: o escudo pode estar em qualquer botão (A, B ou X): procura a peça que protege.
  if (usarHabilidades && tanque.danoRecente >= ia.danoParaEscudo) {
    for (let i = 0; i < drone.nomesHabilidades.length; i++) {
      const nome = drone.nomesHabilidades[i], h = drone.ficha.habilidades[nome];
      if (h.efeito && h.efeito.danoRecebidoMult < 1 && drone.podeUsar(nome)) { partida.usarHabilidade(nome); break; }
    }
  }
}
