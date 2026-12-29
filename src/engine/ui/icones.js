// ============================================================================
// ÍCONES DE INTERFACE e BOTÕES DE CONTROLE, desenhados por código (nada de
// logotipo de fabricante). Uma cor só, formas cheias. s = meio tamanho em px.
// ============================================================================
export const ICONES_UI = ['jogar', 'anterior', 'garagem', 'engrenagem', 'infinito', 'lixeira', 'casa', 'repetir', 'proximo', 'som', 'musica',
  'voz', 'legenda', 'chefe', 'qualidade', 'quadros', 'medidor', 'controle', 'tela', 'cadeado', 'certo', 'mais', 'sair', 'voltar', 'carrinho', 'estrela',
  'trofeu', 'coracao', 'torre', 'forte', 'mira', 'robo'];   // v0.14.0: critérios das estrelas e a fase bônus

const T = Math.PI * 2;

export function desenharIconeUi(c, nome, x, y, s, cor) {
  c.fillStyle = cor; c.strokeStyle = cor; c.lineJoin = 'round'; c.lineCap = 'round';
  const L = (...p) => { c.beginPath(); c.moveTo(x + p[0] * s, y + p[1] * s); for (let i = 2; i < p.length; i += 2) c.lineTo(x + p[i] * s, y + p[i + 1] * s); };
  const R = (a, b, w, h, r) => { c.beginPath(); if (c.roundRect) c.roundRect(x + a * s, y + b * s, w * s, h * s, (r || 0) * s); else c.rect(x + a * s, y + b * s, w * s, h * s); };
  const O = (a, b, r) => { c.beginPath(); c.arc(x + a * s, y + b * s, r * s, 0, T); };
  switch (nome) {
    // v0.14.0 — critérios das estrelas e fase bônus
    case 'trofeu':
      L(-0.62, -0.85, 0.62, -0.85, 0.52, -0.05, 0.22, 0.25, 0.14, 0.5, 0.42, 0.62, 0.42, 0.88, -0.42, 0.88, -0.42, 0.62, -0.14, 0.5, -0.22, 0.25, -0.52, -0.05); c.closePath(); c.fill();
      c.lineWidth = s * 0.16; c.beginPath(); c.arc(x - 0.62 * s, y - 0.48 * s, 0.3 * s, Math.PI * 0.5, Math.PI * 1.5); c.stroke();
      c.beginPath(); c.arc(x + 0.62 * s, y - 0.48 * s, 0.3 * s, -Math.PI * 0.5, Math.PI * 0.5); c.stroke(); return true;
    case 'robo':   // v0.39.0: a cabeça do robô do jogador
      R(-0.95, -0.55, 1.9, 1.45, 0.62); c.fill(); c.lineWidth = s * 0.16; L(0, -0.55, 0, -0.85); c.stroke(); O(0, -0.95, 0.16); c.fill();
      c.save(); c.globalCompositeOperation = 'destination-out'; R(-0.62, -0.2, 1.24, 0.72, 0.3); c.fill(); c.restore();
      c.fillStyle = cor; O(-0.28, 0.16, 0.16); c.fill(); O(0.28, 0.16, 0.16); c.fill(); return true;
    case 'coracao':
      c.beginPath(); c.moveTo(x, y + 0.9 * s);
      c.bezierCurveTo(x - 1.25 * s, y + 0.05 * s, x - 0.85 * s, y - 1.05 * s, x, y - 0.42 * s);
      c.bezierCurveTo(x + 0.85 * s, y - 1.05 * s, x + 1.25 * s, y + 0.05 * s, x, y + 0.9 * s); c.fill(); return true;
    case 'torre':
      L(-0.8, 0.95, 0.8, 0.95, 0.55, 0.1, -0.55, 0.1); c.closePath(); c.fill();
      c.beginPath(); c.arc(x, y + 0.1 * s, 0.55 * s, Math.PI, 0); c.closePath(); c.fill();
      c.lineWidth = s * 0.3; L(0.2, -0.2, 0.95, -0.8); c.stroke(); return true;
    case 'forte':
      L(-0.95, 0.9, -0.95, -0.55, -0.62, -0.55, -0.62, -0.3, -0.3, -0.3, -0.3, -0.55, 0.3, -0.55, 0.3, -0.3, 0.62, -0.3, 0.62, -0.55, 0.95, -0.55, 0.95, 0.9, 0.28, 0.9, 0.28, 0.4,
        -0.28, 0.4, -0.28, 0.9); c.closePath(); c.fill();
      c.lineWidth = s * 0.12; L(0, -0.3, 0, -1.0); c.stroke(); L(0, -1.0, 0.5, -0.85, 0, -0.68); c.closePath(); c.fill(); return true;
    case 'jogar': L(-0.62, -0.9, 0.95, 0, -0.62, 0.9); c.closePath(); c.lineWidth = s * 0.22; c.stroke(); c.fill(); return true;
    case 'anterior': L(0.62, -0.9, -0.95, 0, 0.62, 0.9); c.closePath(); c.lineWidth = s * 0.22; c.stroke(); c.fill(); return true;
    case 'garagem':
      L(-1, -0.25, 0, -0.95, 1, -0.25, 1, 0.9, 0.68, 0.9, 0.68, 0.05, -0.68, 0.05, -0.68, 0.9, -1, 0.9); c.closePath(); c.fill();
      R(-0.52, 0.2, 1.04, 0.18, 0.05); c.fill(); R(-0.52, 0.47, 1.04, 0.18, 0.05); c.fill(); R(-0.52, 0.74, 1.04, 0.18, 0.05); c.fill(); return true;
    case 'engrenagem':
      c.beginPath();
      for (let i = 0; i < 8; i++) {
        const a = i * T / 8;
        for (const [d, r] of [[-0.28, 0.7], [-0.17, 1], [0.17, 1], [0.28, 0.7]]) { const px = x + Math.cos(a + d) * r * s, py = y + Math.sin(a + d) * r * s; if (i === 0 && d === -0.28) c.moveTo(px, py); else c.lineTo(px, py); }
      }
      c.closePath(); c.moveTo(x + 0.32 * s, y); c.arc(x, y, 0.32 * s, 0, T, true); c.fill('evenodd'); return true;
    case 'infinito':
      c.lineWidth = s * 0.34; c.beginPath(); c.moveTo(x, y);
      c.bezierCurveTo(x + 0.4 * s, y - 0.75 * s, x + 1.05 * s, y - 0.6 * s, x + 1.0 * s, y);
      c.bezierCurveTo(x + 1.05 * s, y + 0.6 * s, x + 0.4 * s, y + 0.75 * s, x, y);
      c.bezierCurveTo(x - 0.4 * s, y - 0.75 * s, x - 1.05 * s, y - 0.6 * s, x - 1.0 * s, y);
      c.bezierCurveTo(x - 1.05 * s, y + 0.6 * s, x - 0.4 * s, y + 0.75 * s, x, y); c.stroke(); return true;
    case 'lixeira':
      R(-0.85, -0.75, 1.7, 0.28, 0.1); c.fill(); R(-0.3, -1, 0.6, 0.3, 0.1); c.fill();
      L(-0.68, -0.35, 0.68, -0.35, 0.55, 0.95, -0.55, 0.95); c.closePath(); c.fill(); return true;
    case 'casa':
      L(-1, 0, 0, -0.95, 1, 0, 0.72, 0, 0.72, 0.9, 0.22, 0.9, 0.22, 0.3, -0.22, 0.3, -0.22, 0.9, -0.72, 0.9, -0.72, 0); c.closePath(); c.fill(); return true;
    case 'repetir':
      c.lineWidth = s * 0.32; c.beginPath(); c.arc(x, y, 0.66 * s, -0.3, Math.PI * 1.45); c.stroke();
      L(0.05, -1.08, 0.62, -0.62, -0.02, -0.2); c.closePath(); c.fill(); return true;
    case 'proximo':
      L(-0.95, -0.8, 0, 0, -0.95, 0.8); c.closePath(); c.fill(); L(0, -0.8, 0.95, 0, 0, 0.8); c.closePath(); c.fill(); return true;
    case 'som':
      L(-0.95, -0.35, -0.5, -0.35, 0.05, -0.85, 0.05, 0.85, -0.5, 0.35, -0.95, 0.35); c.closePath(); c.fill();
      c.lineWidth = s * 0.2; for (const r of [0.45, 0.82]) { c.beginPath(); c.arc(x + 0.1 * s, y, r * s, -0.85, 0.85); c.stroke(); } return true;
    case 'musica':
      O(-0.55, 0.65, 0.33); c.fill(); O(0.6, 0.45, 0.33); c.fill();
      c.lineWidth = s * 0.2; L(-0.3, 0.6, -0.3, -0.65, 0.85, -0.88, 0.85, 0.4); c.stroke(); L(-0.3, -0.45, 0.85, -0.68); c.lineWidth = s * 0.4; c.stroke(); return true;
    case 'voz':
      R(-1, -0.8, 2, 1.25, 0.35); c.fill(); L(-0.5, 0.3, -0.6, 0.95, 0.15, 0.35); c.closePath(); c.fill(); return true;
    case 'mira':
      c.lineWidth = s * 0.24; O(0, 0, 0.62); c.stroke(); O(0, 0, 0.18); c.fill();
      for (const [a, b] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) { L(a * 0.42, b * 0.42, a, b); c.stroke(); }
      break;
    case 'legenda':
      c.beginPath(); c.rect(x - s, y - 0.75 * s, 2 * s, 1.5 * s);
      for (const [a, b, w] of [[-0.75, 0.05, 0.7], [0.1, 0.05, 0.65], [-0.75, 0.38, 1.1]]) c.rect(x + a * s, y + b * s, w * s, 0.17 * s);
      c.fill('evenodd'); return true;
    case 'chefe':   // elmo com chifres
      L(-0.6, 0.85, -0.7, -0.05, -1.05, -0.55, -0.85, -1, -0.35, -0.5, 0.35, -0.5, 0.85, -1, 1.05, -0.55, 0.7, -0.05, 0.6, 0.85);
      c.closePath(); c.moveTo(x - 0.45 * s, y); c.lineTo(x - 0.12 * s, y + 0.18 * s); c.lineTo(x - 0.12 * s, y + 0.36 * s); c.lineTo(x - 0.45 * s, y + 0.26 * s); c.closePath();
      c.moveTo(x + 0.45 * s, y); c.lineTo(x + 0.12 * s, y + 0.18 * s); c.lineTo(x + 0.12 * s, y + 0.36 * s); c.lineTo(x + 0.45 * s, y + 0.26 * s); c.closePath(); c.fill('evenodd'); return true;
    case 'estrela': case 'qualidade':
      c.beginPath();
      for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 0.46 : 1; c.lineTo(x + Math.cos(a) * r * s, y + Math.sin(a) * r * s); }
      c.closePath(); c.fill(); return true;
    case 'quadros':
      c.beginPath(); c.rect(x - s, y - 0.8 * s, 2 * s, 1.6 * s);
      for (let i = 0; i < 4; i++) { c.rect(x + (-0.85 + i * 0.48) * s, y - 0.66 * s, 0.24 * s, 0.22 * s); c.rect(x + (-0.85 + i * 0.48) * s, y + 0.44 * s, 0.24 * s, 0.22 * s); }
      c.fill('evenodd'); return true;
    case 'medidor':
      c.lineWidth = s * 0.28; c.beginPath(); c.arc(x, y + 0.3 * s, 0.8 * s, Math.PI, T); c.stroke();
      c.lineWidth = s * 0.2; L(0, 0.3, 0.42, -0.2); c.stroke(); O(0, 0.3, 0.2); c.fill(); return true;
    case 'tela':
      c.lineWidth = s * 0.22; R(-0.95, -0.75, 1.9, 1.2, 0.12); c.stroke(); R(-0.5, 0.65, 1, 0.22, 0.08); c.fill(); return true;
    case 'controle':
      c.beginPath(); c.moveTo(x - 0.6 * s, y - 0.5 * s);
      c.quadraticCurveTo(x, y - 0.66 * s, x + 0.6 * s, y - 0.5 * s); c.quadraticCurveTo(x + 1.05 * s, y - 0.4 * s, x + 1.05 * s, y + 0.35 * s);
      c.quadraticCurveTo(x + 1 * s, y + 0.85 * s, x + 0.6 * s, y + 0.5 * s); c.quadraticCurveTo(x + 0.4 * s, y + 0.25 * s, x, y + 0.25 * s);
      c.quadraticCurveTo(x - 0.4 * s, y + 0.25 * s, x - 0.6 * s, y + 0.5 * s); c.quadraticCurveTo(x - 1 * s, y + 0.85 * s, x - 1.05 * s, y + 0.35 * s);
      c.quadraticCurveTo(x - 1.05 * s, y - 0.4 * s, x - 0.6 * s, y - 0.5 * s); c.closePath();
      c.rect(x - 0.72 * s, y - 0.22 * s, 0.42 * s, 0.14 * s); c.rect(x - 0.58 * s, y - 0.36 * s, 0.14 * s, 0.14 * s); c.rect(x - 0.58 * s, y - 0.08 * s, 0.14 * s, 0.14 * s);
      for (const [a, b] of [[0.52, -0.3], [0.52, 0], [0.37, -0.15], [0.67, -0.15]]) { c.moveTo(x + (a + 0.08) * s, y + b * s); c.arc(x + a * s, y + b * s, 0.08 * s, 0, T); }
      c.fill('evenodd'); return true;
    case 'cadeado':
      c.lineWidth = s * 0.26; c.beginPath(); c.arc(x, y - 0.25 * s, 0.45 * s, Math.PI, T); c.lineTo(x + 0.45 * s, y); c.moveTo(x - 0.45 * s, y - 0.25 * s); c.lineTo(x - 0.45 * s, y); c.stroke();
      R(-0.75, -0.1, 1.5, 1.05, 0.18); c.fill(); return true;
    case 'certo': c.lineWidth = s * 0.42; L(-0.75, 0.05, -0.2, 0.6, 0.8, -0.55); c.stroke(); return true;
    case 'mais':   // seta para cima (melhorar)
      L(0, -0.95, 0.9, 0.05, 0.38, 0.05, 0.38, 0.9, -0.38, 0.9, -0.38, 0.05, -0.9, 0.05); c.closePath(); c.fill(); return true;
    case 'carrinho':
      c.lineWidth = s * 0.2; L(-1, -0.75, -0.65, -0.75, -0.3, 0.35, 0.7, 0.35); c.stroke();
      L(-0.58, -0.5, 0.98, -0.5, 0.72, 0.2, -0.35, 0.2); c.closePath(); c.fill(); O(-0.2, 0.72, 0.2); c.fill(); O(0.55, 0.72, 0.2); c.fill(); return true;
    case 'sair':   // porta com seta
      L(0.05, -0.9, -0.8, -0.9, -0.8, 0.9, 0.05, 0.9); c.lineWidth = s * 0.26; c.stroke();
      L(-0.3, -0.16, 0.35, -0.16, 0.35, -0.55, 1, 0, 0.35, 0.55, 0.35, 0.16, -0.3, 0.16); c.closePath(); c.fill(); return true;
    case 'voltar': L(-1, 0, -0.1, -0.8, -0.1, -0.3, 0.9, -0.3, 0.9, 0.3, -0.1, 0.3, -0.1, 0.8); c.closePath(); c.fill(); return true;
  }
  return false;
}

// Botão do controle: A B X Y (redondos coloridos), LB RB LT RT (retângulos), MENU, VIEW e DIR.
// Devolve a largura usada. cores = ui.botoesControle; texto(ctx, s, x, y, tam) escreve a letra.
export const BOTOES_CONTROLE = /^([ABXY]|[LR][BTS]|MENU|VIEW|DIR|MOUSE)$/;   // o resto é tecla
export function larguraBotaoControle(b, r) { return /^(LB|RB|LT|RT|Esp|Sh|N\d)$/.test(b) ? r * 2.7 : r * 2; }

export function desenharBotaoControle(c, b, cx, cy, r, cores, contorno, texto) {
  const w = larguraBotaoControle(b, r), cor = cores[b] || cores.neutro, lw = Math.max(2.5, r * 0.15);
  const corpo = (dy) => { c.beginPath(); if (w > r * 2) { if (c.roundRect) c.roundRect(cx - w / 2, cy - r * 0.78 + dy, w, r * 1.56, r * 0.5); else c.rect(cx - w / 2, cy - r * 0.78 + dy, w, r * 1.56); } else c.arc(cx, cy + dy, r, 0, T); };
  c.lineJoin = 'round';
  corpo(r * 0.14); c.fillStyle = contorno; c.fill(); c.lineWidth = lw; c.strokeStyle = contorno; c.stroke();
  corpo(0); c.fillStyle = cor; c.fill();
  c.save(); corpo(0); c.clip(); c.fillStyle = 'rgba(255,255,255,0.28)'; c.beginPath(); c.ellipse(cx, cy - r * 0.62, w * 0.42, r * 0.42, 0, 0, T); c.fill(); c.restore();
  corpo(0); c.lineWidth = lw; c.strokeStyle = contorno; c.stroke();
  c.strokeStyle = '#fff'; c.fillStyle = '#fff'; c.lineCap = 'round';
  if (b === 'MENU') { c.lineWidth = r * 0.17; c.beginPath(); for (const d of [-0.36, 0, 0.36]) { c.moveTo(cx - r * 0.45, cy + d * r); c.lineTo(cx + r * 0.45, cy + d * r); } c.stroke(); }
  else if (b === 'VIEW') { c.lineWidth = r * 0.14; c.strokeRect(cx - r * 0.5, cy - r * 0.48, r * 0.65, r * 0.6); c.fillStyle = cor; c.fillRect(cx - r * 0.15, cy - r * 0.12, r * 0.65, r * 0.6); c.strokeRect(cx - r * 0.15, cy - r * 0.12, r * 0.65, r * 0.6); }
  else if (b === 'DIR') { const a = r * 0.22, l = r * 0.62; c.beginPath(); c.rect(cx - a, cy - l, a * 2, l * 2); c.rect(cx - l, cy - a, l * 2, a * 2); c.fill(); }
  else texto(c, b, cx, cy + r * 0.06, r * (b.length > 1 ? 1.0 : 1.35));
  return w;
}

// Controle genérico grande (telas de ativação, entrada e Opções > Controles).
// w = largura total. op: { cor, apagado, cores } — devolve as posições dos botões para destaques e rótulos.
export function pontosControle(cx, cy, w) {
  const s = w / 240;
  return {
    A: { x: cx + 66 * s, y: cy + 8 * s, r: 11 * s }, B: { x: cx + 86 * s, y: cy - 12 * s, r: 11 * s },
    X: { x: cx + 46 * s, y: cy - 12 * s, r: 11 * s }, Y: { x: cx + 66 * s, y: cy - 32 * s, r: 11 * s },
    LB: { x: cx - 64 * s, y: cy - 60 * s, r: 10 * s }, RB: { x: cx + 64 * s, y: cy - 60 * s, r: 10 * s },
    LT: { x: cx - 70 * s, y: cy - 80 * s, r: 10 * s }, RT: { x: cx + 70 * s, y: cy - 80 * s, r: 10 * s },
    VIEW: { x: cx - 18 * s, y: cy - 22 * s, r: 7 * s }, MENU: { x: cx + 18 * s, y: cy - 22 * s, r: 7 * s },
    LS: { x: cx - 66 * s, y: cy - 14 * s, r: 18 * s }, RS: { x: cx + 32 * s, y: cy + 26 * s, r: 18 * s }, DIR: { x: cx - 32 * s, y: cy + 26 * s, r: 17 * s }
  };
}

export function desenharControle(c, cx, cy, w, op) {
  const s = w / 240, K = op.contorno, ap = op.apagado, P = pontosControle(cx, cy, w), X = (v) => cx + v * s, Y = (v) => cy + v * s;
  const linha = Math.max(3, 4.5 * s);
  c.lineJoin = 'round'; c.lineCap = 'round';
  const pinta = (cor) => { c.fillStyle = cor; c.fill(); c.lineWidth = linha; c.strokeStyle = K; c.stroke(); };
  const rr = (x, y, ww, h, r) => { c.beginPath(); if (c.roundRect) c.roundRect(X(x), Y(y), ww * s, h * s, r * s); else c.rect(X(x), Y(y), ww * s, h * s); };
  // gatilhos e ombros
  for (const l of [-1, 1]) { rr(l < 0 ? -92 : 46, -90, 46, 34, 14); pinta(ap ? '#9a8c74' : '#5d6872'); rr(l < 0 ? -100 : 34, -68, 66, 26, 12); pinta(ap ? '#b3a690' : '#8794a0'); }
  const corpo = (d) => {
    c.beginPath(); c.moveTo(X(-58), Y(-54 + d)); c.quadraticCurveTo(X(0), Y(-62 + d), X(58), Y(-54 + d));
    c.bezierCurveTo(X(98), Y(-54 + d), X(112), Y(-6 + d), X(118), Y(50 + d)); c.bezierCurveTo(X(120), Y(88 + d), X(88), Y(92 + d), X(70), Y(62 + d));
    c.quadraticCurveTo(X(58), Y(48 + d), X(36), Y(50 + d)); c.lineTo(X(-36), Y(50 + d)); c.quadraticCurveTo(X(-58), Y(48 + d), X(-70), Y(62 + d));
    c.bezierCurveTo(X(-88), Y(92 + d), X(-120), Y(88 + d), X(-118), Y(50 + d)); c.bezierCurveTo(X(-112), Y(-6 + d), X(-98), Y(-54 + d), X(-58), Y(-54 + d)); c.closePath();
  };
  corpo(7); c.fillStyle = K; c.fill(); corpo(0); pinta(ap ? '#cfc3ae' : op.cor);
  c.save(); corpo(0); c.clip(); c.fillStyle = 'rgba(255,255,255,0.3)'; c.beginPath(); c.ellipse(X(0), Y(-58), 92 * s, 17 * s, 0, 0, T); c.fill(); c.restore();
  // analógicos, direcional
  for (const k of ['LS', 'RS']) { const p = P[k]; c.beginPath(); c.arc(p.x, p.y, p.r, 0, T); pinta('#4a3b30'); c.beginPath(); c.arc(p.x, p.y - 2 * s, p.r * 0.66, 0, T); pinta(ap ? '#9a8c74' : '#7d8994'); }
  const d = P.DIR, a = d.r * 0.36; c.beginPath();
  c.moveTo(d.x - a, d.y - d.r); c.lineTo(d.x + a, d.y - d.r); c.lineTo(d.x + a, d.y - a); c.lineTo(d.x + d.r, d.y - a); c.lineTo(d.x + d.r, d.y + a); c.lineTo(d.x + a, d.y + a);
  c.lineTo(d.x + a, d.y + d.r); c.lineTo(d.x - a, d.y + d.r); c.lineTo(d.x - a, d.y + a); c.lineTo(d.x - d.r, d.y + a); c.lineTo(d.x - d.r, d.y - a); c.lineTo(d.x - a, d.y - a); c.closePath(); pinta('#4a3b30');
  for (const k of ['VIEW', 'MENU']) { const p = P[k]; c.beginPath(); c.arc(p.x, p.y, p.r, 0, T); pinta('#4a3b30'); }
  for (const k of ['A', 'B', 'X', 'Y']) { const p = P[k]; c.beginPath(); c.arc(p.x, p.y, p.r, 0, T); pinta(ap ? '#9a8c74' : op.cores[k]); }
  return P;
}
