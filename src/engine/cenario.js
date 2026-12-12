// Desenho do cenário: céu, sol (opcional), morros de fundo (paralaxe), chão e
// clima (opcional: neve caindo ou poeira passando). Tudo vem da ficha do mapa.
import { criarAleatorio } from './matematica.js';

export class Cenario {
  constructor(mapa, terreno, tela) {
    this.mapa = mapa;
    this.terreno = terreno;
    this.tela = tela;
    // Partículas do clima: posições fixas numa "faixa" que se repete (sem alocar por quadro).
    const c = mapa.clima;
    this.flocos = [];
    if (c) {
      const rnd = criarAleatorio(mapa.terreno.semente + 99);
      for (let i = 0; i < c.quantidade; i++) this.flocos.push({ x: rnd() * tela.W, y: rnd() * tela.H, k: 0.6 + rnd() * 0.8, fase: rnd() * 6.28 });
    }
    const ctx = tela.ctx;
    // Gradiente criado uma vez só (desenhado em coordenadas de tela).
    this.gradCeu = ctx.createLinearGradient(0, 0, 0, tela.H);
    this.gradCeu.addColorStop(0, mapa.cores.ceuTopo);
    this.gradCeu.addColorStop(1, mapa.cores.ceuBase);
  }

  desenharFundo(ctx, camera) {
    const tela = this.tela;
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

  // Clima por cima de tudo (coordenadas de tela). "tempo" em segundos; a câmera
  // dá um leve deslocamento para parecer que as partículas estão no mundo.
  desenharClima(ctx, camera, tempo) {
    const c = this.mapa.clima;
    if (!c) return;
    const W = this.tela.W, H = this.tela.H;
    ctx.fillStyle = c.cor;
    const desl = camera.x * camera.ppm * 0.6;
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

  // Chamado já em coordenadas de mundo.
  desenharChao(ctx, camera) {
    const t = this.terreno;
    const a = t.amostras;
    const x0 = camera.x - camera.meiaLargura - 2;
    const x1 = camera.x + camera.meiaLargura + 2;
    const fundo = camera.y - camera.meiaAltura - 5;
    let i0 = Math.max(0, Math.floor(x0 / t.passo));
    let i1 = Math.min(a.length - 1, Math.ceil(x1 / t.passo));
    const c = this.mapa.cores;

    ctx.beginPath();
    ctx.moveTo(i0 * t.passo, fundo);
    for (let i = i0; i <= i1; i++) ctx.lineTo(i * t.passo, a[i]);
    ctx.lineTo(i1 * t.passo, fundo);
    ctx.closePath();
    ctx.fillStyle = c.chao;
    ctx.fill();
    // Fora das pontas do mapa: chão "infinito" na altura da borda.
    if (x0 < 0) ctx.fillRect(x0, fundo, -x0, a[0] - fundo);
    const fim = (a.length - 1) * t.passo;
    if (x1 > fim) ctx.fillRect(fim, fundo, x1 - fim, a[a.length - 1] - fundo);

    ctx.beginPath();
    ctx.moveTo(i0 * t.passo, a[i0]);
    for (let i = i0 + 1; i <= i1; i++) ctx.lineTo(i * t.passo, a[i]);
    ctx.strokeStyle = c.chaoBorda;
    ctx.lineWidth = c.larguraBorda;
    ctx.lineJoin = 'round';
    ctx.stroke();
  }
}
