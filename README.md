# War Machine

Jogo web 2D cooperativo para 2 jogadores, com física de tanque em morros. Um jogador pilota o **tanque**,
o outro controla o **drone** de apoio, que mira, atira e dá escudo, conserto e turbo ao tanque.
Feito para o navegador Edge do Xbox com 2 controles, e hospedado no GitHub Pages. Não tem etapa de build:
é só HTML e módulos JavaScript. (O repositório e o endereço continuam com o nome antigo, `tanque-coop`.)

- **Jogar:** https://miqueiastx.github.io/tanque-coop/
- **Testar o controle:** https://miqueiastx.github.io/tanque-coop/teste-controle.html
- **Criar tanques, armas, mapas, fases e torres:** [docs/COMO-PERSONALIZAR.md](docs/COMO-PERSONALIZAR.md)

## Tela de entrada dos jogadores

A partida começa numa tela com dois espaços: **Jogador 1 — Tanque** e **Jogador 2 — Drone**.

- O **primeiro controle que apertar A** vira o Jogador 1. O espaço do Jogador 2 mostra "Aperte A para
  entrar" até **outro** controle apertar A.
- Quem entrou pode **apertar B para sair** e liberar o espaço. O outro jogador continua onde está (se o
  Jogador 1 sair, o Jogador 2 **não** vira Jogador 1: o espaço 1 fica livre até alguém apertar A).
- O **Jogador 1 aperta Menu** para ir ao menu principal, com ou sem Jogador 2. Sem Jogador 2, o drone
  segue, mira e atira sozinho, e o Jogador 1 usa as habilidades dele (A/B/X). Para voltar ao jeito antigo
  (o drone liga o escudo sozinho), use `soloHabilidadesNoJogador1: false` em `data/controles.js`.
- No teclado: **Enter** entra como Jogador 1, **U** entra como Jogador 2, **Backspace** / **O** saem
  (Jogador 1 / 2), **Esc** (ou P) continua.
- "Voltar ao lobby" (menu de pausa) volta a esta tela com os jogadores já escolhidos.

## Menus, fases e progresso

Fluxo: **tela de entrada → menu principal → escolha da fase → partida → resultado**. Tudo com o
direcional + A (confirmar) / B (voltar).

- **Menu principal:** Jogar fases • Modo sem fim • Opções (volumes) • Apagar progresso (pede confirmação
  duas vezes). O saldo de diamantes fica no canto.
- **Escolha da fase:** um mapa ilustrado com um caminho tracejado ligando marcadores numerados
  (bloqueada com cadeado / liberada / concluída com estrelas; coroa nas fases com chefe). O direcional
  segue o caminho; o painel embaixo mostra nome, recorde, chefe e prêmio. A primeira fase já vem
  liberada; vencer uma fase libera a próxima.
- **Resultado:** vitória ou derrota, pontos (e "novo recorde"), estrelas, diamantes ganhos e o total guardado,
  com **Próxima fase**, **Jogar de novo** e **Menu**.
- **Modo sem fim:** as ondas de sempre, repetindo cada vez mais fortes, sempre disponível.
- **Progresso salvo no navegador:** fases, recordes, estrelas, diamantes, dicas vistas e volumes. Se o
  navegador não deixar salvar, o jogo funciona e avisa "Progresso não será salvo".

| Fase | Mapa | Chefe |
|---|---|---|
| 1 | Campos Ondulados (morros verdes) | **Colosso**: tanque gigante; rajadas, bomba gigante e besouros; furioso com 50% |
| 2 | Cânion Dourado (deserto, mais acidentado) | **Fortaleza**: bunker parado; rajadas, morteiros em dupla/trio e torres invocadas; fogo total com 50% |
| 3 | Picos Gelados (neve, chão escorregadio) | **Mamute**: tanque de gelo; rajadas, bombas de gelo e reforços; **dois** estágios de fúria (60% e 30%) |

Antes do chefe aparece "Prepare-se: CHEFÃO!". Um círculo pulsando no chão mostra onde cada bomba gigante
vai cair: saia dele ou use o escudo do drone.

**Torres** ficam presas no chão ao longo do caminho e só atiram com o tanque por perto. Dá para passar
direto, mas elas continuam atirando enquanto o tanque estiver no alcance. Destruídas, dão pontos e diamantes.

**Diamantes** vêm de inimigos, torres, chefes e do bônus por vencer a fase (aparece "+N" subindo). Por
enquanto só se acumulam: a garagem chega na próxima versão.

**Especial (Y):** a barra dourada do tanque enche com o dano que tanque e drone causam (mostra a
porcentagem e "Cause dano para carregar"). Cheia, Y chama o helicóptero.

## Controles

| | Controle | Teclado |
|---|---|---|
| **Jogador 1 — Tanque** | Analógico esq.: andar/ré • Analógico dir. para cima/baixo: **gira** a mira (solto, ela fica) • RT: atirar • LB: míssil teleguiado • RB: nitro • Y: especial (apoio aéreo) • capotado, **segure** Y: desvirar | A/D andar • setas cima/baixo giram a mira • Espaço atirar • Q míssil • E nitro • R especial (capotado, segure R para desvirar) |
| **Jogador 2 — Drone** | Qualquer analógico: mirar • RT: atirar • A: escudo • B: conserto • X: turbo | I/J/K/L mirar • U atirar • 1/2/3 habilidades |
| **Sozinho (sem Jogador 2)** | O drone segue, mira e atira sozinho; o **Jogador 1** aciona as habilidades dele no próprio controle: A escudo • B conserto • X turbo (o painel do drone mostra "J1") | Z escudo • X conserto • C turbo |
| **Geral** | Menu: pausa • View: tela cheia | Esc ou P pausa • F tela cheia |
| **Menus** | Direcional: escolher • A: confirmar • B: voltar • ◀ ▶: volume | setas • Enter • Backspace |

O menu de pausa tem **Continuar**, **Volume da música**, **Volume dos efeitos** (0 a 10, salvos no navegador),
**Voltar ao lobby** e **Voltar ao menu** (os diamantes já ganhos na partida ficam guardadas). Toda a música e os sons são gerados por código (Web Audio), sem arquivos de áudio.

### Habilidades do tanque

O painel do Jogador 1 (canto superior esquerdo) mostra a vida, a **barra do especial** (dourada) e os
ícones **LB**, **RB** e **Y** com a recarga de cada um.

- **LB — Míssil teleguiado** (recarga 6 s): persegue o inimigo mais próximo à frente do cano, inclusive o chefe.
- **RB — Nitro** (recarga 8 s): empurrão forte para a frente por 0,9 s.
- **Y — Apoio aéreo** (especial): um helicóptero cruza a tela e dispara 10 mísseis nos inimigos à vista.
  A barra enche com o dano que tanque e drone causam (mais rápido durante o turbo); cheia, aparece
  "ESPECIAL PRONTO (Y)". Capotado, Y só desvira.
- **Turbo do drone (X)**: por 5 s o canhão do tanque atira em rajadas de 3 e o drone troca a metralhadora
  por mísseis pequenos que procuram o alvo.

Capotado, o tanque mostra "Segure Y para desvirar"; se ninguém segurar, ele desvira sozinho depois de
alguns segundos.

### No Xbox: ative o som e os controles do jogo

O Edge do Xbox começa no modo "controles de navegação" (o analógico vira uma setinha e o jogo não recebe
o controle). O jogo mostra uma tela com o passo a passo:

1. Aperte **View** para tela cheia.
2. Com a setinha, clique em **"Ativar som"** (o navegador só libera o som depois de um clique).
3. Leve a setinha até o **ícone de controle no canto superior direito**, aperte A e escolha
   **"Usar os controles do jogo"**.
4. Aperte **A** (esse controle já entra como Jogador 1).

Se o som não liberar, aparece "🔇 Som desativado" num canto; o jogo continua normalmente. O Edge não guarda essa escolha: é preciso fazer isso toda vez que a página abre. Não segure o
botão Menu durante o jogo (segurar Menu troca de modo; um toque rápido só pausa).

Sem Jogador 2, o drone joga sozinho: mira no inimigo mais próximo e liga o escudo quando o tanque
apanha muito. As teclas do Jogador 2 assumem o drone enquanto forem usadas. Em qualquer caso o drone
segue o tanque sozinho e não leva dano.

## Como rodar no computador

```
python -m http.server 8000
```

Depois abra http://localhost:8000. Abrir o `index.html` direto com dois cliques não funciona, porque o
navegador bloqueia módulos ES em `file://`.

## Organização

```
index.html              jogo
teste-controle.html     diagnóstico do controle (letras grandes, para a TV)
src/engine/             MOTOR: laço, física (Planck.js), câmera, entrada, terreno, veículo, drone,
                        projéteis, partículas, áudio (mixer, sintetizador, música).
                        Sem números de balanceamento e sem conteúdo.
                        Também: torre (inimigo parado) e progresso salvo (localStorage).
src/game/               lógica de partida: estados, ondas, IA, HUD, menus, telas, validação das fichas
data/                   FICHAS: todo o conteúdo e todos os números de balanceamento
  veiculos/ chefes/ suportes/ armas/ mapas/ modos/ fases/ torres/
  cenarios/             imagens de cenário processadas (gerado por ferramentas/processar_cenario.py)
  estilo.js             paleta, contornos e fonte do visual (docs/GUIA-DE-ESTILO.md)
  mapa-fases.js         a tela "Escolha a fase" (marcadores, caminho, ilustração)
  index.js              registro central, ordem das fases, tanque/drone e mapa do modo sem fim
  controles.js          botão/tecla de cada ação
  ajustes.js            câmera, desempenho, passo de física, interface (HUD)
  textos.js             textos da tela
  audio/                sons e música gerados por código (efeitos, música adaptativa, volumes)
assets/cenarios/        imagens do cenário (WebP), geradas a partir de imagens/ (fora do git)
ferramentas/            processar_cenario.py: recorte do magenta, emenda das camadas, objetos (Python + Pillow)
vendor/planck/          Planck.js 1.5.1 (licença MIT, ver LICENSE.txt)
vendor/fontes/fredoka/  fonte Fredoka (SIL Open Font License 1.1, ver OFL.txt)
docs/                   guia de personalização e guia de estilo
```

Princípio do projeto: **adicionar conteúdo = criar ou editar uma ficha**. Se um conteúdo novo exigir
mexer em `src/engine/`, o motor está incompleto: ele deve ganhar uma capacidade genérica, configurável
pela ficha.

## Créditos

- Física: [Planck.js](https://github.com/piqnt/planck.js) (MIT), port do Box2D para JavaScript.
- Fonte: [Fredoka](https://github.com/hafontia/Fredoka-One) (SIL Open Font License 1.1), copiada para
  `vendor/fontes/fredoka/` com a licença.
- Cenários das fases 1, 2 e 3: imagens originais do projeto, processadas por `ferramentas/processar_cenario.py`.
- Tanques, drone, efeitos, menus, HUD e ícones são desenhados por código (formas vetoriais no canvas).
