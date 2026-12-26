// ============================================================================
// LUTA COM TENTÁCULOS (v0.32.0) — para chefes com os blocos "olho" e "tentaculos" na ficha (Polvo).
//   tentáculos vivos -> olho FECHADO (blindado, o chefe atira)
//   todos caíram, ou o olho ficou "seguranca.depois" segundos fechado -> olho ABERTO por um tempo
//   o olho fecha -> os que faltam voltam da água com a vida cheia
// Uma pancada por vez: o aviso (sombra) trava o lugar, e entre duas pancadas passa "entrePancadas" segundos.
// Os tentáculos ficam em partida.veiculos (os tiros os acham) e em partida.alvos, nunca em partida.inimigos
// (não contam para a onda). Todos os números estão na ficha.
// ============================================================================
import { Tentaculo } from '../engine/tentaculo.js';
import { grausParaRad, limitar, aleatorioEntre } from '../engine/matematica.js';
import { FAISCA, FUMACA } from '../engine/particulas.js';

export class Tentaculos {
  constructor() { this.lista = []; this.limpar(); }
  limpar() {
    this.lista.length = 0; this.c = null;
    this.fechadoHa = 0; this.abertoResta = 0; this.ultimaPancada = -99; this.faisca = 0; this.relogio = 0;
    this.conta = { avisos: 0, pancadas: 0, acertos: 0, derrubados: 0, aberturas: 0, seguranca: 0, menorAviso: 99, menorIntervalo: 99 };   // para os testes
  }
  get ativo() { return !!this.c; }
  get vivos() { let n = 0; for (const t of this.lista) if (t.vivo) n++; return n; }

  iniciar(p, c) {
    this.limpar();
    if (!c.ficha.tentaculos) return;
    this.c = c;
    this.livrarLugar(p, c);
    this.chamar(p, true);
  }

  // Valor do estágio atual (o mais recente que tiver o campo) ou o da ficha.
  valor(nome, padrao) {
    const c = this.c, e = c.ficha.estagios || [];
    for (let i = c.estagio; i > 0; i--) if (e[i - 1][nome] !== undefined) return e[i - 1][nome];
    return padrao;
  }

  // O que está no lugar do chefe sai antes de ele cair (ele chega fora da tela).
  livrarLugar(p, c) {
    const m = c.ficha.lugar.livre;
    p.cenario.destrutiveis.tirar(c.x - m, c.x + m);
    for (const l of [p.torres, p.veiculos]) for (let i = l.length - 1; i >= 0; i--) if (l[i].torre && Math.abs(l[i].x - c.x) < m + 2) { l[i].vivo = false; l[i].chassi = null; l.splice(i, 1); }
  }

  // Completa a quantidade de tentáculos do estágio.
  chamar(p, perto) {
    const F = this.c.ficha.tentaculos, quantos = this.valor('tentaculos', F.quantidade);
    for (let vez = 0; vez < quantos; vez++) {
      if (this.lista.some((t) => t.vivo && t.vez === vez)) continue;
      const t = new Tentaculo(F, this.c, 0, this.c.equipe, vez);
      t.bx = perto ? this.c.x - F.chegada[0] - vez * F.chegada[1] : this.lugar(p, t);
      t.vidaMax = t.vida = F.vida * (this.c.vidaMax / this.c.ficha.vida);
      t.multDano = this.c.multDano;
      t.espera = aleatorioEntre(F.balancar[0], F.balancar[1]) + vez * 0.6;
      t.montar((x) => p.terreno.alturaEm(x), 0);
      this.lista.push(t);
      p.veiculos.push(t);
      this.respingo(p, t, 0.6);
    }
  }

  // Onde a base espera: à frente do tanque, um "espaco" adiante por tentáculo, entre "longeDaCabeca" e "pertoDaCabeca" (não some atrás dela).
  lugar(p, t) {
    const F = t.ficha;
    return limitar(p.focoX + t.alcance + t.vez * F.espaco, this.c.x - F.longeDaCabeca, this.c.x - F.pertoDaCabeca - t.vez * F.espaco);
  }

  atualizar(p, dt, jogando) {
    if (!this.c && !this.lista.length) return;
    const c = this.c, altura = p.alturaChao;
    this.relogio += dt;
    if (c && c.chassi && c.assentar(altura)) {
      p.camera.tremer(p.f.ajustes.camera.tremor.eventos.chegadaChefe);
      p.particulas.poeira(c.x, altura(c.x), 14, p.f.efeitos.poeira.cratera, p.mapa.chao.poeira, c.hw, 3);
    }
    if (c && c.vivo && jogando) { this.cuidarDoOlho(p, dt); this.escolherPancada(p); }
    if (c && c.bateuNaBlindagem) this.blindado(p, c);
    const ritmo = c && c.vivo ? this.valor('ritmoTentaculos', 1) : 1;
    for (let i = this.lista.length - 1; i >= 0; i--) {
      const t = this.lista[i];
      if (!t.vivo && t.estado !== 'morto') this.derrubar(p, t);
      if (t.estado === 'aviso' && !jogando) t.mudar('sobe');           // acabou a partida: ninguém bate
      if (t.vivo && (t.estado === 'alto' || t.estado === 'sobe') && jogando) {   // a base persegue, devagar, por trás da ponte
        const d = this.lugar(p, t) - t.bx, v = t.ficha.deslizar * dt;
        t.bx += limitar(d, -v, v);
      }
      const ev = t.atualizar(dt, ritmo, altura);
      if (ev === 'bateu') this.pancada(p, t, jogando);
      else if (ev === 'agua') { this.respingo(p, t, 1); p.sons.tocar(t.ficha.sons.agua, t.bx); }
      if (!t.chassi) this.lista.splice(i, 1);
      else if (t.estado === 'morto' && t.t < 0.8 && Math.random() < dt * 30) this.faiscas(p, t.x, t.y, 2, '#ffd23f', 5);
    }
  }

  // ---------------------------------------------------------------- olho
  cuidarDoOlho(p, dt) {
    const c = this.c, O = c.ficha.olho, S = O.seguranca;
    if (c.fechado) {
      this.fechadoHa += dt;
      if (this.vivos === 0) this.abrir(p, this.valor('olhoAberto', O.aberto));
      else if (this.fechadoHa >= S.depois) { this.conta.seguranca++; this.abrir(p, S.aberto); }
      else if (this.vivos < this.valor('tentaculos', c.ficha.tentaculos.quantidade) && c.estagio !== this.estagioChamado) this.chamar(p);
      this.estagioChamado = c.estagio;
      return;
    }
    if (this.vivos === 0 && !this.contouTudo) { this.contouTudo = true; this.abertoResta = Math.max(this.abertoResta, this.valor('olhoAberto', O.aberto)); }
    this.abertoResta -= dt;
    if (this.abertoResta > 0) return;
    c.abrirOlho(false);
    this.fechadoHa = 0;
    p.sons.tocar(c.ficha.sons.olhoFecha, c.x);
    this.estagioChamado = c.estagio;
    this.chamar(p);
  }
  abrir(p, tempo) {
    const c = this.c;
    c.abrirOlho(true);
    this.abertoResta = tempo; this.contouTudo = this.vivos === 0; this.conta.aberturas++;
    p.hud.mensagem(c.ficha.olho.mensagem, c.ficha.olho.tempoMensagem);
    p.sons.tocar(c.ficha.sons.olhoAbre, c.x);
    p.particulas.anel(c.x, c.y + 2, c.hw + 1, '#ffd23f');
  }
  // Tiro no chefe fechado: faísca e som de metal onde bateu (p.ultimoImpacto = lugar da última explosão).
  blindado(p, c) {
    c.bateuNaBlindagem = false;
    if (this.relogio - this.faisca < 0.12) return;
    this.faisca = this.relogio;
    const q = p.ultimoImpacto || c;
    this.faiscas(p, q.x, q.y, 9, '#fff3b0', 8);
    p.sons.tocar(c.ficha.sons.blindado, q.x);
  }

  // ---------------------------------------------------------------- pancada
  // Quem está pronto há mais tempo avisa, se a pancada dele cair longe o bastante da anterior.
  escolherPancada(p) {
    const F = this.c.ficha.tentaculos;
    if (!p.tanque.vivo || this.lista.some((t) => t.estado === 'aviso' || t.estado === 'desce')) return;
    if (this.relogio + F.aviso + F.descida < this.ultimaPancada + F.entrePancadas) return;
    let quem = null;
    for (const t of this.lista) if (t.pronta && (!quem || t.t - t.espera > quem.t - quem.espera)) quem = t;
    if (!quem) return;
    const min = p.mapa.terreno.paredeBorda + 1;
    // longe demais da cabeça, a pancada cai no limite (o tanque fica fora do alcance)
    quem.avisar(Math.max(min, this.c.x - F.longeDaCabeca - quem.alcance, p.tanque.x));
    this.avisouEm = this.relogio; this.conta.avisos++;
    p.sons.tocar(F.sons.aviso, quem.alvoX);
  }

  pancada(p, t, jogando) {
    const F = t.ficha, x = t.alvoX, y = p.terreno.alturaEm(x), v = p.tanque, C = this.conta;
    C.pancadas++;
    C.menorAviso = Math.min(C.menorAviso, this.relogio - this.avisouEm); C.menorIntervalo = Math.min(C.menorIntervalo, this.relogio - this.ultimaPancada);
    this.ultimaPancada = this.relogio;
    p.sons.tocar(F.sons.pancada, x);
    p.camera.tremer(F.tremor);
    p.particulas.poeira(x, y, 12, p.f.efeitos.poeira.cratera, p.mapa.chao.poeira, F.largura * 0.5, 3);
    this.faiscas(p, x, y + 0.3, 12, '#ffd23f', 7);
    if (F.marca) p.abrirCratera(F.marca, x, y);
    p.cenario.destrutiveis.explosao(x, y, F.largura * 0.6, F.danoObjetos, p.acoesObjetos);
    // só quem está dentro da faixa e perto do chão; o drone não leva nada
    if (!jogando || !v.vivo || Math.abs(v.x - x) > F.largura / 2 + v.hw * F.miolo || v.y - p.terreno.alturaEm(v.x) > F.alturaAtinge) return;
    C.acertos++;
    if (v.receberDano(F.dano * t.multDano) > 0) {
      p.sons.tocar(v.ficha.sons && v.ficha.sons.dano, v.x);
      p.entrada.vibrar(0, 0.8, 250);
    }
  }

  derrubar(p, t) {
    t.vivo = false;
    t.mudar('morto');
    const i = p.veiculos.indexOf(t);
    if (i >= 0) p.veiculos.splice(i, 1);
    if (this.c && this.c.vivo) this.conta.derrubados++;
    this.faiscas(p, t.x, t.y, 20, '#ffd23f', 9);
    p.particulas.anel(t.x, t.y, 2.4, '#ffffff');
    p.sons.tocar(t.ficha.sons.derrubado, t.x);
  }
  // O chefe caiu: todos amolecem.
  derrubarTodos(p) { for (const t of this.lista) if (t.vivo) { t.vida = 0; this.derrubar(p, t); } this.c = null; }

  faiscas(p, x, y, n, cor, vel) {
    n = Math.ceil(n * p.particulas.densidade);
    for (let k = 0; k < n; k++) {
      const a = Math.random() * Math.PI, v = vel * (0.4 + Math.random());
      p.particulas.emitir(x, y, Math.cos(a) * v, Math.sin(a) * v, 0.3 + Math.random() * 0.35, 0.1, k % 3 ? cor : '#ffffff', -12, FAISCA);
    }
  }
  // Água espirrando por trás da mureta.
  respingo(p, t, forca) {
    const F = t.ficha, y = p.terreno.alturaEm(t.bx) + F.mureta, n = Math.ceil(26 * forca * p.particulas.densidade);
    for (let k = 0; k < n; k++) {
      const a = grausParaRad(aleatorioEntre(55, 125)), v = aleatorioEntre(4, 11) * (0.6 + 0.4 * forca);
      p.particulas.emitir(t.bx + aleatorioEntre(-1.4, 1.4), y, Math.cos(a) * v, Math.sin(a) * v, aleatorioEntre(0.7, 1.2), aleatorioEntre(0.1, 0.26), F.coresAgua[k % F.coresAgua.length], -14);
    }
    for (let k = 0; k < 5; k++) p.particulas.emitir(t.bx + aleatorioEntre(-1.5, 1.5), y, aleatorioEntre(-1, 1), aleatorioEntre(1, 3), 0.9, 0.8, F.coresAgua[0], 0.4, FUMACA);
  }

  // ---------------------------------------------------------------- desenho
  desenharAtras(ctx, p) { this.cada(p, (t) => t.desenhar(ctx, true, p.hud.cores.dano)); }
  // batendo ou caído: por cima dos veículos (a garra cai em quem está ali); no alto: atrás deles
  desenharFrente(ctx, p, porCima) {
    this.cada(p, (t) => { if ((t.estado === 'desce' || t.estado === 'caido' || (t.estado === 'sobe' && t.t < 0.5)) === porCima) t.desenhar(ctx, false, p.hud.cores.dano); });
    if (porCima) this.desenharSetas(ctx, p);
  }
  cada(p, f) { const cam = p.camera; for (const t of this.lista) if (Math.abs(t.bx - cam.x) < cam.meiaLargura + 12) f(t); }

  // Seta piscando por cima do lugar da pancada: com o tanque parado ali, a sombra fica embaixo dele.
  desenharSetas(ctx, p) {
    for (const t of this.lista) {
      if (t.estado !== 'aviso') continue;
      const S = t.ficha.sombra, L = S.seta, u = t.t / t.ficha.aviso, y = p.terreno.alturaEm(t.alvoX) + L.altura - 0.35 * Math.abs(Math.sin(t.t * (5 + 5 * u)));
      ctx.beginPath();
      ctx.moveTo(t.alvoX, y); ctx.lineTo(t.alvoX - L.largura / 2, y + L.largura * 0.7); ctx.lineTo(t.alvoX + L.largura / 2, y + L.largura * 0.7); ctx.closePath();
      ctx.lineJoin = 'round'; ctx.lineWidth = 0.22; ctx.strokeStyle = S.cor; ctx.stroke();
      ctx.fillStyle = S.corBorda; ctx.fill();
    }
  }

  // Sombra no asfalto: cresce no lugar exato da pancada. A borda laranja pisca mais rápido perto do fim.
  desenharSombras(ctx, p) {
    for (const t of this.lista) {
      const F = t.ficha, S = F.sombra;
      if (t.estado !== 'aviso' && t.estado !== 'desce') continue;
      const u = limitar((t.estado === 'aviso' ? t.t : F.aviso + t.t) / (F.aviso + F.descida), 0, 1), k = S.comeco + (1 - S.comeco) * u, x = t.alvoX;
      const a = p.terreno.alturaEm(x - 1.5), b = p.terreno.alturaEm(x + 1.5);
      ctx.save();
      ctx.translate(x, p.terreno.alturaEm(x) + S.y); ctx.rotate(Math.atan2(b - a, 3));
      ctx.beginPath(); ctx.ellipse(0, 0, F.largura / 2 * k, S.altura * (0.6 + 0.4 * k), 0, 0, Math.PI * 2);
      ctx.globalAlpha = S.alfa * (0.55 + 0.45 * u); ctx.fillStyle = S.cor; ctx.fill();
      ctx.beginPath(); ctx.ellipse(0, 0, F.largura / 2, S.altura, 0, 0, Math.PI * 2);
      ctx.globalAlpha = 0.55 + 0.45 * Math.sin(t.t * (8 + 14 * u)); ctx.strokeStyle = S.corBorda; ctx.lineWidth = 0.12; ctx.stroke();
      ctx.restore();
    }
    ctx.globalAlpha = 1;
  }
}
