// ============================================================================
// ÍCONES desenhados por código (selos dos botões de habilidade no HUD e
// melhorias da garagem). Uma cor só (a do contorno do estilo), formas cheias
// e grossas para ler de longe. s = meio tamanho do ícone, em pixels.
// Os nomes aceitos (ICONES) são os que as fichas podem usar em "icone".
// ============================================================================
export const ICONES = ['foguete', 'chama', 'helice', 'escudo', 'chave', 'raio', 'mina', 'investida', 'leque',
  'bombardeiro', 'jatos', 'vida', 'dano', 'velocidade', 'recarga', 'energia'];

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
    case 'foguete':
      ctx.save(); ctx.translate(x, y); ctx.rotate(-Math.PI / 4);
      ctx.moveTo(s, 0); ctx.lineTo(s * 0.3, -s * 0.38); ctx.lineTo(-s * 0.6, -s * 0.38); ctx.lineTo(-s, -s * 0.7);
      ctx.lineTo(-s * 0.85, 0); ctx.lineTo(-s, s * 0.7); ctx.lineTo(-s * 0.6, s * 0.38); ctx.lineTo(s * 0.3, s * 0.38);
      ctx.closePath(); ctx.fill(); ctx.restore();
      break;
    case 'chama':
      ctx.moveTo(x, y - s); ctx.quadraticCurveTo(x + s * 1.1, y - s * 0.1, x + s * 0.55, y + s * 0.8);
      ctx.quadraticCurveTo(x, y + s * 1.1, x - s * 0.55, y + s * 0.8);
      ctx.quadraticCurveTo(x - s * 1.0, y, x - s * 0.2, y - s * 0.3);
      ctx.quadraticCurveTo(x - s * 0.1, y - s * 0.6, x, y - s); ctx.fill();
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
  }
}
