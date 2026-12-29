// ============================================================================
// AJUDA AO JOGADOR 2 (v0.56.0) — números em data/ajuda-j2.js.
// ----------------------------------------------------------------------------
// MIRA: sem acertar há um tempo e com a mão fora do controle, o drone mira e atira sozinho, mais devagar. Analógico
// inclinado = mão no controle, sempre; o tiro conta quando é apertado. A mão volta a mandar no mesmo passo.
// PODERES: tanque com pouca vida e o conserto (ou o escudo) pronto: o botão pulsa; ninguém apertou, o drone usa.
// Com um jogador, na área de teste ou com a opção desligada, nada daqui roda.
// ============================================================================
import { FAISCA } from '../engine/particulas.js';
import { controlarDroneAutomatico } from './ia.js';

export class AjudaJ2 {
  constructor() { this.limpar(); this.conta = { mira: 0, tiros: 0, sozinho: 0, apertou: 0 }; }
  limpar() { this.semAcertar = 0; this.livre = 0; this.mirando = false; this.pede = null; this.espera = 0; this.tocouTiro = false; }

  ligada(p) { return p.droneManual && !p.treino && !!p.f.ajudaJ2 && p.opcaoHistoria('ajudaJ2') !== false; }
  acertou() { if (!this.mirando) this.semAcertar = 0; }   // um tiro do drone feriu alguém (partida.ferir)
  dano(p) { return this.ligada(p) ? p.f.ajudaJ2.danoRecebido : 1; }   // parte do dano que o tanque leva
  forca(p) { return this.mirando ? p.f.ajudaJ2.mira.forca : 1; }

  // Todo passo da luta com o Jogador 2, depois da mira dele. Devolve true se a ajuda está no comando do tiro.
  mirar(p, j2, dt) {
    if (!this.ligada(p)) { this.mirando = false; return false; }
    const M = p.f.ajudaJ2.mira, d = p.drone, apertou = j2.seg.atirar && !this.tocouTiro;
    this.tocouTiro = !!j2.seg.atirar;
    if (d.mexendo || apertou) {
      if (this.mirando) { this.mirando = false; this.semAcertar = 0; d.anguloAlvo = d.angulo; }
      this.livre = 0;
    } else this.livre += dt;
    if (!this.alguemPerto(p)) { this.mirando = false; this.semAcertar = 0; return false; }
    this.semAcertar += dt;
    if (!this.mirando && !(this.semAcertar >= M.semAcertar && this.livre >= M.maoLivre)) return false;
    this.mirando = true; this.conta.mira += dt;
    const antes = d.recarga;
    controlarDroneAutomatico(d, p.tanque, p.alvos, p.mapa.gravidade, p, false);
    if (d.recarga > antes) { d.recarga /= M.cadencia; this.conta.tiros++; }
    return true;
  }
  alguemPerto(p) {
    const a = p.drone.ficha.iaAutomatica.alcance;
    for (const e of p.alvos) if (e.vivo && Math.abs(e.x - p.drone.x) <= a) return true;
    return false;
  }

  // Poder pronto e pouca vida: pede ao Jogador 2 e, se ele não apertar, usa.
  poderes(p, dt) {
    const F = p.f.ajudaJ2 && p.f.ajudaJ2.poderes, d = p.drone, t = p.tanque;
    if (!this.ligada(p) || !t.vivo) { this.pede = null; return; }
    if (this.espera > 0) { this.espera -= dt; return; }
    const q = this.pede;
    if (q) {
      if (!d.podeUsar(q.nome) || t.vida >= t.vidaMax * F.vida) { this.pede = null; return; }
      q.t += dt;
      if (q.t < F.pulsa) return;
      this.pede = null; this.espera = F.descanso; this.conta.sozinho++;
      p.usarHabilidade(q.nome);
      return;
    }
    if (t.vida >= t.vidaMax * F.vida) return;
    for (const id of F.quais) {
      const nome = d.nomesHabilidades.find((n) => (d.ficha.habilidades[n].id || n) === id);
      if (!nome || !d.podeUsar(nome) || (id === 'escudo' && !this.alguemPerto(p) && !(t.danoRecente > 0))) continue;
      this.pede = { nome, id, t: 0 };
      this.explicar(p);
      return;
    }
  }
  // Só na primeira vez de todas: a Aurora diz o que é o botão pulando.
  explicar(p) {
    const pr = p.progresso;
    if (!pr || pr.dicaVista('ajuda-j2') || p.dicaChefe || p.hud.falando || p.hud.dicaTempo > 0) return;   // com outro quadro na tela, fica para a próxima vez
    p.dicaChefe = { texto: p.f.textos.ajudaJ2Dica, t: 0 };
    if (p.registro) p.registro.marcarDica('ajuda-j2');
  }
  // O Jogador 2 apertou (chamado antes de usar): se era o botão que pulsava, comemora.
  apertou(p, nome) {
    const F = p.f.ajudaJ2 && p.f.ajudaJ2.poderes;
    if (!this.pede || this.pede.nome !== nome || !p.drone.podeUsar(nome)) return;
    const d = p.drone, q = this.pede; this.pede = null; this.espera = F.descanso; this.conta.apertou++;
    this.brilho = { nome: q.nome, t: 0 };
    p.sons.tocar(F.som, d.x);
    p.particulas.anel(d.x, d.y, 2.6, F.cor);
    for (let k = 0; k < F.faiscas; k++) { const a = k / F.faiscas * 6.283, v = 5 + Math.random() * 4; p.particulas.emitir(d.x, d.y, Math.cos(a) * v, Math.sin(a) * v, 0.45, 0.12, k % 2 ? F.cor : '#ffffff', -6, FAISCA); }
  }
}
