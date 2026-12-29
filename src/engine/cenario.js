// Desenho do cenário. Tudo vem da ficha do mapa:
//  - fundo: camadas de imagem com paralaxe (bloco "paisagem") ou, sem imagens,
//    céu em degradê + sol + morros desenhados por código (bloco "fundo");
//  - objetos de decoração (casas, árvores...) atrás ou na frente do tanque;
//  - chão jogável estilizado (faixa de grama com contorno, camadas de terra,
//    pedrinhas e tufos), desenhado em BLOCOS pré-renderizados;
//  - clima (neve caindo ou poeira passando);
//  - "véu" opcional (cor por cima de uma camada ou dos objetos de trás), para
//    escurecer/azular um cenário claro e dar contraste aos veículos.
// Desempenho: imagens, objetos e blocos de chão são pré-renderizados uma vez
// no tamanho final (canvas fora da tela) e só copiados com drawImage depois.
import { criarAleatorio } from './matematica.js';
import { imagem } from './imagens.js';
import { preRenderizar } from './desenho.js';
import { ObjetosDestrutiveis, TROCADO, TOMBANDO, SUMIU } from './objetos-destrutiveis.js';
import { pintarOrla } from './chao-orla.js';
import { pintarAreia } from './chao-areia.js';
import { sorteioFixo, pintarPonte, pintarMarcas, Pilares } from './chao-ponte.js';

const DEGRAU_ALTURA = 128;     // a altura dos blocos de chão sobe em degraus (px): os canvases servem uns aos outros
const FOLGA_PINTURA = 0.8;     // metros a mais repintados de cada lado de uma cratera (tufos, rachaduras)

// Pinta "veu" ({ cor, alfa }) por cima do que já está desenhado em g, só onde há pixel.
function aplicarVeu(g, veu, w, h) {
  if (!veu) return;
  g.globalCompositeOperation = 'source-atop';
  g.globalAlpha = veu.alfa;
  g.fillStyle = veu.cor;
  g.fillRect(0, 0, w, h);
  g.globalAlpha = 1;
  g.globalCompositeOperation = 'source-over';
}

// Retângulo de cor com o véu da camada por cima (céu e "preencherAbaixo").
function preencher(ctx, cor, veu, x, y, w, h) {
  ctx.fillStyle = cor;
  ctx.fillRect(x, y, w, h);
  if (!veu) return;
  ctx.globalAlpha = veu.alfa;
  ctx.fillStyle = veu.cor;
  ctx.fillRect(x, y, w, h);
  ctx.globalAlpha = 1;
}

// Primeira linha (no tamanho final) a partir da qual a imagem não tem nenhuma transparência.
// Lida numa cópia pequena: ler os pixels da camada final a tiraria da placa de vídeo.
function linhaOpaca(img, info, alturaFinal) {
  const w = 256, h = 128, c = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d', { willReadFrequently: true });
  try {
    g.drawImage(img, 0, 0, w, h);
    const d = g.getImageData(0, 0, w, h).data;
    for (let y = h - 1; y >= 0; y--) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] < 255) return Math.min(alturaFinal, Math.ceil((y + 3) / h * alturaFinal));
    return 0;
  } catch (e) { return alturaFinal; }   // sem acesso aos pixels: considera transparente
}

export class Cenario {
  // opcoes: { cenarios (data/cenarios), estilo (data/estilo.js), ppm (pixels por metro), destruicao (data/destruicao.js) }
  constructor(mapa, terreno, tela, opcoes) {
    this.mapa = mapa;
    this.terreno = terreno;
    this.tela = tela;
    this.estilo = opcoes.estilo;
    this.ppm = opcoes.ppm;
    this.chao = mapa.chao;
    const pais = mapa.paisagem;
    this.paisagem = pais ? opcoes.cenarios[pais.cenario] : null;
    this.ponte = mapa.chao.ponte || null;   // v0.30.0: tabuleiro de ponte no lugar da terra (src/engine/chao-ponte.js)
    this.vazado = this.ponte && !this.ponte.abaixo;   // v0.35.0: ponte = paisagem embaixo; orla = a rua até o fim da tela (chao.ponte.abaixo)
    this.pilares = this.ponte && this.ponte.pilar && this.paisagem ? new Pilares(this, this.ponte.pilar) : null;

    // Partículas do clima: posições fixas numa "faixa" que se repete (sem alocar por quadro).
    const c = mapa.clima;
    this.flocos = [];
    if (c) {
      const rnd = criarAleatorio(mapa.terreno.semente + 99);
      for (let i = 0; i < c.quantidade; i++) this.flocos.push({ x: rnd() * tela.W, y: rnd() * tela.H, k: 0.6 + rnd() * 0.8, fase: rnd() * 6.28 });
    }
    const ctx = tela.ctx;
    // Gradiente criado uma vez só (céu dos mapas sem imagem e reserva enquanto a imagem carrega).
    this.gradCeu = ctx.createLinearGradient(0, 0, 0, tela.H);
    this.gradCeu.addColorStop(0, mapa.cores.ceuTopo);
    this.gradCeu.addColorStop(1, mapa.cores.ceuBase);

    // Camadas de imagem (pré-escaladas quando a imagem chega).
    this.camadas = pais ? pais.camadas.map((cf) => ({ cf, info: this.paisagem.camadas[cf.imagem], tela: null })) : [];
    // Objetos de decoração: lista fixa + espalhados por sorteio com semente.
    this.objetos = pais ? this.montarObjetos(pais) : [];
    this.veuAtras = pais && pais.objetos ? pais.objetos.veuAtras : null;
    this.imagensObjetos = new Map();   // "nome|escala|espelhar" -> canvas no tamanho final
    this.blocos = new Map();           // índice do bloco -> { canvas, topo }
    this.sujos = [];                   // faixas do chão esperando nova pintura (crateras)
    // Tamanho dos blocos e detalhe do contorno: data/destruicao.js, bloco "chao".
    const cc = opcoes.destruicao.chao;
    this.larguraBloco = cc.larguraBloco;          // metros de chão por bloco
    this.maxBlocos = cc.blocosGuardados;          // blocos na memória (os mais longe saem)
    this.passoDesenho = 1 / cc.pontosPorMetro;    // metros entre pontos do contorno
    this.sobra = Math.ceil(1.5 / this.passoDesenho) * this.passoDesenho;   // metros pintados além de cada lado do bloco
    this.livres = [];                  // canvases de blocos que saíram, prontos para outro
    this.pinturasChao = 0;             // blocos e faixas pintados até agora (medidor)
    this.deformar = true; this.marcar = true; this.emCache = true;   // modo laboratório
    this.destrutiveis = new ObjetosDestrutiveis(this, opcoes.destruicao);
  }

  // ------------------------------------------------------------------ objetos
  montarObjetos(pais) {
    const lista = [];
    const ob = pais.objetos || {};
    for (const o of ob.lista || []) lista.push({ ...o });
    // v0.30.0: fileira em ritmo regular (postes): { objeto, inicio, fim, cada, escala, camada }
    for (const r of ob.ritmo || []) for (let x = r.inicio; x <= r.fim; x += r.cada) lista.push({ objeto: r.objeto, x, escala: r.escala, camada: r.camada, espelhar: r.espelhar });
    const e = ob.espalhar;
    if (e) {
      const rnd = criarAleatorio(e.semente);
      const pesoTotal = e.opcoes.reduce((s, o) => s + o.peso, 0);
      let x = e.inicio;
      while (true) {
        x += e.distancia[0] + rnd() * (e.distancia[1] - e.distancia[0]);
        if (x > e.fim) break;
        let r = rnd() * pesoTotal, op = e.opcoes[0];
        for (const o of e.opcoes) { r -= o.peso; if (r <= 0) { op = o; break; } }
        const esc = op.escala[0] + rnd() * (op.escala[1] - op.escala[0]);
        const espelhar = op.espelhar ? rnd() < 0.5 : false;
        lista.push({ objeto: op.objeto, x, escala: Math.round(esc * 20) / 20, camada: op.camada, espelhar });
      }
    }
    const ppm = this.ppm;
    this.afundar = ob.afundar || 0;
    this.balancar = ob.balancar || null;   // v0.55.0: plantas que balançam (debaixo d'água)
    // Tamanho no mundo: "escala 1" = tamanho original da imagem com a câmera em
    // ppmReferencia px/m (assim o zoom da câmera não muda o tamanho das coisas).
    const mundo = ob.ppmReferencia ? ppm / ob.ppmReferencia : 1;
    const fr = this.frente = ob.frente || {};
    for (const o of lista) {
      const info = this.paisagem.objetos[o.objeto];
      o.info = info;
      let esc = o.escala * mundo;
      // Frente: nunca mais alto que fr.alturaMaxima (metros); diminui se precisar.
      if (o.camada === 'frente' && fr.alturaMaxima && info.altura * esc / ppm > fr.alturaMaxima) {
        esc = fr.alturaMaxima * ppm / info.altura;
      }
      o.esc = esc;
      o.wPx = info.largura * esc;
      o.hPx = info.altura * esc;
      const peX = o.espelhar ? 1 - info.peX : info.peX;
      o.peXPx = peX * o.wPx;
      o.sobraPe = this.balancar ? (1 - info.peY) * o.hPx : 0;   // v0.55.0: no fundo do mar o pé não é a última linha da imagem
      const w = o.wPx / ppm;
      o.chave = o.objeto + '|' + o.esc.toFixed(3) + '|' + (o.espelhar ? 1 : 0) + (o.texto ? '|' + o.texto : '');
      o.esq = o.x - peX * w;
      o.dir = o.x + (1 - peX) * w;
      o.y = this.alturaObjeto(o);
    }
    lista.sort((a, b) => a.x - b.x);
    return lista;
  }

  // Altura da base do objeto: no ponto MAIS BAIXO do chão embaixo dele (nada flutua em morro).
  alturaObjeto(o) {
    if (this.ponte) {   // na ponte cada objeto pisa no asfalto, no fundo ou na beira da pista, deitado na rampa
      const p = this.mapa.paisagem.objetos.naPista, T = this.terreno;
      o.rampa = p.inclinar.includes(o.objeto) ? Math.atan2(T.alturaEm(o.x + 1.5) - T.alturaEm(o.x - 1.5), 3) : 0;
      return T.alturaEm(o.x) + p[o.camada];
    }
    let yMin = Infinity;
    for (let x = o.esq; x <= o.dir + 0.001; x += 0.25) yMin = Math.min(yMin, this.terreno.alturaEm(x));
    // Frente: o topo fica no máximo "topoAcimaDoChao" metros acima do chão mais baixo
    // embaixo dele, então o objeto nunca cobre um veículo (que anda em cima do chão).
    if (o.camada === 'frente') return Math.min(yMin - this.afundar, yMin + (this.frente.topoAcimaDoChao || 0) - o.hPx / this.ppm);
    // Atrás: pé no ponto mais baixo (o lado mais alto some atrás do morro).
    return yMin - this.afundar;
  }

  // O mesmo objeto com outra imagem (casa -> casa destruída), no mesmo lugar e tamanho.
  versaoTrocada(o, nome) {
    const info = this.paisagem.objetos[nome], wPx = info.largura * o.esc, w = wPx / this.ppm, meio = (o.esq + o.dir) / 2;
    const t = { objeto: nome, info, esc: o.esc, camada: o.camada, espelhar: o.espelhar, wPx, hPx: info.altura * o.esc, peXPx: wPx / 2, x: meio, esq: meio - w / 2, dir: meio + w / 2,
      rampa: 0, sobraPe: 0, chave: nome + '|' + o.esc.toFixed(3) + '|' + (o.espelhar ? 1 : 0) };
    t.y = this.alturaObjeto(t);
    return t;
  }

  pintarVeu(g, w, h) { aplicarVeu(g, this.veuAtras, w, h); }

  // Partida nova: objetos inteiros de novo e, se o chão voltou ao original, tudo no lugar.
  restaurar(chaoMudou) {
    this.destrutiveis.restaurar();
    if (!chaoMudou) return;
    this.blocos.clear(); this.sujos.length = 0;
    for (const o of this.objetos) { o.y = this.alturaObjeto(o); if (o.troca) o.troca.y = this.alturaObjeto(o.troca); }
  }

  imagemObjeto(o) {
    const chave = o.chave;
    let c = this.imagensObjetos.get(chave);
    if (c) return c;
    const im = imagem(o.info.arquivo);
    if (!im.pronta) return null;
    const k = this.tela.escala;
    c = preRenderizar(o.wPx * k, o.hPx * k, (g, w, h) => {
      g.imageSmoothingQuality = 'high';
      if (o.espelhar) { g.translate(w, 0); g.scale(-1, 1); }
      g.drawImage(im.img, 0, 0, w, h);
      g.setTransform(1, 0, 0, 1, 0, 0);
      if (o.camada === 'atras') aplicarVeu(g, this.veuAtras, w, h);
      if (o.texto) this.escreverNaPlaca(g, o.texto, w, h);
    });
    this.imagensObjetos.set(chave, c);
    return c;
  }

  // Letras numa placa em branco (objetos.lista, campo "texto"). Lugar e cor: objetos.letreiro.
  escreverNaPlaca(g, texto, w, h) {
    const l = this.mapa.paisagem.objetos.letreiro, fo = this.estilo.fonte, familia = fo.familia + ', ' + fo.reserva, larg = l.largura * w;
    let px = l.altura * h;
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = l.cor;
    g.font = 'bold ' + px + 'px ' + familia;
    const m = g.measureText(texto).width;
    if (m > larg) { px *= larg / m; g.font = 'bold ' + px + 'px ' + familia; }
    g.fillText(texto, l.x * w, l.y * h);
  }

  // Desenha os objetos de uma camada ('atras' ou 'frente'). Deixa o ctx em coordenadas de tela.
  desenharObjetos(ctx, camera, camada) {
    if (!this.objetos.length) return;
    const k = this.tela.escala;
    const z = camera.ppm / this.ppm;   // zoom atual em relação ao pré-renderizado
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    const x0 = camera.x - camera.meiaLargura, x1 = camera.x + camera.meiaLargura;
    for (let i = 0; i < this.objetos.length; i++) {
      let o = this.objetos[i];
      if (o.camada !== camada || o.estado === SUMIU) continue;
      const tomba = o.estado === TOMBANDO, alem = tomba ? o.hPx / this.ppm : 0;
      if (o.dir + alem < x0 || o.esq - alem > x1) continue;
      if (o.estado === TROCADO) o = o.troca;
      const c = (tomba && o.troca && this.imagemObjeto(o.troca)) || this.imagemObjeto(o);   // o poste cai apagado
      if (!c) continue;
      if (tomba) { this.destrutiveis.desenharTombando(ctx, o, c, camera.telaX(o.x) * k, camera.telaY(o.y) * k, z, k); continue; }
      const sx = (camera.telaX(o.x) - o.peXPx * z) * k, sy = (camera.telaY(o.y) - (o.hPx - o.sobraPe) * z) * k;
      if (this.balancar && this.balancar.includes(o.objeto)) {   // inclina o desenho em volta do pé
        const v = 0.1 * Math.sin(this.tempo * 1.1 + o.x * 0.8) + 0.035 * Math.sin(this.tempo * 2.3 + o.x);
        ctx.setTransform(z, 0, v * z, z, camera.telaX(o.x) * k, camera.telaY(o.y) * k);
        ctx.drawImage(c, -o.peXPx * k, -(o.hPx - o.sobraPe) * k);
        ctx.setTransform(1, 0, 0, 1, 0, 0);
      } else if (o.rampa) {   // deitado na rampa da ponte: gira em volta do pé
        const cs = Math.cos(o.rampa) * z, sn = -Math.sin(o.rampa) * z;
        ctx.setTransform(cs, sn, -sn, cs, camera.telaX(o.x) * k, camera.telaY(o.y) * k);
        ctx.drawImage(c, -o.peXPx * k, -(o.hPx - o.sobraPe) * k);
        ctx.setTransform(1, 0, 0, 1, 0, 0);
      } else if (Math.abs(z - 1) < 0.002) ctx.drawImage(c, Math.round(sx), Math.round(sy));
      else ctx.drawImage(c, sx, sy, c.width * z, c.height * z);
    }
    // Prepara com antecedência (uma por quadro) as imagens que caberiam na visão
    // mais aberta da câmera, para não criá-las todas quando o zoom abre.
    const ml = (camera.meiaLarguraMaxima || camera.meiaLargura) + 2;
    for (let i = 0; i < this.objetos.length; i++) {
      const o = this.objetos[i];
      if (o.camada !== camada || o.dir < camera.x - ml || o.esq > camera.x + ml) continue;
      if (!this.imagensObjetos.has(o.chave)) { this.imagemObjeto(o); break; }
      if (o.troca && !this.imagensObjetos.has(o.troca.chave)) { this.imagemObjeto(o.troca); break; }
      if (!this.destrutiveis.cacos.has(o.objeto)) { this.destrutiveis.preparar(o.objeto); break; }
    }
  }

  // ------------------------------------------------------------------ fundo
  // ceu/meio = false: modo laboratório (primeira camada e as outras desligadas). O que
  // ficar sem pintura é limpo com uma cor lisa, para não sobrar o quadro anterior.
  desenharFundo(ctx, camera, ceu = true, meio = true, terreno = true) {
    const tela = this.tela;
    this.terrenoVisivel = terreno;
    if (!ceu) { tela.modoTela(); ctx.fillStyle = '#30343a'; ctx.fillRect(0, 0, tela.W, tela.H); }
    if (this.camadas.length) { this.desenharCamadas(ctx, camera, ceu, meio); return; }
    tela.modoTela();
    if (!ceu) return;
    ctx.fillStyle = this.gradCeu;
    ctx.fillRect(0, 0, tela.W, tela.H);
    const sol = this.mapa.sol;
    if (sol) {
      if (sol.brilho) {
        ctx.fillStyle = sol.brilho;
        ctx.beginPath(); ctx.arc(sol.x, sol.y, sol.raio * 1.8, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = sol.cor;
      ctx.beginPath(); ctx.arc(sol.x, sol.y, sol.raio, 0, Math.PI * 2); ctx.fill();
    }

    // Morros distantes: andam mais devagar que a câmera (paralaxe).
    const f = this.mapa.fundo;
    const ppm = camera.ppm;
    const cx = camera.x * f.paralaxe;
    const cy = camera.y * f.paralaxe;
    ctx.fillStyle = this.mapa.cores.morrosFundo;
    ctx.beginPath();
    ctx.moveTo(0, tela.H);
    for (let sx = 0; sx <= tela.W + 40; sx += 40) {
      const wx = cx + (sx - tela.W / 2) / ppm;
      const h = this.terreno.alturaFundo(wx);
      ctx.lineTo(sx, tela.H / 2 - (h - cy) * ppm * 0.8);
    }
    ctx.lineTo(tela.W, tela.H);
    ctx.closePath();
    ctx.fill();
  }

  // Linha da tela (px internos) abaixo da qual só há terra, em toda a largura visível.
  linhaDoChao(camera) {
    if (this.vazado) return this.tela.H * this.tela.escala;   // embaixo do tabuleiro aparece a paisagem
    const t = this.relevo(), a = t.amostras;
    const i0 = Math.max(0, Math.floor((camera.x - camera.meiaLargura) / t.passo) - 1);
    const i1 = Math.min(a.length - 1, Math.ceil((camera.x + camera.meiaLargura) / t.passo) + 1);
    let m = Infinity;
    for (let i = i0; i <= i1; i++) if (a[i] < m) m = a[i];
    return m === Infinity ? this.tela.H * this.tela.escala : Math.ceil(camera.telaY(m - 0.1) * this.tela.escala) + 1;
  }

  // Camada de imagem no tamanho final (uma vez, quando a imagem chega).
  prepararCamada(c) {
    const im = imagem(c.info.arquivo), cf = c.cf, k = this.tela.escala;
    if (c.tela || !im.pronta) return;
    c.opaca = linhaOpaca(im.img, c.info, Math.ceil(c.info.altura * cf.escala * k));
    c.tela = preRenderizar(c.info.largura * cf.escala * k, c.info.altura * cf.escala * k, (g, w, h) => {
      g.imageSmoothingQuality = 'high';
      g.drawImage(im.img, 0, 0, w, h);
      aplicarVeu(g, cf.veu, w, h);
    }, c.opaca === 0);
  }

  // Gerador: tudo o que o primeiro quadro desta câmera precisa, um pedaço por "yield".
  *passosPreparar(camera) {
    for (const c of this.camadas) if (!c.tela) { this.prepararCamada(c); yield; }
    if (this.pilares && !this.pilares.canvas) { this.pilares.preparar(); yield; }
    const m = (camera.meiaLarguraMaxima || camera.meiaLargura) + 2;
    for (const o of this.objetos) {
      if (o.dir < camera.x - m || o.esq > camera.x + m) continue;
      for (const q of [o, o.troca]) if (q && !this.imagensObjetos.has(q.chave)) { this.imagemObjeto(q); yield; }
    }
    const L = this.larguraBloco;
    for (let b = Math.floor((camera.x - m) / L); b <= Math.floor((camera.x + m) / L); b++) if (!this.blocos.has(b)) { this.bloco(b); yield; }
  }

  // Camadas de imagem repetidas na horizontal, cada uma com sua velocidade.
  desenharCamadas(ctx, camera, ceu = true, meio = true) {
    const tela = this.tela, k = tela.escala, W = tela.W * k, H = tela.H * k;
    const pais = this.mapa.paisagem;
    // Sobreposição: cada camada só é pintada até onde a da frente já cobre tudo (o chão,
    // ou a parte sem transparência da camada seguinte). Mesma imagem, bem menos pixels.
    const n = this.camadas.length, ate = this.limites || (this.limites = new Float64Array(n + 1));
    ate[n] = this.terrenoVisivel ? this.linhaDoChao(camera) : H;
    for (let i = n - 1; i >= 0; i--) {
      const c = this.camadas[i], y = Math.round((c.cf.topo + camera.y * camera.ppm * c.cf.paralaxeAltura + camera.dy) * k);
      ate[i] = ate[i + 1];
      if (c.tela && (i > 0 && meio) && c.cf.preencherAbaixo) ate[i] = Math.min(ate[i], y + c.opaca);
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    let primeira = true;
    for (let i = 0; i < this.camadas.length; i++) {
      const c = this.camadas[i], cf = c.cf;
      if (i === 0 ? !ceu : !meio) { primeira = false; continue; }
      if (!c.tela) this.prepararCamada(c);
      const y = Math.round((cf.topo + camera.y * camera.ppm * cf.paralaxeAltura + camera.dy) * k);
      if (primeira) {
        // Céu acima da primeira camada (ou céu inteiro enquanto a imagem não chegou).
        if (!c.tela) {
          tela.modoTela();
          ctx.fillStyle = this.gradCeu;
          ctx.fillRect(0, 0, tela.W, tela.H);
          ctx.setTransform(1, 0, 0, 1, 0, 0);
        } else if (y > 0) {
          preencher(ctx, pais.ceu, cf.veu, 0, 0, W, y + 1);
        }
        primeira = false;
      }
      if (!c.tela) continue;
      const w = c.tela.width, h = c.tela.height, uma = cf.uma !== undefined;   // uma (v0.49.3): não se repete; é o x dela na tela no começo do mapa
      let x = uma ? cf.uma * k - ((camera.x * camera.ppm * cf.paralaxe + camera.dx) * k) : -((camera.x * camera.ppm * cf.paralaxe + camera.dx) * k) % w;
      if (x > 0 && !uma) x -= w;
      let vira = cf.espelhar && Math.round((x + (camera.x * camera.ppm * cf.paralaxe + camera.dx) * k) / w) & 1;   // v0.55.0: uma cópia sim, outra não, espelhada (imagem sem emenda)
      x = Math.round(x);
      // faixa visível da imagem (linhas da origem): de "corta" até "fim"
      const lim = Math.min(H, Math.ceil(ate[i + 1])), corta = y < 0 ? -y : 0, alt = Math.min(h, lim - y) - corta;
      if (alt > 0) for (; x < W; x += uma ? W * 9 : w, vira = cf.espelhar && !vira) {
        const cx = x < 0 ? -x : 0, lw = Math.min(w, W - x) - cx;
        if (lw <= 0) continue;
        if (vira) { ctx.setTransform(-1, 0, 0, 1, 2 * x + w, 0); ctx.drawImage(c.tela, w - cx - lw, corta, lw, alt, x + w - cx - lw, y + corta, lw, alt); ctx.setTransform(1, 0, 0, 1, 0, 0); }
        else ctx.drawImage(c.tela, cx, corta, lw, alt, x + cx, y + corta, lw, alt);
      }
      if (cf.preencherAbaixo && y + h < lim) {
        preencher(ctx, cf.preencherAbaixo, cf.veu, 0, y + h - 1, W, lim - (y + h) + 1);
      }
    }
  }

  // ------------------------------------------------------------------ clima
  // Clima por cima de tudo (coordenadas de tela). "tempo" em segundos; a câmera
  // dá um leve deslocamento para parecer que as partículas estão no mundo.
  desenharClima(ctx, camera, tempo) {
    const c = this.mapa.clima;
    if (!c) return;
    const W = this.tela.W, H = this.tela.H;
    if (c.tipo === 'bolhas') { this.bolhasSubindo(ctx, c, camera, tempo); return; }
    ctx.fillStyle = c.cor;
    const desl = camera.x * camera.ppm * 0.6;
    // um retângulo por floco: a placa de vídeo junta todos num lote (um caminho único com
    // todos custa quase 3x mais, porque ela precisa suavizar a forma inteira)
    for (let i = 0; i < this.flocos.length; i++) {
      const f = this.flocos[i];
      let x, y;
      if (c.tipo === 'neve') {
        x = f.x - desl * f.k + Math.sin(tempo * 1.3 + f.fase) * 20;
        y = f.y + tempo * c.velocidade * f.k;
      } else {
        x = f.x - desl * f.k - tempo * c.velocidade * f.k;
        y = f.y + Math.sin(tempo * 2 + f.fase) * 12;
      }
      x = ((x % W) + W) % W;
      y = ((y % H) + H) % H;
      const t = c.tamanho * f.k;
      ctx.fillRect(x - t / 2, y - t / 2, t, t);
    }
  }

  // v0.55.0: bolhas subindo, de vários tamanhos (uma imagem só, copiada).
  bolhasSubindo(ctx, c, camera, tempo) {
    const W = this.tela.W, H = this.tela.H, desl = camera.x * camera.ppm, m = c.tamanho * 2;
    const f = this.figuraBolha || (this.figuraBolha = preRenderizar(32, 32, (g) => {
      g.strokeStyle = c.cor; g.lineWidth = 3; g.beginPath(); g.arc(16, 16, 13, 0, Math.PI * 2); g.stroke();
      g.lineWidth = 3.5; g.beginPath(); g.arc(16, 16, 8, Math.PI * 1.1, Math.PI * 1.5); g.stroke();
    }));
    for (const b of this.flocos) {
      const k = b.k, t = c.tamanho * (k - 0.4) * 1.6;
      let x = b.x - desl * (0.3 + 0.5 * k) + Math.sin(tempo * 1.7 + b.fase) * 9, y = b.y - tempo * c.velocidade * k;
      x = ((x % (W + m)) + W + m) % (W + m) - m / 2; y = ((y % (H + m)) + H + m) % (H + m) - m / 2;
      ctx.drawImage(f, x - t / 2, y - t / 2, t, t);
    }
  }

  // ------------------------------------------------------------------ chão
  // Chamado em coordenadas de mundo; termina em coordenadas de mundo.
  desenharChao(ctx, camera) {
    const ch = this.chao, LARGURA_BLOCO = this.larguraBloco;
    if (this.sujos.length) this.repintar(this.sujos.shift());
    const x0 = camera.x - camera.meiaLargura - 2;
    const x1 = camera.x + camera.meiaLargura + 2;

    // 1) Faixa de grama + camadas de terra: blocos pré-renderizados; embaixo de cada um, um
    // retângulo liso com a cor da última camada (o bloco termina todo nessa cor).
    const k = this.tela.escala;
    if (this.pilares) this.pilares.desenhar(ctx, camera);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    const b0 = Math.floor(x0 / LARGURA_BLOCO), b1 = Math.floor(x1 / LARGURA_BLOCO);
    const z = camera.ppm / this.ppm;   // zoom atual em relação ao pré-renderizado
    const W = this.tela.W * k, H = this.tela.H * k;
    if (!this.vazado) ctx.fillStyle = this.ponte ? this.ponte.abaixo : ch.camadas[ch.camadas.length - 1].cor;
    if (!this.emCache) { this.chaoDireto(ctx, camera, b0, b1, x0, x1); return; }
    for (let b = b0; b <= b1; b++) {
      const bl = this.bloco(b), sx = camera.telaX(b * LARGURA_BLOCO) * k, sy = camera.telaY(bl.topo) * k;
      const solto = Math.abs(z - 1) >= 0.002, bw = bl.canvas.width, bh = bl.canvas.height;
      const dx = solto ? sx : Math.round(sx), dy = solto ? sy : Math.round(sy);
      const dw = solto ? bw * z + 1 : bw, dh = solto ? bh * z : bh;   // +1 px: sem fresta entre blocos
      if (dx >= W || dx + dw <= 0) continue;
      const y1 = Math.floor(dy + dh) - 2, xa = Math.max(0, Math.floor(dx)), xb = Math.min(W, Math.ceil(dx + dw));
      if (y1 < H && !this.vazado) ctx.fillRect(xa, y1, xb - xa, H - y1);
      ctx.drawImage(bl.canvas, dx, dy, dw, dh);
    }
    // Prepara com antecedência (um bloco por quadro, o mais perto primeiro) todo o
    // chão que caberia na visão mais aberta da câmera (luta de chefe com zoom mínimo).
    // Antes era só um bloco à frente: quando o zoom abria na chegada do chefe, os
    // blocos que faltavam eram desenhados todos no mesmo quadro (travada).
    const ml = (camera.meiaLarguraMaxima || camera.meiaLargura) + 2;
    const p0 = Math.floor((camera.x - ml) / LARGURA_BLOCO), p1 = Math.floor((camera.x + ml) / LARGURA_BLOCO);
    const bc = Math.floor(camera.x / LARGURA_BLOCO);
    this.limiteBlocos = Math.max(this.maxBlocos, p1 - p0 + 4);   // nunca menos que a visão pede (senão refaria a cada quadro)
    for (let d = 1; d <= Math.max(bc - p0, p1 - bc) + 1; d++) {
      if (bc + d <= p1 + 1 && !this.blocos.has(bc + d)) { this.bloco(bc + d); break; }
      if (bc - d >= p0 - 1 && !this.blocos.has(bc - d)) { this.bloco(bc - d); break; }
    }
    camera.aplicar(ctx, k);
  }

  // O chão mudou entre x0 e x1 (metros): só essa faixa dos blocos prontos é repintada, uma
  // por quadro (ver desenharChao). Blocos que ainda não existem já nascem certos.
  terrenoMudou(x0, x1) {
    const LARGURA_BLOCO = this.larguraBloco;
    for (let b = Math.floor((x0 - 1) / LARGURA_BLOCO); b <= Math.floor((x1 + 1) / LARGURA_BLOCO); b++) {
      if (!this.blocos.has(b)) continue;
      const q = this.sujos.find((s) => s.b === b);
      if (q) { q.de = Math.min(q.de, x0); q.ate = Math.max(q.ate, x1); }
      else this.sujos.push({ b, de: x0, ate: x1 });
    }
  }

  repintar({ b, de, ate }) {
    const bl = this.blocos.get(b);
    if (!bl) return;
    const ppm = this.ppm * this.tela.escala, xa = b * this.larguraBloco, c = bl.canvas;
    this.pinturasChao++;
    const p0 = Math.max(0, Math.floor((de - FOLGA_PINTURA - xa) * ppm)), p1 = Math.min(c.width, Math.ceil((ate + FOLGA_PINTURA - xa) * ppm));
    if (p1 <= p0) return;
    const g = c.getContext('2d');
    g.save();
    g.beginPath(); g.rect(p0, 0, p1 - p0, c.height); g.clip();
    g.clearRect(p0, 0, p1 - p0, c.height);
    this.pintarChao(g, b, bl.topo, c.height, de - FOLGA_PINTURA * 3, ate + FOLGA_PINTURA * 3);
    g.restore();
  }

  bloco(b) {
    let bl = this.blocos.get(b);
    if (bl) return bl;
    bl = this.renderizarBloco(b);
    this.blocos.set(b, bl);
    if (this.blocos.size > (this.limiteBlocos || this.maxBlocos)) {
      // tira o bloco mais distante deste
      let pior = null, dist = -1;
      for (const chave of this.blocos.keys()) if (Math.abs(chave - b) > dist) { dist = Math.abs(chave - b); pior = chave; }
      if (this.livres.length < 3) this.livres.push(this.blocos.get(pior).canvas);
      this.blocos.delete(pior);
    }
    return bl;
  }

  // Volta ao limite de blocos na memória, tirando os mais longe de x (fim de um filme).
  podarBlocos(camera) {
    const x = camera.x, cabe = Math.max(this.maxBlocos, Math.ceil(2 * ((camera.meiaLarguraMaxima || camera.meiaLargura) + 2) / this.larguraBloco) + 4);
    const longe = [...this.blocos.keys()].sort((a, c) => Math.abs(c * this.larguraBloco - x) - Math.abs(a * this.larguraBloco - x));
    while (this.blocos.size > cabe) { const b = longe.shift(), c = this.blocos.get(b).canvas; this.blocos.delete(b); c.width = c.height = 0; }
  }

  // Desenha um bloco de chão num canvas fora da tela (uma vez só).
  renderizarBloco(b) {
    const t = this.terreno, ch = this.chao;
    const ppm = this.ppm * this.tela.escala, LARGURA_BLOCO = this.larguraBloco;
    const xa = b * LARGURA_BLOCO, xi = xa - this.sobra, xf = xa + LARGURA_BLOCO + this.sobra;
    let hMax = -Infinity, hMin = Infinity;
    for (let x = xi; x <= xf; x += 0.25) { const h = t.alturaOriginal(x); hMax = Math.max(hMax, h); hMin = Math.min(hMin, h); }
    const pt = this.ponte, topo = hMax + (pt ? pt.asfalto.atras + (pt.mureta ? pt.mureta.altura : 0.2) : ch.tufos.altura) + 0.3;
    const base = hMin - (pt ? pt.espessura : ch.profundidade) - 0.3;
    // Canvas de tamanho padronizado: aproveita o de um bloco que saiu (criar textura no meio da luta custa).
    const larg = Math.ceil(LARGURA_BLOCO * ppm), alt = Math.ceil((topo - base) * ppm / DEGRAU_ALTURA) * DEGRAU_ALTURA;
    const q = this.livres.findIndex((c) => c.width === larg && c.height === alt);
    this.pinturasChao++;
    if (q < 0) return { canvas: preRenderizar(larg, alt, (g, W, H) => this.pintarChao(g, b, topo, H, xi, xf)), topo };
    const canvas = this.livres.splice(q, 1)[0], g = canvas.getContext('2d');
    g.save(); g.clearRect(0, 0, larg, alt);
    this.pintarChao(g, b, topo, alt, xi, xf);
    g.restore();
    return { canvas, topo };
  }

  // Modo laboratório: o que se desenha do chão. deformar = crateras no contorno; marcar = terra
  // revirada, chamuscado e rachaduras; emCache = false pinta tudo de novo a cada quadro.
  opcoesChao(deformar, marcar, emCache) {
    this.emCache = emCache;
    if (deformar === this.deformar && marcar === this.marcar) return;
    this.deformar = deformar; this.marcar = marcar;
    this.blocos.clear(); this.sujos.length = 0;
  }

  // Chão sem cache (só para comparar, no modo laboratório).
  chaoDireto(ctx, camera, b0, b1, x0, x1) {
    const k = this.tela.escala, z = camera.ppm / this.ppm, ppm = this.ppm * k, L = this.larguraBloco;
    for (let b = b0; b <= b1; b++) {
      const bl = this.bloco(b), dx = camera.telaX(b * L) * k, dy = camera.telaY(bl.topo) * k, H = bl.canvas.height;
      ctx.save();
      ctx.setTransform(z, 0, 0, z, dx, dy);
      ctx.beginPath(); ctx.rect(0, 0, L * ppm, H); ctx.clip();
      this.pintarChao(ctx, b, bl.topo, H, x0, x1);
      ctx.restore();
      if (this.vazado) continue;
      const y1 = Math.floor(dy + H * z) - 2;
      ctx.fillStyle = this.ponte ? this.ponte.abaixo : this.chao.camadas[this.chao.camadas.length - 1].cor;
      ctx.fillRect(dx, y1, L * ppm * z + 1, this.tela.H * k - y1);
    }
    camera.aplicar(ctx, k);
  }

  // Relevo que o desenho usa: com as crateras, ou o original (laboratório, deformação desligada).
  relevo() {
    if (this.deformar) return this.terreno;
    const t = this.terreno;
    return this.relevoLiso || (this.relevoLiso = { alturaEm: t.alturaOriginal, alturaOriginal: t.alturaOriginal, cavado: () => 0, crateras: t.crateras, amostras: t.originais, passo: t.passo });
  }

  // Pinta o chão do bloco b entre os metros "de" e "ate" (o bloco todo ou só a faixa de uma
  // cratera). Tudo é alinhado ao bloco, então pintar um pedaço dá o mesmo resultado.
  pintarChao(g, b, topo, H, de, ate) {
    const t = this.relevo(), ch = this.chao, est = this.estilo, LARGURA_BLOCO = this.larguraBloco, PASSO_DESENHO = this.passoDesenho;
    const ppm = this.ppm * this.tela.escala;
    const xa = b * LARGURA_BLOCO, ini = xa - this.sobra;
    const xi = Math.max(ini, ini + Math.floor((de - ini) / PASSO_DESENHO) * PASSO_DESENHO);
    const xf = Math.min(xa + LARGURA_BLOCO + this.sobra, ini + Math.ceil((ate - ini) / PASSO_DESENHO) * PASSO_DESENHO);
    const px = (x) => (x - xa) * ppm, py = (y) => (topo - y) * ppm;
    const semente = this.mapa.terreno.semente, cr = ch.cratera;
    const marcas = cr && this.marcar ? t.crateras.filter((c) => c.x + c.raio + 2 > xi && c.x - c.raio - 2 < xf) : [];
    if (this.ponte) {
      const o = { t, c: this.ponte, est, px, py, ppm, passo: PASSO_DESENHO, xi, xf, semente, H };
      (this.ponte.estilo === 'areia' ? pintarAreia : this.ponte.estilo === 'orla' ? pintarOrla : pintarPonte)(g, o);
      if (marcas.length) pintarMarcas(g, o, marcas, cr);
      return;
    }
    const suave = (v) => { v = Math.max(0, Math.min(1, v)); return v * v * (3 - 2 * v); };
    // fração que sobra da grama onde o chão foi cavado
    const resta = (x) => (marcas.length ? 1 - suave(t.cavado(x) / 0.28) : 1);
    // pequena ondulação nas divisas das camadas de terra
    const onda = (x, i) => Math.sin(x * 0.9 + i * 2.1) * 0.12 + Math.sin(x * 0.37 + i) * 0.1;
    // as camadas ficam onde sempre estiveram: a cratera mostra o corte da terra
    const camada = (x, i, cam) => Math.min(t.alturaOriginal(x) - cam.profundidade + (i ? onda(x, i) : 0), t.alturaEm(x));
    const linha = (g, f) => {
      g.beginPath();
      let primeiro = true;
      for (let x = xi; x <= xf + 0.01; x += PASSO_DESENHO) {
        const yy = py(f(x));
        if (primeiro) { g.moveTo(px(x), yy); primeiro = false; } else g.lineTo(px(x), yy);
      }
    };

    {
      g.lineJoin = 'round';
      g.lineCap = 'round';
      const fino = Math.max(1.5, ppm * 0.05);
      // camadas de terra (da mais clara, em cima, à mais funda)
      ch.camadas.forEach((cam, i) => {
        g.beginPath();
        g.moveTo(px(xi), H + 2);
        for (let x = xi; x <= xf + 0.01; x += PASSO_DESENHO) g.lineTo(px(x), py(camada(x, i, cam)));
        g.lineTo(px(xf), H + 2);
        g.closePath();
        g.fillStyle = cam.cor;
        g.fill();
        if (i > 0) {
          linha(g, (x) => camada(x, i, cam));
          g.strokeStyle = est.paleta.contornoSuave;
          g.globalAlpha = 0.55;
          g.lineWidth = fino;
          g.stroke();
          g.globalAlpha = 1;
        }
      });
      // pedrinhas na terra
      const p = ch.pedrinhas;
      if (p) {
        for (let i = Math.floor(xi / p.espaco); i <= Math.ceil(xf / p.espaco); i++) {
          if (sorteioFixo(i, semente) > p.chance) continue;
          const x = i * p.espaco + sorteioFixo(i, semente + 1) * p.espaco;
          const prof = ch.grama.espessura + 0.35 + sorteioFixo(i, semente + 2) * (ch.profundidade - ch.grama.espessura - 0.7);
          const r = p.raio[0] + sorteioFixo(i, semente + 3) * (p.raio[1] - p.raio[0]);
          const yp = t.alturaOriginal(x) - prof;
          if (yp > t.alturaEm(x) - 0.45) continue;   // a explosão levou esta pedra
          const cx = px(x), cy = py(yp);
          if (p.forma === 'angular') {
            // Pedra angulosa (v0.6.0, fase 3): 5 a 7 vértices sorteados, face
            // escura e uma faceta de luz em cima (corClara), sem brilho redondo.
            const n = 5 + Math.floor(sorteioFixo(i, semente + 4) * 3), giro = sorteioFixo(i, semente + 5) * Math.PI;
            const pts = [];
            for (let k = 0; k < n; k++) {
              const a = giro + k / n * Math.PI * 2, rr = r * ppm * (0.7 + 0.5 * sorteioFixo(i * 7 + k, semente + 6));
              pts.push(cx + Math.cos(a) * rr * 1.25, cy + Math.sin(a) * rr);
            }
            g.beginPath();
            g.moveTo(pts[0], pts[1]);
            for (let k = 2; k < pts.length; k += 2) g.lineTo(pts[k], pts[k + 1]);
            g.closePath();
            g.fillStyle = p.cor;
            g.fill();
            g.lineWidth = fino;
            g.strokeStyle = p.corContorno || est.paleta.contornoSuave;
            g.stroke();
            if (p.corClara) {
              g.beginPath();
              g.moveTo(cx - r * ppm * 0.6, cy - r * ppm * 0.15);
              g.lineTo(cx - r * ppm * 0.1, cy - r * ppm * 0.6);
              g.lineTo(cx + r * ppm * 0.5, cy - r * ppm * 0.3);
              g.lineTo(cx, cy - r * ppm * 0.05);
              g.closePath();
              g.fillStyle = p.corClara;
              g.fill();
            }
            continue;
          }
          g.beginPath();
          g.ellipse(cx, cy, r * ppm * 1.3, r * ppm, 0, 0, Math.PI * 2);
          g.fillStyle = p.cor;
          g.fill();
          g.lineWidth = fino;
          g.strokeStyle = est.paleta.contornoSuave;
          g.stroke();
          g.beginPath();
          g.ellipse(cx - r * ppm * 0.35, cy - r * ppm * 0.35, r * ppm * 0.4, r * ppm * 0.22, -0.4, 0, Math.PI * 2);
          g.fillStyle = est.paleta.brilho;
          g.fill();
        }
      }
      // faixa de grama: borda de baixo "recortada" em gominhos
      const gr = ch.grama, gomo = gr.gomo;
      g.beginPath();
      g.moveTo(px(xi), py(t.alturaEm(xi)));
      for (let x = xi; x <= xf + 0.01; x += PASSO_DESENHO) g.lineTo(px(x), py(t.alturaEm(x)));
      // (gomos contados a partir do começo do mapa: blocos vizinhos e repinturas parciais encaixam)
      const g0 = Math.floor(xi / gomo) * gomo;
      let x = Math.ceil(xf / gomo - 1e-6) * gomo;
      const esp = (xx) => 0.03 + (gr.espessura - 0.03) * resta(xx);
      if (marcas.length) {
        // com cratera: borda de baixo ponto a ponto, afinando até sumir dentro do buraco
        for (let xx = xf; xx >= xi - 0.01; xx -= PASSO_DESENHO) {
          const u = xx / gomo, f = u - Math.floor(u);
          g.lineTo(px(xx), py(t.alturaEm(xx) - esp(xx) - gr.gomoFundo * 2 * f * (1 - f) * resta(xx)));
        }
      } else {
        g.lineTo(px(x), py(t.alturaEm(x) - gr.espessura));
        for (; x > g0 + 0.01; x -= gomo) {
          const xm = x - gomo / 2, xn = x - gomo;
          g.quadraticCurveTo(px(xm), py(t.alturaEm(xm) - gr.espessura - gr.gomoFundo), px(xn), py(t.alturaEm(xn) - gr.espessura));
        }
      }
      g.closePath();
      g.fillStyle = gr.cor;
      g.fill();
      g.lineWidth = Math.max(2, ppm * 0.06);
      g.strokeStyle = gr.corEscura;
      g.stroke();
      // brilho no topo da faixa
      if (!marcas.length) linha(g, (x) => t.alturaEm(x) - gr.brilho / 2);
      else {
        g.beginPath();
        let solto = true;
        for (let x = xi; x <= xf + 0.01; x += PASSO_DESENHO) {
          if (t.cavado(x) > 0.08) { solto = true; continue; }
          const yy = py(t.alturaEm(x) - gr.brilho / 2);
          if (solto) g.moveTo(px(x), yy); else g.lineTo(px(x), yy);
          solto = false;
        }
      }
      g.lineWidth = gr.brilho * ppm;
      g.strokeStyle = gr.corClara;
      g.stroke();
      if (marcas.length) this.pintarCrateras(g, marcas, cr, px, py, ppm, xi, xf);
      // tufos em cima do chão
      const tf = ch.tufos;
      if (tf.chance > 0) {
        for (let i = Math.floor(xi / tf.espaco); i <= Math.ceil(xf / tf.espaco); i++) {
          if (sorteioFixo(i, semente + 7) > tf.chance) continue;
          const xt = i * tf.espaco + sorteioFixo(i, semente + 8) * tf.espaco;
          if (marcas.length && t.cavado(xt) > 0.04) continue;
          const hh = tf.altura * (0.6 + 0.4 * sorteioFixo(i, semente + 9));
          const y0 = t.alturaEm(xt) - 0.05, w = tf.largura;
          g.beginPath();
          g.moveTo(px(xt - w), py(y0));
          g.lineTo(px(xt - w * 0.55), py(y0 + hh * 0.7));
          g.lineTo(px(xt - w * 0.25), py(y0 + 0.02));
          g.lineTo(px(xt), py(y0 + hh));
          g.lineTo(px(xt + w * 0.25), py(y0 + 0.02));
          g.lineTo(px(xt + w * 0.6), py(y0 + hh * 0.65));
          g.lineTo(px(xt + w), py(y0));
          g.closePath();
          g.fillStyle = tf.cor;
          g.fill();
          g.lineWidth = fino;
          g.strokeStyle = est.paleta.contorno;
          g.stroke();
        }
      }
      // contorno da superfície (por último, por cima de tudo)
      linha(g, (xx) => t.alturaEm(xx));
      g.lineWidth = est.contornoMundo * ppm;
      g.strokeStyle = est.paleta.contorno;
      g.stroke();
    }
  }

  // Dentro das crateras: terra revirada no fundo, chamuscado e rachaduras. Cores e medidas:
  // bloco chao.cratera da ficha do mapa.
  pintarCrateras(g, marcas, cr, px, py, ppm, xi, xf) {
    const t = this.relevo(), PASSO_DESENHO = this.passoDesenho;
    // terra revirada: faixa que engrossa com a profundidade cavada
    g.beginPath();
    g.moveTo(px(xi), py(t.alturaEm(xi)));
    for (let x = xi; x <= xf + 0.01; x += PASSO_DESENHO) g.lineTo(px(x), py(t.alturaEm(x)));
    for (let x = xf; x >= xi - 0.01; x -= PASSO_DESENHO) g.lineTo(px(x), py(t.alturaEm(x) - cr.espessura * Math.min(1, t.cavado(x) / 0.4) * (0.85 + 0.15 * Math.sin(x * 5))));
    g.closePath();
    g.fillStyle = cr.terra; g.fill();
    // rachaduras: riscos quebrados que descem a partir da superfície. Todas as da faixa saem em
    // 3 traços (um por grossura), e não um traço por risco.
    const passos = 3, riscos = [new Path2D(), new Path2D(), new Path2D()];
    for (const c of marcas) {
      const R = c.raio, s = (k) => sorteioFixo(c.semente + k * 17, 5), n = Math.round(2 + R * 1.2);
      for (let k = 0; k < n; k++) {
        let x = c.x + ((k + 0.5) / n * 2 - 1) * R * 0.95 + (s(k) - 0.5) * 0.4, y = t.alturaEm(x) - 0.02;
        const lado = Math.sign(x - c.x) || 1, comp = (0.5 + 0.5 * s(k + 20)) * Math.min(1.3, 0.35 * R + 0.2) / passos;
        for (let q = 0; q < passos; q++) {
          const x1 = x + lado * comp * (0.2 + 0.9 * s(k * 5 + q)), y1 = y - comp * (0.6 + 0.6 * s(k * 7 + q + 3));
          riscos[q].moveTo(px(x), py(y)); riscos[q].lineTo(px(x1), py(y1));
          x = x1; y = y1;
        }
      }
    }
    g.strokeStyle = cr.rachadura;
    for (let q = 0; q < passos; q++) { g.lineWidth = Math.max(1, ppm * 0.085 * (1 - q / passos)); g.stroke(riscos[q]); }
    for (const c of marcas) {
      const R = c.raio;
      // chamuscado: risco escuro junto à superfície, mais forte no meio
      for (const [larg, alc, alfa] of [[0.3, 0.95, 0.35], [0.2, 0.65, 0.6]]) {
        g.beginPath();
        let primeiro = true;
        for (let x = c.x - R * alc; x <= c.x + R * alc + 0.01; x += PASSO_DESENHO) {
          const yy = py(t.alturaEm(x) - larg / 2);
          if (primeiro) { g.moveTo(px(x), yy); primeiro = false; } else g.lineTo(px(x), yy);
        }
        g.globalAlpha = alfa; g.strokeStyle = cr.queimado; g.lineWidth = larg * ppm; g.stroke();
      }
      g.globalAlpha = 1;
    }
  }
}
