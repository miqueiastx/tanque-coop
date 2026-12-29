// ============================================================================
// SUPORTE genérico (drone): segue um alvo flutuando, mira livre em 360°,
// tem energia e habilidades com custo/recarga. Não é corpo físico (não colide).
// Tudo vem da ficha (data/suportes/).
// ============================================================================
import { grausParaRad, girarPara, suavizar, normalizarAngulo } from './matematica.js';
import { ArtesDrone } from './arte-drones.js';

const ZERO = { x: 0, y: 0 };

export class Suporte {
  constructor(ficha, arma) {
    this.ficha = ficha;
    this.arma = arma;
    this.x = 0; this.y = 0;
    this.angulo = 0;
    this.anguloAlvo = 0;
    this.sensibilidade = 1;   // Opções > Jogo > Sensibilidade da mira: multiplica velocidadeMaxima e aproximacao (a ficha não muda)
    this.destino = 0;     // para onde o analógico aponta (com "mexendo")
    this.energia = ficha.energia.maxima;
    this.recarga = 0;
    this.nomesHabilidades = Object.keys(ficha.habilidades);
    this.recargas = {};
    for (const n of this.nomesHabilidades) this.recargas[n] = 0;
    this.balanco = 0;   // sobe-e-desce do desenho (m), para o tiro sair da boca desenhada
    this.usouAgora = 0; // animação ao usar habilidade
    this.aoPronta = null; // (nome) => ... quando uma habilidade acaba de recarregar
    this.curando = 0;   // s de brilho na arma depois de uma habilidade que cura
    this.piscar = 0;    // s piscando (aparencia.piscarComTanque)
    // v0.29.0: atingido por um dardo (levarChoque): s sem recuperar energia, s da barra piscando e s de tremida
    this.lampejo = 0;   // s de lanterna forte (Apagão; aparencia.lanterna, v0.37.0)
    this.semRecarga = 0; this.barraPisca = 0; this.choque = 0;
    this.artes = this.criarArtes(ficha); // desenhos (aparencia.desenho e aparencia.modo)
  }
  criarArtes(ficha) { return new ArtesDrone(ficha); }   // o copiloto do Pelicano troca (aeronave.js)
  get arte() { return this.artes.uso; }

  posicionar(x, y) { this.x = x; this.y = y; }

  // Vai suavemente para cima e atrás do alvo, sem entrar no chão.
  seguir(alvoX, alvoY, direcaoAlvo, terreno, dt) {
    const s = this.ficha.seguir;
    const tx = alvoX - direcaoAlvo * s.distanciaAtras;
    let ty = alvoY + s.altura;
    const minimo = terreno.alturaEm(tx) + s.alturaMinimaSolo;
    if (ty < minimo) ty = minimo;
    this.x = suavizar(this.x, tx, s.suavidade, dt);
    this.y = suavizar(this.y, ty, s.suavidade, dt);
    const chao = terreno.alturaEm(this.x) + s.alturaMinimaSolo * 0.5;
    if (this.y < chao) this.y = chao;
  }

  // v0.12.1: o drone fica inteiro dentro da tela (x0..x1, y0..y1 = visão da câmera, em metros),
  // com "folga" metros a mais; o tamanho vem do desenho (cada drone tem o seu). Antes ele só seguia
  // o tanque e, com a câmera puxada para um inimigo, ficava meio para fora na borda.
  manterNaTela(x0, x1, y0, y1, folga, folgaTopo) {
    const e = this.arte.extensao, osc = this.ficha.seguir.oscilacao || 0;
    const a = x0 + e.hw + folga, b = x1 - e.hw - folga;
    if (a < b) this.x = Math.min(b, Math.max(a, this.x));
    const c = y0 + e.baixo + osc + folga, d = y1 - e.cima - osc - folgaTopo;
    if (c < d) this.y = Math.min(d, Math.max(c, this.y));
  }

  mirarAngulo(a) { this.anguloAlvo = a; }

  // Mira com o analógico: a mira GIRA em direção para onde ele aponta, com
  // velocidade que cresce com a inclinação (curva de resposta da ficha).
  // v0.6.1: perto do destino ela desacelera ("aproximacao": graus/s por grau
  // que falta), então o tremor da mão no analógico mexe pouco a mira; e com um
  // inimigo dentro do cone da assistência ela gira mais devagar ("freio").
  mirarPara(vx, vy, dt) {
    const m = this.ficha.mira;
    const inc = Math.hypot(vx, vy);
    this.mexendo = inc >= m.limiarAnalogico;
    if (!this.mexendo) return;
    const k = Math.min(1, (inc - m.limiarAnalogico) / (1 - m.limiarAnalogico));
    const destino = this.destino = Math.atan2(vy, vx);
    let vel = grausParaRad(m.velocidadeMaxima) * this.sensibilidade * Math.pow(k, m.expoente);
    if (m.aproximacao) vel = Math.min(vel, Math.abs(normalizarAngulo(destino - this.anguloAlvo)) * m.aproximacao * this.sensibilidade);
    const a = m.assistencia;
    if (a && a.freio && this.noAlvo) vel *= 1 - a.freio;
    this.anguloAlvo = girarPara(this.anguloAlvo, destino, vel, dt);
  }

  // Assistência de mira: se "anguloAteAlvo" estiver dentro do cone, puxa a mira de
  // leve para ele — só enquanto o jogador mexe no analógico (parado, a mira não anda sozinha).
  assistir(anguloAteAlvo, dt) {
    const a = this.ficha.mira.assistencia;
    this.noAlvo = false;
    if (!a) return;
    const d = normalizarAngulo(anguloAteAlvo - this.anguloAlvo);
    if (Math.abs(d) > grausParaRad(a.cone)) return;
    this.noAlvo = true;
    if (a.forca && (this.mexendo || a.puxarParado)) this.anguloAlvo += d * Math.min(1, a.forca * dt);
  }

  atualizar(dt) {
    const f = this.ficha;
    // suavização: a mira visível persegue o alvo sem tremer
    this.angulo += normalizarAngulo(this.anguloAlvo - this.angulo) * (1 - Math.exp(-f.mira.suavidade * dt));
    this.angulo = normalizarAngulo(this.angulo);
    if (this.semRecarga > 0) this.semRecarga -= dt;
    else this.energia = Math.min(f.energia.maxima, this.energia + f.energia.regeneracao * dt);
    if (this.barraPisca > 0) this.barraPisca -= dt;
    if (this.choque > 0) this.choque -= dt;
    this.recarga -= dt;
    for (const n of this.nomesHabilidades) {
      if (!(this.recargas[n] > 0)) continue;
      this.recargas[n] -= dt;
      if (this.recargas[n] <= 0 && this.aoPronta) this.aoPronta(n);   // sinal de módulo (v0.11.0)
    }
    if (this.usouAgora > 0) this.usouAgora -= dt;
    if (this.curando > 0) this.curando -= dt;
    if (this.lampejo > 0) this.lampejo -= dt;
    if (this.piscar > 0) this.piscar -= dt;
    this.arte.atualizar(this, dt);
  }

  // v0.29.0: um dardo acertou: perde energia (nunca abaixo de 0), que demora "pausa" s para voltar a subir.
  // Ele continua mirando e atirando; habilidade já ligada segue até o fim.
  levarChoque(energia, pausa, piscarBarra) {
    this.energia = Math.max(0, this.energia - energia);
    this.semRecarga = Math.max(this.semRecarga, pausa);
    this.barraPisca = piscarBarra; this.choque = 0.6; this.piscar = 0.3;
  }
  // O ponto (px, py), com folga m, pega no miolo do drone? (elipse; miolo = fração da caixa do desenho)
  contem(px, py, m, miolo) {
    const e = this.arte.extensao, a = e.hw * miolo + m, b = (e.cima + e.baixo) / 2 * miolo + m;
    const dx = (px - this.x) / a, dy = (py - this.y - this.balanco - (e.cima - e.baixo) / 2) / b;
    return dx * dx + dy * dy < 1;
  }

  podeUsar(nome) {
    const h = this.ficha.habilidades[nome];
    return !!h && this.recargas[nome] <= 0 && this.energia >= h.custo;
  }

  // Tenta usar a habilidade. Retorna a definição (para aplicar o efeito) ou null.
  usar(nome) {
    if (!this.podeUsar(nome)) return null;
    const h = this.ficha.habilidades[nome];
    this.energia -= h.custo;
    this.recargas[nome] = h.recarga;
    this.usouAgora = 0.3;
    if (h.efeito && h.efeito.curaPorSegundo) this.curando = h.duracao;
    return h;
  }

  pronto() { return this.recarga <= 0; }
  registrarTiro(arma) { this.recarga = (arma || this.arma).intervaloTiro; }

  // v0.18.2: a arma gira num ponto do corpo (aparencia.arma.pivo) e o tiro sai da boca do cano
  // DESENHADO: conta o lado para onde o drone olha, a inclinação, o balanço e a escala do desenho.
  pivoArma(saida) { return this.pontoDoCorpo(this.arte.arma, saida); }
  // Ponto do desenho (m, a partir do centro, olhando para a direita) no mundo.
  pontoDoCorpo(a, saida) {
    const c = Math.cos(this.arte.inclina), s = Math.sin(this.arte.inclina), k = this.pulso;
    const px = this.arte.lado * a.x * k, py = a.y * k;
    saida.x = this.x + px * c - py * s;
    saida.y = this.y + this.balanco + px * s + py * c;
    return saida;
  }
  // De onde saem as mini-abelhas (centro do drone se o desenho não tiver portinha).
  portinha(saida) { return this.pontoDoCorpo(this.arte.portinha || ZERO, saida); }
  pontaArma(saida) {
    this.pivoArma(saida);
    const l = this.arte.arma.cano * this.pulso;
    saida.x += Math.cos(this.angulo) * l;
    saida.y += Math.sin(this.angulo) * l;
    return saida;
  }
  get pulso() { return this.usouAgora > 0 ? 1 + this.usouAgora * 0.6 : 1; }   // "enche" ao usar habilidade

  // Retícula (alvo) à frente do drone, na direção da mira.
  desenharReticula(ctx) {
    const r = this.ficha.mira.reticula;
    if (!r) return;
    const x = this.x + Math.cos(this.angulo) * r.distancia;
    const y = this.y + Math.sin(this.angulo) * r.distancia;
    ctx.beginPath();
    ctx.arc(x, y, r.raio, 0, Math.PI * 2);
    ctx.moveTo(x - r.raio * 1.6, y); ctx.lineTo(x - r.raio * 0.5, y);
    ctx.moveTo(x + r.raio * 0.5, y); ctx.lineTo(x + r.raio * 1.6, y);
    ctx.moveTo(x, y - r.raio * 1.6); ctx.lineTo(x, y - r.raio * 0.5);
    ctx.moveTo(x, y + r.raio * 0.5); ctx.lineTo(x, y + r.raio * 1.6);
    if (r.corContorno) { ctx.strokeStyle = r.corContorno; ctx.lineWidth = r.espessura * 2.2; ctx.stroke(); }
    ctx.strokeStyle = r.cor;
    ctx.lineWidth = r.espessura;
    ctx.stroke();
  }

  desenhar(ctx, tempo) {
    // Desenho em partes (src/engine/arte-aereos.js); balança de leve no ar.
    this.balanco = Math.sin(tempo * 2.2) * this.ficha.seguir.oscilacao;
    if (this.choque > 0) {   // atingido: treme (só o desenho)
      const k = this.choque / 0.6;
      this.arte.desenhar(ctx, this, this.x + Math.sin(tempo * 55) * 0.16 * k, this.y + this.balanco + Math.sin(tempo * 43) * 0.12 * k, tempo, this.pulso);
      return;
    }
    this.arte.desenhar(ctx, this, this.x, this.y + this.balanco, tempo, this.pulso);
  }
}
