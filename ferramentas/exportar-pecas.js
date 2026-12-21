// ============================================================================
// EXPORTAR PEÇAS PARA REPINTAR (v0.14.3) — roda na página ferramentas/exportar-pecas.html,
// aberta pelo script (python ferramentas/processar_cenario.py exportar-pecas tita).
//
// Desenha as peças POR CÓDIGO do veículo (lista do motor: arte.pecasParaRepintar()), cada uma
// na pose neutra e bem maior que no jogo, espalhadas numa folha 16:9 de fundo magenta #FF00FF,
// sem texto. No canto de baixo à direita, o veículo montado (parado) como referência.
// Manda para o script:
//   <id>-folha-para-repintar.png    a folha
//   <id>-montado-referencia.png     (v0.14.4) só o veículo montado, grande, fundo magenta
//   <id>-folha-para-repintar.json   o mapa: caixa de cada peça na folha (pixels), a caixa dela em
//                                   metros do desenho e a MÁSCARA (PNG da peça original: o alfa é
//                                   o molde do recorte; as cores servem de reserva)
// O caminho de volta é ferramentas/repintar_pecas.py.
// ============================================================================
import * as F from '../data/index.js';
import { configurarArte, arteDe, resolucaoArte } from '../src/engine/arte-veiculo.js';
import { veiculoParado } from '../src/game/figuras.js';
import '../src/engine/arte-tita-novo.js';           // registra os desenhos especiais (como o jogo faz)

const LARGURA = 5120, ALTURA = 2880;   // folha 16:9 (v0.14.4: maior, mais detalhe para a repintura)
const FUNDO = '#FF00FF';
const PPM_JOGO = 63;                    // pixels por metro do jogo (data/ajustes.js, camera.pixelsPorMetro)
const AUMENTO = 6;                      // tenta 6x o tamanho de jogo; diminui até caber
const VAO = 90, MARGEM = 90;            // espaço entre as peças e até a borda (pixels)
const PPM_REFERENCIA = 230;             // tamanho do veículo montado no canto da folha
const PPM_MONTADO = 520;                // tamanho do veículo montado na imagem só dele

const estado = document.getElementById('estado');
const dizer = (t) => { estado.textContent = t; };
const params = new URLSearchParams(location.search);
const id = params.get('veiculo') || 'tita';

function recortarAlfa(c) {
  const g = c.getContext('2d'), d = g.getImageData(0, 0, c.width, c.height).data;
  let x0 = c.width, y0 = c.height, x1 = -1, y1 = -1;
  for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) if (d[(y * c.width + x) * 4 + 3] > 8) {
    if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
  }
  const o = document.createElement('canvas'); o.width = x1 - x0 + 1; o.height = y1 - y0 + 1;
  o.getContext('2d').drawImage(c, -x0, -y0);
  return o;
}

// Veículo montado e parado (referência de encaixe).
function referencia(ficha, arte, ppmRef = PPM_REFERENCIA) {
  const c = document.createElement('canvas'); c.width = 6 * ppmRef; c.height = 7 * ppmRef;
  const g = c.getContext('2d'), v = veiculoParado(ficha);
  v.dados = {}; v.anim.piscar = 2;
  resolucaoArte(ppmRef);
  g.translate(c.width / 2, c.height - ppmRef); g.scale(ppmRef, -ppmRef);
  g.translate(0, -(ficha.rodas.alturaY - ficha.rodas.raio));
  arte.desenhar(g, v, 0.3, '#ffffff');
  return recortarAlfa(c);
}

// Cada peça em seu próprio canvas (sem vizinhos do atlas) + caixa em metros.
function pecas(arte, ppm) {
  configurarArte({ visuais: F.visuais, estilo: F.estilo, equipeJogador: 0, ppm, escala: 1 });
  const S = arte.S || 1, R = ppm * S;
  return arte.pecasParaRepintar().map(([nome, p]) => {
    const c = document.createElement('canvas'); c.width = p.w; c.height = p.h;
    c.getContext('2d').drawImage(p.canvas, p.x, p.y, p.w, p.h, 0, 0, p.w, p.h);
    return { nome, c, metros: { x0: -p.ox / R, y0: (p.oy - p.h) / R, x1: (p.w - p.ox) / R, y1: p.oy / R } };
  });
}

// Prateleiras da esquerda para a direita; a referência ocupa o canto de baixo à direita.
function arrumar(lista, ref) {
  const rx = LARGURA - MARGEM - ref.width, ry = ALTURA - MARGEM - ref.height;
  const ordem = [...lista].sort((a, b) => b.c.height - a.c.height);
  let x = MARGEM, y = MARGEM, alt = 0;
  for (const p of ordem) {
    const limite = (yy, hh) => (yy + hh > ry - VAO ? rx - VAO : LARGURA - MARGEM);
    if (x + p.c.width > limite(y, Math.max(alt, p.c.height))) { x = MARGEM; y += alt + VAO; alt = 0; }
    if (x + p.c.width > limite(y, p.c.height) || y + p.c.height > ALTURA - MARGEM) return false;
    p.lugar = [x, y, p.c.width, p.c.height];
    x += p.c.width + VAO; alt = Math.max(alt, p.c.height);
  }
  return { x: rx, y: ry };
}

async function enviar(nome, corpo) {
  try { const r = await fetch('/salvar?nome=' + encodeURIComponent(nome), { method: 'POST', body: corpo }); return r.ok; } catch (e) { return false; }
}

async function principal() {
  const ficha = F.veiculos[id];
  if (!ficha) { dizer('Veículo não existe: ' + id); return; }
  configurarArte({ visuais: F.visuais, estilo: F.estilo, equipeJogador: 0, ppm: PPM_JOGO, escala: 1 });
  const arte = arteDe(ficha, 0);
  if (!arte.pecasParaRepintar) { dizer('Este veículo não tem a lista de peças para repintar (pecasParaRepintar no motor).'); return; }
  const ref = referencia(ficha, arte);
  const montado = referencia(ficha, arte, PPM_MONTADO);
  // tenta ~4x o tamanho de jogo; se não couber, diminui um pouco
  let lista = null, lugarRef = null, ppm = PPM_JOGO * AUMENTO;
  for (let k = 0; k < 12 && !lugarRef; k++, ppm *= 0.92) { lista = pecas(arte, ppm); lugarRef = arrumar(lista, ref); }
  if (!lugarRef) { dizer('As peças não couberam na folha.'); return; }
  const folha = document.getElementById('folha'); folha.width = LARGURA; folha.height = ALTURA;
  const g = folha.getContext('2d');
  g.fillStyle = FUNDO; g.fillRect(0, 0, LARGURA, ALTURA);
  for (const p of lista) g.drawImage(p.c, p.lugar[0], p.lugar[1]);
  g.drawImage(ref, lugarRef.x, lugarRef.y);
  const mapa = {
    veiculo: id, design: arte.design || null, largura: LARGURA, altura: ALTURA, fundo: FUNDO,
    pixelsPorMetro: +(ppm * (arte.S || 1)).toFixed(3), aumento: +(ppm / PPM_JOGO).toFixed(3),
    referencia: [lugarRef.x, lugarRef.y, ref.width, ref.height],
    pecas: Object.fromEntries(lista.map((p) => [p.nome, {
      caixa: p.lugar,
      metros: Object.fromEntries(Object.entries(p.metros).map(([k, v]) => [k, +v.toFixed(4)])),
      mascara: p.c.toDataURL('image/png')
    }]))
  };
  resolucaoArte(PPM_JOGO);
  const png = await new Promise((r) => folha.toBlob(r, 'image/png'));
  const json = JSON.stringify(mapa, null, 1);
  const base = id + '-folha-para-repintar';
  const m = document.createElement('canvas'); m.width = montado.width + 2 * MARGEM; m.height = montado.height + 2 * MARGEM;
  const gm = m.getContext('2d'); gm.fillStyle = FUNDO; gm.fillRect(0, 0, m.width, m.height); gm.drawImage(montado, MARGEM, MARGEM);
  const pngMontado = await new Promise((r) => m.toBlob(r, 'image/png'));
  const nomeMontado = id + '-montado-referencia.png';
  const ok = (await enviar(base + '.png', png)) && (await enviar(base + '.json', json)) && (await enviar(nomeMontado, pngMontado));
  // sem o script (ou se falhar): links para baixar
  const links = document.getElementById('links');
  for (const [nome, blob] of [[base + '.png', png], [base + '.json', new Blob([json], { type: 'application/json' })], [nomeMontado, pngMontado]]) {
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nome; a.textContent = 'Baixar ' + nome; links.appendChild(a);
  }
  dizer(ok ? `Pronto: ${lista.length} peças (${mapa.aumento}x o tamanho de jogo) gravadas em imagens/pecas/${base}.png e .json, e ${nomeMontado}. Pode fechar esta aba.`
    : `Folha pronta (${lista.length} peças), mas o script não recebeu: baixe os três arquivos abaixo e ponha em imagens/pecas/.`);
  window.exportacao = { ok, pecas: lista.length, aumento: mapa.aumento };
}

principal().catch((e) => { dizer('Erro: ' + e.message); console.error(e); window.exportacao = { erro: e.message }; });
