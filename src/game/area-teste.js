// ============================================================================
// ÁREA DE TESTE (v0.53.0): a pista de treino da garagem. Faz o papel do controle de ondas (como src/game/bonus.js)
// e cuida dos alvos: repõe os que caíram, move o que anda e o que voa, e mede o dano no saco de pancada.
// Ninguém atira no jogador e nada daqui entra no progresso (partida.registro é null).
// Números, alvos e placas: data/area-teste.js.
// ============================================================================
import { Torre } from '../engine/torre.js';
import { Veiculo } from '../engine/veiculo.js';
import { Voador } from '../engine/voador.js';
import { preRenderizar } from '../engine/desenho.js';
import { limitar } from '../engine/matematica.js';
import { larguraBotaoControle } from '../engine/ui/icones.js';
import { toque } from '../engine/toque.js';

const PI = Math.PI;

// Saco de pancada: uma torre que não atira, não cai e anota cada dano.
export class SacoDePancada extends Torre {
  constructor(f, x, yChao, equipe) {
    const c = f.areaTeste.saco, base = f.torres[Object.keys(f.torres)[0]];
    super({ ...base, id: 'saco', vida: 1e6, alcance: 0, sons: null,
      corpo: { largura: c.largura, altura: c.altura, raioCabeca: c.largura * 0.4, comprimentoCano: 0.1, espessuraCano: 0.1, canos: 1, enterrar: 0 } }, f.armas[base.arma], x, yChao, equipe);
    this.c = c; this.k = f.estilo.paleta.contorno; this.golpes = []; this.t = 0; this.balanco = 0; this.vb = 0; this.ladoTanque = 1;
  }
  get desligado() { return 0; }
  set desligado(v) { /* o Apagão não desliga um saco */ }
  receberDano(d) {
    const real = super.receberDano(d);
    this.vida = this.vidaMax; this.vivo = true; this.tomouDano = false;   // sem barra de vida: ele não cai
    if (real > 0) { this.golpes.push(this.t, real); this.vb += this.ladoTanque * Math.min(3, 0.6 + real / 60); }
    return real;
  }
  passo(dt) {
    this.t += dt;
    while (this.golpes.length && this.golpes[0] < this.t - this.c.janela) this.golpes.splice(0, 2);
    this.vb += (-this.balanco * 60 - this.vb * 4) * dt; this.balanco = limitar(this.balanco + this.vb * dt, -this.c.balanco, this.c.balanco);
  }
  get porSegundo() { let s = 0; for (let i = 1; i < this.golpes.length; i += 2) s += this.golpes[i]; return s / this.c.janela; }
  desenhar(ctx) {
    const c = this.c, w = c.largura / 2, h = c.altura, K = this.k, L = 0.12;
    ctx.save(); ctx.translate(this.x, this.base); ctx.lineJoin = 'round'; ctx.lineWidth = L; ctx.strokeStyle = K;
    ctx.fillStyle = c.poste; ctx.beginPath(); ctx.rect(-w * 0.9, -0.05, w * 1.8, 0.32); ctx.fill(); ctx.stroke();
    ctx.rotate(-this.balanco);
    ctx.fillStyle = c.poste; ctx.beginPath(); ctx.rect(-0.14, 0.2, 0.28, 0.7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = this.piscar > 0 ? '#ffffff' : c.cor;
    ctx.beginPath(); ctx.moveTo(-w * 0.8, 0.95); ctx.quadraticCurveTo(-w * 1.15, h * 0.6, -w * 0.72, h - 0.2);
    ctx.quadraticCurveTo(0, h + 0.25, w * 0.72, h - 0.2); ctx.quadraticCurveTo(w * 1.15, h * 0.6, w * 0.8, 0.95); ctx.quadraticCurveTo(0, 0.62, -w * 0.8, 0.95);
    ctx.fill(); ctx.stroke();
    for (const [r, cor] of [[0.62, c.faixa], [0.4, c.cor], [0.18, c.faixa]]) { ctx.fillStyle = cor; ctx.beginPath(); ctx.arc(0, h * 0.58, r, 0, PI * 2); ctx.fill(); }
    ctx.restore();
  }
}

export class AreaTeste {
  constructor(p, equipe) {
    const f = p.f;
    this.f = f; this.c = f.areaTeste; this.equipe = equipe;
    // as respostas que a partida e o HUD pedem ao controle de ondas
    this.treinoModo = true; this.estado = 'treino'; this.numero = 1; this.totalOndas = 1; this.derrotados = 0; this.totalNaOnda = 0;
    this.restantes = 0; this.multVida = 1; this.multDano = 1; this.chefe = null;
    this.usado = {}; this.pronto = {}; this.tEspecial = 0;
    this.alvos = this.c.alvos.map((def) => ({ def, e: null, falta: 0 }));
    for (const a of this.alvos) this.repor(p, a);
    p.habTanque.carga = p.habTanque.cargaMaxima;
    p.tanque.vidaMinima = 1;
  }
  get semFimAtivo() { return false; }
  get proximaEChefe() { return false; }
  inimigoDerrotado() { this.derrotados++; }

  // Põe (de novo) o alvo no lugar dele.
  repor(p, a) {
    const d = a.def, f = this.f;
    let e;
    if (d.tipo === 'saco') e = new SacoDePancada(f, d.x, p.alturaMinima(d.x, 1), this.equipe);
    else if (d.tipo === 'torre') { const ft = f.torres[d.ficha]; e = new Torre(ft, f.armas[ft.arma], d.x, p.alturaMinima(d.x, ft.corpo.largura / 2), this.equipe); }
    else if (d.tipo === 'voa') { const fv = f.veiculos[d.ficha]; e = new Voador(fv, d.x, p.alturaMaxima(d.x, 1) + d.altura, this.equipe); Object.assign(e.dados, { estado: 'paira', t: 0, idade: 0, entrou: true }); }
    else {
      const fv = f.veiculos[d.ficha], longe = Math.abs(d.x - p.tanque.x) > Math.abs(d.ate - p.tanque.x) ? d.x : d.ate;   // nasce na ponta mais longe do tanque
      e = new Veiculo(p.mundo, fv, fv.canhao ? f.armas[fv.canhao.arma] : null, longe, p.alturaMaxima(longe, fv.chassi.largura / 2), -1, this.equipe);
      e.dados.lado = longe === d.x ? 1 : -1;
    }
    e.dados.semPontos = true;
    a.e = e; a.falta = 0;
    (d.tipo === 'torre' || d.tipo === 'saco' ? p.torres : p.inimigos).push(e);
    p.veiculos.push(e);
    if (p.estado === 'jogando') p.particulas.anel(e.x, e.y, 2, '#ffe9c4');
  }

  // No lugar da inteligência dos inimigos: só anda ou paira.
  guiar(p, e, dt) {
    const a = this.alvos.find((q) => q.e === e), d = a && a.def;
    if (!d) return;
    if (e.voador) {
      e.dados.idade += dt; e.feriu = false; e.brilho = 0;
      const s = e.dados.idade + e.fase;
      e.voarPara(d.x + d.vaivem * Math.sin(s * 0.7), p.alturaMaxima(d.x, 1) + d.altura + 0.8 * Math.sin(s * 1.1), dt, false);
      e.apontar(p.drone.x, p.drone.y, dt);
      return;
    }
    if (e.x >= d.ate) e.dados.lado = -1; else if (e.x <= d.x) e.dados.lado = 1;
    e.acelerar(e.dados.lado * d.ritmo);
  }

  atualizar(dt, p) {
    const t = p.tanque, hab = p.habTanque, d = p.drone;
    t.vida = t.vidaMax;                                  // ninguém perde aqui (nem com a própria bomba)
    for (const a of this.alvos) {
      if (a.e && a.e.vivo) { if (a.e.passo) { a.e.ladoTanque = Math.sign(a.e.x - t.x) || 1; a.e.passo(dt); } continue; }
      if (a.e) { a.e = null; a.falta = this.c.voltaEm; }
      if ((a.falta -= dt) <= 0) this.repor(p, a);
    }
    // o que já foi usado: a prontidão caiu desde o passo de antes
    const viu = (nome, k) => { if (k < (this.pronto[nome] ?? 1) - 1e-6) this.usado[nome] = true; this.pronto[nome] = k; };
    for (const enc of ['lb', 'rb', 'especial']) if (hab.tem(enc)) viu(enc, hab.prontidao(enc));
    for (const n of d.nomesHabilidades) viu(n, d.recargas[n] > 0 ? 1 - d.recargas[n] / d.ficha.habilidades[n].recarga : 1);
    if (p.entrada.jogador(0).seg.atirar) this.usado.atirar = true;
    // especial: enche sozinho em "especialEm" segundos (o dano não apressa)
    if (hab.tem('especial') && !hab.especialPronto) {
      this.tEspecial = hab.carga === 0 ? dt : this.tEspecial + dt;
      if (this.tEspecial >= this.c.especialEm) { hab.carga = 0; hab.carregar(hab.cargaMaxima); p.sons.tocar(hab.defs.especial.somPronto, t.x); }
      else hab.carga = hab.cargaMaxima * this.tEspecial / this.c.especialEm;
      this.pronto.especial = hab.prontidao('especial');
    }
    // o segundo controle entra a qualquer hora: aperta A e fica com o drone
    const ent = p.entrada;
    if (ent.vaga(1) === null && !toque.botoes) {
      const i = ent.controleLivreApertou('entrar');
      if (i !== null) { ent.ocupar(1, i); p.sons.interface('entrouLobby'); p.mensagem(p.f.textos.treinoEntrou); }
    }
  }

  // ------------------------------------------------------------ desenho
  // Placas de madeira, atrás dos veículos. ctx em pixels da tela lógica.
  desenharPlacas(ctx, p) {
    const c = this.c.placa, cam = p.camera, k = cam.ppmBase * p.tela.escala, z = cam.ppm / cam.ppmBase, E = this.f.estilo;
    if (!this.placas || this.kPlacas !== k) {
      this.kPlacas = k;
      this.placas = this.c.placas.map((q) => {
        const w = c.largura * k, h = c.altura * k, pe = c.pe * k, m = 0.1 * k;
        const img = preRenderizar(w + m * 2, h + pe + m * 2, (g) => {
          g.translate(m, m); g.lineJoin = 'round'; g.lineWidth = 0.12 * k; g.strokeStyle = E.paleta.contorno;
          for (const x of [0.2, 0.76]) { g.fillStyle = c.escura; g.beginPath(); g.rect(w * x, h * 0.5, w * 0.05, pe + h * 0.5); g.fill(); g.stroke(); }
          g.fillStyle = c.madeira; g.beginPath(); if (g.roundRect) g.roundRect(0, 0, w, h, h * 0.14); else g.rect(0, 0, w, h); g.fill();
          g.save(); g.clip(); g.fillStyle = 'rgba(70,38,18,0.18)'; g.fillRect(0, h * 0.47, w, h * 0.06); g.restore(); g.stroke();
          let tam = c.letra * k;
          const fonte = () => { g.font = '700 ' + tam + 'px ' + E.fonte.familia + ', ' + E.fonte.reserva; };
          for (fonte(); g.measureText(q.texto).width > w * 0.86; fonte()) tam *= 0.94;
          g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 0.17 * k; g.strokeText(q.texto, w / 2, h * 0.54); g.fillStyle = '#fff3dc'; g.fillText(q.texto, w / 2, h * 0.54);
        });
        return { x: q.x, img, m, w, h: h + pe };
      });
    }
    const e = z / p.tela.escala;
    for (const q of this.placas) {
      const x = cam.telaX(q.x) - (q.w / 2 + q.m) * e, w = q.img.width * e;
      if (x > cam.W || x + w < 0) continue;
      ctx.drawImage(q.img, x, cam.telaY(p.terreno.alturaEm(q.x)) - (q.h - 0.2 * this.kPlacas + q.m) * e, w, q.img.height * e);
    }
  }
  esquecerDesenhos() { this.placas = null; }

  // Número do saco de pancada, em cima dele.
  desenharHud(ctx, p, hud, W) {
    const cam = p.camera, t = this.f.textos;
    for (const a of this.alvos) {
      if (!a.e || !a.e.passo) continue;
      const x = cam.telaX(a.e.x);
      if (x < -200 || x > W + 200) continue;
      const n = Math.round(a.e.porSegundo), y = cam.telaY(a.e.base + this.c.saco.altura) - 44;
      hud.escrever(ctx, hud.texto('treinoDps', t.treinoDano, { n }, n), x, y, 36, 'center', hud.cores.destaque);
    }
    this.faixa(ctx, p, hud, W);
  }

  // [nome, botão, texto] de cada comando do jogador que está com ele.
  lista(p) {
    const r = p.f.controles.rotulos, l = [], ft = p.habTanque.defs, d = p.drone;
    l.push(['atirar', r.atirar, this.f.textos.controles.atirar]);
    for (const enc of ['lb', 'rb', 'especial']) if (ft[enc]) l.push([enc, r[enc], ft[enc].nome || this.f.textos.controles[enc]]);
    for (const n of d.nomesHabilidades) l.push([n, r[n], d.ficha.habilidades[n].nome]);
    return l;
  }
  // Faixa discreta: botão, nome e um certo verde no que já foi usado.
  faixa(ctx, p, hud, W) {
    const c = this.c.faixa, ui = hud.telas.ui, dedo = ui.dedo, tecla = p.f.controles.rotulos.tecla;
    const lista = this.lista(p), chave = 'treino|' + dedo + tecla + '|' + W + '|' + lista.map((q) => q.join() + (this.usado[q[0]] ? 1 : 0)).join('|');
    const r = c.raio, esp = c.espaco, bot = (b) => larguraBotaoControle(b, r);
    const larg = (tam, e) => lista.reduce((s, q) => s + (dedo ? 0 : bot(q[1]) + 8) + ui.largura(q[2], tam) + (this.usado[q[0]] ? r * 1.5 : 0) + e, e);
    let tam = Math.max(c.letra, ui.minimo || 0), e = esp;
    while (larg(tam, e) > W - 60 && tam > 22) { tam -= 1; e = Math.max(12, e - 1); }
    const w = larg(tam, e);
    const pc = ui.peca(chave, w, c.altura, 6, (g) => {
      g.beginPath(); if (g.roundRect) g.roundRect(0, 0, w, c.altura, c.altura / 2); else g.rect(0, 0, w, c.altura); g.fillStyle = c.fundo; g.fill();
      let x = e; const y = c.altura / 2;
      for (const [nome, b, s] of lista) {
        if (!dedo) {
          const lb = bot(b);
          ui.pintarBotaoControle(g, b, x + lb / 2, y, r, tecla);
          x += lb + 8;
        }
        ui.escrita(g, s, x, y + 2, tam, '#fff', null, 'left'); x += ui.largura(s, tam);
        if (this.usado[nome]) {
          g.strokeStyle = c.usado; g.lineWidth = 6; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(x + 9, y); g.lineTo(x + 17, y + 9); g.lineTo(x + 30, y - 10); g.stroke();
          x += r * 1.5;
        }
        x += e;
      }
    });
    ui.colar(ctx, pc, W / 2 - w / 2, (dedo ? c.yToque : c.y) - c.altura / 2);
  }
}
