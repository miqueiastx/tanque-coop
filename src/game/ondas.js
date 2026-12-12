// Controle do modo "ondas": lê a ficha do modo e decide quando surgem inimigos.
import { formatar } from '../engine/matematica.js';

export class ControleOndas {
  constructor(modo, textos) {
    this.modo = modo;
    this.textos = textos;
    this.numero = 0;
    this.fila = [];
    this.estado = 'pausa';
    this.timer = modo.pausaInicial;
    this.multVida = 1;
    this.multDano = 1;
  }

  iniciarProxima(partida) {
    const m = this.modo;
    this.numero++;
    const total = m.ondas.length;
    const def = m.ondas[Math.min(this.numero, total) - 1];
    const repeticoes = Math.max(0, this.numero - total);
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
      partida.mensagem(formatar(this.textos.ondaConcluida, { n: bonus }));
      if (this.numero >= m.ondas.length && m.aoTerminar === 'vitoria') {
        this.estado = 'fim';
        partida.vencer();
        return;
      }
      this.estado = 'pausa';
      this.timer = m.pausaEntreOndas;
    }
  }
}
