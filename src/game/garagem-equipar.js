// ============================================================================
// GARAGEM — EQUIPAR (v0.11.0). Parte da garagem (src/game/garagem.js) que cuida dos
// encaixes e das peças, só com o controle:
//   EQUIPAR ──► encaixe (cartões em volta do veículo) ──► prateleira de peças
//              (um botão só: COMPRAR / EQUIPAR / MELHORAR)   B volta um passo.
// Modos da garagem usados aqui: 'encaixes' e 'pecas' (e 'confirmar' para compras).
// Números e posições: data/garagem.js (equipamentos, layout.equipar); peças:
// data/equipamentos/; frases: data/textos.js.
// ============================================================================
import { formatar } from '../engine/matematica.js';
import { caminhoCirculo, caminhoRetanguloArredondado, diamante } from '../engine/desenho.js';
import { numeroPeca, NIVEL_MAXIMO } from '../engine/equipamentos.js';
import { encaixesDe, escolhaDe } from './equipar.js';

const W = 1920;

// "+16% de vida" melhorando para 19 -> "+16% → +19% de vida" (o número com o que vem colado nele,
// antes e depois; o resto da frase uma vez só).
function textoAntesDepois(texto, a, b) {
  const m = /^(.*?)\{n\}(\S*)(.*)$/.exec(texto);
  if (!m) return formatar(texto, { n: a + ' → ' + b });
  return m[1] + a + m[2] + ' → ' + m[1] + b + m[2] + m[3];
}

export const metodosEquipar = {
  // ------------------------------------------------------------ dados
  dono(p) { return this.idPagina(p); },   // tanque ou drone (v0.12.0: cada drone tem seus encaixes)
  tipoDono(p) { return this.ehDrone(p) ? 'drone' : 'tanque'; },
  listaEncaixes(p) { return encaixesDe(p.f, this.dono(p)); },
  encaixeFoco(p) { return this.listaEncaixes(p)[this.encFoco] || this.listaEncaixes(p)[0]; },
  escolha(p) { return escolhaDe(p.f, p.progresso, this.dono(p)); },
  // Colunas dos cartões: ativos à esquerda, módulos à direita (índices na lista de encaixes).
  colunas(p) {
    const l = this.listaEncaixes(p), c = [[], []];
    l.forEach((e, i) => c[e.tipo === 'ativo' ? 0 : 1].push(i));
    return c;
  },
  travado(p, enc) { return !!enc.preco && !(p.progresso && p.progresso.extraLiberado(this.tipoDono(p))); },
  // Peças que cabem no encaixe, na ordem das fichas.
  pecasDe(p, enc) {
    const para = this.tipoDono(p), r = [], v = p.f.veiculos[this.dono(p)], nao = (v && v.equipamentos && v.equipamentos.bloqueadas) || [];   // bloqueadas: v0.28.0
    for (const id in p.f.equipamentos) { const q = p.f.equipamentos[id]; if (q.tipo === enc.tipo && q.para === para && !nao.includes(id)) r.push(id); }
    return r;
  },
  possuiPeca(p, id) { return !!(p.progresso && p.progresso.possuiPeca(id)); },
  nivelPeca(p, id) { return p.progresso ? p.progresso.nivelPeca(id) : 0; },
  custoPeca(p, id, nivel) { const q = p.f.equipamentos[id]; return (q.custos || p.f.garagem.equipamentos.custosPadrao)[nivel]; },
  // Encaixe (deste veículo) onde a peça está, ou null.
  ondeEsta(p, id) { const e = this.escolha(p); for (const k in e) if (e[k] === id) return k; return null; },
  // O que o botão faz com a peça em foco.
  acaoPeca(p, enc, id) {
    if (!this.possuiPeca(p, id)) return 'comprar';
    if (this.escolha(p)[enc.id] !== id) return 'equipar';
    return this.nivelPeca(p, id) < NIVEL_MAXIMO ? 'melhorar' : 'maximo';
  },
  // Preço do tanque (ou do drone): quem já comprou as peças que vêm com ele paga menos (data/garagem.js).
  precoTanque(p, id) {
    const f = this.fichaPagina(p, id), eq = p.f.garagem.equipamentos, preco = f.garagem.preco || 0;
    if (!eq.descontoTanque || !p.progresso || !preco) return preco;
    let desc = 0;
    const ini = (f.equipamentos && f.equipamentos.inicial) || {}, troca = (f.equipamentos && f.equipamentos.desconto) || {};
    for (const k in ini) if (p.progresso.possuiPeca(ini[k]) || (troca[ini[k]] && p.progresso.possuiPeca(troca[ini[k]]))) desc += p.f.equipamentos[ini[k]].preco || 0;
    return desc ? Math.max(eq.minimoTanque, preco - desc) : preco;
  },
  // Poder do conjunto da página (src/game/garagem.js, poderPagina) depois da troca.
  poderDepois(p, enc, id, acao) {
    const pr = p.progresso, dono = this.dono(p), esc = { ...this.escolha(p) }, niv = { ...(pr ? pr.equipamentos.niveis : {}) };
    if (acao === 'melhorar') niv[id] = (niv[id] || 0) + 1;
    else if (acao === 'comprar' || acao === 'equipar') {
      const onde = this.ondeEsta(p, id);
      if (onde) esc[onde] = esc[enc.id];
      esc[enc.id] = id;
    }
    return this.poderPagina(p, { dono, escolha: esc, niveis: niv });
  },

  // ------------------------------------------------------------ controle
  atualizarEncaixes(p, ap) {
    const s = p.sons, col = this.colunas(p);
    let c = col[0].includes(this.encFoco) ? 0 : 1, i = col[c].indexOf(this.encFoco);
    if (ap('menuCima') || ap('menuBaixo')) {
      const n = col[c].length;
      i = (i + (ap('menuCima') ? n - 1 : 1)) % n;
      this.encFoco = col[c][i]; s.interface('menuNavegar');
    }
    if ((ap('menuEsquerda') || ap('menuDireita')) && col[1 - c].length) {
      c = 1 - c; this.encFoco = col[c][Math.min(i, col[c].length - 1)]; s.interface('menuNavegar');
    }
    if (ap('sair')) { this.modo = 'pagina'; this.foco = this.botoes(p).indexOf('equipar'); s.interface('menuVoltar'); return; }
    if (!ap('confirmar')) return;
    const enc = this.encaixeFoco(p);
    p.hud.telas.ui.apertar('enc-' + enc.id);
    if (this.travado(p, enc)) { this.pedirCompra(p, { tipo: 'extra', preco: enc.preco, nome: p.f.textos.garagemSegundoEncaixe, icone: 'cadeado' }); return; }
    this.modo = 'pecas'; p.guia.atual = null;
    const l = this.pecasDe(p, enc), atual = this.escolha(p)[enc.id];
    this.pecaFoco = Math.max(0, l.indexOf(atual));
    s.interface('menuConfirmar');
  },

  atualizarPecas(p, ap) {
    const s = p.sons, enc = this.encaixeFoco(p), l = this.pecasDe(p, enc), n = l.length, nc = p.f.garagem.layout.equipar.grade.colunas;
    const antes = this.pecaFoco;
    if (ap('menuEsquerda')) this.pecaFoco = Math.max(0, this.pecaFoco - 1);
    if (ap('menuDireita')) this.pecaFoco = Math.min(n - 1, this.pecaFoco + 1);
    if (ap('menuCima') && this.pecaFoco - nc >= 0) this.pecaFoco -= nc;
    if (ap('menuBaixo')) this.pecaFoco = Math.min(n - 1, this.pecaFoco + nc);
    if (this.pecaFoco !== antes) s.interface('menuNavegar');
    if (ap('sair')) { this.modo = 'encaixes'; s.interface('menuVoltar'); return; }
    if (!ap('confirmar')) return;
    const id = l[this.pecaFoco], q = p.f.equipamentos[id], acao = this.acaoPeca(p, enc, id), t = p.f.textos, g = p.f.garagem;
    p.hud.telas.ui.apertar('peca-acao');
    if (acao === 'maximo') { s.tocar(g.sons.negado); this.avisar(t.garagemNivelMaximo); return; }
    if (acao === 'equipar') {
      if (!p.progresso.equipar(this.dono(p), enc.id, id)) { s.tocar(g.sons.negado); return; }
      s.tocar(g.sons.melhorar);
      this.avisar(formatar(t.garagemEquipado, { nome: q.nome }));
      if (this.ehDrone(p)) this.conferirCura(p, this.dono(p));
      return;
    }
    if (acao === 'comprar') { this.pedirCompra(p, { tipo: 'peca', id, preco: q.preco, nome: q.nome, icone: q.icone }); return; }
    // melhorar
    const nivel = this.nivelPeca(p, id), custo = this.custoPeca(p, id, nivel), saldo = this.saldo(p);
    if (saldo < custo) { s.tocar(g.sons.negado); this.avisar(formatar(t.garagemFaltamAviso, { n: custo - saldo })); return; }
    if (!p.progresso.melhorarPeca(id, custo, NIVEL_MAXIMO)) { s.tocar(g.sons.negado); return; }
    s.tocar(g.sons.melhorar);
    this.comecarGasto(saldo, custo);
  },

  // Abre a confirmação de compra (tanque, peça ou 2º encaixe); sem diamantes, diz quanto falta.
  pedirCompra(p, compra) {
    const saldo = this.saldo(p);
    if (saldo < compra.preco) { p.sons.tocar(p.f.garagem.sons.negado); this.avisar(formatar(p.f.textos.garagemFaltamAviso, { n: compra.preco - saldo })); return; }
    this.compra = compra; this.modoAntes = this.modo;
    this.modo = 'confirmar'; this.confirmarSim = false; p.sons.interface('menuConfirmar');
  },

  // Compra confirmada de peça (já vai para o encaixe) ou do 2º encaixe de módulo.
  comprarEquipamento(p) {
    const c = this.compra, pr = p.progresso, g = p.f.garagem, t = p.f.textos, antes = this.saldo(p), enc = this.encaixeFoco(p);
    const ok = c.tipo === 'peca' ? pr.comprarPeca(c.id, c.preco) : pr.comprarExtra(this.tipoDono(p), c.preco);
    if (!ok) { p.sons.tocar(g.sons.negado); return; }
    if (c.tipo === 'peca') { pr.equipar(this.dono(p), enc.id, c.id); if (this.ehDrone(p)) this.conferirCura(p, this.dono(p)); }
    p.sons.tocar(g.sons.comprar);
    this.comecarGasto(antes, c.preco);
    this.avisar(formatar(c.tipo === 'peca' ? t.garagemPecaComprada : t.garagemEncaixeComprado, { nome: c.nome }));
  },

  // ------------------------------------------------------------ desenho
  // Selos dos módulos equipados sobre a vitrine (página do veículo).
  desenharSelos(ctx, p, ui) {
    const c = this.caixaVeiculo, dono = this.dono(p);
    if (!c || !this.possui(p, dono)) return;
    const esc = this.escolha(p), l = [];
    for (const enc of this.listaEncaixes(p)) if (enc.tipo === 'modulo' && esc[enc.id]) l.push(esc[enc.id]);
    if (!l.length) return;
    const r = p.f.garagem.layout.equipar.selo, K = p.f.estilo.paleta.contorno, cx = (c.x0 + c.x1) / 2, y = Math.max(r + 120, c.y0 - r * 0.6);
    l.forEach((id, i) => {
      const x = cx + (i - (l.length - 1) / 2) * r * 2.5, nv = this.nivelPeca(p, id);
      ui.colar(ctx, ui.peca('selo|' + id + '|' + r, r * 2 + 12, r * 2 + 12, 4, (g) => {
        caminhoCirculo(g, r + 6, r + 6, r); g.fillStyle = p.f.ui.cores.verde.face; g.fill(); g.lineWidth = 6; g.strokeStyle = K; g.stroke();
        ui.iconeContornado(g, p.f.equipamentos[id].icone, r + 6, r + 6, r * 0.56, '#fff', 3);
      }), x - r - 6, y - r - 6);
      if (nv) ui.texto(ctx, String(nv), x + r * 0.75, y + r * 0.7, 30, { cor: '#fff' });
    });
  },

  // Cartões dos encaixes em volta do veículo.
  desenharEncaixes(ctx, p, telas) {
    const ui = telas.ui, L = p.f.garagem.layout.equipar, C = L.cartao, col = this.colunas(p), esc = this.escolha(p), lista = this.listaEncaixes(p);
    col.forEach((idx, c) => idx.forEach((i, k) => {
      const enc = lista[i], x = L.colunas[c] - C.largura / 2, foco = i === this.encFoco && this.modo === 'encaixes';
      let y = L.y + k * (C.altura + C.espaco);
      if (foco) {
        const t0 = ui.tempoFoco('enc-' + enc.id), pu = p.f.ui.foco.pulinho;
        if (t0 < pu.duracao) y -= Math.sin(t0 / pu.duracao * Math.PI) * 7;
        ui.anelFoco(ctx, x, y, C.largura, C.altura, 28);
      }
      ui.zona(x, L.y + k * (C.altura + C.espaco), C.largura, C.altura, { foco: i === this.encFoco, escolher: () => { this.encFoco = i; } });
      const id = esc[enc.id], trav = this.travado(p, enc), nv = id ? this.nivelPeca(p, id) : 0;
      ui.colar(ctx, this.pecaCartao(p, ui, enc, id, nv, trav, foco), x, y);
    }));
    // Y (especial): só mostra, não troca
    const f = p.f.veiculos[this.dono(p)];
    if (f && f.habilidades && f.habilidades.especial) {
      const h = f.habilidades.especial, b = p.f.controles.rotulos.especial, y = L.especialY, w = ui.largura(h.nome, 34) + (ui.dedo ? 0 : 80);
      if (!ui.dedo) ui.pintarBotaoControle(ctx, b, W / 2 - w / 2 + 22, y, 22);
      ui.texto(ctx, h.nome, W / 2 - w / 2 + (ui.dedo ? 0 : 58), y + 2, 34, { alinhar: 'left', cor: '#fff' });
    }
  },

  pecaCartao(p, ui, enc, id, nivel, trav, foco) {
    const C = p.f.garagem.layout.equipar.cartao, K = p.f.estilo.paleta.contorno, t = p.f.textos, w = C.largura, h = C.altura, q = id && p.f.equipamentos[id];
    return ui.peca('enc|' + this.dono(p) + '|' + enc.id + '|' + id + '|' + nivel + '|' + trav + '|' + foco, w, h, 5, (g) => {
      caminhoRetanguloArredondado(g, 0, 0, w, h, 28); g.fillStyle = trav ? '#d9c9a8' : foco ? '#ffedc0' : '#f3e3c3'; g.fill(); g.lineWidth = 6; g.strokeStyle = K; g.stroke();
      // rótulo do encaixe: botão do controle (ativos) ou "MÓDULO"
      if (enc.botao) ui.pintarBotaoControle(g, enc.botao, 46, 42, 26);
      else ui.escrita(g, t.garagemModulo, 22, 42, 26, p.f.ui.cores.laranja.face, K, 'left');
      const r = h * 0.27, cx = r + 24, cy = h * 0.58;
      if (trav) {
        ui.iconeContornado(g, 'cadeado', w / 2, h * 0.42, 34, p.f.ui.cores.amarelo.face, 4);
        const s = String(enc.preco), lc = ui.largura(s, 40);
        diamante(g, p.f.estilo, w / 2 - lc / 2 - 24, h * 0.76, 36);
        ui.escrita(g, s, w / 2 - lc / 2 + 6, h * 0.76 + 2, 40, ui.e.ui.diamante.claro, K, 'left');
        return;
      }
      caminhoCirculo(g, cx, cy, r); g.fillStyle = q ? p.f.ui.cores[enc.tipo === 'ativo' ? 'azul' : 'verde'].face : '#cbb994'; g.fill(); g.lineWidth = 5; g.stroke();
      if (q) ui.iconeContornado(g, q.icone, cx, cy, r * 0.58, '#fff', 3);
      else ui.iconeContornado(g, 'mais', cx, cy, r * 0.5, '#fff', 3);
      const xt = cx + r + 18;
      if (!q) { ui.escrita(g, t.garagemVazio, xt, cy, 34, '#8a7556', null, 'left'); return; }
      this.escritaCaixa(p, ui, g, q.nome, xt, cy - 26, w - xt - 16, 32, K, null, 2, 'left');
      for (let k = 0; k < NIVEL_MAXIMO; k++) { caminhoRetanguloArredondado(g, xt + k * 34, cy + 10, 28, 18, 7); g.fillStyle = k < nivel ? '#6fd24a' : '#cbb994'; g.fill(); g.lineWidth = 3.5; g.stroke(); }
    });
  },

  tamanhoNome(ui, s, larg, tam) { const l = ui.largura(s, tam); return l > larg ? Math.floor(tam * larg / l) : tam; },
  // Texto centrado em (x, y) que quebra ou diminui até caber na largura (nunca menor que layout.textoMinimo).
  escritaCaixa(p, ui, g, s, x, y, larg, tam, cor, contorno, linhas = 2, alinhar = 'center') {
    const q = ui.caber(s, tam, p.f.garagem.layout.textoMinimo, larg, linhas), lh = q.tam * 1.05;
    q.linhas.forEach((l, i) => ui.escrita(g, l, x, y + (i - (q.linhas.length - 1) / 2) * lh, q.tam, cor, contorno, alinhar));
  },

  // Prateleira de peças do encaixe escolhido + painel da peça em foco.
  desenharPecas(ctx, p, telas) {
    const ui = telas.ui, L = p.f.garagem.layout.equipar, G = L.grade, enc = this.encaixeFoco(p), l = this.pecasDe(p, enc), saldo = this.saldo(p);
    for (let i = 0; i < l.length; i++) {
      const id = l[i], x = G.x + (i % G.colunas) * (G.largura + G.espaco), foco = i === this.pecaFoco && this.modo === 'pecas';
      let y = G.y + Math.floor(i / G.colunas) * (G.altura + G.espaco);
      if (foco) {
        const t0 = ui.tempoFoco('peca-' + i), pu = p.f.ui.foco.pulinho;
        if (t0 < pu.duracao) y -= Math.sin(t0 / pu.duracao * Math.PI) * 7;
        ui.anelFoco(ctx, x, y, G.largura, G.altura, 26);
      }
      ui.zona(x, G.y + Math.floor(i / G.colunas) * (G.altura + G.espaco), G.largura, G.altura, { foco: i === this.pecaFoco, escolher: () => { this.pecaFoco = i; }, fazer: ['comprar', 'melhorar'].includes(this.acaoPeca(p, enc, id)) ? () => {} : undefined });   // toque: comprar, só no botão
      const possui = this.possuiPeca(p, id), nv = possui ? this.nivelPeca(p, id) : 0, onde = this.ondeEsta(p, id);
      const preco = p.f.equipamentos[id].preco, pode = possui || preco <= saldo;
      ui.colar(ctx, this.pecaPrateleira(p, ui, enc, id, possui, nv, onde, pode, foco), x, y);
    }
    this.painelPeca(ctx, p, telas, enc, l[this.pecaFoco]);
  },

  pecaPrateleira(p, ui, enc, id, possui, nivel, onde, pode, foco) {
    const G = p.f.garagem.layout.equipar.grade, K = p.f.estilo.paleta.contorno, q = p.f.equipamentos[id], w = G.largura, h = G.altura;
    const encOutro = onde && onde !== enc.id ? this.listaEncaixes(p).find((e) => e.id === onde) : null, rot = encOutro ? encOutro.id : '';
    return ui.peca('prat|' + id + '|' + possui + '|' + nivel + '|' + onde + '|' + enc.id + '|' + pode + '|' + foco, w, h, 5, (g) => {
      caminhoRetanguloArredondado(g, 0, 0, w, h, 26); g.fillStyle = foco ? '#ffedc0' : '#f3e3c3'; g.fill(); g.lineWidth = 6; g.strokeStyle = K; g.stroke();
      const r = h * 0.24, cx = w / 2, cy = h * 0.32;
      caminhoCirculo(g, cx, cy, r); g.fillStyle = possui ? p.f.ui.cores[enc.tipo === 'ativo' ? 'azul' : 'verde'].face : '#b9a684'; g.fill(); g.lineWidth = 5; g.stroke();
      ui.iconeContornado(g, q.icone, cx, cy, r * 0.6, '#fff', 3);
      this.escritaCaixa(p, ui, g, q.nome, cx, h * 0.69, w - 24, 30, K, null);
      const yb = h * 0.85;
      if (onde === enc.id) ui.iconeContornado(g, 'certo', cx, yb, 22, '#6fd24a', 4);
      else if (encOutro) {
        // está no outro encaixe: botão do controle (LB, A...) ou engrenagem + "Módulo 2"
        const s = encOutro.botao ? (ui.dedo ? encOutro.botao : '') : p.f.textos.garagemModuloN.replace('{n}', encOutro.id.slice(1)), ls = s ? ui.largura(s, 28) : 0, x0 = cx - (ls + 44) / 2;
        if (encOutro.botao && !ui.dedo) ui.pintarBotaoControle(g, encOutro.botao, cx, yb, 20);
        else { ui.iconeContornado(g, 'engrenagem', x0 + 16, yb, 15, '#8a7556', 3); ui.escrita(g, s, x0 + 42, yb + 1, 28, '#8a7556', null, 'left'); }
      }
      else if (!possui) {
        const s = String(q.preco), lc = ui.largura(s, 32);
        diamante(g, p.f.estilo, cx - lc / 2 - 20, yb, 28);
        ui.escrita(g, s, cx - lc / 2 + 6, yb + 2, 32, pode ? ui.e.ui.diamante.claro : '#ff9d7a', K, 'left');
      }
      if (possui && onde !== enc.id && !rot) for (let k = 0; k < NIVEL_MAXIMO; k++) { caminhoRetanguloArredondado(g, cx - 85 + k * 34, yb - 9, 28, 18, 7); g.fillStyle = k < nivel ? '#6fd24a' : '#cbb994'; g.fill(); g.lineWidth = 3.5; g.strokeStyle = K; g.stroke(); }
      // "cadeado" leve: sem diamantes para comprar
      if (!possui && !pode) { caminhoRetanguloArredondado(g, 0, 0, w, h, 26); g.fillStyle = 'rgba(60,40,30,0.25)'; g.fill(); }
    });
  },

  // Painel da direita: nome, efeito, bolinhas, Poder antes → depois e o botão de contexto.
  painelPeca(ctx, p, telas, enc, id) {
    if (!id) return;
    const ui = telas.ui, t = p.f.textos, b = t.botoes, L = p.f.garagem.layout, P = L.painelDireito, K = p.f.estilo.paleta.contorno, q = p.f.equipamentos[id];
    const acao = this.acaoPeca(p, enc, id), nivel = this.nivelPeca(p, id), cx = P.x + P.largura / 2, saldo = this.saldo(p);
    const antes = this.poderPagina(p), depois = acao === 'maximo' ? antes : this.poderDepois(p, enc, id, acao);
    const custo = acao === 'comprar' ? q.preco : acao === 'melhorar' ? this.custoPeca(p, id, nivel) : 0, falta = custo - saldo;
    const semAurora = !p.f.ui.aurora.guia, mais = semAurora ? 90 : 0;   // sem a Aurora, a explicação entra no painel
    const hp = 640 + mais + (falta > 0 ? 40 : 0);
    ui.painel(ctx, P.x, P.y, P.largura, hp);
    ui.colar(ctx, ui.peca('det|' + id + '|' + nivel + '|' + acao + '|' + antes + '|' + depois, P.largura, 400 + mais, 0, (g) => {
      if (semAurora) this.escritaCaixa(p, ui, g, q.explica, P.largura / 2, 440, P.largura - 40, 30, K, null, 3);
      const w = P.largura;
      this.escritaCaixa(p, ui, g, q.nome, w / 2, 52, w - 40, 44, '#fff', K, 1);
      const r = 70; caminhoCirculo(g, w / 2, 160, r); g.fillStyle = p.f.ui.cores[enc.tipo === 'ativo' ? 'azul' : 'verde'].face; g.fill(); g.lineWidth = 6; g.strokeStyle = K; g.stroke();
      ui.iconeContornado(g, q.icone, w / 2, 160, r * 0.6, '#fff', 4);
      // efeito agora (ou o da compra) e o do próximo nível
      const n0 = numeroPeca(q, nivel), nTxt = acao === 'melhorar' ? textoAntesDepois(q.mostrar.texto, n0, numeroPeca(q, nivel + 1)) : formatar(q.mostrar.texto, { n: n0 });
      this.escritaCaixa(p, ui, g, nTxt, w / 2, 264, w - 40, 32, K, null);
      for (let k = 0; k < NIVEL_MAXIMO; k++) { caminhoRetanguloArredondado(g, w / 2 - 85 + k * 34, 300, 28, 18, 7); g.fillStyle = k < nivel ? '#6fd24a' : '#cbb994'; g.fill(); g.lineWidth = 3.5; g.stroke(); }
      // Poder antes → depois
      const s = antes === depois ? formatar(t.garagemPoder, { n: antes }) : formatar(t.garagemPoder, { n: antes }) + ' → ' + depois;
      const tp = 32, lp = ui.largura(s, tp) + tp * 2.5;
      caminhoRetanguloArredondado(g, w / 2 - lp / 2, 336, lp, tp * 1.6, tp * 0.8);
      g.fillStyle = p.f.ui.cores.laranja.face; g.fill(); g.lineWidth = 5; g.strokeStyle = K; g.stroke();
      ui.iconeContornado(g, 'raio', w / 2 - lp / 2 + tp, 336 + tp * 0.8, tp * 0.46, '#fff', 3);
      ui.escrita(g, s, w / 2 - lp / 2 + tp * 1.75, 338 + tp * 0.8, tp, '#fff', K, 'left');
    }), P.x, P.y);
    const cor = { comprar: 'azul', equipar: 'verde', melhorar: 'laranja', maximo: 'cinza' }[acao];
    const icone = { comprar: 'carrinho', equipar: 'certo', melhorar: 'mais', maximo: 'estrela' }[acao];
    const texto = acao === 'maximo' ? t.garagemMaximo : b[acao];
    const yb = P.y + 500 + mais;
    ui.zonaBotao(cx, yb, P.largura - 56, L.alturaBotao);
    ui.botao(ctx, 'peca-acao', cx, yb, P.largura - 56, L.alturaBotao, { texto, icone, cor, ativo: acao !== 'maximo' && falta <= 0, foco: this.modo === 'pecas', tam: 44,
      chave: custo ? custo : '', direita: null });
    if (custo && falta <= 0) {
      const dy = ui.dedo ? 8 : 0, sc = String(custo), lc = ui.largura(sc, 30);
      ui.diamante(ctx, cx - lc / 2 - 20, yb + 90 + dy, 28);
      ui.texto(ctx, sc, cx - lc / 2 + 6, yb + 92 + dy, 30, { alinhar: 'left', cor: ui.e.ui.diamante.claro });
    }
    if (falta > 0) {
      const w1 = ui.largura(b.faltam, 32), w2 = ui.largura(String(falta), 38), x0 = cx - (w1 + 64 + w2) / 2;
      ui.texto(ctx, b.faltam, x0, yb + 108, 32, { alinhar: 'left', cor: '#ff9d7a' });
      ui.diamante(ctx, x0 + w1 + 34, yb + 106, 36);
      ui.texto(ctx, falta, x0 + w1 + 62, yb + 108, 38, { alinhar: 'left', cor: p.f.estilo.ui.diamante.claro });
    }
  }
};
