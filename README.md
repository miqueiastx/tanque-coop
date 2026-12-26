# Steel Fauna

**Steel Fauna**: todos os veículos são animais brasileiros (Tatu, Jabuti, Lebre, Beija-Flor...) pilotados
pelos robôs da Aurora.

Jogo web 2D cooperativo para 2 jogadores, com física de tanque em morros. Um jogador pilota o **tanque**,
o outro controla o **drone** de apoio, que mira, atira e dá escudo, conserto e turbo ao tanque.
Feito para o navegador Edge do Xbox com 2 controles, e hospedado no GitHub Pages. Não tem etapa de build:
é só HTML e módulos JavaScript. (O repositório e o endereço continuam com o nome antigo, `tanque-coop`.)

- **Jogar:** https://miqueiastx.github.io/tanque-coop/
- **Testar o controle:** https://miqueiastx.github.io/tanque-coop/teste-controle.html
- **Criar tanques (inimigos e da garagem), habilidades, armas, mapas, fases, torres e cenas da história:** [docs/COMO-PERSONALIZAR.md](docs/COMO-PERSONALIZAR.md)

## Título e entrada dos jogadores

O jogo abre no **título**; quem apertar **A** já entra como Jogador 1 e vai para a tela "Quem vai jogar?",
com dois boxes: **Tanque** (Jogador 1) e **Drone** (Jogador 2).

- **Outro** controle aperta A e ocupa o box do drone. Box vazio: o drone voa sozinho, e o Jogador 1 usa as
  habilidades dele (A/B/X). Para voltar ao jeito antigo (o drone liga o escudo sozinho), use
  `soloHabilidadesNoJogador1: false` em `data/controles.js`.
- **B** sai do box (o outro jogador continua onde está); sem ninguém no box 1, B volta ao título.
- Com o Jogador 1 dentro, **A** (ou Menu) dele continua para o menu principal.
- No teclado: **Enter** entra/continua como Jogador 1, **U** entra como Jogador 2, **Backspace** / **O** saem.

## Menus, fases e progresso

Fluxo: **título → quem joga → menu principal → escolha da fase → partida → resultado**. Tudo com o
direcional + A (confirmar) / B (voltar sempre). A barra do rodapé mostra os botões de cada tela (ou as
teclas, se a última coisa apertada foi no teclado).

- **Menu principal:** Jogar • Garagem • Opções (engrenagem). O saldo de diamantes fica no canto.
- **Aurora** aparece num balão curto na primeira visita a cada tela (liga/desliga só em `data/ui.js`).
- **História (v0.8):** a abertura (VÓRTEX, a IA trapalhona, contra AURORA, da Base Esperança) toca antes
  da fase 1 na primeira vez, e cada chefe vencido pela primeira vez ganha uma cena de vitória. São quadrinhos
  animados com voz e uma legenda discreta embaixo; **A** avança, **segurar A ou Menu** pula. Não há menu
  de história: as cenas aparecem sozinhas na hora certa. Cada chefe é **apresentado** quando chega (câmera, pose, nome e fala do Vórtex;
  A pula).
- **Opções:** quatro abas trocadas com **LB / RB**: Som (música, efeitos, vozes), Jogo (legendas, entrada
  dos chefes, apagar progresso com confirmação dupla), Tela (qualidade, quadros, medidor) e Botões.
- **Garagem:** num hangar, ◀ ▶ (ou LB / RB) troca entre os veículos (Tatu, Jabuti, Lebre e, desde a v0.13.0, o
  **Robô Titã**) e os drones. Tanque bloqueado mostra cadeado, preço e
  **Comprar** (pede confirmação; sem diamantes suficientes o botão fica apagado e diz quanto falta). Tanque
  comprado: **Usar** (é o que vai para as partidas), **Equipar** e **Melhorar** (4 melhorias de 5 níveis:
  blindagem, munição, motor e oficina). **Drones (v0.12.0):** Beija-flor (equilibrado, já vem), **Coruja**
  (atiradora de longe e especialista em chefes, 2000: tiro lento e forte, mira assistida generosa) e **Abelha** (curandeira, 2200:
  tiro fraco, cura e proteção mais fortes, mini-abelhas em volta do tanque). Cada drone tem página própria
  com Comprar, ou Usar, Equipar e Melhorar (bateria, gerador, mira), barras de ataque, cura e energia, e
  encaixes e melhorias só dele; valem para todos os tanques. Drone sem nenhuma cura: a Aurora avisa. O
  preço de um tanque ou drone desconta as peças dele que você já comprou.
- **Equipar (v0.11.0):** cada veículo tem **encaixes**. Tanque: LB e RB (Míssil, Nitro, Mina, Investida,
  Foguetes; v0.11.2: Chicletão, Mola Maluca, Guarda-chuva de Aço) e 2 módulos (Motor Arretado, Casca Grossa, Pólvora Apimentada, Dedo Ligeiro, Kit Remendo, Ímã
  Guloso, Esteira Grudenta). Drone: A, B e X (Escudo, Conserto, Turbo; v0.11.2: Chuva de Estalinhos, Bexiga de Tinta; v0.12.0: Olhar de
  Coruja — tiro carregado que atravessa inimigos — e Enxame — mini-abelhas que curam e picam; em qualquer botão) e 2 módulos (Pilha
  Reserva, Bico Afiado, Abraço Comprido, Reloginho Apressado). Escolhe o encaixe, depois a peça; um botão só
  **compra**, **equipa** ou **melhora** (5 bolinhas). Peça comprada vale para todos os tanques; o 2º encaixe de
  módulo custa 1200 (tanque) e 1000 (drone), uma vez. Os módulos equipados aparecem como selos sobre o veículo
  e dão um sinal na partida quando agem (faísca, fumaça, brilho, "+N" verde, diamante extra piscando). O veículo em destaque é uma ilustração; ao trocar de página ele desliza para fora e o próximo entra (apertar de novo pula).
  O tanque escolhido aparece na tela de entrada e no menu.
- **Poder:** número do conjunto tanque + drone, que sobe com as melhorias. Cada fase tem um **Poder
  recomendado** no mapa (verde: você alcança; amarelo: perto; vermelho: abaixo). A fase 3 é feita para
  ser muito difícil sem melhorias; perdeu com o Poder abaixo do recomendado, a tela de derrota sugere a
  garagem e o botão dela vem primeiro.
- **Escolha da fase:** um mapa ilustrado com um caminho tracejado ligando marcadores numerados
  (bloqueada com cadeado / liberada / concluída com estrelas; coroa nas fases com chefe). O direcional
  segue o caminho; o painel embaixo mostra nome, recorde, chefe, Poder recomendado e prêmio. A primeira fase já vem
  liberada; vencer uma fase libera a próxima.
- **Resultado:** vitória ou derrota, estrelas entrando uma a uma, diamantes somando, pontos e selo de
  recorde, com **Próxima**, **De novo**, **Garagem** e **Menu**.
- **Modo sem fim:** as ondas de sempre, repetindo cada vez mais fortes: botão **X** na tela de escolha da fase (tecla C).
- **Progresso salvo no navegador:** fases, recordes, estrelas, diamantes, dicas vistas, volumes, opções,
  cenas vistas e a garagem (tanques, escolha, melhorias e equipamentos). Saves antigos são convertidos sem perder nada
  (v0.11.0: cada save recebe só as peças que já tinha: Tatu → Míssil e Nitro; Jabuti → Mina e Investida;
  Lebre → Foguetes; drone → Escudo, Conserto e Turbo, com os níveis de Escudo e Conserto). Se o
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

**Diamantes** vêm de inimigos, torres, chefes (também na derrota) e do bônus por vencer a fase (aparece
"+N" subindo) e são gastos na garagem. O bônus é cheio só na **primeira** vitória de cada fase (fases 1, 2
e 3: 150, 250 e 300); vitórias repetidas pagam 30%. Preços: Jabuti 1500, Lebre 2500; cada melhoria custa
150, 300, 500, 800 e 1200 por nível; peças de 400 a 800, e cada bolinha delas 100, 200, 300, 450 e 650.

**Especial (Y):** a barra dourada do tanque enche com o dano que tanque e drone causam (mostra a
porcentagem e "Cause dano para carregar"). Cheia, Y chama o apoio aéreo do tanque (helicóptero, bombardeiro ou caças).

## Controles

| | Controle | Teclado |
|---|---|---|
| **Jogador 1 — Tanque** | Analógico esq.: andar/ré • Analógico dir. para cima/baixo: **gira** a mira (solto, ela fica) • RT: atirar • LB / RB: habilidades do tanque • Y: especial • capotado, **segure** Y: desvirar | A/D andar • setas cima/baixo giram a mira • Espaço atirar • Q habilidade LB • E habilidade RB • R especial (capotado, segure R para desvirar) |
| **Jogador 2 — Drone** | Qualquer analógico: mirar • RT: atirar • A: escudo • B: conserto • X: turbo | I/J/K/L mirar • U atirar • 1/2/3 habilidades |
| **Sozinho (sem Jogador 2)** | O drone segue, mira e atira sozinho; o **Jogador 1** aciona as habilidades dele no próprio controle: A escudo • B conserto • X turbo (o painel do drone mostra "J1") | Z escudo • X conserto • C turbo |
| **Geral** | Menu: pausa • View: tela cheia | Esc ou P pausa • F tela cheia |
| **Menus** | Direcional: escolher • A: confirmar • B: voltar • ◀ ▶: volume | setas • Enter • Backspace |

A pausa tem **Continuar**, **Opções** e **Sair** (volta ao menu; os diamantes já ganhos ficam guardados).
Toda a música e os sons são gerados por código (Web Audio), sem arquivos de áudio.

### Os tanques e as habilidades

O painel do Jogador 1 (canto superior esquerdo) mostra a vida, a **barra do especial** (dourada) e os
ícones **LB**, **RB** e **Y** com a recarga de cada um (o desenho muda com o tanque).

| Tanque | Preço | Jeito | LB | RB | Y (especial) |
|---|---|---|---|---|---|
| **Tatu** | já vem | equilibrado, 300 de vida, canhão | 3 mísseis teleguiados | nitro | helicóptero com 10 mísseis |
| **Jabuti** | 1500 💎 | pesado e lento, 600 de vida, canhão forte e lento | mina atrás do tanque (arma em 0,5 s, até 3) | investida: arrancada com pancada, sem capotar | bombardeiro solta uma fileira de bombas |
| **Lebre** | 2500 💎 | leve e rápido, 280 de vida, metralhadora dupla | leque de 6 foguetes | nitro | dois caças passam baixo metralhando |
| **Robô Titã** (v0.13.0) | 4000 💎 | robô pesadão e lento, 950 de vida, sobe rampas íngremes com o corpo em pé; punhos-foguete que vão aonde você mira e voltam, uma mão de cada vez | Salva do Ombro: 4 mísseis teleguiados, um atrás do outro | Pulo a Jato: salto alto guiado no ar pelo analógico, pequeno impacto ao pousar | Chuva de Mísseis: 14 mísseis caem na área à frente (metade do dano no chefe) |

A Salva do Ombro (900 💎) e o Pulo a Jato (800 💎) vêm com o Titã, mas são peças como as outras: podem ir no LB
ou RB de qualquer tanque (num tanque, os mísseis saem da boca do cano). Quem já tem uma delas paga menos pelo Titã.
O Soco-Foguete (900 💎) é para os outros tanques: o Titã já dá socos no tiro básico.

A barra do especial enche com o dano que tanque e drone causam (mais rápido durante o turbo); cheia,
aparece "ESPECIAL PRONTO (Y)". Capotado, Y só desvira.
**Turbo do drone (X)**: por 5 s o canhão do tanque atira em rajadas e o drone troca a metralhadora por
mísseis pequenos que procuram o alvo.

Capotado, o tanque mostra "Segure Y para desvirar"; se ninguém segurar, ele desvira sozinho depois de
alguns segundos.

### Se o jogo não abrir

Abra `seguro.html` (modo seguro: perfil leve e sons por código, com o mesmo progresso). `diagnostico.html` mostra as
últimas 5 aberturas em letras grandes. Depois de duas aberturas ruins seguidas o jogo entra no modo seguro sozinho;
o botão "Voltar ao normal" sai dele.

### No Xbox: ative o som e os controles do jogo

O Edge do Xbox começa no modo "controles de navegação" (o analógico vira uma setinha e o jogo não recebe
o controle). O jogo mostra uma tela com o passo a passo:

1. Aperte **View** para tela cheia.
2. Com a setinha, clique em **"Ativar som"** (o navegador só libera o som depois de um clique).
   Toca um aviso e a Aurora fala. O botão vira **"Testar som"**: clique de novo quando quiser conferir.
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
                        Também: torre (inimigo parado), minas, apoio aéreo, melhorias da garagem
                        e progresso salvo (localStorage). ui/: componentes dos menus.
src/game/               lógica de partida: estados, ondas, IA, HUD, menus, garagem, ícones, telas,
                        validação das fichas
data/                   FICHAS: todo o conteúdo e todos os números de balanceamento
  veiculos/ chefes/ suportes/ armas/ mapas/ modos/ fases/ torres/
  equipamentos/         peças da garagem: ativos (LB/RB, A/B/X) e módulos
  cenarios/             imagens de cenário processadas (gerado por ferramentas/processar_cenario.py)
  estilo.js             paleta, contornos e fonte do visual (docs/GUIA-DE-ESTILO.md)
  mapa-fases.js         a tela "Escolha a fase" (marcadores, caminho, ilustração)
  ui.js                 aparência dos menus: botões, foco, dicas, logotipo, fundos, Aurora guia
  garagem.js            a garagem: tanques à venda, drone, hangar, custos, encaixes e festa da compra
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
