// ============================================================================
// VEÍCULO genérico com física: chassi + rodas com WheelJoint (mola + motor) +
// canhão giratório. Tudo (tamanhos, pesos, motor, cores) vem da ficha.
// direcao = +1 olha para a direita, -1 olha para a esquerda.
// ============================================================================
import { planck } from './fisica.js';
import { limitar, normalizarAngulo, grausParaRad, girarPara } from './matematica.js';
import { atualizarModificadores, multiplicador } from './modificadores.js';

let proximoGrupo = 1;

// Desenha formas simples em coordenadas do casco (metros; x para a FRENTE, y para cima).
//   { tipo: 'retangulo', x, y, largura, altura, cor }   (x, y = centro)
//   { tipo: 'circulo', x, y, raio, cor }
//   { tipo: 'poligono', pontos: [x1, y1, x2, y2, ...], cor }
//   contorno: true desenha a borda com corBorda.
export function desenharFormas(ctx, formas, direcao, corForcada, corBorda) {
  ctx.lineWidth = 0.08;
  ctx.strokeStyle = corBorda;
  for (let i = 0; i < formas.length; i++) {
    const f = formas[i];
    ctx.fillStyle = corForcada || f.cor;
    ctx.beginPath();
    if (f.tipo === 'circulo') ctx.arc(f.x * direcao, f.y, f.raio, 0, Math.PI * 2);
    else if (f.tipo === 'retangulo') ctx.rect(f.x * direcao - f.largura / 2, f.y - f.altura / 2, f.largura, f.altura);
    else {
      const p = f.pontos;
      ctx.moveTo(p[0] * direcao, p[1]);
      for (let k = 2; k < p.length; k += 2) ctx.lineTo(p[k] * direcao, p[k + 1]);
      ctx.closePath();
    }
    ctx.fill();
    if (f.contorno) ctx.stroke();
  }
}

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

    const c = ficha.chassi, r = ficha.rodas;
    const grupo = -(proximoGrupo++); // peças do mesmo veículo não colidem entre si
    const yCentro = yChao - r.alturaY + r.raio + 0.4;

    this.chassi = mundo.createBody({
      type: 'dynamic', position: new planck.Vec2(x, yCentro),
      angularDamping: c.amortecimentoGiro || 0
    });
    const hw = c.largura / 2, hh = c.altura / 2, ch = Math.min(c.chanfro || 0, hh * 1.5);
    this.hw = hw; this.hh = hh;
    this.pontosChassi = [-hw, -hh, hw, -hh, hw, hh - ch, hw - ch, hh, -hw + ch, hh, -hw, hh - ch];
    const pts = [];
    for (let i = 0; i < this.pontosChassi.length; i += 2) pts.push(new planck.Vec2(this.pontosChassi[i], this.pontosChassi[i + 1]));
    this.chassi.createFixture(new planck.PolygonShape(pts), {
      density: c.densidade, friction: c.atrito, filterGroupIndex: grupo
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
      roda.createFixture(new planck.CircleShape(r.raio), { density: r.densidade, friction: r.atrito, filterGroupIndex: grupo });
      roda.setUserData(this);
      const junta = mundo.createJoint(new planck.WheelJoint({
        motorSpeed: 0, maxMotorTorque: ficha.motor.torque, enableMotor: true,
        frequencyHz: r.suspensaoHz, dampingRatio: r.amortecimento
      }, this.chassi, roda, roda.getPosition(), new planck.Vec2(0, 1)));
      this.rodas.push(roda);
      this.juntas.push(junta);
    }

    const k = ficha.canhao;
    this.anguloMin = grausParaRad(k.anguloMin);
    this.anguloMax = grausParaRad(k.anguloMax);
    this.anguloCano = grausParaRad(k.anguloInicial); // relativo ao chassi, 0 = para frente
    this.anguloAlvo = this.anguloCano;
  }

  // Depois de destruir() o veículo não tem mais corpo físico (chassi = null),
  // mas o objeto pode continuar referenciado por um instante (HUD, câmera,
  // efeitos atrasados). Ele vira um objeto INERTE: posição e ângulo ficam
  // congelados no último valor, velocidade 0, e as ações físicas não fazem nada.
  get x() { return this.chassi ? this.chassi.getPosition().x : this.poseFinal.x; }
  get y() { return this.chassi ? this.chassi.getPosition().y : this.poseFinal.y; }
  get angulo() { return this.chassi ? this.chassi.getAngle() : this.poseFinal.angulo; }
  get vx() { return this.chassi ? this.chassi.getLinearVelocity().x : 0; }

  // m de -1 a 1, no sentido do MUNDO (+1 = para a direita).
  acelerar(m) {
    if (!this.chassi) return;
    const v = -m * this.ficha.motor.velocidade; // roda girando no sentido horário anda para a direita
    for (let i = 0; i < this.juntas.length; i++) this.juntas[i].setMotorSpeed(v);
    if (m !== 0) this.chassi.setAwake(true);
  }

  // Ângulo do cano no mundo.
  anguloMundoCano() {
    return this.direcao === 1 ? this.angulo + this.anguloCano : this.angulo + Math.PI - this.anguloCano;
  }

  // Mira para um ângulo do mundo (respeitando os limites da ficha).
  mirarAngulo(alfa) {
    let local = this.direcao === 1 ? alfa - this.angulo : this.angulo + Math.PI - alfa;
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

  // Ponto da boca do cano (escreve em "saida").
  pontaCano(saida) {
    const t = this.ficha.torre;
    const a = this.angulo, ca = Math.cos(a), sa = Math.sin(a);
    const lx = t.x * this.direcao, ly = t.y;
    const px = this.x + lx * ca - ly * sa;
    const py = this.y + lx * sa + ly * ca;
    const am = this.anguloMundoCano();
    saida.x = px + Math.cos(am) * this.ficha.canhao.comprimento;
    saida.y = py + Math.sin(am) * this.ficha.canhao.comprimento;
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

  receberDano(d) {
    if (!this.vivo) return 0;
    const real = d * multiplicador(this, 'danoRecebidoMult');
    this.vida -= real;
    this.danoRecente += real;
    this.tomouDano = true;
    this.piscar = 0.15;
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
    this.recarga -= dt;
    this.piscar -= dt;
    if (janelaDano) this.danoRecente = Math.max(0, this.danoRecente - this.danoRecente * dt / janelaDano);
    const velGiro = grausParaRad(this.ficha.canhao.velocidadeGiro);
    this.anguloCano = girarPara(this.anguloCano, this.anguloAlvo, velGiro, dt);
    this.anguloCano = limitar(this.anguloCano, this.anguloMin, this.anguloMax);
    // Conta o tempo capotado; ao voltar à posição normal, desconta em dobro
    // (um balanço rápido não zera tudo, mas ficar de pé de verdade zera logo).
    if (this.capotado) this.tempoCapotado += dt;
    else this.tempoCapotado = Math.max(0, this.tempoCapotado - dt * 2);
    if (!this.precisaDesvirar) this.progressoDesvirar = 0;
    this.estabilizar();
    atualizarModificadores(this, dt);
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
    if (d.penalidadeVida) this.vida = Math.max(1, this.vida - d.penalidadeVida);
  }

  // O ponto (px, py) está dentro do veículo (com folga "m")?
  contem(px, py, m) {
    if (!this.chassi) return false;   // destruído: nada mais acerta nele
    const a = this.angulo, ca = Math.cos(a), sa = Math.sin(a);
    const dx = px - this.x, dy = py - this.y;
    const lx = dx * ca + dy * sa, ly = -dx * sa + dy * ca;
    if (lx > -this.hw - m && lx < this.hw + m && ly > -this.hh - m && ly < this.hh + m) return true;
    const t = this.ficha.torre;
    const tx = t.x * this.direcao - lx, ty = t.y - ly, tr = t.raio + m;
    if (tx * tx + ty * ty < tr * tr) return true;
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
    const ap = this.ficha.aparencia;
    const r = this.ficha.rodas;
    const k = this.ficha.canhao;
    const t = this.ficha.torre;
    const branco = this.piscar > 0;

    // Esteira: linha grossa passando pelos centros das rodas.
    // (aparencia.semRodas: true esconde esteira e rodas, ex.: um bunker)
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = ap.corEsteira;
    ctx.lineWidth = r.raio * 2 + 0.12;
    ctx.beginPath();
    for (let i = 0; i < this.rodas.length && !ap.semRodas; i++) {
      const p = this.rodas[i].getPosition();
      if (i === 0) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y);
    }
    ctx.stroke();

    // Rodas com raio para ver o giro.
    for (let i = 0; i < this.rodas.length && !ap.semRodas; i++) {
      const p = this.rodas[i].getPosition();
      const a = this.rodas[i].getAngle();
      ctx.fillStyle = ap.corRodas;
      ctx.beginPath();
      ctx.arc(p.x, p.y, r.raio * 0.78, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = ap.corEsteira;
      ctx.lineWidth = 0.08;
      ctx.beginPath();
      ctx.moveTo(p.x - Math.cos(a) * r.raio * 0.7, p.y - Math.sin(a) * r.raio * 0.7);
      ctx.lineTo(p.x + Math.cos(a) * r.raio * 0.7, p.y + Math.sin(a) * r.raio * 0.7);
      ctx.stroke();
    }

    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.angulo);

    // Turbo ("brilho"): halo atrás do cano.
    const turbo = this.visualAtivo('brilho');
    const tx = t.x * this.direcao;
    const angCano = this.direcao === 1 ? this.anguloCano : Math.PI - this.anguloCano;

    // Cano
    ctx.save();
    ctx.translate(tx, t.y);
    ctx.rotate(angCano);
    if (turbo) {
      ctx.globalAlpha = 0.45 + 0.25 * Math.sin(tempo * 20);
      ctx.fillStyle = turbo.cor;
      ctx.fillRect(0, -k.espessura * 1.6, k.comprimento + 0.15, k.espessura * 3.2);
      ctx.globalAlpha = 1;
    }
    ctx.fillStyle = branco ? corDano : (turbo ? turbo.cor : ap.corCano);
    ctx.fillRect(0, -k.espessura / 2, k.comprimento, k.espessura);
    ctx.restore();

    // Torre (cúpula)
    ctx.fillStyle = branco ? corDano : ap.corTorre;
    ctx.strokeStyle = ap.corBorda;
    ctx.lineWidth = 0.08;
    ctx.beginPath();
    ctx.arc(tx, t.y - 0.05, t.raio, 0, Math.PI);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Chassi
    const p = this.pontosChassi;
    ctx.beginPath();
    ctx.moveTo(p[0], p[1]);
    for (let i = 2; i < p.length; i += 2) ctx.lineTo(p[i], p[i + 1]);
    ctx.closePath();
    ctx.fillStyle = branco ? corDano : ap.corChassi;
    ctx.fill();
    ctx.stroke();
    // faixa de detalhe
    ctx.fillStyle = ap.corDetalhe;
    ctx.fillRect(-this.hw * 0.7, -this.hh * 0.15, this.hw * 1.4, this.hh * 0.3);
    // Formas extras da ficha (opcional): desenho próprio por cima do casco.
    if (ap.formas) desenharFormas(ctx, ap.formas, this.direcao, branco ? corDano : null, ap.corBorda);
    ctx.restore();

    // Escudo ("bolha")
    const bolha = this.visualAtivo('bolha');
    if (bolha) {
      const raio = this.hw + 0.6;
      ctx.globalAlpha = 0.18;
      ctx.fillStyle = bolha.cor;
      ctx.beginPath();
      ctx.arc(this.x, this.y + 0.2, raio, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 0.6 + 0.3 * Math.sin(tempo * 8);
      ctx.strokeStyle = bolha.cor;
      ctx.lineWidth = 0.12;
      ctx.stroke();
      ctx.globalAlpha = 1;
    }

    // Conserto ("cruzes") subindo
    const cruzes = this.visualAtivo('cruzes');
    if (cruzes) {
      ctx.fillStyle = cruzes.cor;
      for (let i = 0; i < 4; i++) {
        const fase = (tempo * 0.9 + i / 4) % 1;
        const cx = this.x + (i - 1.5) * this.hw * 0.6;
        const cy = this.y + 0.5 + fase * 2.5;
        ctx.globalAlpha = 1 - fase;
        ctx.fillRect(cx - 0.25, cy - 0.08, 0.5, 0.16);
        ctx.fillRect(cx - 0.08, cy - 0.25, 0.16, 0.5);
      }
      ctx.globalAlpha = 1;
    }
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
