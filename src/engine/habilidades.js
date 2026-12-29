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
//   som(id, x), rastro(x, y, vx, vy, cor),
//   efeitoImpulso(veiculo, def, dir, k, comecou)  (chama, linhas de velocidade, câmera)
//   soltarMina(veiculo, def), contatoInvestida(veiculo, def, atingidos)  (v0.6.0)
//   gravidade, protecao(veiculo, def), quedaMola(veiculo, def, velocidadeQueda)  (v0.11.2)
//   soco(veiculo, def), chuvaMisseis(veiculo, def), tetoPulo(veiculo, def)  (v0.13.0)
// E o estado do controle de quem usa: op = { eixoX } (analógico esquerdo, -1..1).
// ============================================================================
import { multPoderes } from './melhorias.js';
import { grausParaRad, limitar, normalizarAngulo } from './matematica.js';

export const TIPOS_HABILIDADE = ['missil_teleguiado', 'impulso', 'apoio_aereo', 'mina', 'investida', 'leque', 'mola', 'protecao',
  'soco', 'pulo_jato', 'chuva_misseis',   // v0.13.0: Robô Titã
  'bomba_papo', 'arrancada', 'mergulho', 'torpedo'];   // v0.54.0: Pelicano (src/game/pelicano.js)
export const ENCAIXES = ['lb', 'rb', 'especial'];

export class Habilidades {
  constructor(defs) {
    this.defs = defs || {};
    this.recargas = { lb: 0, rb: 0 };
    this.carga = 0;          // carga do especial (pontos de dano)
    this.impulso = null;     // impulso em andamento: { def, restante }
    // mísseis/foguetes ainda por sair, UM POR ENCAIXE (v0.11.0: Míssil no LB e Foguetes no RB
    // saem juntos sem um cortar o outro): { def, restantes, timer, i }
    this.salvas = { lb: null, rb: null };
    this.aoPronta = null;    // (enc) => ... chamado quando LB/RB acabam de recarregar (sinais dos módulos)
    this.investida = null;   // investida em andamento: { def, dir, restante, atingidos }
    this.mola = null;        // pulo da mola em andamento: { def, t, queda } (v0.11.2)
    this.pulo = null;        // Pulo a Jato em andamento: { def, t, queda, empuxo } (v0.13.0)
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
    for (const enc of ['lb', 'rb']) {
      if (!(this.recargas[enc] > 0)) continue;
      this.recargas[enc] -= dt;
      if (this.recargas[enc] <= 0 && this.aoPronta) this.aoPronta(enc);
    }
  }

  // Usa a habilidade do encaixe no veículo v. Retorna a definição usada ou null.
  // op.eixoX: analógico esquerdo na hora do acionamento (o nitro segue esse lado).
  usar(enc, v, acoes, op) {
    if (!this.podeUsar(enc)) return null;
    const d = this.defs[enc];
    if (enc === 'especial') this.carga = 0; else this.recargas[enc] = d.recarga;
    switch (d.tipo) {
      case 'missil_teleguiado':
        lancarMissil(v, d, acoes);
        // Vários mísseis por acionamento (quantidade), um a cada "intervalo" segundos.
        this.salvas[enc] = (d.quantidade || 1) > 1 ? { def: d, restantes: d.quantidade - 1, timer: d.intervalo || 0.2 } : null;
        break;
      case 'impulso': this.comecarImpulso(v, d, acoes, op); break;
      case 'apoio_aereo': acoes.chamarApoio(d, v); acoes.som(d.som, v.x); break;
      case 'mina': acoes.soltarMina(v, d); acoes.som(d.som, v.x); break;
      case 'investida': this.comecarInvestida(v, d, acoes); break;
      case 'mola': this.comecarMola(v, d, acoes, op); break;
      // Proteção (Guarda-chuva de Aço): um efeito temporário no próprio tanque
      // (campos duracao, efeito, visual — os mesmos do Escudo do drone).
      case 'protecao': acoes.protecao(v, d); acoes.som(d.som, v.x); break;
      // v0.13.0 (Robô Titã): o punho e a chuva ficam com o jogo (src/game/efeitos-ativos.js)
      case 'soco': acoes.soco(v, d); acoes.som(d.som, v.x); break;
      case 'chuva_misseis': acoes.chuvaMisseis(v, d); acoes.som(d.som, v.x); break;
      case 'pulo_jato': this.comecarPulo(v, d, acoes); break;
      case 'bomba_papo': case 'torpedo': case 'arrancada': case 'mergulho': acoes.pelicano(v, d); acoes.som(d.som, v.x); break;
      case 'leque':
        // Foguetes em leque: o primeiro sai já; os outros, um a cada "intervalo".
        lancarFoguete(v, d, 0, acoes);
        this.salvas[enc] = d.quantidade > 1 ? { def: d, restantes: d.quantidade - 1, timer: d.intervalo || 0, i: 1 } : null;
        if (this.salvas[enc] && !(d.intervalo > 0)) this.atualizarSalva(v, 0, acoes);
        break;
    }
    return d;
  }

  // Salvas em andamento, uma por encaixe (cada míssil procura o alvo de novo ao sair).
  atualizarSalva(v, dt, acoes) {
    for (const enc of ['lb', 'rb']) {
      const sv = this.salvas[enc];
      if (!sv) continue;
      if (!v.vivo || !v.chassi) { this.salvas[enc] = null; continue; }
      sv.timer -= dt;
      while (sv.timer <= 0 && sv.restantes > 0) {
        if (sv.def.tipo === 'leque') { lancarFoguete(v, sv.def, sv.i++, acoes); sv.timer += sv.def.intervalo || 0; }
        else { lancarMissil(v, sv.def, acoes); sv.timer += sv.def.intervalo || 0.2; }
        sv.restantes--;
      }
      if (sv.restantes <= 0) this.salvas[enc] = null;
    }
    this.contarPontas(v);
  }

  // v0.28.0: peça com "ombro" (salva do Titã): quantas pontas do lançador estão fora (o desenho lê
  // v.dados.pontasFora). Somem uma a uma e voltam uma a uma durante a recarga.
  contarPontas(v) {
    let n = 0;
    for (const enc of ['lb', 'rb']) {
      const d = this.defs[enc];
      if (!d || !d.ombro || !(this.recargas[enc] > 0)) continue;
      const q = d.quantidade || 1, sv = this.salvas[enc];
      n += sv ? q - sv.restantes : Math.ceil(q * Math.min(1, this.recargas[enc] / (d.recarga * 0.9)));
    }
    if (n || v.dados.pontasFora) v.dados.pontasFora = n;
  }

  // Impulso (nitro). Lado: o do analógico esquerdo na hora (|eixoX| >= limiarDirecao);
  // neutro = para a frente do veículo. Começa com um tranco (impulsoInicial, m/s),
  // empurra por "duracao" segundos com o limite de velocidade das rodas multiplicado
  // por multVelocidade (sem isso o próprio motor freava o tanque na velocidade normal)
  // e depois volta ao limite normal aos poucos em "retorno" segundos.
  comecarImpulso(v, d, acoes, op) {
    if (!v.chassi) return;
    const eixo = op && op.eixoX ? op.eixoX : 0;
    const dir = Math.abs(eixo) >= (d.limiarDirecao === undefined ? 0.3 : d.limiarDirecao) ? Math.sign(eixo) : v.direcao;
    const massa = massaTotal(v);
    v.aplicarImpulso(dir * (d.impulsoInicial || 0) * massa, (d.vertical || 0) * massa);
    this.impulso = { def: d, dir, restante: d.duracao, retorno: d.retorno || 0 };
    acoes.som(d.som, v.x);
    if (acoes.efeitoImpulso) acoes.efeitoImpulso(v, d, dir, 1, true);
  }

  // Chamado a cada passo depois do controle do jogador (mover = analógico, -1..1).
  atualizarImpulso(v, dt, acoes, mover = 0) {
    const imp = this.impulso;
    if (!imp) return false;
    if (!v.vivo || !v.chassi) { this.impulso = null; return false; }
    const d = imp.def, dir = imp.dir, mult = d.multVelocidade || 1;
    if (imp.restante > 0) {
      imp.restante -= dt;
      // Força ao longo do casco no lado escolhido, até a velocidade máxima da ficha.
      const a = v.angulo, ca = Math.cos(a), massa = massaTotal(v);
      const sentido = ca >= 0 ? dir : -dir;
      if (!d.velocidadeMaxima || v.vx * dir < d.velocidadeMaxima) {
        v.empurrar(ca * sentido * d.aceleracao * massa, Math.sin(a) * sentido * d.aceleracao * massa);
      }
      v.acelerar(dir * mult);
      if (d.rastro) acoes.rastro(v.x - dir * v.hw, v.y, -dir * 6, 0, d.rastro);
      if (acoes.efeitoImpulso) acoes.efeitoImpulso(v, d, dir, 1, false);
    } else if (imp.retorno > 0) {
      // Volta suave: o limite de velocidade desce de "mult" até 1. Só vale enquanto o
      // jogador segue no mesmo lado (soltar ou inverter freia como sempre).
      imp.retorno -= dt;
      const k = Math.max(0, imp.retorno / (d.retorno || 1));
      if (mover * dir > 0) v.acelerar(mover * (1 + (mult - 1) * k));
      if (acoes.efeitoImpulso) acoes.efeitoImpulso(v, d, dir, k, false);
    } else { this.impulso = null; return false; }
    if (d.giroMaximo !== undefined) {
      const w = v.chassi.getAngularVelocity(), lim = grausParaRad(d.giroMaximo);
      if (Math.abs(w) > lim) v.chassi.setAngularVelocity(limitar(w, -lim, lim));
    }
    return true;
  }
}

// Investida: arrancada curta para a FRENTE do veículo. Durante "duracao" s,
// empurra ao longo do casco (aceleracao, até velocidadeMaxima) e, a cada passo,
// pede ao jogo para conferir o contato com inimigos (cada um leva dano e
// empurrão uma vez só por investida). giroMaximo segura o casco para ele não
// capotar com a pancada; estabilizar (0 a 1) puxa o casco de volta para o nível.
Habilidades.prototype.comecarInvestida = function (v, d, acoes) {
  if (!v.chassi) return;
  const dir = v.direcao, massa = massaTotal(v);
  v.aplicarImpulso(dir * (d.impulsoInicial || 0) * massa, 0);
  this.investida = { def: d, dir, restante: d.duracao, atingidos: [] };
  acoes.som(d.som, v.x);
  if (acoes.efeitoImpulso && d.visual) acoes.efeitoImpulso(v, d, dir, 1, true);
};

Habilidades.prototype.atualizarInvestida = function (v, dt, acoes) {
  const inv = this.investida;
  if (!inv) return false;
  if (!v.vivo || !v.chassi) { this.investida = null; return false; }
  const d = inv.def, dir = inv.dir, a = v.angulo, ca = Math.cos(a), massa = massaTotal(v);
  inv.restante -= dt;
  if (!d.velocidadeMaxima || v.vx * dir < d.velocidadeMaxima) {
    const sentido = ca >= 0 ? dir : -dir;
    v.empurrar(ca * sentido * d.aceleracao * massa, Math.sin(a) * sentido * d.aceleracao * massa);
  }
  v.acelerar(dir * (d.multVelocidade || 1));
  acoes.contatoInvestida(v, d, inv.atingidos);
  if (acoes.efeitoImpulso && d.visual) acoes.efeitoImpulso(v, d, dir, 1, false);
  segurarGiro(v, d);
  if (inv.restante <= 0) { this.investida = null; return false; }
  return true;
};

// Mola (v0.11.2): pulo para cima (altura em metros) com um empurrãozinho para o lado do
// analógico (avanco, m/s). No ar, o giro do casco fica preso (giroMaximo, estabilizar), como
// na investida, para o tanque não capotar. Ao tocar o chão (depois de "armar" s), avisa o
// jogo (quedaMola), que machuca e empurra quem estiver perto. Sem pousar em "tempoMaximo" s, acaba.
Habilidades.prototype.comecarMola = function (v, d, acoes, op) {
  if (!v.chassi) return;
  const eixo = op && op.eixoX ? op.eixoX : 0, massa = massaTotal(v);
  const sobe = Math.sqrt(2 * acoes.gravidade * d.altura) - Math.max(0, v.chassi.getLinearVelocity().y);
  v.aplicarImpulso(eixo * (d.avanco || 0) * massa, Math.max(0, sobe) * massa);
  this.mola = { def: d, t: 0, queda: 0 };
  acoes.som(d.som, v.x);
};

Habilidades.prototype.atualizarMola = function (v, dt, acoes) {
  const m = this.mola;
  if (!m) return false;
  if (!v.vivo || !v.chassi) { this.mola = null; return false; }
  const d = m.def;
  m.t += dt;
  m.queda = Math.max(m.queda, -v.chassi.getLinearVelocity().y);
  segurarGiro(v, d);
  if (m.t >= (d.armar || 0.25) && tocandoAlgo(v)) { this.mola = null; acoes.quedaMola(v, d, m.queda); return false; }
  if (m.t >= (d.tempoMaximo || 3)) { this.mola = null; return false; }
  return true;
};

// Pulo a Jato (v0.13.0): salto para cima (altura, m) e, por "empuxo" s, os propulsores seguem
// empurrando. No AR o analógico esquerdo leva para os lados (controle m/s², até velocidadeAr m/s).
// Nunca passa de acoes.tetoPulo(v, d) (altura máxima acima do chão, teto da fase e topo da tela):
// lá em cima a subida é cortada. O giro fica preso como na Mola. Ao pousar (depois de "armar"
// s), avisa o jogo (quedaMola: impacto pequeno). v.dados.jato > 0 = propulsores acesos (desenho).
Habilidades.prototype.comecarPulo = function (v, d, acoes) {
  if (!v.chassi) return;
  const massa = massaTotal(v);
  const sobe = Math.sqrt(2 * acoes.gravidade * d.altura) - Math.max(0, v.chassi.getLinearVelocity().y);
  v.aplicarImpulso(0, Math.max(0, sobe) * massa);
  this.pulo = { def: d, t: 0, queda: 0 };
  v.dados.jato = 0.35 + (d.empuxo || 0);
  v.dados.noAr = true;
  acoes.som(d.som, v.x);
};

Habilidades.prototype.atualizarPulo = function (v, dt, acoes, mover = 0) {
  const m = this.pulo;
  if (!m) return false;
  if (!v.vivo || !v.chassi) { this.pulo = null; v.dados.noAr = false; return false; }
  const d = m.def, massa = massaTotal(v), vel = v.chassi.getLinearVelocity();
  m.t += dt;
  if (v.dados.jato > 0) v.dados.jato -= dt;
  // empuxo: enquanto dura, cancela a gravidade (sobe mais e mais devagar)
  if (m.t < (d.empuxo || 0)) v.empurrar(0, acoes.gravidade * massa);
  // controle no ar: puxa a velocidade lateral para mover * velocidadeAr
  const alvo = mover * (d.velocidadeAr || 0), dv = alvo - vel.x;
  if (Math.abs(dv) > 0.05) v.empurrar(Math.sign(dv) * Math.min(Math.abs(dv) / dt, d.controle || 0) * massa, 0);
  // teto: lá em cima, nada de subir mais
  const teto = acoes.tetoPulo(v, d);
  if (v.y > teto && vel.y > 0) {
    v.aplicarImpulso(0, -vel.y * massa);   // corta a subida (casco e rodas juntos)
  }
  m.queda = Math.max(m.queda, -vel.y);
  segurarGiro(v, d);
  if (m.t >= (d.armar || 0.3) && tocandoAlgo(v)) { this.pulo = null; v.dados.noAr = false; acoes.quedaMola(v, d, m.queda); return false; }
  if (m.t >= (d.tempoMaximo || 4)) { this.pulo = null; v.dados.noAr = false; return false; }
  return true;
};

// Alguma roda (ou o casco) encostando em algo: chão, inimigo, objeto.
export function tocandoAlgo(v) {
  for (let i = 0; i < v.rodas.length; i++) for (let c = v.rodas[i].getContactList(); c; c = c.next) if (c.contact.isTouching()) return true;
  for (let c = v.chassi.getContactList(); c; c = c.next) if (c.contact.isTouching()) return true;
  return false;
}

// Arma de uma habilidade com o efeito que ela deixa em quem acerta (efeitoAlvo, v0.11.2:
// chiclete). A cópia é feita uma vez por habilidade (o nível da peça muda os números).
const armasComEfeito = new WeakMap();
function armaDe(d, acoes) {
  const a = acoes.arma(d.arma);
  if (!d.efeitoAlvo) return a;
  let c = armasComEfeito.get(d);
  if (!c || c.base !== a) { c = { base: a, arma: { ...a, efeitoAlvo: d.efeitoAlvo } }; armasComEfeito.set(d, c); }
  return c.arma;
}

// Limita o giro do casco (giroMaximo, graus/s) e o puxa de volta para o nível
// (estabilizar: 0 = nada, 1 = forte). Usado pela investida.
function segurarGiro(v, d) {
  let w = v.chassi.getAngularVelocity();
  if (d.estabilizar) w -= normalizarAngulo(v.angulo) * d.estabilizar * 4;
  if (d.giroMaximo !== undefined) { const lim = grausParaRad(d.giroMaximo); w = limitar(w, -lim, lim); }
  v.chassi.setAngularVelocity(w);
}

// Massa do casco + rodas (o impulso move o veículo inteiro).
function massaTotal(v) {
  let m = v.chassi.getMass();
  for (let i = 0; i < v.rodas.length; i++) m += v.rodas[i].getMass();
  return m;
}

// De onde sai: míssil de tanque com lançador (v0.38.0, peças acopladas) sai da boca do lançador; o resto, do cano.
// acoes.desimpedir: morro, prédio ou inimigo encostado no caminho -> sai do ponto do bloqueio.
function boca(v, arma, acoes) {
  const p = { x: 0, y: 0 };
  if (!(arma.projetil && arma.projetil.forma === 'missil' && v.arte && v.arte.bocaMissil && v.arte.bocaMissil(v, p))) v.pontaCano(p);
  if (acoes.desimpedir) acoes.desimpedir(v, p);
  return p;
}

// Míssil teleguiado: sai do cano e persegue o inimigo mais próximo dentro do
// cone à frente do cano (alcance em metros, cone em graus para cada lado).
// Sem alvo, segue reto na direção do cano.
function lancarMissil(v, d, acoes) {
  const arma = acoes.arma(d.arma);
  const p = boca(v, arma, acoes);
  let ang = v.anguloMundoCano(), alvo = null;
  // v0.28.0 (salva do Titã): "acerto" = chance de perseguir; os outros vão reto, com desvio de até "erro" graus
  if (d.acerto === undefined || Math.random() < d.acerto) alvo = acoes.alvoNoCone(p.x, p.y, ang, grausParaRad(d.cone), d.alcance);
  else ang += grausParaRad((Math.random() * 2 - 1) * (d.erro || 0));
  if (d.ombro && v.arte && v.arte.bocaLancador) v.marcarTiro();   // tranco e clarão no lançador do ombro
  const mult = multPoderes(v) * v.multDano * (d.multDano || 1);   // multDano: nível da peça
  acoes.disparar(arma, p.x, p.y, Math.cos(ang) * arma.velocidade, Math.sin(ang) * arma.velocidade, mult,
    alvo, grausParaRad(d.curvaMaxima));
  acoes.som(d.som, v.x);                          // lançamento
  acoes.som(arma.sons && arma.sons.tiro, v.x);    // voo
}

// Foguete i de um leque: sai da boca do cano, numa direção espalhada em volta
// do cano (abertura = ângulo total do leque, em graus). Não é teleguiado.
function lancarFoguete(v, d, i, acoes) {
  const arma = armaDe(d, acoes);
  const p = boca(v, arma, acoes);
  const n = d.quantidade || 1, ab = grausParaRad(d.abertura || 0);
  const frac = n > 1 ? i / (n - 1) - 0.5 : 0;
  const ang = v.anguloMundoCano() + frac * ab * (v.direcao === 1 ? 1 : -1) + grausParaRad((Math.random() - 0.5) * (d.dispersao || 0));
  const mult = multPoderes(v) * v.multDano * (d.multDano || 1);
  acoes.disparar(arma, p.x, p.y, Math.cos(ang) * arma.velocidade, Math.sin(ang) * arma.velocidade, mult, null, 0);
  acoes.som(d.som || (arma.sons && arma.sons.tiro), v.x);
  if (d.recuo) v.aplicarImpulso(-Math.cos(ang) * d.recuo, -Math.sin(ang) * d.recuo);
}
