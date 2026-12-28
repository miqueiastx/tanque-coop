// ============================================================================
// MENUS COM O DEDO (v0.40.0) — cada tela anota onde ficam os botões dela enquanto se desenha
// (Interface.zona, em src/engine/ui/componentes.js); aqui o toque vira a escolha:
//   1º toque: seleciona (muda o foco). Tocou no que já está selecionado: o mesmo que A.
//   Setas, abas e Voltar valem na hora. Arrastar: controles de volume, mapa e páginas da garagem.
// Zona pequena é aumentada até "minimo" px CSS; perto de duas, vale a mais próxima do dedo.
// ============================================================================
import { toque, pxPorCss } from '../engine/toque.js';
import { ESTADOS_MENU } from './menus.js';

const COM_ZONAS = ['titulo', 'inicio', 'pausa', 'fim', 'vitoria', 'cena', 'apresentacao', ...ESTADOS_MENU];
// Distância do ponto ao retângulo (0 = dentro), contando a zona com pelo menos "lado" de largura e altura.
export function distancia(z, x, y, lado) {
  const fx = Math.max(0, (lado - z.w) / 2), fy = Math.max(0, (lado - z.h) / 2);
  const dx = Math.max(z.x - x, 0, x - z.x - z.w), dy = Math.max(z.y - y, 0, y - z.y - z.h);
  return dx > fx || dy > fy ? Infinity : Math.hypot(dx, dy);
}

export class ToqueMenus {
  constructor(p) { this.p = p; this.dedo = null; }
  vale() { return toque.botoes && COM_ZONAS.includes(this.p.estado); }
  achar(x, y) {
    const l = this.p.hud.telas.ui.zonas, lado = this.p.f.toque.partida.minimo * pxPorCss();
    let m = null, dm = Infinity;
    for (const z of l) { const d = distancia(z, x, y, lado); if (d < Infinity && d <= dm) { dm = d; m = z; } }   // empate: a desenhada por último (por cima)
    return m;
  }
  apertar(acao) { toque.pulsar(this.p.f.controles.botoes[acao][0]); }

  comecou(id, x, y) {
    if (this.dedo) return;
    const z = this.achar(x, y);
    this.dedo = { id, x0: x, y0: y, x, y, z, estado: this.p.estado };
    if (z && z.arrastar) this.deslizar(z, x);
  }
  moveu(id, x, y) {
    const d = this.dedo, T = this.p.hud.telas;
    if (!d || d.id !== id) return;
    const dx = x - d.x;
    d.x = x; d.y = y;
    if (Math.hypot(x - d.x0, y - d.y0) > this.p.f.toque.partida.mira.arrastar * pxPorCss()) d.arrastou = true;
    if (!d.arrastou || d.estado !== this.p.estado) return;
    if (d.z && d.z.arrastar) this.deslizar(d.z, x);
    else if (this.p.estado === 'fases') T.arrastarMapa(this.p, -dx);
    else if (this.p.estado === 'garagem' && this.p.menus.garagem.modo === 'robo') this.p.menus.garagem.oficinaRobo.puxar(dx);   // gira o robô (v0.42.0)
    else if (this.p.estado === 'garagem' && this.p.menus.garagem.oficina.puxar) this.p.menus.garagem.oficina.puxar(dx);   // e o Titã (v0.46.0)
  }
  acabou(id, cancelado) {
    const d = this.dedo, p = this.p;
    if (!d || d.id !== id) return;
    this.dedo = null;
    if (d.arrastou && p.estado === 'garagem') p.menus.garagem.oficinaRobo.largar();
    if (cancelado || d.estado !== p.estado || (d.z && d.z.arrastar)) return;
    if (!d.arrastou) { this.tocar(d.x, d.y); return; }
    // garagem: arrastar para o lado troca de página
    const dx = d.x - d.x0;
    if (p.estado === 'garagem' && p.menus.garagem.modo === 'pagina' && !p.menus.garagem.oficina.puxar && Math.abs(dx) > 70 * pxPorCss() && Math.abs(dx) > 2 * Math.abs(d.y - d.y0)) this.apertar(dx < 0 ? 'habilidadeRb' : 'habilidadeLb');
  }
  deslizar(z, x) { if (z.arrastar(Math.max(0, Math.min(1, (x - z.x) / z.w)))) this.p.sons.interface('menuNavegar'); }

  tocar(x, y) {
    const p = this.p, z = this.achar(x, y);
    p.guia.tocou();
    if (z) {
      if (z.foco === false) { z.escolher(); p.sons.interface('menuNavegar'); } else if (z.fazer) z.fazer(); else this.apertar(z.acao || 'confirmar');
      return;
    }
    // garagem nova e oficina do robô: partes do tanque, do robô e peças da bancada (mesma leitura do mouse)
    if (p.estado === 'garagem') p.menus.garagem.oficina.mouse = { x, y, clique: true, toque: true };
  }
}
