// ============================================================================
// APOIO AÉREO genérico (habilidade 'apoio_aereo'): aeronaves entram por uma
// borda da tela, sobrevoam a área à frente do tanque, atacam e saem pela outra.
// Não é corpo físico: não colide, não leva dano. Tudo vem da ficha (def):
//   aeronave: 'helicoptero' (padrão) | 'bombardeiro' | 'caca'  (desenho)
//   disparo:  'missil' (padrão: mísseis guiados repartidos entre os alvos na tela)
//             'bomba'  (solta bombas que caem, numa fileira ao longo do voo)
//             'rajada' (tiros retos mirando o alvo mais perto, à frente e embaixo)
//   formacao: lista de posições extras { x, y } (metros) — ex.: dois caças
//   misseis:  quantos disparos no total (repartidos entre as aeronaves)
//
// acoes: arma(id), disparar(...), alvosNaTela(lista), som(id, x)
// ============================================================================
import { grausParaRad } from './matematica.js';
import { ArteHelicoptero, arteAviao } from './arte-aereos.js';
import { apoioEmUso } from './arte-aereo-pintado.js';

export class ApoioAereo {
  // xEntrada/xSaida: pontos fora da tela; yBase: altura de referência (do tanque).
  constructor(def, xEntrada, xSaida, yBase) {
    this.def = def;
    this.x0 = xEntrada; this.x1 = xSaida;
    this.x = xEntrada;
    this.yBase = yBase;
    this.y = yBase + def.altura;
    this.t = 0;
    this.disparados = 0;
    this.direcao = xSaida > xEntrada ? 1 : -1;
    this.ativo = true;
    this.alvos = [];
    this.tempoRotor = 0;
    this.vx = 0;
    this.formacao = [{ x: 0, y: 0 }, ...(def.formacao || [])];
  }

  // Percurso preso à câmera ATUAL (chamar a cada quadro, antes de atualizar):
  // esq/dir/topo = bordas visíveis (metros); margem = metros além da borda onde
  // a aeronave nasce e some. Assim ela sempre entra por uma borda e sai pela outra,
  // visível o voo todo, mesmo que a câmera ande ou mude o zoom no meio da passagem.
  // A margem cobre a formação inteira (aviões atrás e à frente do líder).
  seguirCamera(esq, dir, topo, margem) {
    let frente = 0, tras = 0;
    for (const f of this.formacao) { frente = Math.max(frente, f.x); tras = Math.max(tras, -f.x); }
    const d = this.direcao;
    const bordaTras = d === 1 ? esq : dir, bordaFrente = d === 1 ? dir : esq;
    this.x0 = bordaTras - d * (margem + frente);
    this.x1 = bordaFrente + d * (margem + tras);
    this.topo = topo;
  }

  atualizar(dt, alturaChao, acoes) {
    const d = this.def;
    this.t += dt;
    if (this.clarao > 0) this.clarao -= dt;
    const k = Math.min(1, this.t / d.duracao);
    // Entra rápido, passa mais devagar pelo meio (onde atira) e sai rápido.
    const suave = k < 0.5 ? 0.5 * Math.pow(k * 2, 0.75) : 1 - 0.5 * Math.pow((1 - k) * 2, 0.75);
    const xAntes = this.x;
    this.x = this.x0 + (this.x1 - this.x0) * suave;
    if (dt > 0) this.vx = (this.x - xAntes) / dt;
    let alvoY = Math.max(this.yBase, alturaChao(this.x)) + d.altura;
    // v0.29.0: bombas e rajadas só vão para baixo: com um inimigo voando na tela, a aeronave passa por cima dele
    if (d.disparo === 'bomba' || d.disparo === 'rajada') {
      acoes.alvosNaTela(this.alvos);
      for (const e of this.alvos) if (e.voador) alvoY = Math.max(alvoY, e.y + 2.6);
    }
    if (this.topo !== undefined) alvoY = Math.min(alvoY, this.topo - (d.folgaTopo ?? 1.5));   // não sai por cima da tela
    this.y += (alvoY - this.y) * Math.min(1, dt * 2);
    // Rotor antigo (som curto repetido a cada intervaloRotor). O rotor contínuo
    // (somRotorContinuo) é tocado pela partida, que sabe a distância até a câmera.
    this.tempoRotor -= dt;
    if (d.somRotor && d.intervaloRotor && this.tempoRotor <= 0) { this.tempoRotor = d.intervaloRotor || 0.4; acoes.som(d.somRotor, this.x); }
    // Disparos entre inicioDisparo e fimDisparo (frações do voo).
    const ini = d.inicioDisparo, fim = d.fimDisparo;
    const devidos = k < ini ? 0 : Math.min(d.misseis, Math.floor((k - ini) / (fim - ini) * d.misseis) + 1);
    while (this.disparados < devidos) this.disparar(acoes);
    // porta de bombas (bombardeiro): abre um pouco antes da 1ª bomba e fecha depois da última
    const abrir = k > ini - 0.12 && k < fim + 0.06 && this.disparados < d.misseis + 1 ? 1 : 0;
    this.baia = (this.baia || 0) + (abrir - (this.baia || 0)) * Math.min(1, dt * 5);
    if (k >= 1) { this.ativo = false; acoes.som(d.somSaida, this.x); }
  }

  disparar(acoes) {
    const d = this.def;
    if (d.disparo === 'bomba') { this.soltarBomba(acoes); return; }
    if (d.disparo === 'rajada') { this.atirarRajada(acoes); return; }
    const arma = acoes.arma(d.arma);
    acoes.alvosNaTela(this.alvos);
    const alvo = this.alvos.length ? this.alvos[this.disparados % this.alvos.length] : null;
    // Sai para baixo e para a frente; o guiamento faz a curva até o alvo.
    const ang = this.direcao === 1 ? -grausParaRad(d.anguloSaida) : Math.PI + grausParaRad(d.anguloSaida);
    // Sai da boca do casulo (aparencia.casulo, em metros antes de "tamanho"), se houver.
    const cas = d.aparencia && d.aparencia.casulo, esc = (d.aparencia && d.aparencia.tamanho) || 1;
    const x = cas ? this.x + this.direcao * cas.x * esc : this.x, y = cas ? this.y + cas.y * esc : this.y - 0.8;
    this.clarao = 0.12;
    acoes.disparar(arma, x, y, Math.cos(ang) * arma.velocidade, Math.sin(ang) * arma.velocidade, 1,
      alvo, grausParaRad(d.curvaMaxima));
    acoes.som(arma.sons && arma.sons.tiro, x);
    this.disparados++;
  }

  // Posição da aeronave i da formação (a primeira é a líder).
  posicao(i, saida) {
    const f = this.formacao[i % this.formacao.length];
    saida.x = this.x + f.x * this.direcao;
    saida.y = this.y + f.y;
    return saida;
  }

  // Bomba: cai da barriga com a velocidade do avião (não é guiada).
  soltarBomba(acoes) {
    const d = this.def, arma = acoes.arma(d.arma), p = this.posicao(this.disparados, this.tmp || (this.tmp = { x: 0, y: 0 }));
    // sai da porta de bombas (aparencia.baia, metros antes de "tamanho"), alternando ao longo dela
    const ba = d.aparencia && d.aparencia.baia, esc = (d.aparencia && d.aparencia.tamanho) || 1;
    const bx = ba ? p.x + this.direcao * (ba.x + ((this.disparados % 3) - 1) * 0.35) * esc : p.x, by = ba ? p.y + ba.y * esc : p.y - 0.7;
    acoes.disparar(arma, bx, by, this.vx * (d.inerciaBomba === undefined ? 1 : d.inerciaBomba), -1, 1, null, 0);
    acoes.som(arma.sons && arma.sons.tiro, p.x);
    this.disparados++;
  }

  // Tiro reto da aeronave da vez, mirando o alvo mais perto à frente e embaixo.
  atirarRajada(acoes) {
    const d = this.def, arma = acoes.arma(d.arma), p = this.posicao(this.disparados, this.tmp || (this.tmp = { x: 0, y: 0 }));
    acoes.alvosNaTela(this.alvos);
    let alvo = null, melhor = Infinity;
    for (const e of this.alvos) {
      const dx = (e.x - p.x) * this.direcao;
      if (dx < 1 || e.y > p.y) continue;
      if (dx < melhor) { melhor = dx; alvo = e; }
    }
    const disp = grausParaRad((Math.random() - 0.5) * 2 * (d.dispersao || 0));
    const ang = alvo ? Math.atan2(alvo.y + 0.3 - p.y, alvo.x - p.x) + disp
      : (this.direcao === 1 ? -grausParaRad(d.anguloSaida) : Math.PI + grausParaRad(d.anguloSaida)) + disp;
    acoes.disparar(arma, p.x + Math.cos(ang) * 1.2, p.y + Math.sin(ang) * 1.2, Math.cos(ang) * arma.velocidade + this.vx * 0.5,
      Math.sin(ang) * arma.velocidade, 1, null, 0);
    acoes.som(arma.sons && arma.sons.tiro, p.x);
    this.disparados++;
  }

  // Desenho em partes (src/engine/arte-aereos.js), peças em cache por ficha.
  desenhar(ctx, tempo) {
    const d = this.def;
    // v0.23.0: pintado (src/engine/arte-aereo-pintado.js); o desenho por código só é montado se for preciso
    const arte = apoioEmUso(d) || this.codigo || (this.codigo = d.aeronave && d.aeronave !== 'helicoptero' ? arteAviao(d, d.nome) : new ArteHelicoptero(d, d.nome));
    if (this.formacao.length === 1) { arte.desenhar(ctx, this, tempo); return; }
    const p = this.pos || (this.pos = { x: 0, y: 0, direcao: 1 });
    for (let i = this.formacao.length - 1; i >= 0; i--) {
      this.posicao(i, p);
      p.direcao = this.direcao;
      arte.desenhar(ctx, p, tempo + i * 0.37);
    }
  }
}
