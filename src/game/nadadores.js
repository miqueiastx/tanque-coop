// ============================================================================
// INIMIGOS DO FUNDO DO MAR (v0.55.0; ia.tipo 'nadador'): a Mina flutuante e a Formiga-hélice. Vêm nadando até o jogador,
// acendem quando chegam perto, piscam e explodem. Todos os números estão na ficha (blocos "voador" e "bomba").
// O corpo é o Voador do Mosquito (src/engine/voador.js): sem física, não encosta em nada.
// ============================================================================
import { limitar } from '../engine/matematica.js';
import { multiplicador } from '../engine/modificadores.js';
import { BOLHA } from '../engine/particulas.js';
import '../engine/arte-nadador.js';   // o desenho deles

const ponta = { x: 0, y: 0 }, cauda = [-1.7, 0.08];

// Entra pela borda da frente (a direita) da tela, numa altura sorteada.
export function nascer(p, e) {
  const F = e.ficha.voador, q = e.dados;
  q.altura = F.altura[0] + Math.random() * (F.altura[1] - F.altura[0]);
  q.bolha = Math.random();
  e.y = p.alturaMaxima(e.x, e.hw) + q.altura;
}

const distancia = (e, t) => Math.hypot(Math.max(0, Math.abs(e.x - t.x) - t.hw), Math.max(0, Math.abs(e.y - t.y) - t.hh)) - e.hh;

export function controlarNadador(p, e, dt, jogando) {
  const F = e.ficha.voador, B = e.ficha.bomba, q = e.dados, t = p.tanque, piso = (x) => p.alturaMaxima(x, e.hw) + F.alturaSolo;
  if (e.desligado > 0) { p.apagao.segurarVoador(p, e, dt, piso(e.x), F.desligado); return; }
  const ritmo = e.mods.length ? multiplicador(e, 'ritmoMult') : 1, vel = F.velocidade * (e.mods.length ? multiplicador(e, 'velocidadeMult') : 1);
  if (q.entrou) q.idade += dt;
  const dx = t.x - e.x, lado = Math.sign(dx) || -1;

  // acesa: não volta atrás
  if (jogando && t.vivo && q.entrou && q.acesa === undefined && distancia(e, t) < F.acender) { q.acesa = 0; q.pisca = 0; q.luz = false; }
  if (q.acesa !== undefined) {
    q.acesa += dt * ritmo; q.pisca -= dt * ritmo;
    if (q.pisca <= 0) { q.luz = !q.luz; q.pisca = B.pisca[0] + (B.pisca[1] - B.pisca[0]) * Math.min(1, q.acesa / B.tempoAceso); if (q.luz) p.sons.tocar(e.ficha.sons.acende, e.x); }
    if (q.acesa >= B.tempoAceso && jogando) { q.sozinha = true; e.vida = 0; e.vivo = false; return; }
  }

  // o nado: vem para o jogador, cada uma na sua altura
  const anda = jogando ? vel * (q.entrou ? 1 : 2.4) * (q.acesa !== undefined ? F.segue : 1) : 0;
  if (jogando) q.altura += limitar(t.y - (p.alturaChao(e.x) + q.altura), -1, 1) * F.acompanha * vel * 0.55 * dt;
  const ty = Math.max(piso(e.x), p.alturaChao(e.x) + q.altura + F.ondula * Math.sin(q.idade * 2.1 + e.fase));
  const vx = Math.abs(dx) < 0.4 ? 0 : lado * anda, vy = limitar((ty - e.y) * F.suavidade, -vel, vel), k = 1 - Math.exp(-F.suavidade * 2 * dt);
  e.vx += (vx - e.vx) * k; e.vy += (vy - e.vy) * k;
  e.x += e.vx * dt; e.y = Math.max(piso(e.x) - 0.4, e.y + e.vy * dt);
  // duas juntas: a de trás abre espaço, sem pulo
  for (const o of p.inimigos) {
    if (o === e) break;
    if (!o.voador || !o.vivo) continue;
    const ox = e.x - o.x, oy = e.y - o.y, falta = F.espaco - Math.hypot(ox, oy);
    if (falta > 0) { const n = Math.hypot(ox, oy) || 1; e.x += ox / n * Math.min(falta, 3 * dt); q.altura += (oy / n || 0.5) * Math.min(falta, 3 * dt); }
  }
  q.altura = limitar(q.altura, F.alturaSolo, F.altura[1] + 2);
  e.x = limitar(e.x, p.mapa.terreno.paredeBorda + e.hw, p.voadores.fimDoMapa(p, e));
  if (F.giroMaximo > 5) e.apontar(t.x, t.y, dt); else e.direcao = -1;

  // bolhinhas
  q.bolha -= dt;
  if (q.bolha <= 0) {
    q.bolha = F.ondula ? 0.16 : 0.5;
    if (F.ondula) e.noMundo(cauda, ponta); else { ponta.x = e.x + (Math.random() - 0.5); ponta.y = e.y + 0.8; }
    p.particulas.emitir(ponta.x, ponta.y, -e.vx * 0.2, 0.3, 0.8 + Math.random() * 0.5, 0.06 + Math.random() * 0.08, '#ffffff', 1.5, BOLHA);
  }
}
