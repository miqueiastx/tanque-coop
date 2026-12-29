// ============================================================================
// ÍCONES desenhados por código (selos dos botões de habilidade no HUD e
// melhorias da garagem). Uma cor só (a do contorno do estilo), formas cheias
// e grossas para ler de longe. s = meio tamanho do ícone, em pixels.
// Os nomes aceitos (ICONES) são os que as fichas podem usar em "icone".
// ============================================================================
export const ICONES = ['foguete', 'chama', 'helice', 'escudo', 'chave', 'raio', 'mina', 'investida', 'leque',
  'bombardeiro', 'jatos', 'vida', 'dano', 'velocidade', 'recarga', 'energia',
  // v0.11.0: módulos da garagem
  'casca', 'polvora', 'cruz', 'ima', 'esteira', 'bico', 'ampulheta', 'relogio',
  // v0.11.2: ativos novos
  'chiclete', 'mola', 'guardachuva', 'estalinho', 'bexiga',
  // v0.12.0: drones Coruja e Abelha
  'olho', 'abelha',
  // v0.37.0: Vaga-lume
  'apagao',
  // v0.13.0: Robô Titã (Soco-Foguete, Pulo a Jato, Chuva de Mísseis)
  'soco', 'jato', 'chuva', 'salva',   // salva: v0.28.0
  'mergulho', 'cabine'];   // Netuno: o mergulho (v0.54.0) e a Cabine de vidro (v0.57.0)

function estrela(ctx, x, y, r1, r2, n) {
  ctx.beginPath();
  for (let i = 0; i < n * 2; i++) {
    const a = -Math.PI / 2 + i * Math.PI / n, r = i % 2 ? r2 : r1;
    const px = x + Math.cos(a) * r, py = y + Math.sin(a) * r;
    if (i) ctx.lineTo(px, py); else ctx.moveTo(px, py);
  }
  ctx.closePath();
}

// Avião visto de lado (bico para a direita), cheio.
function aviao(ctx, x, y, s, asaDelta) {
  ctx.beginPath();
  ctx.moveTo(x + s, y);
  ctx.quadraticCurveTo(x + s * 0.7, y - s * 0.22, x + s * 0.2, y - s * 0.2);
  ctx.lineTo(x - s * 0.7, y - s * 0.16);
  ctx.lineTo(x - s * 0.95, y - s * 0.6);
  ctx.lineTo(x - s * 1.1, y - s * 0.6);
  ctx.lineTo(x - s * 1.0, y + s * 0.12);
  ctx.lineTo(x + s * 0.2, y + s * 0.18);
  ctx.quadraticCurveTo(x + s * 0.7, y + s * 0.18, x + s, y);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  if (asaDelta) { ctx.moveTo(x + s * 0.25, y); ctx.lineTo(x - s * 0.55, y + s * 0.55); ctx.lineTo(x - s * 0.6, y); }
  else { ctx.moveTo(x + s * 0.15, y); ctx.lineTo(x - s * 0.35, y + s * 0.5); ctx.lineTo(x - s * 0.55, y + s * 0.5); ctx.lineTo(x - s * 0.3, y); }
  ctx.closePath();
  ctx.fill();
}

export function desenharIcone(ctx, nome, x, y, s, cor) {
  ctx.fillStyle = cor; ctx.strokeStyle = cor; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  ctx.beginPath();
  switch (nome) {
    case 'cabine':   // redoma com brilho
      ctx.beginPath(); ctx.moveTo(x - s * 0.95, y + s * 0.42); ctx.quadraticCurveTo(x - s * 0.7, y - s * 0.85, x + s * 0.1, y - s * 0.85); ctx.quadraticCurveTo(x + s * 0.75, y - s * 0.7, x + s * 0.95, y + s * 0.42); ctx.closePath();
      ctx.lineWidth = s * 0.24; ctx.lineJoin = 'round'; ctx.strokeStyle = ctx.fillStyle; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x - s * 0.45, y + s * 0.12); ctx.lineTo(x - s * 0.1, y - s * 0.45); ctx.moveTo(x + s * 0.1, y + s * 0.12); ctx.lineTo(x + s * 0.32, y - s * 0.25); ctx.stroke();
      ctx.fillRect(x - s, y + s * 0.62, s * 2, s * 0.28); ctx.beginPath();
      break;
    case 'mergulho':   // seta para baixo entrando na água
      ctx.beginPath(); ctx.moveTo(x - s * 0.22, y - s); ctx.lineTo(x + s * 0.22, y - s); ctx.lineTo(x + s * 0.22, y - s * 0.3); ctx.lineTo(x + s * 0.6, y - s * 0.3);
      ctx.lineTo(x, y + s * 0.42); ctx.lineTo(x - s * 0.6, y - s * 0.3); ctx.lineTo(x - s * 0.22, y - s * 0.3); ctx.closePath(); ctx.fill();
      ctx.lineWidth = s * 0.2; ctx.lineCap = 'round'; ctx.strokeStyle = ctx.fillStyle;
      ctx.beginPath(); ctx.moveTo(x - s, y + s * 0.72); for (let i = 0; i < 4; i++) ctx.quadraticCurveTo(x - s + s * 0.5 * (i + 0.5), y + s * (i % 2 ? 1.02 : 0.42), x - s + s * 0.5 * (i + 1), y + s * 0.72); ctx.stroke();
      break;
    case 'foguete':
      ctx.save(); ctx.translate(x, y); ctx.rotate(-Math.PI / 4);
      ctx.moveTo(s, 0); ctx.lineTo(s * 0.3, -s * 0.38); ctx.lineTo(-s * 0.6, -s * 0.38); ctx.lineTo(-s, -s * 0.7);
      ctx.lineTo(-s * 0.85, 0); ctx.lineTo(-s, s * 0.7); ctx.lineTo(-s * 0.6, s * 0.38); ctx.lineTo(s * 0.3, s * 0.38);
      ctx.closePath(); ctx.fill(); ctx.restore();
      break;
    case 'chama':
      // v0.11.0: chama de três línguas (a de uma ponta só parecia uma gota)
      ctx.moveTo(x, y + s);
      ctx.quadraticCurveTo(x + s * 0.9, y + s, x + s * 0.8, y + s * 0.3);
      ctx.quadraticCurveTo(x + s * 0.85, y - s * 0.1, x + s * 0.6, y - s * 0.5);
      ctx.quadraticCurveTo(x + s * 0.45, y - s * 0.2, x + s * 0.3, y - s * 0.05);
      ctx.quadraticCurveTo(x + s * 0.45, y - s * 0.6, x + s * 0.05, y - s * 1.08);
      ctx.quadraticCurveTo(x - s * 0.25, y - s * 0.6, x - s * 0.3, y - s * 0.2);
      ctx.quadraticCurveTo(x - s * 0.4, y - s * 0.3, x - s * 0.62, y - s * 0.58);
      ctx.quadraticCurveTo(x - s * 0.95, y - s * 0.05, x - s * 0.8, y + s * 0.35);
      ctx.quadraticCurveTo(x - s * 0.8, y + s, x, y + s); ctx.fill();
      break;
    case 'helice':
      ctx.lineWidth = s * 0.32;
      ctx.moveTo(x - s, y - s * 0.45); ctx.lineTo(x + s, y - s * 0.45);
      ctx.moveTo(x, y - s * 0.45); ctx.lineTo(x, y); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(x, y + s * 0.35, s * 0.62, s * 0.45, 0, 0, Math.PI * 2); ctx.fill();
      break;
    case 'escudo':
      ctx.moveTo(x, y - s); ctx.lineTo(x + s * 0.85, y - s * 0.6); ctx.quadraticCurveTo(x + s * 0.8, y + s * 0.6, x, y + s);
      ctx.quadraticCurveTo(x - s * 0.8, y + s * 0.6, x - s * 0.85, y - s * 0.6); ctx.closePath(); ctx.fill();
      break;
    case 'chave':
      ctx.lineWidth = s * 0.38;
      ctx.moveTo(x - s * 0.55, y + s * 0.55); ctx.lineTo(x + s * 0.3, y - s * 0.3); ctx.stroke();
      ctx.beginPath(); ctx.arc(x + s * 0.45, y - s * 0.45, s * 0.48, Math.PI * 0.95, Math.PI * 2.55); ctx.lineWidth = s * 0.3; ctx.stroke();
      break;
    case 'raio':
      ctx.moveTo(x + s * 0.2, y - s); ctx.lineTo(x - s * 0.6, y + s * 0.15); ctx.lineTo(x - s * 0.05, y + s * 0.15);
      ctx.lineTo(x - s * 0.25, y + s); ctx.lineTo(x + s * 0.6, y - s * 0.2); ctx.lineTo(x + s * 0.05, y - s * 0.2);
      ctx.closePath(); ctx.fill();
      break;
    case 'mina':
      // cúpula com pinos em cima, base larga
      ctx.arc(x, y + s * 0.35, s * 0.72, Math.PI, 0); ctx.closePath(); ctx.fill();
      ctx.fillRect(x - s * 0.95, y + s * 0.35, s * 1.9, s * 0.3);
      ctx.lineWidth = s * 0.22;
      ctx.beginPath();
      ctx.moveTo(x, y - s * 0.35); ctx.lineTo(x, y - s * 0.8);
      ctx.moveTo(x - s * 0.5, y - s * 0.1); ctx.lineTo(x - s * 0.8, y - s * 0.45);
      ctx.moveTo(x + s * 0.5, y - s * 0.1); ctx.lineTo(x + s * 0.8, y - s * 0.45);
      ctx.stroke();
      break;
    case 'investida':
      // aríete em cunha com riscos de velocidade atrás
      ctx.moveTo(x + s, y); ctx.lineTo(x + s * 0.05, y - s * 0.75); ctx.lineTo(x + s * 0.05, y + s * 0.75); ctx.closePath(); ctx.fill();
      ctx.lineWidth = s * 0.24;
      ctx.beginPath();
      ctx.moveTo(x - s * 0.15, y - s * 0.45); ctx.lineTo(x - s * 0.85, y - s * 0.45);
      ctx.moveTo(x - s * 0.15, y); ctx.lineTo(x - s * 1.0, y);
      ctx.moveTo(x - s * 0.15, y + s * 0.45); ctx.lineTo(x - s * 0.85, y + s * 0.45);
      ctx.stroke();
      break;
    case 'leque':
      // três foguetinhos saindo em leque de um ponto embaixo à esquerda
      for (let i = -1; i <= 1; i++) {
        const a = -Math.PI / 4 + i * 0.5, c = Math.cos(a), sn = Math.sin(a);
        const bx = x - s * 0.75, by = y + s * 0.75;
        ctx.lineWidth = s * 0.16;
        ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx + c * s * 0.9, by + sn * s * 0.9); ctx.stroke();
        ctx.save(); ctx.translate(bx + c * s * 1.25, by + sn * s * 1.25); ctx.rotate(a);
        ctx.beginPath(); ctx.moveTo(s * 0.4, 0); ctx.lineTo(-s * 0.3, -s * 0.2); ctx.lineTo(-s * 0.3, s * 0.2); ctx.closePath(); ctx.fill();
        ctx.restore();
      }
      break;
    case 'bombardeiro':
      aviao(ctx, x, y - s * 0.3, s, false);
      ctx.beginPath(); ctx.ellipse(x - s * 0.1, y + s * 0.6, s * 0.18, s * 0.3, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(x + s * 0.45, y + s * 0.75, s * 0.15, s * 0.25, 0, 0, Math.PI * 2); ctx.fill();
      break;
    case 'jatos':
      aviao(ctx, x + s * 0.15, y - s * 0.45, s * 0.75, true);
      aviao(ctx, x - s * 0.2, y + s * 0.45, s * 0.75, true);
      break;
    case 'vida':
      // coração
      ctx.moveTo(x, y + s * 0.85);
      ctx.bezierCurveTo(x - s * 1.2, y, x - s * 0.7, y - s * 1.0, x, y - s * 0.4);
      ctx.bezierCurveTo(x + s * 0.7, y - s * 1.0, x + s * 1.2, y, x, y + s * 0.85);
      ctx.fill();
      break;
    case 'dano':
      estrela(ctx, x, y, s, s * 0.45, 7); ctx.fill();
      break;
    case 'velocidade':
      // dois chevrons
      ctx.lineWidth = s * 0.34;
      ctx.moveTo(x - s * 0.8, y - s * 0.7); ctx.lineTo(x - s * 0.1, y); ctx.lineTo(x - s * 0.8, y + s * 0.7);
      ctx.moveTo(x + s * 0.05, y - s * 0.7); ctx.lineTo(x + s * 0.75, y); ctx.lineTo(x + s * 0.05, y + s * 0.7);
      ctx.stroke();
      break;
    case 'recarga':
      // seta circular
      ctx.lineWidth = s * 0.3;
      ctx.arc(x, y, s * 0.68, -Math.PI * 0.35, Math.PI * 1.25); ctx.stroke();
      ctx.beginPath();
      const ax = x + Math.cos(-Math.PI * 0.35) * s * 0.68, ay = y + Math.sin(-Math.PI * 0.35) * s * 0.68;
      ctx.moveTo(ax + s * 0.42, ay + s * 0.05); ctx.lineTo(ax - s * 0.2, ay - s * 0.38); ctx.lineTo(ax - s * 0.12, ay + s * 0.4);
      ctx.closePath(); ctx.fill();
      break;
    case 'energia':
      // bateria em pé
      ctx.fillRect(x - s * 0.22, y - s, s * 0.44, s * 0.2);
      ctx.lineWidth = s * 0.2;
      ctx.strokeRect(x - s * 0.5, y - s * 0.8, s, s * 1.75);
      ctx.fillRect(x - s * 0.32, y - s * 0.05, s * 0.64, s * 0.8);
      break;
    case 'casca': {
      // casco de jabuti: placa do meio cheia e o contorno do casco com as divisões
      const hex = (r, k) => { ctx.beginPath(); for (let i = 0; i < 6; i++) { const a = Math.PI / 6 + i * Math.PI / 3; ctx[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * s * r, y + Math.sin(a) * s * r * k); } ctx.closePath(); };
      ctx.lineWidth = s * 0.2;
      hex(0.88, 0.92); ctx.stroke();
      hex(0.38, 0.9); ctx.fill();
      ctx.beginPath();
      for (let i = 0; i < 6; i++) { const a = Math.PI / 6 + i * Math.PI / 3; ctx.moveTo(x + Math.cos(a) * s * 0.38, y + Math.sin(a) * s * 0.34); ctx.lineTo(x + Math.cos(a) * s * 0.88, y + Math.sin(a) * s * 0.81); }
      ctx.stroke();
      break;
    }
    case 'polvora':
      // bomba redonda com pavio e faísca
      ctx.arc(x - s * 0.15, y + s * 0.2, s * 0.68, 0, Math.PI * 2); ctx.fill();
      ctx.fillRect(x + s * 0.15, y - s * 0.55, s * 0.36, s * 0.3);
      ctx.lineWidth = s * 0.16; ctx.beginPath(); ctx.moveTo(x + s * 0.35, y - s * 0.55); ctx.quadraticCurveTo(x + s * 0.5, y - s * 0.95, x + s * 0.8, y - s * 0.8); ctx.stroke();
      estrela(ctx, x + s * 0.85, y - s * 0.82, s * 0.32, s * 0.12, 5); ctx.fill();
      break;
    case 'cruz':
      ctx.fillRect(x - s * 0.3, y - s * 0.9, s * 0.6, s * 1.8);
      ctx.fillRect(x - s * 0.9, y - s * 0.3, s * 1.8, s * 0.6);
      break;
    case 'ima':
      // ímã em U
      ctx.lineWidth = s * 0.5; ctx.lineCap = 'butt';
      ctx.arc(x, y - s * 0.05, s * 0.6, Math.PI, 0, true); ctx.stroke();
      ctx.fillRect(x - s * 0.85, y - s * 0.95, s * 0.5, s * 0.6); ctx.fillRect(x + s * 0.35, y - s * 0.95, s * 0.5, s * 0.6);
      ctx.lineCap = 'round';
      break;
    case 'esteira':
      // esteira com três rodas
      ctx.lineWidth = s * 0.26;
      ctx.moveTo(x - s * 0.6, y - s * 0.45); ctx.lineTo(x + s * 0.6, y - s * 0.45);
      ctx.arc(x + s * 0.6, y + s * 0.05, s * 0.5, -Math.PI / 2, Math.PI / 2);
      ctx.lineTo(x - s * 0.6, y + s * 0.55);
      ctx.arc(x - s * 0.6, y + s * 0.05, s * 0.5, Math.PI / 2, Math.PI * 1.5); ctx.stroke();
      for (const dx of [-0.6, 0, 0.6]) { ctx.beginPath(); ctx.arc(x + dx * s, y + s * 0.05, s * 0.22, 0, Math.PI * 2); ctx.fill(); }
      break;
    case 'bico':
      // ponta de projétil afiada
      ctx.moveTo(x + s, y); ctx.lineTo(x - s * 0.1, y - s * 0.55); ctx.lineTo(x - s * 0.9, y - s * 0.55);
      ctx.lineTo(x - s * 0.9, y + s * 0.55); ctx.lineTo(x - s * 0.1, y + s * 0.55); ctx.closePath(); ctx.fill();
      break;
    case 'ampulheta':
      ctx.fillRect(x - s * 0.75, y - s, s * 1.5, s * 0.22); ctx.fillRect(x - s * 0.75, y + s * 0.78, s * 1.5, s * 0.22);
      ctx.moveTo(x - s * 0.6, y - s * 0.8); ctx.lineTo(x + s * 0.6, y - s * 0.8); ctx.lineTo(x + s * 0.12, y);
      ctx.lineTo(x + s * 0.6, y + s * 0.8); ctx.lineTo(x - s * 0.6, y + s * 0.8); ctx.lineTo(x - s * 0.12, y); ctx.closePath(); ctx.fill();
      break;
    case 'relogio':
      ctx.lineWidth = s * 0.26;
      ctx.arc(x, y, s * 0.78, 0, Math.PI * 2); ctx.stroke();
      ctx.lineWidth = s * 0.22;
      ctx.beginPath(); ctx.moveTo(x, y - s * 0.5); ctx.lineTo(x, y); ctx.lineTo(x + s * 0.38, y + s * 0.22); ctx.stroke();
      break;
    case 'chiclete':
      // bola de chiclete (bolha grande e uma pequena) com um pingo escorrendo
      ctx.arc(x, y - s * 0.12, s * 0.78, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(x - s * 0.25, y + s * 0.62, s * 0.2, s * 0.36, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(x + s * 0.62, y + s * 0.55, s * 0.32, 0, Math.PI * 2); ctx.fill();
      break;
    case 'soco':
      // punho fechado de lado (nós dos dedos à direita, polegar por cima) e riscos de velocidade
      ctx.moveTo(x - s * 0.25, y - s * 0.5);
      ctx.lineTo(x + s * 0.55, y - s * 0.5);
      for (let k = 0; k < 4; k++) {      // quatro nós dos dedos (bolinhas na frente)
        const yy = y - s * 0.5 + (k + 0.5) * s * 0.29;
        ctx.arc(x + s * 0.62, yy, s * 0.15, -Math.PI / 2, Math.PI / 2);
      }
      ctx.lineTo(x - s * 0.25, y + s * 0.66);
      ctx.quadraticCurveTo(x - s * 0.5, y + s * 0.08, x - s * 0.25, y - s * 0.5);
      ctx.closePath(); ctx.fill();
      ctx.lineWidth = s * 0.2;
      ctx.beginPath();
      ctx.moveTo(x - s * 0.55, y - s * 0.25); ctx.lineTo(x - s * 1.05, y - s * 0.25);
      ctx.moveTo(x - s * 0.6, y + s * 0.15); ctx.lineTo(x - s * 1.0, y + s * 0.15);
      ctx.moveTo(x - s * 0.55, y + s * 0.52); ctx.lineTo(x - s * 0.9, y + s * 0.52);
      ctx.stroke();
      break;
    case 'jato':
      // salto a jato: seta grossa para cima e uma chama embaixo
      ctx.moveTo(x, y - s);
      ctx.lineTo(x + s * 0.72, y - s * 0.2); ctx.lineTo(x + s * 0.3, y - s * 0.2); ctx.lineTo(x + s * 0.3, y + s * 0.25);
      ctx.lineTo(x - s * 0.3, y + s * 0.25); ctx.lineTo(x - s * 0.3, y - s * 0.2); ctx.lineTo(x - s * 0.72, y - s * 0.2);
      ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(x - s * 0.34, y + s * 0.38);
      ctx.quadraticCurveTo(x - s * 0.3, y + s * 0.8, x - s * 0.12, y + s * 0.75);
      ctx.quadraticCurveTo(x, y + s * 1.15, x + s * 0.12, y + s * 0.75);
      ctx.quadraticCurveTo(x + s * 0.3, y + s * 0.8, x + s * 0.34, y + s * 0.38);
      ctx.closePath(); ctx.fill();
      break;
    case 'salva':
      // lançador (caixa) embaixo e quatro mísseis subindo em escadinha, um atrás do outro
      ctx.save(); ctx.translate(x, y); ctx.rotate(-Math.PI / 7);
      ctx.fillRect(-s * 1.05, s * 0.1, s * 0.62, s * 0.86); ctx.fillRect(-s * 0.36, s * 0.1, s * 0.14, s * 0.86);
      for (let k = 0; k < 4; k++) {
        const mx = s * (0.12 + (3 - k) * 0.27), my = s * (-0.86 + k * 0.52);
        ctx.beginPath(); ctx.moveTo(mx + s * 0.34, my); ctx.lineTo(mx + s * 0.1, my - s * 0.17); ctx.lineTo(mx - s * 0.5, my - s * 0.17);
        ctx.lineTo(mx - s * 0.38, my); ctx.lineTo(mx - s * 0.5, my + s * 0.17); ctx.lineTo(mx + s * 0.1, my + s * 0.17); ctx.closePath(); ctx.fill();
      }
      ctx.restore();
      break;
    case 'chuva':
      // três mísseis caindo na diagonal, com riscos de rastro
      for (const [dx, dy] of [[-0.6, -0.45], [0.05, -0.15], [0.62, -0.5]]) {
        ctx.save(); ctx.translate(x + dx * s, y + dy * s + s * 0.3); ctx.rotate(Math.PI * 0.5); ctx.scale(1.45, 1.45);
        ctx.beginPath(); ctx.moveTo(s * 0.45, 0); ctx.lineTo(s * 0.2, -s * 0.16); ctx.lineTo(-s * 0.35, -s * 0.16);
        ctx.lineTo(-s * 0.5, -s * 0.3); ctx.lineTo(-s * 0.45, 0); ctx.lineTo(-s * 0.5, s * 0.3); ctx.lineTo(-s * 0.35, s * 0.16);
        ctx.lineTo(s * 0.2, s * 0.16); ctx.closePath(); ctx.fill();
        ctx.restore();
      }
      break;
    case 'mola':
      // mola em zigue-zague com tampas em cima e embaixo
      ctx.fillRect(x - s * 0.75, y - s, s * 1.5, s * 0.24); ctx.fillRect(x - s * 0.75, y + s * 0.76, s * 1.5, s * 0.24);
      ctx.lineWidth = s * 0.24;
      ctx.beginPath(); ctx.moveTo(x - s * 0.6, y - s * 0.74);
      for (let i = 0; i < 4; i++) { ctx.lineTo(x + s * 0.6, y - s * 0.74 + (i + 0.5) * s * 0.37); ctx.lineTo(x - s * 0.6, y - s * 0.74 + (i + 1) * s * 0.37); }
      ctx.stroke();
      break;
    case 'guardachuva':
      // cúpula em gomos, cabo e gancho
      ctx.moveTo(x - s, y - s * 0.05);
      ctx.quadraticCurveTo(x - s, y - s, x, y - s);
      ctx.quadraticCurveTo(x + s, y - s, x + s, y - s * 0.05);
      for (let i = 3; i >= 0; i--) ctx.quadraticCurveTo(x - s + (i + 0.5) * s * 0.5, y - s * 0.3, x - s + i * s * 0.5, y - s * 0.05);
      ctx.closePath(); ctx.fill();
      ctx.lineWidth = s * 0.2;
      ctx.beginPath(); ctx.moveTo(x, y - s * 0.2); ctx.lineTo(x, y + s * 0.7); ctx.arc(x - s * 0.22, y + s * 0.7, s * 0.22, 0, Math.PI); ctx.stroke();
      break;
    case 'estalinho':
      // bolinha de papel com rabinho torcido e estrelinha de estalo
      ctx.arc(x - s * 0.25, y + s * 0.25, s * 0.55, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.moveTo(x - s * 0.7, y + s * 0.05); ctx.lineTo(x - s * 1.05, y - s * 0.3); ctx.lineTo(x - s * 0.75, y - s * 0.25); ctx.lineTo(x - s * 0.85, y - s * 0.55); ctx.closePath(); ctx.fill();
      estrela(ctx, x + s * 0.5, y - s * 0.45, s * 0.5, s * 0.2, 6); ctx.fill();
      break;
    case 'bexiga':
      // balão com nó e respingo
      ctx.ellipse(x - s * 0.1, y - s * 0.2, s * 0.62, s * 0.75, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.moveTo(x - s * 0.1, y + s * 0.5); ctx.lineTo(x - s * 0.32, y + s * 0.8); ctx.lineTo(x + s * 0.12, y + s * 0.8); ctx.closePath(); ctx.fill();
      for (const [dx, dy, r] of [[0.75, 0.45, 0.16], [0.85, 0.05, 0.11], [0.62, 0.8, 0.12]]) { ctx.beginPath(); ctx.arc(x + dx * s, y + dy * s, r * s, 0, Math.PI * 2); ctx.fill(); }
      break;
    case 'olho':
      // olho de coruja (anel com pupila; o meio fica vazado pelo "evenodd") e raio para a direita
      ctx.arc(x - s * 0.25, y, s * 0.62, 0, Math.PI * 2);
      ctx.moveTo(x - s * 0.25 + s * 0.3, y); ctx.arc(x - s * 0.25, y, s * 0.3, 0, Math.PI * 2);
      ctx.fill('evenodd');
      ctx.beginPath(); ctx.arc(x - s * 0.2, y + s * 0.05, s * 0.14, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.moveTo(x + s * 0.3, y - s * 0.16); ctx.lineTo(x + s * 1.05, y - s * 0.32); ctx.lineTo(x + s * 1.05, y + s * 0.32); ctx.lineTo(x + s * 0.3, y + s * 0.16); ctx.closePath(); ctx.fill();
      break;
    case 'apagao':
      // botão de desligar (anel aberto com o traço no meio) e um "z" saindo
      ctx.lineWidth = s * 0.26;
      ctx.arc(x - s * 0.18, y + s * 0.2, s * 0.62, -Math.PI * 0.28, Math.PI * 1.28); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x - s * 0.18, y - s * 0.62); ctx.lineTo(x - s * 0.18, y + s * 0.1); ctx.stroke();
      ctx.lineWidth = s * 0.18;
      ctx.beginPath(); ctx.moveTo(x + s * 0.5, y - s * 0.92); ctx.lineTo(x + s * 0.94, y - s * 0.92); ctx.lineTo(x + s * 0.5, y - s * 0.42); ctx.lineTo(x + s * 0.94, y - s * 0.42); ctx.stroke();
      break;
    case 'abelha':
      // abelhinha de lado: corpo em 3 gomos (as listras são os vãos), asas e ferrão
      ctx.save();
      ctx.beginPath(); ctx.ellipse(x - s * 0.05, y + s * 0.2, s * 0.75, s * 0.5, 0, 0, Math.PI * 2); ctx.clip();
      for (const [x0, x1] of [[-0.85, -0.38], [-0.24, 0.1], [0.24, 0.75]]) ctx.fillRect(x + x0 * s, y - s * 0.4, (x1 - x0) * s, s * 1.2);
      ctx.restore();
      ctx.beginPath(); ctx.moveTo(x - s * 0.78, y + s * 0.2); ctx.lineTo(x - s * 1.1, y + s * 0.3); ctx.lineTo(x - s * 0.78, y + s * 0.4); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.ellipse(x - s * 0.25, y - s * 0.5, s * 0.28, s * 0.42, -0.4, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(x + s * 0.2, y - s * 0.52, s * 0.24, s * 0.38, 0.3, 0, Math.PI * 2); ctx.fill();
      break;
  }
}
