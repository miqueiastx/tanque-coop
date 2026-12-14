// ============================================================================
// MENUS — menu principal, seleção de fase, opções, "apagar progresso" e as
// escolhas da tela de resultado. Tudo pelo direcional + A (confirmar) e
// B (voltar). Os textos vêm de data/textos.js; o desenho fica em src/game/telas.js.
// A garagem tem controle próprio (src/game/garagem.js).
// ============================================================================
import { Garagem } from './garagem.js';

export const ESTADOS_MENU = ['menu', 'fases', 'garagem', 'opcoes', 'apagar', 'historia'];
export const ITENS_PRINCIPAL = ['fases', 'garagem', 'semFim', 'historia', 'opcoes', 'apagar'];
export const ITENS_OPCOES = ['musica', 'efeitos', 'vozes', 'legendas', 'apresentacaoChefe', 'voltar'];
// Opções de escolha (não volume): valores possíveis, na ordem em que ◀ ▶ alternam.
export const ESCOLHAS_OPCOES = { legendas: [true, false], apresentacaoChefe: ['primeira', 'sempre'] };

export class Menus {
  constructor() {
    this.principal = 0;     // item escolhido no menu principal
    this.fase = 0;          // card escolhido na seleção de fase
    this.opcoes = 0;
    this.historia = 0;      // cena escolhida no menu História
    this.apagar = { etapa: 1, sim: false };  // confirmação dupla
    this.aviso = '';        // mensagem curta (ex.: "Progresso apagado")
    this.avisoTempo = 0;
    this.garagem = new Garagem();
  }

  abrir() { this.avisoTempo = 0; }

  avisar(texto, tempo) { this.aviso = texto; this.avisoTempo = tempo || 2.5; }

  atualizar(p, dt) {
    const ent = p.entrada, s = p.sons, t = p.f.textos;
    const ap = (a) => ent.alguemApertou(a);
    if (this.avisoTempo > 0) this.avisoTempo -= dt;
    const navegar = (atual, n, menos, mais) => {
      let i = atual;
      if (ap(menos)) i = (i + n - 1) % n;
      if (ap(mais)) i = (i + 1) % n;
      if (i !== atual) s.interface('menuNavegar');
      return i;
    };

    switch (p.estado) {
      case 'garagem': this.garagem.atualizar(p, dt); return;
      case 'menu': {
        this.principal = navegar(this.principal, ITENS_PRINCIPAL.length, 'menuCima', 'menuBaixo');
        if (ap('sair')) { p.irParaEntrada(); return; }
        if (!ap('confirmar')) return;
        s.interface('menuConfirmar');
        const item = ITENS_PRINCIPAL[this.principal];
        if (item === 'fases') { p.estado = 'fases'; this.fase = this.faseSugerida(p); }
        else if (item === 'garagem') this.abrirGaragem(p);
        else if (item === 'semFim') p.jogar({ tipo: 'semFim' });
        else if (item === 'opcoes') { p.estado = 'opcoes'; this.opcoes = 0; }
        else if (item === 'historia') { p.estado = 'historia'; this.historia = 0; }
        else if (item === 'apagar') { p.estado = 'apagar'; this.apagar = { etapa: 1, sim: false }; }
        return;
      }
      case 'fases': {
        const ordem = p.f.ordemFases;
        // O direcional segue o caminho do mapa: vai para o marcador vizinho
        // (anterior ou próximo) que está na direção apertada.
        const dir = ap('menuEsquerda') ? [-1, 0] : ap('menuDireita') ? [1, 0] : ap('menuCima') ? [0, -1] : ap('menuBaixo') ? [0, 1] : null;
        if (dir) {
          const novo = this.vizinhoNoCaminho(p, dir);
          if (novo !== this.fase) { this.fase = novo; s.interface('menuNavegar'); }
        }
        if (ap('sair')) { p.estado = 'menu'; s.interface('menuConfirmar'); return; }
        if (!ap('confirmar')) return;
        const id = ordem[this.fase];
        if (!p.progresso || p.progresso.liberada(id)) { s.interface('menuConfirmar'); p.jogar({ tipo: 'fase', id }); }
        else { s.interface('menuNavegar'); this.avisar(t.faseBloqueadaAviso); }
        return;
      }
      case 'opcoes': {
        this.opcoes = navegar(this.opcoes, ITENS_OPCOES.length, 'menuCima', 'menuBaixo');
        const item = ITENS_OPCOES[this.opcoes];
        const escolhas = ESCOLHAS_OPCOES[item];
        if (escolhas) {
          // legendas / apresentação: ◀ ▶ ou A alternam; fica salvo no progresso
          if (ap('menuEsquerda') || ap('menuDireita') || ap('confirmar')) {
            const atual = p.opcaoHistoria(item), i = escolhas.indexOf(atual);
            const d = ap('menuEsquerda') ? -1 : 1;
            if (p.progresso) p.progresso.definirOpcao(item, escolhas[(i + d + escolhas.length) % escolhas.length]);
            s.interface(ap('confirmar') ? 'menuConfirmar' : 'menuNavegar');
          }
          if (ap('sair')) { p.estado = 'menu'; s.interface('menuConfirmar'); }
          return;
        }
        if (item !== 'voltar') {
          let d = 0;
          if (ap('menuEsquerda')) d = -1;
          if (ap('menuDireita')) d = 1;
          if (d && s.mudarVolume(item, d)) s.interface('menuNavegar');
        }
        if (ap('sair') || (ap('confirmar') && item === 'voltar')) { p.estado = 'menu'; s.interface('menuConfirmar'); return; }
        if (ap('confirmar')) { s.alternarMudo(item); s.interface('menuConfirmar'); }
        return;
      }
      case 'historia': {
        // Lista das cenas: as liberadas tocam com A; as outras aparecem bloqueadas.
        const ordem = p.f.historia.ordem;
        this.historia = navegar(this.historia, ordem.length, 'menuCima', 'menuBaixo');
        if (ap('sair')) { p.estado = 'menu'; s.interface('menuConfirmar'); return; }
        if (!ap('confirmar')) return;
        const id = ordem[this.historia];
        if (this.cenaLiberada(p, id)) { s.interface('menuConfirmar'); p.tocarCena(id); }
        else { s.interface('menuNavegar'); this.avisar(t.historiaBloqueada); }
        return;
      }
      case 'apagar': {
        const a = this.apagar;
        if (ap('menuEsquerda') || ap('menuDireita') || ap('menuCima') || ap('menuBaixo')) { a.sim = !a.sim; s.interface('menuNavegar'); }
        if (ap('sair')) { p.estado = 'menu'; s.interface('menuConfirmar'); return; }
        if (!ap('confirmar')) return;
        s.interface('menuConfirmar');
        if (!a.sim) { p.estado = 'menu'; return; }
        if (a.etapa === 1) { a.etapa = 2; a.sim = false; return; }   // segunda confirmação começa em "Cancelar"
        if (p.progresso) p.progresso.apagar();
        this.fase = 0;
        p.estado = 'menu';
        this.avisar(t.progressoApagado);
      }
    }
  }

  // Cena liberada no menu História: já vista, ou a abertura, ou a vitória de uma
  // fase concluída (a fase cuja ficha tem cenaVitoria = id).
  cenaLiberada(p, id) {
    const pr = p.progresso;
    if (!pr || id === 'abertura' || pr.cenaVista(id)) return true;
    return p.f.ordemFases.some((f) => p.f.fases[f].cenaVitoria === id && pr.concluida(f));
  }

  abrirGaragem(p) { p.estado = 'garagem'; this.garagem.abrir(p); }

  vizinhoNoCaminho(p, dir) {
    const ordem = p.f.ordemFases, mk = p.f.mapaFases.marcadores, i = this.fase, a = mk[ordem[i]];
    let melhor = i, nota = 0.25;
    for (const j of [i - 1, i + 1]) {
      if (j < 0 || j >= ordem.length) continue;
      const b = mk[ordem[j]], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1;
      const n = (dx * dir[0] + dy * dir[1]) / d;
      if (n > nota) { nota = n; melhor = j; }
    }
    if (melhor !== i) return melhor;
    // nenhum vizinho naquela direção: direita/baixo = próxima, esquerda/cima = anterior
    const passo = dir[0] + dir[1] > 0 ? 1 : -1;
    return Math.max(0, Math.min(ordem.length - 1, i + passo));
  }

  // Fase sugerida ao abrir a seleção: a primeira liberada e ainda não concluída.
  faseSugerida(p) {
    const ordem = p.f.ordemFases, pr = p.progresso;
    if (!pr) return 0;
    let ultima = 0;
    for (let i = 0; i < ordem.length; i++) {
      if (!pr.liberada(ordem[i])) break;
      ultima = i;
      if (!pr.concluida(ordem[i])) return i;
    }
    return ultima;
  }

  // Tela de resultado: Próxima fase / Jogar de novo / Garagem / Menu.
  atualizarResultado(p) {
    const r = p.resultado;
    if (!r) return;
    const ent = p.entrada, s = p.sons;
    if (r.novaLiberada && !r.somLiberada) { r.somLiberada = true; s.interface('faseLiberada'); }
    const n = r.opcoes.length;
    let i = r.indice;
    if (ent.alguemApertou('menuEsquerda') || ent.alguemApertou('menuCima')) i = (i + n - 1) % n;
    if (ent.alguemApertou('menuDireita') || ent.alguemApertou('menuBaixo')) i = (i + 1) % n;
    if (i !== r.indice) { r.indice = i; s.interface('menuNavegar'); }
    if (!ent.alguemApertou('confirmar')) return;
    s.interface('menuConfirmar');
    const op = r.opcoes[r.indice];
    if (op === 'proxima') { this.fase = p.f.ordemFases.indexOf(r.proxima); p.jogar({ tipo: 'fase', id: r.proxima }); }
    else if (op === 'denovo') p.jogar(p.selecao);
    else if (op === 'garagem') { p.irParaMenu(); this.abrirGaragem(p); }
    else p.irParaMenu();
  }
}
