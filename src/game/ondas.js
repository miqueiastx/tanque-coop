// Controle do modo "ondas": lê a ficha do modo e decide quando surgem inimigos.
import { formatar } from '../engine/matematica.js';

export class ControleOndas {
  // direto: pula para a última onda, a do chefe (atalho do laboratório)
  constructor(modo, textos, direto) {
    this.modo = modo;
    this.textos = textos;
    this.totalOndas = modo.ondas.length;
    this.numero = direto ? this.totalOndas - 1 : 0;   // onda atual (0 = ainda não começou)
    this.fila = [];               // inimigos que ainda vão surgir nesta onda: { tipo, segue } (segue = sai logo atrás do anterior, v0.27.0)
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

  // Ajudantes chamados pelo chefe não contam para o andamento da onda.
  inimigoDerrotado(v) { if (this.estado === 'ativa' && !(v && v.dados.invocado)) this.derrotados++; }

  // Qual onda (da ficha) é a de número n. No modo sem fim, depois da lista:
  // repete a última onda sem chefe, e o chefe volta a cada "chefeACada" ondas extras.
  definicao(n) {
    const m = this.modo, total = this.totalOndas;
    if (n <= total) return m.ondas[n - 1];
    const extra = n - total;
    let comChefe = null, semChefe = null;
    for (let i = total - 1; i >= 0; i--) {
      if (m.ondas[i].chefe) { if (!comChefe) comChefe = m.ondas[i]; }
      else if (!semChefe) semChefe = m.ondas[i];
    }
    if (comChefe && m.chefeACada > 0 && extra % m.chefeACada === 0) return comChefe;
    return semChefe || comChefe;
  }

  // A próxima onda é de chefe? (para o aviso "Prepare-se: CHEFÃO!")
  get proximaEChefe() {
    if (this.numero >= this.totalOndas && !this.modo.modoSemFim) return false;
    return !!this.definicao(this.numero + 1).chefe;
  }

  // v0.49.3 (pedido do dono): quem avança depressa não espera. O ritmo segue o tanque: 0 = no passo das ondas; 1 = bem adiantado, ou já
  // no fim da pista. Adiantado, os inimigos e as ondas chegam mais juntos; ninguém deixa de vir e o limite de vivos é o mesmo.
  pressa(partida) {
    const r = this.modo.ritmo;
    if (!r || this.modo.modoSemFim || !partida.fracaoDaPista) return 0;
    const andou = partida.fracaoDaPista(r.lutaNoFim), n = Math.max(1, this.totalOndas - 1);
    const feito = (Math.max(0, this.numero - 1) + (this.estado === 'pausa' ? (this.numero ? 1 : 0) : this.derrotados / Math.max(1, this.totalNaOnda))) / n;
    return andou >= 1 ? 1 : Math.max(0, Math.min(1, (andou - feito - r.folga) / r.cheia));
  }

  iniciarProxima(partida) {
    const m = this.modo;
    this.numero++;
    const def = this.definicao(this.numero);
    const repeticoes = Math.max(0, this.numero - this.totalOndas);
    const cr = m.crescimentoPorRepeticao || { vida: 0, dano: 0 };
    this.multVida = (def.multiplicadorVida || 1) * (1 + repeticoes * cr.vida);
    this.multDano = (def.multiplicadorDano || 1) * (1 + repeticoes * cr.dano);
    this.fila.length = 0;
    this.chefe = def.chefe || null;
    if (def.chefe) this.fila.push({ chefe: def.chefe });
    else for (const grupo of def.inimigos) for (let k = 0; k < grupo.quantidade; k++) {
      // "grupo" (v0.27.0): a cada tantos, um bloco só, que o embaralhamento não separa
      if (grupo.grupo > 1 && k % grupo.grupo) this.fila[this.fila.length - 1].n++;
      else this.fila.push({ tipo: grupo.tipo, n: 1 });
    }
    // embaralha para misturar os tipos
    for (let i = this.fila.length - 1; i > 0; i--) {
      const j = (Math.random() * (i + 1)) | 0;
      const t = this.fila[i]; this.fila[i] = this.fila[j]; this.fila[j] = t;
    }
    this.fila = this.fila.flatMap((b) => (b.n > 1 ? Array.from({ length: b.n }, (_, k) => ({ tipo: b.tipo, segue: k > 0 })) : [b]));
    this.totalNaOnda = this.fila.length;
    this.descanso = def.descanso || 0;   // v0.56.1: no meio da onda, com a pista limpa, tantos segundos sem ninguém novo
    this.derrotados = 0;
    this.estado = 'ativa';
    this.timer = 0.5;
    // onda de chefão: quem avisa é a chegada dele (antes "ONDA 5" piscava por cima)
    if (!def.chefe) partida.mensagem(formatar(this.textos.onda, { n: this.numero }));
  }

  atualizar(dt, partida) {
    const m = this.modo;
    const r = m.ritmo, q = this.estado === 'ativa' && r && partida.inimigosVivos() > r.vivos ? 0 : this.pressa(partida);
    this.timer -= dt * (1 + (q ? q * Math.max(0, (this.estado === 'pausa' ? m.pausaEntreOndas / r.pausa : m.intervaloSurgimento / r.intervalo) - 1) : 0));
    if (q && this.estado === 'ativa' && this.fila.length && partida.inimigosVivos() === 0) this.timer = Math.min(this.timer, r.vazio);   // pista vazia: o próximo já vem
    if (this.estado === 'pausa') {
      if (this.timer <= 0) this.iniciarProxima(partida);
      return;
    }
    if (this.estado !== 'ativa') return;
    const vivos = partida.inimigosVivos();
    const gr = partida.f.ajustes.grupo;
    // v0.29.0: quem voa não ocupa lugar no chão (soma-se à onda) e tem o próprio limite (voador.maximoVivos);
    // com o ar cheio, passa a vez para o próximo de chão.
    const fi = (q) => partida.f.veiculos[q.tipo], voa = (q) => !!(q && !q.chefe && fi(q).voador), noAr = partida.voadores.vivos(partida);
    let i = 0;
    if (voa(this.fila[0]) && noAr >= fi(this.fila[0]).voador.maximoVivos) i = this.fila.findIndex((q) => !voa(q));
    const quem = this.fila[i];
    // v0.35.0: com "limiteTotal", maxSimultaneos conta todo mundo (também quem voa) e o grupo só começa a surgir se couber inteiro
    const junto = () => { let n = 1; while (this.fila[i + n] && this.fila[i + n].segue) n++; return n; };
    const cabe = () => (m.limiteTotal ? vivos + (quem.segue ? 1 : junto()) <= m.maxSimultaneos : voa(quem) || vivos - noAr < m.maxSimultaneos + (quem.segue ? gr.folga : 0));
    if (this.descanso > 0 && this.fila.length * 2 <= this.totalNaOnda) { if (!vivos) this.descanso -= dt; return; }
    if (quem && this.timer <= 0 && cabe()) {
      const prox = this.fila.splice(i, 1)[0];
      if (prox.chefe) partida.surgirChefe(prox.chefe, this.multVida, this.multDano);
      else partida.surgirInimigo(prox.tipo, this.multVida, this.multDano);
      this.timer = this.fila.length && this.fila[i] && this.fila[i].segue ? gr.intervalo : m.intervaloSurgimento;
    }
    // Conta de novo: quem acabou de surgir já está vivo.
    if (this.fila.length === 0 && partida.inimigosVivos() === 0) {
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
      if (partida.ondaVencida) partida.ondaVencida();   // módulos de fim de onda (Kit Remendo)
    }
  }
}
