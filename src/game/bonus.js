// ============================================================================
// FASE BÔNUS "Defenda a Base" (v0.14.0) — controle do tempo e do surgimento dos
// inimigos. Substitui o controle de ondas (src/game/ondas.js) nesta partida e
// responde às mesmas perguntas que a partida e o HUD fazem a ele.
// Tudo (duração, etapas, limites, diamantes) vem da ficha de data/bonus/.
// ============================================================================
export class ControleBonus {
  // limite = máximo de inimigos vivos (já escolhido pelo perfil de qualidade).
  constructor(ficha, limite, pausaInicial = 2) {
    this.ficha = ficha;
    this.bonusModo = true;
    this.limite = limite;
    this.tempo = 0;                 // segundos de defesa (começa depois da pausa inicial)
    this.espera = pausaInicial;
    this.timer = 0;
    this.numero = 1;                // etapa atual (1..n)
    this.totalOndas = ficha.etapas.length;
    this.estado = 'ativa';
    this.derrotados = 0;            // inimigos destruídos (para a tela de resultado)
    this.fila = [];
    this.chefe = null;
    this.multVida = 1; this.multDano = 1;
    this.ultimaConcluida = 0; this.bonusUltima = 0;
  }

  get semFimAtivo() { return false; }
  get proximaEChefe() { return false; }
  get restantes() { return 0; }
  get falta() { return Math.max(0, this.ficha.duracao - this.tempo); }
  inimigoDerrotado(v) { if (!(v && v.dados.invocado)) this.derrotados++; }

  etapa() {
    const l = this.ficha.etapas;
    for (let i = 0; i < l.length; i++) if (this.tempo < l[i].ate) { this.numero = i + 1; return l[i]; }
    this.numero = l.length;
    return l[l.length - 1];
  }

  atualizar(dt, partida) {
    if (this.estado !== 'ativa') return;
    if (this.espera > 0) { this.espera -= dt; return; }
    this.tempo += dt;
    if (this.tempo >= this.ficha.duracao) { this.estado = 'fim'; partida.terminarBonus('tempo'); return; }
    const e = this.etapa();
    this.timer -= dt;
    if (this.timer <= 0 && partida.inimigosVivos() < this.limite) {
      // "grupo" inimigos de uma vez (enfileirados para a direita), sem passar do limite
      this.multVida = e.vida || 1; this.multDano = e.dano || 1;
      const n = Math.min(e.grupo || 1, this.limite - partida.inimigosVivos());
      for (let k = 0; k < n; k++) partida.surgirInimigo(e.inimigos[(Math.random() * e.inimigos.length) | 0], this.multVida, this.multDano, k * 7);
      this.timer = e.intervalo;
    }
  }
}
