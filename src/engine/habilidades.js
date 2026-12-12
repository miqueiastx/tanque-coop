// ============================================================================
// HABILIDADES genéricas de um veículo do jogador, em 3 encaixes:
//   lb, rb    -> recarga por tempo
//   especial  -> carregado pelo dano que os jogadores causam
// Cada encaixe aponta para um TIPO deste arquivo + parâmetros da ficha
// (ficha.habilidades). O motor não conhece nenhuma habilidade específica.
//
// O jogo fornece "acoes" (o que uma habilidade pode fazer no mundo):
//   arma(id), disparar(arma, x, y, vx, vy, mult, alvo, curva),
//   alvoNoCone(x, y, angulo, cone, alcance), chamarApoio(def, veiculo),
//   som(id, x), rastro(x, y, vx, vy, cor)
// ============================================================================
import { grausParaRad, limitar } from './matematica.js';

export const TIPOS_HABILIDADE = ['missil_teleguiado', 'impulso', 'apoio_aereo'];
export const ENCAIXES = ['lb', 'rb', 'especial'];

export class Habilidades {
  constructor(defs) {
    this.defs = defs || {};
    this.recargas = { lb: 0, rb: 0 };
    this.carga = 0;          // carga do especial (pontos de dano)
    this.impulso = null;     // impulso em andamento: { def, restante }
  }

  tem(enc) { return !!this.defs[enc]; }

  get cargaMaxima() { return this.defs.especial ? this.defs.especial.carga : 0; }
  get especialPronto() { return !!this.defs.especial && this.carga >= this.defs.especial.carga; }

  // 0 = acabou de usar; 1 = pronta.
  prontidao(enc) {
    const d = this.defs[enc];
    if (!d) return 0;
    if (enc === 'especial') return Math.min(1, this.carga / d.carga);
    return 1 - Math.max(0, this.recargas[enc]) / d.recarga;
  }

  podeUsar(enc) {
    const d = this.defs[enc];
    if (!d) return false;
    return enc === 'especial' ? this.carga >= d.carga : this.recargas[enc] <= 0;
  }

  // Adiciona carga ao especial. Retorna true quando ela acabou de encher.
  carregar(q) {
    const d = this.defs.especial;
    if (!d || q <= 0) return false;
    const antes = this.carga < d.carga;
    this.carga = Math.min(d.carga, this.carga + q);
    return antes && this.carga >= d.carga;
  }

  atualizar(dt) {
    if (this.recargas.lb > 0) this.recargas.lb -= dt;
    if (this.recargas.rb > 0) this.recargas.rb -= dt;
  }

  // Usa a habilidade do encaixe no veículo v. Retorna a definição usada ou null.
  usar(enc, v, acoes) {
    if (!this.podeUsar(enc)) return null;
    const d = this.defs[enc];
    if (enc === 'especial') this.carga = 0; else this.recargas[enc] = d.recarga;
    switch (d.tipo) {
      case 'missil_teleguiado': lancarMissil(v, d, acoes); break;
      case 'impulso':
        this.impulso = { def: d, restante: d.duracao };
        acoes.som(d.som, v.x);
        break;
      case 'apoio_aereo': acoes.chamarApoio(d, v); acoes.som(d.som, v.x); break;
    }
    return d;
  }

  // Impulso (nitro) em andamento: força na direção do casco, aplicada no centro
  // de massa (não faz o veículo empinar), com o giro limitado (não capota).
  atualizarImpulso(v, dt, acoes) {
    const imp = this.impulso;
    if (!imp) return false;
    imp.restante -= dt;
    if (imp.restante <= 0 || !v.vivo || !v.chassi) { this.impulso = null; return false; }
    const d = imp.def;
    const a = v.angulo, dir = v.direcao;
    const massa = v.chassi.getMass();
    v.empurrar(Math.cos(a) * dir * d.aceleracao * massa, Math.sin(a) * dir * d.aceleracao * massa);
    v.acelerar(dir);
    if (d.giroMaximo !== undefined) {
      const w = v.chassi.getAngularVelocity(), lim = grausParaRad(d.giroMaximo);
      if (Math.abs(w) > lim) v.chassi.setAngularVelocity(limitar(w, -lim, lim));
    }
    if (d.rastro) acoes.rastro(v.x - Math.cos(a) * dir * v.hw, v.y - Math.sin(a) * dir * v.hw,
      -Math.cos(a) * dir * 6, -Math.sin(a) * dir * 6, d.rastro);
    return true;
  }
}

// Míssil teleguiado: sai do cano e persegue o inimigo mais próximo dentro do
// cone à frente do cano (alcance em metros, cone em graus para cada lado).
// Sem alvo, segue reto na direção do cano.
function lancarMissil(v, d, acoes) {
  const arma = acoes.arma(d.arma);
  const p = v.pontaCano({ x: 0, y: 0 });
  const ang = v.anguloMundoCano();
  const alvo = acoes.alvoNoCone(p.x, p.y, ang, grausParaRad(d.cone), d.alcance);
  const mult = (v.ficha.canhao.multiplicadorDano || 1) * v.multDano;
  acoes.disparar(arma, p.x, p.y, Math.cos(ang) * arma.velocidade, Math.sin(ang) * arma.velocidade, mult,
    alvo, grausParaRad(d.curvaMaxima));
  acoes.som(d.som, v.x);                          // lançamento
  acoes.som(arma.sons && arma.sons.tiro, v.x);    // voo
}
