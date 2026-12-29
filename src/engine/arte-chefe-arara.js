// Liga o boneco da Arara-robô (arte-arara.js) ao resto do jogo como "arte" de chefe: imagens, preparo e memória.
import { registrarDesenho } from './arte-veiculo.js';
import { imagem, soltarImagens } from './imagens.js';
import { desenharArara, imagensDaArara, prepararArara, bocaDoBico, mirarBico, bombaNaGarra } from './arte-arara.js';

// Virando, os pontos (boca, garra) passam pelo meio do corpo; o desenho mostra ela de frente (arte-arara.js).
const ladoDe = (c) => (Math.abs(c.lado) < 0.12 ? 0.12 * (c.direcao || 1) : c.lado);
const INCLINA = 0.3;
const MIRA = { bico: 1, cabeca: 0, giro: 0 };
class ArteArara {
  constructor(ficha) {
    this.escala = ficha.visual.escala;
    this.vis = { detalhes: {} };
    this.escape = { x: -3, y: -1.1 };   // fumaça da apresentação: sai da turbina
    this.img = true;                    // tem imagem para esperar (preaquecer.js)
  }
  get pronto() { return imagensDaArara.every((u) => imagem(u).pronta); }
  pedirImagem() { return { pronta: imagensDaArara.map(imagem).every((r) => r.pronta || r.erro) }; }
  preaquecer(ctx) { prepararArara(ctx); }
  esquecerGraficos(soltar) { if (soltar) soltarImagens(imagensDaArara); }
  telas() { return []; }               // só imagens: nenhuma tela guardada para a placa de vídeo perder
  pecasDoVeiculo() { return []; }       // na explosão final voam as penas (src/game/arara.js)
  // Ponta do canhão do bico no mundo e a direção do cano (radianos, y para cima): o tiro sai SEMPRE daqui.
  boca(c, saida) {
    const e = this.escala, l = ladoDe(c); c.pose.giro = c.angulo;
    const b = bocaDoBico(c.pose, saida), x = b.x, y = b.y, a = b.ang;
    saida.x = c.x - l * e * x; saida.y = c.y - (c.pose.sobe || 0) * e - e * y; saida.angulo = Math.atan2(-Math.sin(a), -l * Math.cos(a));
    return saida;
  }
  // Quanto a cabeça precisa virar para o cano (já aberto) apontar para "ang" no mundo.
  cabecaPara(c, ang) { MIRA.bico = 1; MIRA.giro = c.angulo; mirarBico(MIRA, Math.atan2(-Math.sin(ang), -(c.direcao || 1) * Math.cos(ang)), 0.75); return MIRA.cabeca; }
  // Meio da bomba que está na garra e a inclinação dela: ao soltar, ela sai dali, sem pulo.
  garra(c, saida) {
    const e = this.escala, l = ladoDe(c); c.pose.giro = c.angulo; bombaNaGarra(c.pose, saida);
    const x = saida.x, y = saida.y; saida.x = c.x - l * e * x; saida.y = c.y - (c.pose.sobe || 0) * e - e * y; saida.lado = Math.sign(l);
    return saida;
  }
  desenhar(ctx, c) {
    const e = this.escala, k = 1 - Math.abs(c.lado);
    c.pose.lado = c.lado; c.pose.giro = c.angulo; c.pose.clarao = c.piscar > 0 ? 0.25 : 0;
    ctx.save(); ctx.translate(c.x, c.y - (c.pose.sobe || 0) * e);
    ctx.rotate(-c.direcao * INCLINA * k * (2 - k));       // na virada, passa de frente e deita para dentro da curva
    ctx.scale((c.lado < 0 || (!c.lado && c.direcao < 0) ? 1 : -1) * e, -e);
    desenharArara(ctx, c.pose);
    ctx.restore();
  }
}
registrarDesenho('arara', (ficha) => new ArteArara(ficha));
