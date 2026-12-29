// ============================================================================
// GARAGEM NOVA (v0.38.0): a parte é escolhida NO PRÓPRIO TANQUE e a peça voa da bancada e encaixa.
// Vale para tanque com "garagem.oficina" na ficha (Tatu e, desde a v0.41.0, Lebre e Jabuti); os outros usam a garagem de sempre (garagem.js),
// que chama esta daqui na página dele: atualizar(), desenhar() e desenharTanque() (telas Equipar e troca de página).
//   modo 'tanque':  direcional ou analógico escolhe a parte (contorno fixo + plaquinha). A abre a bancada.
//   modo 'bancada': as peças da parte. A = VER (voa, encaixa e demonstra). B fecha.
//   modo 'prova':   a peça está no tanque, mas NÃO foi comprada. A compra, B devolve. Sair de qualquer jeito devolve.
// Comando dado no meio de uma animação não se perde nem corta: fica guardado (vale o último), a animação acelera e só
// então ele é executado (guardar()). Nenhum desenho aparece ou some de um quadro para o outro (v0.38.1).
// Nada é gasto nem gravado fora de comprar() e colocar(). Posições e peças: data/oficina/; tempos: data/garagem.js, "oficina".
// Os atlas grandes (um por tanque, mais o das armas, que serve em todos) só são pedidos com a página do tanque aberta: ficam o
// atual e o anterior, e tudo é solto quando a garagem fecha (soltar()).
// ============================================================================
import { formatar } from '../engine/matematica.js';
import { imagem, temImagem, soltarImagens } from '../engine/imagens.js';
import { caminhoRetanguloArredondado, caminhoCirculo, diamante } from '../engine/desenho.js';
import { pintarRobo, caixaRobo, roboPronto, versaoRobo, BASE_ROBO } from '../engine/robo.js';
import { OlharRobo } from './olhar-robo.js';
import { imagemVitrine } from './figuras.js';
import { montar, poderTotal, escolhaDe, armaDaCasa } from './equipar.js';

const W = 1920, H = 1080, HX = -235, HY = -97, HL = 1680, HA = 945, BASE = W / HL;   // HX.. = onde o hangar fica na cena
const FORA = { x: HX + HL / 2, y: HY + HA / 2, zoom: 1 };                            // a câmera da garagem de sempre
const ORDEM = ['motor', 'blindagem', 'lanca', 'arma'], SOBE = 5, NIVEIS = 5, ESCURO = '#1d130b';
const ARMA = /^(?:[abo]-)?(canhao|dupla|pesado|metra|raio)-(\d)$/;
const lento = (u) => 1 - Math.pow(1 - u, 3), entre = (v, a, b) => (a > b ? (a + b) / 2 : Math.max(a, Math.min(b, v)));
const num = (x) => String(x >= 100 ? Math.round(x) : Math.round(x * 10) / 10).replace('.', ',');

export class Oficina {
  constructor() {
    this.modo = 'tanque'; this.sobre = 'arma'; this.parte = null; this.foco = 0;
    this.prova = null;        // a peça em teste (item da bancada); null = nada em teste
    this.cena = {};           // camada -> nome do desenho
    this.fila = [];           // passos da animação em curso
    this.guardado = null;     // comando esperando a animação acabar: { fn, fechada }
    this.repete = null;       // botão da garagem (LB, RB, Y) que esperou e deve valer agora
    this.levadas = new Set(); // peças que não estão na bancada (no tanque em teste, ou voando)
    this.vagas = new Map();   // onde cada peça da bancada está desenhada: ela desliza até o lugar, sem pular
    this.ordemArmas = [];     // as outras armas, na ordem da bancada
    this.graos = []; this.tiros = []; this.brilho = null;
    this.treme = 0; this.coice = 0; this.tranco = 0; this.fogo = 0;
    this.t = 0; this.banc = 0; this.recado = null;
    this.cam = { ...FORA }; this.escTanque = 1; this.aparece = 0; this.semFolha = 0;
    this.guarda = new Map();  // silhuetas e contornos já pintados
    this.eixo = null;         // o analógico está empurrado para este lado
    this.mouse = null; this.id = null; this.arquivo = null; this.folhas = [];
    this.remendos = new Map();   // folha do tanque -> remendo dela: saem juntos da memória
  }

  // ------------------------------------------------------------ dados
  fichaDe(p, id) { const v = p.f.veiculos[id]; return (p.progresso && v && v.garagem && v.garagem.oficina) || null; }
  ativa(g, p) { const id = g.idPagina(p); return !!this.fichaDe(p, id) && g.possui(p, id); }
  usarFicha(p, id) {
    if (this.id === id) return;
    const o = this.o = this.fichaDe(p, id), A = this.A = o.armas, [ex, ey] = o.eixo, fundo = this.guarda.get('fundo');
    this.id = id; this.vRobo = null; this.P = { ...o.pecas }; this.guarda.clear(); if (fundo) this.guarda.set('fundo', fundo);
    this.troca = { ...o.troca, ...A.troca }; this.alvo = { ...o.alvo };
    for (const k in A.alvo) this.alvo[k] = [A.alvo[k][0] + ex, A.alvo[k][1] + ey];
    // v0.41.0: as armas têm folha própria e posição contada do encaixe: aqui elas vão para o encaixe DESTE tanque
    for (const k in A.pecas) {
      const [x, y, l, a, px, py] = A.pecas[k], q = this.P[k] = k[0] === 'i' ? [x, y, l, a, 0, 0] : [x, y, l, a, px + ex, py + ey];
      q.arma = true; if (o.encaixe) q.remendo = o.encaixe.pecas[k];
      if (/^[a-z]+-\d$/.test(k)) this.P['a-' + k] = q;   // 'a-canhao-3' = a arma na bancada e voando
    }
  }
  // De que imagem sai a peça l: um desenho próprio (o robô), a folha das armas ou a do tanque.
  fonte(l) { return l[6] || (l.arma ? imagem(this.A.arquivo).img : this.img); }
  // v0.47.1: o pedaço pintado da arma, na cor deste tanque, por cima da peça l desenhada em (x, y) no tamanho z.
  // de, ate = só esta faixa da peça (no tiro o cano corre e o soquete fica).
  remendar(ctx, l, x, y, z = 1, de = 0, ate = 1e9) {
    const r = l.remendo, im = r && imagem(this.o.encaixe.arquivo);
    if (!r || !im.pronta) return;
    const a = Math.max(de, r[4]), b = Math.min(ate, r[4] + r[2]);
    if (b > a) ctx.drawImage(im.img, r[0] + a - r[4], r[1], b - a, r[3], x + a * z, y + r[5] * z, (b - a) * z, r[3] * z);
  }
  // v0.41.0: a página mostrada é de outro tanque: troca de ficha e pede a folha dele. A do tanque anterior fica guardada.
  mostrar(p, id) {
    if (this.id !== null) this.recolher();
    this.parte = null; this.vagas.clear(); this.ordemArmas = []; this.luzRaio01 = 0; this.pecaRaio = null; this.sobre = 'arma';
    this.usarFicha(p, id); this.arquivo = this.o.arquivo;
    imagem(this.arquivo); imagem(this.A.arquivo); if (this.o.encaixe) { imagem(this.o.encaixe.arquivo); this.remendos.set(this.arquivo, this.o.encaixe.arquivo); }
    this.folhas = [this.arquivo, ...this.folhas.filter((q) => q !== this.arquivo)];
    for (const q of this.folhas.splice(2)) this.soltarFolha(q);
    this.escTanque = this.o.escala || 1; this.montar(p); this.aparece = this.img ? 1 : 0; this.semFolha = 0;
  }
  // A folha deste tanque ainda está chegando? A página espera com a plataforma vazia, sem mostrar o desenho antigo. Demorou ou falhou: aí sim, ele.
  get chegando() { return !this.img && this.semFolha < 4 && ![this.arquivo, this.A.arquivo].some((q) => imagem(q).erro); }
  soltarFolha(arq) {
    const r = this.remendos.get(arq); if (r) { this.remendos.delete(arq); this.soltarFolha(r); }
    if (temImagem(arq)) { const im = imagem(arq).img; im.onerror = im.onload = null; soltarImagens([arq]); im.removeAttribute('src'); }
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
    for (const a of this.outrasArmas(pr, eq)) l.push({ tipo: 'arma', arma: a, grupo: this.desenhoArma(p, a), tem: pr.possuiArma(a), i: pr.nivelArma(a), tranca: pr.trancaDaArma(a) });
    return l;
  }
  // A arma que sai do tanque fica no lugar da que entrou (trocarOrdem).
  outrasArmas(pr, eq) {
    const l = pr.armasDe(this.id).filter((a) => a !== eq), o = this.ordemArmas;
    if (o.length !== l.length || !l.every((a) => o.includes(a))) this.ordemArmas = l;
    return this.ordemArmas;
  }
  trocarOrdem(entra, sai) { const i = this.ordemArmas.indexOf(entra); if (i >= 0) this.ordemArmas[i] = sai; }
  chave(q) { return q.tipo === 'arma' ? 'a-' + q.grupo : 'i-' + q.grupo + '-' + q.i; }   // o nome da peça na bancada
  desenhoDe(q) { return (q.tipo === 'arma' ? 'a-' : 'i-') + q.grupo + '-' + q.i; }
  preco(g, p, q) {
    if (q.tipo === 'arma') return q.tem || q.tranca ? 0 : p.f.armas[q.arma].loja.preco;
    return g.custo(p, p.f.veiculos[this.id].garagem.melhorias[this.o.partes[this.parte].melhoria], q.i - 1);
  }
  // Só dá para olhar: falta a peça de antes, ou a arma vem com um tanque que ainda não foi comprado (v0.41.0).
  travada(p, q) { return q.tipo === 'peca' ? q.i > this.nivel(p, this.parte) + 1 : !!q.tranca; }
  textoTranca(p, q) { const g = p.f.veiculos[q.tranca].garagem, o = p.f.textos.oficina; return formatar(g.feminino ? o.trancadaA : o.trancadaO, { nome: g.nome }); }
  // Selo "Arma da casa: +10%" da arma neste tanque, ou null.
  seloCasa(p, arma) { const m = arma && armaDaCasa(p.f, this.id, arma); return m ? formatar(p.f.textos.oficina.casa, { n: Math.round((m - 1) * 100) }) : null; }
  rotuloA(p, q) { const o = p.f.textos.oficina; return q.tem ? o.colocar : o.ver; }   // o que o botão A faz com a peça escolhida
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
    for (const f of this.fila) if (f.equipa) this.pr.equiparArma(this.id, f.equipa);   // a arma já escolhida vale, mesmo sem ver o fim
    this.modo = 'tanque'; this.prova = null; this.fila.length = 0; this.tiros.length = 0; this.foco = 0; this.fogo = 0; this.recado = null; this.brilho = null;
    this.guardado = null; this.levadas.clear();
  }
  abrir(p) {
    this.pr = p.progresso; this.recolher(); this.repete = null; this.parte = null; this.vagas.clear(); this.luzRaio01 = 0; this.banc = 0; this.cam = { ...FORA }; this.escTanque = 1; this.graos.length = 0; this.eixo = 'preso';
    this.id = null; this.cena = {};   // a ficha certa entra com a página (mostrar(), chamado por animar())
    this.ligarMouse(p);
  }
  soltar() {
    if (!this.arquivo) return;
    for (const q of [...this.folhas, this.A.arquivo]) this.soltarFolha(q);
    this.folhas = []; this.guarda.clear(); this.toque = null; this.arquivo = null; this.recolher(); this.graos.length = 0;
  }
  get pixels() { let n = 0; for (const o of this.guarda.values()) { const c = o.o || o; n += (c.width || 0) * (c.height || 0); } return n; }   // desenhos guardados (diagnóstico de memória)
  get img() { if (!this.arquivo) return null; const r = imagem(this.arquivo); const e = this.o.encaixe && imagem(this.o.encaixe.arquivo); return r.pronta && imagem(this.A.arquivo).pronta && (!e || e.pronta || e.erro) ? r.img : null; }

  // ------------------------------------------------------------ controle
  // Analógico: um empurrão = um passo (solta para andar de novo).
  empurrao(p) {
    const v = p.entrada.analogico(), x = v.x, y = v.y, m = Math.max(Math.abs(x), Math.abs(y));
    if (this.eixo) { if (m < 0.35) this.eixo = null; return null; }
    if (m < 0.6) return null;
    return (this.eixo = Math.abs(x) > Math.abs(y) ? (x > 0 ? 'direita' : 'esquerda') : y > 0 ? 'baixo' : 'cima');
  }
  // Está no meio de uma peça voando? (a espera antes da demonstração não conta)
  get ocupado() { return this.fila.some((f) => !f.demo); }
  // Guarda o comando para o fim da animação (que acelera). fechada = só depois que a bancada descer.
  guardar(fn, fechada = false) { this.guardado = { fn, fechada }; }
  // Botão que é da garagem (trocar de página, Equipar): antes, tudo volta para o lugar e a bancada fecha.
  sairCom(p, botao) {
    const de = () => this.sairCom(p, botao);
    if (this.ocupado) return this.guardar(de);
    if (this.prova) { this.devolver(p); return this.guardar(de); }
    if (this.modo !== 'tanque') { this.modo = 'tanque'; this.recado = null; }
    this.guardar(() => { this.repete = botao; }, true);
  }
  // Devolve true quando cuidou do botão; false = a garagem trata (LB, RB, X usar, Y equipar, B sair).
  atualizar(g, p, dt, ap) {
    if (this.id !== g.idPagina(p)) { this.mouse = null; return false; }   // o tanque de antes ainda está saindo
    const c = this.guardado;
    if (c && !this.ocupado && (!c.fechada || this.banc < 0.03)) { this.guardado = null; this.fila.length = 0; c.fn(); if (this.repete) return true; }
    const anda = this.empurrao(p), s = p.sons;
    const dir = ap('menuEsquerda') ? 'esquerda' : ap('menuDireita') ? 'direita' : ap('menuCima') ? 'cima' : ap('menuBaixo') ? 'baixo' : anda;
    const rato = this.lerMouse(g, p);
    for (const b of ['habilidadeLb', 'habilidadeRb', ...(this.modo === 'tanque' ? ['especial'] : [])]) if (ap(b)) {
      if (this.modo === 'tanque' && this.banc < 0.03) return false;
      this.sairCom(p, b); return true;
    }
    if (this.modo === 'tanque') {
      const v = dir && (this.sobre === 'robo' ? this.o.robo : this.o.partes[this.sobre]).vizinhas[dir];
      if (v) { this.sobre = v; s.interface('menuNavegar'); }
      if (this.sobre === 'robo' && (ap('confirmar') || rato === 'parte')) { g.oficinaRobo.abrir(g, p); return true; }
      if (ap('confirmar') || rato === 'parte') { this.abrirBancada(p, this.sobre); return true; }
      return false;
    }
    if (ap('sair') || rato === 'voltar') this.voltar(p);
    else if (rato === 'parte') this.abrirBancada(p, this.sobre);
    else if (rato && rato.item) { if (rato.toque) this.tocarItem(g, p, rato.item); else this.escolher(g, p, rato.item); }
    else if (dir === 'esquerda' || dir === 'direita') this.mover(p, dir);
    else if (ap('turbo')) this.testar(p);
    else if (ap('confirmar') || rato === 'confirmar') this.confirmar(g, p);
    return true;
  }
  abrirBancada(p, parte) {
    const de = () => this.abrirBancada(p, parte);
    if (this.ocupado) return this.guardar(de);
    if (this.prova) { this.devolver(p); return this.guardar(de); }
    this.fila.length = 0; this.parte = parte; this.sobre = parte; this.modo = 'bancada'; this.foco = 0; this.recado = null;
    p.guia.atual = null; p.sons.interface('menuConfirmar');
  }
  voltar(p) {
    if (this.ocupado) return this.guardar(() => this.voltar(p));
    if (this.prova) return this.devolver(p);
    this.fila.length = 0; this.modo = 'tanque'; this.recado = null; p.sons.interface('menuVoltar');
  }
  mover(p, dir) {
    if (this.ocupado) return this.guardar(() => this.mover(p, dir));
    if (this.prova) { this.devolver(p); return this.guardar(() => this.mover(p, dir)); }
    const n = this.itens(p).length;
    if (!n) return;
    this.foco = (this.foco + (dir === 'direita' ? 1 : n - 1)) % n; this.recado = null; p.sons.interface('menuNavegar');
  }
  testar(p) { if (this.ocupado) this.guardar(() => this.testar(p)); else { this.fila.length = 0; this.demonstrar(p, this.parte); } }
  // Toque numa peça da bancada (v0.40.0): o primeiro escolhe; na já escolhida, o mesmo que A. Comprar, só no botão.
  tocarItem(g, p, chave) {
    if (this.ocupado) return this.guardar(() => this.tocarItem(g, p, chave));
    if (this.prova) { if (this.chave(this.prova) !== chave) { this.devolver(p); this.guardar(() => this.tocarItem(g, p, chave)); } return; }
    const i = this.itens(p).findIndex((q) => this.chave(q) === chave);
    if (i === this.foco) return this.confirmar(g, p);
    if (i >= 0) { this.foco = i; this.recado = null; p.sons.interface('menuNavegar'); }
  }
  // Clique numa peça da bancada (nome dela em chave()).
  escolher(g, p, chave) {
    const de = () => this.escolher(g, p, chave), a = this.prova;
    if (this.ocupado) return this.guardar(de);
    if (a && this.chave(a) === chave) return this.devolver(p);
    const l = this.itens(p), i = l.findIndex((q) => this.chave(q) === chave);
    if (i < 0) return;
    if (a && !(a.tipo === 'arma' && l[i].tipo === 'arma')) { this.devolver(p); return this.guardar(de); }
    const antes = a && { q: a, i: l.findIndex((q) => this.chave(q) === this.chave(a)) };
    this.prova = null; this.modo = 'bancada'; this.foco = i; this.recado = null;
    this.ver(p, l[i], antes);
  }
  confirmar(g, p) {
    if (this.ocupado) return this.guardar(() => this.confirmar(g, p));
    if (this.prova) { this.comprar(g, p); return; }
    const q = this.itens(p)[this.foco];
    if (q) this.ver(p, q); else this.testar(p);
  }
  // A arma vai sair: o que ainda ia ser atirado não sai mais, e o raio apaga depressa. O que já voa segue.
  calar() {
    this.fogo = 0; this.tiros = this.tiros.filter((q) => q.t >= 0);
    for (const q of this.tiros) if (q.k === 'raio') q.t = Math.max(q.t, q.d - 0.2);
  }
  // antes = { q, i }: outra arma que estava em teste (volta voando para a bancada antes de a nova entrar)
  ver(p, q, antes = null) {
    const T = p.f.garagem.oficina.tempos, n = this.itens(p).length, l = [];
    this.recado = null; this.calar();
    if (q.tipo === 'arma') {
      if (antes) l.push({ t: 0, d: T.devolver, volta: this.desenhoDe(antes.q), chave: this.chave(antes.q), de: { i: antes.i, n }, muda: { arma: null } });
      else l.push({ t: 0, d: T.armaSai, sai: this.cena.arma, camada: 'arma', base: null });
      l.push({ t: 0, d: T.armaEntra, entra: this.desenhoDe(q), chave: this.chave(q), de: { i: this.foco, n }, fim: { arma: q.grupo + '-' + q.i }, parte: 'arma', equipa: q.tem ? q.arma : null });
      if (!q.tem) { this.prova = q; this.modo = 'prova'; }
    } else {
      const n0 = this.nivel(p, this.parte), k0 = this.pressa(p, q.i - n0);
      for (let i = n0 + 1; i <= q.i; i++) {
        const k = q.grupo + '-' + i, tr = this.troca[k];
        if (tr) l.push({ t: 0, d: T.sai * k0, sai: tr[1], camada: tr[0], base: tr[2] });
        l.push({ t: 0, d: (this.P['n-' + k] ? T.entraPonta : T.entra) * k0, entra: 'i-' + k, chave: 'i-' + k, tr: i > n0 + 1, de: { i: this.foco - (q.i - i), n }, fim: this.montagem(p, this.parte, i, q.grupo), parte: this.parte });
      }
      this.prova = q; this.modo = 'prova';
    }
    l.push({ t: 0, d: T.demonstrar, demo: this.parte });
    this.fila = l;
  }
  pressa(p, quantas) { return Math.pow(p.f.garagem.oficina.tempos.varias, Math.min(2, quantas - 1)); }   // várias peças de uma vez: mais depressa
  // O que estava em teste volta voando para a bancada, peça por peça; só depois a antiga entra de novo.
  devolver(p) {
    const q = this.prova, T = p.f.garagem.oficina.tempos, n = this.itens(p).length, l = [];
    this.prova = null; this.modo = 'bancada'; this.recado = null; this.calar();
    if (q.tipo === 'arma') {
      const eq = p.progresso.armaDe(this.id);
      l.push({ t: 0, d: T.devolver, volta: this.desenhoDe(q), chave: this.chave(q), de: { i: this.foco, n }, muda: { arma: null } });
      l.push({ t: 0, d: T.armaSai, chega: this.desenhoArma(p, eq) + '-' + p.progresso.nivelArma(eq), camada: 'arma' });
    } else {
      const n0 = this.nivel(p, this.parte), k0 = this.pressa(p, q.i - n0);
      for (let i = q.i; i > n0; i--) {
        const k = q.grupo + '-' + i, tr = this.troca[k], antes = this.montagem(p, this.parte, i - 1, q.grupo);
        l.push({ t: 0, d: T.devolver * k0, volta: 'i-' + k, chave: 'i-' + k, tr: i > n0 + 1, de: { i: this.foco - (q.i - i), n }, muda: tr ? { ...antes, [tr[0]]: tr[2] } : antes });
        if (tr) l.push({ t: 0, d: T.sai * k0, chega: tr[1], camada: tr[0], fim: antes });
      }
    }
    this.fila = l;
  }
  comprar(g, p) {
    const q = this.prova, t = p.f.textos, S = p.f.garagem.sons, pr = p.progresso, preco = this.preco(g, p, q), saldo = g.saldo(p), eq = pr.armaDe(this.id);
    const nao = (s) => { p.sons.tocar(S.negado); this.recado = { s, t: 2.4 }; };
    if (q.tranca) return nao(this.textoTranca(p, q));
    if (this.travada(p, q)) return nao(t.oficina.faltaAnterior);
    if (saldo < preco) return nao(formatar(t.garagemFaltamAviso, { n: preco - saldo }));
    const mid = this.o.partes[this.parte].melhoria;
    const ok = q.tipo === 'arma' ? pr.comprarArma(this.id, q.arma, preco) : pr.melhorar(this.id, mid, preco, p.f.veiculos[this.id].garagem.melhorias[mid].niveis.length);
    if (!ok) return nao(t.garagemNivelMaximo);
    p.sons.tocar(q.tipo === 'arma' ? S.comprar : S.melhorar);
    g.comecarGasto(saldo, preco);
    this.prova = null; this.modo = 'bancada'; this.recado = null; this.fila.length = 0; this.levadas.clear();
    if (q.tipo === 'arma') this.assumir(p, q.arma, eq); else this.foco = 0;
    this.montar(p);
    this.brilho = { parte: this.parte, t: 0 }; this.faiscas(p, this.parte, 60); this.treme = 1;
  }
  // A arma nova é a do tanque: a antiga fica no lugar dela na bancada, e o foco fica ali.
  assumir(p, nova, antiga) {
    this.trocarOrdem(nova, antiga);
    this.foco = Math.max(0, this.itens(p).findIndex((q) => q.tipo === 'arma' && q.arma === antiga));
  }

  // ------------------------------------------------------------ animação (passo fixo do jogo)
  animar(g, p, dt, dentro) {
    (this.olhar || (this.olhar = new OlharRobo(p.f.robo.olhar))).sozinho(dt);
    const na = g.paginas(p)[g.posicaoTroca(p).pagina];
    if (na !== this.id && this.fichaDe(p, na) && g.possui(p, na)) this.mostrar(p, na);
    else if (dentro === false && this.fichaDe(p, g.idPagina(p)) && g.possui(p, g.idPagina(p))) imagem(this.fichaDe(p, g.idPagina(p)).arquivo);   // já vai baixando enquanto o outro sai
    if (!this.id) return;
    const C = p.f.garagem.oficina, k = 1 - Math.exp(-C.camera.seguir * dt), ab = dentro && this.modo !== 'tanque';
    this.t += dt; this.prepararRobo();
    if (this.img) this.aparece = Math.min(1, this.aparece + dt / 0.25); else this.semFolha += dt;
    this.banc += ((ab ? 1 : 0) - this.banc) * Math.min(1, k * (this.guardado && this.guardado.fechada ? 2.6 : 1.4)); if (this.banc < 0.002 && !ab) this.banc = 0;
    if (!this.banc) this.vagas.clear();
    const lr = this.cena.arma && this.cena.arma.startsWith('raio') ? 1 : 0;   // o brilho do canhão de raio acende e apaga devagar
    this.luzRaio01 = Math.max(0, Math.min(1, (this.luzRaio01 || 0) + (lr ? 1 : -4) * dt * 1.6)); if (lr) this.pecaRaio = this.P[this.cena.arma];
    // câmera: nunca mostra fora do hangar
    const c = this.cam, q = !dentro ? FORA : ab ? { x: this.o.partes[this.parte].mira[0], y: this.o.partes[this.parte].mira[1], zoom: this.o.partes[this.parte].zoom } : this.o.camera || C.camera.tanque;
    c.zoom += (q.zoom - c.zoom) * k;
    const s = BASE * c.zoom, cy = this.meioY(p);
    c.x += (entre(q.x, HX + W / 2 / s, HX + HL - W / 2 / s) - c.x) * k;
    c.y += (entre(q.y, HY + cy / s, HY + HA - (H - C.bancada.altura * this.banc - cy) / s) - c.y) * k;
    if (!dentro && Math.abs(c.zoom - 1) < 0.0005) Object.assign(c, FORA);
    const e = g.modo !== 'pagina' ? C.tanqueEquipar.escala : ab ? 1 : this.o.escala || 1;
    this.escTanque += (e - this.escTanque) * Math.min(1, k * 1.5); if (Math.abs(e - this.escTanque) < 0.001) this.escTanque = e;
    this.treme *= Math.exp(-7 * dt); this.coice *= Math.exp(-6 * dt); this.tranco *= Math.exp(-3 * dt); this.fogo = Math.max(0, this.fogo - dt);
    if (this.recado && (this.recado.t -= dt) <= 0) this.recado = null;
    if (this.brilho && (this.brilho.t += dt) >= 0.5) this.brilho = null;
    if (this.fila.length) this.passo(p, dt); else if (!this.prova) this.montar(p);
    this.andarTiros(p, dt);
  }
  // Começo de um passo: o que muda na cena na hora (o desenho que sai continua aparecendo, por cima, no mesmo lugar).
  comecar(p, f) {
    f.ini = true;
    const S = p.f.garagem.oficina.sons, troca = f.sai ? { [f.camada]: f.base } : f.muda;
    if (f.sai || f.volta || (f.entra && f.chave[0] !== 'a')) p.sons.tocar(S.voar);
    if (f.entra) this.levadas.add(f.chave);
    if (f.volta && !this.exata(f.volta)) { f.antes = {}; for (const k in troca) if (troca[k] !== this.cena[k]) f.antes[k] = this.cena[k]; }
    if (troca) Object.assign(this.cena, troca);
  }
  passo(p, dt) {
    const f = this.fila[0], S = p.f.garagem.oficina.sons;
    if (!f.ini) this.comecar(p, f);
    f.t += dt * (this.guardado ? p.f.garagem.oficina.tempos.pressa : 1);
    if (f.t < f.d) return;
    if (f.entra) { Object.assign(this.cena, f.fim); this.faiscas(p, f.parte, 30); this.treme = 0.8; this.brilho = { parte: f.parte, t: 0.15 }; p.sons.tocar(S.encaixar); }
    if (f.chega) { if (f.fim) Object.assign(this.cena, f.fim); else this.cena[f.camada] = f.chega; p.sons.tocar(S.encaixar); }
    if (f.volta) this.levadas.delete(f.chave);
    if (f.equipa) { const eq = p.progresso.armaDe(this.id); p.progresso.equiparArma(this.id, f.equipa); this.levadas.clear(); this.assumir(p, f.equipa, eq); }
    this.fila.shift();
    if (f.demo && !this.guardado) this.demonstrar(p, f.demo);
  }
  // Peças que chegam no lugar certo já com o desenho de verdade: arma inteira e peças de ponta (n-).
  // As outras são só o ícone da bancada: a peça do tanque aparece aos poucos enquanto ele some.
  exata(n) { return n[0] === 'a' || !!this.P['n' + n.slice(1)]; }
  // { camadas, al } = desenhos que estão aparecendo ou sumindo por cima da cena, neste instante.
  passagem(f) {
    if (!f || !f.ini) return null;
    const u = Math.min(1, f.t / f.d);
    if (f.entra && !this.exata(f.entra)) return u > 0.75 ? { camadas: f.fim, al: (u - 0.75) / 0.25 } : null;
    return f.antes && u < 0.25 ? { camadas: f.antes, al: 1 - u / 0.25 } : null;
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
    const y = this.o.eixo[1], som = (s) => s && p.sons.tocar(s), S = p.f.garagem.oficina.sons;
    if (parte === 'arma') {
      const l = this.P[this.cena.arma], tipo = this.cena.arma.split('-')[0], x = l[4] + l[2] - 4;
      const arma = p.progresso.armasDe(this.id).find((a) => this.desenhoArma(p, a) === tipo);
      if (tipo === 'canhao' || tipo === 'pesado') {
        this.tiros.push({ k: 'bala', x, y, vx: 1500, t: 0, d: 1.2 }); this.coice = 1; this.treme = 0.8; this.fogo = 0.09; som(p.f.armas[arma].sons.tiro);
        for (let i = this.conta(p, 9); i > 0; i--) this.fumo(x, y, 120 + Math.random() * 260, (Math.random() - 0.5) * 150, 16, 0.6);
      } else if (tipo === 'metra' || tipo === 'dupla') {
        const B = this.A.bocas[tipo];   // dupla: um tiro de cada cano
        for (let i = 0; i < 16; i++) this.tiros.push({ k: 'risco', x, y: y + (B ? B[i % 2] : (i % 3 - 1) * 6), vx: 1900, t: -i * 0.065, d: 0.9, som: i % 2 ? null : p.f.armas[arma].sons.tiro });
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
        if (!q.bateu && q.x < this.o.bate[this.cena.blindagem === 'blindagem-5' ? 1 : 0]) {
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
  // O mesmo para um ponto do tanque, que pode estar um pouco menor (o.escala: tanque alto cabe inteiro, com o robô, embaixo do título).
  noTanque(p, x, y) { const e = this.escTanque; return this.tela(p, 600 + (x - 600) * e, this.o.chao + (y - this.o.chao) * e); }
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
    ctx.globalAlpha = a * al; ctx.drawImage(this.fonte(l), l[0], l[1], l[2], l[3], l[4] + dx, l[5] + dy, l[2], l[3]); this.remendar(ctx, l, l[4] + dx, l[5] + dy); ctx.globalAlpha = a;
  }
  solta(ctx, n, x, y, w, h, al = 1) { const l = this.P[n]; if (al <= 0) return; ctx.globalAlpha = al; ctx.drawImage(this.fonte(l), l[0], l[1], l[2], l[3], x, y, w, h); this.remendar(ctx, l, x, y, w / l[2]); ctx.globalAlpha = 1; }
  // No tiro só o cano corre: o soquete, a luva e as aletas (até canoDe) ficam parados e o cano desliza por dentro.
  // Serve também para a arma no meio de uma troca (a-, b-) e para a ponta que sai (o-), que recua inteira.
  arma(ctx, n, dx, al = 1) {
    const l = this.P[n];
    if (!l) return;
    const m = ARMA.exec(n), corte = m && this.A.canoDe[m[1]];
    if (!dx || !corte) { this.peca(ctx, n, al); return; }
    if (n[0] === 'o') { this.peca(ctx, n, al, dx); return; }
    const c0 = corte[+m[2]] + this.o.eixo[0] - l[4], im = this.fonte(l), a = ctx.globalAlpha;
    ctx.globalAlpha = a * al;
    ctx.drawImage(im, l[0] + c0, l[1], l[2] - c0, l[3], l[4] + c0 + dx, l[5], l[2] - c0, l[3]);
    ctx.drawImage(im, l[0], l[1], c0, l[3], l[4], l[5], c0, l[3]);
    this.remendar(ctx, l, l[4] + dx, l[5], 1, c0); this.remendar(ctx, l, l[4], l[5], 1, 0, c0);
    ctx.globalAlpha = a;
  }
  silhueta(n, cor) {
    const k = n + cor;
    let o = this.guarda.get(k);
    if (o) return o;
    const l = this.P[n], q = (o = Object.assign(document.createElement('canvas'), { width: l[2], height: l[3] })).getContext('2d');
    q.drawImage(this.fonte(l), l[0], l[1], l[2], l[3], 0, 0, l[2], l[3]);
    q.globalCompositeOperation = 'source-in'; q.fillStyle = cor; q.fillRect(0, 0, l[2], l[3]);
    this.guarda.set(k, o);
    return o;
  }
  // Contorno fixo da parte escolhida: marrom por fora, amarelo por dentro, só em volta (pintado uma vez).
  // O que fica por baixo da blindagem não ganha linha por cima dela.
  contorno(ns, cor) {
    const tapa = this.sobre === 'motor' ? this.zona('blindagem').filter((n) => !ns.includes(n)) : [], k = 'c' + ns.join() + tapa.join();
    let r = this.guarda.get(k);
    if (r) return r;
    const m = 16; let x0 = 1e9, y0 = 1e9, x1 = 0, y1 = 0;
    for (const n of ns) { const l = this.P[n]; x0 = Math.min(x0, l[4]); y0 = Math.min(y0, l[5]); x1 = Math.max(x1, l[4] + l[2]); y1 = Math.max(y1, l[5] + l[3]); }
    const o = Object.assign(document.createElement('canvas'), { width: x1 - x0 + 2 * m, height: y1 - y0 + 2 * m }), q = o.getContext('2d');
    for (const [raio, c] of [[9, '#3b2314'], [7, cor]]) for (let i = 0; i < 24; i++) for (const n of ns) { const l = this.P[n]; q.drawImage(this.silhueta(n, c), l[4] - x0 + m + Math.cos(i * 0.2618) * raio, l[5] - y0 + m + Math.sin(i * 0.2618) * raio); }
    q.globalCompositeOperation = 'destination-out';
    for (const n of [...ns, ...tapa]) { const l = this.P[n]; q.drawImage(this.silhueta(n, '#000000'), l[4] - x0 + m, l[5] - y0 + m); }
    for (const n of [...ns, ...tapa]) for (const c of ['#3b2314', cor, '#000000']) this.guarda.delete(n + c);
    r = { o, x: x0 - m, y: y0 - m };
    this.guarda.set(k, r);
    return r;
  }
  // O busto do robô do jogador na escotilha (v0.39.0). Uma cópia no tamanho da cena serve para o contorno e o clique.
  prepararRobo() {
    const v = versaoRobo(), q = this.o.robo;
    if (this.vRobo === v || !q) return;
    this.vRobo = v; this.guarda.forEach((x, k) => { if (k.includes('robo')) this.guarda.delete(k); });
    if (!roboPronto()) { delete this.P.robo; return; }
    const B = caixaRobo(), e = q.escala, c = Object.assign(document.createElement('canvas'), { width: Math.ceil(B.w * e), height: Math.ceil((BASE_ROBO - B.y) * e) }), g = c.getContext('2d');
    g.scale(e, e); g.translate(-B.x, -B.y); pintarRobo(g);
    this.P.robo = [0, 0, c.width, c.height, q.x + B.x * e, q.base - (BASE_ROBO - B.y) * e, c];
  }
  desenharRobo(ctx, pisca) {
    const q = this.o.robo, o = this.olhar ? this.olhar.estado : { vira: 0 };
    if (!this.P.robo || !roboPronto()) return;
    ctx.save(); ctx.translate(q.x, q.base); ctx.scale(q.escala, q.escala); ctx.translate(0, -BASE_ROBO); ctx.beginPath(); ctx.rect(-600, -400, 1800, BASE_ROBO + 400); ctx.clip();
    pintarRobo(ctx, o.vira, o.sorri ? 'feliz' : pisca > 0.5 ? 'fechado' : 'aberto'); ctx.restore();
  }
  // O tanque montado e parado, sem o robô (atrás da oficina do robô).
  empilhar(ctx) { const c = this.cena; for (const n of [this.o.fundo, ...(this.o.escapeNaFrente ? ['corpo', c.escape] : [c.escape, 'corpo']), c.esteira, c.blindagem, c.lanca, this.o.anel, c.arma]) if (n) this.peca(ctx, n); }
  ativaEm(p, id) { return this.id === id && !!this.fichaDe(p, id); }
  zona(parte) {
    if (parte === 'robo') return this.P.robo ? ['robo'] : [];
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
    const pas = this.passagem(f);
    // uma camada: a peça montada, a que está aparecendo ou sumindo, e a antiga saindo de lado (ou entrando de volta), na mesma altura da pilha
    const poe = (k) => {
      const vai = k === 'arma' ? (n, al) => this.arma(ctx, n, rec, al) : (n, al) => this.peca(ctx, n, al);
      vai(c[k], 1);
      if (pas && pas.camadas[k] && pas.camadas[k] !== c[k]) vai(pas.camadas[k], pas.al);
      if (!f || !f.ini || f.camada !== k) return;
      const n = f.sai || f.chega, u = Math.min(1, f.t / f.d), v = f.sai ? u : 1 - u, q = v * v;
      ctx.save();
      if (k === 'arma') { ctx.translate(q * (3 - 2 * v) * 230, -90 * Math.pow(Math.max(0, (v - 0.4) / 0.6), 2)); vai(n, f.sai ? 1 - Math.max(0, (v - 0.55) / 0.45) : Math.min(1, (1 - v) * 2.2)); }   // reto para a frente, saindo do bocal; só depois sobe
      else { ctx.translate(-q * 170, k === 'esteira' ? q * 150 : -q * 150); vai(n, 1 - q); }
      ctx.restore();
    };
    if (this.o.fundo) this.peca(ctx, this.o.fundo);
    this.desenharRobo(ctx, this.piscaRobo());
    if (this.o.escapeNaFrente) { this.peca(ctx, 'corpo'); poe('escape'); } else { poe('escape'); this.peca(ctx, 'corpo'); }
    const ta = /(canhao|dupla|pesado|metra|raio)/.exec(c.arma || (f && (f.sai || f.volta)) || ''), tipo = ta ? ta[0] : '', rec = this.coice > 0.02 && this.A.recuo[tipo] ? -this.coice * this.A.recuo[tipo] : 0;
    this.recuo = rec; poe('esteira'); poe('blindagem'); poe('lanca');
    if (this.o.anel) this.peca(ctx, this.o.anel);   // o anel fica na torre quando a arma sai
    poe('arma');
    if (this.modo === 'tanque' && g.modo === 'pagina' && !f && !desloc && this.zona(this.sobre).length) { const o = this.contorno(this.zona(this.sobre), C.corContorno); ctx.drawImage(o.o, o.x, o.y); }
    ctx.restore();
    if (this.brilho) {   // luz curta na parte que acabou de encaixar: acende e apaga uma vez
      const u = 1 - this.brilho.t / 0.5;
      ctx.globalCompositeOperation = 'lighter';
      for (const n of this.zona(this.brilho.parte)) if (n !== 'z-blindagem') this.arma(ctx, n, this.brilho.parte === 'arma' ? rec : 0, u * 0.45);
      ctx.globalCompositeOperation = 'source-over';
    }
    if (this.luzRaio01 > 0 && this.pecaRaio) this.luzRaio(ctx, this.pecaRaio, this.luzRaio01);
    ctx.globalAlpha = 1;
    this.desenharTiros(ctx, rec);
    ctx.restore();
    // caixa na tela (selos dos módulos)
    const x0 = ox + desloc + s * (base - 360 * e);
    g.caixaVeiculo = { x0, x1: x0 + s * 730 * e, y0: oy + s * (this.o.chao - 655 * e), y1: oy + s * this.o.chao - 20 };
    return true;
  }
  piscaRobo() { const t = this.t % 4.3; return t < 0.16 ? 1 - Math.abs(t - 0.08) / 0.08 : 0; }
  luzRaio(ctx, l, al) {
    const y = this.o.eixo[1] - 3, q = (l[4] + l[2] + this.o.eixo[0] + 8) / 2, r = l[2] * 0.55, gr = ctx.createRadialGradient(q, y, 5, q, y, r);
    gr.addColorStop(0, 'rgba(90,220,255,' + (al * (0.2 + 0.06 * Math.sin(this.t * 2.5))).toFixed(3) + ')'); gr.addColorStop(1, 'rgba(60,160,255,0)');
    ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = gr; ctx.fillRect(q - r, y - r, r * 2, r * 2); ctx.globalCompositeOperation = 'source-over';
  }
  clarao(ctx, x, z, dy = 0) {   // fogo na boca: forma fixa (não treme nem pisca)
    ctx.save(); ctx.translate(x, this.o.eixo[1] + dy);
    for (const [cor, e] of [['#f2741c', 1], ['#ffb531', 0.74], ['#fff3bf', 0.45]]) {
      ctx.fillStyle = cor; ctx.beginPath(); ctx.moveTo(0, -9 * z);
      for (const [a, b] of [[34, -44], [30, -17], [78, -30], [60, -9], [128, 0], [60, 9], [78, 30], [30, 17], [34, 44]]) ctx.lineTo(a * z * e, b * z * e);
      ctx.lineTo(0, 9 * z); ctx.closePath(); ctx.fill();
    }
    ctx.restore();
  }
  desenharTiros(ctx, recuo) {
    const l = this.P[this.cena.arma];
    if (this.fogo > 0 && l) { const t = this.cena.arma.split('-')[0], B = this.A.bocas[t], x = l[4] + l[2] - 4 + recuo; if (B) for (const dy of B) this.clarao(ctx, x, 0.3, dy); else this.clarao(ctx, x, t === 'metra' ? 0.42 : 1); }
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
      if (!this.img && !this.chegando) { const im = imagemVitrine(p, id); if (im && !im.erro) g.desenharIlustracao(ctx, p, ui, id, im, pos); }
      this.desenharTanque(ctx, g, p, pos.desloc);
      if (this.banc < 0.05 && pos.vel === 0) { const b = C.selos; g.caixaVeiculo = { x0: b.x - 1, x1: b.x + 1, y0: b.y, y1: b.y }; g.desenharSelos(ctx, p, ui); }
    }
    g.desenharPoeira(ctx);
    // topo: título, páginas (LB RB) e diamantes
    ui.faixa(ctx, t.garagem, mg.x + (ui.largura(t.garagem, L.titulo) + L.titulo * 2.65) / 2, mg.y + 46, L.titulo, 'laranja', 'garagem');
    const meia = g.paginas(p).length * L.pontos * 2.2 + 44, semBanca = this.banc < 0.3;   // com a bancada aberta, o tanque chega até lá
    if (semBanca) g.pontosPagina(ctx, p, ui, L.pontos);
    if (semBanca) for (const [lado, ic] of [[-1, 'anterior'], [1, 'jogar']]) {
      ui.icone(ctx, ic, W / 2 + lado * meia, L.pontosY, ui.dedo ? 38 : 24, { cor: u.foco.cor });
      ui.zonaBotao(W / 2 + lado * meia, L.pontosY, 90, 90, { acao: lado > 0 ? 'habilidadeRb' : 'habilidadeLb' });
    }
    ui.pilula(ctx, g.saldoMostrado, W - mg.x, mg.y + u.pilula.altura / 2, { muda: g.saldoT < 1 });
    if (this.modo === 'tanque' && this.banc < 0.3) {
      const alto = g.painelFicha(ctx, p, telas, g.fichaPagina(p, g.idPagina(p)), false);
      if (g.emUso(p, g.idPagina(p))) { const P = L.painelEsquerdo; ui.faixa(ctx, t.botoes.emUso, P.x + P.largura / 2, P.y + alto + 44, 36, 'verde', 'certo'); }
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
    ui.dicas(ctx, this.dicas(g, p), W, ui.dedo && this.modo !== 'tanque' ? { comA: true } : undefined);
  }
  dicas(g, p) {
    const d = p.f.textos.dicas, o = p.f.textos.oficina;
    if (this.modo === 'tanque') return [['DIR', d.escolher], ['A', o.pecas], ...(g.emUso(p, g.idPagina(p)) ? [] : [['X', d.usar]]), ['Y', d.equipar], ['LB', ''], ['RB', d.trocar], ['B', d.voltar]];
    if (this.prova) return [['DIR', d.escolher], ...(this.travada(p, this.prova) ? [] : [['A', d.comprar]]), ['X', o.testar], ['B', o.devolver]];
    const q = this.itens(p)[this.foco];
    return [...(q ? [['DIR', d.escolher], ['A', this.rotuloA(p, q)]] : []), ['X', o.testar], ['B', d.voltar]];
  }
  // Selo verde da arma da casa (v0.41.0): canto de cima e esquerdo em (x, y).
  selo(ctx, ui, p, s, x, y) {
    const tam = 32, w = ui.largura(s, tam) + 40, h = 50, K = p.f.estilo.paleta.contorno;
    ui.colar(ctx, ui.peca('ofs|' + s, w, h, 6, (c) => { caminhoRetanguloArredondado(c, 0, 0, w, h, 14); c.fillStyle = '#8fdc6a'; c.fill(); c.lineWidth = 4; c.strokeStyle = K; c.stroke(); ui.escrita(c, s, w / 2, h / 2 + 2, tam, K, null); }), x, y);
    return w;
  }
  // Plaquinha com o nome da parte escolhida.
  placa(ctx, ui, p) {
    const o = this.contorno(this.zona(this.sobre), p.f.garagem.oficina.corContorno), s = this.sobre === 'robo' ? p.f.textos.oficinaRobo.parte : this.o.partes[this.sobre].nome, tam = 36, w = ui.largura(s, tam) + 48, h = 58, K = p.f.estilo.paleta.contorno;
    let [x, y] = this.noTanque(p, o.x + o.o.width / 2, o.y);
    y = this.sobre === 'motor' ? this.noTanque(p, 0, o.y + o.o.height)[1] - 4 : y - h - 4;
    if (this.sobre === 'lanca' && y < 150) { [x, y] = this.noTanque(p, o.x + o.o.width, o.y + o.o.height * 0.35); x += w / 2 + 12; y -= h / 2; }
    if (this.sobre === 'robo') { [x, y] = this.noTanque(p, o.x + o.o.width, o.y + o.o.height * 0.4); x += w / 2 + 12; y -= h / 2; }   // ao lado: acima dele já é o topo da tela
    y = Math.min(y, p.f.ui.dicas.y - p.f.ui.dicas.altura / 2 - h - 14);   // sem encostar na barra de dicas
    x = entre(x, w / 2 + p.f.ui.margem.x, W - w / 2 - p.f.ui.margem.x);
    ui.colar(ctx, ui.peca('ofp|' + s, w, h, 6, (c) => {
      caminhoRetanguloArredondado(c, 0, 0, w, h, 14); c.fillStyle = p.f.garagem.oficina.corContorno; c.fill(); c.lineWidth = 5; c.strokeStyle = K; c.stroke();
      ui.escrita(c, s, w / 2, h / 2 + 2, tam, K, null);
    }), x - w / 2, y);
    const casa = this.sobre === 'arma' && this.seloCasa(p, p.progresso.armaDe(this.id));
    if (casa) this.selo(ctx, ui, p, casa, x - w / 2, y - 60);
  }

  // ------------------------------------------------------------ bancada
  caixa(p, i, n) {
    const b = p.f.garagem.oficina.bancada, m = p.f.ui.margem.x, lw = Math.min((W - m * 2) / Math.max(1, n), b.vaga);
    return { x: (W - lw * n) / 2 + lw * i, y: H - b.altura + 14, w: lw, h: b.peca };
  }
  cabe(n, r) { const l = this.P[n], f = Math.min(r.w * 0.86 / l[2], (r.h - 4) / l[3], 1), w = l[2] * f, h = l[3] * f; return { x: r.x + (r.w - w) / 2, y: r.y + r.h - h, w, h }; }
  pintarMadeira(c, p, b, y0, tab) {
    const K = p.f.estilo.paleta.contorno, m = p.f.ui.margem.x;
    c.fillStyle = '#6b4527'; c.fillRect(0, 0, W, b.altura);
    c.strokeStyle = '#54351d'; c.lineWidth = 3;
    for (let i = 1; i < 6; i++) { c.beginPath(); c.moveTo(0, 16 + i * b.altura / 6); c.lineTo(W, 16 + i * b.altura / 6 + (i % 2 ? 4 : -3)); c.stroke(); }
    c.fillStyle = '#9a6a3b'; c.fillRect(0, 0, W, 14); c.fillStyle = K; c.fillRect(0, 0, W, 4); c.fillRect(0, 14, W, 3);
    c.fillStyle = '#b07d47'; c.fillRect(m - 10, tab - y0, W - m * 2 + 20, 13); c.lineWidth = 4; c.strokeStyle = K; c.strokeRect(m - 10, tab - y0, W - m * 2 + 20, 13);
  }
  bancada(ctx, g, p, ui, C) {
    const b = C.bancada, K = p.f.estilo.paleta.contorno, l = this.parte ? this.itens(p) : [], y0 = H - b.altura, m = p.f.ui.margem.x, tab = y0 + 14 + b.peca;
    ctx.save();
    ctx.translate(0, b.altura * (1 - this.banc));
    ui.colar(ctx, ui.peca('ofb', W, b.altura, 0, (c) => this.pintarMadeira(c, p, b, y0, tab)), 0, y0);
    if (this.img) {
      // cada peça desliza até o lugar dela; a que entra aparece aos poucos e a que saiu some aos poucos
      const V = this.vagas, dt = Math.min(0.05, Math.max(0, this.t - (this.tVagas ?? this.t))), novo = !V.size || this.banc < 0.2;
      this.tVagas = this.t;
      for (const v of V.values()) v.fica = false;
      l.forEach((q, i) => {
        const r = this.caixa(p, i, l.length), k = this.parte + this.chave(q);
        let v = V.get(k);
        if (!v) V.set(k, v = { x: r.x, al: novo ? 1 : 0, luz: 0 });
        const c0 = this.preco(g, p, q);
        Object.assign(v, { fica: true, n: this.desenhoDe(q), f: i === this.foco, tr: this.travada(p, q), fora: this.levadas.has(this.chave(q)), c0, cad: !!q.tranca, s: q.tranca ? p.f.textos.oficina.trancada : q.tem ? p.f.textos.oficina.sua : String(c0) });
        v.x += (r.x - v.x) * (1 - Math.exp(-13 * dt)); if (Math.abs(r.x - v.x) < 0.3) v.x = r.x;
        v.al = Math.min(1, v.al + dt / 0.18); v.luz = Math.max(0, Math.min(1, v.luz + (v.f ? dt : -dt) / 0.12));   // luz = o quanto está escolhida (acende e sobe um pouco)
      });
      for (const [k, v] of V) { if (!v.fica) { v.f = false; if ((v.al -= dt / 0.18) <= 0) { V.delete(k); continue; } } this.vaga(ctx, p, ui, C, v, y0, tab); }
    }
    if (!l.length) ui.texto(ctx, p.f.textos.oficina.tudo, W / 2, y0 + 20 + b.peca / 2, 44, { cor: '#fff3dc' });
    if (this.parte) this.faixa(ctx, g, p, ui, l, y0 - b.faixa - 8);
    ctx.restore();
  }
  // Uma peça na bancada, com a etiqueta de preço. fora = ela está no tanque ou voando: fica só a sombra.
  vaga(ctx, p, ui, C, v, y0, tab) {
    const b = C.bancada, K = p.f.estilo.paleta.contorno, r = { ...this.caixa(p, 0, 1), x: v.x }, k = this.cabe(v.n, r), { n, f, tr, c0, s, cad } = v;
    ctx.globalAlpha = v.al;
    if (v.luz > 0) { ctx.globalAlpha = v.al * v.luz; ui.colar(ctx, ui.peca('ofl|' + Math.round(r.w), r.w + 40, b.peca + 14, 0, (c) => {
      const z = c.createRadialGradient(r.w / 2 + 20, b.peca - 20, 5, r.w / 2 + 20, b.peca - 20, r.w * 0.62);
      z.addColorStop(0, 'rgba(255,216,74,.6)'); z.addColorStop(1, 'rgba(255,216,74,0)'); c.fillStyle = z; c.fillRect(0, 0, r.w + 40, b.peca + 14);
    }), r.x - 20, y0 + 2); ctx.globalAlpha = v.al; }
    if (v.fora) { ctx.globalAlpha = 0.3 * v.al; ctx.drawImage(this.silhueta(n, ESCURO), k.x, k.y, k.w, k.h); } else {
      const sobe = -SOBE * v.luz;
      ctx.fillStyle = 'rgba(20,12,6,.35)'; ctx.fillRect(k.x + 4, tab - 4, k.w - 8, 4);
      this.solta(ctx, n, k.x, k.y + sobe, k.w, k.h, v.al);
      if (tr) { ctx.globalAlpha = 0.5 * v.al; ctx.drawImage(this.silhueta(n, ESCURO), k.x, k.y + sobe, k.w, k.h); }
      if (cad) { ctx.globalAlpha = v.al; ui.icone(ctx, 'cadeado', k.x + k.w / 2, k.y + k.h / 2 + sobe, 56, { cor: p.f.ui.cores.amarelo.face }); }
    }
    ctx.globalAlpha = v.al;
    const w = Math.ceil(ui.largura(s, b.letra)) + (c0 ? 70 : 36), h = b.letra + 14, cor = f ? C.corContorno : tr ? '#a08c66' : '#f3e2bd';
    ui.colar(ctx, ui.peca('ofe|' + s + '|' + cor, w, h, 4, (c) => {
      caminhoRetanguloArredondado(c, 0, 0, w, h, 10); c.fillStyle = cor; c.fill(); c.lineWidth = 4; c.strokeStyle = K; c.stroke();
      if (c0) diamante(c, p.f.estilo, 29, h / 2, b.letra * 0.96);
      ui.escrita(c, s, w - 18, h / 2 + 2, b.letra, K, null, 'right');
    }), r.x + r.w / 2 - w / 2, tab + 8);
    ctx.globalAlpha = 1;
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
      const meio = this.recado ? [[this.recado.s, '#b3261e']] : q && q.tranca ? [[this.textoTranca(p, q), '#b3261e']] : q ? [[e.texto, '#1f5d0c'], ...(e.poder[0] !== e.poder[1] ? [[formatar(o.poder, { a: e.poder[0], b: e.poder[1] }), '#a3480f']] : [])] : [[o.maximo, '#1f5d0c']];
      const bts = ui.dedo ? [] : [...(q ? [['A', this.prova ? (tr ? (q.tranca ? o.trancada : o.faltaCurto) : d.comprar) : this.rotuloA(p, q), this.prova && (tr || caro) ? '#c9b68c' : '#8fdc6a', 'confirmar']] : []), ['B', this.prova ? o.devolver : d.voltar, '#e8d3a6', 'voltar']];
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
    const selo = this.parte === 'arma' && this.seloCasa(p, q ? q.arma : pr.armaDe(this.id));
    if (selo) this.selo(ctx, ui, p, selo, x0, y - 58);
    let x = v.larg - 4;
    for (const [, s, , acao] of [...v.bts].reverse()) { const w = ui.largura(s, v.tam - 4) + 84; x -= w + 12; this.zonas.push({ x: x0 + x + 12, y, w, h, acao }); }
  }
  // A peça voando entre a bancada e o tanque.
  voa(ctx, p, f, C) {
    const n = f.entra || f.volta, r = this.caixa(p, f.de.i, f.de.n), b = this.cabe(n, r), u = Math.min(1, f.t / f.d), i = f.volta ? 1 - lento(u) : u, S = BASE * this.cam.zoom * this.escTanque;
    const v = this.vagas.get(this.parte + f.chave);
    b.y += C.bancada.altura * (1 - this.banc) - SOBE * (v ? v.luz : 1);
    if (n[0] === 'a') {   // arma: voa até a frente do soquete e desliza para dentro dele
      const l = this.P[n], q = lento(Math.min(1, i / 0.62)), s = i < 0.62 ? 1 : 1 - Math.pow((i - 0.62) / 0.38, 2), [x1, y1] = this.noTanque(p, l[4] + s * 150, l[5]), w = b.w + (l[2] * S - b.w) * q;
      ctx.save(); ctx.translate(b.x + (x1 - b.x) * q, b.y + (y1 - b.y) * q - Math.sin(q * Math.PI) * H * 0.06); ctx.scale(w / l[2], w / l[2]); ctx.translate(-l[4], -l[5]);
      this.arma(ctx, n, f.volta ? this.recuo * i : 0); ctx.restore();
      return;
    }
    // o ícone da bancada; se é peça futura, ele sai (e volta) escurecido como na prateleira
    const icone = (x, y, w, h, al) => {
      this.solta(ctx, n, x, y, w, h, al);
      const e = f.tr ? 0.5 * Math.max(0, 1 - i / 0.3) * al : 0;
      if (e > 0) { ctx.globalAlpha = e; ctx.drawImage(this.silhueta(n, ESCURO), x, y, w, h); ctx.globalAlpha = 1; }
    };
    const nv = 'n' + n.slice(1), cx = b.x + b.w / 2, cy = b.y + b.h / 2;
    if (this.P[nv]) {   // peça de ponta: chega de lado e desliza até rosquear
      const l = this.P[nv], k = Math.min(1, i / 0.55), q = lento(k), s = i < 0.55 ? 1 : 1 - lento((i - 0.55) / 0.45), [x1, y1] = this.noTanque(p, l[4] + s * 130, l[5]), w = l[2] * S, h = l[3] * S;
      const x = cx + (x1 + w / 2 - cx) * q, y = cy + (y1 + h / 2 - cy) * q - Math.sin(q * Math.PI) * H * 0.06, m = Math.max(0, Math.min(1, (k - 0.45) / 0.4)), z = 1 + (Math.max(w, h) / Math.max(b.w, b.h) - 1) * q * 0.6;
      const B = this.parte === 'arma' && i > 0.55 && this.A.bocal[n.slice(2)];
      ctx.save();
      if (B) {   // só aparece o que está na frente da borda do bocal: a rosca some dentro dele
        const [bx, by] = this.noTanque(p, this.o.eixo[0] + B[0], this.o.eixo[1]);
        ctx.beginPath(); ctx.ellipse(bx, by, B[1] * S, B[2] * S, 0, Math.PI / 2, Math.PI * 1.5); ctx.lineTo(bx, -9); ctx.lineTo(W + 9, -9); ctx.lineTo(W + 9, H + 9); ctx.lineTo(bx, H + 9); ctx.clip();
      }
      icone(x - b.w * z / 2, y - b.h * z / 2, b.w * z, b.h * z, 1 - m); this.solta(ctx, nv, x - w / 2 + (this.parte === 'arma' ? this.recuo * S * q : 0), y - h / 2, w, h, m);
      ctx.restore();
      return;
    }
    const a = this.alvo[n.slice(2)], k = lento(Math.min(1, i / 0.9)), [x1, y1] = this.noTanque(p, a[0], a[1]), w = b.w * (1 - k) + Math.min(b.w, 130 * S) * k, h = w * b.h / b.w;
    icone(cx + (x1 - cx) * k - w / 2, cy + (y1 - cy) * k - Math.sin(k * Math.PI) * H * 0.1 - h / 2, w, h, i > 0.75 ? 1 - (i - 0.75) / 0.25 : 1);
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
  // Onde o mouse está (e se clicou) desde a última vez, ou null.
  pegarMouse(p) {
    const m = this.mouse, n = p.entrada.contadorBotoes;
    if (n !== this.botoesAntes) { this.botoesAntes = n; this.tBotao = this.t; }
    this.mouse = null;
    return !m || (!m.toque && this.t - (this.tBotao ?? -9) < 0.6) ? null : m;
  }
  lerMouse(g, p) {
    const m = this.pegarMouse(p);
    if (!m || !this.img) return null;
    if (this.modo !== 'tanque') {
      for (const z of m.clique ? this.zonas || [] : []) if (m.x >= z.x && m.x <= z.x + z.w && m.y >= z.y && m.y <= z.y + z.h) return z.acao;
      if (m.y > H - p.f.garagem.oficina.bancada.altura) {
        const l = this.itens(p), i = l.findIndex((q, k) => { const r = this.caixa(p, k, l.length); return m.x >= r.x && m.x < r.x + r.w; });
        if (i < 0) return null;
        if (m.clique) return { item: this.chave(l[i]), toque: m.toque };
        if (!this.prova && !this.fila.length && i !== this.foco) { this.foco = i; this.recado = null; }
        return null;
      }
      if (!m.clique) return null;
    }
    const q = this.parteNaTela(p, m.x, m.y);
    if (!q) return null;
    if (this.modo === 'tanque' && q !== this.sobre) { this.sobre = q; if (!m.clique || m.toque) p.sons.interface('menuNavegar'); if (m.toque) return null; }   // toque: o primeiro só escolhe a parte
    if (!m.clique) return null;
    if (this.modo !== 'tanque' && q === this.parte) { this.testar(p); return null; }
    this.sobre = q;
    return 'parte';
  }
  // A parte do tanque neste ponto da tela, ou null.
  parteNaTela(p, x, y) { const s = BASE * this.cam.zoom, e = this.escTanque, t = this.o.chao; return this.parteEm(((x - W / 2) / s + this.cam.x - 600) / e + 600, ((y - this.meioY(p)) / s + this.cam.y - t) / e + t); }
  bate(n, x, y, folga) {
    const l = this.P[n];
    if (!l) return false;
    const u = x - l[4], v = y - l[5];
    if (u < -folga || v < -folga || u > l[2] + folga || v > l[3] + folga) return false;
    if (folga) return true;
    const g = this.toque || (this.toque = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true }));
    g.clearRect(0, 0, 1, 1); g.drawImage(this.fonte(l), l[0] + u, l[1] + v, 1, 1, 0, 0, 1, 1);
    return g.getImageData(0, 0, 1, 1).data[3] > 40;
  }
  parteEm(x, y) {
    if (this.modo === 'tanque' && this.P.robo && y < this.o.robo.base && this.bate('robo', x, y, 0)) return 'robo';
    for (const q of ['arma', 'lanca']) if (this.zona(q).some((n) => this.bate(n, x, y, 14))) return q;
    if (this.bate(this.cena.escape, x, y, 12) || (y > 530 && this.bate(this.cena.esteira, x, y, 0))) return 'motor';
    if (this.zona('blindagem').some((n) => this.bate(n, x, y, 0))) return 'blindagem';
    return y > 545 && y < 690 && x > 240 && x < 960 ? 'motor' : null;
  }
}
