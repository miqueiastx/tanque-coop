// ============================================================================
// VEÍCULO genérico com física: chassi + rodas com WheelJoint (mola + motor) +
// canhão giratório. Tudo (tamanhos, pesos, motor, cores) vem da ficha.
// direcao = +1 olha para a direita, -1 olha para a esquerda.
// ============================================================================
import { planck } from './fisica.js';
import { limitar, normalizarAngulo, grausParaRad, girarPara } from './matematica.js';
import { atualizarModificadores, multiplicador } from './modificadores.js';
import { novaPostura, atualizarPostura, poseDoCorpo } from './postura.js';
import { arteDe, configVisual, novoEstadoAnimacao, dispararAnimacao, danoAnimacao } from './arte-veiculo.js';

let proximoGrupo = 1;
// v0.27.0: quem colide com quem. Cenário = 1; cada equipe tem a sua categoria; ficha.passaPorInimigos = atravessa os
// colegas de equipe, mas não o cenário, os adversários nem os outros que também atravessam.
const CAT_EQUIPE = 2, CAT_PASSA = 0x100;

export class Veiculo {
  constructor(mundo, ficha, arma, x, yChao, direcao, equipe) {
    this.mundo = mundo;
    this.ficha = ficha;
    this.arma = arma;
    this.direcao = direcao;
    this.equipe = equipe;
    this.vidaMax = ficha.vida;
    this.vida = ficha.vida;
    this.vivo = true;
    this.mods = [];
    this.recarga = 0;
    this.tempoCapotado = 0;
    this.progressoDesvirar = 0; // 0..1 enquanto o jogador segura o botão de desvirar
    this.piscar = 0;
    this.danoRecente = 0;   // usado pela IA do drone
    this.tomouDano = false; // já levou algum dano (mostra a barra de vida do inimigo)
    this.multDano = 1;      // multiplicador extra (ondas mais fortes)
    this.dados = {};        // espaço livre para a lógica de jogo (IA etc.)
    this.postura = ficha.chassi.postura ? novaPostura() : null;   // v0.28.0: corpo com ângulo próprio (src/engine/postura.js)
    this.terreno = null;    // chão da partida, se o jogo informar (pés do Titã)
    this.anim = novoEstadoAnimacao(ficha.rodas.posicoesX.length); // recuo, olhos, antena (só visual)

    const c = ficha.chassi, r = ficha.rodas;
    const grupo = -(proximoGrupo++); // peças do mesmo veículo não colidem entre si
    const yCentro = yChao - r.alturaY + r.raio + 0.4;

    this.chassi = mundo.createBody({
      type: 'dynamic', position: new planck.Vec2(x, yCentro),
      angularDamping: c.amortecimentoGiro || 0
    });
    const catPassa = CAT_PASSA << equipe, catEquipe = CAT_EQUIPE << equipe, passa = !!ficha.passaPorInimigos;
    const filtro = { filterGroupIndex: grupo, filterCategoryBits: passa ? catPassa : catEquipe, filterMaskBits: 0xFFFF & ~(passa ? catEquipe : catPassa) };
    const hw = c.largura / 2, hh = c.altura / 2, ch = Math.min(c.chanfro || 0, hh * 1.5);
    this.hw = hw; this.hh = hh;
    this.pontosChassi = [-hw, -hh, hw, -hh, hw, hh - ch, hw - ch, hh, -hw + ch, hh, -hw, hh - ch];
    const pts = [];
    for (let i = 0; i < this.pontosChassi.length; i += 2) pts.push(new planck.Vec2(this.pontosChassi[i], this.pontosChassi[i + 1]));
    this.chassi.createFixture(new planck.PolygonShape(pts), {
      density: c.densidade, friction: c.atrito, ...filtro
    });
    this.chassi.setUserData(this);
    // Centro de massa opcional (ficha): mais alto/atrás = empina com mais facilidade.
    if (c.centroMassa) {
      const md = { mass: 0, center: new planck.Vec2(0, 0), I: 0 };
      this.chassi.getMassData(md);
      const iCentro = md.I - md.mass * (md.center.x * md.center.x + md.center.y * md.center.y);
      const cx = c.centroMassa.x * direcao, cy = c.centroMassa.y;
      md.center = new planck.Vec2(cx, cy);
      md.I = iCentro + md.mass * (cx * cx + cy * cy);
      this.chassi.setMassData(md);
    }

    this.rodas = [];
    this.juntas = [];
    for (const px of r.posicoesX) {
      const roda = mundo.createBody({ type: 'dynamic', position: new planck.Vec2(x + px, yCentro + r.alturaY) });
      roda.createFixture(new planck.CircleShape(r.raio), { density: r.densidade, friction: r.atrito, ...filtro });
      roda.setUserData(this);
      const junta = mundo.createJoint(new planck.WheelJoint({
        motorSpeed: 0, maxMotorTorque: ficha.motor.torque, enableMotor: true,
        frequencyHz: r.suspensaoHz, dampingRatio: r.amortecimento
      }, this.chassi, roda, roda.getPosition(), new planck.Vec2(0, 1)));
      this.rodas.push(roda);
      this.juntas.push(junta);
    }

    const k = ficha.canhao;   // sem canhão (v0.27.0): não mira nem atira; os ângulos ficam em 0
    this.anguloMin = this.anguloMax = this.anguloCano = this.anguloAlvo = 0;
    if (!k) return;
    this.anguloMin = grausParaRad(k.anguloMin);
    this.anguloMax = grausParaRad(k.anguloMax);
    this.anguloCano = grausParaRad(k.anguloInicial); // relativo ao chassi, 0 = para frente
    this.anguloAlvo = this.anguloCano;
  }

  // Vira o veículo para o outro lado (o casco é simétrico; só o centro de massa da
  // ficha, se tiver x, troca de lado). Usado pelos chefes para encarar o tanque.
  virar() {
    this.direcao = -this.direcao;
    const c = this.ficha.chassi.centroMassa;
    if (c && c.x && this.chassi) {
      const md = { mass: 0, center: new planck.Vec2(0, 0), I: 0 };
      this.chassi.getMassData(md);
      const iCentro = md.I - md.mass * (md.center.x * md.center.x + md.center.y * md.center.y);
      md.center = new planck.Vec2(c.x * this.direcao, c.y);
      md.I = iCentro + md.mass * (md.center.x * md.center.x + md.center.y * md.center.y);
      this.chassi.setMassData(md);
    }
  }

  // Depois de destruir() o veículo não tem mais corpo físico (chassi = null),
  // mas o objeto pode continuar referenciado por um instante (HUD, câmera,
  // efeitos atrasados). Ele vira um objeto INERTE: posição e ângulo ficam
  // congelados no último valor, velocidade 0, e as ações físicas não fazem nada.
  get x() { return this.chassi ? this.chassi.getPosition().x : this.poseFinal.x; }
  get y() { return this.chassi ? this.chassi.getPosition().y : this.poseFinal.y; }
  get angulo() { return this.chassi ? this.chassi.getAngle() : this.poseFinal.angulo; }
  get vx() { return this.chassi ? this.chassi.getLinearVelocity().x : 0; }

  // Posição e ângulo do CORPO: desenho, mira, bocas e caixa de acerto (v0.28.0). Sem chassi.postura = o próprio casco.
  corpo() { return this.postura ? poseDoCorpo(this) : this; }

  // m de -1 a 1, no sentido do MUNDO (+1 = para a direita).
  acelerar(m) {
    if (!this.chassi) return;
    // velocidadeMult: efeito temporário (ex.: chiclete grudado nas rodas, v0.11.2)
    const v = -m * this.ficha.motor.velocidade * (this.mods.length ? multiplicador(this, 'velocidadeMult') : 1); // roda girando no sentido horário anda para a direita
    for (let i = 0; i < this.juntas.length; i++) this.juntas[i].setMotorSpeed(v);
    if (m !== 0) this.chassi.setAwake(true);
  }

  // Ângulo do cano no mundo.
  anguloMundoCano() {
    const a = this.corpo().angulo;
    return this.direcao === 1 ? a + this.anguloCano : a + Math.PI - this.anguloCano;
  }

  // Mira para um ângulo do mundo (respeitando os limites da ficha).
  mirarAngulo(alfa) {
    const a = this.corpo().angulo;
    let local = this.direcao === 1 ? alfa - a : a + Math.PI - alfa;
    local = normalizarAngulo(local);
    if (local < this.anguloMin || local > this.anguloMax) {
      const dMin = Math.abs(normalizarAngulo(local - this.anguloMin));
      const dMax = Math.abs(normalizarAngulo(local - this.anguloMax));
      local = dMin < dMax ? this.anguloMin : this.anguloMax;
    }
    this.anguloAlvo = local;
  }

  // Gira a mira com um eixo (-1..1), como uma alavanca: solto = a mira fica onde está.
  // Curva de resposta: expoenteGiro > 1 deixa toques leves bem mais lentos (precisão).
  girarMira(eixo, dt) {
    if (eixo === 0) return;
    const k = this.ficha.canhao;
    const forca = Math.sign(eixo) * Math.pow(Math.abs(eixo), k.expoenteGiro || 1);
    this.anguloAlvo = limitar(this.anguloAlvo + forca * grausParaRad(k.velocidadeGiro) * dt, this.anguloMin, this.anguloMax);
  }

  // Pontilhado curto mostrando a saída do tiro (segue a curva da gravidade).
  desenharLinhaMira(ctx, gravidade) {
    const lm = this.ficha.canhao.linhaMira;
    if (!lm || !this.vivo) return;
    const p = this.pontaCano(this._ponta || (this._ponta = { x: 0, y: 0 }));
    const a = this.anguloMundoCano();
    const v = this.arma.velocidade;
    const vx = Math.cos(a) * v, vy = Math.sin(a) * v;
    const g = gravidade * this.arma.gravidadeMult;
    const passo = lm.comprimento / v / lm.pontos;
    for (let i = 1; i <= lm.pontos; i++) {
      const t = i * passo;
      ctx.globalAlpha = 1 - (i - 1) / lm.pontos * 0.7;
      const s = lm.tamanho, c = s * 1.7;
      const x = p.x + vx * t, y = p.y + vy * t - 0.5 * g * t * t;
      if (lm.corContorno) { ctx.fillStyle = lm.corContorno; ctx.fillRect(x - c, y - c, c * 2, c * 2); }
      ctx.fillStyle = lm.cor;
      ctx.fillRect(x - s, y - s, s * 2, s * 2);
    }
    ctx.globalAlpha = 1;
  }

  pronto() { return this.vivo && this.recarga <= 0; }
  registrarTiro() { this.recarga = this.arma.intervaloTiro; }
  // Só visual: recuo do cano e clarão na boca (chamado a cada tiro).
  marcarTiro() { const a = this.arte; if (a.marcarTiro) a.marcarTiro(this); dispararAnimacao(this); }
  // Desenho em partes deste veículo (src/engine/arte-veiculo.js), criado na primeira vez.
  get arte() { return arteDe(this.ficha, this.equipe); }

  // Ponto da boca do cano (escreve em "saida").
  pontaCano(saida) {
    const ar = this.arte;   // v0.15.1: o Titã pintado tem a boca do lançador da arte
    if (ar.bocaLancador && ar.bocaLancador(this, saida)) return saida;
    if (ar.bocaArte && ar.bocaArte(this, saida)) return saida;   // v0.16.0: tanque pintado (boca da arte)
    const t = this.ficha.torre;
    const q = this.corpo(), a = q.angulo, ca = Math.cos(a), sa = Math.sin(a);
    const lx = t.x * this.direcao, ly = t.y;
    const px = q.x + lx * ca - ly * sa;
    const py = q.y + lx * sa + ly * ca;
    const am = this.anguloMundoCano(), k = this.ficha.canhao, cs = Math.cos(am), sn = Math.sin(am);
    saida.x = px + cs * k.comprimento;
    saida.y = py + sn * k.comprimento;
    // v0.13.1: canhao.saidaY = boca acima do eixo do cano (lançador do Titã, na caixa alta)
    if (k.saidaY) { saida.x -= sn * k.saidaY * this.direcao; saida.y += cs * k.saidaY * this.direcao; }
    return saida;
  }

  // Força contínua (newtons) no centro de massa: empurra sem fazer o veículo girar.
  empurrar(fx, fy) {
    if (!this.chassi) return;
    this.chassi.applyForce(new planck.Vec2(fx, fy), this.chassi.getWorldCenter(), true);
  }

  aplicarImpulso(ix, iy) {
    if (!this.chassi) return;
    this.chassi.applyLinearImpulse(new planck.Vec2(ix, iy), this.chassi.getWorldCenter(), true);
  }

  // Empurrão de explosão: como aplicarImpulso, mas limitado pela ficha
  // ("empurraoMaximo" = mudança máxima de velocidade do casco, em m/s, por explosão).
  empurrar(ix, iy) {
    if (!this.chassi) return;
    const lim = this.ficha.empurraoMaximo;
    if (lim > 0) {
      const dv = Math.hypot(ix, iy) / this.chassi.getMass();
      if (dv > lim) { const k = lim / dv; ix *= k; iy *= k; }
    }
    this.aplicarImpulso(ix, iy);
  }

  receberDano(d) {
    if (!this.vivo) return 0;
    const real = d * (this.danoComAjuda || 1) * multiplicador(this, 'danoRecebidoMult');   // danoComAjuda: v0.56.0, data/ajuda-j2.js
    this.vida -= real;
    // modo laboratório: a vida não passa do piso (dá tempo de medir a luta)
    if (this.vidaMinima > 0 && this.vida < this.vidaMinima) this.vida = this.vidaMinima;
    this.danoRecente += real;
    this.tomouDano = true;
    // Piscada de dano: duração e força na ficha (piscarDano), senão o padrão.
    this.piscar = this.ficha.piscarDano ? this.ficha.piscarDano.duracao : 0.15;
    danoAnimacao(this);
    if (this.vida <= 0) { this.vida = 0; this.vivo = false; }
    return real;
  }

  curar(v) { if (this.vivo) this.vida = Math.min(this.vidaMax, this.vida + v); }

  // Capotado = chassi inclinado além do limite da ficha (em graus), em qualquer sentido.
  get capotado() {
    if (!this.chassi) return false;
    return Math.abs(normalizarAngulo(this.angulo)) > grausParaRad(this.ficha.desvirar.anguloLimite);
  }
  // Ficou capotado tempo suficiente (pequenos balanços não zeram a contagem).
  get precisaDesvirar() { return this.vivo && this.tempoCapotado >= this.ficha.desvirar.tempoConfirmar; }
  // Segundos desde que precisaDesvirar ficou verdadeiro.
  get tempoEsperandoDesvirar() { return Math.max(0, this.tempoCapotado - this.ficha.desvirar.tempoConfirmar); }

  atualizar(dt, janelaDano) {
    this.recarga -= this.mods.length ? dt * multiplicador(this, 'ritmoMult') : dt;   // ritmoMult: chiclete (v0.11.2)
    this.piscar -= dt;
    if (janelaDano) this.danoRecente = Math.max(0, this.danoRecente - this.danoRecente * dt / janelaDano);
    if (this.ficha.canhao) {
      const velGiro = grausParaRad(this.ficha.canhao.velocidadeGiro);
      this.anguloCano = girarPara(this.anguloCano, this.anguloAlvo, velGiro, dt);
      this.anguloCano = limitar(this.anguloCano, this.anguloMin, this.anguloMax);
    }
    // Conta o tempo capotado; ao voltar à posição normal, desconta em dobro
    // (um balanço rápido não zera tudo, mas ficar de pé de verdade zera logo).
    // v0.16.1: depois do aviso, a contagem só para quando o veículo volta para perto de pé
    // (desvirar.anguloDePe); sem isso, quem volta sozinho devagar (Titã) parava a contagem a 70°.
    const dv = this.ficha.desvirar, aviso = this.tempoCapotado >= dv.tempoConfirmar && dv.anguloDePe !== undefined;
    const contando = aviso ? this.chassi && Math.abs(normalizarAngulo(this.angulo)) > grausParaRad(dv.anguloDePe) : this.capotado;
    if (contando) this.tempoCapotado += dt;
    else this.tempoCapotado = Math.max(0, this.tempoCapotado - dt * 2);
    if (!this.precisaDesvirar && !this.capotado) this.progressoDesvirar = 0;
    this.estabilizar();
    atualizarModificadores(this, dt);
    if (this.chassi && configVisual()) this.arte.atualizar(this, dt);
    if (this.chassi && this.postura) atualizarPostura(this, dt);
  }

  // Estabilidade opcional (ficha: chassi.estabilidade): passou de anguloMaximo,
  // o giro que piora a inclinação é travado e um giro de volta é aplicado.
  // Serve para veículos que nunca devem capotar (ex.: chefões).
  estabilizar() {
    const e = this.ficha.chassi.estabilidade;
    if (!e || !this.chassi) return;
    const a = normalizarAngulo(this.angulo);
    const lim = grausParaRad(e.anguloMaximo);
    if (Math.abs(a) <= lim) return;
    const w = this.chassi.getAngularVelocity();
    const volta = -Math.sign(a) * grausParaRad(e.giroVolta || 20);
    if (w * a > 0 || Math.abs(w) < Math.abs(volta)) this.chassi.setAngularVelocity(volta);
  }

  // Coloca o veículo de pé, um pouco acima do chão.
  desvirar(alturaChao) {
    if (!this.chassi) return;
    const d = this.ficha.desvirar;
    const r = this.ficha.rodas;
    const x = this.x;
    const yCentro = alturaChao - r.alturaY + r.raio + d.alturaReposicao;
    this.chassi.setTransform(new planck.Vec2(x, yCentro), 0);
    this.chassi.setLinearVelocity(new planck.Vec2(0, 0));
    this.chassi.setAngularVelocity(0);
    for (let i = 0; i < this.rodas.length; i++) {
      this.rodas[i].setTransform(new planck.Vec2(x + r.posicoesX[i], yCentro + r.alturaY), 0);
      this.rodas[i].setLinearVelocity(new planck.Vec2(0, 0));
      this.rodas[i].setAngularVelocity(0);
    }
    this.tempoCapotado = 0;
    this.progressoDesvirar = 0;
    if (this.postura) this.postura.ang = this.postura.baixo = 0;
    if (d.penalidadeVida) this.vida = Math.max(1, this.vida - d.penalidadeVida);
  }

  // O ponto (px, py) está dentro do veículo (com folga "m")?
  contem(px, py, m) {
    if (!this.chassi) return false;   // destruído: nada mais acerta nele
    const q = this.corpo(), a = q.angulo, ca = Math.cos(a), sa = Math.sin(a);
    const dx = px - q.x, dy = py - q.y;
    const lx = dx * ca + dy * sa, ly = -dx * sa + dy * ca;
    if (lx > -this.hw - m && lx < this.hw + m && ly > -this.hh - m && ly < this.hh + m) return true;
    const t = this.ficha.torre;
    if (t) {
      const tx = t.x * this.direcao - lx, ty = t.y - ly, tr = t.raio + m;
      if (tx * tx + ty * ty < tr * tr) return true;
    }
    // Áreas de acerto a mais da ficha (ex.: presas do Mamute): retângulos à frente do casco.
    const ex2 = this.ficha.acertoExtra;
    if (ex2) for (let i = 0; i < ex2.length; i++) {
      const r = ex2[i], fx = lx * this.direcao;
      if (Math.abs(fx - r.x) < r.largura / 2 + m && Math.abs(ly - r.y) < r.altura / 2 + m) return true;
    }
    const rr = this.ficha.rodas.raio + m;
    for (let i = 0; i < this.rodas.length; i++) {
      const p = this.rodas[i].getPosition();
      const ex = px - p.x, ey = py - p.y;
      if (ex * ex + ey * ey < rr * rr) return true;
    }
    return false;
  }

  destruir() {
    if (!this.chassi) return;   // destruir duas vezes não faz nada
    this.poseFinal = { x: this.x, y: this.y, angulo: this.angulo };
    this.corpo();   // a pose do corpo fica congelada na última
    this.vivo = false;
    for (const j of this.juntas) this.mundo.destroyJoint(j);
    for (const r of this.rodas) this.mundo.destroyBody(r);
    this.mundo.destroyBody(this.chassi);
    this.juntas.length = 0;
    this.rodas.length = 0;
    this.chassi = null;
  }

  // Desenho em coordenadas de mundo. "tempo" anima os efeitos.
  // corDano: cor da piscada rápida ao levar dano.
  desenhar(ctx, tempo, corDano) {
    if (!this.chassi) return;
    this.arte.desenhar(ctx, this, tempo, corDano);

    // Escudo ("bolha"), v0.13.1: UMA bolha que envolve a caixa do desenho do veículo (elipse
    // com folga pequena, girando com ele), do tamanho de cada veículo. Ao ligar, encolhe até
    // o tamanho certo em "aparecer" segundos (no lugar do anel solto, que ficava para trás).
    const mb = this.modAtivo('bolha');
    if (mb) {
      const bolha = mb.def.visual, c = this.caixaDesenho(), folga = bolha.folga === undefined ? 0.3 : bolha.folga;
      const ap = bolha.aparecer || 0, idade = mb.def.duracao - mb.restante;
      const k = ap > 0 && idade < ap ? 1 + 0.25 * (1 - idade / ap) : 1;
      const e = bolha.escala || 1;   // elipse um pouco maior que a caixa: cobre os cantos
      const rx = ((c.x1 - c.x0) / 2 * e + folga) * k, ry = ((c.y1 - c.y0) / 2 * e + folga) * k;
      ctx.save();
      const q = this.corpo();
      ctx.translate(q.x, q.y);
      ctx.rotate(q.angulo);
      ctx.beginPath();
      ctx.ellipse((c.x0 + c.x1) / 2 * this.direcao, (c.y0 + c.y1) / 2, rx, ry, 0, 0, Math.PI * 2);
      ctx.globalAlpha = 0.18;
      ctx.fillStyle = bolha.cor;
      ctx.fill();
      ctx.globalAlpha = 0.6 + 0.3 * Math.sin(tempo * 8);
      ctx.strokeStyle = bolha.cor;
      ctx.lineWidth = 0.12;
      ctx.stroke();
      ctx.restore();
      ctx.globalAlpha = 1;
    }

    // Conserto ("cruzes") subindo
    const cruzes = this.visualAtivo('cruzes');
    if (cruzes) {
      ctx.fillStyle = cruzes.cor;
      for (let i = 0; i < 4; i++) {
        const fase = (tempo * 0.9 + i / 4) % 1;
        const q = this.corpo(), cx = q.x + (i - 1.5) * this.hw * 0.6;
        const cy = q.y + 0.5 + fase * 2.5;
        ctx.globalAlpha = 1 - fase;
        ctx.fillRect(cx - 0.25, cy - 0.08, 0.5, 0.16);
        ctx.fillRect(cx - 0.08, cy - 0.25, 0.16, 0.5);
      }
      ctx.globalAlpha = 1;
    }
  }

  // Caixa do desenho em coordenadas do casco (x para a frente): a arte diz (caixa()); sem
  // isso, a caixa física (casco, rodas, torre). Calculada uma vez.
  caixaDesenho() {
    // v0.16.0: refeita quando o desenho em uso muda (pintado x código, chave do laboratório)
    const ar = this.arte, o = ar.outra ? ar.outra() : null;
    if (this._caixa && this._caixaDe === o) return this._caixa;
    this._caixaDe = o;
    let c = ar.caixa ? ar.caixa() : null;
    if (!c) {
      const f = this.ficha, r = f.rodas, t = f.torre;
      c = { x0: -this.hw, x1: this.hw, y0: r ? Math.min(-this.hh, r.alturaY - r.raio) : -this.hh, y1: t ? Math.max(this.hh, t.y + t.raio) : this.hh };
    }
    return (this._caixa = c);
  }

  // Quanto o desenho sobe acima do centro do casco (câmera: veículo inteiro na tela).
  get alturaTopo() { return this.caixaDesenho().y1; }

  // Efeito ativo cujo visual é de certo tipo (o próprio modificador, com o tempo restante), ou null.
  modAtivo(tipo) {
    for (let i = 0; i < this.mods.length; i++) {
      const v = this.mods[i].def.visual;
      if (v && v.tipo === tipo) return this.mods[i];
    }
    return null;
  }

  // Retorna o "visual" de um efeito ativo de certo tipo, ou null.
  visualAtivo(tipo) {
    for (let i = 0; i < this.mods.length; i++) {
      const v = this.mods[i].def.visual;
      if (v && v.tipo === tipo) return v;
    }
    return null;
  }

}
