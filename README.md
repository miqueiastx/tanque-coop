# Tanque Coop

Jogo web 2D cooperativo para 2 jogadores, com física de tanque em morros. Um jogador pilota o **tanque**,
o outro controla o **drone** de apoio, que mira, atira e dá escudo, conserto e turbo ao tanque.
Feito para o navegador Edge do Xbox com 2 controles, e hospedado no GitHub Pages. Não tem etapa de build:
é só HTML e módulos JavaScript.

- **Jogar:** https://miqueiastx.github.io/tanque-coop/
- **Testar o controle:** https://miqueiastx.github.io/tanque-coop/teste-controle.html
- **Criar tanques, armas e mapas:** [docs/COMO-PERSONALIZAR.md](docs/COMO-PERSONALIZAR.md)

## Controles

| | Controle | Teclado |
|---|---|---|
| **Jogador 1 — Tanque** (1º controle) | Analógico esq.: andar/ré • Analógico dir.: mirar • RT: atirar • Y: desvirar (capotado há 3 s) | A/D andar • setas mirar • Espaço atirar • R desvirar |
| **Jogador 2 — Drone** (2º controle) | Qualquer analógico: mirar • RT: atirar • A: escudo • B: conserto • X: turbo | I/J/K/L mirar • U atirar • 1/2/3 habilidades |
| **Geral** | Menu: pausa • View: tela cheia • A: começar / jogar de novo | Esc ou P pausa • F tela cheia • Enter começar |

Com só **1 controle**, o drone joga sozinho: mira no inimigo mais próximo e liga o escudo quando o tanque
apanha muito. As teclas do Jogador 2 assumem o drone enquanto forem usadas.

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
                        projéteis, partículas. Sem números de balanceamento e sem conteúdo.
src/game/               lógica de partida: estados, ondas, IA, HUD, validação das fichas
data/                   FICHAS: todo o conteúdo e todos os números de balanceamento
  veiculos/ suportes/ armas/ mapas/ modos/
  index.js              registro central + escolha de tanque/drone/mapa/modo da partida
  controles.js          botão/tecla de cada ação
  ajustes.js            câmera, desempenho, passo de física
  textos.js             textos da tela
vendor/planck/          Planck.js 1.5.1 (licença MIT, ver LICENSE.txt)
docs/                   guia de personalização
```

Princípio do projeto: **adicionar conteúdo = criar ou editar uma ficha**. Se um conteúdo novo exigir
mexer em `src/engine/`, o motor está incompleto: ele deve ganhar uma capacidade genérica, configurável
pela ficha.

## Créditos

- Física: [Planck.js](https://github.com/piqnt/planck.js) (MIT), port do Box2D para JavaScript.
- Toda a arte é desenhada por código (formas vetoriais no canvas).
