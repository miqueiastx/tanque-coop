# Guia de estilo visual

O jogo tem um visual **cartoon colorido e vibrante**, legível na TV a 3 m. A referência são as imagens de
cenário do usuário (processadas em `assets/cenarios/campos/`): **cores chapadas**, **uma sombra simples** e
**contorno marrom-escuro médio e suave** (nunca preto grosso). Tudo o que é desenhado por código (terreno,
menus, HUD, ícones e, nas próximas etapas, tanques, projéteis e efeitos) segue este guia para combinar com as
imagens. A arte é 100% original: não copie personagens, veículos, ícones, layout ou identidade de nenhum jogo.

Os números ficam em **`data/estilo.js`**; as funções de desenho que os usam ficam em **`src/engine/desenho.js`**.

## Paleta

Tirada das imagens de referência por amostragem (ver `ferramentas/processar_cenario.py` para as imagens).

| Uso | Cor | Nome na ficha |
|---|---|---|
| Contorno de tudo | `#4e3020` | `paleta.contorno` |
| Contorno de detalhes / coisas distantes | `#7a5236` | `paleta.contornoSuave` |
| Sombra chapada | marrom 30% | `paleta.sombra` |
| Brilho chapado | branco 35% | `paleta.brilho` |
| Céu (topo → horizonte) | `#61c1f1` → `#aedef0` → `#faece4` | `ceuTopo`, `ceuMeio`, `horizonte` |
| Nuvem | `#fefbf1` / sombra `#dfeaf3` | `nuvem`, `nuvemSombra` |
| Montanhas | `#c8cee4` / `#8a9bc5` | `montanhaClara`, `montanhaEscura` |
| Grama | `#9fc84a` / `#88ab3d` / `#6f9339` | `gramaViva`, `grama`, `gramaEscura` |
| Terra (camadas do chão) | `#b07a44` / `#8e5f35` / `#6b4328` | `terra`, `terraMedia`, `terraFunda` |
| Estrada | `#cab072` | `estrada` |
| Madeira | `#966941` / `#6e4a2c` | `madeira`, `madeiraEscura` |
| Telhado, parede, pedra, feno | `#b05139`, `#d1b99a`, `#ab9c84`, `#d09f47` | `telhado`, `parede`, `pedra`, `feno` |

**Times** (para a etapa 3, tanques e projéteis): jogador verde-oliva vivo (`#6fb23f`, claro `#9bd65e`,
escuro `#467a28`, destaque amarelo `#ffd23f`); inimigo vermelho-tijolo (`#d4553a`, `#f2865f`, `#93331f`).
Os dois sempre com o mesmo contorno marrom. Verde e vermelho também diferem bem em claro/escuro, para quem
não distingue as duas cores.

**Interface:** painel creme `#fff3dc` (como a parede da casa), botão amarelo-feno `#f6c453` com sombra
`#c98f2a`, foco com anel **branco** + brilho **amarelo** pulsando, texto branco com contorno marrom.
Diamante (dinheiro do jogo): azul/ciano `#38c9f5`, claro `#b6f1ff`, escuro `#1279b8`.

## Contorno

- Cor: sempre `paleta.contorno` (marrom). Detalhes internos e o que está longe: `contornoSuave`.
- Espessura em pixels de tela pelo maior lado do desenho: **3 px** (< 60 px), **5 px** (< 200 px), **7 px**
  (maior). Função: `espessuraContorno(estilo, tamanho)`.
- No mundo (metros), terreno e objetos desenhados por código: `contornoMundo` (0,09 m ≈ 4 px).
- Cantos e pontas arredondados (`lineJoin = 'round'`).

## Sombreado

Uma sombra chapada por forma, sem degradê: a forma é pintada na cor da sombra e, por cima, a cor base um
pouco deslocada para **cima/esquerda**; sobra uma "lua" de sombra **embaixo/direita** (a luz vem de cima à
esquerda, como nas imagens). Opcionalmente, um brilho chapado no lado da luz. Função: `forma(ctx, caminho, op)`.

## Raios

Botão 26 px, painel 34 px, ícone 18 px, barra 12 px (`raios`).

## Tipografia

- **Fredoka** (SIL Open Font License 1.1), arredondada e grossa, em `vendor/fontes/fredoka/` com a licença
  (`OFL.txt`). Carregada pelo próprio jogo (`@font-face` no `index.html`), sem CDN. Enquanto carrega ou se
  falhar, usa a fonte reserva (`fonte.reserva`).
- Peso 600 para texto, 700 para títulos e botões.
- **Todo texto tem contorno marrom** (16% do tamanho, mínimo 4 px). Função: `texto(ctx, estilo, ...)`.
- Tamanhos na tela lógica 1920×1080: título 128, subtítulo 56, botão 54, texto 40, pequeno 32,
  **mínimo 28** (nada menor: ilegível a 3 m).

## Funções de desenho (`src/engine/desenho.js`)

| Função | O que faz |
|---|---|
| `forma(ctx, caminho, op)` | preenche, sombra chapada, brilho opcional e contorno |
| `caminhoRetanguloArredondado`, `caminhoCirculo`, `caminhoPoligono` | caminhos para `forma` |
| `texto(ctx, estilo, s, x, y, tam, op)` | texto com contorno |
| `painel`, `botao`, `barra` | peças de interface (botão com estado de foco) |
| `diamante`, `estrela` | ícones |
| `preRenderizar(w, h, desenhar)` | desenha uma vez num canvas fora da tela (para o que é estático) |

## Desempenho (Xbox One)

- Nada de `shadowBlur`, filtros ou gradientes criados a cada quadro.
- O que é estático (terreno, objetos, fundos, ícones repetidos) é **pré-renderizado** uma vez em canvases fora
  da tela e desenhado com `drawImage`.
- Imagens em WebP (suportado pelo Edge do Xbox).

## Para as próximas etapas

- **Etapa 2 (garagem):** usar `painel`, `botao`, `texto`, `diamante`; cartões creme com contorno.
- **Etapa 3 (tanques, drone, inimigos, projéteis, efeitos):** formas com `forma()`, cores de `times`,
  contorno `contornoMundo`; explosões em 2–3 tons chapados (amarelo `#ffd23f`, laranja, marrom), sem degradê.
- **Etapa 4 (terreno destrutível):** o terreno já é desenhado em blocos pré-renderizados (faixa de grama
  com contorno + camadas de terra); um buraco só precisa redesenhar os blocos afetados.
