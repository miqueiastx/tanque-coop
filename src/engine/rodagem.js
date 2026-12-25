// ============================================================================
// RODAGEM (motor, v0.22.0) — guarda rodas e esteira de UM veículo já montadas num canvas pequeno.
// Por quê: são de 8 a 18 desenhos por veículo, a cada quadro, mesmo com ele parado. Com a camada
// pronta o quadro faz UMA cópia; ela só é refeita quando o veículo andou (ou a suspensão mexeu), e
// no máximo a cada "intervalo" segundos (data/ajustes.js -> graficos.rodagem): a posição do veículo
// continua sendo atualizada em todo quadro, só o giro das rodas espera.
//   precisa(chave, tempo, anda, altura)   verdadeiro se é hora de refazer (chave = visual atual)
//   abrir(w, h)                           contexto limpo, com w x h px
// ============================================================================
let INTERVALO = 0.03;
export function configurarRodagem(segundos) { INTERVALO = segundos; }

const ANDOU = 0.008, MEXEU = 0.012;   // m: menos que isto não aparece na tela

export class Rodagem {
  constructor() { this.canvas = null; this.chave = null; this.t = 0; this.anda = 0; this.altura = 0; }
  esquecer() { this.canvas = null; this.chave = null; }

  precisa(chave, tempo, anda, altura) {
    if (this.canvas && chave === this.chave) {
      if (Math.abs(anda - this.anda) < ANDOU && Math.abs(altura - this.altura) < MEXEU) return false;
      const dt = tempo - this.t;
      if (dt >= 0 && dt < INTERVALO) return false;
    }
    if (chave !== this.chave) this.canvas = null;   // resolução nova ou imagem perdida: canvas novo, nunca o antigo
    this.chave = chave; this.t = tempo; this.anda = anda; this.altura = altura;
    return true;
  }

  abrir(w, h) {
    let c = this.canvas;
    if (!c) c = this.canvas = document.createElement('canvas');
    if (c.width !== w || c.height !== h) { c.width = w; c.height = h; return c.getContext('2d'); }
    const g = c.getContext('2d');
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, w, h);
    return g;
  }
}
