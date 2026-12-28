// ============================================================================
// ELE OLHA PARA QUEM JOGA (v0.42.0): de vez em quando o robô na escotilha se vira, sorri e volta. Só desenho.
// Números em data/robo.js, "olhar". Também olha ao vencer uma onda e ao derrotar o chefe (olhar.festejar()).
// Nunca com pouca vida, com tiro inimigo perto, logo depois de um dano, com o tanque virado ou no começo da luta com o chefe.
// O sorteio é próprio: não mexe na ordem dos sorteios da partida.
// A arte lê v.olharRobo = { vira: 0..5, sorri }.
// ============================================================================
const PASSOS = 5, macio = (u) => u * u * (3 - 2 * u);

export class OlharRobo {
  constructor(cfg) { this.c = cfg; this.semente = (Date.now() ^ 0x5bd1e995) >>> 0 || 1; this.estado = { vira: 0, sorri: false }; this.zerar(); }
  sorteio() { let s = this.semente; s ^= s << 13; s ^= s >>> 17; s ^= s << 5; this.semente = s >>> 0; return this.semente / 4294967296; }
  zerar() { this.t = -1; this.falta = this.proximo(); this.vida = null; this.dano = 99; this.luta = 0; this.chefe = null; this.festa = 0; this.vezes = 0; this.por(0, false); }
  proximo() { const [a, b] = this.c.cada; return a + this.sorteio() * (b - a); }
  por(vira, sorri) { this.estado.vira = vira; this.estado.sorri = sorri; }
  get duracao() { return this.c.vira * 2 + this.c.fica; }
  festejar() { this.festa = 1.5; }   // tenta por um instante: pode haver um último tiro no ar

  // O momento permite tirar os olhos da luta?
  calmo(p, t) {
    const c = this.c;
    if (!t.vivo || t.vida < t.vidaMax * c.vidaMinima || this.dano < c.depoisDoDano || Math.abs(Math.atan2(Math.sin(t.angulo), Math.cos(t.angulo))) > 1) return false;
    if (this.chefe && this.chefe.vivo && this.luta < c.comecoDoChefe) return false;
    const q = p.projeteis, r = c.projetil * c.projetil;
    for (let i = 0; i < q.n; i++) if (q.ativo[i] && q.equipe[i] !== t.equipe) { const x = q.x[i] - t.x, y = q.y[i] - t.y; if (x * x + y * y < r) return false; }
    return true;
  }
  atualizar(p, dt) {
    const t = p.tanque;
    if (!t) return;
    t.olharRobo = this.estado;
    this.dano = this.vida !== null && t.vida < this.vida - 1e-6 ? 0 : this.dano + dt; this.vida = t.vida;
    if (p.chefe !== this.chefe) { this.chefe = p.chefe; this.luta = 0; } else if (!p.apres) this.luta += dt;
    if (this.t < 0) {
      this.falta -= dt; this.festa -= dt;
      if (this.falta > 0 && !(this.festa > 0)) return;
      if (!this.calmo(p, t)) return;
      this.t = 0; this.festa = 0; this.vezes++;
    } else if (this.dano === 0) this.t = Math.max(this.t, this.duracao - this.c.vira * (this.estado.vira / PASSOS));   // levou um tiro: volta já
    this.passo(dt);
    if (this.t < 0) this.falta = this.proximo();
  }
  // O movimento: vira, sorri, volta (cerca de 2 segundos).
  passo(dt) {
    this.t += dt;
    const c = this.c, u = Math.min(1, this.t / c.vira, (this.duracao - this.t) / c.vira);
    if (this.t >= this.duracao) { this.t = -1; this.por(0, false); return; }
    this.por(Math.round(macio(Math.max(0, u)) * PASSOS), u >= 0.8 && this.t > c.vira * 1.2 && this.t < this.duracao - c.vira * 0.9);
  }
  // Fora da partida (garagem): só o relógio.
  sozinho(dt) { if (this.t < 0) { if ((this.falta -= dt) > 0) return; this.t = 0; } this.passo(dt); if (this.t < 0) this.falta = this.proximo(); }
}
