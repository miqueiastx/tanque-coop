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

## Veículos, aeronaves, torres e efeitos (v0.5.0)

Todos desenhados **por código, de perfil**, seguindo as referências em `imagens/referencias/` (que não entram
no jogo). Mesma regra do resto: contorno marrom-escuro, cores chapadas com um tom de luz e um de sombra,
sem degradê.

- **Lado do jogador** (`'amigavel'` em `data/visuais.js`): verde-oliva claro, formas arredondadas, rebites
  claros, tambor no para-lama, farol, robô de cabeça redonda branca com olhos ciano que brilham e piscam.
- **Lado inimigo** (`'brutal'`): vermelho-escuro e carvão, formas angulares, espinhos de metal, manchas de
  ferrugem, riscos, robô de visor vermelho. Os chefes usam a mesma linguagem, maiores, cada um com uma
  marca própria (Colosso: carvão, aríete e chaminés; Fortaleza: casamata de concreto com sacos de areia;
  Mamute: neve no teto, presas de marfim, visor azul-gelo). As torres seguem o lado inimigo (pé de concreto,
  corpo blindado, faixa de perigo, visor).
- **Aliados no ar** (drone e helicóptero): azul-claro e branco, arredondados, olho/cabine ciano, rotores com
  marcas de giro, esquis cinza.
- **Projéteis e efeitos**: granada ogival com cinta de latão; traçante amarelo; míssil branco com aletas e
  rastro de fumaça; bomba redonda com faixa colorida. Explosão = clarão creme + bolas de fogo nas cores
  quentes da ficha + fumaça nas cores acinzentadas + faíscas amarelas (`#ffd23f`).
- **Peças separadas**: casco, torre, cano, rodas, esteira, tampa, piloto e antena são peças com âncora
  própria (`src/engine/arte-veiculo.js`), prontas para a futura etapa de destruição (peças voando).
- **Dano**: a piscada tinge a silhueta em 45% (o Tatu continua verde); o piloto se abaixa na escotilha; com
  menos de 30% de vida sai fumaça preta.

## Desempenho (Xbox One)

- Nada de `shadowBlur`, filtros ou gradientes criados a cada quadro.
- O que é estático (terreno, objetos, fundos, ícones repetidos) é **pré-renderizado** uma vez em canvases fora
  da tela e desenhado com `drawImage`.
- Veículos, torres, aeronaves e projéteis: cada peça parada é pré-renderizada uma vez por ficha (cache) no
  tamanho do zoom normal e depois só movida/girada/espelhada. Por quadro, só a esteira (um caminho com
  traço pontilhado andando), os olhos e a antena são desenhados. Partículas são bolinhas pré-desenhadas
  por cor; o limite total está em `data/ajustes.js` (`limites.particulas`) e cada explosão usa o
  `particulas` da sua ficha.
- Imagens em WebP (suportado pelo Edge do Xbox).

## Legibilidade sobre cenários claros

Veículos, projéteis e HUD precisam se destacar do fundo na TV. Num cenário claro (a neve da fase 3), o fundo
recebe um **véu** de cor na ficha do mapa (`veu: { cor, alfa }` em cada camada, `veuAtras` nos objetos de
trás): mais forte no distante (perspectiva atmosférica azulada) e mais fraco perto. Regra prática: o branco
do drone/HUD deve ter contraste de luminância de pelo menos ~2,5 com a média do fundo atrás da área de jogo,
e o chão jogável deve ter contorno marcado e camadas mais escuras que a faixa de cima. O véu é pré-aplicado
uma vez (sem custo por quadro).

## Menus (v0.9.0)

Componentes em `src/engine/ui/`, aparência em `data/ui.js`. Regras:

1. **Botão é objeto:** contorno marrom grosso, base escura embaixo (grossura), brilho em cima, ícone + 1 ou 2
   palavras. Nunca um retângulo fino com uma frase.
2. **Uma cor por ação:** verde = ir em frente, laranja = garagem/melhorar, azul = comprar, amarelo = repetir,
   cinza = neutro, vermelho = sair/apagar.
3. **O foco nunca some:** contorno amarelo pulsando + um pouco maior + pulinho ao chegar.
4. **Dicas sempre no mesmo lugar** (rodapé), com os botões coloridos e sem logotipo de marca.
5. **Nada de texto longo.** Se precisa explicar, é 1 frase da Aurora na primeira visita.
6. **Margem segura da TV:** 96 px dos lados e 54 px em cima/embaixo.
7. **Desempenho:** tudo é peça pronta (`ui.peca`), pintada uma vez e copiada. Nada de gradiente, recorte ou
   desfoque por quadro. Tela nova entra na lista `telasParaAquecer` (telas.js) para abrir sem engasgo.

## Para as próximas etapas

- **Etapa 3 (tanques, drone, inimigos, projéteis, efeitos):** feita na v0.5.0 (seção acima).
- **Destruição:** `pecasDoVeiculo(v)` em `src/engine/arte-veiculo.js` já devolve cada peça com posição e
  ângulo no mundo; falta só soltá-las como corpos/partículas.
- **Etapa 4 (terreno destrutível):** o terreno já é desenhado em blocos pré-renderizados (faixa de grama
  com contorno + camadas de terra); um buraco só precisa redesenhar os blocos afetados.
