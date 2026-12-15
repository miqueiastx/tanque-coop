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

const LARGURA_BLOCO = 24;      // metros de chão por bloco pré-renderizado
const MAX_BLOCOS = 10;         // blocos guardados na memória (os mais longe saem)
const PASSO_DESENHO = 0.25;    // metros entre pontos do contorno do chão

// Número pseudoaleatório fixo para cada posição inteira (mesmo valor em todos os blocos).
function sorteioFixo(i, semente) {
  let h = (i * 374761393 + semente * 668265263) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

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

export class Cenario {
  // opcoes: { cenarios (data/cenarios), estilo (data/estilo.js), ppm (pixels por metro) }
  constructor(mapa, terreno, tela, opcoes) {
    this.mapa = mapa;
    this.terreno = terreno;
    this.tela = tela;
    this.estilo = opcoes.estilo;
    this.ppm = opcoes.ppm;
    this.chao = mapa.chao;
    const pais = mapa.paisagem;
    this.paisagem = pais ? opcoes.cenarios[pais.cenario] : null;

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
  }

  // ------------------------------------------------------------------ objetos
  montarObjetos(pais) {
    const lista = [];
    const ob = pais.objetos || {};
    for (const o of ob.lista || []) lista.push({ ...o });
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
    const ppm = this.ppm, t = this.terreno, afundar = ob.afundar || 0;
    // Tamanho no mundo: "escala 1" = tamanho original da imagem com a câmera em
    // ppmReferencia px/m (assim o zoom da câmera não muda o tamanho das coisas).
    const mundo = ob.ppmReferencia ? ppm / ob.ppmReferencia : 1;
    const fr = ob.frente || {};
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
      const w = o.wPx / ppm, h = o.hPx / ppm;
      // Ponto MAIS BAIXO do chão embaixo do objeto (nada flutua em morro).
      let yMin = Infinity, yMax = -Infinity;
      for (let xx = o.x - peX * w; xx <= o.x + (1 - peX) * w + 0.001; xx += 0.25) {
        const a = t.alturaEm(xx); yMin = Math.min(yMin, a); yMax = Math.max(yMax, a);
      }
      if (o.camada === 'frente') {
        // Frente: o topo fica no máximo "topoAcimaDoChao" metros acima do chão mais
        // baixo embaixo dele, então o objeto nunca cobre um veículo (que anda em cima do chão).
        o.y = Math.min(yMin - afundar, yMin + (fr.topoAcimaDoChao || 0) - h);
      } else {
        // Atrás: pé no ponto mais baixo (o lado mais alto some atrás do morro).
        o.y = yMin - afundar;
      }
      o.esq = o.x - peX * w;
      o.dir = o.x + (1 - peX) * w;
    }
    lista.sort((a, b) => a.x - b.x);
    return lista;
  }

  imagemObjeto(o) {
    const chave = o.objeto + '|' + o.esc.toFixed(3) + '|' + (o.espelhar ? 1 : 0);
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
    });
    this.imagensObjetos.set(chave, c);
    return c;
  }

  // Desenha os objetos de uma camada ('atras' ou 'frente'). Deixa o ctx em coordenadas de tela.
  desenharObjetos(ctx, camera, camada) {
    if (!this.objetos.length) return;
    const k = this.tela.escala;
    const z = camera.ppm / this.ppm;   // zoom atual em relação ao pré-renderizado
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    const x0 = camera.x - camera.meiaLargura, x1 = camera.x + camera.meiaLargura;
    for (let i = 0; i < this.objetos.length; i++) {
      const o = this.objetos[i];
      if (o.camada !== camada || o.dir < x0 || o.esq > x1) continue;
      const c = this.imagemObjeto(o);
      if (!c) continue;
      const sx = (camera.telaX(o.x) - o.peXPx * z) * k, sy = (camera.telaY(o.y) - o.hPx * z) * k;
      if (Math.abs(z - 1) < 0.002) ctx.drawImage(c, Math.round(sx), Math.round(sy));
      else ctx.drawImage(c, sx, sy, c.width * z, c.height * z);
    }
    // Prepara com antecedência (uma por quadro) as imagens que caberiam na visão
    // mais aberta da câmera, para não criá-las todas quando o zoom abre.
    const ml = (camera.meiaLarguraMaxima || camera.meiaLargura) + 2;
    for (let i = 0; i < this.objetos.length; i++) {
      const o = this.objetos[i];
      if (o.camada !== camada || o.dir < camera.x - ml || o.esq > camera.x + ml) continue;
      const chave = o.objeto + '|' + o.esc.toFixed(3) + '|' + (o.espelhar ? 1 : 0);
      if (!this.imagensObjetos.has(chave)) { this.imagemObjeto(o); break; }
    }
  }

  // ------------------------------------------------------------------ fundo
  desenharFundo(ctx, camera) {
    const tela = this.tela;
    if (this.camadas.length) { this.desenharCamadas(ctx, camera); return; }
    tela.modoTela();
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

  // Camadas de imagem repetidas na horizontal, cada uma com sua velocidade.
  desenharCamadas(ctx, camera) {
    const tela = this.tela, k = tela.escala, W = tela.W * k, H = tela.H * k;
    const pais = this.mapa.paisagem;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    let primeira = true;
    for (const c of this.camadas) {
      const cf = c.cf;
      if (!c.tela) {
        const im = imagem(c.info.arquivo);
        if (im.pronta) {
          c.tela = preRenderizar(c.info.largura * cf.escala * k, c.info.altura * cf.escala * k, (g, w, h) => {
            g.imageSmoothingQuality = 'high';
            g.drawImage(im.img, 0, 0, w, h);
            aplicarVeu(g, cf.veu, w, h);
          });
        }
      }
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
      const w = c.tela.width, h = c.tela.height;
      let x = -((camera.x * camera.ppm * cf.paralaxe + camera.dx) * k) % w;
      if (x > 0) x -= w;
      x = Math.round(x);
      for (; x < W; x += w) ctx.drawImage(c.tela, x, y);
      if (cf.preencherAbaixo && y + h < H) {
        preencher(ctx, cf.preencherAbaixo, cf.veu, 0, y + h - 1, W, H - (y + h) + 1);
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
    ctx.fillStyle = c.cor;
    const desl = camera.x * camera.ppm * 0.6;
    ctx.beginPath();          // todos os flocos num caminho só: uma chamada de desenho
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
      ctx.rect(x - t / 2, y - t / 2, t, t);
    }
    ctx.fill();
  }

  // ------------------------------------------------------------------ chão
  // Chamado em coordenadas de mundo; termina em coordenadas de mundo.
  desenharChao(ctx, camera) {
    const t = this.terreno, a = t.amostras, ch = this.chao;
    const x0 = camera.x - camera.meiaLargura - 2;
    const x1 = camera.x + camera.meiaLargura + 2;
    const fundo = camera.y - camera.meiaAltura - 5;
    const i0 = Math.max(0, Math.floor(x0 / t.passo));
    const i1 = Math.min(a.length - 1, Math.ceil(x1 / t.passo));

    // 1) Terra funda: polígono simples por quadro (fica embaixo dos blocos).
    ctx.beginPath();
    ctx.moveTo(i0 * t.passo, fundo);
    for (let i = i0; i <= i1; i++) ctx.lineTo(i * t.passo, a[i] - 0.5);
    ctx.lineTo(i1 * t.passo, fundo);
    ctx.closePath();
    ctx.fillStyle = ch.camadas[ch.camadas.length - 1].cor;
    ctx.fill();
    if (x0 < 0) ctx.fillRect(x0, fundo, -x0, a[0] - 0.5 - fundo);
    const fim = (a.length - 1) * t.passo;
    if (x1 > fim) ctx.fillRect(fim, fundo, x1 - fim, a[a.length - 1] - 0.5 - fundo);

    // 2) Faixa de grama + camadas de terra: blocos pré-renderizados.
    const k = this.tela.escala;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    const b0 = Math.floor(x0 / LARGURA_BLOCO), b1 = Math.floor(x1 / LARGURA_BLOCO);
    const z = camera.ppm / this.ppm;   // zoom atual em relação ao pré-renderizado
    for (let b = b0; b <= b1; b++) {
      const bl = this.bloco(b), sx = camera.telaX(b * LARGURA_BLOCO) * k, sy = camera.telaY(bl.topo) * k;
      if (Math.abs(z - 1) < 0.002) ctx.drawImage(bl.canvas, Math.round(sx), Math.round(sy));
      else ctx.drawImage(bl.canvas, sx, sy, bl.canvas.width * z + 1, bl.canvas.height * z);   // +1 px: sem fresta entre blocos
    }
    // Prepara com antecedência (um bloco por quadro, o mais perto primeiro) todo o
    // chão que caberia na visão mais aberta da câmera (luta de chefe com zoom mínimo).
    // Antes era só um bloco à frente: quando o zoom abria na chegada do chefe, os
    // blocos que faltavam eram desenhados todos no mesmo quadro (travada).
    const ml = (camera.meiaLarguraMaxima || camera.meiaLargura) + 2;
    const p0 = Math.floor((camera.x - ml) / LARGURA_BLOCO), p1 = Math.floor((camera.x + ml) / LARGURA_BLOCO);
    const bc = Math.floor(camera.x / LARGURA_BLOCO);
    for (let d = 1; d <= Math.max(bc - p0, p1 - bc) + 1; d++) {
      if (bc + d <= p1 + 1 && !this.blocos.has(bc + d)) { this.bloco(bc + d); break; }
      if (bc - d >= p0 - 1 && !this.blocos.has(bc - d)) { this.bloco(bc - d); break; }
    }
    camera.aplicar(ctx, k);
  }

  // Para o terreno destrutível (etapa 4): descarta os blocos entre x0 e x1 (metros).
  invalidar(x0, x1) {
    for (let b = Math.floor(x0 / LARGURA_BLOCO); b <= Math.floor(x1 / LARGURA_BLOCO); b++) this.blocos.delete(b);
  }

  bloco(b) {
    let bl = this.blocos.get(b);
    if (bl) return bl;
    bl = this.renderizarBloco(b);
    this.blocos.set(b, bl);
    if (this.blocos.size > MAX_BLOCOS) {
      // tira o bloco mais distante deste
      let pior = null, dist = -1;
      for (const chave of this.blocos.keys()) if (Math.abs(chave - b) > dist) { dist = Math.abs(chave - b); pior = chave; }
      this.blocos.delete(pior);
    }
    return bl;
  }

  // Desenha um bloco de chão num canvas fora da tela (uma vez só).
  renderizarBloco(b) {
    const t = this.terreno, ch = this.chao, est = this.estilo;
    const ppm = this.ppm * this.tela.escala;
    const xa = b * LARGURA_BLOCO, xb = xa + LARGURA_BLOCO;
    const xi = xa - 1.5, xf = xb + 1.5;   // desenha um pouco além das bordas (o canvas corta)
    let hMax = -Infinity, hMin = Infinity;
    for (let x = xi; x <= xf; x += PASSO_DESENHO) { const h = t.alturaEm(x); hMax = Math.max(hMax, h); hMin = Math.min(hMin, h); }
    const topo = hMax + ch.tufos.altura + 0.3;
    const base = hMin - ch.profundidade - 0.3;
    const px = (x) => (x - xa) * ppm, py = (y) => (topo - y) * ppm;
    const semente = this.mapa.terreno.semente;
    // pequena ondulação nas divisas das camadas de terra
    const onda = (x, i) => Math.sin(x * 0.9 + i * 2.1) * 0.12 + Math.sin(x * 0.37 + i) * 0.1;
    const linha = (g, f) => {
      g.beginPath();
      let primeiro = true;
      for (let x = xi; x <= xf + 0.01; x += PASSO_DESENHO) {
        const yy = py(f(x));
        if (primeiro) { g.moveTo(px(x), yy); primeiro = false; } else g.lineTo(px(x), yy);
      }
    };

    const canvas = preRenderizar(LARGURA_BLOCO * ppm, (topo - base) * ppm, (g, W, H) => {
      g.lineJoin = 'round';
      g.lineCap = 'round';
      const fino = Math.max(1.5, ppm * 0.05);
      // camadas de terra (da mais clara, em cima, à mais funda)
      ch.camadas.forEach((cam, i) => {
        g.beginPath();
        g.moveTo(px(xi), H + 2);
        for (let x = xi; x <= xf + 0.01; x += PASSO_DESENHO) g.lineTo(px(x), py(t.alturaEm(x) - cam.profundidade + (i ? onda(x, i) : 0)));
        g.lineTo(px(xf), H + 2);
        g.closePath();
        g.fillStyle = cam.cor;
        g.fill();
        if (i > 0) {
          linha(g, (x) => t.alturaEm(x) - cam.profundidade + onda(x, i));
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
          const cx = px(x), cy = py(t.alturaEm(x) - prof);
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
      let x = xi + Math.ceil((xf - xi) / gomo) * gomo;
      g.lineTo(px(x), py(t.alturaEm(x) - gr.espessura));
      for (; x > xi; x -= gomo) {
        const xm = x - gomo / 2, xn = x - gomo;
        g.quadraticCurveTo(px(xm), py(t.alturaEm(xm) - gr.espessura - gr.gomoFundo), px(xn), py(t.alturaEm(xn) - gr.espessura));
      }
      g.closePath();
      g.fillStyle = gr.cor;
      g.fill();
      g.lineWidth = Math.max(2, ppm * 0.06);
      g.strokeStyle = gr.corEscura;
      g.stroke();
      // brilho no topo da faixa
      linha(g, (x) => t.alturaEm(x) - gr.brilho / 2);
      g.lineWidth = gr.brilho * ppm;
      g.strokeStyle = gr.corClara;
      g.stroke();
      // tufos em cima do chão
      const tf = ch.tufos;
      if (tf.chance > 0) {
        for (let i = Math.floor(xi / tf.espaco); i <= Math.ceil(xf / tf.espaco); i++) {
          if (sorteioFixo(i, semente + 7) > tf.chance) continue;
          const xt = i * tf.espaco + sorteioFixo(i, semente + 8) * tf.espaco;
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
    });
    return { canvas, topo };
  }
}
