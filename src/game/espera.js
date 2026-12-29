// ============================================================================
// ESPERA DAS TELAS (v0.40.0) — numa rede lenta, quem aperta logo chegava à tela seguinte com o cartão do
// tanque vazio ou o mapa em branco. Agora a tela só abre com as imagens dela no lugar; enquanto isso
// aparece "Carregando… 40%". Com tudo já baixado (o normal), abre na hora, como sempre.
// ============================================================================
import { imagem } from '../engine/imagens.js';
import { roboChegou } from '../engine/robo.js';
import { imagensDaMontagem } from '../engine/arte-netuno.js';
import { arteDe } from '../engine/arte-veiculo.js';
import { imagemVitrine } from './figuras.js';
import { montar } from './equipar.js';
import { titaChegou } from '../engine/tita-figuras.js';
import { ppmTita } from '../engine/arte-tita-3d.js';

// O que cada tela precisa (pedir já começa a baixar): lista de { pronta, erro }.
export function imagensDaTela(p, tela) {
  const T = p.hud.telas, id = p.tanqueEscolhido(), l = [p.guia.retrato()], hangar = () => T.fonteFundo({ hangar: true });
  if (tela === 'fases') { if (!T.mapaPronto) for (const q of T.pinturasMapa(p)) l.push(imagem(q.arquivo)); return l; }
  l.push(hangar(), imagemVitrine(p, 'drone'), { get pronta() { return roboChegou().pronta; }, erro: false });
  if (p.f.veiculos[id].voo) { for (const u of imagensDaMontagem(montar(p.f, p.progresso, id).ficha.visual.montagem)) l.push(imagem(u)); return l; }
  const v = p.f.veiculos[id].visual, a = v.evolucao ? arteDe(montar(p.f, p.progresso, id).ficha, 0) : null;
  if (a && a.outra) { a.outra(); l.push({ get pronta() { return !!a.outra(); }, erro: false, urls: [v.pintado.arquivo, v.evolucao.arquivo] }); } else l.push(imagemVitrine(p, id));
  if (v.robo3d) { const M = montar(p.f, p.progresso, id).ficha.visual.montagem; l.push({ get pronta() { return titaChegou(M, ppmTita(v.robo.escala)); }, erro: false }); }
  return l.filter(Boolean);
}

// Endereços das imagens de uma lista dessas (a arte montada do tanque diz os dela em "urls").
export const urlsDaTela = (l) => l.flatMap((r) => r.urls || (r.url ? [r.url] : []));

export class Espera {
  constructor(p, tela, fn) { this.p = p; this.tela = tela; this.fn = fn; this.t = 0; }
  // Fração já pronta (0 a 1).
  quanto() { const l = imagensDaTela(this.p, this.tela); return l.filter((r) => r.pronta || r.erro).length / l.length; }
  // Um passo; true = acabou (ou passou do limite: abre assim mesmo).
  passo(dt) { this.t += dt; return this.quanto() >= 1 || this.t > this.p.f.ajustes.preparo.esperaImagens; }
  get visivel() { return this.t > this.p.f.ajustes.preparo.aviso; }
  texto() { return this.p.f.textos.cenaCarregando + ' ' + Math.floor(this.quanto() * 100) + '%'; }
}
