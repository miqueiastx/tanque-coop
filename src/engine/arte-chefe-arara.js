// Liga o boneco da Arara-robô (arte-arara.js) ao resto do jogo como "arte" de chefe: imagens, preparo e memória.
import { registrarDesenho } from './arte-veiculo.js';
import { imagem, soltarImagens } from './imagens.js';
import { desenharArara, imagensDaArara, prepararArara, soltarArara, telasDaArara } from './arte-arara.js';

class ArteArara {
  constructor(ficha) {
    this.escala = ficha.visual.escala;
    this.vis = { detalhes: {} };
    this.escape = { x: -1.2, y: -1 };   // fumaça da apresentação: sai da turbina
    this.img = true;                    // tem imagem para esperar (preaquecer.js)
  }
  get pronto() { return imagensDaArara.every((u) => imagem(u).pronta); }
  pedirImagem() { return { pronta: imagensDaArara.map(imagem).every((r) => r.pronta || r.erro) }; }
  preaquecer() { prepararArara(); }
  esquecerGraficos(soltar) { soltarArara(); if (soltar) soltarImagens(imagensDaArara); }
  telas() { return telasDaArara(); }
  pecasDoVeiculo() { return []; }       // na explosão final voam as penas (src/game/arara.js)
  desenhar(ctx, c) {
    const e = this.escala, l = Math.abs(c.lado) < 0.12 ? 0.12 * (c.direcao || 1) : c.lado;   // virando: nunca some de todo
    c.pose.giro = c.angulo; c.pose.clarao = c.piscar > 0 ? 0.45 : 0;
    ctx.save(); ctx.translate(c.x, c.y - (c.pose.sobe || 0) * e); ctx.scale(-l * e, -e);
    desenharArara(ctx, c.pose);
    ctx.restore();
  }
}
registrarDesenho('arara', (ficha) => new ArteArara(ficha));
