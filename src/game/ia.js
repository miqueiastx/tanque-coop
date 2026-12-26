// IA simples: inimigos e piloto automático do drone. Parâmetros vêm das fichas.
import { grausParaRad, aleatorioEntre, anguloBalistico } from '../engine/matematica.js';
export { anguloBalistico };

const tmp = { x: 0, y: 0 };

// FILA: cada inimigo de chão enxerga os vizinhos e guarda distância (data/ajustes.js, "fila").
// mover = o que ele queria fazer (-1, 0, 1). Devolve o que ele pode fazer sem encostar em ninguém.
//   - não anda para cima do vizinho que está no caminho (freia antes, conforme a velocidade);
//   - se já estão colados, quem está mais longe do alvo abre espaço.
// v0.27.0: quem passa pelos outros (ficha.passaPorInimigos) só faz fila com quem também passa.
function respeitarFila(e, alvo, mover, partida) {
  const cfg = partida.f.ajustes.fila;
  if (!cfg) return mover;
  const L = partida.inimigos, longe = Math.abs(alvo.x - e.x);
  let abrir = 0, apertado = Infinity;
  for (let i = 0; i < L.length; i++) {
    const o = L[i];
    if (o === e || !o.vivo || !o.chassi || o.chefe || o.voador || !o.ficha.passaPorInimigos !== !e.ficha.passaPorInimigos) continue;
    const dx = o.x - e.x, lado = dx === 0 ? (e.x > alvo.x ? -1 : 1) : Math.sign(dx);
    const vao = Math.abs(dx) - e.hw - o.hw;
    if (vao > cfg.folga * 4) continue;
    if (mover === lado && vao < cfg.folga + Math.max(0, (e.vx - o.vx) * lado) * cfg.freio) mover = 0;
    if (vao < cfg.folga * cfg.colado && vao < apertado && longe >= Math.abs(alvo.x - o.x)) { apertado = vao; abrir = -lado; }
  }
  return abrir || mover;
}

// INIMIGO-BOMBA (ia.tipo 'bomba', v0.27.0): corre até o alvo, acende, freia, pisca cada vez mais rápido e
// explode sozinho. Também acende se capotar ou ficar presa. Números na ficha ("ia" e "bomba"); a explosão e os
// pontos são da partida (explodirBomba).
function controlarBomba(e, alvo, dt, partida) {
  const ia = e.ficha.ia, b = e.ficha.bomba, d = e.dados;
  // Só o jogador fere um inimigo: a vida caiu = tiro, mina, habilidade ou outra formiga destruída (v0.27.1).
  d.golpe = e.vida < (d.vidaAntes ?? e.vidaMax) ? b.tiroRecente : (d.golpe || 0) - dt;
  d.vidaAntes = e.vida;
  const golpe = d.golpe > 0, virada = e.capotado || e.precisaDesvirar;
  d.viradaTiro = virada && (d.viradaTiro || golpe);   // levou o tiro pouco antes de virar, ou já virada
  if (d.acesa === undefined) {
    const dx = alvo.x - e.x;
    if (dx * e.direcao < -1) e.virar();   // olha sempre para onde corre
    e.acelerar(respeitarFila(e, alvo, Math.sign(dx), partida));
    if (d.presaX === undefined || Math.abs(e.x - d.presaX) > ia.presa.distancia) { d.presaX = e.x; d.presaTempo = 0; d.presaTiro = false; }
    d.presaTiro = d.presaTiro || golpe;
    d.presaTempo += dt;
    const presa = d.presaTempo >= ia.presa.tempo;
    if (Math.abs(dx) - alvo.hw >= ia.distanciaAcender && !presa && !e.precisaDesvirar) return;
    d.caiu = presa || virada;
    d.porTiro = (presa && d.presaTiro) || d.viradaTiro;   // o tiro a prendeu ou virou: vale como destruída
    d.acesa = b.tempoAceso; d.luz = false; d.pisca = 0;
  }
  if (d.caiu && golpe) d.porTiro = true;
  e.acelerar(0);
  d.acesa -= dt; d.pisca -= dt;
  if (d.pisca <= 0) {
    d.luz = !d.luz;
    d.pisca = b.pisca[1] + (b.pisca[0] - b.pisca[1]) * Math.max(0, d.acesa / b.tempoAceso);
    if (d.luz) partida.sons.tocar(e.ficha.sons && e.ficha.sons.acende, e.x);
  }
  if (d.acesa <= 0) { d.sozinha = !d.porTiro; e.vida = 0; e.vivo = false; }
}

export function controlarInimigo(e, alvo, dt, gravidade, partida) {
  const ia = e.ficha.ia;
  if (ia.tipo === 'bomba') { controlarBomba(e, alvo, dt, partida); return; }
  const d = e.dados;
  if (d.atrasoTiro === undefined) { d.atrasoTiro = ia.atrasoPrimeiroTiro; d.tempoMira = 0; }

  const dx = alvo.x - e.x;
  const dist = Math.abs(dx);
  let mover = 0;
  if (dist > ia.distanciaPreferida) mover = Math.sign(dx);
  else if (dist < ia.distanciaMinima) mover = -Math.sign(dx);
  const pode = respeitarFila(e, alvo, mover, partida);
  const naFila = mover !== 0 && pode !== mover;   // queria chegar perto, mas tem alguém na frente
  e.acelerar(pode);

  d.tempoMira -= dt;
  if (d.tempoMira <= 0) {
    d.tempoMira = ia.intervaloMira;
    e.pontaCano(tmp);
    const g = gravidade * e.arma.gravidadeMult;
    const a = anguloBalistico(alvo.x - tmp.x, alvo.y - tmp.y, e.arma.velocidade, g);
    e.mirarAngulo(a + grausParaRad(aleatorioEntre(-ia.imprecisao, ia.imprecisao)));
  }

  d.atrasoTiro -= dt;
  // Preso na fila: atira de mais longe, em arco, por cima de quem está na frente.
  const alcance = naFila ? ia.alcance * partida.f.ajustes.fila.alcance : ia.alcance;
  if (dist <= alcance && d.atrasoTiro <= 0 && e.pronto()) {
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
