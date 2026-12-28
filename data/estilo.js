// ============================================================================
// ESTILO VISUAL — paleta, contornos, sombras, raios e tipografia.
// ----------------------------------------------------------------------------
// Explicado em docs/GUIA-DE-ESTILO.md. A paleta foi tirada das imagens de
// referência do cenário (imagens/, processadas em assets/cenarios/campos/):
// cartoon colorido, cores chapadas com uma sombra simples e CONTORNO
// MARROM-ESCURO médio (nunca preto grosso). Tudo o que é desenhado por código
// (terreno, menus, HUD, ícones e, nas próximas etapas, tanques e efeitos) usa
// estes valores para combinar com as imagens.
// Cores em hexadecimal ('#rrggbb') ou rgba(...) quando precisa de transparência.
// ============================================================================
export default {
  // ------------------------------------------------------------- paleta base
  paleta: {
    // Contorno e sombras (tirados das bordas dos objetos da folha)
    contorno: '#4e3020',        // marrom-escuro: TODO contorno do jogo
    contornoSuave: '#7a5236',   // contorno de detalhes internos e coisas distantes
    sombra: 'rgba(78, 48, 32, 0.30)',   // sombra chapada (lado de baixo/direito)
    brilho: 'rgba(255, 255, 255, 0.35)', // brilho chapado (lado de cima/esquerdo)

    // Céu e fundo
    ceuTopo: '#61c1f1',
    ceuMeio: '#aedef0',
    horizonte: '#faece4',
    nuvem: '#fefbf1',
    nuvemSombra: '#dfeaf3',
    montanhaClara: '#c8cee4',
    montanhaEscura: '#8a9bc5',

    // Campo
    gramaViva: '#9fc84a',       // topo da grama (luz)
    grama: '#88ab3d',
    gramaEscura: '#6f9339',
    arbusto: '#789a48',
    estrada: '#cab072',
    terra: '#b07a44',           // camadas de terra do chão jogável
    terraMedia: '#8e5f35',
    terraFunda: '#6b4328',
    pedrinha: '#c9a982',

    // Materiais
    madeira: '#966941',
    madeiraEscura: '#6e4a2c',
    telhado: '#b05139',
    parede: '#d1b99a',
    pedra: '#ab9c84',
    feno: '#d09f47'
  },

  // ------------------------------------------------------------- times
  // Para as etapas seguintes (tanques e projéteis): jogador = verde-oliva vivo,
  // inimigo = vermelho-tijolo. Sempre com o mesmo contorno marrom.
  times: {
    jogador: { base: '#6fb23f', claro: '#9bd65e', escuro: '#467a28', destaque: '#ffd23f' },
    inimigo: { base: '#d4553a', claro: '#f2865f', escuro: '#93331f', destaque: '#3a2a22' }
  },

  // ------------------------------------------------------------- interface
  ui: {
    painel: '#fff3dc',          // creme (como as paredes da casa)
    painelEscuro: 'rgba(52, 32, 20, 0.82)',  // atrás do HUD, quando precisa de contraste
    painelBorda: '#4e3020',
    botao: '#f6c453',           // amarelo-feno
    botaoClaro: '#ffe08a',
    botaoSombra: '#c98f2a',
    botaoInativo: '#d9cbb3',
    foco: '#ffffff',            // anel do botão escolhido (bem visível na TV)
    focoBrilho: '#ffe36b',
    texto: '#ffffff',           // texto principal (com contorno marrom)
    textoEscuro: '#4e3020',     // texto sobre painel creme
    textoDestaque: '#ffd23f',
    textoApagado: '#c9b79b',
    perigo: '#e0533a',
    sucesso: '#6fb23f',
    vida: '#6fd24a',
    vidaBaixa: '#ff5a3c',
    energia: '#41b8f0',
    especial: '#ffc23a',
    chefe: '#e0533a',
    fundoBarra: '#3a2416',
    rastroBarra: '#fff0c9',     // o que a barra de vida acabou de perder (v0.36.1)
    sombraBarra: 'rgba(70, 20, 10, 0.2)',   // sombra leve na parte de baixo das barras
    cobrir: 'rgba(40, 24, 14, 0.62)', // véu atrás de menus sobre o jogo
    // Diamante (dinheiro do jogo): azul/ciano brilhante
    diamante: { claro: '#b6f1ff', ciclo: 3.2, atraso: 1.5 }   // claro = cor dos números; ciclo e atraso (s) = os dois brilhos da pedra no saldo e nos prêmios grandes
  },

  // ------------------------------------------------------------- contornos
  // Espessura em pixels de tela (tela lógica 1920x1080) conforme o tamanho do
  // desenho (maior lado): pequeno < 60 px, médio < 200 px, grande o resto.
  contorno: { pequeno: 3, medio: 5, grande: 7, limitePequeno: 60, limiteMedio: 200 },
  // No mundo (metros): contorno de terreno, objetos e veículos desenhados por código.
  contornoMundo: 0.09,

  // ------------------------------------------------------------- sombreado
  // Sombra chapada: a forma é pintada na cor escura e por cima a cor base
  // deslocada para cima/esquerda; sobra uma "lua" de sombra embaixo/direita.
  sombreado: { deslocamento: 0.12 },   // fração do tamanho da forma

  // ------------------------------------------------------------- raios
  raios: { botao: 26, painel: 34, icone: 18, barra: 12 },

  // ------------------------------------------------------------- tipografia
  // Fredoka (SIL Open Font License, vendor/fontes/fredoka/). Arredondada e grossa.
  // Na TV a 3 m: nada abaixo de "minimo". Todo texto tem contorno marrom.
  fonte: {
    familia: 'Fredoka',
    reserva: '"Segoe UI", Arial, sans-serif',   // enquanto a fonte carrega / se falhar
    peso: 600,
    pesoTitulo: 700,
    contorno: 0.16,          // espessura do contorno do texto = tamanho × isto
    contornoMinimo: 4,
    tamanhos: { titulo: 128, subtitulo: 56, botao: 54, texto: 40, pequeno: 32, minimo: 28 }
  }
};
