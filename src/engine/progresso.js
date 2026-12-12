// ============================================================================
// PROGRESSO SALVO — guarda um objeto do jogo no localStorage do navegador.
// Genérico: o motor não sabe o que está sendo salvo. Quem usa entrega:
//   chave     nome no localStorage
//   versao    número do formato atual (sobe quando o formato muda)
//   padrao()  objeto novo, para a primeira vez ou depois de "apagar"
//   migrar(dados, versaoAntiga)  (opcional) converte um formato antigo
//   importar(dados)  (opcional) completa o objeto novo com dados soltos de
//                    versões antigas do jogo (ex.: uma chave separada)
// Tudo dentro de try/catch: se o navegador não deixar ler ou gravar (modo
// privado, cota cheia, bloqueio), o jogo continua normal e "disponivel" fica
// falso para a interface avisar "Progresso não será salvo".
// ============================================================================

function armazenamento() {
  try {
    const ls = window.localStorage;
    const teste = '__teste_progresso__';
    ls.setItem(teste, '1');
    ls.removeItem(teste);
    return ls;
  } catch (e) {
    return null;
  }
}

export function criarProgresso({ chave, versao, padrao, migrar, importar }) {
  let ls = armazenamento();
  let disponivel = !!ls;
  let dados = null;

  function carregar() {
    let lido = null, migrou = false;
    if (ls) {
      try { lido = JSON.parse(ls.getItem(chave) || 'null'); } catch (e) { lido = null; }
    }
    if (lido && typeof lido === 'object' && typeof lido.versao === 'number') {
      if (lido.versao < versao && migrar) {
        try { lido = migrar(lido, lido.versao); migrou = true; } catch (e) { lido = null; }
      }
      if (lido && lido.versao > versao) lido = null; // salvo por uma versão mais nova: não arrisca
    } else {
      lido = null;
    }
    const novo = padrao();
    if (!lido && importar) {
      try { importar(novo, ls); } catch (e) { /* ignora */ }
      dados = novo;
      dados.versao = versao;
      salvar();
      return;
    }
    dados = lido ? completar(novo, lido) : novo;
    dados.versao = versao;
    if (migrou) salvar();   // grava logo no formato novo
  }

  // Campos novos do padrão que não existiam no salvo entram com o valor padrão.
  function completar(base, lido) {
    for (const k of Object.keys(lido)) {
      const b = base[k], l = lido[k];
      if (b && l && typeof b === 'object' && typeof l === 'object' && !Array.isArray(b)) base[k] = completar(b, l);
      else base[k] = l;
    }
    return base;
  }

  function salvar() {
    if (!ls) { disponivel = false; return false; }
    try {
      ls.setItem(chave, JSON.stringify(dados));
      disponivel = true;
      return true;
    } catch (e) {
      disponivel = false;
      return false;
    }
  }

  carregar();

  return {
    get dados() { return dados; },
    get disponivel() { return disponivel; },
    salvar,
    // Volta tudo ao padrão (e grava).
    apagar() {
      dados = padrao();
      dados.versao = versao;
      if (ls) { try { ls.removeItem(chave); } catch (e) { /* ignora */ } }
      return salvar();
    },
    recarregar: carregar
  };
}
