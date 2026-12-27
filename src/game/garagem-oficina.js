// ============================================================================
// GARAGEM NOVA (v0.38.0): a parte é escolhida NO PRÓPRIO TANQUE e a peça voa da bancada e encaixa.
// Vale para tanque com "garagem.oficina" na ficha (hoje, só o Tatu); os outros usam a garagem de sempre (garagem.js),
// que chama esta daqui na página dele: atualizar(), desenhar() e desenharTanque() (telas Equipar e troca de página).
//   modo 'tanque':  direcional ou analógico escolhe a parte (contorno fixo + plaquinha). A abre a bancada.
//   modo 'bancada': as peças da parte. A = VER (voa, encaixa e demonstra). B fecha.
//   modo 'prova':   a peça está no tanque, mas NÃO foi comprada. A compra, B devolve. Sair de qualquer jeito devolve.
// Nada é gasto nem gravado fora de comprar() e colocar(). Posições e peças: data/oficina/; tempos: data/garagem.js, "oficina".
// O atlas grande só é pedido com a garagem aberta e é solto quando ela fecha (soltar()).
// ============================================================================
import { formatar } from '../engine/matematica.js';
import { imagem, temImagem, soltarImagens } from '../engine/imagens.js';
import { caminhoRetanguloArredondado, caminhoCirculo, diamante } from '../engine/desenho.js';
import { imagemVitrine } from './figuras.js';
import { montar, poderTotal, escolhaDe } from './equipar.js';

const W = 1920, H = 1080, HX = -235, HY = -97, HL = 1680, HA = 945, BASE = W / HL;   // HX.. = onde o hangar fica na cena
const FORA = { x: HX + HL / 2, y: HY + HA / 2, zoom: 1 };                            // a câmera da garagem de sempre
const ORDEM = ['motor', 'blindagem', 'lanca', 'arma'], NIVEIS = 5, ESCURO = '#1d130b';
const lento = (u) => 1 - Math.pow(1 - u, 3), entre = (v, a, b) => (a > b ? (a + b) / 2 : Math.max(a, Math.min(b, v)));
const num = (x) => String(x >= 100 ? Math.round(x) : Math.round(x * 10) / 10).replace('.', ',');

export class Oficina {
  constructor() {
    this.modo = 'tanque'; this.sobre = 'arma'; this.parte = null; this.foco = 0;
    this.prova = null;        // a peça em teste (item da bancada); null = nada em teste
    this.cena = {};           // camada -> nome do desenho
    this.fila = [];           // passos da animação em curso
    this.graos = []; this.tiros = []; this.brilho = null;
    this.treme = 0; this.coice = 0; this.tranco = 0; this.fogo = 0;
    this.t = 0; this.banc = 0; this.recado = null;
    this.cam = { ...FORA }; this.escTanque = 1; this.aparece = 0;
    this.guarda = new Map();  // silhuetas e contornos já pintados
    this.eixo = null;         // o analógico está empurrado para este lado
    this.mouse = null; this.id = null; this.arquivo = null;
  }

  // ------------------------------------------------------------ dados
  fichaDe(p, id) { const v = p.f.veiculos[id]; return (p.progresso && v && v.garagem && v.garagem.oficina) || null; }
  ativa(g, p) { const id = g.idPagina(p); return !!this.fichaDe(p, id) && g.possui(p, id); }
  usarFicha(p, id) {
    if (this.id === id) return;
    this.id = id; this.o = this.fichaDe(p, id); this.P = { ...this.o.pecas }; this.guarda.clear();
    // 'a-canhao-3' = a arma sem os 7 px que ficam escondidos no soquete (é o que voa)
    for (const k in this.o.pecas) if (/^(canhao|metra|raio)-\d$/.test(k)) { const l = this.P[k]; this.P['a-' + k] = [l[0] + 7, l[1], l[2] - 7, l[3], l[4] + 7, l[5]]; }
  }
  desenhoArma(p, arma) { return p.f.armas[arma].loja.desenho; }
  nivel(p, parte) { return Math.min(NIVEIS, p.progresso.niveis(this.id)[this.o.partes[parte].melhoria] || 0); }
  montagem(p, parte, n, desenho) {
    const ate = (l) => l.filter((q) => q <= n).pop(), c = this.o.camadas;
    if (parte === 'arma') return { arma: desenho + '-' + n };
    if (parte === 'lanca') return { lanca: 'lanca-' + n };
    if (parte === 'blindagem') return { blindagem: n ? 'blindagem-' + n : null };
    return { esteira: 'esteira-' + ate(c.esteira), escape: 'escape-' + ate(c.escape) };
  }
  // Põe na cena o que o jogador tem de verdade.
  montar(p) {
    this.cena = {};
    const d = this.desenhoArma(p, p.progresso.armaDe(this.id));
    for (const q of ORDEM) Object.assign(this.cena, this.montagem(p, q, this.nivel(p, q), d));
  }
  // O que está na bancada. Arma: a próxima peça da arma equipada e as outras armas; o resto: as peças que faltam.
  itens(p) {
    if (!this.parte) return [];
    const n = this.nivel(p, this.parte), l = [], pr = p.progresso;
    if (this.parte !== 'arma') { for (let i = n + 1; i <= NIVEIS; i++) l.push({ tipo: 'peca', grupo: this.parte, i }); return l; }
    const eq = pr.armaDe(this.id);
    if (n < NIVEIS) l.push({ tipo: 'peca', grupo: this.desenhoArma(p, eq), i: n + 1, arma: eq });
    for (const a of pr.armasDe(this.id)) if (a !== eq) l.push({ tipo: 'arma', arma: a, grupo: this.desenhoArma(p, a), tem: pr.possuiArma(a), i: pr.nivelArma(a) });
    return l;
  }
  desenhoDe(q) { return (q.tipo === 'arma' ? 'a-' : 'i-') + q.grupo + '-' + q.i; }
  preco(g, p, q) {
    if (q.tipo === 'arma') return q.tem ? 0 : p.f.armas[q.arma].loja.preco;
    return g.custo(p, p.f.veiculos[this.id].garagem.melhorias[this.o.partes[this.parte].melhoria], q.i - 1);
  }
  travada(p, q) { return q.tipo === 'peca' && q.i > this.nivel(p, this.parte) + 1; }
  nome(p, q) { return q.tipo === 'arma' ? p.f.armas[q.arma].nome : (this.parte === 'arma' ? p.f.armas[q.arma].loja.pecas : this.o.partes[this.parte].pecas)[q.i - 1]; }

  // Progresso "como se": outra arma ou outros níveis, sem mexer no salvo.
  comoSe(p, arma, niveis) {
    const pr = p.progresso, id = this.id;
    return Object.create(pr, { armaDe: { value: (q) => (q === id ? arma : pr.armaDe(q)) }, niveis: { value: (q) => (q === id ? { ...pr.niveis(q), ...niveis } : pr.niveis(q)) } });
  }
  danoPorSegundo(p, pr, arma) { const a = p.f.armas[arma]; return a.dano * montar(p.f, pr, this.id).ficha.canhao.multiplicadorDano / a.intervaloTiro; }
  // { texto, poder: [antes, depois] } da peça, com os números de verdade (módulos e tetos).
  efeito(g, p, q) {
    const t = p.f.textos.oficina, pr = p.progresso, mid = this.o.partes[this.parte].melhoria, eq = pr.armaDe(this.id);
    const depois = q.tipo === 'arma' ? this.comoSe(p, q.arma, { dano: q.i }) : this.comoSe(p, eq, { [mid]: q.i });
    const poder = [poderTotal(p.f, pr, this.id), poderTotal(p.f, depois, this.id)];
    if (this.parte === 'arma') return { texto: formatar(t.danoSegundo, { a: num(Math.round(this.danoPorSegundo(p, pr, eq))), b: num(Math.round(this.danoPorSegundo(p, depois, q.arma))) }), poder };
    if (mid === 'recarga') {
      const ha = montar(p.f, pr, this.id).ficha.habilidades, hd = montar(p.f, depois, this.id).ficha.habilidades;
      const missil = ['lb', 'rb'].find((k) => { const a = ha[k] && p.f.armas[ha[k].arma]; return a && a.projetil && a.projetil.forma === 'missil'; });
      if (missil) return { texto: formatar(t.misseis, { a: num(ha[missil].recarga), b: num(hd[missil].recarga) }), poder };
      const h0 = montar(p.f, this.comoSe(p, eq, { recarga: 0 }), this.id).ficha.habilidades, pc = (h) => Math.round(100 * (1 - h.lb.recarga / h0.lb.recarga));
      return { texto: formatar(t.poderes, { n: pc(ha) ? pc(ha) + '% → ' + pc(hd) : pc(hd) }), poder };
    }
    const m = p.f.veiculos[this.id].garagem.melhorias[mid], a = num(g.lerMelhoria(p, this.id, mid, this.nivel(p, this.parte))), b = num(g.lerMelhoria(p, this.id, mid, q.i));
    return { texto: a === b ? p.f.textos.garagemLimite : formatar(t.antesDepois, { nome: m.valor.rotulo, a, b: b + (m.valor.unidade || '') }), poder };
  }

  // O que a Aurora explica (bancada aberta).
  explicacao(p) {
    if (this.modo === 'tanque') return null;
    const q = this.prova || this.itens(p)[this.foco];
    if (q && this.parte === 'arma') return p.f.armas[q.arma].loja.explica;
    return p.f.veiculos[this.id].garagem.melhorias[this.o.partes[this.parte].melhoria].explica;
  }

  // ------------------------------------------------------------ abrir, fechar, memória
  // Tudo de volta ao que está comprado (página trocada, tela Equipar, garagem fechada).
  recolher() {
    this.modo = 'tanque'; this.parte = null; this.prova = null; this.fila.length = 0; this.tiros.length = 0; this.foco = 0; this.fogo = 0; this.recado = null; this.brilho = null;
  }
  abrir(p) {
    this.recolher(); this.banc = 0; this.cam = { ...FORA }; this.escTanque = 1; this.graos.length = 0; this.eixo = 'preso';
    const id = p.f.garagem.tanques.find((q) => this.fichaDe(p, q));
    if (id) { this.usarFicha(p, id); this.arquivo = this.o.arquivo; imagem(this.arquivo); this.aparece = 0; }
    this.ligarMouse(p);
  }
  soltar() {
    if (!this.arquivo) return;
    if (temImagem(this.arquivo)) { const im = imagem(this.arquivo).img; im.onerror = im.onload = null; soltarImagens([this.arquivo]); im.removeAttribute('src'); }
    this.guarda.clear(); this.toque = null; this.arquivo = null; this.recolher(); this.graos.length = 0;
  }
  get pixels() { let n = 0; for (const o of this.guarda.values()) { const c = o.o || o; n += (c.width || 0) * (c.height || 0); } return n; }   // desenhos guardados (diagnóstico de memória)
  get img() { if (!this.arquivo) return null; const r = imagem(this.arquivo); return r.pronta ? r.img : null; }

  // ------------------------------------------------------------ controle
  // Analógico: um empurrão = um passo (solta para andar de novo).
  empurrao(p) {
    const v = p.entrada.analogico(), x = v.x, y = v.y, m = Math.max(Math.abs(x), Math.abs(y));
    if (this.eixo) { if (m < 0.35) this.eixo = null; return null; }
    if (m < 0.6) return null;
    return (this.eixo = Math.abs(x) > Math.abs(y) ? (x > 0 ? 'direita' : 'esquerda') : y > 0 ? 'baixo' : 'cima');
  }
  // Devolve true quando cuidou do botão; false = a garagem trata (LB, RB, X usar, Y equipar, B sair).
  atualizar(g, p, dt, ap) {
    const anda = this.empurrao(p), s = p.sons;
    const dir = ap('menuEsquerda') ? 'esquerda' : ap('menuDireita') ? 'direita' : ap('menuCima') ? 'cima' : ap('menuBaixo') ? 'baixo' : anda;
    const rato = this.lerMouse(g, p);
    if (ap('habilidadeLb') || ap('habilidadeRb')) return false;
    if (this.modo === 'tanque') {
      const v = dir && this.o.partes[this.sobre].vizinhas[dir];
      if (v) { this.sobre = v; s.interface('menuNavegar'); }
      if (ap('confirmar') || rato === 'parte') { this.abrirBancada(p, this.sobre); return true; }
      return false;
    }
    if (ap('sair') || rato === 'voltar') { this.voltar(p); return true; }
    if (rato === 'parte') { this.abrirBancada(p, this.sobre); return true; }
    if (dir === 'esquerda' || dir === 'direita') {
      const l = this.itens(p);
      if (l.length) {
        if (this.prova) this.largar(p);
        const n = this.itens(p).length;
        this.foco = (this.foco + (dir === 'direita' ? 1 : n - 1)) % n; this.recado = null; s.interface('menuNavegar');
      }
    }
    if (ap('turbo') && !this.fila.length) { this.demonstrar(p, this.parte); return true; }
    if (ap('confirmar') || rato === 'confirmar') this.confirmar(g, p);
    return true;
  }
  abrirBancada(p, parte) {
    this.largar(p); this.parte = parte; this.sobre = parte; this.modo = 'bancada'; this.foco = 0; this.recado = null;
    p.guia.atual = null; p.sons.interface('menuConfirmar');
  }
  voltar(p) {
    if (this.prova) { this.devolver(p); return; }
    this.largar(p); this.modo = 'tanque'; this.recado = null; p.sons.interface('menuVoltar');
  }
  // Tira a peça em teste na hora, sem animação.
  largar(p) { this.prova = null; this.fila.length = 0; this.tiros.length = 0; this.fogo = 0; if (this.modo === 'prova') this.modo = 'bancada'; this.montar(p); }
  confirmar(g, p) {
    if (this.fila.length) return;   // a peça ainda está encaixando: um aperto a mais não compra nada
    if (this.prova) { this.comprar(g, p); return; }
    const q = this.itens(p)[this.foco];
    if (q) this.ver(p, q); else this.demonstrar(p, this.parte);
  }
  ver(p, q) {
    const T = p.f.garagem.oficina.tempos, de = { i: this.foco, n: this.itens(p).length }, l = [];
    p.sons.tocar(p.f.garagem.oficina.sons.voar); this.recado = null; this.tiros.length = 0;
    if (q.tipo === 'arma') {
      l.push({ t: 0, d: T.armaSai, sai: this.cena.arma, camada: 'arma', base: null });
      l.push({ t: 0, d: T.armaEntra, entra: this.desenhoDe(q), de, fim: { arma: q.grupo + '-' + q.i }, parte: 'arma' });
      if (q.tem) { p.progresso.equiparArma(this.id, q.arma); this.foco = 0; } else { this.prova = q; this.modo = 'prova'; }
    } else {
      const n = this.nivel(p, this.parte), k0 = q.i - n > 1 ? T.varias : 1;
      for (let i = n + 1; i <= q.i; i++) {
        const k = q.grupo + '-' + i, tr = this.o.troca[k];
        if (tr) l.push({ t: 0, d: T.sai * k0, sai: tr[1], camada: tr[0], base: tr[2] });
        l.push({ t: 0, d: (this.P['n-' + k] ? T.entraPonta : T.entra) * k0, entra: 'i-' + k, de, fim: this.montagem(p, this.parte, i, q.grupo), parte: this.parte });
      }
      this.prova = q; this.modo = 'prova';
    }
    l.push({ t: 0, d: T.demonstrar, demo: this.parte });
    this.fila = l;
  }
  devolver(p) {
    const q = this.prova, de = { i: this.foco, n: this.itens(p).length };
    this.largar(p); this.recado = null;
    p.sons.tocar(p.f.garagem.oficina.sons.voar);
    this.fila = [{ t: 0, d: p.f.garagem.oficina.tempos.devolver, volta: this.desenhoDe(q), de }];
  }
  comprar(g, p) {
    const q = this.prova, t = p.f.textos, S = p.f.garagem.sons, pr = p.progresso, preco = this.preco(g, p, q), saldo = g.saldo(p);
    const nao = (s) => { p.sons.tocar(S.negado); this.recado = { s, t: 2.4 }; };
    if (this.travada(p, q)) return nao(t.oficina.faltaAnterior);
    if (saldo < preco) return nao(formatar(t.garagemFaltamAviso, { n: preco - saldo }));
    const mid = this.o.partes[this.parte].melhoria;
    const ok = q.tipo === 'arma' ? pr.comprarArma(this.id, q.arma, preco) : pr.melhorar(this.id, mid, preco, p.f.veiculos[this.id].garagem.melhorias[mid].niveis.length);
    if (!ok) return nao(t.garagemNivelMaximo);
    p.sons.tocar(q.tipo === 'arma' ? S.comprar : S.melhorar);
    g.comecarGasto(saldo, preco);
    this.prova = null; this.modo = 'bancada'; this.foco = 0; this.recado = null; this.montar(p);
    this.brilho = { parte: this.parte, t: 0 }; this.faiscas(p, this.parte, 60); this.treme = 1;
  }

  // ------------------------------------------------------------ animação (passo fixo do jogo)
  animar(g, p, dt, dentro) {
    if (!this.id) return;
    const C = p.f.garagem.oficina, k = 1 - Math.exp(-C.camera.seguir * dt), ab = dentro && this.modo !== 'tanque';
    this.t += dt;
    if (this.img) this.aparece = Math.min(1, this.aparece + dt / 0.25);
    this.banc += ((ab ? 1 : 0) - this.banc) * Math.min(1, k * 1.4); if (this.banc < 0.002 && !ab) this.banc = 0;
    // câmera: nunca mostra fora do hangar
    const c = this.cam, q = !dentro ? FORA : ab ? { x: this.o.partes[this.parte].mira[0], y: this.o.partes[this.parte].mira[1], zoom: this.o.partes[this.parte].zoom } : C.camera.tanque;
    c.zoom += (q.zoom - c.zoom) * k;
    const s = BASE * c.zoom, cy = this.meioY(p);
    c.x += (entre(q.x, HX + W / 2 / s, HX + HL - W / 2 / s) - c.x) * k;
    c.y += (entre(q.y, HY + cy / s, HY + HA - (H - C.bancada.altura * this.banc - cy) / s) - c.y) * k;
    if (!dentro && Math.abs(c.zoom - 1) < 0.0005) Object.assign(c, FORA);
    const e = g.modo === 'pagina' ? 1 : C.tanqueEquipar.escala;
    this.escTanque += (e - this.escTanque) * Math.min(1, k * 1.5); if (Math.abs(e - this.escTanque) < 0.001) this.escTanque = e;
    this.treme *= Math.exp(-7 * dt); this.coice *= Math.exp(-6 * dt); this.tranco *= Math.exp(-3 * dt); this.fogo = Math.max(0, this.fogo - dt);
    if (this.recado && (this.recado.t -= dt) <= 0) this.recado = null;
    if (this.brilho && (this.brilho.t += dt) >= 0.5) this.brilho = null;
    if (this.fila.length) this.passo(p, dt); else if (!this.prova) this.montar(p);
    this.andarTiros(p, dt);
  }
  passo(p, dt) {
    const f = this.fila[0], S = p.f.garagem.oficina.sons;
    if (!f.t && f.sai) { this.cena[f.camada] = f.base; p.sons.tocar(S.voar); }
    f.t += dt;
    if (f.t < f.d) return;
    if (f.entra) { Object.assign(this.cena, f.fim); this.faiscas(p, f.parte, 30); this.treme = 0.8; this.brilho = { parte: f.parte, t: 0.15 }; p.sons.tocar(S.encaixar); }
    this.fila.shift();
    if (f.demo) this.demonstrar(p, f.demo);
  }
  conta(p, n) { return Math.max(1, Math.round(n * (p.particulas.densidade ?? 1))); }   // perfil Leve: menos grãos
  faiscas(p, parte, n) {
    const o = this.o.partes[parte], l = o.faisca;
    for (let i = this.conta(p, n); i > 0; i--) {
      const a = Math.random() * 6.28, v = 120 + Math.random() * 460;
      this.graos.push({ x: o.mira[0] + (Math.random() * 2 - 1) * l, y: o.mira[1] + (Math.random() * 2 - 1) * 20, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 140, t: 0, d: 0.3 + Math.random() * 0.45 });
    }
  }
  fumo(x, y, vx, vy, r, d) { this.graos.push({ fumo: 1, x, y, vx, vy, r, t: 0, d }); }
  // A peça mostra para que serve.
  demonstrar(p, parte) {
    const y = this.o.eixoArma, som = (s) => s && p.sons.tocar(s), S = p.f.garagem.oficina.sons;
    if (parte === 'arma') {
      const l = this.P[this.cena.arma], tipo = this.cena.arma.split('-')[0], x = l[4] + l[2] - 4;
      const arma = p.progresso.armasDe(this.id).find((a) => this.desenhoArma(p, a) === tipo);
      if (tipo === 'canhao') {
        this.tiros.push({ k: 'bala', x, y, vx: 1500, t: 0, d: 1.2 }); this.coice = 1; this.treme = 0.8; this.fogo = 0.09; som(p.f.armas[arma].sons.tiro);
        for (let i = this.conta(p, 9); i > 0; i--) this.fumo(x, y, 120 + Math.random() * 260, (Math.random() - 0.5) * 150, 16, 0.6);
      } else if (tipo === 'metra') {
        for (let i = 0; i < 16; i++) this.tiros.push({ k: 'risco', x, y: y + (i % 3 - 1) * 6, vx: 1900, t: -i * 0.065, d: 0.9, som: i % 2 ? null : p.f.armas[arma].sons.tiro });
        this.fogo = 16 * 0.065;
      } else { this.tiros.push({ k: 'raio', x, y, t: 0, d: 0.75 }); this.treme = 0.7; som(p.f.armas[arma].sons.tiro); }
    } else if (parte === 'lanca') {
      const l = this.P[this.cena.lanca], alto = +this.cena.lanca.slice(6) > 3 ? 0.62 : 0.35;
      for (let i = 0; i < 3; i++) this.tiros.push({ k: 'missil', x: l[4] + l[2] - 14, y: l[5] + l[3] * alto + i * 4, a: -0.35, v: 260, t: -i * 0.2, d: 1.7, som: S.missil });
    } else if (parte === 'motor') {
      const [fx, fy] = this.o.fumaca;
      this.tranco = 1; som(S.motor);
      for (let i = this.conta(p, 16); i > 0; i--) this.fumo(fx + Math.random() * 12, fy, -60 - Math.random() * 130, -90 - Math.random() * 150, 13, 0.9 + Math.random() * 0.4);
    } else this.tiros.push({ k: 'teste', x: 1250, y: this.o.bala, vx: -1150, vy: 0, t: 0, d: 1.6, som: S.bala });
  }
  andarTiros(p, dt) {
    for (const q of this.tiros) {
      q.t += dt;
      if (q.t < 0) continue;
      const comeco = !q.s; q.s = 1;
      if (comeco && q.k !== 'teste' && q.som) p.sons.tocar(q.som);
      if (q.k === 'bala') q.x += q.vx * dt;
      else if (q.k === 'risco') { if (comeco) this.coice = 0.25; q.x += q.vx * dt; }
      else if (q.k === 'missil') {
        if (comeco) this.treme = 0.5;
        q.v += 900 * dt; q.a += 0.28 * dt; q.x += Math.cos(q.a) * q.v * dt; q.y += Math.sin(q.a) * q.v * dt;
        if ((p.particulas.densidade ?? 1) >= 1 || (q.par = !q.par)) this.fumo(q.x - 22 * Math.cos(q.a), q.y - 22 * Math.sin(q.a), -40, (Math.random() - 0.5) * 30, 9, 0.6);
      } else if (q.k === 'teste') {
        q.x += q.vx * dt; q.y += q.vy * dt;
        if (!q.bateu && q.x < (this.cena.blindagem === 'blindagem-5' ? 1100 : 930)) {
          q.bateu = 1; q.vx = 520; q.vy = -760; this.treme = 0.8; p.sons.tocar(q.som);
          for (let i = this.conta(p, 34); i > 0; i--) { const a = -1.2 + Math.random() * 2.4; this.graos.push({ x: q.x, y: q.y, vx: Math.cos(a) * (200 + Math.random() * 420), vy: Math.sin(a) * 400 - 120, t: 0, d: 0.3 + Math.random() * 0.4 }); }
        }
      }
    }
    if (this.tiros.length) this.tiros = this.tiros.filter((q) => q.t < q.d && q.x < 1700);
    for (const q of this.graos) { q.t += dt; q.x += q.vx * dt; q.y += q.vy * dt; if (q.fumo) { q.vx *= 0.96; q.vy *= 0.96; } else q.vy += 900 * dt; }
    if (this.graos.length) this.graos = this.graos.filter((q) => q.t < q.d);
  }

  // ------------------------------------------------------------ câmera
  meioY(p) { const b = p.f.garagem.oficina.bancada; return (H - (b.altura + b.faixa + 16) * this.banc) / 2; }
  tela(p, x, y) { const s = BASE * this.cam.zoom; return [W / 2 + (x - this.cam.x) * s, this.meioY(p) + (y - this.cam.y) * s]; }
  // A câmera está no lugar da garagem de sempre? (aí o fundo é o dela, igual)
  get parada() { return this.cam.zoom === 1 && this.banc === 0; }
  fundo(ctx, p, img) {
    const [x, y] = this.tela(p, HX, HY), s = BASE * this.cam.zoom, c = ctx.canvas, k = [x, y, s * 1000].map(Math.round).join() + ',' + c.width;
    let o = this.guarda.get('fundo');
    if (k !== this.fundoAntes) {   // câmera andando: direto (redimensionar com qualidade alta a cada quadro pesa muito)
      this.fundoAntes = k; ctx.drawImage(img, x, y, HL * s, HA * s);
      return;
    }
    if (!o || o.chave !== k) {     // câmera parou: guarda o fundo pronto e só cola
      if (!o || o.width !== c.width || o.height !== c.height) this.guarda.set('fundo', o = Object.assign(document.createElement('canvas'), { width: c.width, height: c.height }));
      const q = o.getContext('2d'); q.setTransform(c.width / W, 0, 0, c.height / H, 0, 0); q.imageSmoothingQuality = 'high';
      q.drawImage(img, x, y, HL * s, HA * s); o.chave = k;
    }
    ctx.drawImage(o, 0, 0, W, H);
  }

  // ------------------------------------------------------------ peças
  peca(ctx, n, al = 1, dx = 0, dy = 0) {
    const l = this.P[n];
    if (!l || al <= 0) return;
    const a = ctx.globalAlpha;
    ctx.globalAlpha = a * al; ctx.drawImage(this.img, l[0], l[1], l[2], l[3], l[4] + dx, l[5] + dy, l[2], l[3]); ctx.globalAlpha = a;
  }
  solta(ctx, n, x, y, w, h, al = 1) { const l = this.P[n]; if (al <= 0) return; ctx.globalAlpha = al; ctx.drawImage(this.img, l[0], l[1], l[2], l[3], x, y, w, h); ctx.globalAlpha = 1; }
  // No tiro só o cano corre: o soquete, a luva e as aletas (até canoDe) ficam parados e o cano desliza por dentro.
  arma(ctx, n, dx) {
    const l = this.P[n];
    if (!l) { this.peca(ctx, 'soquete'); return; }
    const [t, q] = n.split('-'), corte = this.o.canoDe[t];
    if (!dx || !corte || q === undefined) { this.peca(ctx, n); return; }
    const c0 = corte[+q] - l[4], im = this.img;
    ctx.drawImage(im, l[0] + c0, l[1], l[2] - c0, l[3], l[4] + c0 + dx, l[5], l[2] - c0, l[3]);
    ctx.drawImage(im, l[0], l[1], c0, l[3], l[4], l[5], c0, l[3]);
  }
  silhueta(n, cor) {
    const k = n + cor;
    let o = this.guarda.get(k);
    if (o) return o;
    const l = this.P[n], q = (o = Object.assign(document.createElement('canvas'), { width: l[2], height: l[3] })).getContext('2d');
    q.drawImage(this.img, l[0], l[1], l[2], l[3], 0, 0, l[2], l[3]);
    q.globalCompositeOperation = 'source-in'; q.fillStyle = cor; q.fillRect(0, 0, l[2], l[3]);
    this.guarda.set(k, o);
    return o;
  }
  // Contorno fixo da parte escolhida: marrom por fora, amarelo por dentro, só em volta (pintado uma vez).
  contorno(ns, cor) {
    const k = 'c' + ns.join();
    let r = this.guarda.get(k);
    if (r) return r;
    const m = 16; let x0 = 1e9, y0 = 1e9, x1 = 0, y1 = 0;
    for (const n of ns) { const l = this.P[n]; x0 = Math.min(x0, l[4]); y0 = Math.min(y0, l[5]); x1 = Math.max(x1, l[4] + l[2]); y1 = Math.max(y1, l[5] + l[3]); }
    const o = Object.assign(document.createElement('canvas'), { width: x1 - x0 + 2 * m, height: y1 - y0 + 2 * m }), q = o.getContext('2d');
    for (const [raio, c] of [[9, '#3b2314'], [7, cor]]) for (let i = 0; i < 24; i++) for (const n of ns) { const l = this.P[n]; q.drawImage(this.silhueta(n, c), l[4] - x0 + m + Math.cos(i * 0.2618) * raio, l[5] - y0 + m + Math.sin(i * 0.2618) * raio); }
    q.globalCompositeOperation = 'destination-out';
    for (const n of ns) { const l = this.P[n]; q.drawImage(this.silhueta(n, '#000000'), l[4] - x0 + m, l[5] - y0 + m); }
    for (const n of ns) for (const c of ['#3b2314', cor, '#000000']) this.guarda.delete(n + c);
    r = { o, x: x0 - m, y: y0 - m };
    this.guarda.set(k, r);
    return r;
  }
  zona(parte) {
    const c = this.cena;
    return (parte === 'arma' ? [c.arma] : parte === 'lanca' ? [c.lanca] : parte === 'motor' ? [c.esteira, c.escape] : ['z-blindagem', c.blindagem]).filter(Boolean);
  }

  // ------------------------------------------------------------ o tanque na cena
  // desloc = px da tela (troca de página). Usado também pela tela Equipar (menor, para caber entre os cartões).
  desenharTanque(ctx, g, p, desloc = 0) {
    if (!this.img || !this.cena.escape && !this.cena.esteira && !this.cena.arma) return false;   // ainda sem montagem (uma parte faltando, no meio da troca, é normal)
    const s = BASE * this.cam.zoom, C = p.f.garagem.oficina, e = this.escTanque, c = this.cena, [ox, oy] = this.tela(p, 0, 0), f = this.fila[0];
    const base = 600 + C.tanqueEquipar.dx * (1 - e) / (1 - C.tanqueEquipar.escala), al = this.aparece;
    ctx.save();
    ctx.globalAlpha = al;
    ctx.translate(ox + desloc, oy); ctx.scale(s, s);
    ctx.translate(base + this.treme * 4 * Math.sin(this.t * 60), this.o.chao); ctx.scale(e, e); ctx.translate(-600, -this.o.chao);
    ctx.fillStyle = 'rgba(20,14,10,.42)'; ctx.beginPath(); ctx.ellipse(605, this.o.chao, 380, 18, 0, 0, 7); ctx.fill();
    ctx.save();
    if (this.tranco > 0.02) ctx.translate(Math.sin(this.t * 38) * this.tranco * 7, Math.sin(this.t * 61) * this.tranco * 2);
    this.peca(ctx, c.escape); this.peca(ctx, 'corpo'); this.peca(ctx, c.esteira); this.peca(ctx, c.blindagem); this.peca(ctx, c.lanca);
    const tipo = c.arma ? c.arma.split('-')[0] : '', rec = this.coice > 0.02 && this.o.recuo[tipo] ? -this.coice * this.o.recuo[tipo] : 0;
    this.arma(ctx, c.arma, rec);
    if (f && f.sai && f.t > 0) { const q = Math.pow(f.t / f.d, 2); this.peca(ctx, f.sai, 1 - q, f.camada === 'arma' ? q * 260 : -q * 170, f.camada === 'esteira' ? q * 150 : -q * 150); }
    if (this.modo === 'tanque' && g.modo === 'pagina' && !f && !desloc) { const o = this.contorno(this.zona(this.sobre), C.corContorno); ctx.drawImage(o.o, o.x, o.y); }
    ctx.restore();
    if (this.brilho) {   // luz curta na parte que acabou de encaixar: acende e apaga uma vez
      const u = 1 - this.brilho.t / 0.5;
      ctx.globalCompositeOperation = 'lighter';
      for (const n of this.zona(this.brilho.parte)) if (n !== 'z-blindagem') this.peca(ctx, n, u * 0.45);
      ctx.globalCompositeOperation = 'source-over';
    }
    if (tipo === 'raio' && this.P[c.arma]) this.luzRaio(ctx, this.P[c.arma]);
    ctx.globalAlpha = 1;
    this.desenharTiros(ctx, rec);
    ctx.restore();
    // caixa na tela (selos dos módulos)
    const x0 = ox + desloc + s * (base - 360 * e);
    g.caixaVeiculo = { x0, x1: x0 + s * 730 * e, y0: oy + s * (this.o.chao - 655 * e), y1: oy + s * this.o.chao - 20 };
    return true;
  }
  luzRaio(ctx, l) {
    const q = (l[4] + l[2] + 790) / 2, r = l[2] * 0.55, gr = ctx.createRadialGradient(q, 322, 5, q, 322, r);
    gr.addColorStop(0, 'rgba(90,220,255,' + (0.2 + 0.06 * Math.sin(this.t * 2.5)).toFixed(3) + ')'); gr.addColorStop(1, 'rgba(60,160,255,0)');
    ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = gr; ctx.fillRect(q - r, 322 - r, r * 2, r * 2); ctx.globalCompositeOperation = 'source-over';
  }
  clarao(ctx, x, z) {   // fogo na boca: forma fixa (não treme nem pisca)
    ctx.save(); ctx.translate(x, this.o.eixoArma);
    for (const [cor, e] of [['#f2741c', 1], ['#ffb531', 0.74], ['#fff3bf', 0.45]]) {
      ctx.fillStyle = cor; ctx.beginPath(); ctx.moveTo(0, -9 * z);
      for (const [a, b] of [[34, -44], [30, -17], [78, -30], [60, -9], [128, 0], [60, 9], [78, 30], [30, 17], [34, 44]]) ctx.lineTo(a * z * e, b * z * e);
      ctx.lineTo(0, 9 * z); ctx.closePath(); ctx.fill();
    }
    ctx.restore();
  }
  desenharTiros(ctx, recuo) {
    const l = this.P[this.cena.arma];
    if (this.fogo > 0 && l) this.clarao(ctx, l[4] + l[2] - 4 + recuo, this.cena.arma[0] === 'm' ? 0.42 : 1);
    ctx.lineCap = 'round';
    for (const q of this.tiros) {
      if (q.t < 0) continue;
      if (q.k === 'bala') {
        ctx.fillStyle = '#ffb13d'; ctx.beginPath(); ctx.ellipse(q.x - 22, q.y, 34, 7, 0, 0, 7); ctx.fill();
        ctx.fillStyle = '#33251a'; ctx.beginPath(); ctx.ellipse(q.x, q.y, 16, 9, 0, 0, 7); ctx.fill();
      } else if (q.k === 'risco') {
        ctx.strokeStyle = '#ffd84a'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(q.x - 46, q.y); ctx.lineTo(q.x, q.y); ctx.stroke();
      } else if (q.k === 'raio') {
        const u = 1 - q.t / q.d;
        for (const [w, cor] of [[44, 'rgba(50,150,255,.35)'], [22, 'rgba(110,220,255,.7)'], [8, '#ffffff']]) { ctx.strokeStyle = cor; ctx.lineWidth = w * Math.min(1, u * 1.6); ctx.beginPath(); ctx.moveTo(q.x - 6, q.y); ctx.lineTo(q.x + 760, q.y); ctx.stroke(); }
      } else if (q.k === 'missil') {
        ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(q.a);
        ctx.fillStyle = '#ffb13d'; ctx.beginPath(); ctx.ellipse(-26, 0, 16, 5, 0, 0, 7); ctx.fill();
        ctx.fillStyle = '#8d8f86'; ctx.strokeStyle = '#33251a'; ctx.lineWidth = 2.5; caminhoRetanguloArredondado(ctx, -18, -5, 28, 10, 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#d8402c'; ctx.beginPath(); ctx.moveTo(10, -5); ctx.lineTo(22, 0); ctx.lineTo(10, 5); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.restore();
      } else {
        ctx.fillStyle = '#ffb13d'; ctx.beginPath(); ctx.arc(q.x - q.vx * 0.018, q.y - q.vy * 0.018, 9, 0, 7); ctx.fill();
        ctx.fillStyle = '#33251a'; ctx.beginPath(); ctx.arc(q.x, q.y, 12, 0, 7); ctx.fill();
      }
    }
    for (const q of this.graos) {
      const u = 1 - q.t / q.d;
      if (q.fumo) { ctx.fillStyle = 'rgba(215,208,194,' + (u * 0.55).toFixed(3) + ')'; ctx.beginPath(); ctx.arc(q.x, q.y, q.r * (1.9 - u), 0, 7); ctx.fill(); } else {
        ctx.strokeStyle = 'rgba(255,' + (150 + 90 * u | 0) + ',' + (60 + 120 * u | 0) + ',' + u.toFixed(3) + ')'; ctx.lineWidth = 4 * u + 1;
        ctx.beginPath(); ctx.moveTo(q.x, q.y); ctx.lineTo(q.x - q.vx * 0.035, q.y - q.vy * 0.035); ctx.stroke();
      }
    }
  }

  // ------------------------------------------------------------ a página
  desenhar(ctx, g, p, telas) {
    const ui = telas.ui, t = p.f.textos, u = p.f.ui, mg = u.margem, L = p.f.garagem.layout, C = p.f.garagem.oficina, pos = g.posicaoTroca(p), id = g.paginas(p)[pos.pagina];
    g.fundo(ctx, p, true);
    if (id !== this.id) g.desenharVitrine(ctx, p, ui, pos);
    else {
      if (this.aparece < 1) { const im = imagemVitrine(p, id); if (im && !im.erro) { ctx.save(); ctx.globalAlpha = 1 - this.aparece; g.desenharIlustracao(ctx, p, ui, id, im, pos); ctx.restore(); } }
      this.desenharTanque(ctx, g, p, pos.desloc);
      if (this.banc < 0.05 && pos.vel === 0) { const b = C.selos; g.caixaVeiculo = { x0: b.x - 1, x1: b.x + 1, y0: b.y, y1: b.y }; g.desenharSelos(ctx, p, ui); }
    }
    g.desenharPoeira(ctx);
    // topo: título, páginas (LB RB) e diamantes
    ui.faixa(ctx, t.garagem, mg.x + (ui.largura(t.garagem, L.titulo) + L.titulo * 2.65) / 2, mg.y + 46, L.titulo, 'laranja', 'garagem');
    const meia = g.paginas(p).length * L.pontos * 2.2 + 44, semBanca = this.banc < 0.3;   // com a bancada aberta, o tanque chega até lá
    if (semBanca) g.pontosPagina(ctx, p, ui, L.pontos);
    if (semBanca) for (const [lado, ic] of [[-1, 'anterior'], [1, 'jogar']]) ui.icone(ctx, ic, W / 2 + lado * meia, L.pontosY, 24, { cor: u.foco.cor });
    ui.pilula(ctx, g.saldoMostrado, W - mg.x, mg.y + u.pilula.altura / 2, { muda: g.saldoT < 1 });
    if (this.modo === 'tanque' && this.banc < 0.3) {
      const alto = g.painelFicha(ctx, p, telas, g.fichaPagina(p, this.id), false);
      if (g.emUso(p, this.id)) { const P = L.painelEsquerdo; ui.faixa(ctx, t.botoes.emUso, P.x + P.largura / 2, P.y + alto + 44, 36, 'verde', 'certo'); }
      if (id === this.id && pos.vel === 0 && this.img && !this.fila.length) this.placa(ctx, ui, p);
    }
    if (this.banc > 0.01) this.bancada(ctx, g, p, ui, C);
    const f = this.fila[0];
    if (f && (f.entra || f.volta) && this.img) this.voa(ctx, p, f, C);
    if (g.gasto) {
      ctx.globalAlpha = Math.max(0, Math.min(1, (1.4 - g.gasto.t) * 2));
      ui.texto(ctx, '-' + g.gasto.valor, W - mg.x - 262, mg.y + 38 + Math.round(g.gasto.t * 14), 42, { alinhar: 'right', cor: '#ff8a6b' });
      ctx.globalAlpha = 1;
    }
    if (g.avisoTempo > 0) telas.aviso(ctx, g.aviso, L.aviso, Math.min(1, g.avisoTempo * 3));
    const fala = u.aurora.guia && !p.guia.atual && !this.prova && !this.fila.length ? this.explicacao(p) : null;   // peça em teste: o balão sai da frente
    if (fala !== g.falaAntes) { g.falaAntes = fala; g.tFala = p.tempo; }
    if (fala) {
      const q = u.aurora.posicoes.oficina;
      if (!this.cfgFala) this.cfgFala = { ...u.aurora, ...q };
      ui.balao(ctx, p.guia.retrato('melhorias'), fala, q.x, q.y, this.cfgFala, q.lado, Math.min(1, 0.4 + Math.abs(p.tempo - g.tFala) / 0.16));
    }
    ui.dicas(ctx, this.dicas(g, p), W);
  }
  dicas(g, p) {
    const d = p.f.textos.dicas, o = p.f.textos.oficina;
    if (this.modo === 'tanque') return [['DIR', d.escolher], ['A', o.pecas], ...(g.emUso(p, this.id) ? [] : [['X', d.usar]]), ['Y', d.equipar], ['LB', ''], ['RB', d.trocar], ['B', d.voltar]];
    if (this.prova) return [['DIR', d.escolher], ...(this.travada(p, this.prova) ? [] : [['A', d.comprar]]), ['X', o.testar], ['B', o.devolver]];
    const q = this.itens(p)[this.foco];
    return [...(q ? [['DIR', d.escolher], ['A', q.tem ? o.colocar : o.ver]] : []), ['X', o.testar], ['B', d.voltar]];
  }
  // Plaquinha com o nome da parte escolhida.
  placa(ctx, ui, p) {
    const o = this.contorno(this.zona(this.sobre), p.f.garagem.oficina.corContorno), s = this.o.partes[this.sobre].nome, tam = 36, w = ui.largura(s, tam) + 48, h = 58, K = p.f.estilo.paleta.contorno;
    let [x, y] = this.tela(p, o.x + o.o.width / 2, o.y);
    y = this.sobre === 'motor' ? this.tela(p, 0, o.y + o.o.height)[1] - 4 : y - h - 4;
    y = Math.min(y, p.f.ui.dicas.y - p.f.ui.dicas.altura / 2 - h - 14);   // sem encostar na barra de dicas
    x = entre(x, w / 2 + p.f.ui.margem.x, W - w / 2 - p.f.ui.margem.x);
    ui.colar(ctx, ui.peca('ofp|' + s, w, h, 6, (c) => {
      caminhoRetanguloArredondado(c, 0, 0, w, h, 14); c.fillStyle = p.f.garagem.oficina.corContorno; c.fill(); c.lineWidth = 5; c.strokeStyle = K; c.stroke();
      ui.escrita(c, s, w / 2, h / 2 + 2, tam, K, null);
    }), x - w / 2, y);
  }

  // ------------------------------------------------------------ bancada
  caixa(p, i, n) {
    const b = p.f.garagem.oficina.bancada, m = p.f.ui.margem.x, lw = Math.min((W - m * 2) / Math.max(1, n), b.vaga);
    return { x: (W - lw * n) / 2 + lw * i, y: H - b.altura + 14, w: lw, h: b.peca };
  }
  cabe(n, r) { const l = this.P[n], f = Math.min(r.w * 0.86 / l[2], (r.h - 4) / l[3], 1), w = l[2] * f, h = l[3] * f; return { x: r.x + (r.w - w) / 2, y: r.y + r.h - h, w, h }; }
  bancada(ctx, g, p, ui, C) {
    const b = C.bancada, K = p.f.estilo.paleta.contorno, l = this.parte ? this.itens(p) : [], y0 = H - b.altura, m = p.f.ui.margem.x, tab = y0 + 14 + b.peca, f0 = this.fila[0];
    ctx.save();
    ctx.translate(0, b.altura * (1 - this.banc));
    ui.colar(ctx, ui.peca('ofb', W, b.altura, 0, (c) => {
      c.fillStyle = '#6b4527'; c.fillRect(0, 0, W, b.altura);
      c.strokeStyle = '#54351d'; c.lineWidth = 3;
      for (let i = 1; i < 6; i++) { c.beginPath(); c.moveTo(0, 16 + i * b.altura / 6); c.lineTo(W, 16 + i * b.altura / 6 + (i % 2 ? 4 : -3)); c.stroke(); }
      c.fillStyle = '#9a6a3b'; c.fillRect(0, 0, W, 14); c.fillStyle = K; c.fillRect(0, 0, W, 4); c.fillRect(0, 14, W, 3);
      c.fillStyle = '#b07d47'; c.fillRect(m - 10, tab - y0, W - m * 2 + 20, 13); c.lineWidth = 4; c.strokeStyle = K; c.strokeRect(m - 10, tab - y0, W - m * 2 + 20, 13);
    }), 0, y0);
    if (this.img) l.forEach((q, i) => {
      const r = this.caixa(p, i, l.length), n = this.desenhoDe(q), k = this.cabe(n, r), f = i === this.foco, tr = this.travada(p, q);
      const fora = f && (this.prova || (f0 && f0.volta));   // a peça está no tanque (ou voltando): fica só a sombra dela
      if (f && !fora) ui.colar(ctx, ui.peca('ofl|' + Math.round(r.w), r.w + 40, b.peca + 14, 0, (c) => {
        const z = c.createRadialGradient(r.w / 2 + 20, b.peca - 20, 5, r.w / 2 + 20, b.peca - 20, r.w * 0.62);
        z.addColorStop(0, 'rgba(255,216,74,.6)'); z.addColorStop(1, 'rgba(255,216,74,0)'); c.fillStyle = z; c.fillRect(0, 0, r.w + 40, b.peca + 14);
      }), r.x - 20, y0 + 2);
      if (fora) { ctx.globalAlpha = 0.3; ctx.drawImage(this.silhueta(n, ESCURO), k.x, k.y, k.w, k.h); ctx.globalAlpha = 1; } else {
        const sobe = f ? -5 : 0;
        ctx.fillStyle = 'rgba(20,12,6,.35)'; ctx.fillRect(k.x + 4, tab - 4, k.w - 8, 4);
        this.solta(ctx, n, k.x, k.y + sobe, k.w, k.h);
        if (tr) { ctx.globalAlpha = 0.5; ctx.drawImage(this.silhueta(n, ESCURO), k.x, k.y + sobe, k.w, k.h); ctx.globalAlpha = 1; }
      }
      const c0 = this.preco(g, p, q), s = q.tem ? p.f.textos.oficina.sua : String(c0), w = Math.ceil(ui.largura(s, b.letra)) + (c0 ? 66 : 36), h = b.letra + 14, cor = f ? C.corContorno : tr ? '#a08c66' : '#f3e2bd';
      ui.colar(ctx, ui.peca('ofe|' + s + '|' + cor, w, h, 4, (c) => {
        caminhoRetanguloArredondado(c, 0, 0, w, h, 10); c.fillStyle = cor; c.fill(); c.lineWidth = 4; c.strokeStyle = K; c.stroke();
        if (c0) diamante(c, p.f.estilo, 26, h / 2, b.letra * 0.8);
        ui.escrita(c, s, w - 18, h / 2 + 2, b.letra, K, null, 'right');
      }), r.x + r.w / 2 - w / 2, tab + 8);
    });
    if (!l.length) ui.texto(ctx, p.f.textos.oficina.tudo, W / 2, y0 + 20 + b.peca / 2, 44, { cor: '#fff3dc' });
    if (this.parte) this.faixa(ctx, g, p, ui, l, y0 - b.faixa - 8);
    ctx.restore();
  }
  // Faixa fina acima da bancada: nome, efeito antes → depois, Poder e os botões.
  faixa(ctx, g, p, ui, l, y) {
    const o = p.f.textos.oficina, d = p.f.textos.dicas, pr = p.progresso, K = p.f.estilo.paleta.contorno, h = p.f.garagem.oficina.bancada.faixa;
    this.foco = Math.min(this.foco, Math.max(0, l.length - 1));
    const q = this.prova || l[this.foco], saldo = g.saldo(p);
    const chave = [this.id, this.parte, this.foco, !!this.prova, saldo, pr.armaDe(this.id), JSON.stringify(pr.niveis(this.id)), JSON.stringify(escolhaDe(p.f, pr, this.id)), this.recado && this.recado.s, ui.teclado].join('|');
    if (chave !== this.chaveFaixa) {
      this.chaveFaixa = chave;
      const e = q ? this.efeito(g, p, q) : null, tr = q && this.travada(p, q), caro = q && this.preco(g, p, q) > saldo;
      const nome = q ? this.nome(p, q) : this.o.partes[this.parte].nome;
      const meio = this.recado ? [[this.recado.s, '#b3261e']] : q ? [[e.texto, '#1f5d0c'], ...(e.poder[0] !== e.poder[1] ? [[formatar(o.poder, { a: e.poder[0], b: e.poder[1] }), '#a3480f']] : [])] : [[o.maximo, '#1f5d0c']];
      const bts = [...(q ? [['A', this.prova ? (tr ? o.faltaCurto : d.comprar) : q.tem ? o.colocar : o.ver, this.prova && (tr || caro) ? '#c9b68c' : '#8fdc6a', 'confirmar']] : []), ['B', this.prova ? o.devolver : d.voltar, '#e8d3a6', 'voltar']];
      // cabe na largura segura: se for comprido, a letra diminui (nunca abaixo da mínima)
      let tam = 36, larg;
      const conta = () => 28 + ui.largura(nome, tam) + 30 + meio.reduce((s, x) => s + ui.largura(x[0], tam - 4) + 30, 0) + bts.reduce((s, x) => s + ui.largura(x[1], tam - 4) + 84 + 12, 0) + 4;
      while ((larg = conta()) > W - p.f.ui.margem.x * 2 && tam > p.f.garagem.layout.textoMinimo + 4) tam--;
      this.vf = { nome, meio, bts, tam, larg: Math.ceil(larg) };
    }
    const v = this.vf, x0 = Math.round((W - v.larg) / 2);
    this.zonas = [];
    ui.colar(ctx, ui.peca('off|' + chave, v.larg, h, 6, (c) => {
      caminhoRetanguloArredondado(c, 0, 0, v.larg, h, 18); c.fillStyle = '#f3e2bd'; c.fill(); c.lineWidth = 5; c.strokeStyle = K; c.stroke();
      let x = 28;
      ui.escrita(c, v.nome, x, h / 2 + 2, v.tam, K, null, 'left'); x += ui.largura(v.nome, v.tam) + 30;
      for (const [s, cor] of v.meio) { ui.escrita(c, s, x, h / 2 + 2, v.tam - 4, cor, null, 'left'); x += ui.largura(s, v.tam - 4) + 30; }
      for (const [b, s, cor] of v.bts) {
        const w = ui.largura(s, v.tam - 4) + 84;
        caminhoRetanguloArredondado(c, x, 9, w, h - 18, 14); c.fillStyle = cor; c.fill(); c.lineWidth = 4; c.strokeStyle = K; c.stroke();
        if (ui.teclado) { caminhoCirculo(c, x + 32, h / 2, 19); c.fillStyle = '#fff3dc'; c.fill(); c.lineWidth = 3; c.stroke(); ui.escrita(c, b === 'A' ? '↵' : '⌫', x + 32, h / 2 + 1, 24, K, null); } else ui.pintarBotaoControle(c, b, x + 32, h / 2, 21);
        ui.escrita(c, s, x + 62, h / 2 + 2, v.tam - 4, K, null, 'left');
        x += w + 12;
      }
    }), x0, y);
    let x = v.larg - 4;
    for (const [, s, , acao] of [...v.bts].reverse()) { const w = ui.largura(s, v.tam - 4) + 84; x -= w + 12; this.zonas.push({ x: x0 + x + 12, y, w, h, acao }); }
  }
  // A peça voando entre a bancada e o tanque.
  voa(ctx, p, f, C) {
    const n = f.entra || f.volta, r = this.caixa(p, f.de.i, f.de.n), b = this.cabe(n, r), u = Math.min(1, f.t / f.d), i = f.volta ? 1 - lento(u) : u, S = BASE * this.cam.zoom;
    r.y += C.bancada.altura * (1 - this.banc);
    if (n[0] === 'a') {   // arma: voa até a frente do soquete e desliza para dentro dele
      const l = this.P[n], q = lento(Math.min(1, i / 0.62)), s = i < 0.62 ? 1 : 1 - Math.pow((i - 0.62) / 0.38, 2), [x1, y1] = this.tela(p, l[4] + s * 150, l[5]), w = b.w + (l[2] * S - b.w) * q;
      this.solta(ctx, n, b.x + (x1 - b.x) * q, b.y + (y1 - b.y) * q - Math.sin(q * Math.PI) * H * 0.06, w, w * l[3] / l[2]);
      return;
    }
    const nv = 'n' + n.slice(1), cx = b.x + b.w / 2, cy = b.y + b.h / 2;
    if (this.P[nv]) {   // peça de ponta: chega de lado e desliza até rosquear
      const l = this.P[nv], k = Math.min(1, i / 0.55), q = lento(k), s = i < 0.55 ? 1 : 1 - lento((i - 0.55) / 0.45), [x1, y1] = this.tela(p, l[4] + s * 130, l[5]), w = l[2] * S, h = l[3] * S;
      const x = cx + (x1 + w / 2 - cx) * q, y = cy + (y1 + h / 2 - cy) * q - Math.sin(q * Math.PI) * H * 0.06, m = Math.max(0, Math.min(1, (k - 0.45) / 0.4)), z = 1 + (Math.max(w, h) / Math.max(b.w, b.h) - 1) * q * 0.6;
      this.solta(ctx, n, x - b.w * z / 2, y - b.h * z / 2, b.w * z, b.h * z, 1 - m); this.solta(ctx, nv, x - w / 2, y - h / 2, w, h, m);
      return;
    }
    const a = this.o.alvo[n.slice(2)], k = lento(Math.min(1, i / 0.9)), [x1, y1] = this.tela(p, a[0], a[1]), w = b.w * (1 - k) + Math.min(b.w, 130 * S) * k, h = w * b.h / b.w;
    this.solta(ctx, n, cx + (x1 - cx) * k - w / 2, cy + (y1 - cy) * k - Math.sin(k * Math.PI) * H * 0.1 - h / 2, w, h, i > 0.9 ? 1 - (i - 0.9) / 0.1 : 1);
  }

  // ------------------------------------------------------------ mouse (só nesta página)
  // Um clique logo depois de um botão do controle é ignorado: navegador que transforma o controle em cursor não aperta duas vezes.
  ligarMouse(p) {
    if (this.ratoLigado) return;
    this.ratoLigado = true;
    const tela = p.tela.ctx.canvas, pos = (e) => { const r = tela.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * W, y: (e.clientY - r.top) / r.height * H }; };
    tela.addEventListener('pointermove', (e) => { if (p.estado === 'garagem') this.mouse = { ...pos(e), clique: this.mouse && this.mouse.clique }; });
    tela.addEventListener('click', (e) => { if (p.estado === 'garagem') this.mouse = { ...pos(e), clique: true }; });
  }
  lerMouse(g, p) {
    const m = this.mouse, n = p.entrada.contadorBotoes;
    if (n !== this.botoesAntes) { this.botoesAntes = n; this.tBotao = this.t; }
    this.mouse = null;
    if (!m || !this.img || this.t - (this.tBotao ?? -9) < 0.6) return null;
    if (this.modo !== 'tanque') {
      for (const z of m.clique ? this.zonas || [] : []) if (m.x >= z.x && m.x <= z.x + z.w && m.y >= z.y && m.y <= z.y + z.h) return z.acao;
      if (m.y > H - p.f.garagem.oficina.bancada.altura) {
        const l = this.itens(p), i = l.findIndex((q, k) => { const r = this.caixa(p, k, l.length); return m.x >= r.x && m.x < r.x + r.w; });
        if (i < 0 || (this.prova && !m.clique) || (this.fila.length && !this.prova)) return null;
        if (!m.clique) { if (i !== this.foco) { this.foco = i; this.recado = null; } return null; }
        if (this.prova) { if (i === this.foco) return 'voltar'; this.largar(p); }
        this.foco = i;
        return 'confirmar';
      }
      if (!m.clique) return null;
    }
    const s = BASE * this.cam.zoom, q = this.parteEm((m.x - W / 2) / s + this.cam.x, (m.y - this.meioY(p)) / s + this.cam.y);
    if (!q) return null;
    if (this.modo === 'tanque' && q !== this.sobre) { this.sobre = q; if (!m.clique) p.sons.interface('menuNavegar'); }
    if (!m.clique) return null;
    if (this.modo !== 'tanque' && q === this.parte) { if (!this.fila.length) this.demonstrar(p, q); return null; }
    this.sobre = q;
    return 'parte';
  }
  bate(n, x, y, folga) {
    const l = this.P[n];
    if (!l) return false;
    const u = x - l[4], v = y - l[5];
    if (u < -folga || v < -folga || u > l[2] + folga || v > l[3] + folga) return false;
    if (folga) return true;
    const g = this.toque || (this.toque = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true }));
    g.clearRect(0, 0, 1, 1); g.drawImage(this.img, l[0] + u, l[1] + v, 1, 1, 0, 0, 1, 1);
    return g.getImageData(0, 0, 1, 1).data[3] > 40;
  }
  parteEm(x, y) {
    for (const q of ['arma', 'lanca']) if (this.zona(q).some((n) => this.bate(n, x, y, 14))) return q;
    if (this.bate(this.cena.escape, x, y, 12) || (y > 530 && this.bate(this.cena.esteira, x, y, 0))) return 'motor';
    if (this.zona('blindagem').some((n) => this.bate(n, x, y, 0))) return 'blindagem';
    return y > 545 && y < 690 && x > 240 && x < 960 ? 'motor' : null;
  }
}
