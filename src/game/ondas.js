// Controle do modo "ondas": lê a ficha do modo e decide quando surgem inimigos.
import { formatar } from '../engine/matematica.js';

export class ControleOndas {
  constructor(modo, textos) {
    this.modo = modo;
    this.textos = textos;
    this.numero = 0;              // onda atual (0 = ainda não começou)
    this.totalOndas = modo.ondas.length;
    this.fila = [];               // inimigos que ainda vão surgir nesta onda
    this.totalNaOnda = 0;
    this.derrotados = 0;
    this.estado = 'pausa';        // 'pausa' (entre ondas) | 'ativa' | 'fim'
    this.timer = modo.pausaInicial;
    this.ultimaConcluida = 0;     // número da última onda vencida (para o aviso)
    this.bonusUltima = 0;
    this.multVida = 1;
    this.multDano = 1;
  }

  // Passou da lista de ondas no modo sem fim?
  get semFimAtivo() { return this.modo.modoSemFim && this.numero > this.totalOndas; }
  get restantes() { return Math.max(0, this.totalNaOnda - this.derrotados); }

  inimigoDerrotado() { if (this.estado === 'ativa') this.derrotados++; }

  iniciarProxima(partida) {
    const m = this.modo;
    this.numero++;
    const def = m.ondas[Math.min(this.numero, this.totalOndas) - 1];
    const repeticoes = Math.max(0, this.numero - this.totalOndas);
    const cr = m.crescimentoPorRepeticao || { vida: 0, dano: 0 };
    this.multVida = (def.multiplicadorVida || 1) * (1 + repeticoes * cr.vida);
    this.multDano = (def.multiplicadorDano || 1) * (1 + repeticoes * cr.dano);
    this.fila.length = 0;
    for (const grupo of def.inimigos) for (let k = 0; k < grupo.quantidade; k++) this.fila.push(grupo.tipo);
    // embaralha para misturar os tipos
    for (let i = this.fila.length - 1; i > 0; i--) {
      const j = (Math.random() * (i + 1)) | 0;
      const t = this.fila[i]; this.fila[i] = this.fila[j]; this.fila[j] = t;
    }
    this.totalNaOnda = this.fila.length;
    this.derrotados = 0;
    this.estado = 'ativa';
    this.timer = 0.5;
    partida.mensagem(formatar(this.textos.onda, { n: this.numero }));
  }

  atualizar(dt, partida) {
    const m = this.modo;
    this.timer -= dt;
    if (this.estado === 'pausa') {
      if (this.timer <= 0) this.iniciarProxima(partida);
      return;
    }
    if (this.estado !== 'ativa') return;
    const vivos = partida.inimigosVivos();
    if (this.fila.length > 0 && vivos < m.maxSimultaneos && this.timer <= 0) {
      partida.surgirInimigo(this.fila.shift(), this.multVida, this.multDano);
      this.timer = m.intervaloSurgimento;
    }
    if (this.fila.length === 0 && vivos === 0) {
      const bonus = m.bonusPorOnda * this.numero;
      partida.pontos += bonus;
      this.ultimaConcluida = this.numero;
      this.bonusUltima = bonus;
      if (this.numero >= this.totalOndas && !m.modoSemFim) {
        this.estado = 'fim';
        partida.vencer();
        return;
      }
      this.estado = 'pausa';
      this.timer = m.pausaEntreOndas;
      if (partida.sons) partida.sons.interface('ondaCompleta');
    }
  }
}
