# Tanque Coop

Jogo web 2D cooperativo para 2 jogadores, com física de tanque em morros. Um jogador pilota o **tanque**,
o outro controla o **drone** de apoio, que mira, atira e dá escudo, conserto e turbo ao tanque.
Feito para o navegador Edge do Xbox com 2 controles, e hospedado no GitHub Pages. Não tem etapa de build:
é só HTML e módulos JavaScript.

- **Jogar:** https://miqueiastx.github.io/tanque-coop/
- **Testar o controle:** https://miqueiastx.github.io/tanque-coop/teste-controle.html
- **Criar tanques, armas e mapas:** [docs/COMO-PERSONALIZAR.md](docs/COMO-PERSONALIZAR.md)

## Tela de entrada dos jogadores

A partida começa numa tela com dois espaços: **Jogador 1 — Tanque** e **Jogador 2 — Drone**.

- O **primeiro controle que apertar A** vira o Jogador 1. O espaço do Jogador 2 mostra "Aperte A para
  entrar" até **outro** controle apertar A.
- O **Jogador 1 aperta Menu** para começar, com ou sem Jogador 2. Sem Jogador 2, o drone joga sozinho.
- No teclado: **Enter** entra como Jogador 1, **U** entra como Jogador 2, **Esc** (ou P) começa.
- "Jogar de novo" (depois da vitória ou do fim de jogo) e "Voltar ao lobby" (menu de pausa) voltam a esta
  tela com os jogadores já escolhidos: basta o Jogador 1 apertar Menu de novo.

## Controles

| | Controle | Teclado |
|---|---|---|
| **Jogador 1 — Tanque** | Analógico esq.: andar/ré • Analógico dir. para cima/baixo: **gira** a mira (solto, ela fica) • RT: atirar • **segure** Y: desvirar quando capotado | A/D andar • setas cima/baixo giram a mira • Espaço atirar • segure R desvirar |
| **Jogador 2 — Drone** | Qualquer analógico: mirar • RT: atirar • A: escudo • B: conserto • X: turbo | I/J/K/L mirar • U atirar • 1/2/3 habilidades |
| **Geral** | Menu: pausa • View: tela cheia • A: jogar de novo | Esc ou P pausa • F tela cheia • Enter jogar de novo |
| **Menu de pausa** | Direcional: escolher • ◀ ▶: volume • A: confirmar (no volume: liga/desliga) | setas • Enter |

O menu de pausa tem **Continuar**, **Volume da música**, **Volume dos efeitos** (0 a 10, salvos no navegador)
e **Voltar ao lobby**. Toda a música e os sons são gerados por código (Web Audio), sem arquivos de áudio.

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
src/game/               lógica de partida: estados, ondas, IA, HUD, validação das fichas
data/                   FICHAS: todo o conteúdo e todos os números de balanceamento
  veiculos/ suportes/ armas/ mapas/ modos/
  index.js              registro central + escolha de tanque/drone/mapa/modo da partida
  controles.js          botão/tecla de cada ação
  ajustes.js            câmera, desempenho, passo de física, interface (HUD)
  textos.js             textos da tela
  audio/                sons e música gerados por código (efeitos, música adaptativa, volumes)
vendor/planck/          Planck.js 1.5.1 (licença MIT, ver LICENSE.txt)
docs/                   guia de personalização
```

Princípio do projeto: **adicionar conteúdo = criar ou editar uma ficha**. Se um conteúdo novo exigir
mexer em `src/engine/`, o motor está incompleto: ele deve ganhar uma capacidade genérica, configurável
pela ficha.

## Créditos

- Física: [Planck.js](https://github.com/piqnt/planck.js) (MIT), port do Box2D para JavaScript.
- Toda a arte é desenhada por código (formas vetoriais no canvas).
