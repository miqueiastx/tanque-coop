// Desenho do cenário: céu, morros de fundo (paralaxe) e chão. Cores vêm da ficha do mapa.
export class Cenario {
  constructor(mapa, terreno, tela) {
    this.mapa = mapa;
    this.terreno = terreno;
    this.tela = tela;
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
