// ============================================================================
// BARRAS DE VIDA (v0.36.1): o que elas contam além do tamanho. Números e cores em data/ajustes.js, hud.vida.
//   Rastro     o que acabou de perder fica creme por um instante e depois encolhe
//   clarao     o chefe mudou de estágio: a barra clareia UMA vez e volta na cor nova
//   Paleta     cor pela vida (verde, amarelo, vermelho), com passagem suave; as cores ficam prontas
//   Assinatura diz se algo mudou desde o último desenho, comparando número por número (sem conta que
//              possa coincidir e sem criar nada por quadro)
// ============================================================================
export class Rastro {
  constructor(frac = 1) { this.frac = this.v = this.de = frac; this.espera = this.t = 0; this.encolhe = false; this.estagio = 0; this.clarao = 0; }
  atualizar(dt, frac, V) {
    if (frac >= this.v) { this.v = frac; this.espera = 0; this.encolhe = false; }       // cheio ou consertado: sem rastro
    else if (!this.encolhe) {
      if (this.v <= this.frac) this.espera = V.rastroEspera;                             // começou a perder agora
      this.espera -= dt;
      if (this.espera <= 0) { this.encolhe = true; this.de = this.v; this.t = 0; }
    } else {
      this.t += dt;
      const u = Math.min(1, this.t / V.rastroEncolhe);
      this.v = this.de + (frac - this.de) * u * u * (3 - 2 * u);
      if (u >= 1) { this.v = frac; this.encolhe = false; }
    }
    this.frac = frac;
    if (this.clarao > 0) this.clarao = Math.max(0, this.clarao - dt / V.claraoEstagio);
  }
  // Sobe rápido e desce devagar (0 a 1); a cor nova entra no ponto mais claro.
  get brilho() { const u = 1 - this.clarao; return this.clarao <= 0 ? 0 : u < 0.25 ? u * 4 : (1 - u) / 0.75; }
  get corNova() { return this.clarao < 0.75; }
}

const canais = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
export class Paleta {
  // cores: [{ acimaDe, cor }] da maior para a menor; passagem = quanto de vida leva a mudança, já abaixo do limite
  constructor(cores, passagem) {
    this.lista = [];
    for (let i = 0; i <= 200; i++) {
      const f = i / 200; let k = cores.findIndex((c) => f > c.acimaDe); if (k < 0) k = cores.length - 1;
      const u = k > 0 ? Math.min(1, (cores[k - 1].acimaDe - f) / passagem) : 1, a = canais(cores[Math.max(0, k - 1)].cor), b = canais(cores[k].cor);
      this.lista.push('#' + a.map((v, j) => Math.round(v + (b[j] - v) * u).toString(16).padStart(2, '0')).join(''));
    }
  }
  indice(frac) { return Math.round(Math.max(0, Math.min(1, frac)) * 200); }
  cor(frac) { return this.lista[this.indice(frac)]; }
}

export class Assinatura {
  constructor(n = 12) { this.v = new Float64Array(n); this.i = 0; this.versao = 0; this.mudou = false; }
  de(valor) { if (this.v[this.i] !== valor) { this.v[this.i] = valor; this.mudou = true; } this.i++; return this; }
  get fim() { if (this.mudou) this.versao++; this.i = 0; this.mudou = false; return this.versao; }
}
