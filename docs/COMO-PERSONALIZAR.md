# Como personalizar o Steel Fauna

Este guia é para quem **não programa**. Para criar um tanque, uma arma ou um mapa novos, você só mexe em
**fichas**: arquivos dentro da pasta `data/`. Você nunca precisa mexer em `src/` (o "motor" do jogo).

## O que você precisa

- Um editor de texto. O **VS Code** é o mais confortável, mas até o Bloco de Notas serve.
- Para testar no computador: abra um terminal na pasta do projeto e rode

  ```
  python -m http.server 8000
  ```

  Depois abra `http://localhost:8000` no navegador. (Abrir o `index.html` com dois cliques **não funciona**:
  o navegador bloqueia os módulos fora de um servidor.)
- Depois de salvar uma ficha, aperte **F5** no navegador para recarregar.

## Regras de ouro

1. Cada ficha é um arquivo `.js` que começa com `export default {` e termina com `};`.
2. Cada ficha tem um campo `id`: um nome curto, **minúsculo e sem espaços** (ex.: `'tatu'`, `'canhao-tatu'`).
   É por ele que uma ficha aponta para outra.
3. Textos vão entre aspas simples: `'assim'`. Números vão sem aspas: `12.5`. Use **ponto** como separador decimal.
4. Cada campo termina com vírgula (`,`), menos o último de cada bloco (a vírgula ali também é aceita).
5. Toda ficha nova precisa ser **registrada** em `data/index.js` (duas linhas: um `import` e o nome na lista).
6. Se errar algo (um id que não existe, um campo esquecido), o jogo mostra uma **tela vermelha com a lista
   exata dos erros**, em português. Corrija, salve e aperte F5.

Unidades usadas em todas as fichas: distância em **metros**, tempo em **segundos**, ângulo em **graus**.
Para ter noção de tamanho: o Tatu tem 3,4 m de comprimento e a tela mostra uns 45 m de largura.

## Onde fica cada coisa

| Pasta / arquivo | O que tem |
|---|---|
| `data/veiculos/` | tanques (o do jogador e os inimigos) |
| `data/suportes/` | o drone do Jogador 2 |
| `data/equipamentos/` | poderes de fábrica (LB e RB do tanque; A, B e X do drone) e os preços das peças antigas |
| `data/chefes/` | chefões (Colosso, Fortaleza, Mamute) |
| `data/fases/` | as fases: mapa, ondas, torres, chefe e prêmio em diamantes |
| `data/torres/` | torres (inimigos parados, presos no chão) |
| `data/armas/` | armas e projéteis |
| `data/mapas/` | mapas (relevo, chão estilizado, paisagem com imagens ou cores, sol e clima) |
| `data/cenarios/` | imagens de cenário processadas (GERADO por `ferramentas/processar_cenario.py`) |
| `data/mapa-fases.js` | a tela "Escolha a fase": pinturas, marcadores, fases "em breve" e rodapé |
| `data/estilo.js` | paleta, contornos, fonte e tamanhos do visual (ver `docs/GUIA-DE-ESTILO.md`) |
| `data/visuais.js` | estilos de veículo ("amigavel" e "brutal"), animações e fumaças (ver "Como mudar a aparência de um veículo") |
| `data/modos/` | modos base: tempos das ondas ("ondas") e o "sem-fim" |
| `data/index.js` | registro de todas as fichas, a ordem das fases e o mapa do modo sem fim |
| `data/controles.js` | qual botão/tecla faz cada coisa |
| `data/ajustes.js` | câmera (zoom, horizonte, enquadramento de chefe e de combate em `camera.combate`), desempenho, física geral |
| `data/textos.js` | todos os textos mostrados na tela |
| `data/audio/` | sons e música (gerados por código): `efeitos.js`, `musica.js`, `volumes.js` |
| `sons/` | (v0.17.0) som profissional: bibliotecas originais (fora do git), índice medido, candidatos e escolhas; ferramentas em `ferramentas/sons/` e página `ferramentas/escuta.html` |

---

## Exemplo 1 — Um tanque inimigo novo: "Tartaruga"

Um inimigo lento e muito resistente.

**Passo 1.** Crie o arquivo `data/veiculos/tartaruga.js` com este conteúdo:

```js
export default {
  id: 'tartaruga',
  nome: 'Tartaruga',
  vida: 400,               // aguenta bastante
  pontos: 500,             // pontos ao destruir

  chassi: { largura: 3.6, altura: 1.2, chanfro: 0.6, densidade: 2.0, atrito: 0.5, amortecimentoGiro: 0.8 },
  torre: { x: 0, y: 0.7, raio: 0.7 },
  rodas: {
    raio: 0.4, posicoesX: [-1.3, -0.45, 0.45, 1.3], alturaY: -0.7,
    densidade: 1.5, atrito: 0.95, suspensaoHz: 4, amortecimento: 0.8
  },
  motor: { velocidade: 8, torque: 50 },   // bem devagar
  canhao: {
    arma: 'canhao-inimigo',                // usa uma arma que já existe
    anguloMin: 0, anguloMax: 60, anguloInicial: 30,
    velocidadeGiro: 40, expoenteGiro: 1.5, comprimento: 1.5, espessura: 0.3,
    multiplicadorDano: 1.3
  },
  desvirar: { anguloLimite: 75, tempoConfirmar: 0.5, tempoSegurar: 0.2, tempoAutomatico: 2,
              penalidadeVida: 0, alturaReposicao: 2 },

  ia: {
    distanciaPreferida: 20, distanciaMinima: 10, alcance: 35,
    imprecisao: 6, atrasoPrimeiroTiro: 2, pausaExtraTiro: 1.5, intervaloMira: 0.8
  },

  explosaoMorte: { particulas: 45, cores: ['#ffd166', '#ff7b39', '#555555'], tamanho: 0.45, tremor: 0.8 },

  aparencia: {
    corChassi: '#3f7f6e', corBorda: '#1d3d34', corTorre: '#4f9a86',
    corCano: '#22302c', corRodas: '#cfd8d3', corEsteira: '#222222', corDetalhe: '#e8d36b'
  }
};
```

**Passo 2.** Registre em `data/index.js`:

```js
import tartaruga from './veiculos/tartaruga.js';           // junto dos outros imports de veículos
...
export const veiculos = porId([tatu, besouro, rinoceronte, tartaruga]);  // acrescente na lista
```

**Passo 3.** Coloque-a numa onda em `data/modos/ondas.js`:

```js
{ inimigos: [{ tipo: 'tartaruga', quantidade: 1 }, { tipo: 'besouro', quantidade: 2 }] },
```

Pronto. Salve e aperte F5.

> **Quer que o jogador 1 dirija um tanque novo?** Crie a ficha do mesmo jeito (o bloco `ia` e `pontos` são
> opcionais para o tanque do jogador) e troque `tanque: 'tatu'` em `data/index.js` (bloco `partida`) pelo
> `id` do seu tanque. O tanque do jogador sempre olha para a direita.

### O que cada campo do veículo muda

- **vida** — quanto dano aguenta.
- **chassi** — `largura`/`altura` do casco; `densidade` deixa mais pesado (mais estável, mais lento nas
  subidas); `chanfro` corta os cantos de cima; `amortecimentoGiro` evita que ele gire demais no ar.
  `centroMassa: { x, y }` (opcional, em metros a partir do centro do casco) muda o ponto de equilíbrio:
  mais para trás (`x` negativo) e mais alto (`y` positivo) faz o tanque **empinar** nas arrancadas e
  subidas, mas também **capotar** muito mais. O Tatu **não usa** (fica no meio do casco, como na v0.1).
  É bem sensível: `{ x: -0.25, y: 0.2 }` (testado na v0.2) já capotava demais; com `y: 0.3` capota sozinho.
  Valores atuais do Tatu: rodas `atrito: 0.95`, chassi `amortecimentoGiro: 0.3`.
- **torre** — onde fica o pivô do canhão (`x` para frente, `y` para cima) e o tamanho da cúpula.
- **rodas** — `posicoesX` é a lista de rodas (quantas quiser); `atrito` é a aderência; `suspensaoHz` é a
  dureza da mola; `amortecimento` de 0 (pula muito) a 1 (sem pular).
- **motor** — `velocidade` é o giro das rodas (velocidade máxima ≈ velocidade × raio da roda, em m/s);
  `torque` é a força.
- **canhao** — `arma` aponta para uma ficha de `data/armas/`; `anguloMin`/`anguloMax` limitam a mira
  (0 = reto para frente, 90 = para cima, negativo = para baixo, útil para atirar morro abaixo);
  `multiplicadorDano` deixa a mesma arma mais forte só neste veículo.
  O analógico direito **gira** o cano como uma alavanca e, ao soltar, a mira fica onde está:
  `velocidadeGiro` é quantos graus por segundo com o analógico todo empurrado; `expoenteGiro` deixa o
  começo do analógico mais delicado (opcional; 1 = linear, o padrão; 2 = bem fino no começo). Bloco opcional
  `linhaMira: { comprimento, pontos, tamanho, cor, corContorno }` desenha o pontilhado curto da mira
  (só no tanque do jogador). Vem **desligado** (`linhaMira: null`); o exemplo para religar está comentado
  na ficha do Tatu.
- **desvirar** — quando o veículo conta como capotado e como ele volta:
  - `anguloLimite`: inclinação (graus) a partir da qual está capotado (75 = quase de lado);
  - `tempoConfirmar`: segundos seguidos capotado até aparecer "Segure Y para desvirar" (evita avisos em
    sacudidas rápidas);
  - `tempoSegurar`: segundos segurando Y para desvirar (a barra de progresso enche nesse tempo). Desde a
    v0.18.2 conta assim que o veículo está capotado e encostado no chão, sem esperar o aviso, e vale também se o
    Y já vinha apertado; no ar não conta. O mesmo aperto não solta o especial: é preciso soltar e apertar de novo;
  - `tempoAutomatico`: segundos depois do aviso até desvirar sozinho (v0.14.0, veículos do jogador:
    aviso em 0,5 s, segurar Y 0,6 s, sozinho 2 s depois do aviso = 2,5 s desde que capotou);
  - `penalidadeVida`: vida perdida ao desvirar; `alturaReposicao`: altura (m) em que ele é recolocado;
  - `anguloDePe` (opcional, v0.16.1): depois que o aviso aparece, a contagem só para quando o veículo
    volta a menos deste ângulo (graus). Sem ele, quem se endireita devagar sozinho (o Titã) parava a
    contagem ao passar de volta pelos 70°/75° e o aviso sumia antes de desvirar. Jogador: 45.
- **ia** (só inimigos) — distância que ele tenta manter, alcance de tiro e `imprecisao` (erro de mira em
  graus: quanto maior, mais fácil para o jogador).
- **aparencia** — cores no formato `'#rrggbb'`. Dica: pesquise "seletor de cores" no navegador.

---

## Exemplo 2 — Uma arma nova: "Morteiro"

Tiro lento, de arco alto, explosão grande.

**Passo 1.** Crie `data/armas/morteiro.js`:

```js
export default {
  id: 'morteiro',
  nome: 'Morteiro',

  velocidade: 20,          // sai devagar
  gravidadeMult: 1.3,      // cai mais rápido que o normal
  intervaloTiro: 1.6,      // segundos entre tiros
  dispersao: 1,            // erro aleatório em graus
  recuo: 6,                // empurrão para trás em quem atira
  tempoVida: 8,

  dano: 70,
  raioExplosao: 4,         // explosão grande
  impulso: 25,             // arremessa os veículos

  projetil: { raio: 0.25, cor: '#1e1e1e', corRastro: '#ffcc80' },
  explosao: {
    particulas: 35, cores: ['#fff176', '#ffa726', '#ef5350', '#616161'],
    tamanho: 0.4, tremor: 0.6, vibracao: 0.8
  },
  disparo: { particulas: 8, cor: '#ffcc80', vibracao: 0.6 }
};
```

**Passo 2.** Registre em `data/index.js`:

```js
import morteiro from './armas/morteiro.js';
...
export const armas = porId([canhaoTatu, metralhadoraBeijaFlor, canhaoInimigo, morteiro]);
```

**Passo 3.** Use-a: em `data/veiculos/tatu.js`, troque `arma: 'canhao-tatu'` por `arma: 'morteiro'`.
(Ou no drone, em `data/suportes/beija-flor.js`, campo `arma`.)

Dica: para um tiro mirar bem com o analógico, use `anguloMax` alto no canhão quando a arma for de arco alto.

---

## Exemplo 3 — Um mapa novo: "Dunas ao Entardecer"

**Passo 1.** Crie `data/mapas/dunas.js`:

```js
export default {
  id: 'dunas',
  nome: 'Dunas ao Entardecer',

  gravidade: 10,
  atritoChao: 0.7,         // areia: escorrega um pouco

  terreno: {
    semente: 2024,         // troque o número para outro relevo
    comprimento: 700,
    resolucao: 1,
    alturaBase: 0,
    inicioPlano: 25,
    transicao: 25,
    paredeBorda: 12,
    camadas: [
      { amplitude: 10, comprimentoOnda: 80 },  // dunas grandes
      { amplitude: 1.5, comprimentoOnda: 12 }  // ondulações pequenas
    ]
  },

  posicaoInicial: 14,

  cores: {
    ceuTopo: '#ff9e6b',
    ceuBase: '#ffe3b3',
    morrosFundo: '#e8b27a'
  },

  fundo: { amplitude: 8, comprimentoOnda: 60, altura: 5, paralaxe: 0.4 },

  // Chão estilizado (faixa por cima + camadas de terra, pedrinhas e tufos)
  chao: {
    profundidade: 4.2,
    grama: { cor: '#f3cf8a', corClara: '#fbe2ae', corEscura: '#c9954e', espessura: 0.45, brilho: 0.14, gomo: 1.1, gomoFundo: 0.12 },
    camadas: [
      { profundidade: 0, cor: '#d9a35b' },
      { profundidade: 1.5, cor: '#bf8846' },
      { profundidade: 2.9, cor: '#9c6a35' }
    ],
    pedrinhas: { espaco: 1.8, chance: 0.4, raio: [0.12, 0.3], cor: '#ecc58c' },
    tufos: { espaco: 4, chance: 0.2, altura: 0.35, largura: 0.28, cor: '#b9a64a' }
  }
};
```

**Passo 2.** Registre em `data/index.js`:

```js
import dunas from './mapas/dunas.js';
...
export const mapas = porId([camposOndulados, dunas]);
```

**Passo 3.** Escolha o mapa da partida, no bloco `partida` de `data/index.js`:

```js
mapa: 'dunas',
```

Quer o fundo com **imagens** em paralaxe e objetos de decoração (casas, árvores...), como as fases 1, 2 e
3? Copie o bloco `paisagem` de um dos mapas (os comentários de `data/mapas/campos-ondulados.js` explicam
cada campo) e troque `cenario` por um dos três que existem:

| cenário | usado em | camadas | objetos |
|---|---|---|---|
| `campos` | fase 1 | `montanhas`, `campos`, `campos-sem-moinho`, `campos-alternado` | casa, arvore, cipreste, arbusto, cerca, pedra-grande, pedra-pequena, feno, placa |
| `canion` | fase 2 | `fundo`, `meio`, `meio-alternado` | casa-adobe, caixa-dagua, saguaro, cacto-redondo, moita-seca, roda-carroca, pedra-grande, pedra-pequena, barril, placa |
| `neve` | fase 3 | `fundo`, `meio`, `meio-alternado` | cabana, pinheiro-grande, pinheiro-pequeno, boneco-neve, cristal-gelo, pedra-grande, pedra-pequena, treno, cerca |

As versões destruídas (`casa-destruida`, `casa-adobe-destruida`, `cabana-destruida`) entram no lugar
das inteiras quando uma explosão as derruba (veja "Como configurar destruição"). Os "alternados" juntam a imagem do meio com um trecho dela
sem o elemento marcante (moinho, arco, lago), para ele não aparecer duas vezes na mesma tela: com a escala
das fichas, cada um aparece no máximo uma vez a cada ~2000 px.

**Cenário claro demais?** Cada camada aceita um `veu`: uma cor pintada por cima da imagem, com força
`alfa` de 0 a 1 (`objetos.veuAtras` faz o mesmo nos objetos de trás). É assim que a fase 3 escurece a
neve para o drone, os tiros e o HUD aparecerem (veja os comentários de `data/mapas/picos-gelados.js`). O
véu é aplicado uma vez só, quando a imagem é preparada: não pesa no jogo.

### Chão de ponte (v0.30.0)

Um mapa pode trocar a terra por um **tabuleiro de concreto** com pilares e água embaixo. Exemplo: `data/mapas/terceira-ponte.js`.
Precisa dos dois blocos juntos; sem eles o mapa é o de sempre.

| Campo | O que é |
|---|---|
| `terreno.ponte` | o relevo: `inicio` e `fim` (metros planos nas pontas), `rampa` (graus, até 15), `junta` (metros entre juntas) e `ondulacao` (o calombinho de cada junta, até 0,1 m) |
| `chao.ponte.espessura` | metros da linha das rodas até a beira de baixo |
| `chao.ponte.asfalto`, `faixa`, `concreto`, `mureta`, `junta` | medidas e cores de cada parte. `junta.cada` deve ser igual a `terreno.ponte.junta` |
| `chao.ponte.pilar` | `imagem` (objeto do cenário), `cada` (metros entre pilares), `altura` (da imagem inteira), `visivel` (quanto dela é guardado, de cima para baixo) e `encaixe` (quanto entra no tabuleiro) |
| `chao.poeiraQuanto` | quanta poeira as rodas levantam: 1 = igual aos outros mapas |
| `chao.cratera.respingo` | cores dos estilhaços |
| `objetos.naPista` | `atras` e `frente`: onde cada objeto pisa no asfalto; `inclinar`: os que deitam junto com a rampa |
| `objetos.ritmo` | objetos em distância certa: `{ objeto, inicio, fim, cada, escala, camada }` (os postes) |
| `objetos.letreiro` e `texto` | escreve `texto` na placa; `letreiro` diz onde ficam as letras, em frações da imagem |

- **Explosão não cava**: deixa queimado, rachadura e estilhaço. O chão da física nunca muda.
- A cor de `preencherAbaixo` das camadas é a da água na última linha da imagem do meio. Se trocar a imagem, copie a cor nova.
- Se diminuir `pilar.visivel`, o corte do pilar pode aparecer na tela com a câmera afastada. Com 14 aparecia; com 16, não.

- **Um só** (v0.49.3): uma camada com `uma` não se repete. O número é o x dela na tela (0 a 1919) com a câmera no começo do mapa; com `paralaxe` bem
  pequena ela atravessa a tela devagar e continua à vista até o fim. Não pode ser a primeira camada nem ter `preencherAbaixo`. Exemplo: o convento, em `data/mapas/terceira-ponte.js`.

#### Calçadão: o chão da orla (v0.35.0)

`chao.ponte.estilo: 'orla'` troca o tabuleiro por um calçadão de pedrinhas com três ondas grandes, mureta, meio-fio e rua (v0.50.1). Exemplo:
`data/mapas/orla-do-rio.js`; quem pinta é `src/engine/chao-orla.js`. A explosão continua só marcando. O validador cobra todos os campos.

| Campo | O que é |
|---|---|
| `terreno.ponte.ondas` | lombadas largas: `altura` e `comprimento` em metros (até 15 graus). Vale também na ponte comum |
| `chao.ponte.abaixo` | cor da rua até o fim da tela. Tem de ser **igual a `rua.cor`**, senão aparece um degrau com a câmera longe |
| `chao.ponte.mosaico` | `altura` das ondas, `onda` (metros de cada uma), `meioFio` (metros), cores `clara` (o piso) e `escura`, e `noite` (`rgba(...)` que escurece tudo). As ondas ficam **abaixo** da linha das rodas |
| `chao.ponte.luz` | a mancha de cada poste no chão: `largura` e `altura` em metros, `cor` e `forca` (0 a 1). `inicio`, `fim` e `cada` têm de ser **iguais aos do poste** em `objetos.ritmo` |
| `chao.ponte.rua` | `cor` |
| `voadores.halo` | mancha clara atrás de quem voa, para mapas de noite: `cor`, `forca` (0 a 1), `largura` e `altura` em metros |

- A pintura do meio acaba num piso cinza. O `topo` das camadas foi escolhido para a mureta esconder esse piso; se mexer nele, olhe a pista inteira.
- As imagens do cenário `rio` vieram prontas e `data/cenarios/rio.js` é **escrito à mão**. O `processar_cenario.py` se recusa a mexer nele.
- `poste-apagado.webp` (sem o halo) sai de `python ferramentas/apagar_poste.py`. Trocou o `poste.webp`? Rode de novo.

#### Exemplo 13 — Neve mais escura na fase 3 (testado e desfeito)

Em `data/mapas/picos-gelados.js`, no bloco `paisagem`, aumente o `alfa` dos véus das duas camadas:

```js
      { imagem: 'fundo', ..., veu: { cor: '#33507e', alfa: 0.6 } },        // era 0.4
      { imagem: 'meio-alternado', ..., veu: { cor: '#3a5a88', alfa: 0.35 } } // era 0.24
```

Aperte F5 e jogue a fase 3: as montanhas ficam bem mais azuis e escuras e os pinheiros do meio um pouco
mais. Para a neve original, sem ajuste, apague os dois `veu`. Para um tom diferente, troque a `cor` (um
véu `'#5b3a6e'`, roxo, dá um entardecer). `alfa` fora de 0 a 1 mostra o erro
`mapa "picos-gelados" (data/mapas), paisagem.camadas[0].veu: "alfa" precisa ser um número de 0 a 1`.

**Imagens novas.** As imagens originais ficam em `imagens/cenarios/<cenario>/` (fora do git, veja
`imagens/LEIAME.md`). Depois de trocar uma, rode na pasta do projeto:

```
python ferramentas/processar_cenario.py          (todos os cenários)
python ferramentas/processar_cenario.py canion   (só um)
```

O script recorta o magenta, emenda as pontas das camadas, separa os objetos da folha e grava
`assets/cenarios/<cenario>/` e `data/cenarios/<cenario>.js`. As provas (emendas e bordas ampliadas) vão para
`capturas/processamento/`. A ordem dos objetos na folha e os trechos do "alternado" ficam na receita
`CENARIOS`, no começo do script. Se a fase nova entrar no mapa de fases, veja "Mapa de fases", mais abaixo.

Sobre o relevo: o chão é a **soma das camadas**. `amplitude` é a altura dos morros daquela camada e
`comprimentoOnda` é a largura de cada morro. Poucas camadas grandes = colinas suaves; camadas pequenas e
curtas = chão esburacado (mais difícil de dirigir).

---

## Como mudar a aparência de um veículo

Os veículos são **desenhados por código, em partes** (casco, esteira, rodas, torre, cano, escotilha, piloto
robô, antena, escapamento). Ninguém precisa desenhar nada: a aparência sai de três lugares.

1. **O tamanho** vem das medidas físicas da ficha: `chassi` (largura, altura, chanfro), `rodas`
   (raio, posições), `torre` (posição e raio) e `canhao` (comprimento, espessura). Mudou o chassi, o desenho
   acompanha.
2. **O estilo** vem de um molde em `data/visuais.js`: `'amigavel'` (verde, arredondado, robô de cabeça
   redonda e olhos ciano, o Tatu) ou `'brutal'` (vermelho-escuro e carvão, angular, espinhos, ferrugem e
   robô de visor vermelho, os inimigos e chefes). Sem bloco `visual`, um veículo do jogador nasce
   `'amigavel'` e um inimigo nasce `'brutal'`.
3. **Os ajustes** ficam no bloco `visual` da ficha: qualquer valor do molde pode ser trocado ali.

### Os campos do bloco `visual`

| Campo | O que muda |
|---|---|
| `estilo` | o molde: `'amigavel'` ou `'brutal'` |
| `casco`, `torre` | forma: `'arredondado'`/`'arredondada'` ou `'angular'` |
| `piloto` | robô na escotilha: `'redondo'`, `'visor'` ou `null` (sem piloto) |
| `escalaPiloto` | tamanho do robô (1 = normal; o padrão acompanha o raio da torre) |
| `cores` | só as cores que quiser trocar: `casco`, `cascoClaro`, `cascoEscuro`, `torre`, `torreClaro`, `torreEscuro`, `cano`, `canoClaro`, `canoEscuro`, `esteira`, `esteiraElos`, `rodas`, `rodasMiolo`, `metal`, `detalhe`, `ferrugem`, `farol`, `piloto`, `pilotoEscuro`, `olhos`, `fundoOlhos` |
| `detalhes` | `rebites`, `caixas`, `farol`, `escapamento`, `antena` (sim/não); `paineis`, `espinhos`, `ferrugem`, `rachaduras` (quantidade) |
| `cano` | `{ anel: true/false, freio: true/false }` (anel de reforço e freio de boca) |
| `contorno`, `esteira`, `elo` | espessura do contorno, da esteira e tamanho dos elos (metros) |
| `torreLargura`, `torreAltura` | proporção da torre em relação ao raio |
| `semRodas` | `true` = casamata sem esteira (como a Fortaleza) |
| `escape` | `{ x, y }`: de onde sai a fumacinha (ex.: topo de uma chaminé) |
| `formas`, `formasAtras` | desenhos extras na frente/atrás do casco: `circulo`, `retangulo`, `poligono` e `listras` (faixa de perigo); coordenadas em metros a partir do centro do casco, x para a frente |
| `fumacaEscape` | `{ intervalo, tamanho, vida, cor }` da fumacinha |
| `rodagem` | rodas **só de desenho** (a física continua com as rodas de `rodas`): `{ rodas, raioRoda, abertura, motriz: { raio, altura, x }, guia: { raio, altura, x }, roletes: [frações de 0 a 1], raioRolete, corDentro }`. O Tatu usa 5 rodas de apoio, motriz dentada atrás, roda-guia na frente e 2 roletes. Sem `rodagem`, aparecem só as rodas reais |

Também na ficha (fora do `visual`): `piscarDano: { duracao, intensidade }` muda a piscada vermelha ao
levar dano (padrão 0,15 s e 0,45; os chefes usam 0,06 s e 0,18). `cores.pneu` (opcional) desenha um aro
de borracha escura em volta das rodas.

As animações (recuo do cano, clarão, piscar dos olhos, piloto abaixando ao levar dano, balanço da
suspensão e da antena) e a fumaça preta de vida baixa ficam em `data/visuais.js` (`animacao` e
`fumacaVidaBaixa`), e valem para todos.

**Volume** (v0.7.1), também em `data/visuais.js`, bloco `volume`, para tudo que é desenhado em partes
(tanques, inimigos, chefes, torres, drone, aeronaves e projéteis): `meioTom` e `larguraMeioTom` (faixas
de meio-tom entre a luz, a cor base e a sombra — 3 tons), `luzCima` e `sombraBaixo` (degradê leve de luz
de cima), `brilho` (reflexo do metal nas bordas de cima e nas curvas), `sombraContato` e `alturaContato`
(sombra sob a torre, do casco na esteira, sob o piloto e do colar das torres). Tudo é pré-renderizado
junto com as peças: não custa nada por quadro. Ponha 0 para desligar um efeito.

### Exemplo 9 — Um Tatu azul com piloto de visor (testado e desfeito)

Em `data/veiculos/tatu.js`, troque o bloco `visual` por:

```js
  visual: {
    estilo: 'amigavel',
    piloto: 'visor',                         // robô de visor no lugar da cabeça redonda
    cores: {
      casco: '#4f86b5', cascoClaro: '#7fb3dd', cascoEscuro: '#35628a',
      cano: '#3f6f99', canoClaro: '#6a9cc6', canoEscuro: '#2b4f70',
      olhos: '#ffe066'                       // visor amarelo
    },
    detalhes: { espinhos: 3, caixas: false } // uns espinhos e sem o tambor de combustível
  },
```

Salve e recarregue o jogo (Ctrl+F5): o Tatu aparece azul, com espinhos no para-lama e um robô de visor amarelo.
Formas, rodas, esteira e animações continuam iguais. Para voltar, deixe só `estilo: 'amigavel'`.
Se o estilo tiver um nome que não existe, a tela de erros avisa qual ficha está errada.

### Drone, helicóptero, torres e projéteis

- **Drone** (`data/suportes/beija-flor.js`, `coruja.js`, `abelha.js`, bloco `aparencia`; `desenho` escolhe o
  desenho por partes — veja "Como criar um drone novo"): `tamanho`, cores do corpo
  (`corCorpo`, `corClaro`, `corEscuro`), `corOlho` (lente), `corHelice`, `corArma`, `corMetal`,
  `corDetalhe` e a inclinação ao andar (`inclinacaoMaxima` em graus, `inclinacaoPorVelocidade`).
- **Helicóptero do especial** (`data/veiculos/tatu.js`, `habilidades.especial.aparencia`): `tamanho`,
  `opacidade`, `corCorpo` (oliva), `corAreia` (camuflagem), `corClaro`, `corEscuro`, `corVidro`, `corMetal`,
  `corMetalEscuro`, `corRotor`, `corPontaPa`, `corRobo` e `corOlhos` (piloto), `corFuro` e `corMissil`
  (casulo), `velocidadeRotor`, `raioRotor` e `casulo: { x, y }` — a boca do casulo, de onde saem os mísseis.
- Desde a v0.23.0 torres e aeronaves são **pintadas**; as cores dos dois itens (helicóptero e torres) valem para `modo: 'codigo'`.
- **Torres** (`data/torres/`, bloco `aparencia`): `corBase` (concreto), `corCorpo`, `corCabeca`, `corCano`,
  `corMetal` (espinhos), `corFaixa` (faixa de perigo) e `corLuz` (visor). O tamanho vem do bloco `corpo`.
- **Projéteis** (`data/armas/`, bloco `projetil`): `forma` escolhe o desenho. Sem `forma`, é uma granada;
  `'bala'` é um traçante, `'missil'` tem aletas, chama e rastro de fumaça (`fumacaCada` = segundos entre
  baforadas), e `'bomba'` é uma bomba redonda girando com faíscas no pavio. Cores: `cor`, `corRastro`,
  `corPonta`, `corChama`.
- **Explosões** (`explosao` de cada arma e `explosaoMorte` dos veículos): `particulas` é o total (clarão +
  fogo + fumaça + faíscas). As cores quentes de `cores` viram fogo e as acinzentadas viram fumaça.

---

## Como criar ou trocar uma habilidade

O tanque do Jogador 1 tem 3 **encaixes** de habilidade. Desde a v0.11.0, LB e RB são **peças
de fábrica** (`data/equipamentos/tanque-ativos.js`, escolhidas em `equipamentos.inicial` da ficha; veja "Como ajustar uma
peça de fábrica"); só o especial (Y) continua na ficha do veículo (`habilidades` em `data/veiculos/tatu.js`).
O formato de cada habilidade é o mesmo nos dois lugares:

| encaixe | botão | teclado | como recarrega |
|---|---|---|---|
| `lb` | LB | Q | por tempo (`recarga`, em segundos) |
| `rb` | RB | E | por tempo (`recarga`) |
| `especial` | Y | R | enche com o **dano** que os jogadores causam (`carga`) |

Y também desvira o tanque: **capotado, Y só desvira** e nunca chama o especial.

Cada habilidade escolhe um **tipo** que o motor já sabe fazer (`src/engine/habilidades.js`) e ajusta os
números. Trocar uma habilidade, ou dar habilidades diferentes a outro tanque, é só mexer na ficha.

| tipo | o que faz | campos |
|---|---|---|
| `missil_teleguiado` | mísseis saem do cano e perseguem o inimigo mais próximo dentro do cone (inclusive o chefe); sem alvo, vão retos | `arma`, `alcance` (m), `cone` (graus para cada lado do cano), `curvaMaxima` (graus/s que ele consegue virar), `som`, `quantidade` (mísseis por aperto, padrão 1), `intervalo` (segundos entre eles; obrigatório com quantidade maior que 1) |
| `impulso` | nitro: arranca para o lado do analógico esquerdo na hora do aperto (neutro = para a frente do tanque), com chama, linhas de velocidade, tranco de câmera e rastro | veja a tabela do nitro abaixo |
| `apoio_aereo` | aeronaves cruzam a tela e atacam. `aeronave`: `'helicoptero'` (padrão, Tatu), `'bombardeiro'` (Jabuti) ou `'caca'` (Lebre); `disparo`: `'missil'` (padrão: mísseis guiados repartidos entre os inimigos na tela), `'bomba'` (bombas caem da barriga, uma fileira ao longo do voo; `inerciaBomba` = quanto da velocidade do avião a bomba leva) ou `'rajada'` (tiros retos no inimigo mais perto à frente e embaixo; `dispersao` em graus); `formacao: [{ x, y }]` = aeronaves extras (metros atrás/abaixo da líder) | `duracao`, `altura`, `arma`, `misseis`, `inicioDisparo`/`fimDisparo` (fração do voo), `anguloSaida`, `curvaMaxima`, `som` (chegada), `somRotorContinuo` (som contínuo do rotor) + `rotorDistancia: { perto, longe }` (m: volume cheio até "perto" da câmera, some em "longe"), `somSaida`, `aparencia`. O som de cada míssil vem da arma (`sons.tiro`) |
| `mina` | lança uma mina para a frente, num arco baixo: cai `antesDoInimigo` m antes do inimigo de chão mais perto, entre `alcanceMinimo` e `alcanceMaximo` m, ou a `distancia` m se não houver ninguém. Encostou num inimigo no ar, explode. No chão, ela arma depois de `armar` s e explode quando um inimigo chega a `raioGatilho` m dela, ou sozinha depois de `duracao` s. No máximo `maximo` minas ao mesmo tempo (soltar mais uma explode a mais antiga) | `arma` (só a explosão dela importa), `alcanceMinimo`, `alcanceMaximo`, `distancia`, `antesDoInimigo`, `velocidadeVoo` (m/s), `tempoMinimo` (s), `gravidadeVoo` (m/s²: mais = arco mais alto), `armar`, `duracao`, `raioGatilho`, `maximo`, `som`, `somQueda`, `somArmada`, `aparencia: { raio, cor, corBase, corLuz }` |
| `investida` | arrancada curta **para a frente**; inimigo (ou torre) que encostar na frente leva dano e empurrão, uma vez por investida. O casco é seguro para não capotar | `duracao`, `aceleracao`, `impulsoInicial`, `velocidadeMaxima`, `multVelocidade`, `dano`, `empurrao`, `empurraoVertical`, `alcance` (m além da frente), `recuo`, `giroMaximo` + `estabilizar` (0 a 1), `tremor`, `som`, `somImpacto`, `visual` (igual ao do nitro) |
| `leque` | vários foguetes **não guiados** saindo em leque em volta do cano (com `quantidade: 1`, um tiro só: é o Chicletão) | `arma`, `quantidade`, `abertura` (graus do leque inteiro), `intervalo` (s entre eles; 0 = todos juntos), `dispersao` (graus extras de erro), `recuo`, `som` (opcional: troca o som de tiro da arma), `efeitoAlvo` (veja abaixo) |
| `mola` (v0.11.2) | pula `altura` m (com um empurrão de `avanco` m/s para o lado do analógico) e, ao tocar o chão, machuca e empurra quem estiver a até `raio` m. No ar, o casco não gira (`giroMaximo`, `estabilizar`, como a investida). Queda mais lenta que `quedaCheia` m/s bate mais fraco (até metade) | `altura`, `dano`, `raio`, `avanco`, `armar` (s antes de valer o pouso), `tempoMaximo`, `empurrao`, `empurraoVertical`, `poeira` (bolinhas), `tremor`, `som`, `somQueda`, `visual: { tipo: 'mola', cor, corAnel }` |
| `protecao` (v0.11.2) | um efeito temporário no próprio tanque, no mesmo formato do Escudo do drone (Guarda-chuva de Aço) | `duracao`, `efeito` (ex.: `danoRecebidoMult: 0.6`, `grupo: 'protecao'`), `visual: { tipo: 'guardachuva', cor, corListra, corFaisca }`, `som` |

**`efeitoAlvo` (v0.11.2):** efeito que fica em quem a arma acertar (todo inimigo no raio da explosão), por
`duracao` s. Campos de `efeito`: `velocidadeMult` (rodas), `ritmoMult` (recarga do canhão),
`danoRecebidoMult` (leva mais dano). `chefe` = fração do efeito que vale no chefe (0,25 = um quarto).
`visual`: `tipo` (`'chiclete'` nas rodas ou `'tinta'` no casco), `cor`, `cores` e `respingo` (bolinhas do
respingo), `poca: true` (poça no chão, largura `larguraPoca` m). Exemplo: o Chicletão
(`data/equipamentos/tanque-ativos.js`).

**`efeito.grupo` (v0.11.2):** efeitos com o mesmo grupo **não se multiplicam**; vale só o mais forte (o menor
multiplicador). O Escudo do drone e o Guarda-chuva usam `grupo: 'protecao'`.

Todas têm `nome` (aparece no painel) e, se forem `lb`/`rb`, `recarga`. `icone` (opcional) escolhe outro
desenho para o botão do HUD e da garagem (lista em `data/ajustes.js`, `hud.icones`; sem ele, vale o do tipo). Qualquer uma aceita
`piscarPronto: true`: o botão pisca amarelo quando ela está pronta, como o Y do especial (que sempre pisca;
`piscarPronto: false` desliga). A cor e o ritmo do pisca ficam em `data/ajustes.js`, `hud.prontoPiscando`
(`cor`, `velocidade`, `minimo`).

**Campos do nitro (`impulso`):**

| campo | o que faz |
|---|---|
| `impulsoInicial` | tranco na hora do aperto (m/s de velocidade somada de uma vez) |
| `duracao` | segundos de força total |
| `aceleracao` | força durante o nitro (m/s²) |
| `velocidadeMaxima` | limite de velocidade com o nitro (m/s; o Tatu normal anda ~9,7) |
| `multVelocidade` | quanto o giro das rodas pode passar do normal durante o nitro (1,8 = 80% a mais) |
| `retorno` | segundos para voltar suave ao limite normal depois do nitro |
| `limiarDirecao` | quanto o analógico precisa estar inclinado para escolher o lado (0 a 1) |
| `vertical` | empurrão para cima (m/s), **desligado (0) no padrão**; um pouco faz o tanque "saltar" |
| `giroMaximo` | trava o giro do casco (graus/s) para não capotar |
| `rastro`, `som` | cor do rastro e som (o Tatu usa `nitro_turbina`) |
| `visual` | `{ coresChama, tamanhoChama, linhas, corLinhas, tremor, zoom }`: chama no escapamento (ou na frente, indo de ré), quantas linhas de velocidade (0 a 1), tranco e zoom da câmera (negativo = afasta) | O especial tem ainda `carga`,
`pesoTanque` e `pesoDrone` (quanto cada ponto de dano do tanque / do drone enche a barra) e `somPronto`.
O turbo do drone pode encher a barra mais rápido com `cargaEspecialMult` no efeito dele.

Dano, raio, velocidade e visual do míssil ficam na **ficha da arma** (`data/armas/missil-tatu.js`).
Projéteis com `forma: 'missil'` são desenhados como míssil (com chama e rastro).

Números atuais do Tatu (v0.5.1): **LB** solta 3 mísseis de 35 de dano (raio 2,2 m), um a cada 0,18 s, com
recarga de 7 s. **RB** (nitro): tranco de 6 m/s, 0,9 s de força, até 17 m/s (normal ~9,7), recarga 8 s.

### Exemplo 10 — LB em leque: 5 mísseis mais fracos (testado e desfeito)

Testado no navegador (um aperto de LB lançou 5 mísseis, um a cada 0,1 s, e o botão piscou amarelo de
novo depois de 9 s) e desfeito: o jogo continua com 3 mísseis. Em `data/veiculos/tatu.js`, no `lb`:

```js
    lb: { nome: 'Míssil', tipo: 'missil_teleguiado', recarga: 9, arma: 'missil-tatu',
      quantidade: 5, intervalo: 0.1, piscarPronto: true,
      alcance: 45, cone: 35, curvaMaxima: 140, som: 'missil_lancamento' },
```

Para cada míssil ficar mais fraco, baixe `dano` em `data/armas/missil-tatu.js` (ex.: 35 → 22). Cada
míssil procura o alvo de novo ao sair, então eles se espalham entre os inimigos do cone.

### Exemplo 11 — Nitro que dá um pulinho (testado e desfeito)

Testado (o tanque arrancou para o lado do analógico e saiu do chão por um instante) e desfeito. No `rb`
de `data/veiculos/tatu.js`, troque só estes números:

```js
      impulsoInicial: 8, vertical: 3.5, velocidadeMaxima: 19,
```

`vertical` acima de ~5 faz o Tatu capotar em morro. Para um nitro só para a frente, ignorando o analógico,
use `limiarDirecao: 2` (o analógico nunca passa de 1).

### Exemplo 6 — Trocar o nitro por um "Foguete pesado"

Este exemplo foi testado de verdade no navegador (o RB passou a lançar o foguete, que perseguiu e acertou
o inimigo, com recarga de 12 s no painel) e depois desfeito: o jogo continua com o nitro.

**1.** Crie a arma `data/armas/foguete-pesado.js`:

```js
// Arma de exemplo do guia (docs/COMO-PERSONALIZAR.md): foguete lento e forte.
export default {
  id: 'foguete-pesado',
  nome: 'Foguete Pesado',
  sons: { tiro: 'missil_voo', explosao: 'explosao_inimigo' },
  velocidade: 14,          // bem mais lento que o míssil normal (24)
  gravidadeMult: 0,
  intervaloTiro: 0,
  dispersao: 0,
  tempoVida: 6,
  dano: 180,               // o dobro do míssil normal
  raioExplosao: 4,
  impulso: 25,
  projetil: { raio: 0.28, forma: 'missil', comprimento: 1.8, cor: '#3d3d3d', corPonta: '#ffd166',
    corRastro: '#cfcfcf', corChama: '#ff7b39', rastro: 0.3 },
  explosao: { particulas: 40, cores: ['#fff1a8', '#ffb347', '#ff5e3a', '#5a5a5a'], tamanho: 0.45, tremor: 0.6, vibracao: 0.6 },
  disparo: { particulas: 12, cor: '#ffd27a', vibracao: 0.6 }
};
```

**2.** Registre a arma em `data/index.js` (import + lista `armas`), como no Exemplo 2.

**3.** Em `data/veiculos/tatu.js`, troque a linha do `rb`:

```js
    rb: { nome: 'Foguete', tipo: 'missil_teleguiado', recarga: 12, arma: 'foguete-pesado',
      alcance: 60, cone: 20, curvaMaxima: 60, som: 'missil_lancamento' },
```

`curvaMaxima` baixa (60) deixa o foguete "pesado": ele vira devagar, então erra alvos rápidos e acerta os
grandes. Um tipo, um encaixe ou uma arma que não existe aparece na tela de erro com o arquivo e o campo.

### O turbo do drone (X)

Durante o turbo (efeito `armasTurbo: true` na ficha do drone):
- o **tanque** atira em rajada: bloco `turbo: { rajada, intervalo, multiplicadorDano }` na ficha da arma do
  canhão (`data/armas/canhao-tatu.js`);
- o **drone** troca a arma pela `armaTurbo` da ficha dele (`missil-beija-flor`). Uma arma com bloco
  `guiado: { cone, alcance, curvaMaxima }` procura sozinha um alvo ao atirar.

---

## Como criar um tanque novo para a garagem

Os tanques que os jogadores podem comprar ficam na lista `tanques` de `data/garagem.js`, na ordem das
páginas da garagem. Cada um é uma ficha normal de veículo (`data/veiculos/`) com um bloco **`garagem`**:

| campo | o que faz |
|---|---|
| `nome`, `descricao` | textos da página do tanque (a descrição quebra em linhas sozinha) |
| `preco` | diamantes para comprar; **0 = já vem com o jogo** (o tanque inicial, `partida.tanque` em `data/index.js`, precisa ter preço 0) |
| `atributos` | `{ vida, ataque, velocidade }` de 0 a 10 (`escalaAtributos`): só as barras da tela |
| `melhorias` | até 4 (ou mais) melhorias; cada uma multiplica `campos` da ficha (caminho com pontos, ex.: `'canhao.multiplicadorDano'`) pelo valor de `niveis` (5 níveis: `niveis[0]` = nível 1). Cada número é o **total** naquele nível, não o quanto ele soma: `[1.15, 1.27, 1.38, 1.49, 1.6]`, e o jogo confere que a lista só cresce (ou só diminui, na espera). `texto` usa `{n}` (percentual), `icone` vem da lista de ícones, `atributo` (opcional) faz a barra crescer junto, `custos` (opcional) troca os preços de `custosPadrao` |

As melhorias são aplicadas numa **cópia** da ficha na hora da partida: a ficha original nunca muda. O
drone tem o mesmo bloco `garagem` (`data/suportes/beija-flor.js`), com melhorias que valem para todos os tanques.
Em `data/garagem.js` ficam ainda: fundo (imagem do hangar), posição da plataforma, tamanho do veículo,
`troca` (o veículo sai e entra andando ao trocar de página: tempos de saída e entrada, distância, poeira),
`layout` (tamanho de cada texto e a posição/largura dos painéis laterais), `custosPadrao`, sons de
compra/melhoria e a festa (faíscas, tempo do contador de diamantes). Desde a v0.7.1 também `vida`
(o veículo "vivo" na plataforma: torre virando para a câmera, piloto olhando em volta e acenando,
fumacinha do escapamento, trancos do motor ligado, drone flutuando) e `luz` (luz quente do hangar em
cima do veículo, mais fria embaixo, e a sombra projetada na plataforma). Desde a v0.9.0 o bloco `vitrine`
controla a **ilustração** em destaque: `escala`, `larguraMaxima`, `flutuar`, `respirar` e `inclinar`. Para
trocar ou acrescentar uma ilustração: `imagens/LEIAME.md` (arquivo `imagens/garagem/vitrine-<nome>.jpeg` +
`python ferramentas/processar_cenario.py garagem`). Sem ilustração, aparece o desenho do jogo.

### Poder e economia (v0.7.0)

- **Poder** do conjunto tanque + drone: `data/garagem.js`, bloco `poder`. Poder = `poder` do bloco
  `garagem` do tanque (sem ele, `base`) + soma, em cada melhoria comprada, de *peso x percentual ganho*
  (Blindagem nível 3 = +30% x 0,4 = 12). Pesos em `pesosTanque` / `pesosDrone` (pela chave da
  melhoria) ou no campo `poder` da própria melhoria.
- **Poder recomendado** de cada fase: campo `poderRecomendado` da ficha da fase. No mapa ele fica verde
  (seu Poder alcança), amarelo (a partir de `faixaPerto` do recomendado) ou vermelho. Perdeu com o Poder
  abaixo do recomendado: a tela de derrota mostra "Melhore seu tanque na garagem" e o botão Garagem vem
  primeiro.
- **Preços:** `preco` no bloco `garagem` de cada tanque; níveis das melhorias em `custosPadrao`.
- **Bônus de vitória:** `recompensa.diamantes` da fase, cheio só na primeira vitória; as repetidas pagam
  `progresso.bonusRepetido` de `data/ajustes.js` (ou `recompensa.repetida` da fase).

### Exemplo 14 — Um tanque "Coelho" para a garagem (testado e desfeito)

Testado no navegador: apareceu como 4ª página da garagem, com cadeado e preço 300, foi comprado,
selecionado e jogado; depois tudo foi desfeito.

**1.** Copie `data/veiculos/lebre.js` para `data/veiculos/coelho.js` e troque o começo e o bloco `garagem`:

```js
  id: 'coelho',
  nome: 'Coelho',
  ...
  garagem: {
    nome: 'Coelho',
    descricao: 'Treino: uma Lebre rosa e mais barata.',
    preco: 300,
    atributos: { vida: 3, ataque: 4, velocidade: 8 },
    melhorias: { ... }       // pode copiar as da Lebre
  },
```

e, no bloco `visual.cores`, troque `casco: '#2f7fd1'` por `casco: '#e07aa8'` (e `cascoClaro`/`cascoEscuro`).

**2.** Em `data/index.js`: `import coelho from './veiculos/coelho.js';` e ponha `coelho` na lista `veiculos`.

**3.** Em `data/garagem.js`: `tanques: ['tatu', 'jabuti', 'lebre', 'coelho']`.

Um tanque da lista sem bloco `garagem`, um campo de melhoria que não existe na ficha ou um ícone
desconhecido aparecem na tela de erro com o arquivo e o campo.

## Criar uma arma para o tiro básico (v0.38.0)

Tatu, Lebre e Jabuti trocam de arma na garagem (v0.41.0): canhão, metralhadora dupla, canhão pesado, metralhadora giratória ou canhão de
raio. Cada **arma** tem o próprio nível, de 0 a 5, e a melhoria "dano" é o nível da arma equipada: melhorou uma vez, vale nos três tanques.

- **Arma que vem com um tanque:** `loja.origem: 'jabuti'` e `preco: 0`. Comprar o tanque libera a arma para os outros. Sem o tanque, ela
  aparece trancada na bancada ("Compre o Jabuti para liberar essa arma": `trancada`, em `data/textos.js`, `oficina`).
- **Arma da casa:** no tanque de origem ela causa mais dano no tiro básico. O valor fica em `data/garagem.js`, `armaDaCasa: { dano: 1.1 }`
  (1.1 = +10%; 1 = sem bônus). Poderes, mísseis e especial não mudam.
- **Arma comprada com diamantes** (`preco` maior que 0, sem `origem`): serve nos três e não tem casa.

**1. A ficha.** Copie a mais parecida em `data/armas/` e mude o `id`:

| Quero uma arma que... | Copie | O que manda |
|---|---|---|
| dá um tiro forte que explode | `canhao-tatu.js` | `dano`, `intervaloTiro`, `raioExplosao` |
| dispara sem parar | `metralhadora-giratoria.js` | bloco `giro`: `subir` (segundos até a cadência cheia), `descer`, `minimo` (cadência com os canos parados) |
| carrega e atravessa a fila | `canhao-raio.js` | bloco `feixe`: `carga`, `largura`, `alcance`, `cor`, `danoObjetos` e `turbo` |

**2. O bloco `loja`** (é ele que põe a arma à venda): `nome`, `preco` (0 só na arma que vem com o tanque), `desenho` (começo do nome das
peças na imagem: `canhao`, `dupla`, `pesado`, `metra` ou `raio`), `explica` (a frase da Aurora) e `pecas` (os 5 nomes, um por nível).

**3. O Turbo do drone.** Na metralhadora é o bloco `turbo` (tiros colados, `multiplicadorDano`); no raio, `feixe.turbo` (carga e intervalo
menores). As armas à venda ganham o mesmo que o canhão: cerca de 2,1 vezes.

**4. Registre** em `data/index.js` (o `import` e a lista `armas`) e na ficha do tanque: `garagem.armas: ['canhao-tatu', ..., 'sua-arma']`.
A primeira da lista vem com o tanque e precisa ser a de `canhao.arma`.

**5. O desenho.** Com um `desenho` que já existe, a arma nova usa aquelas peças. Desenho próprio pede peças novas nas duas imagens (abaixo).

**6. Confira o equilíbrio.** Dano por segundo contra um alvo = `dano` ÷ `intervaloTiro`. As três de hoje ficam entre 53 e 59.
Se faltar um campo, a tela vermelha diz qual. Se um progresso salvo tiver uma arma que você apagou, ele volta ao canhão sem perder o resto.

## Dar evolução a outro tanque (v0.38.0)

São duas partes separadas. Tanque sem elas continua como sempre foi.

**Na partida, no menu e na tela de entrada:** `visual.evolucao` na ficha do tanque aponta para um arquivo como
`data/veiculos/evolucao-tatu.js` (a Lebre e o Jabuti têm os deles, v0.41.0): uma imagem com as peças e, para cada nível de 0 a 5, qual peça entra.

| Lista | Muda com a melhoria | O que tem |
|---|---|---|
| `armas` | dano (nível da arma equipada) | `boca` (ponta do cano), `bocas` (dois canos: a altura de cada um; o clarão alterna), `fixa` (o que fica parado) e `movel` (o cano que corre no tiro; `null` = não recua) |
| `lanca` | recarga | o lançador no teto e a `boca` de onde sai o míssil |
| `blindagem` | vida | `saia`, `placa` e `aba` |
| `motor` | velocidade | `escape`, `rodas`, `esteira`, `saia` (saia curta no lugar da que vem no desenho do tanque) e `molas` (sobre o casco, atrás das rodas) |

As peças ficam na mesma escala de `pecas-pintadas-<tanque>.js`. Elas só mudam o desenho e a ponta do cano: física e colisão não mudam.

**Na garagem nova:** `garagem.oficina` na ficha do tanque aponta para um arquivo como `data/oficina/tatu.js` (ou `lebre.js` e `jabuti.js`),
com a imagem grande, as quatro
partes, os nomes das peças, para onde a câmera vai e o que sai antes de a peça nova entrar. O começo do arquivo explica campo por campo.
Tempos, câmera, bancada e sons valem para todos e ficam em `data/garagem.js`, bloco `oficina`. O tanque também precisa de `garagem.armas`.

As armas ficam numa folha só, para os três (`data/oficina/armas.js`): o ponto de encaixe e o desenho de cada uma. `bocal` = [x, largura, altura]
da elipse da borda do bocal: a peça que chega some dentro dela, em vez de passar por cima da torre. As imagens e as fichas de
peças saem de `ferramentas/processar_oficina.py`.

A imagem grande só é carregada ao entrar na garagem e é solta ao sair. Mantenha até 2000 x 2560 pixels (cerca de 20 MB de memória).

## O robô do jogador: peças, preços e cores (v0.42.0)

Tudo fica em **`data/robo.js`**. O bloco `opcoes` tem as peças (`cabeca`, `olho`, `pad` = pintura, `ades` = adesivo, `costas`) e as duas
listas de cor (`luz` dos olhos e `cor` da lataria). A **primeira** opção de cada lista é o visual de quem começa e precisa ser grátis.
Cor é sempre grátis. Não troque um `id` que já saiu: é por ele que a compra fica salva.

```js
{ id: 'cartola', nome: 'Cartola', preco: 900, cores: ['#33343c', '#7a3fc4'] }   // uma peça, com as cores dela
{ id: 'lilas', nome: 'Lilás', preco: 0, cor: '#c9a0f0' }                        // uma cor de lataria ou de luz
```

- **Mudar preço, nome ou cor:** só trocar o valor. **Tirar uma peça:** apague a linha; quem a usava volta para a primeira da lista.
- **Outra versão de uma peça que existe:** use um `id` novo e `modelo` com o nome da peça no 3D.
- **Peça com forma nova** é modelo 3D: entra em `vendor/robo-3d/fonte/modelo.js`, e o pacote precisa ser refeito (veja `vendor/robo-3d/LICENSE.txt`).
  Depois, o nome dela entra na lista `MODELO_ROBO` de `src/game/validar.js`.
- **Mudou o robô de quem começa?** Refaça as fotos dele com `ferramentas/robo-padrao.html`.

| Bloco de `data/robo.js` | O que muda |
|---|---|
| `partes` | ordem das partes na oficina, distância e altura da câmera e para que lado ele vira |
| `figuras` | nitidez das folhas feitas do 3D e quantos segundos esperar por elas |
| `olhar` | de quanto em quanto tempo ele olha para quem joga, por quanto tempo e quando não deve olhar |
| `piloto` | tamanho e lugar do busto em cada tanque, em px da pintura. `janela` = contorno do vidro (Titã); `apagar` = resto do piloto antigo |
| `mapa` | altura e velocidade do robô no mapa de fases |

O tamanho dele no cartão do J1 e no resultado fica em `data/ui.js` (`menu.jogadores.robo` e `resultado.robo`). Os sons da oficina são feitos
por código em `src/engine/audio/sons-robo.js` e seguem o volume de efeitos. No mesmo arquivo: `FALA` = o que ele "diz" por humor
(notas, começo e duração), `BPM` e `musicaRobo` = a música da dança. Em `src/game/oficina-robo.js`: `REAGE` = os gestos e as falas de cada
escolha (v0.52.0), `DANCA` = segundos da dança, `SOZINHO` = segundos parado até dançar sem ninguém pedir. Com "reduzir movimento" ligado no
aparelho, ele não faz gestos nem dança sozinho. Os passos da dança ficam em `src/game/robo-vivo.js`.

**A estrada do mapa:** `caminho` em `data/mapa-fases.js` tem um trecho por par de fases (`'fase-5>fase-6'`): os pontos da estrada pintada e,
se ela passar atrás de um morro, o contorno dele em `morros`. Fase sem trecho funciona igual; o robô só não anda até ela.

**Arte da oficina de um tanque:** `python -I ferramentas/processar_oficina.py <pasta com as peças> <tanque>` monta
`assets/garagem/oficina-<tanque>.webp` e reescreve o bloco `pecas` de `data/oficina/<tanque>.js`.

## 3D ligado ou desligado, e os desenhos que se perdem (v0.46.1)

No Xbox o 3D fica desligado (`src/engine/tem-3d.js`) e valem as figuras prontas. A exceção é a oficina do robô.

- **Para testar**: abra com `?3d=0` (desliga) ou `?3d=1` (liga). O aparelho lembra da escolha; `?3d=auto` esquece.
- **Medidor de desempenho**: mostra se o 3D está ligado e por quê, a memória das imagens e das telas, quantas vezes os desenhos se perderam e o último que caiu.
- **Titã com as peças (v0.49.1)** (`src/engine/tita-figuras.js`): onde o 3D é desligado, a garagem faz as peças da luta e a foto da vitrine 1,2 s depois
  da última mudança (`CALMA`). `VITRINE` = tamanho e pose da foto. Saiu da garagem, a obra para, e a próxima visita termina. Fora dela não há WebGL.
- **Robô guardado no aparelho** (`src/engine/robo-guarda.js`): as figuras do robô são feitas uma vez. Se o modelo ou o corte delas mudar, aumente `VERSAO`.
- **Desenhos perdidos** (`data/ajustes.js`, `abertura.perda`): `descanso` = segundos entre um conserto e outro; `semPausa` = perdeu de novo antes disso, conserta sem pausar a luta.
- **Câmera nas descidas** (`data/ajustes.js`, `camera.descida`): `margem` = folga embaixo da pista mais funda; `alvoTopo` = até onde o tanque pode subir na tela. Apague o bloco para desligar.
- **Vitrine do Titã**: vem pronta em `assets/garagem/vitrine-tita.webp`, e `ferramentas/processar_cenario.py` não a refaz.

## Quando a página 3D do Titã pesa (v0.48.1)

Bloco `ritmo` de `data/oficina/tita.js`. A nitidez começa em `nitidez` e desce pelas `etapas` (`[nitidez, milissegundos por quadro]`), uma de cada vez.
Na menor, `vezes` medidas seguidas acima de `desistir` trocam o 3D pela pintura, e só com o Titã inteiro na tela. `descanso` = segundos sem medir depois
de abrir a página, de comprar e de refazer as peças da luta. A pintura é `assets/garagem/vitrine-tita.webp`, tirada do modelo 3D: o
`processar_cenario.py` não a refaz.

## A garagem do Titã em 3D (v0.46.0)

Tudo fica em `data/oficina/tita.js`: câmeras, nomes das 20 peças, sons, e o quanto ele gira. A ficha do Titã aponta para lá em `garagem.oficina3d`.

- `alto` da câmera: menos = mais perto. `giro`: para que lado ele está virado, em radianos (0 = de frente; 3,14 = de costas).
- **Preços e efeitos não ficam ali.** São os das melhorias, em `data/veiculos/tita.js` e `data/garagem.js`.
- Tire a linha `oficina3d` da ficha e a página volta a ser a de antes. Isso também acontece sozinho em aparelho sem 3D.
- O desenho das peças é o modelo `vendor/robo-3d/fonte/tita.js`, o mesmo da partida.

## O robô do jogador nas pinturas (v0.44.0)

O título, quatro pinturas da história e as quatro vitrines dos tanques têm a **escotilha vazia** no arquivo. O jogo cola o robô do jogador por cima quando a
imagem chega. Os lugares ficam em `data/robo.js`, bloco `pinturas`, em pixels da pintura:

- `cabeca`: centro da cabeça. `ppu`: tamanho (pixels por unidade do boneco). `borda`: altura em que a escotilha corta o corpo.
- `pose`: `aceno`, `alegre`, `festa`, `borda` ou `piloto`. As poses são de `src/engine/robo-gerar.js`, `NAS_PINTURAS`.
- `braco: true`: o braço da frente passa por cima da borda. `vidro`: cor da cabine por cima do robô (Titã).

**Trocou uma dessas pinturas?** A nova também precisa ter a escotilha vazia, senão aparecem dois robôs. Mudou o robô de sempre? Gere as fotos de novo com
`ferramentas/robo-padrao.html`; a do título (`assets/historia/titulo.webp`) já vem com ele colado.

O título com o visual do jogador é uma foto guardada no aparelho e só aparece na abertura seguinte. Sem ela, vale o robô de sempre.

## Depois da vitória (v0.48.0)

Ordem: filme, viagem, resultado. PRÓXIMA começa a fase direto. O filme novo não pode ser pulado; o já visto e a viagem, sim, com um aperto para cada.
`surpresas` em `data/viagem.js` é o que aparece no fim de uma estrada (hoje, o tentáculo em `neve-ponte`): `em` = lugar na pintura, `falta` = a
quantos px do fim começa, `olho` = quanto a câmera anda para o lado, `som`. Fase sem trecho, ou folha que não chegou: do filme direto para o resultado.

## O Titã na viagem (v0.47.2)

A folha do Titã com as peças compradas é feita no próprio aparelho, em segundo plano, depois da vitória, e só com as direções da estrada que vai tocar.
Enquanto ela não fica pronta, vale a reserva sem peças (`assets/viagem/tita-anda.webp`). Bloco `tita` de `data/viagem.js`: `passos` = poses por
ciclo, `porUnidade` = nitidez, `muitas` = estrada com mais de `mais` direções (menos poses, por causa da memória), `leve` = perfil Leve, `espera` =
segundos até desistir. O desenho está em `vendor/robo-3d/fonte/viagem-tita.js`.

## A viagem pelo mapa (v0.43.0)

O veículo do jogador anda pela estrada pintada logo depois do filme de vitória, antes do resultado (v0.48.0), e na abertura da fase do Rio. Os números ficam em `data/viagem.js`:

- `trechos`: de que fase para que fase, por qual estrada. Fase nova sem trecho começa direto, sem viagem.
- `folhas`: a imagem de cada veículo, em `assets/viagem/`. Veículo novo na garagem **precisa** de uma folha aqui.
- `velocidade`, `tamanho` e `tela` (aproximação da câmera, faixas pretas, segundos com o nome da fase).
- No Titã, `porVolta` é quanto ele anda a cada dois passos. Se mudar, o pé passa a escorregar.

As estradas ficam em `data/mapa-fases.js`, bloco `estradas`. `pontos` é o caminho, e `morro` são os dois pontos onde o veículo some e onde volta.
Nos filmes, o campo `viagem` do roteiro diz a estrada. A duração do plano não muda: se a estrada não cabe no tempo, ele começa mais adiante.

## Como criar um veículo novo (v0.13.0)

"Veículo" é tudo que o Jogador 1 dirige: os tanques e o **Robô Titã** (`data/veiculos/tita.js`). Para
o motor eles são iguais — uma ficha de `data/veiculos/` com casco, rodas, motor, canhão, `habilidades`
(o especial do Y), `equipamentos.inicial` (as peças do LB e do RB que vêm na compra) e o bloco
`garagem` (seção anterior). O que muda é só o **desenho**, escolhido no bloco `visual`.

Na partida, a barra de vida do Jogador 1 mostra o nome do veículo (v0.13.1): `garagem.nome` em
maiúsculas ("TATU", "TITÃ"). Para outro texto, ponha `nomeHud: 'NOME'` na ficha; nome comprido diminui a
letra até caber. A bolha do Escudo do drone envolve o desenho de cada veículo (a caixa que a arte
informa); o tamanho dela está na ficha do Escudo (`data/equipamentos/drone-ativos.js`: `visual.escala`,
`folga` e `aparecer`).

| `visual.desenho` | desenho | física |
|---|---|---|
| (sem o campo) | casco de tanque em partes: esteira, rodas, torre, cano, piloto na escotilha (`src/engine/arte-veiculo.js`) | rodas com mola e motor |
| `'tita'` | robô em partes: tronco com cabine e piloto, cabeça, lançador no ombro, braços com punho, **pernas que andam** e propulsores (design novo: `src/engine/arte-tita-novo.js`; antigo: `src/engine/arte-tita.js`) | a mesma dos tanques, com as rodas escondidas (`semRodas: true`) embaixo dos pés |

As pernas do Titã são só desenho: cada pé pisa no chão embaixo dele (pela altura das duas rodas
escondidas), o passo avança com a distância andada e o joelho dobra sozinho. Quem segura o robô em pé
é `chassi.estabilidade` (passou de `anguloMaximo` graus, o giro é puxado de volta) e `chassi.centroMassa`
baixo. Lento e forte em rampa = `motor.velocidade` baixo, `motor.torque` alto e `rodas.atrito` alto.

**Corpo ereto na ladeira (`chassi.postura`, v0.28.0).** O casco invisível deita na ladeira como o de um tanque, mas o
corpo do robô fica quase em pé. Sem o bloco, o corpo acompanha o casco (é o caso de todos os outros veículos).

| campo | o que faz |
|---|---|
| `fracao` | 0 a 1: quanto da inclinação do casco o corpo copia (0,2 = um quinto; 0 = sempre em pé; 1 = como antes) |
| `atraso` | segundos que o corpo leva para acompanhar (maior = mais macio; não deixa a mira tremer) |
| `maximo` | inclinação máxima do corpo, em graus |

O corpo gira em volta do ponto entre os pés e o quadril baixa só o necessário para os dois alcançarem o chão. A caixa de
acerto, a mira, a boca do lançador, as mãos, o escudo e os propulsores usam o ângulo do corpo; a física (subir, capotar,
desvirar) continua com a do casco. Caído ou capotado, o corpo passa aos poucos para o ângulo do casco. Um tanque comum
também aceita o bloco, mas as rodas dele são desenhadas no casco: só faz sentido para robô com pernas.

**Som dos passos (v0.28.0)**: `sons.passos` na ficha do veículo toca aquele evento cada vez que um pé pisa. O Titã não tem
`sons.motor`: sem esse campo, não há ronco contínuo.

O bloco `visual.robo` (só para `desenho: 'tita'`) tem as medidas e cores do robô:

| campo | o que faz |
|---|---|
| `escala` (v0.13.1) | tamanho do desenho (1,25 = 25% maior). As outras medidas de `robo` são do robô em escala 1; as **físicas** da ficha (`chassi`, `torre`, `rodas`, `canhao.comprimento` e `saidaY`, `visual.escape`) são as de verdade e precisam estar multiplicadas pela escala (o Titã: escala 1,25, `rodas.alturaY` −1,9375 = −1,55 × 1,25). Para a massa não mudar, divida as densidades por escala² |
| `passo` | metros de cada passada (passo maior = pernas mais lentas para a mesma velocidade) |
| `alturaPasso` | quanto o pé sobe a cada passo (m) |
| `coxa`, `canela` | tamanho dos dois pedaços da perna (m). A soma precisa alcançar do quadril até o chão: com `rodas.alturaY` mais baixo (pernas mais compridas), aumente os dois |
| `corVerde`, `corVerdeClaro`, `corVerdeEscuro`, `corSombra` | a cor principal (tronco, braços, pernas) em três tons, e o tom mais escuro (quadril, braço e perna de trás) |
| `corAreia`, `corAreiaEscura` | a camuflagem, ombreiras, capacete e pés |
| `corMetal`, `corMetalClaro`, `corMetalEscuro` | juntas, mochila de propulsores, aro da cabine |
| `corVidro`, `corVisor`, `corRobo`, `corOlhos` | vidro da cabine, visor da cabeça, o robozinho piloto e os olhos dele |
| `design` (v0.14.4) | `'novo'` (padrão: 34 peças, ombreira, saia, joelheira, pistões, pé em 2 partes) ou `'antigo'` (o desenho até a v0.14.3) |
| `movimento` (v0.14.4, design novo) | o movimento secundário, todo em números (tabela abaixo) |
| `corMisseis` | pontas dos mísseis no lançador (lista) |
| `corChama` | as 3 cores das chamas dos propulsores (miolo, fora, brilho) |

**Movimento secundário do design novo (`visual.robo.movimento`).** Nada disso mexe na física: é só
desenho, calculado a cada quadro a partir do passo, do pulo e do soco (as peças já estão prontas no
atlas; por quadro elas só são posicionadas). Ângulos em radianos (0,1 ≈ 6 graus).

| campo | o que faz |
|---|---|
| `subirDescer` | quanto o corpo sobe e desce a cada passo (m) |
| `inclinar` | inclinação para a frente ao andar |
| `balancoTronco` | o tronco balança de um lado para o outro a cada passo |
| `bracos.balanco`, `bracos.cotovelo` | balanço dos braços e dobra do cotovelo ao andar |
| `bracos.soco` | quanto o braço da frente estica no soco |
| `ombreira.acompanha` | 0 a 1: quanto a ombreira segue o braço (0 = fica parada, 1 = gruda nele) |
| `ombreira.giro`, `ombreira.atraso` | balanço próprio da ombreira e o atraso dela em relação ao passo (fase) |
| `saia.acompanha`, `saia.giro`, `saia.atraso` | o mesmo para as placas da saia (seguem a coxa) |
| `saia.abrirNoAr` | as placas abrem um pouco no Pulo a Jato |
| `pe.calcanhar`, `pe.dedos` | quanto o calcanhar sobe e a ponta do pé dobra ao sair do chão |
| `pouso.afundar`, `pouso.duracao` | o "peso" na aterrissagem: quanto o corpo afunda (m) e em quantos segundos volta |
| `pouso.atraso`, `pouso.sacudir`, `pouso.inclinar` | atraso do afundar, quanto ombreira/saia sacodem e o tronco inclina no pouso |
| `escurecerTras` | 0 a 1: quanto o braço e a perna de trás ficam mais escuros |

As **juntas** (onde fica o pivô de cada peça: ombros, quadris, pescoço, cotovelo, joelho, tornozelo,
dedos, e onde prendem os pistões) são a geometria do desenho e ficam no motor, na tabela `ESQ` no topo
de `src/engine/arte-tita-novo.js`, com um comentário em cada uma; mudar ali só serve para quem refizer
o desenho das peças. A ordem de desenho é fixa: perna e braço de trás (mais escuros) atrás do tronco;
saia, perna, braço e ombreira da frente na frente.

O canhão do Titã é o **lançador do ombro**: `torre.x`/`torre.y` é a articulação (onde ele gira com a
mira) e `canhao.comprimento` vai dela até a face da frente da caixa. `canhao.saidaY` (v0.13.1, vale
para qualquer veículo) sobe a boca acima do eixo do cano: no Titã a caixa fica um pouco acima da
articulação e os mísseis saem da face, onde estão as 6 pontas (cada tiro tira uma, que volta na
recarga). Desde a v0.28.0 ele só atira com a peça **Salva do Ombro**; o tiro básico são os canhões dos braços (abaixo).
A arma principal de um tanque pode ser **teleguiada com erro de propósito**: bloco `guiado` na ficha da
arma: `acerto` 0,6 = 6 de cada 10 mísseis perseguem o inimigo; os outros saem com um desvio extra de até
`erro` graus. Uma arma com `fracaoChefe` (ex.: `missil-chuva-tita.js`) faz só essa fração do dano no chefe.

**Canhões de antebraço (`data/armas/canhoes-tita.js`, v0.45.0)**, o tiro básico do Titã, no lugar do punho-foguete. É uma arma de
projétil como a dos tanques (`velocidade`, `dano`, `raioExplosao`, `intervaloTiro`, `turbo`...). O que ela tem de seu:

| campo | o que faz |
|---|---|
| `antebraco: true` | o tiro sai da boca do canhão de cada braço, um de cada vez (também na rajada do Turbo). A ficha do veículo precisa de `visual.robo.mira` |
| sem o bloco `loja` | a arma é só do Titã: não aparece nos outros tanques |

**Titã 3D na partida (v0.45.0).** `visual.robo3d: true` na ficha: as peças do Titã são fotos do modelo 3D da garagem
(`vendor/robo-3d/fonte/tita.js`), com o que foi comprado montado nele e o robô do jogador na cabine. `visual.evolui` diz qual melhoria
troca cada peça (`arma`, `blindagem`, `motor`, `lanca`). As fotos são feitas uma vez por montagem, fora da luta
(`src/engine/tita-figuras.js`). Sem WebGL, ou enquanto elas não chegam, valem as de reserva, sem melhorias
(`assets/veiculos/tita-3d.webp`, feitas por `ferramentas/tita-reserva.html`). `robo3d: false` volta ao Titã pintado de antes.

A pose dos braços fica em `visual.robo.mira`, em `data/veiculos/tita.js`: `frente` e `tras` são tabelas de
`[ângulo da mira, ângulo do braço]` em graus (o antebraço sempre aponta para a mira; a tabela decide onde fica o cotovelo);
`recuo`, `recuoBraco` e `tempoRecuo` são o coice; `balanco` é quanto os braços ainda balançam ao andar.

Habilidades do Titã (tipos novos, explicados no topo de cada ficha):

- Salva do Ombro (peça `salva`, tipo `missil_teleguiado`, `data/equipamentos/tanque-ativos.js`, v0.28.0): `quantidade`
  mísseis, um a cada `intervalo` s. `acerto` (0 a 1) é a chance de cada um perseguir o alvo; os outros vão reto, com um
  desvio de até `erro` graus. `ombro: true` faz o tranco e as pontas do lançador sumirem e voltarem na recarga. O dano de
  cada míssil está em `data/armas/missil-tita.js`. Em outro tanque, sai da boca do cano.
- `soco` (peça Soco-Foguete, para os outros tanques): o punho sai da boca do cano, voa reto, acerta o primeiro inimigo e
  volta. Nenhum veículo do jogo a usa hoje.
- `pulo_jato` (peça Pulo a Jato): salto alto, analógico esquerdo guia no ar, impacto pequeno ao pousar;
  nunca passa de `alturaMaxima` acima do chão nem sai pelo topo da tela.
- `chuva_misseis` (o especial Y do Titã, bloco `habilidades.especial` da ficha): `quantidade` mísseis caem
  do alto sobre a área à frente (de `inicio` até `inicio + area` m), `guiados` deles nos inimigos da área.

A chave **"Titã"** do modo laboratório desliga a chama do soco (e as do estoque comum de partículas
continuam valendo para o resto).

**Titã com peças em imagem (v0.14.1, TESTE).** `visual.modo` escolhe o desenho: `'codigo'` (padrão, o
robô desenhado por código) ou `'pecas'` (as peças recortadas de `imagens/pecas/tita-pecas.jpeg`, montadas
no MESMO esqueleto e com a mesma animação: caminhada, pulo com chamas, soco com o punho voando, lançador
perdendo e recuperando as pontas, piloto piscando na cabine). `visual.pecasIA` liga o atlas gerado
(`data/veiculos/pecas-imagens.js`) aos pontos das peças (`data/veiculos/partes/tita.js`: `caixa`,
`ancora`, `ponta` ou `escala`, `largura` = afinar o membro) e `escurecerTras` (0 a 1) escurece a perna e
o braço de trás. No laboratório (`?lab=1`), a chave **"Titã com peças IA"** troca com o jogo rodando
(começa desligada). Como trocar a imagem: `imagens/LEIAME.md` (Peças de veículo em imagem).

**Peças repintadas (v0.14.3).** `visual.repintura` (gerado em `data/veiculos/pecas-repintadas.js`) = as peças
por código repintadas fora do jogo, na mesma forma e no mesmo lugar. Quando existe, o modo `'pecas'` usa ela no
lugar das peças do Nano Banana. Fluxo completo (exportar a folha, repintar, voltar): `imagens/LEIAME.md`,
"Repintar peças de veículo".

**Titã pintado (v0.15.0; reserva do 3D desde a v0.45.0).** `visual.modo: 'pintado'` = o Titã montado com peças
recortadas das vistas laterais da arte (estilo da vitrine), no esqueleto do design novo (chamas do pulo, clarão do
tiro, punho voando, pontas do lançador sumindo e voltando, olhos do piloto piscando). Mesma caixa física e mesmos
números. O desenho por código fica de reserva: `visual.modo: 'codigo'` na ficha, ou a chave "Titã por código" do
laboratório (troca com o jogo rodando). `visual.pintado` é GERADO (`data/veiculos/pecas-pintadas.js`) por
`python ferramentas/processar_cenario.py pintado` a partir de `data/veiculos/partes/tita-pintado.js`:

| Campo da ficha de partes | O que é |
|---|---|
| `imagens` | `lateral` (sem o braço) e `braco` (folha de giro; só a vista do meio) |
| `limiarBraco` | diferença de cor que separa o braço (maior = menos sujeira, braço mais "comido") |
| `escala`, `origem` | metros (do robô) por pixel; pixel que vira o centro do casco (a sola cai no chão do jogo) |
| `juntas` | centro de cada junta em pixels (ombro, cotovelo, pulso, quadril, joelho, tornozelo, dedos...) |
| `tras` | deslocamento (px) do braço e da perna de trás e giro de cada um |
| `pecas` | cada peça: `fonte`, `pivo`, `giro`, `poligono` ou `circulo`, `mais`/`menos`, `preencher` |
| `pontas`, `raioPonta` | as pontas dos mísseis no lançador (quantas tiver a arte) |
| `chao`, `origemX` | (v0.15.1) chão do jogo em m do desenho e o x do centro do casco; a origem é calculada |
| `juntas.lancador`, `bocaLancador` | (v0.15.1) onde o lançador gira e de onde saem os mísseis (centro da boca) |
| `contorno` | (v0.15.1) cor e largura (px) da linha nas bordas de corte e nas partes completadas |

**Caminhada do Titã pintado (v0.15.1)**: `visual.robo.pintado` em `data/veiculos/tita.js` (por cima dos números
do design novo, só no pintado):

| Campo | O que faz |
|---|---|
| `passo` | comprimento da passada (m do desenho); maior = pernas abrem mais, sem o pé escorregar |
| `alturaPasso` | quanto o pé sobe no passo |
| `movimento.agachar` | corpo mais baixo enquanto anda (dá folga ao joelho para a passada) |
| `movimento.apoio` | corpo desce quando os pés estão abertos e sobe na passagem (peso) |
| `movimento.subirDescer` | o contrário (desce na passagem); no pintado fica 0 |
| `movimento.pe.calcanhar` / `pe.dedos` | calcanhar sobe e ponta do pé dobra ao sair do chão |
| `movimento.bracos.balanco` / `bracos.atraso` | quanto o braço balança e quanto vem depois da perna |
| `movimento.ombreira.giro` / `ombreira.atraso` | balanço da ombreira e o atraso dela |

Escurecer o lado de trás: `visual.robo.movimento.escurecerTras`. Detalhes da arte: `imagens/LEIAME.md`,
"Titã pintado: de onde vem cada peça".

**Capotado (v0.16.1).** Passou de `animacao.esconderPiloto.angulo` (100°, em `data/visuais.js`), o piloto
desce para dentro da torre e a tampa da escotilha (peça `escotilha` da ficha de partes) deita fechada em
`esconderPiloto.tempo` segundos; volta ao desvirar. A física continua só com a caixa do casco (como no
desenho por código): a torre e o cano ainda entram no chão quando o tanque fica de cabeça para baixo.
O tanque do jogador pisca BRANCO no dano (`hud.cores.danoJogador`), também no desenho pintado.

**Tanque pintado (v0.16.0; PADRÃO do Tatu).** `visual.modo: 'pintado'` + `visual.pintado` (GERADO,
`data/veiculos/pecas-pintadas-<id>.js`) = o tanque montado com peças recortadas de três vistas laterais da
arte (`src/engine/arte-tanque-pintado.js`): casco, torre com escotilha, piloto (pisca e se abaixa no dano),
antena (balança), cano girando com a mira no pivô do mantelete (recuo, tiro e clarão saem do centro da
boca), cada roda girando com a velocidade, rodas de apoio seguindo a suspensão da física, esteira com os
elos correndo. Física, caixa de colisão e números não mudam. Reserva: `visual.modo: 'codigo'` ou a chave
"Tanques por código" do laboratório. Gerar: `python ferramentas/processar_cenario.py pintado-tanque <id>` a
partir de `data/veiculos/partes/<id>-pintado.js` (passo a passo em `imagens/LEIAME.md`, "Pintar um tanque"):

| Campo da ficha de partes | O que é |
|---|---|
| `imagens` | `original` (folha de giro), `semTorre`, `casco` |
| `alinhar`, `vista`, `limiar` | onde as imagens devem ser iguais; área da vista do meio; diferença de cor que separa uma da outra |
| `escala`, `origemX`, `sola`, `chao` | m por pixel; x do centro do casco; y da sola; onde a sola fica (m abaixo do centro do casco) |
| `contorno` | cor e largura (px) da linha nas bordas de corte |
| `pecas` | casco, torre, piloto, cano (obrigatórias); antena, escotilha, `saia` (opcionais; a saia é a parte do casco desenhada POR CIMA das rodas), `asa` (aerofólio que vibra): `fonte`, `poligono`, `mais`, `menos`, `diferenca`, `preencher`, `semContorno` |
| `juntas` | `cano` (pivô), `boca` (de onde sai o tiro), `bocas` (lista: um clarão em cada, cano duplo), `escape` (fumaça e chamas do Nitro), `asa` (base do aerofólio), `antena` (base, opcional), `olho`/`olho2` (centro e raios; todos piscam), `escotilha` (dobradiça da tampa, opcional) |
| `rodagem` | `guia` (roda da ESQUERDA da imagem), `motriz` (da DIREITA), `roletes` (pode ser `[]`), `apoio` (centros): `centro`, `raio`, `esteira` (raio do meio dos elos), `simetria` (graus para completar a parte escondida pela saia); `curso` (m que as rodas de apoio sobem/descem) |
| `esteira` | `trecho` reto dos elos (número inteiro de elos), `linha` (meio dos elos), `meiaAltura`, `limiarFundo`, `passo` (px por elo), `fases` (desenhos por elo); opcionais `girar` (`centro`, `graus`: gira a vista antes de recortar), `repetirElo`, `cortarCores` (`cores`, `tolerancia`) |

**Jabuti pintado (v0.16.2; PADRÃO do Jabuti).** Mesmo caminho: `data/veiculos/partes/jabuti-pintado.js` →
`data/veiculos/pecas-pintadas-jabuti.js` + `assets/veiculos/jabuti-pintado.webp`. Saia cobrindo o alto das
rodas e da esteira, 5 rodas de apoio + dentada (atrás) + polia (frente), dois olhos piscando, sem antena.
Reserva: `modo: 'codigo'` ou a chave "Tanques por código".

**Lebre pintada (v0.16.3; PADRÃO da Lebre).** `data/veiculos/partes/lebre-pintado.js` →
`data/veiculos/pecas-pintadas-lebre.js` + `assets/veiculos/lebre-pintado.webp`. Cano duplo numa peça (tiro
entre as bocas, clarão nas duas), 4 rodas de apoio + dentada + polia, saia, aerofólio que vibra
(`visual.asaVibra` em `data/veiculos/lebre.js`), chamas do Nitro saindo do escapamento da arte.

**Tamanho na tela (v0.16.3).** `escala` (m por pixel) na ficha de partes decide o tamanho da arte; a física
não muda. Ordem: Tatu (0,0072) < Lebre (0,0072, mais comprida) < Jabuti (0,0092) < Titã. Depois de mudar,
rode o script do tanque de novo (as medidas em metros do arquivo gerado mudam).

### Exemplo 19 — Um robô "Sentinela" azul para a garagem (testado e desfeito)

Testado no navegador: apareceu como 5ª página da garagem (depois do Titã), com cadeado e preço 3000,
desenhado por código (sem ilustração), foi comprado, posto em uso e jogado na fase 1 com o desenho do
Titã em azul e branco; depois tudo foi desfeito.

**1.** Copie `data/veiculos/tita.js` para `data/veiculos/sentinela.js` e troque:

```js
  id: 'sentinela',
  nome: 'Robô Sentinela',
  ...
  garagem: {
    nome: 'Sentinela',
    descricao: 'Treino: um Titã azul e mais barato.',
    preco: 3000,
    ...                      // o resto (atributos, melhorias) pode ficar igual
  },
  ...
  visual: {
    desenho: 'tita',         // o mesmo robô com pernas
    robo: {
      ...
      corVerde: '#3f7fc4', corVerdeClaro: '#6fa6e0', corVerdeEscuro: '#2a5a8e', corSombra: '#1f4470',
      corAreia: '#e8eef4', corAreiaEscura: '#b9c4cf',
      ...
    }
  }
```

**2.** Em `data/index.js`: `import sentinela from './veiculos/sentinela.js';` e ponha `sentinela` na lista
`veiculos`.

**3.** Em `data/garagem.js`: `tanques: ['tatu', 'jabuti', 'lebre', 'tita', 'sentinela']`.

O Sentinela já vem com Soco-Foguete e Pulo a Jato (as peças de `equipamentos.inicial`): quem já tem o
Titã paga 3000 menos o preço do Pulo a Jato, que os dois têm (800), ou seja 2200.
Sem ilustração na garagem, o robô é desenhado por código, do tamanho de `veiculo.alturaMaxima`
(`data/garagem.js`). Um `visual.desenho` que não existe ou um bloco `robo` sem medida ou cor aparece na
tela de erro com o arquivo e o campo.

## Como criar um drone novo (v0.12.0)

Os drones que o Jogador 2 pode usar ficam na lista `drones` de `data/garagem.js` (as páginas vêm depois
das dos tanques; troca com o direcional ou LB/RB). Cada drone é uma ficha em `data/suportes/` registrada
em `data/index.js` (lista `suportes`). O drone que já vem com o jogo é `partida.drone` em `data/index.js`
(preço 0). A melhor base é copiar uma das quatro fichas: `beija-flor.js` (equilibrado), `coruja.js`
(atiradora de longe), `abelha.js` (curandeira) ou `vaga-lume.js` (especialista em grupos).

| campo | o que faz |
|---|---|
| `arma` | o tiro do drone (`data/armas/`). Coruja: `luneta-coruja` (lento, forte, teleguiado de leve) |
| `mira.assistencia` | o quanto a mira "gruda" no inimigo: `forca`, `cone` (graus), `alcance` (m), `puxarParado` |
| `energia` | `maxima` e `regeneracao` (por segundo) — quanto A/B/X podem ser usados |
| `equipamentos.inicial` | as 3 peças de fábrica (`a`, `b`, `x`); vêm junto na compra |
| `equipamentos.reforco` | (opcional) multiplica campos das habilidades do drone, de qualquer peça, depois do nível: `{ 'efeito.curaPorSegundo': 1.2 }` = cura 20% a mais |
| `ajudantes` | (opcional) mini-abelhas a partida toda: `quantidade`, `arma`, `alcance`, `intervalo`, `raio` |
| `danoChefe` | (opcional, v0.12.1) multiplica o dano das armas do drone só contra chefes (a Coruja: 1,4; sem o campo = 1; o Vaga-lume tinha 0,8 até a v0.37.0) |
| `garagem.preco` | diamantes; 0 = já vem com o jogo |
| `garagem.atributos` | `{ ataque, cura, energia }` de 0 a 10: só as barras da tela |
| `garagem.vitrine` | (opcional) chave da ilustração em `data/garagem-vitrines.js`; sem ela, o id do drone; sem ilustração, aparece o desenho do jogo |
| `garagem.melhorias` | como as dos tanques; `atributo` pode ser `ataque`, `cura` ou `energia` |
| `aparencia.lanterna` | (opcional, v0.37.0, só no modo pintado) luz da cauda: `centro` e `raio` em pixels da arte, `abertura` (tamanho da luz), `cor`, `ritmo` (pulsos por segundo), `fraca`, `forte` e `tiro` (0 a 1) |
| `aparencia.desenho` | o desenho por partes: `'coruja'` ou `'abelha'` (`src/engine/arte-drones.js`); sem ele, o do Beija-flor. As cores vêm do mesmo bloco |

Níveis das melhorias e Poder são **de cada drone** (o save guarda um por drone).
Ativos com `acao.tipo` `'carregado'` (tiro carregado que atravessa: `arma.perfura`) e
`'enxame'` (mini-abelhas por um tempo) estão explicados no topo de `data/equipamentos/drone-ativos.js`.

### Raio saltador e Apagão (v0.37.0)

**Raio saltador** (`data/armas/raio-vaga-lume.js`): arma de drone **sem projétil**. O bloco `raio` diz tudo: `cone`
(graus para cada lado da mira), `alcance` (m), `salto` (m até o próximo alvo), `fracoes` (parte do `dano` no 1º, 2º e 3º
alvo: o tamanho da lista é o máximo de alvos) e o desenho (`duracao`, `forma`, `largura`, `quebra`, `cor`, `miolo`,
`clarao` até 1,5 m, `faisca`). Ele não atravessa morro nem a base, não acerta quem está fora da tela, e um chefe com
as partes dele conta como um alvo só. Os prédios do fundo são só pintura: não param nada.

**Apagão** (`data/equipamentos/drone-ativos.js`, `acao.tipo: 'apagao'`): `duracao` da habilidade = segundos desligado;
`acao.alcance` e `acao.velocidade` = a onda; `acao.chefe` = velocidade e recarga dos chefes durante o efeito (0,6 = 40%
mais devagar); `acao.som` e `acao.somAcorda`. No Mosquito, `voador.desligado` = quantos metros ele desce dormindo.

### Exemplo 18 — Um drone "Joaninha" para a garagem (testado e desfeito)

Testado no navegador na v0.12.0, com o nome antigo do exemplo ("Vagalume", que hoje existe de verdade): apareceu como 7ª página da garagem, com cadeado e preço 1500 (no teste, 600: o
jogador já tinha o Enxame, que vem com ele), foi comprado, posto em uso e jogado na fase 1 com o desenho
da Abelha em verde e uma mini-abelha; depois tudo foi desfeito.

**1.** Copie `data/suportes/abelha.js` para `data/suportes/joaninha.js` e troque:

```js
  id: 'joaninha',
  nome: 'Joaninha',
  ...
  ajudantes: { quantidade: 1, arma: 'ferrao-mini-abelha', alcance: 8, intervalo: 2, raio: 1.5 },
  ...
  garagem: {
    nome: 'Joaninha',
    descricao: 'Treino: uma Abelha verde que brilha.',
    preco: 1500,
    atributos: { ataque: 4, cura: 7, energia: 6 },
    ...                      // o resto (melhorias) pode ficar igual
  },
  ...
  aparencia: {
    desenho: 'abelha',       // usa o desenho da Abelha, com as cores abaixo
    corCorpo: '#7ed957', corClaro: '#b4f08c', corEscuro: '#4f9e33',
    corOlho: '#fff36b',
    ...
  }
```

e apague a linha `vitrine: 'abelha'` (sem ilustração própria, a
garagem mostra o desenho do jogo, em verde).

**2.** Em `data/index.js`: `import joaninha from './suportes/joaninha.js';` e ponha `joaninha` na lista
`suportes`.

**3.** Em `data/garagem.js`: `drones: ['beija-flor', 'coruja', 'abelha', 'vaga-lume', 'joaninha']`.

Mantendo `vitrine: 'abelha'`, a página usa a ilustração (amarela) da Abelha. Um drone da lista sem bloco `garagem`, um `desenho` que não existe ou um campo de
`reforco` errado aparecem na tela de erro com o arquivo e o campo.

## A garagem leve (v0.49.0)

`data/garagem.js`, `layout.leve`: `nome` e `poder` (tamanho da letra), `anel`, `traco` e `espaco` (anéis dos atributos), `precoY` e `preco` (o
preço de quem ainda não foi comprado) e `poderes` (`y`, `raio`, `linha`, `letra`). `layout.dedo` e `layout.dedoOficina`: ícone e cor dos botões de baixo no celular.

**Melhorias em círculos (v0.49.2)**, nos drones e no Titã sem 3D: `layout.circulos` tem `y` (o primeiro), `passo`, `raio`, `traco` (contorno, um pedaço por
nível) e `toque` (largura da área do dedo, 88 ou mais). A fala da Aurora está em `data/textos.js`, `garagemFala`: `custa`, `falta` e `maximo`.

**Quem corre não espera (v0.49.3)**: `data/modos/ondas.js`, `ritmo`. Quanto mais o tanque está adiantado das ondas, mais juntos chegam os inimigos; ninguém
deixa de vir e o limite de vivos é o mesmo. `lutaNoFim`: metros antes do fim em que o chefão já deveria chegar. `folga` e `cheia`: quanto da pista (0 a 1) é
preciso estar adiantado para começar e para valer tudo. Valendo tudo, `intervalo` são os segundos entre inimigos, `pausa` entre ondas e `vazio` com a pista vazia. `vivos`: com mais inimigos que isto na pista, vale o passo de sempre.
Se ficar difícil para quem corre, aumente `intervalo` e `pausa`. Sem o bloco, o ritmo é o antigo.

## Como ajustar uma peça de fábrica

Desde a v0.49.0 não há tela Equipar: cada tanque usa as peças de `equipamentos.inicial` no LB e no RB, e cada drone, no A, B e X. Para dar outro
poder a um veículo, troque a peça ali. As peças avulsas e os módulos continuam nas fichas só pelo preço, para devolver os diamantes de quem comprou.

| arquivo | o que tem |
|---|---|
| `data/equipamentos/tanque-ativos.js` | poderes de LB e RB |
| `data/equipamentos/drone-ativos.js` | poderes de A, B e X |
| `data/equipamentos/tanque-modulos.js` e `drone-modulos.js` | módulos antigos (só os preços valem) |
| `data/garagem.js`, bloco `equipamentos` | encaixes, desconto do tanque, `tetos` das melhorias e os preços antigos (`custosPadrao`, `segundoModulo`) |
| ficha do veículo, bloco `equipamentos` | `inicial` e `ajustes` (números próprios de uma peça neste veículo, ex.: o Nitro da Lebre) |

**Campos de toda peça:** `nome` e `descricao` (curtos), `icone` (lista em `src/game/icones.js`), `preco`
(0 = vem com um veículo), `custos` (opcional: preço das 5 bolinhas; sem ele vale `custosPadrao`) e
`mostrar.texto` (a linha da garagem, com `{n}`).

**Ativo** (vai para um botão): `habilidade` = o mesmo bloco de "Como criar ou trocar uma habilidade" (ou de
uma habilidade do drone); `niveis` = lista de 5 blocos com os campos que mudam em cada bolinha (valor
final, não soma); `poder` = 6 números (comprado, bolinha 1..5) somados ao Poder; `mostrar.valores` = o
número da garagem em cada nível. Num nível, um campo de dentro de um bloco se escreve com pontos:
`'efeitoAlvo.efeito.velocidadeMult': 0.59`.

**Ativo do drone que age nos inimigos (v0.11.2):** em vez de um efeito no tanque, o bloco `acao` (o
`efeito` fica vazio, `{}`): `tipo: 'chuva'` (`quantidade` projéteis da `arma` caem nos inimigos a até
`alcance` m do tanque, no máximo `alvosMaximo` alvos diferentes) ou `tipo: 'arremesso'` (um projétil no
inimigo mais perto, chefe primeiro); `tempoVoo` (s até cair), `multDano` (multiplica o dano da arma; é o
que os níveis mudam), `som`, e `efeitoAlvo` (como acima; a duração é a `duracao` da habilidade, que o
Abraço Comprido aumenta). Exemplos: Estalinhos e Bexiga em `data/equipamentos/drone-ativos.js`.

**Desenho dos ativos novos:** guarda-chuva, chiclete, poça, tinta e mola são figuras pré-desenhadas uma vez
(`src/game/efeitos-ativos.js`) e só copiadas; o grupo "Habilidades novas" do modo laboratório desliga
esses desenhos para medir quanto custam. Projéteis redondos: `projetil.forma: 'bola'` (com `detalhe: 'no'`
ou `'papel'` e `corDetalhe`); explosão sem fogo: `explosao.estilo: 'respingo'`.

O jogo confere tudo ao abrir: peça sem nome ou ícone, campo que não existe na ficha, nível faltando ou
`quando` desconhecido aparecem na tela de erro com o arquivo e o campo.

**Teto** (`data/garagem.js`, `equipamentos.tetos`): o máximo que uma melhoria soma num campo (ex.: `'canhao.multiplicadorDano': 0.65` = até +65%).

## Como criar um tipo de habilidade

Os **tipos** (`missil_teleguiado`, `impulso`, `apoio_aereo`, `mina`, `investida`, `leque`, `mola`, `protecao`) são código, em
`src/engine/habilidades.js`; as fichas só escolhem um tipo e dão os números. Para um tipo novo:

1. ponha o nome em `TIPOS_HABILIDADE` (no topo de `src/engine/habilidades.js`);
2. escreva o que ele faz no `switch (d.tipo)` do método `usar` (o `d` é o bloco da ficha, o `v` é o
   tanque; para mexer no mundo — atirar, explodir, chamar avião — use as `acoes` que a partida entrega,
   listadas no comentário do topo do arquivo);
3. em `src/game/validar.js`, `CAMPOS_TIPO_HAB`, liste os campos obrigatórios (a tela de erro avisa se faltar);
4. em `data/ajustes.js`, `hud.icones`, escolha o ícone do botão (`tipo: 'nomeDoIcone'`).

### Exemplo 15 — Tipo "cura": conserta o próprio tanque (testado e desfeito)

Testado: com o RB do Tatu trocado, a vida subiu de 150 para 230 na hora, com som e recarga de 10 s no painel.

```js
// 1. src/engine/habilidades.js
export const TIPOS_HABILIDADE = [..., 'cura'];
// 2. dentro de usar(), no switch:
      case 'cura': v.vida = Math.min(v.vidaMax, v.vida + d.vida); acoes.som(d.som, v.x); break;
// 3. src/game/validar.js, CAMPOS_TIPO_HAB:
  cura: ['vida'],
// 4. data/ajustes.js, hud.icones:
  cura: 'chave',
```

E na ficha do tanque (`data/veiculos/tatu.js`):

```js
    rb: { nome: 'Remendo', tipo: 'cura', recarga: 10, vida: 80, som: 'conserto' },
```

## Como criar um chefão

Um chefão é um veículo grande com "cérebro" próprio, descrito **só por ficha** em `data/chefes/`. O motor
(`src/engine/chefe.js`) não conhece nenhum chefe: ele só sabe executar três **tipos de ataque** e trocar de
**estágio** conforme a vida cai. O Colosso (`data/chefes/colosso.js`) é o exemplo completo e comentado.

### As partes da ficha

- **Corpo:** os mesmos campos de um veículo (`chassi`, `torre`, `rodas`, `motor`, `canhao`, `desvirar`,
  `explosaoMorte`, `aparencia`), igual ao Exemplo 1. Dois campos a mais ajudam o chefe:
  - `chassi.estabilidade: { anguloMaximo, giroVolta }` — passou desse ângulo (graus), o giro é travado e o
    chefe volta para o chão. É o que garante que ele **nunca capota**. Serve para qualquer veículo.
  - `aparencia.formas` — desenho próprio por cima do casco: `retangulo` (x, y, largura, altura), `circulo`
    (x, y, raio) e `poligono` (pontos: [x1, y1, x2, y2, ...]), cada um com `cor` e, se quiser, `contorno: true`.
    Coordenadas em metros a partir do centro do casco, x para a frente do chefe.
- **`nome`, `vida`, `pontos`, `pontosBonus`, `duracaoDerrota`** — nome na barra e no aviso; vida; pontos ao
  destruir + bônus de vitória; segundos de explosões em sequência antes da explosão final.
- **`sons`** — `entrada`, `estagio`, `destruido` (ids de `data/audio/efeitos.js`).
- **`comportamento`** — `primeiroAtaque` (segundos até atacar) e `pausaEntreAtaques`.
- **`movimento`** — `distanciaPreferida` do tanque, `tolerancia`, `recuar` (dá ré se o tanque chegar perto).
  Se ele tentar andar e ficar parado (`velocidadeTravado` por `tempoTravado` s), dá ré por
  `tempoDestravar` s e tenta de novo: é assim que ele sai de um buraco ou morro.
  `tempoVirar` (s): se o tanque ficar pelas costas do chefe esse tempo, o chefe vira para ele
  (sem o campo, nunca vira).
- **Lado do jogador (regra geral, `data/ajustes.js` → `fisica.passagemChefe`)** — do lado em que o tanque
  estava quando o chefe chegou, o chefe é uma parede; se o tanque subir em cima dele, é derrubado de volta
  (`derrubar`, m/s). Se mesmo assim for parar do outro lado, atravessa o chefe para voltar (o contato só
  volta quando ele está de novo do seu lado, `folga` metros fora do chefe). Assim o chefe nunca prende o
  tanque contra a borda do mapa.
- **`entrada`** — `distancia` à frente do tanque onde aparece, `alturaQueda`, `tempoCamera` (segundos em que
  a câmera mostra o chefe; os jogadores continuam no controle — use até 2).

### Os três tipos de ataque

Cada item de `ataques` tem `tipo`, `peso` (chance de ser escolhido entre os prontos), `recarga` (segundos
até poder repetir) e, se quiser, `alcance` (só usa se o tanque estiver até essa distância).

| tipo | o que faz | campos |
|---|---|---|
| `rajada` | vários tiros seguidos, mirando no tanque | `tiros`, `intervalo` (s), `imprecisao` (graus), `preparo` (s), `arma` (padrão: a do canhão), `som` |
| `bomba_gigante` | lança bomba(s) alto, em arco. Antes da queda aparece um **círculo vermelho pulsando** no chão, do tamanho da explosão | `arma`, `quantidade`, `espalhamento` (m entre bombas), `anguloLancamento`, `preparo`, `previsao` (0 = mira onde o tanque está, 1 = onde ele vai estar), `escalaRaio`, `aviso: { antecedencia, cor, som }` |
| `invocar` | chama ajudantes que caem perto do chefe | `inimigo` (id em `data/veiculos/`, precisa ter bloco `ia`), `quantidade`, `limiteVivos`, `intervalo`, `distancia`, `som` |

O dano da bomba é o da arma (`data/armas/bomba-colosso.js`): o **escudo do drone** reduz como qualquer dano.
O som do `aviso` toca quando o círculo aparece — por isso o assobio dura o mesmo que a `antecedencia`.
Ajudantes chamados não contam no andamento da onda e caem junto quando o chefe é destruído.

### Estágios

`estagios` é uma lista, do maior para o menor `vidaAbaixo` (0.5 = 50% da vida). Ao passar do limite:
aparece a `mensagem`, o chefe ganha a aura da cor `brilho`, solta fumaça e toca `sons.estagio`. Cada
estágio pode ter `cadencia` (>1 ataca mais seguido), `dano` e `velocidade` (multiplicadores) e, se quiser,
sua própria lista de `ataques` (senão continua com a anterior). A barra de vida mostra uma marca em cada
limite.

### Medidor de desempenho (v0.8.2)

Opções > Tela > **Medidor** (ou, no controle, segure **LB** e depois **View** por 2 s; no teclado,
**F8**). A caixa mostra FPS, o tempo de quadro (média e pior dos últimos 2 s), o tempo de JS dividido em
*atualização* e *comandos de desenho*, o que sobra fora do JS (pintura, navegador e espera da tela), a
qualidade ativa e a resolução interna real, partículas, projéteis, veículos, vozes de áudio e o que está acontecendo (fase, onda, chefe,
fúria, ataque, aeronave). Embaixo fica o **pior quadro do último minuto** e o que acontecia nele — dá
para fotografar a TV. Posição, tamanho, cores e o atalho ficam em `data/qualidade.js` (bloco `medidor`).

### Modo laboratório (v0.8.3)

Durante a partida, segure **RB** e depois **View** por 2 s (no teclado, **F9**; setas = F2/F4/F6/F7). O
direcional liga/desliga cada grupo de pintura (céu, camada do meio, objetos, terreno, crateras, marcas,
cache do chão, veículos, chefe, fúria, brilhos, destroços, partículas, fumaça, projéteis, habilidades novas (v0.11.2), HUD, vinheta,
clima, tremor da câmera) e troca a resolução interna na hora. A caixa mostra o FPS
médio da combinação atual e guarda as últimas medidas. Sair da partida desfaz tudo. Números em
`data/qualidade.js > laboratorio`: `resolucoes`, `espera` (s ignorados após cada troca),
`minimoHistorico`, `historico` e os pisos de vida `vidaMinimaTanque`/`vidaMinimaChefe` (a luta não acaba
no meio da medição). Roteiro de fotos: `docs/TESTE-XBOX.md`.

**Teste automático (refeito na v0.22.0):** Opções > Tela > **Testar desempenho** abre a fase sozinho, mede e, ao
fechar a tabela, volta ao menu (nada entra no progresso). A primeira linha da lista do laboratório também começa
(direcional para a direita). B cancela. Ele chama o Colosso em fúria, deixa tanque e drone parados e protegidos,
cava crateras, mantém explosões e destroços, no perfil e na resolução em uso, e segue esta ordem:

1. **Aquecimento**, jogado fora: compara a mediana de janelas de `aquecimento.janela` s e só segue quando duas
   seguidas diferem até `tolerancia` (ou no `maximo`).
2. **Tudo ligado** no começo, no meio e no fim. A referência do ganho é a mediana das três; se variarem mais que
   `variacaoMaxima` (0,15 = 15%), a tabela avisa.
3. Cada item desligado por vez; o chefe **desenhado direto da imagem** e a **suavização alta** (os dois como antes
   da v0.22), para comparar com a referência; as `resolucoes`; tudo desligado; e muitas crateras.

A tabela mostra ms por quadro (mediana), FPS, JS, quantos `drawImage` por quadro e o ganho; fica guardada no
localStorage (`tanqueCoop.testeDesempenho2`; a segunda linha do laboratório mostra de novo).
Código: `src/game/teste-desempenho.js`. Números em `data/qualidade.js > laboratorio.teste` (`maximo` = limite do
teste em s, no máximo 240: as etapas encolhem até `etapaMinima` para caber; fase, chefe, semente, `etapa`/`aquecer`/
`assentar`, crateras, partículas, destroços, tamanhos da tabela). Para medir
um grupo novo: crie o grupo em `GRUPOS` (`src/game/laboratorio.js`), respeite `partida.pintar.<grupo>` no
desenho e acrescente-o em `ITENS` de `teste-desempenho.js` (nome em `data/textos.js > labTeste.itens`).

### Entrada na partida sem engasgo (v0.10.2)

As peças da partida são preparadas aos poucos: um pedaço de cada vez nos menus e, ao apertar Jogar, um lote por
quadro. Números em `data/ajustes.js > preparo`: `lote` e `descanso` (ms), `aviso` (segundos até aparecer
"Carregando…") e `nosMenus` (segundos entre os pedaços adiantados nos menus). Desde a v0.11.1 as imagens da
cena de antes da fase (a abertura) também são baixadas, decodificadas e enviadas à placa de vídeo nesse
preparo (`esperaCena` = segundos que vale esperar o download).

### Taxa de quadros: 60 ou 30 estável (v0.8.3)

Opções > Tela > **Quadros**. *60* (padrão) desenha a cada quadro da tela. *30 estável* desenha um sim,
um não, sempre com 2 passos de física por quadro: é o último recurso para uma máquina que fica entre 30 e
60 e engasga. O jogo anda na mesma velocidade nos dois. Padrão em `data/qualidade.js > padroes.taxa`.

### Como a pintura economiza (v0.8.3)

- As peças dos veículos, partículas e brilhos ficam juntas em poucas imagens grandes
  (`src/engine/atlas.js`), para a placa de vídeo desenhar tudo em poucos lotes.
- O topo do HUD é uma camada dividida em regiões; cada uma só é refeita quando o número que ela mostra muda.
- O cenário não pinta o pedaço de céu ou de morro que a camada da frente ou o chão cobrem.
- **Suavização (v0.22.0):** a tela do jogo desenha sempre com `imageSmoothingQuality` baixa. Quem precisar da alta
  (uma ilustração grande) liga, desenha e **desliga em seguida**: ligada para a partida, deixou a luta do chefe de
  3 a 5 vezes mais lenta no PC. Peças prontas podem usar a alta no canvas delas, à vontade.
- **Chefes (v0.22.0):** a imagem do chefe é copiada uma vez, antes da luta, para uma folha no tamanho da tela
  (`animacao.nitidez` na ficha: 1,4 = 40% de folga para a aproximação da câmera; maior = mais nítido e mais
  memória), já com as peças da fúria. A aura fica numa cópia menor (`animacao.auraReducao`: 3 = um terço). Durante a
  luta nada é desenhado direto da imagem.
- **Rodas e esteira (v0.22.0):** as de cada veículo ficam juntas numa tela pequena, refeita só quando ele anda e no
  máximo a cada `graficos.rodagem` s (`data/ajustes.js`; o perfil leve tem o dele). 0 = todo quadro.
- **Partículas (v0.22.0):** têm folha própria; `graficos.camadasParticulas: 2` (perfil leve) divide em duas camadas e
  redesenha uma por quadro. 1 = todas em todo quadro.
- `vendor/planck/planck.mjs` tem pequenos trechos marcados "Steel Fauna v0.8.3" que reaproveitam
  objetos. As contas são as mesmas; ao trocar a versão do Planck eles se perdem sem quebrar nada.

### Qualidade: perfis "alta" e "leve" (v0.8.2)

Opções > Tela > **Qualidade**: *Automática*, *Alta* ou *Leve*. A *Automática* usa o perfil leve em três casos (bloco `auto`): o nome do
navegador contém uma das palavras de `navegador`; o nome da placa de vídeo contém uma das de `placas`; ou a
partida passou `segundos` (6) com o quadro médio acima de `quadroLento` (24 ms) — aí ele troca durante a luta e
lembra da escolha naquele aparelho. Nos outros casos, `padrao`. O medidor mostra o motivo. Ao sair das Opções com a qualidade trocada, o jogo reabre (a resolução interna
só muda ao abrir). Quem escolheu *Alta* à mão nunca é trocado: se a partida ficar lenta (mesma regra), aparece um
aviso por `auto.tempoAviso` s, uma vez por partida (texto: `avisoLento`). Em aparelho reconhecido como Xbox, a
explicação da Alta diz que ela fica lenta ali (`opcoes.explica.qualidade.altaXbox`). Cada perfil em `data/qualidade.js > perfis` **sobrepõe** valores de outras fichas:
`ajustes` vai para `data/ajustes.js` e `audio` para `data/audio/volumes.js`. O perfil "alta" não muda
nada. O "leve" hoje:

- `escalaRender: 2/3` — desenha em 1280x720 e estica para a tela;
- `fisica`: no máximo 2 passos de física por quadro e menos iterações do Planck;
- `limites.particulas: 120`, `graficos.densidadeParticulas: 0.5` (metade das partículas por explosão),
  `graficos.fumaca: 0.5` (metade da fumaça de escapamento);
- `graficos.camadasParticulas: 2` e `graficos.rodagem: 0.045` — menos desenhos por quadro (seção acima);
- `graficos.furiaTinta: false` — chefe furioso só com a aura (sem a 2ª passada vermelha);
- `graficos.hudTopoCada: 3` — o topo do HUD confere se algo mudou a cada 3 quadros, e `hudPulso: 4` deixa
  o pisca-pisca com poucos degraus (cada degrau é um redesenho);
- `graficos.particulaMaxima: 1.1` — raio máximo (m) de uma bola de fumaça ou fogo (0 = sem limite);
- `audio.maxVozes: 14`, `maxVozesMusica: 12` — menos sons ao mesmo tempo.

Os valores padrão (qualidade alta) dos `graficos` ficam em `data/ajustes.js > graficos`.

### Resolução: Automática, 720p ou 1080p (v0.23.1)

Opções > Tela > **Resolução**. *Automática* (padrão) usa a do perfil (Leve 720p, Alta 1080p) e mostra qual será. *720p* e
*1080p* valem com qualquer perfil: a Leve em 1080p mantém todos os efeitos reduzidos. Trocou, o jogo reabre.
Em `data/qualidade.js`:

| Campo | O que é |
|---|---|
| `resolucoes` | fração de 1920x1080 de cada opção (`2 / 3` = 1280x720) |
| `padroes.resolucao` | valor de quem nunca escolheu (`'auto'`) |
| `resolucaoSegura.volta` | para onde volta se a Leve em 1080p falhar (`'720p'`) |
| `resolucaoSegura.tempoAviso` | segundos do aviso no menu |

**Rede de segurança (só Leve em 1080p):** duas aberturas seguidas que não firmam, ou a imagem perdida, voltam a opção para
720p e o menu avisa (`avisoVolta720` em `data/textos.js`). Partida lenta (mesma regra do bloco `auto`) só mostra
`avisoLento1080`, uma vez por partida. O modo seguro ignora a opção e abre em 720p.

**Dica do especial:** o fim da última linha vem de `dicaApoio`, em `data/textos.js`, um texto por tanque. Tanque novo sem
linha ali usa `padrao`.

### Inimigos pintados: Rinoceronte e Besouro (v0.20.0)

Em `data/veiculos/rinoceronte.js` e `besouro.js`, bloco `visual`: `modo: 'pintado'` (padrão) ou `'codigo'` (o desenho
antigo); a chave **"Tanques por código"** do laboratório troca todos os tanques na hora. O recorte e o tamanho
(`escala`) ficam em `data/veiculos/partes/<id>-pintado.js`; depois de mexer, rode
`python ferramentas/processar_cenario.py pintado-tanque <id>` (passo a passo em `imagens/LEIAME.md`). Vida, dano,
velocidade e caixa física não dependem do desenho. Todos os inimigos do mesmo tipo usam as mesmas peças prontas.

### Formiga-bomba: o inimigo que corre e explode (v0.27.0)

Ficha: `data/veiculos/formiga.js`. Explosão (danos, raio, empurrão, cratera): `data/armas/bomba-formiga.js`.

**A regra.** Explodiu sozinha: machuca o jogador (ou a base) e não dá pontos nem diamantes. Foi destruída: explode do
mesmo jeito, mas só machuca os inimigos em volta, leva junto as formigas próximas e dá pontos e diamantes. Nos dois casos
ela conta como derrotada, para a onda andar. Desde a v0.27.1, se um tiro do jogador a capotou ou a deixou presa, também
vale como destruída.

**Danos da explosão (v0.27.1)**, na ficha da arma, no centro; caem até zero na borda de `raioExplosao`:

| Campo | Em quem |
|---|---|
| `dano` | no tanque, quando ela explode sozinha (vezes o `multiplicadorDano` da onda) |
| `maximoTanque` | teto de uma explosão no tanque, em fração da vida cheia (0,15 = um trio tira no máximo 45%) |
| `danoBase` | na base da fase bônus, quando ela explode sozinha (vale inteiro, sem cair com a distância) |
| `danoInimigos` | nos outros inimigos, quando ela é destruída |

Sem `danoBase` ou `danoInimigos`, vale `dano`. Os três servem para qualquer arma que exploda.

| Campo | O que faz |
|---|---|
| `ia.tipo: 'bomba'` | corre até o alvo e acende (sem `tipo`, é o inimigo comum, que para longe e atira) |
| `ia.distanciaAcender` | metros entre o meio dela e a beirada do alvo para acender. Mais longe, ela explode antes de encostar e machuca pouco |
| `ia.presa` | `{ tempo, distancia }`: andou menos que `distancia` metros em `tempo` segundos, acende onde está |
| `ia.alcance`, `ia.distanciaMinima` | só na fase bônus: quando vai na base e quando vai no tanque |
| `bomba.tiroRecente` | levou dano do jogador há menos segundos que isto e capotou ou ficou presa: conta como destruída por ele (0 = desligado) |
| `bomba.arma` | id de `data/armas/` com os números da explosão |
| `bomba.tempoAceso` | segundos entre acender e explodir; é o tempo que o jogador tem para se afastar |
| `bomba.pisca` | `[ao acender, no fim]`: segundos de cada piscada (e de cada apito) |
| `bomba.cadeia` | `raio` = até onde as outras formigas explodem junto; `intervalo` = segundos entre uma e outra |
| `passaPorInimigos` | `true` = atravessa os outros inimigos, é desenhada na frente e só faz fila com quem também atravessa |
| `motor.velocidade` | x o raio da roda (0,29) = metros por segundo. Acima de 9 m/s o Tatu não consegue mais fugir |

Um veículo com o bloco `bomba` **não tem** `torre`, `canhao`, `explosaoMorte` nem `aparencia`: ele não mira nem atira.
`acertoExtra` (retângulos em metros, como nos chefes) faz a bomba e a cabeça também levarem tiro.

**Desenho**: `visual.desenho: 'bomba'` usa duas peças da arte, o corpo e uma roda repetida. Medidas em
`data/veiculos/partes/formiga-pintado.js`; depois de mexer, rode
`python ferramentas/processar_cenario.py pintado-bomba formiga` (veja `imagens/LEIAME.md`).

**Dica da primeira vez que um inimigo aparece**: `dicaInimigo` em `data/textos.js`, uma lista de linhas por inimigo (a
primeira é o título). Aparece uma vez só, quando ele entra na tela, e espera outra dica sair.

### Mosquito-robô: o inimigo que voa (v0.29.0)

Ficha: `data/veiculos/mosquito.js`. Explosão da queda: `data/armas/queda-mosquito.js`.

**A regra.** Ele ameaça o **drone**, não o tanque. Paira, avisa (o olho brilha e cresce) e solta um dardo reto onde o drone
está. O dardo tira energia do drone; não tira vida de ninguém e o drone continua atirando. Duas defesas: acertar o Mosquito
durante o aviso cancela o dardo; andar com o tanque leva o drone junto e o dardo erra. O Escudo do drone também protege.
Ele não tem corpo físico: não pisa em mina, não bate nos outros e a investida passa por baixo (menos quando ele está cansado
e baixo). Bombardeiro e caças passam por cima dele quando há um na tela.

Um veículo com o bloco `voador` usa `ia: { tipo: 'voador' }` e **não tem** `chassi`, `rodas`, `motor` nem `canhao`.
Sem o bloco `voador`, nada muda nos outros inimigos.

| Campo | O que faz |
|---|---|
| `acerto` | círculos `{ x, y, raio }` onde os tiros pegam (metros, x para a frente) |
| `voador.maximoVivos` | quantos podem estar no ar ao mesmo tempo; os outros esperam. Ele não ocupa vaga dos inimigos do chão |
| `voador.adiante`, `voador.altura` | metros à frente do drone e `[menor, maior]` altura acima dele |
| `voador.vaivem`, `voador.espaco` | passeio para os lados e distância entre dois mosquitos |
| `voador.alturaSolo` | nunca chega mais perto do chão que isto |
| `voador.velocidade`, `suavidade`, `giroMaximo` | velocidade de voo (m/s), rapidez para chegar no lugar, inclinação máxima (graus) |
| `voador.tela` | `folga` até a borda (metros) e `topo` (fração da altura reservada às barras). A tela manda mais que `adiante` e `altura` |
| `voador.pairar`, `voador.aviso` | segundos entre os dardos e segundos do aviso (a chance de cancelar) |
| `voador.tranco` | dardo cancelado: `tempo` tonto e `forca` para trás |
| `voador.dardo` | `velocidade`, `raio`, `duracao`; `miolo` = fração do drone que conta como acerto (menor = mais fácil de desviar andando); `energia` que tira do drone; `pausa` sem a energia voltar; `piscar` da barra; cores, `comprimento` e `rastro` |
| `voador.cansaco` | depois de `depois` segundos vivo, desce até `altura` metros acima do tanque e espera `pairar` entre os dardos (assim a onda não trava) |
| `voador.queda` | `arma` da explosão no chão, `gravidade`, `giro` e `tempoMaximo` |
| `visual.asas`, `visual.olho`, `visual.balanco`, `visual.tinta` | batida das asas, brilho do olho, balanço parado e avermelhado do aviso |
| `sons` | `chegar`, `aviso`, `dardo` e `acerto` |

**Mais fácil**: aumente `pairar` ou `aviso`, ou baixe `dardo.energia`. **Mais difícil**: o contrário.
**Nas ondas**: `{ tipo: 'mosquito', quantidade: 1 }`, como qualquer inimigo (`data/fases/`).

**Desenho**: medidas em `data/veiculos/partes/mosquito-pintado.js`; depois de mexer, rode
`python ferramentas/processar_cenario.py pintado-voador mosquito` (veja `imagens/LEIAME.md`). `visual.tamanho` aumenta ou
diminui o desenho e as áreas de acerto juntos. O rastro das asas não aparece no perfil Leve (`asasBorrao` em `data/qualidade.js`).

### Fila dos inimigos e áreas de acerto do chefe (v0.19.1)

**Fila** (`data/ajustes.js`, bloco `fila`): `folga` = metros livres entre um inimigo e outro; `freio` = segundos de
antecedência para frear; `colado` = fração da folga abaixo da qual o de trás dá ré; `alcance` = quanto mais longe atira
quem está preso na fila (1 = normal); `surgir` = metros livres onde um inimigo aparece (vale também para os ajudantes
que o chefe chama). Com `fila: null`, volta a ser como antes.

**Áreas de acerto a mais** (`acertoExtra` na ficha do chefe, ex.: `data/chefes/mamute.js`): lista de retângulos
`{ x, y, largura, altura }` em metros, a partir do centro do casco, com `x` para a FRENTE (o jogo espelha sozinho).
Cada área precisa encostar no casco ou em outra área; se não encostar, o jogo avisa ao abrir.

### Torres e apoio aéreo pintados (v0.23.0)

O desenho mudou; vida, dano, alcance, tamanho físico e ponto de saída dos tiros são os mesmos. `modo: 'codigo'` na ficha ou as
chaves **"Torres por código"** e **"Apoio aéreo por código"** do laboratório trazem o desenho antigo.

| Onde | Campo | O que muda |
|---|---|---|
| `data/torres/<torre>.js`, `aparencia` | `virar.margem` | graus depois da vertical para a cúpula virar de lado (8); maior = vira menos vezes |
| | `virar.tempo`, `virar.aperto` | segundos do giro (0.24) e quanto a cúpula se estreita no meio dele (0 a 0.5) |
| `data/veiculos/<tanque>.js`, `habilidades.especial.aparencia` | `inclinacao` | graus do nariz (negativo = para baixo) |
| | `tamanho` | tamanho da aeronave; a saída dos tiros acompanha |
| `data/qualidade.js`, `laboratorio.teste.apoio` | `torres`, `intervaloTiro` | o que a etapa "Com torres e apoio aéreo" do teste automático põe na tela |

Eixo do cano, rotor, hélices, porta de bombas e turbina: `data/torres/partes/` e `data/apoio/partes/`. Mudou ali? Rode o script
(veja "Pintar uma torre ou uma aeronave" em `imagens/LEIAME.md`). Só a aeronave do tanque escolhido é carregada.

### Beija-flor e Coruja pintados (v0.21.0)

Mesmos campos da Abelha (abaixo), em `data/suportes/beija-flor.js` e `coruja.js`. `modo: 'codigo'` ou a chave **"Drones por
código"** trazem o desenho antigo. Só da Coruja, no bloco `aparencia`:

| Campo | O que muda |
|---|---|
| `batidaAsas` | batidas por segundo (2.2; com 7, o valor do desenho por código, a arte ficava nervosa) |
| `amplitudeAsas` | graus que a asa sobe e desce no ombro (8; até 30) |
| `chama.cores` | cores do jatinho: fora, meio e dentro |
| `chama.treme` | quanto o tamanho da chama oscila (0 a 1) |
| `chama.correndo`, `chama.velocidadeCheia` | quanto a chama cresce com o drone correndo (0.6 = 60%) e a velocidade (m/s) em que chega lá |

Onde fica o ombro, a boca do jatinho e o olho que segue a mira: `data/suportes/partes/coruja-pintado.js` e
`beija-flor-pintado.js`. Mudou ali? Rode `python ferramentas/processar_cenario.py pintado-drone <drone>`. Uma asa sem
`batidaAsas`, uma chama sem três cores ou um ombro sem posição mostram o erro na tela ao abrir.

### Abelha pintada (v0.19.0)

Em `data/suportes/abelha.js`, bloco `aparencia`: `modo: 'pintado'` (padrão) ou `'codigo'` (o desenho antigo); a chave
**"Drones por código"** do laboratório troca na hora. `piscarOlhos`, `brilhoCura`, `piscar` (piscada branca; o drone não
tem vida; com `piscarComTanque: true` ele pisca junto quando o TANQUE leva dano; desligado desde a v0.19.1), `portinha` e `miniAbelha` são os
números da animação. O recorte fica em `data/suportes/partes/abelha-pintado.js`; passo a passo em `imagens/LEIAME.md`.

### Ajustes pedidos jogando (v0.18.2)

| O que | Onde | Campos |
|---|---|---|
| Frase da Aurora para cada melhoria | bloco `garagem.melhorias` do tanque ou drone | `explica` (o que faz no jogo) e `valor: { rotulo, campo, vezes, unidade }` = número de verdade "antes → depois". `vezes: 'arma.dano'` multiplica pelo dano da arma; ou outro campo da ficha |
| De onde sai o tiro do drone | `aparencia.arma` em `data/suportes/*.js` | `pivo: [x, y]`, `cano`, `recuo` (em vezes o `tamanho`), `tempoRecuo` (s) |
| Clarão, faíscas e gotas do tiro | `disparo` da arma do drone em `data/armas/` | `clarao: { cor, miolo, raio, tempo }`, `faiscas` e `gotas: { quantidade, cor, tamanho }` |
| Câmera perto da base | `data/ajustes.js`, `camera.base` | `folga`, `margem`, `faixa`, `suavidade` |
| Menor letra da garagem | `data/garagem.js`, `layout.textoMinimo` | o texto quebra linha e só depois diminui até aqui |
| Botões do resultado | `data/ui.js`, `resultado.botoes` | `espacoApertado` e `letraMinima` valem com 5 botões |

Com `aurora.guia: false` em `data/ui.js`, as explicações aparecem dentro do painel.

**Mudou algum texto da garagem?** Com o servidor local ligado, abra `ferramentas/textos-garagem.html`: a página desenha
todas as telas da garagem (com e sem a Aurora) e lista o texto que sai da caixa. Não mexe no progresso salvo.

### Abertura leve, modo seguro e perda da imagem (v0.18.1)

- **Abertura**: `data/ajustes.js > abertura` (valores da qualidade alta) e `data/qualidade.js` (o que o perfil
  leve muda): `respiro` (s de folga entre um preparo e outro; 0 = tudo de uma vez), `chefes` (preparar os chefões já no
  título), `soltar` (largar o que a tela atual não usa), `garagemEm` (a partir de que tela preparar a garagem),
  `memoriaUi` (MB guardados de peças de menu; 0 = sem limite próprio).
- **Imagem perdida** (a placa de vídeo reiniciou): `abertura.perda`: `conferir` (de quanto em quanto tempo olhar),
  `desistir` (s até oferecer recarregar), `recarregar` (s até recarregar sozinho, no máximo **uma** vez).
- **Música**: `data/audio/mistura.js > musica.memoria`: `taxa` (Hz da faixa decodificada), `mono`, `ponte` (s da faixa atual
  guardados durante a troca, para não ter as duas inteiras na memória). O leve usa 32000 Hz, estéreo, ponte de 6 s.
- **Modo seguro**: bloco `seguro` em `data/qualidade.js`; endereço `seguro.html`.
- **Tela de carregamento**: o começo do script de `index.html` (`CFG`): `travou` (s sem avançar até avisar), `estavel`
  (s até a abertura contar como boa), `falhas` (aberturas ruins seguidas até o modo seguro), `guardar` (registros).
- **Ao publicar uma versão**, troque o número em **três** lugares: `data/index.js`, `versao.json` e `VERSAO` no `index.html`.
  É isso que faz o navegador conferir todos os arquivos e não misturar versões.

### Chefe desenhado por IMAGEM (v0.8.1)

Os três chefões são desenhados a partir das imagens em `imagens/chefes/` (perfil virado para a
ESQUERDA, fundo magenta `#FF00FF`); o Colosso e o Mamute novos vêm de `imagens/pecas/` (`pasta: 'pecas'` na ficha de partes). O script recorta o fundo e separa as partes que o jogo anima:

```
python ferramentas/processar_cenario.py chefes
```

- **Onde ficam as partes**: `data/chefes/partes/<id>.js`, em PIXELS da imagem original (comentado):
  `largura` (de onde a onde vai o casco, vira `metros`), `chao` (linha do chão), `corte` (linha que separa
  a parte de cima, que balança, da de baixo, presa às rodas), `canhoes` (`remover` = polígono do cano que
  gira, `estender` = pedaço escondido atrás do mantelete, `pivo`, `boca`, `atira`), `morteiro`, `nichos`
  (torrinhas que saem ao invocar; o buraco é pintado com `preencher`), `rodas` (círculos que giram;
  `espelhar` refaz a metade de cima escondida pelo para-lama), `esteiras` (faixa de baixo que corre; `passo`
  0 = medido sozinho), `olhos`/`palpebra`, `luzes` (`piscar` por segundo), `escapamento` e `motor`.
- **Saídas**: `assets/chefes/<id>.webp` (atlas com as partes) e `data/chefes/imagens.js` (GERADO). Provas em
  `capturas/processamento/chefes/` (`<id>-partes.png` mostra cada polígono e ponto sobre o casco).
- **Na ficha do chefe**: `visual: { imagem: imagens.<id>, animacao: {...}, fumacaEscape: {...} }`.
  `animacao`: `balanco`/`balancoParado` (m), `frequencia`, `giroCanhao` (graus que o cano acompanha a mira, um número ou `[para baixo, para cima]` —
  pouco, para não mostrar o recorte), `coice`/`tempoCoice`, `coiceMorteiro`/`tempoMorteiro`, `clarao`
  (s), `tamanhoClarao` (m), `piscarOlhos` ([mín, máx] s), `tempoNicho` e `furia { cor, tinta, aura, raioAura,
  pulso, fumaca }` (estágio furioso: tinta vermelha, aura e fumaça multiplicada). A piscada de dano usa
  `piscarDano` (como antes). Tudo pesado (tinta, aura) é pré-renderizado ao carregar.
- **Física**: corpo, rodas, vida e ataques continuam os da ficha. Os tiros saem da `boca` do canhão
  desenhado (alternando entre os que têm `atira: true`) e a bomba gigante da boca do morteiro. O círculo
  de acerto `torre` foi ajustado à torre da imagem.
- **Trocar a imagem de um chefe**: salve a nova com o mesmo nome em `imagens/chefes/`, confira/ajuste os
  pontos em `data/chefes/partes/<id>.js` olhando a prova `<id>-partes.png`, rode o script e faça commit de
  `assets/chefes/` e `data/chefes/imagens.js`. Nenhum código muda.

#### Chefe visto exatamente de lado (v0.24.0): bloco `rodagem`

O Colosso (`data/chefes/partes/colosso.js`) usa duas imagens na mesma posição: a completa e a **sem canos nem tubo**.

- `dilatar: 0` = corta exatamente no polígono. `completar` = pedaços do casco que vêm da outra imagem.
- Em cada canhão: `fundo` = ponta redonda do mantelete, atrás do cano; `mantelete` = borda da boca dele, de cima para
  baixo (a tinta da fúria para ali). Quando o cano voa na destruição, a raiz dele continua tampando a boca.
- No `morteiro`: `frente` = suporte desenhado por cima do tubo; `eixo` = direção do tubo, para completar o que o suporte
  escondia; `culatra` = contorno do fim do tubo.
- `rodagem`: `fora` (o que sai do casco), `sombras`, `pneus` (parados), `disco` (roda de apoio que gira), `pontas` (rodas das
  pontas, completadas a partir de um pedaço limpo), `elo` (um elo limpo), `passo` (px entre elos), `baixo` e `cima` (trechos
  retos: x do 1º pino, y, quantos elos), `direita` e `esquerda` (caminho das curvas) e `fases` (posições prontas das curvas:
  mais = mais suave e mais memória).
- **Chefões antigos**: `data/chefes/partes/colosso-antigo.js` e `mamute-antigo.js`. A chave **"Chefões antigos"** do
  laboratório troca os dois na hora; cada imagem só é baixada ao ligar. Na ficha do chefe é o campo `visual.imagemAntiga`.

O **Mamute** (v0.26.0, `data/chefes/partes/mamute.js`) usa o mesmo método, com `mamute-perfil` e `mamute-sem-canos`, e mais:

- `suave: true` = cortes com borda suave; `limparRoxo` = quantos px a partir da borda perdem o roxo do fundo (gelo e neve).
- No canhão: `porCima: true` = desenhado depois do casco, por fora do mantelete; `luva` = o anel preso ao mantelete, por cima
  do cano. A luva gira com o cano, mas não recua: no coice o cano entra nela.
- No `morteiro`: `tubos` = um por bomba (a 1ª sai do 1º, a 2ª do outro...), cada um com `pivo`, `boca`, `corta` (o contorno dele na
  pintura) e, se quiser, `em` (onde o pivô fica preso) e `grausTubo`. Ou, com os tubos numa peça só, `bocas: [x, y, x, y]`.
  `grausTubo` = inclinação do tubo na pintura. Na arte ele aponta para trás; o jogo espelha cada tubo no `pivo` dele e o levanta até o
  `anguloLancamento` do ataque (para trás, se o alvo estiver atrás). `fixo: true` desliga isso (os chefões antigos
  do laboratório, que têm o berço do tubo pintado no casco).
- Em `rodagem`: `atras` = chapa do casco que passa por trás da esteira (balança com o casco; o que a esteira escondia é pintado
  puxando a cor da `borda`); em `pneus`, `copiar: [[para, de]]` usa a arte de outra roda e `corAtras` é a lateral escondida;
  em `disco`, `pular` = linhas do meio que levam a sombra da saia e são clareadas.
- Em `olhos`: `semPalpebra: true` = brilha sempre (a pálpebra é só do robô).
- Em `luzes`: `cano: 0` = anda com esse canhão. É um brilho oval só (`rx`, `ry`), que vai de `minimo` a `maximo`, `piscar` vezes
  por segundo (o dobro na fúria). Custa um desenho por quadro, igual nos dois perfis.
- `escapamento: [x, y, x, y]` = mais de uma saída; as baforadas se alternam.
- As áreas que levam tiro ficam na ficha do chefe (`acertoExtra` em `data/chefes/mamute.js`), em metros.

### Desenho do chefe por código: peças extras (v0.8.0)

Sem `visual.imagem`, um chefe é desenhado por código (como na v0.8.0) e o bloco `visual` aceita:

Além de `formas`/`formasAtras` (desenho fixo no casco), o bloco `visual` de um chefe aceita:

- **`canhoesExtras`**: `[{ x, y, comprimento, espessura, angulo, segueMira, freio }]` — canhões a mais (a
  segunda torre do Colosso). `segueMira` (0 a 1) = quanto acompanham a mira do canhão principal; recuam
  junto quando ele atira. Só desenho: os tiros continuam saindo do canhão principal.
- **`morteiro`**: `{ x, y, angulo, tubos, espessura, comprimento, base: { largura, altura } }` — tubos nas
  costas. Com morteiro, o ataque `bomba_gigante` **sai dele** (com coice) e o canhão principal continua mirando.
- **`luzes`**: `[{ x, y, raio, cor, piscar, fase }]` — luzes com brilho; `piscar` = vezes por segundo
  (0 = sempre acesa). No estágio furioso piscam duas vezes mais rápido.
- Formas novas: **`tipo: 'curva'`** (pontos `[x0,y0, cx,cy, x1,y1, cx,cy, x2,y2…]`, curvas suaves: as presas
  do Mamute) e, em qualquer forma, **`claro` + `escuro`** (ganha volume) e **`alfa`** (transparência: gelo).

Tudo isso é só desenho: corpo, rodas, vida e ataques da física não mudam.

### Apresentação do chefe (v0.8.0)

Quando o chefe chega, a partida pausa e ele é apresentado (faixas de cinema, câmera vai até ele, pose,
cartão com o nome e a fala de quem apresenta). O texto fica no bloco `apresentacao` da ficha do chefe:

```js
apresentacao: {
  fala: 'chefe-colosso-vortex',   // arquivo de voz (falas/<nome>.wav, processado pelo script)
  quem: 'vortex',                 // personagem (data/historia/personagens.js): retrato e nome
  legenda: 'Conheçam o Colosso...',
  subtitulo: 'O tanque gigante',  // embaixo do nome no cartão
  anguloPose: 50                  // até onde o canhão sobe na pose (graus)
},
```

Os tempos (duração, câmera, pose, cartão) ficam em `data/historia/reproducao.js`, bloco `apresentacao`:
o cartão "CHEFÃO / nome / subtítulo" fica no alto à esquerda (`cartao.x`, `cartao.y`) e a câmera deixa o
chefe um pouco à direita (`posicaoChefe`), para o nome nunca cobrir o chefe; a fala vai na faixa de baixo.
Chefe sem o bloco `apresentacao` entra do jeito antigo (câmera mostra o chefe por `entrada.tempoCamera`).
Toca **sempre** que o chefe chega. A primeira vez de cada chefe vai até o fim; depois, **A** pula (a dica "A Pular"
aparece no alto). Não há opção para desligar.

### O Polvo: olho que abre e tentáculos (v0.32.0)

Ficha: `data/chefes/polvo.js`. Um chefe com os blocos `olho` **e** `tentaculos` luta deste jeito (`src/game/tentaculos.js`): com
tentáculos vivos o olho fica fechado e blindado; quando todos caem, ele abre; depois fecha e os tentáculos voltam.

| Campo | O que é |
|---|---|
| `olho.blindagem` | fração do dano que entra com o olho fechado (0,1 = 10%) |
| `olho.aberto` | segundos aberto depois que todos os tentáculos caem |
| `olho.seguranca` | `{ depois, aberto }`: fechado há `depois` segundos, abre sozinho por `aberto` (a luta nunca trava) |
| `olho.mensagem`, `tempoMensagem` | texto na tela quando abre |
| `tentaculos.quantidade` | quantos no começo (1 a 3) |
| `tentaculos.vida` | vida de cada um (multiplicada pela vida da onda) |
| `tentaculos.danoDrone` | quanto o dano do drone vale neles (2 = o dobro) |
| `balancar`, `aviso`, `descida`, `caido`, `subida` | tempos do ciclo, em segundos. `aviso` não pode ser menor que 1,3 |
| `entrePancadas` | segundos, no mínimo, entre a pancada de um e a do outro (1 ou mais) |
| `largura`, `dano`, `miolo`, `alturaAtinge` | faixa atingida, dano no tanque, quanto da largura do tanque conta, altura em que se escapa |
| `sombra` | a sombra do aviso; `corBorda` precisa ser vermelha, laranja ou amarela; `seta` = a seta em cima do lugar |
| `longeDaCabeca`, `pertoDaCabeca`, `espaco`, `deslizar` | onde a base espera, distância entre as bases e velocidade com que elas seguem o tanque |
| `lugar.livre` | metros em volta do chefe sem postes, carros nem torres (saem quando ele chega) |
| `movimento.preso` | a base fica presa na pista, na inclinação do lugar |
| no MAPA: `terreno.fimDoTanque` | `{ onda, chefe }`: metros antes do fim do mapa em que o tanque para de avançar. Obrigatório com chefe preso no chão, para ele nunca chegar em cima do tanque |
| `apresentacao.dica` | texto de `data/textos.js` que a Aurora diz só na primeira vez |

Num **estágio**, `tentaculos`, `olhoAberto` e `ritmoTentaculos` trocam esses números dali em diante (o ritmo nunca encurta o aviso).

Desenho: `data/chefes/partes/polvo.js` (blocos `olho` e `tentaculo`; `cortes` = emendas dos anéis na imagem reta) e
`python ferramentas/processar_cenario.py chefes`. Os sons estão em `docs/EVENTOS-SOM.md`.

Para treinar: laboratório, linha **Começar no Polvo** (não vale para o progresso).

### A Arara-robô: chefe que voa (v0.36.0)

Ficha com o bloco **`voo`** (`data/chefes/arara.js`) vira um chefe **sem corpo físico**, como o Mosquito: ele nunca prende nem empurra o
tanque. Por isso não tem `rodas`, `motor`, `canhao` nem `movimento`. O corpo está em `src/engine/chefe-voador.js`, a luta em
`src/game/arara.js` e o que ela divide com a do Polvo em `src/game/luta-chefe.js`. Voando, o corpo é blindado; a **turbina** é o ponto fraco.
Turbina quebrada: ela cai à frente do tanque e leva dano cheio. (O tanque do jogador nunca vira; caída atrás dele, ninguém acertaria.)

| Campo | O que muda |
|---|---|
| `blindagem` | fração do dano que entra no corpo voando (0,25 = um quarto) |
| `acerto` | círculos `{ x, y, raio }` onde os tiros pegam (x para a frente dela, y para cima, a partir do ombro) |
| `zoom`, `apresentacao.zoom` | câmera da luta e da apresentação `[começo, fim]` |
| `apresentacao.dicaLugar` | onde fica o balão da Aurora na luta (v0.50.0): `x` do meio da tela até o retrato, `y`, `altura` do retrato, `larguraTexto` e `tamanho`. Sem ele, em cima à esquerda |
| `voo` | `altura` (8 a 12), `adiante` e `alcance` (meio e tamanho do vai e vem), velocidades, `som` da asa |
| `turbina` | `vida` (multiplicada pela da onda), `danoDrone`, `lugar`, `raio`, `mira` (cores do anel) |
| `bombas` | `aviso` (**1,3 s no mínimo**; nunca encurta), `soltar`, `previsao`, `espaco` e `entre` (o par), `livre` (lugar de fuga), `sombra` |
| `bico` | `arma` e `distancia` (o tiro sai da ponta do cano desenhado, para onde ele aponta: a cabeça é que mira); tiros, intervalo e `preparo` ficam no ataque |
| `rasante` | `aviso` (**1,3 s no mínimo**), `largura` da faixa (até 12), `velocidade`, `dano`, `alturaAtinge` (pulou mais alto, escapou) |
| `queda` | `tempo` no chão, `longe` (distância do tanque), `mensagem`, `fala` (só na primeira queda) |
| `cansaco` | ninguém quebrou a turbina em `depois` segundos: ela pousa por `tempo` segundos. É o que impede a luta de travar |
| `levantar` | `aviso` sacudindo no chão antes de decolar |
| `ataques` | `bombas` (`quantidade` 1 ou 2), `bico`, `rasante`, `invocar`. Um por vez, sorteado pelo `peso` |

Num **estágio**, `velocidade` e `cadencia` apressam o voo e as pausas, nunca os avisos. Para treinar: laboratório, linha **Começar na Arara**.

**A arte (v0.50.0)** são fotos de um modelo 3D, pose por pose: `assets/chefes/arara/voo1`, `voo2` e `vira1.webp`. `src/engine/arara-quadros.js` diz onde está
cada quadro e é gerado: não edite à mão. O jogo só escolhe o quadro, sem WebGL, por isso é igual no Xbox. Mudou o desenho? Confira `acerto` e `turbina.lugar`.

### Exemplo 5 — Um segundo chefe: "Ouriço"

Este exemplo foi testado de verdade no navegador (apareceu na onda 5, atacou com rajada e invocar, entrou
no estágio 2 aos 40% com a mensagem dele) e depois desfeito — ele não está no jogo.

**1.** Crie `data/chefes/ourico.js`:

```js
// Chefão de exemplo do guia (docs/COMO-PERSONALIZAR.md): pequeno, rápido, sem bomba.
export default {
  id: 'ourico',
  nome: 'OURIÇO',
  vida: 2500, pontos: 800, pontosBonus: 1200, duracaoDerrota: 1.5,
  sons: { entrada: 'chefe_entrada', estagio: 'chefe_estagio', destruido: 'chefe_derrotado' },
  chassi: { largura: 5, altura: 1.6, chanfro: 0.6, densidade: 1.4, atrito: 0.6, amortecimentoGiro: 2,
    centroMassa: { x: 0, y: -0.4 }, estabilidade: { anguloMaximo: 30, giroVolta: 25 } },
  torre: { x: 0, y: 1, raio: 0.9 },
  rodas: { raio: 0.6, posicoesX: [-1.8, 0, 1.8], alturaY: -1, densidade: 1.5, atrito: 1, suspensaoHz: 4, amortecimento: 0.8 },
  motor: { velocidade: 7, torque: 80 },
  canhao: { arma: 'canhao-inimigo', anguloMin: -5, anguloMax: 175, anguloInicial: 20, velocidadeGiro: 120,
    comprimento: 2, espessura: 0.35, multiplicadorDano: 1 },
  desvirar: { anguloLimite: 75, tempoConfirmar: 1, tempoSegurar: 1, tempoAutomatico: 2, penalidadeVida: 0, alturaReposicao: 2 },
  explosaoMorte: { particulas: 60, cores: ['#fff1a8', '#ffb347', '#6b4f2a'], tamanho: 0.5, tremor: 0.8 },
  aparencia: { corChassi: '#8a6a3c', corBorda: '#2e2212', corTorre: '#a07c48', corCano: '#3a2c18',
    corRodas: '#d8c49a', corEsteira: '#2a2014', corDetalhe: '#5e4626',
    formas: [
      { tipo: 'poligono', pontos: [-2, 0.8, -1.6, 1.6, -1.2, 0.8], cor: '#3a2c18' },
      { tipo: 'poligono', pontos: [-0.6, 0.8, -0.2, 1.7, 0.2, 0.8], cor: '#3a2c18' },
      { tipo: 'poligono', pontos: [0.8, 0.8, 1.2, 1.6, 1.6, 0.8], cor: '#3a2c18' }
    ] },
  comportamento: { primeiroAtaque: 2, pausaEntreAtaques: 1.2 },
  movimento: { distanciaPreferida: 16, tolerancia: 3, recuar: true, velocidadeTravado: 0.3, tempoTravado: 2, tempoDestravar: 1 },
  entrada: { distancia: 35, alturaQueda: 2, tempoCamera: 1.5 },
  ataques: [
    { tipo: 'rajada', peso: 2, recarga: 3, tiros: 3, intervalo: 0.3, imprecisao: 4 },
    { tipo: 'invocar', peso: 1, recarga: 12, inimigo: 'besouro', quantidade: 1, limiteVivos: 1, intervalo: 0.5 }
  ],
  estagios: [
    { vidaAbaixo: 0.4, mensagem: 'O OURIÇO ESTÁ BRAVO!', brilho: '#ffb347', cadencia: 1.5, velocidade: 1.3 }
  ]
};
```

**2.** Registre em `data/index.js`:

```js
import ourico from './chefes/ourico.js';
// ...
export const chefes = porId([colosso, ourico]);
```

**3.** Coloque numa onda em `data/modos/ondas.js`: `{ chefe: 'ourico' }`. Uma onda de chefe tem só o chefe;
`multiplicadorVida` e `multiplicadorDano` também valem para ele.

Se algo estiver errado (tipo de ataque que não existe, arma ou inimigo com id errado, estágios fora de
ordem, som que não existe), a tela de erro diz o arquivo e o campo.

**Modo sem fim** (`modoSemFim: true`): depois da última onda da lista, o jogo repete a última onda **sem**
chefe, cada vez mais forte, e o chefe volta a cada `chefeACada` ondas extras (0 = não volta).

---

## História: cenas, quadros e falas (v0.8.0)

**Fala sem voz (v0.32.0):** `fala: null` com `legenda`. A legenda aparece sempre, mesmo desligada nas Opções, e o quadro dura o tempo de
ler (`leitura` em `data/historia/reproducao.js`: segundos fixos mais segundos por letra). Desde a v0.33.0 todas as falas têm voz.

A história é contada em **cenas** de quadrinhos animados (tela cheia, faixas de cinema, câmera lenta em
cada quadro e uma legenda numa faixa embaixo, com o retrato de quem fala saindo da faixa). Tudo fica em `data/historia/`:

| Arquivo | O que tem |
|---|---|
| `abertura.js`, `vitoria-*.js` | as cenas: lista de quadros (imagem, duração mínima, câmera, fala, legenda, quem) |
| `personagens.js` | quem fala: nome, cor, `retratos` (uma imagem por expressão), `expressao` padrão e `escalaRetrato` |
| `reproducao.js` | tempos e tamanhos (dissolve, respiro depois da fala, trava do botão de pular, legenda...) |
| `arquivos.js` | **GERADO** pelo script: tamanhos dos quadros e duração das falas (não edite) |

- **Quando cada cena toca:** na ficha da fase, `cenaAntes: 'abertura'` (toda vez que se entra na fase)
  e `cenaVitoria: 'vitoria-colosso'` (toda vitória na fase, antes da tela de resultado). Para rever os filmes já vistos: Opções > Jogo > **Rever filmes**.
- **Pular:** a primeira vez de cada cena vai até o fim. Só quando ela termina fica marcada no save (`cenasVistas`);
  daí em diante aparece a dica "A Pular" e **A** pula a cena inteira.
- **O quadro avança** quando a fala termina (mais `respiro`) ou depois de `duracaoMinima`, o que vier por
  último.
- **Câmera do quadro:** `camera: { de: { zoom, x, y }, para: { zoom, x, y } }` — zoom 1 = imagem inteira;
  x e y = centro (0 a 1). Use zoom ≥ 1 (menor que 1 mostraria barras pretas).
- **Trocar um quadro ou uma fala:** salve o arquivo novo com o mesmo nome em `imagens/historia/` ou `falas/`
  e rode `python ferramentas/processar_cenario.py historia` (veja `imagens/LEIAME.md` e `falas/LEIAME.md`).
  Nenhum código muda.
- **Cena nova:** crie `data/historia/<id>.js` (copie `vitoria-colosso.js`), importe em `data/index.js` e ponha
  o id em `historia.cenas` e `historia.ordem`; depois aponte uma fase para ela.
- **Legenda** (`reproducao.js`, bloco `legenda`): letra `tamanho` (diminui até `tamanhoMinimo` para caber em
  `maxLinhas`), retrato, fundo da faixa. Lugar da dica "A Pular": bloco `ajuda`.
- **Retratos e expressões (v0.14.1):** o retrato é o personagem recortado, SEM moldura: ele fica em pé
  sobre a borda de baixo da faixa e "sai" por cima dela. `legenda.retrato` = altura (px de tela 1080p),
  multiplicada por `escalaRetrato` do personagem; `legenda.balanco` = o balanço enquanto fala (`altura` px,
  `pulso` = quanto cresce, `ritmo`). Cada fala pode dizer a cara: `expressao: 'bravo'` no quadro da cena
  (Vórtex: `'normal'` | `'bravo'`; Aurora: `'feliz'` | `'preocupada'`); sem o campo vale a `expressao` do
  personagem. O mesmo campo vale na apresentação do chefe (`apresentacao.expressao` na ficha do chefe) e
  nas falas da Aurora guia (`data/ui.js`, `aurora.expressoes`: semCura, poder, bonus, ativacao; ou
  `expressao` numa posição). Expressão nova: veja `imagens/LEIAME.md` (Retratos).
- **Opções do jogador:** *Legendas* (ligadas/desligadas) e *Volume das vozes*, salvos no progresso.

### Como fazer um filme (v0.33.0)

Um **filme** é uma cena animada com as peças do próprio jogo (tanque, drone, chefe, carros, pinturas) no lugar dos quadros parados.
Não é vídeo: o jogo desenha tudo na hora. Hoje existem dez:

| Roteiro | Filmes | Reprodutor |
|---|---|---|
| `data/historia/filmes.js` | `abertura-ponte` e `vitoria-polvo` (fase 4) | `src/game/filme.js` |
| `data/historia/filmes-fases.js` | `abertura`, `vitoria-colosso`, `vitoria-fortaleza` e `vitoria-mamute` | `src/game/filme-atores.js` (o mesmo, com os personagens) |
| `data/historia/filmes-rio.js` | `abertura-rio` e `vitoria-arara` (fase 5) | `src/game/filme-atores.js` |
| `data/historia/filmes-noronha.js` | `abertura-noronha` e `vitoria-tubarao` (fase 6) | `src/game/filme-atores.js` |

**Quando toca:** a ficha da fase aponta uma cena (`cenaAntes`, `cenaVitoria`). Se houver um filme com o mesmo id, ele toca no lugar.
A cena parada continua existindo como **reserva**, para o caso de o filme não montar. Se der erro no meio, ele acaba e a partida segue.

**Partes do roteiro** (tempos em segundos desde o começo):

| Campo | O que é |
|---|---|
| `duracao`, `mapa`, `palco`, `carros`, `imagens` | tempo total; mapa e metro da pista que servem de palco; se usa os carros da ponte; pinturas usadas |
| `trocas` | para gastar menos memória: `t` (quando), `solta` (folhas que saem), `pede` (folhas que entram) e, se quiser, `espera` (o filme para até tantos segundos enquanto a folha nova abre; use num corte escuro) |
| `semChefe` | `true` = a folha do chefão da fase sai da memória no começo do filme (só para filmes de vitória) |
| `falas` | `t` (começo), `fala` (arquivo de voz), `quem`, `expressao`, `legenda`. Uma só começa depois que a outra acabou |
| `sons` | `t`, `som` (evento de `data/audio/efeitos.js`), `lado` (metros à esquerda ou à direita) |
| `musica` | `t`, `faixa` (`fase`, `chefe` ou `vitoria`), `nivel` (`baixinho`, `fundo`...). Peça a faixa nova alguns segundos antes |
| `planos` | as tomadas, uma emendada na outra: `de`, `ate`, `corte` (`'escuro'` ou `'seco'`), `comMotor` (ouve-se o tanque: `true`, ou de 0 a 1 = volume), `montar`, `passo`, `desenhar` |
| `aquecer` | o que pintar com a tela ainda preta, para não engasgar na estreia |

Em cada plano, `montar(f)` roda uma vez e arruma o palco; `passo(f, dt, t)` roda a cada passo e mexe as coisas; `desenhar(f, ctx, t)`
pinta. O `f` tem peças prontas: `chamarPolvo`, `pintura`, `fundoDoMar`, `gaivotas`, `brilhos`, `desenharMundo`.

**Para mudar algo simples:** o texto está em `legenda`; o momento, em `t`; os carros, nas listas dos planos (`faixa: 'meio'` passa por
trás do tanque, `'frente'` passa na frente dele).

**Três cuidados:**
1. Sorteio por quadro usa `chance(dt, vezes por segundo)`, nunca `Math.random() < 0.5`: senão a fumaça dobra quando o jogo roda a 60.
2. O filme usa uma **cópia** do palco. Mexa só no que está em `f` e `f.p`; a partida de verdade não pode mudar.
3. Tela extra se pede com `f.tela(nome, largura, altura, pintar)`: é feita uma vez e solta sozinha no fim.

**Filme novo:** escreva o roteiro, ponha-o no `export default`, crie a cena de reserva com o mesmo id em `data/historia/`, dê um nome em
`data/textos.js` (`opcoes.filmes_`) e recarregue. A faixa vermelha avisa se faltar uma voz, se duas falas se atropelarem ou se um tempo
estiver fora de ordem.

### Os personagens dos filmes (v0.34.0)

Um roteiro com `classe: 'atores'` ganha os personagens da história. As figuras ficam em `assets/historia/atores/`. Para trocar uma,
salve outra com o mesmo nome, o mesmo tamanho e fundo transparente.

**Robôs ajudantes.** Três tipos: `regador`, `caixa` e `alegre`. Cada um tem duas figuras no mesmo desenho: a normal (olhos azuis) e a
`-mau` (olhos vermelhos). No `montar` do plano: `f.robo('caixa', X + 4, { dir: -1, mau: 1, faixa: 'atras' })`.

| Campo | O que faz |
|---|---|
| `alvo` | velocidade que ele procura, em metros por segundo (negativo = para a esquerda) |
| `mau` | 0 = bonzinho, 1 = olhos vermelhos; valores no meio misturam os dois |
| `danca`, `treme`, `rega` | pula de alegria; treme; joga água do regador |
| `faixa` | `'frente'` ou `'atras'` do tanque |
| `alto`, `dir` | altura em metros; lado para onde olha (1 ou -1) |

Outros atores: `f.aurora = { x, y, esc, cara }`, `f.nave = { x, y, dir, esc, ang, pane, fumaca }`, `f.onda(x, y, cor, velocidade, até, efeito)`
(o `efeito` roda em cada robô quando a onda chega nele) e `f.inimigo('besouro', x)` (inimigo de verdade, com `gas` de -1 a 1; ponha o tipo
na lista `inimigos` do roteiro). Nada disso conta pontos: o mundo do filme é separado.

**O boneco do Vórtex.** `f.vortex(ctx, x, y, tamanho, { rindo, humor, inclina, bracos })` junta cinco pedaços: corpo, cabeça, braço,
antebraço (os dois últimos servem para os dois lados) e a cara, desenhada em luz vermelha. `humor`: `'rindo'`, `'bravo'` ou `'zonzo'`.
`bracos` = `[ombro E, cotovelo E, ombro D, cotovelo D]`, em radianos. Se trocar uma figura, os pontos de encaixe (pescoço, ombro, cotovelo)
precisam ficar no mesmo pixel; eles estão na função `vortex` de `src/game/filme-atores.js`.

**A boca.** Na fala do Vórtex, o campo `boca` tem 15 números por segundo, de 0 (fechada) a 9 (aberta), tirados do volume da voz.
**Trocou a voz dele? Rode `python ferramentas/boca_do_vortex.py`** (com `--conferir`, só mostra o que mudaria). Se esquecer, a faixa
vermelha avisa quando o tamanho não combina com a duração da voz. Fala nova: escreva `boca: ''` e rode o script.

**A viagem no mapa.** O tanque anda de verdade no palco (motor, rodas e freio), e os metros que ele anda viram avanço na estrada da pintura
do mapa de fases. No `montar`: `f.iniciarViagem({ rota, dur, zoom, zoomFim, nave, dx, extra })`; no `passo`: `f.passoViagem(dt, t)`; no
`desenhar`: `f.desenharViagem(ctx, t)`.

| Campo | O que faz |
|---|---|
| `rota` | `'campos-canion'`, `'canion-neve'` ou `'neve-ponte'` (lista `ROTAS`, em `src/game/filme-atores.js`) |
| `dur` | segundos até chegar. Deixe o título entrar depois disso |
| `nave` | segundo em que o Vórtex cruza a tela (sem o campo, ele não aparece) |
| `zoom`, `zoomFim`, `dx` | aproximação no começo e no fim; quanto a câmera se desloca no fim |
| `extra` | função que desenha algo a mais na pintura (o tentáculo na baía) |

Rota nova: os `pontos` são pixels da pintura de 1920 x 1080, seguindo a estrada. `tras: [a, b]` marca o trecho que passa por trás das
árvores, e `oculta` é o contorno do que fica na frente do tanque. Um tanque lento demais para a viagem (Robô Titã) avança mais por metro, para
chegar antes do título.

**O lugar do palco.** `palco` é o metro mais plano da pista. Num mapa novo, ponha qualquer valor, reveja o filme e rode no console
`tanqueCoop.cena.lugarPlano(150, 420, 32)`: grave o número que sair. O filme sempre mostra a pista inteira, sem crateras, e devolve tudo no fim.

**Engasgo na estreia.** `aquecer` pinta antes, com a tela preta: `f.aquecerFigura`, `f.aquecerInimigo`, `f.ensaiar(ctx, plano, t)` (desenha um
instante de um plano) e `f.ensaiarViagem`. Gradiente e traço que se repetem ficam prontos com `f.clarao` e `f.caminho`.

## Como criar uma fase

Uma fase é uma ficha em `data/fases/` que junta coisas que já existem: um **mapa**, um **modo base** (os
tempos entre ondas), a **lista de ondas** (a última costuma ser o chefe), as **torres** na estrada e o
**prêmio em diamantes**. O jogo não conhece nenhuma fase pelo nome: tudo vem da ficha.

- As fases aparecem na tela "Escolha a fase" (a pintura com os marcadores) na ordem da lista `listaFases` em
  `data/index.js`. Cada fase precisa de um marcador `{ x, y }` em `data/mapa-fases.js` (o validador avisa
  se faltar). Veja "Mapa de fases".
- A primeira está sempre liberada; cada uma é liberada ao **vencer** a anterior.
- Vencer a última onda conclui a fase e mostra a tela de resultado (pontos, estrelas e diamantes).

| Campo | O que é |
|---|---|
| `id` | nome curto e único (ex.: `'fase-4'`) |
| `nome`, `descricao` | o que aparece no painel da fase escolhida no mapa de fases |
| `mapa` | id de uma ficha de `data/mapas/` |
| `modo` | id de uma ficha de `data/modos/` (use `'ondas'`) |
| `musica` | id de uma faixa de `data/audio/musica.js` (`faixas`): a música da fase |
| `ajustesModo` | (opcional) troca só alguns números do modo nesta fase, ex.: `{ maxSimultaneos: 5 }`. O bloco `ritmo` (v0.52.1), se vier, precisa vir inteiro. Com `limiteTotal: true` (v0.35.0) o máximo conta todos; sem ele, quem voa não conta e o trio de Formigas pode passar um pouco |
| `ondas` | lista de ondas; cada uma tem `inimigos` (tipo + quantidade) **ou** `chefe` (id de `data/chefes/`). `multiplicadorVida` e `multiplicadorDano` deixam a onda mais forte. `grupo` (v0.27.0, opcional) faz o tipo surgir junto: `{ tipo: 'formiga', quantidade: 6, grupo: 3 }` são dois trios; a quantidade precisa ser múltipla do grupo. Tempo entre eles e quantos podem passar do limite: `grupo` em `data/ajustes.js` |
| `torres` | lista de `{ tipo, x }`: id de `data/torres/` e posição em metros desde o começo do mapa |
| `recompensa` | `{ diamantes: N }`: bônus ao concluir a fase (número inteiro, 0 ou mais) |

### Exemplo 7 — Uma fase a mais: "Treino Gelado"

Uma fase curta, na neve, com duas ondas, três torres (uma delas nova, do exemplo seguinte) e o Colosso.

**Passo 1.** Crie `data/fases/fase-treino.js`:

```js
export default {
  id: 'fase-treino',
  nome: 'Treino Gelado',
  descricao: 'Fase de teste: duas ondas, três torres e o Colosso na neve.',
  mapa: 'picos-gelados',
  modo: 'ondas',
  musica: 'picos',          // faixa de data/audio/musica.js (a mesma da fase 3)
  ondas: [
    { inimigos: [{ tipo: 'besouro', quantidade: 3 }] },
    { inimigos: [{ tipo: 'besouro', quantidade: 2 }, { tipo: 'rinoceronte', quantidade: 1 }] },
    { chefe: 'colosso' }
  ],
  torres: [
    { tipo: 'torre-metralhadora', x: 50 },
    { tipo: 'torre-guarita', x: 90 },
    { tipo: 'torre-canhao', x: 140 }
  ],
  recompensa: { diamantes: 30 }
};
```

**Passo 2.** Registre a fase em `data/index.js`: uma linha de `import` junto das outras fases e o nome
no fim da lista.

```js
import faseTreino from './fases/fase-treino.js';
...
const listaFases = [fase1, fase2, fase3, faseTreino];
```

**Passo 3.** Ponha o marcador da fase nova em `data/mapa-fases.js`, em cima da estrada pintada (a fase 4 já está lá, como "em breve"):

```js
  marcadores: {
    'fase-1': { x: 262, y: 782 },
    // ... as que já existem ...
    'fase-treino': { x: 1500, y: 480 }
  },
```

Sem lugar na pintura? Acrescente outra à direita: veja "Mapa de fases".

**Passo 4.** Crie também a torre `torre-guarita` do exemplo seguinte (ou troque `'torre-guarita'` por
`'torre-metralhadora'`). Aperte F5: a fase nova aparece no mapa, depois da fase 3 (**bloqueada** até você vencer a fase 3). Para testá-la logo, no
console do navegador (F12) rode `tanqueCoop.jogar({ tipo: 'fase', id: 'fase-treino' })`.

**Erros comuns** (o jogo mostra a lista vermelha):

- `fase "fase-treino" (data/fases): o mapa "picos-gelado" não existe em data/mapas`: um id digitado errado;
- `fase "fase-treino" (data/fases), onda 3: o chefe "dragao" não existe em data/chefes`;
- `fase "fase-treino" (data/fases), torre 2: a posição x = 2000 está fora do mapa "picos-gelados" (use entre 14 e 1486)`;
- `fase "fase-treino" (data/fases): "recompensa.diamantes" precisa ser um número inteiro (0 ou mais)`;
- `fase "fase-treino": falta "musica" (nome de uma faixa de data/audio/musica.js)`;
- `data/mapa-fases.js: falta o marcador da fase "fase-treino" ({ x, y })` (ou "sai das pinturas": confira o `x` e o `y`);
- `data/index.js, ordemFases: a fase "fase-5" não existe`: a lista aponta para uma fase sem ficha.

### Fase escondida (em construção, v0.30.0)

`escondida: true` na ficha da fase deixa o jogador comum sem ver nada dela. Hoje nenhuma está assim: a fase 5 ficou
escondida na v0.35.0 e abriu na v0.36.0.

- Vai em `fasesEscondidas` (`data/index.js`), e **não** em `listaFases`. Para aparecer no mapa com cadeado e "Em breve",
  ponha o marcador e o id em `emBreve` (`data/mapa-fases.js`); sem isso ela não aparece.
- Abre de dois jeitos: no **modo laboratório** (RB, depois View por 2 s; no teclado, F9), linha "Fase N (em construção)", direcional
  para a direita; ou com **`?fase=5`** no fim do endereço (o número é o do id: `fase-5`). Só fases escondidas abrem assim.
- Não dá diamantes, não grava estrela, não conta dica nem apresentação como vista e não libera nada.
- As imagens dela só são baixadas quando a fase abre.

**Para mostrar ao público:** apague `escondida`, passe a fase para `listaFases` e, em `data/mapa-fases.js`, tire o id de `emBreve` (o marcador fica).

### Mapa de fases

A tela "Escolha a fase" é uma pintura de tela cheia com marcadores pequenos e um rodapé. Tudo em `data/mapa-fases.js`:

| Campo | O que é |
|---|---|
| `pinturas` | lista de imagens lado a lado, 1080 de altura. Um texto simples vale 1920 px de largura; mais larga: `{ arquivo, largura }`, de 1920 a 4096. O mapa rola até a fase escolhida |
| `ceu` | a cor que aparece enquanto a pintura não chega |
| `marcadores` | centro `{ x, y }` do marcador de cada fase, em cima da estrada pintada, acima do rodapé (`y` até 890) |
| `emBreve` | fases com `escondida: true` que já aparecem no fim do mapa, com cadeado e o texto "Em breve". Não abrem por aqui e não contam no progresso |
| `marcador`, `cores` | tamanho, anel, brilho e pulsação dos marcadores, e as cores |
| `titulo`, `diamantes`, `rodape` | tamanhos, alturas e cores dos textos. Letras do rodapé: 26 px ou mais; rodapé: até 190 px |

**Acrescentar uma fase no mapa:** a ficha em `data/fases/`, a fase em `listaFases` (`data/index.js`) e um marcador aqui. Mais nada: o
rodapé lê chefe, Poder, prêmio e estrelas da ficha. Se a linha não couber, somem primeiro o prêmio, depois o recorde e por fim o chefe (acontece no celular, onde os botões são maiores).

**Acrescentar uma pintura à direita:** ponha o WebP pronto (1080 de altura) em `assets/cenarios/mapa/` e no fim de `pinturas`, com a
`largura` dele. O `x` dos marcadores conta o mapa inteiro: a segunda pintura vai de 1920 a 3854 (v0.51.0). A borda esquerda precisa continuar o
desenho da borda direita da anterior. **Cuidado:** as duas pinturas de hoje já vieram prontas e emendadas (v0.36.0). Não rode
`python ferramentas/processar_cenario.py mapa`: ele refaz a primeira a partir do PNG antigo e a emenda volta a aparecer.
**Mudou a largura da segunda pintura?** As luzes da noite (`noiteNoMapa`, em `src/game/filme-atores.js`) e a água do filme de vitória do Rio
(`data/historia/filmes-rio.js`) usam pontos em pixels dela: ande com eles junto.

## Como criar uma torre

Torre é um inimigo **parado**, preso no chão, em `data/torres/`. Ela só acorda quando o tanque entra no
`alcance`, gira o cano e atira em rajadas. Os jogadores podem passar direto por ela, mas ela continua
atirando enquanto o tanque estiver perto. Destruir dá `pontos` e `diamantes`. Torres também são alvo do
míssil guiado, do helicóptero e da assistência de mira do drone. Um chefe pode chamar torres com o ataque
`invocar` (ex.: a Fortaleza, em `data/chefes/fortaleza.js`).

Os campos estão explicados, um por um, em `data/torres/torre-metralhadora.js`. A arma é uma ficha comum de
`data/armas/`.

### Exemplo 8 — Uma torre nova: "Guarita"

Baixinha, rápida para mirar e frágil. Crie `data/torres/torre-guarita.js`:

```js
export default {
  id: 'torre-guarita',
  nome: 'Guarita',
  vida: 90,
  pontos: 100,
  diamantes: 4,
  arma: 'metralhadora-torre',
  alcance: 24,
  mira: { velocidadeGiro: 160, imprecisao: 8, anguloMin: 5, anguloMax: 175, tempoAtivar: 0.5, toleranciaTiro: 10 },
  rajada: { tiros: 3, pausa: 1.0 },
  corpo: { largura: 1.4, altura: 1.6, raioCabeca: 0.55, comprimentoCano: 1.1, espessuraCano: 0.14, canos: 1, enterrar: 0.3 },
  sons: { ativar: 'torre_alerta', destruido: 'explosao_inimigo' },
  explosaoMorte: { particulas: 20, cores: ['#ffd166', '#ff7b39', '#6b6b6b'], tamanho: 0.3, tremor: 0.3 },
  aparencia: {
    corBase: '#4a5a6a', corCorpo: '#5d7184', corCabeca: '#7b93a8', corCano: '#2a2a2a',
    corBorda: '#1d2730', corFaixa: '#7fd3ff', corLuz: '#ff3b30'
  }
};
```

Registre em `data/index.js`: `import torreGuarita from './torres/torre-guarita.js';` e o nome na lista
`torres = porId([...])`. Coloque a torre numa fase (lista `torres` da fase) e aperte F5.

## Como configurar destruição (v0.10.1)

Há três coisas que se destroem, e cada uma tem o seu lugar:

| O quê | Valores gerais | Para mudar um só |
|---|---|---|
| Peças que voam de veículos, torres e chefes | `data/destruicao.js`, blocos `veiculos` e `chefes` | bloco `destruicao` na ficha dele, só com os campos que mudam |
| Crateras no chão | `data/destruicao.js`, bloco `crateras` (limites) | bloco `cratera` na ficha da arma; cores em `chao.cratera` na ficha do mapa |
| Como o chão é desenhado | `data/destruicao.js`, bloco `chao`: `larguraBloco` (m), `blocosGuardados`, `pontosPorMetro` | — |
| Objetos do cenário | `data/destruicao.js`, bloco `objetos`, `padrao` | a linha do objeto dentro de `campos`, `canion` ou `neve` |

`ligada: false` no topo do arquivo desliga tudo. O perfil leve reduz quantidades em `data/qualidade.js`.

### Peças de um veículo

Na ficha do veículo, por exemplo `data/veiculos/besouro.js`:

```js
destruicao: { pedacos: [2, 2], forca: 12, rodas: 2 },   // menos pedaços, mais longe
```

### Crateras por arma

```js
cratera: { raio: 1.4, profundidade: 0.22 },   // metros; sem esta linha a arma não cava
```

Só cava a explosão que acerta o chão (tiro que acerta um veículo não cava). Os limites valem para todas as armas:

- `profundidadeMaxima` (1,5 m): o máximo que um ponto afunda, por mais bombas que leve;
- `repeticoes` (3): uma arma sozinha cava no máximo 3 vezes a profundidade dela no mesmo ponto;
- `inclinacaoMaxima` (0,55): quão íngreme a borda pode ficar. **É o que deixa o tanque sair do buraco.**
  Os três tanques foram testados com 0,55; se aumentar, teste de novo.

- `marcas` (40; 28 no perfil leve): quantas marcas de explosão com rachaduras o chão guarda. Passou disso, as
  duas mais próximas viram uma. Isso só muda o desenho: o buraco continua lá.

Nos primeiros e últimos metros do mapa (a subida da borda) nada é cavado. O chão volta ao normal a cada partida.

### Objetos do cenário

`acao` diz o que acontece quando a `resistencia` acaba: `'trocar'` (vira a imagem `para`), `'tombar'`,
`'quebrar'` (em `pedacos: [colunas, linhas]`) ou `'bolas'`. No `'tombar'`, `para` (opcional, v0.35.0) é a imagem que cai no lugar:
mesmo tamanho e mesmo pé (o poste da orla cai apagado). Objeto sem linha na tabela é indestrutível,
como as pedras. `diamantes` é o prêmio da dupla quando o objeto é destruído (não importa por quem); o padrão é 0.

`fogo` (opcional, v0.30.0) solta uma bola de fogo **sem dano** quando o objeto quebra: `raio`, `particulas`, `tamanho`, `cores` e
`som`. Exemplo: o barril da ponte.

Para ter ideia da `resistencia`: um tiro do Tatu bem em cima tira 40 e a bomba gigante do Colosso, uns 144.
O dano cai com a distância.

### Exemplo 16 — Barril com prêmio e canhão que cava mais (testado e desfeito)

1. Em `data/destruicao.js`, bloco `objetos`, `canion`, troque a linha do barril:

```js
barril: { acao: 'quebrar', resistencia: 10, pedacos: [4, 3], pecas: 12, forca: 8, diamantes: 5 },
```

2. Em `data/armas/canhao-tatu.js`, troque a linha da cratera:

```js
cratera: { raio: 2.2, profundidade: 0.5 },
```

Salve, recarregue a página e jogue a fase 2: o barril quebra com qualquer tiro perto, espalha mais pedaços e
dá 5 diamantes; cada tiro do Tatu no chão deixa um buraco bem maior. Se errar um nome (por exemplo
`acao: 'quebra'`), o jogo avisa na tela qual arquivo e qual objeto corrigir.

## Como ajustar explosões, fogo, fumaça e poeira (v0.25.0)

Tudo em `data/efeitos.js`, com comentários. Nada ali muda dano, raio de dano, tremor, vibração ou som.

| Quero... | Mudo |
|---|---|
| Explosões maiores ou menores | `explosao.tamanho` (1 = o raio do dano) e `explosao.maximo` |
| Explosões mais curtas | `explosao.duracao`: [da menor, da maior], em segundos |
| Ver mais através da fumaça | os últimos números de `explosao.opacidade` |
| Mais ou menos faíscas e gomos soltos | `faiscas`, `fogo`, `fumaca`: `porMetro` e `maximo` |
| Bombas e chefes com mais explosões em volta | `explosao.extras`: `quantidade`, `chefe` |
| Poeira das rodas e do pouso | `poeira.rodas`, `poeira.pouso` |
| Cor da poeira de um mapa | `chao.poeira` na ficha do mapa |
| Explosão de outra cor numa arma ou chefe | `corFigura: '#a5d6f0'` dentro de `explosao` ou `explosaoMorte` (é o gelo do Mamute) |
| Clarão em estrela na boca de um canhão | `estrela: 0.9` (metros) dentro de `disparo` |

`explosao.particulas` só vale para balas pequenas (quantidade de faíscas) e `explosao.cores` para a cor da labareda delas.
Chiclete e tinta (`estilo: 'respingo'`) seguem sem fogo nem fumaça.

Para mudar as **figuras**: ajuste `ferramentas/gerar_efeitos.py` e siga `imagens/LEIAME.md`, seção "Efeitos".
Para comparar com as bolinhas de antes: modo laboratório, chave **Efeitos antigos**.

## Como mudar a aparência dos menus (v0.9.0)

Tudo em **`data/ui.js`**; o motor (`src/engine/ui/`) só desenha os componentes.

| Quero mudar... | Bloco |
|---|---|
| cor de cada tipo de botão (JOGAR verde, GARAGEM laranja...) | `cores` (`face` = frente, `base` = grossura) |
| grossura, contorno, tamanho da letra e do ícone | `botao` |
| contorno amarelo, pulso, pulinho do foco | `foco` |
| quanto o botão afunda e quanto espera antes de agir | `apertar` |
| barra de dicas do rodapé e as teclas mostradas | `dicas`, `teclas` |
| cartões e painéis | `painel.temas` |
| logotipo (palavras, cores do metal, brilho) | `logo` |
| ilustração de fundo, zoom, desfoque, escurecimento | `fundos` |
| posição dos botões do menu, abas, estrelas do resultado | `menu`, `opcoes`, `pausa`, `resultado` |
| **ligar/desligar a Aurora guia** | `aurora.guia` (`true` / `false`) |
| onde o balão aparece em cada tela | `aurora.posicoes` |

O balão da Aurora aparece só na **primeira** visita a cada tela. Para ver de novo: Opções > Jogo > Apagar
progresso. As frases ficam em `data/textos.js`, bloco `guia` (1 frase curta por tela).

Deixe o que for importante a pelo menos `margem` (96 x 54 px) da borda: algumas TVs cortam a imagem.

**Criar um botão novo numa tela** (`src/game/telas.js`):
`this.ui.botao(ctx, 'meu-botao', x, y, largura, altura, { texto: 'LOJA', icone: 'carrinho', cor: 'azul', foco: true })`.
Ícones prontos: `src/engine/ui/icones.js` (lista `ICONES_UI`) e `src/game/icones.js`.

## Como ajustar estrelas, prêmios e a fase bônus (v0.14.0)

### Estrelas

Cada fase tem 3 estrelas, uma por **critério** da lista `progresso.estrelas` de `data/ajustes.js`. Hoje:

| Estrela | Critério | Frase no jogo |
|---|---|---|
| 1 | `{ tipo: 'vencer' }` | "Vencer a fase" |
| 2 | `{ tipo: 'vida', minimo: 0.33 }` | "Vencer com um terço da vida" (até a v0.50 era metade) |
| 3 | `{ tipo: 'torres' }` | "Destruir todas as torres" (as da estrada; as que o chefe chama não contam) |

Cada critério conseguido fica marcado para sempre, mesmo em partidas diferentes (vencer com um terço da vida
numa partida e destruir as torres em outra dá as 3). O cartão da fase no mapa e a tela de resultado mostram
os 3, com ícone (`icone`: trofeu, coracao, torre, estrela... de `src/engine/ui/icones.js`) e a frase
(`texto`). Para trocar um critério, mude o `minimo`, a frase ou o tipo; a lista precisa ter 3.

### Prêmios

- **Primeira vitória:** `recompensa.diamantes` da ficha da fase (400 / 800 / 1400).
- **Vitória repetida:** essa recompensa × `progresso.bonusRepetido` de `data/ajustes.js` (0,5), ou
  `recompensa.repetida` da fase, se existir.
- **Durante a partida:** cada inimigo, torre, chefe e objeto do cenário dá os `diamantes` da ficha dele ×
  `recompensa.inimigos` da fase (3 / 4,5 / 6,5). No modo sem fim: × `progresso.inimigosSemFim` (3).
- Os diamantes ganhos durante a partida ficam mesmo na derrota.

### Fase bônus "Defenda a Base"

**Antes de mudar a dificuldade** (v0.53.1): jogue parado, só atirando, até a base cair. Não pode durar menos que a Neve menos 5 segundos.

Uma ficha por fase em `data/bonus/` (`defenda-campos.js`, `defenda-canion.js`, `defenda-neve.js`,
`defenda-ponte.js`, `defenda-rio.js`),
registrada em `data/index.js` (lista `bonus`). Ela libera quando a fase do campo `fase` tem as 3 estrelas; no
mapa, o selo laranja ao lado da fase (cinza com cadeado antes disso) e a última linha do cartão mostram o
estado, e o **Y** entra. Pode ser repetida à vontade.

| Campo | O que faz |
|---|---|
| `fase` | fase normal dona do bônus: cenário, música e a exigência das 3 estrelas |
| `duracao` | segundos até a base estar salva |
| `base`, `baseVida` | ficha da estrutura (`data/bonus/base-esperanca.js`: tamanho, ilustração, efeitos) e a vida dela nesta fase |
| `danoVoando` | opcional: parte do dano que chega no Netuno neste bônus (0,65 = 65%); os tanques não mudam |
| `neveNoTelhado` | (v0.14.2) `true` = montinhos de neve nos telhados da base (bloco `neve` da ficha da base) |
| `tanqueAFrente` | metros entre a base (logo depois da parede da esquerda) e onde o tanque nasce |
| `distanciaDaBase`, `variacaoSurgimento` | onde os inimigos surgem: a tantos metros da base (quase no alcance dela), mais um sorteio; nunca a menos de 10 m na frente do tanque |
| `maxSimultaneos` | `{ normal, leve }`: inimigos vivos ao mesmo tempo; o perfil leve (Xbox) usa o `leve` (`data/qualidade.js`, `limiteBonus`) |
| `etapas` | por tempo, até `ate` segundos: `intervalo` entre surgimentos, `grupo` (quantos de uma vez), `inimigos` (sorteio; repita um tipo para vir mais), `vida` e `dano` (multiplicadores) |
| `diamantes` | `porInimigo` (por tipo, troca os da ficha do inimigo só no bônus) e `baseSalva` (no fim, se a base aguentar) |

Os inimigos vêm da direita e vão atrás da base: atiram nela quando ela entra no alcance deles, por cima do
tanque. A partida acaba quando o tempo termina (base salva: + `baseSalva`), quando a base cai ou quando o
tanque é destruído; em todos os casos o jogador **leva** os diamantes ganhos. Na primeira vez, a Aurora
explica em uma fala curta (`bonusFala` em `data/textos.js`). A chave **"Fase bônus"** do laboratório liga e
desliga o desenho da base e da fala.

**Desenho da base em estágios (v0.19.0).** Uma ilustração por estágio (`imagens/cenarios/base-1-inteira` a
`base-5-ruina`), recortadas por `python ferramentas/processar_cenario.py base` (veja `imagens/LEIAME.md`). Na ficha
`data/bonus/base-esperanca.js`:
- `largura`/`altura` = a caixa que os tiros acertam; `imagem.escala` = metros por pixel (o tamanho na tela).
- `imagem.estagios`: cada um tem `vista`, `acimaDe` (vale enquanto a vida está acima desta fração), `ancora` (o ponto
  da imagem que fica no chão) e `saidas` (de onde sai fumaça, fogo ou poeira). O último é a base caída.
- `imagem.tipos`: como é cada fumaça (intervalo, tamanho, cores...). `imagem.troca`: duração, tremor, som, poeira e
  pedaços que caem quando muda de estágio.
- `queda`: explosão, poeira extra e `verRuina` (segundos vendo a ruína antes do resultado).
- `piscar` e `pedacinhos` = o que acontece a cada golpe; `neve` = montinhos nos telhados, por estágio.

Sem as imagens, aparece o castelinho por código (bloco `cores`).

**Barra em cima da base**: `barraBase` em `data/ajustes.js` (tamanho, a partir de
quanto pisca, tremor ao levar golpe, e por quanto tempo a barra do topo avisa quando a base está fora da tela). As cores são as de `hud.vida`.

## Um veículo que voa: o Netuno (v0.57.0)

`visual.trazem` (v0.58.1): peças que já aparecem no desenho quando outra é comprada (`mergulho: ['rotores', 'leme', 'foguetes']`). A garagem não diz
"Vem com" nem oferece o **Ver** para elas.

O bloco `voo` em `data/veiculos/netuno.js` troca as rodas pelo voo: `altura` (a mais baixa e a mais alta, em metros do chão), `subida`,
`resposta` (menor = escorrega mais), `inclinar`, `escapa` (até que altura os golpes dos chefes pegam) e `mosquito` (quanto os Mosquitos
apertam). `danoEmDupla` é a parte do dano que ele leva com o Jogador 2 de copiloto, quando a ajuda ao Jogador 2 está desligada.

`tripulante` diz quem fica no lugar do drone: uma ficha de `data/suportes/` com `dentroDe`. O copiloto usa os níveis comprados para o
Netuno. As armas são `proa-`, `ventre-`, `bomba-` e `onda-netuno`, em `data/armas/`. O ímã está em `data/equipamentos/drone-ativos.js`.

Melhoria de compra única (`unica: true`, como o Kit de mergulho): um preço só em `custos`, `niveis: [1]`, `campos: []` e um `som`.
Ela não muda número nenhum; só fica guardada no progresso. `depende` diz qual outra compra única precisa vir antes.

O desenho é montado por camadas (`src/engine/desenho-netuno.js` e `netuno-quadros.js`, gerado: não editar). `visual.pecas` diz em que nível de
qual melhoria cada peça aparece, e `pecas`, na melhoria, o nome dela para a Aurora. As duas armas giram para onde atiram: `giro`, `giraDepois` e
`clarao`. `mergulho.webp` só baixa para quem tem o Kit de mergulho, e na garagem para quem está olhando o Kit. Tempos da peça chegando, do "Ver" e da
transformação: `voador`, em `data/garagem.js`.

Teto do voo: `voo.altura[1]`; na água, `agua.nave.altura[1]` do mapa. `voo.topoNaTela` garante o corpo inteiro abaixo dessa fração da tela,
mesmo em morro alto: a câmera sobe junto (v0.56.1).

## Uma fase debaixo d'água (v0.55.0)

O bloco `agua` de um mapa (`data/mapas/noronha.js`) liga tudo de uma vez: `nave` (quanto o Netuno fica mais lento e macio), `tiros`
(velocidade dos tiros; 1 = igual ao ar), `rastro` (bolhas), `som` (até que altura de som passa, em Hz), `tinta` (cor da água por cima de tudo)
e `passeio` (quem nada no fundo). Arma com `naAgua: true` já tem os números de dentro d'água. Em `data/veiculos/netuno.js`, `agua.lb` é o
poder que troca a bomba.

Na ficha da fase, `veiculo` obriga a jogar com ele (a escolha da garagem não muda) e `exige: { veiculo, melhoria }` põe o cadeado no mapa até
o jogador comprar. Em `data/mapa-fases.js`, um caminho com `voo: true` é percorrido voando.

`descanso` numa onda: saída a metade dos inimigos, espera a pista ficar vazia e mais tantos segundos antes do resto (v0.56.1).

Inimigos do mar: `ia.tipo: 'nadador'` (`mina-mar` e `formiga-mar`). `altura` = entre que alturas nascem; `acompanha` = quanto seguem o jogador
para cima e para baixo; `acender` = a que distância acendem. O chão de areia é `ponte.estilo: 'areia'`, desenhado por código.

### O Tubarão-robô

Ficha com `luta: 'tubarao'` (`data/chefes/tubarao.js`); a luta está em `src/game/tubarao.js` e o corpo em `src/engine/chefe-tubarao.js`.

| Bloco | O que muda |
|---|---|
| `boca` | tamanho do ponto fraco e quanto o dano vale ali (`dano: 2` = o dobro) |
| `ronda` | segundos que ele passa no fundo entre os ataques; cada estágio pode ter a sua (`ronda`) |
| `bote` | `aviso` (1,3 s ou mais; nunca encurta), `raio` do lugar marcado, `dano`; `fim` = a partir de que parte do aviso o torpedo cancela a mordida |
| `investida` | `meia` = metade da altura da faixa; `velocidade`; `pelaFrente` = chance de vir da direita |
| `torpedos` | `quantidade`, `anda` (velocidade), `curva` (quanto perseguem), `segue` (por quantos segundos), `vida` (para destruir) |
| `tonto`, `cansaco` | quanto tempo fica parado; `tonto.fala` = voz da Aurora na primeira vez; `cansaco.depois` = segundos sem ninguém acertar a boca até ele parar sozinho |

`quantidade` no ataque `bote` = quantos botes seguidos. Para treinar: laboratório, linha **Começar no Tubarão**.
O desenho são quadros prontos: `assets/chefes/tubarao.webp` e `src/engine/tubarao-quadros.js`.

## Ajuda ao Jogador 2 (v0.56.0)

Tudo em `data/ajuda-j2.js`; a regra está em `src/game/ajuda-j2.js`. Só roda com dois jogadores, fora da área de teste e com a opção ligada
(Opções > Jogo; o padrão fica em `data/qualidade.js`, `padroes.ajudaJ2`).

| Bloco | O que muda |
|---|---|
| `mira.semAcertar` | segundos sem o drone acertar ninguém até ele mirar e atirar sozinho |
| `mira.maoLivre` | segundos com a mão fora do controle antes de a ajuda voltar |
| `mira.cadencia`, `mira.forca` | velocidade (fração do drone automático) e dano dos tiros da ajuda |
| `poderes.vida`, `poderes.pulsa` | com quanta vida o botão começa a pular e por quanto tempo, antes de o drone usar sozinho |
| `poderes.quais` | só `'conserto'` e `'escudo'`, na ordem em que são pedidos |
| `danoRecebido` | parte do dano que o tanque leva com a ajuda ligada (0.8 = 20% menos) |

O analógico inclinado conta como mão no controle, sempre. Por isso a mira nunca é tomada de quem está mexendo, mesmo que ele não acerte.

## A área de teste (v0.53.0)

Abre pela garagem (botão Menu; no toque, "Testar"). Os alvos ficam em `data/area-teste.js`: `tipo` `torre`, `saco`, `anda` ou `voa`,
com `x` em metros. `voltaEm` = segundos até o alvo voltar; `especialEm` = segundos até o especial encher de novo; `saco.janela` = segundos
da conta do dano por segundo; `placas` = textos na pista; `faixa` = a lista de poderes embaixo da tela.

A pista é `data/mapas/campo-de-treino.js`. Três campos novos do `terreno`, que servem para qualquer mapa: `perfil` (relevo ponto a ponto,
`[[metros, altura], ...]`), `pontas` (`[começo, fim]`: o tanque não passa daí) e `firme: true` (explosão marca, mas não cava).

## Os botões de cada comando (v0.53.0)

O padrão continua em `data/controles.js` (`botoes` e `teclado`). O jogador troca em Opções > Botões, e a escolha dele fica no progresso
(opção `botoes`). Dois comandos da partida não podem usar o mesmo botão, e só valem os de 0 a 7 (A, B, X, Y, LB, RB, LT, RT).
Os menus sempre usam o padrão. Nos textos, escreva `{especial}` onde entra o botão do especial. A regra das trocas está em `src/game/botoes.js`.

## O jogo no celular: botões, menus e carga (v0.40.0)

Tudo fica em `data/toque.js`. Sem tela de toque (PC, Xbox), nada desse arquivo é lido.

| Bloco | O que muda |
|---|---|
| `partida.alavanca`, `partida.direita` | lugar e raio de cada botão, medidos numa tela de 984 x 443. A escala é a altura da tela dividida por 443; os da direita ficam presos à borda direita |
| `partida.folga`, `partida.minimo` | quanto o dedo pode errar, e o menor tamanho de toque (44) |
| `partida.mira` | quanto arrastar para mirar na mão, velocidade do cano, alcance da mira sozinha |
| `partida.segurar` | quanto dura um toque curtíssimo |
| `partida.vibrar` | vibração ao encostar num botão (0 desliga) |
| `tela.larguraMaxima`, `tela.lados` | até onde a partida se alarga; laterais borradas dos menus |
| `camera` | parte livre da tela, entre a alavanca (`margemEsquerda`) e os botões (`margemDireita`): o tanque e o chefe ou inimigo mais perto ficam nela. `piso` e `descer`: quanto a tela desce para os botões de baixo não taparem quem está no fundo de um vale (v0.41.0) |
| `hud` | letras e barras da partida no celular |
| `ui`, `garagem` | o que muda nos menus (entra por cima de `data/ui.js` e `data/garagem.js`) |

Os textos que falam de botões têm versão de toque em `data/textos.js`: `toque` (frases inteiras) e `toqueTroca` (troca LB por Poder 1, e assim por diante).

**Quem decide se é toque** é `src/engine/toque.js`: liga quando o dedo é o ponteiro principal do aparelho ou depois do primeiro toque real. No Xbox,
nunca. Com um controle ligado, os botões somem.

**Controle desligado no meio da partida (v0.41.0)**: ela pausa e avisa, no celular, no PC e no Xbox. Com dois controles, diz qual jogador caiu.
Religar volta para a pausa. Sem religar: pelo toque (celular), pelo teclado (PC), com o outro controle, ou sem o Jogador 2 (o drone voa
sozinho). Textos em `data/textos.js`, `controleCaiu`; tamanho do quadro em `data/ui.js`; a regra em `src/game/controle-caiu.js`.

**Ícones do aplicativo**: `python ferramentas/icones.py` refaz os quatro a partir do logo. Nome e cores ficam em `manifesto.webmanifest`.

**Primeira carga**: antes do título só baixam o código, a pintura do título e o logo do tamanho da tela (a oficina do robô e o teste de
desempenho vêm logo depois, v0.41.0). Depois vêm as imagens da entrada, do menu e do mapa, e por último o
resto. Quem aperta antes da hora vê "Carregando… 40%" até a tela estar completa. Em `data/ajustes.js`, bloco `preparo`: `aviso` (segundos até o texto
aparecer) e `esperaImagens` (limite; passou disso, abre assim mesmo). A lista de cada tela fica em `src/game/espera.js`.

## Diamantes

Cada inimigo (`data/veiculos/`), torre (`data/torres/`) e chefe (`data/chefes/`) tem um campo `diamantes`
(multiplicado pela fase, veja a seção anterior); a fase tem `recompensa.diamantes`, pago só ao vencer. Os diamantes ganhos numa partida são guardados mesmo se os
jogadores perderem ou voltarem ao menu. Eles são gastos na **garagem** (tanques e melhorias; veja
"Como criar um tanque novo para a garagem").

## Progresso salvo

O jogo guarda no navegador (`localStorage`, chave `tanqueCoop.progresso`): fases concluídas, recorde e
estrelas de cada fase, diamantes, dicas já vistas, volumes e a garagem (tanques comprados, tanque escolhido,
níveis das melhorias de cada tanque e do drone). Saves antigos (v0.5) são convertidos sozinhos, sem perder nada. Se o navegador não deixar salvar, o jogo
funciona normalmente e mostra "Progresso não será salvo". "Apagar progresso", em Opções > Jogo (com
confirmação dupla), zera tudo menos os volumes (inclusive a garagem: volta só o tanque inicial). Estrelas: `data/ajustes.js`, bloco `progresso`. v0.14.0 (versão 9 do save): cada fase guarda os critérios
já conseguidos (`metas`) e as fases bônus guardam partidas, recorde e vezes que a base aguentou; saves
antigos viram critérios sem perder estrela (1 = vencer; 2 = vencer + vida; 3 = as três).
v0.38.0 (versão 11 do save): guarda as armas compradas, o nível de cada uma e a escolhida em cada tanque. O nível de dano que o Tatu já
tinha vira o nível do canhão dele; arma que não existe mais volta ao canhão sem derrubar o resto.
v0.39.0 (versão 12 do save): guarda o visual do robô (`robo.visual`) e o que foi comprado (`robo.comprados`). Save antigo ganha o robô marfim
com antena; campo estragado ou opção que não existe mais volta ao padrão sozinho, sem mexer no resto.

## Como mudar ou criar um som

Todo som do jogo é **gerado por código** enquanto o jogo roda. Não existem arquivos de áudio. Os números
ficam em três fichas:

| Arquivo | O que tem |
|---|---|
| `data/audio/efeitos.js` | cada efeito sonoro (tiro, explosão, escudo, motor, sons de menu...) |
| `data/audio/musica.js` | as músicas, uma **faixa** por ambiente (menu e cada fase): andamento, tom, instrumentos, partes e o volume de cada parte em cada situação |
| `data/audio/volumes.js` | volumes padrão do menu, limite de sons simultâneos, limitador e sons da interface |

### Mudar um som que já existe

Abra `data/audio/efeitos.js` e procure o id (ex.: `canhao_pesado`). Mudanças fáceis:

- **Mais alto ou mais baixo:** `volume` do efeito (0 a 1).
- **Mais grave ou mais agudo:** `freq` e `freqFinal` das camadas (em Hz; o dobro = uma oitava acima).
- **Mais curto ou mais longo:** `duracao` das camadas (segundos).
- **Mais abafado:** baixe `freq` do `filtro` `'lowpass'`.
- **Toca demais (cansa o ouvido):** aumente `intervaloMinimo` (segundos entre repetições) ou baixe
  `maxSimultaneos`.
- **Cada repetição soar um pouco diferente:** `variacao: { tom: 1.5, volume: 0.2 }` (tom em semitons).

O começo de `data/audio/efeitos.js` explica todos os campos.

### Exemplo 4 — Um som novo de tiro: "canhao_trovao"

**1. Crie o efeito.** Em `data/audio/efeitos.js`, logo depois da linha `export default {`, acrescente:

```js
  canhao_trovao: {           // tiro mais grave e longo, com um estalo agudo no começo
    volume: 0.9, prioridade: 3, intervaloMinimo: 0.05, maxSimultaneos: 2,
    variacao: { tom: 1, volume: 0.1 },
    camadas: [
      // estalo: ruído curto e agudo
      { tipo: 'ruido', volume: 0.6, ataque: 0.001, duracao: 0.05, filtro: { tipo: 'highpass', freq: 3000 } },
      // corpo: ruído abafado que vai fechando
      { tipo: 'ruido', volume: 0.9, ataque: 0.003, duracao: 0.7, filtro: { tipo: 'lowpass', freq: 1200, freqFinal: 120, q: 1 } },
      // grave: tom que despenca de 90 Hz para 30 Hz
      { tipo: 'onda', onda: 'sine', freq: 90, freqFinal: 30, volume: 1, ataque: 0.003, duracao: 0.6 },
      // eco: um segundo estrondo mais fraco, 0,15 s depois
      { tipo: 'ruido', volume: 0.35, atraso: 0.15, ataque: 0.02, duracao: 0.5, filtro: { tipo: 'lowpass', freq: 500 } }
    ]
  },
```

**2. Use o som numa arma.** Em `data/armas/canhao-tatu.js`, troque a linha `sons`:

```js
  sons: { tiro: 'canhao_trovao', explosao: 'explosao' },
```

**3. Teste.** Salve, aperte **F5**, clique em "Ativar som" se aparecer, comece a partida e atire. Se o id
estiver escrito diferente nos dois arquivos, a tela vermelha mostra:
`arma "canhao-tatu", sons.tiro: o som "canhao_trovao" não existe em data/audio/efeitos.js`.

Onde as fichas apontam para sons:

- **arma:** `sons: { tiro, explosao }`;
- **veículo:** `sons: { motor, dano, destruido, desvirar }`. O `motor` precisa ser um som **contínuo**
  (`continuo: true`, como o `motor_tanque`); os outros não podem ser;
- **drone:** cada habilidade tem `sons: { liga, desliga }`;
- **interface** (lobby, começar, onda completa, vitória, fim de jogo, menu): `sonsInterface` em
  `data/audio/volumes.js`.

Apague uma linha de `sons` para deixar aquela ação em silêncio.

### Mudar a música

`data/audio/musica.js` tem uma **faixa** por ambiente, em `faixas`:

| faixa | onde toca | clima |
|---|---|---|
| `menu` | entrada, menu, mapa de fases, opções (e a futura garagem) | ré maior, 96 bpm, dedilhado e flauta |
| `campos` | Fase 1, Campos Ondulados (e o modo sem fim) | sol maior, 132 bpm, alegre e rural |
| `canion` | Fase 2, Cânion Dourado | lá menor harmônico, 108 bpm, faroeste |
| `picos` | Fase 3, Picos Gelados | ré menor, 96 bpm, fria e épica |

A faixa do menu continua tocando ao trocar de tela (não recomeça). Ao entrar numa fase, ela desce e a
faixa da fase sobe (`troca.tempo` segundos); ao voltar ao menu, o contrário. A ficha da fase escolhe a
faixa no campo `musica`. `comum` tem o que vale para todas (transições, agendamento e os instrumentos);
uma faixa pode trocar qualquer um desses e criar instrumentos próprios no bloco `instrumentos` dela.

Dentro de uma faixa:

- **Mais rápida ou mais lenta:** `bpm`.
- **Outro tom:** `tonica` (57 = lá; cada +1 sobe meio tom). **Alegre ou sombria:** `escala`
  (`[0, 2, 4, 5, 7, 9, 11]` = maior; `[0, 2, 3, 5, 7, 8, 10]` = menor).
- **Outros acordes:** `progressao` (um grau da escala por compasso).
- **Ritmo de uma parte:** o `padrao` da camada, com 16 caracteres por compasso (ou 32 para dois): `X` nota
  forte, `x` nota fraca, `.` silêncio. Ex.: bumbo em todo tempo = `'X...X...X...X...'`.
- **O que toca em cada situação:** `niveis`. O jogo escolhe `calmo` (menus e entre ondas), `combate`
  (onda em andamento), `tenso` (última onda ou vida baixa), `chefe`, `pausa` e `fim`. Cada nível dá um volume
  (0 a 1) para cada camada; camada fora da lista fica muda. `filtro` deixa a música mais abafada (número
  baixo) ou mais aberta (alto). A faixa do menu só precisa de `calmo`; as das fases, de todos.
- **Transições:** `transicao.tempo` (segundos para uma parte entrar ou sair) e `tempoMinimoNivel`.
- **Limite:** até 22 vozes de música ao mesmo tempo (`maxVozesMusica` em `volumes.js`). Cada camada de
  instrumento é uma voz e um acorde de 3 notas usa 3. Notas além do limite são puladas.

### Exemplo 12 — Uma faixa nova para a Fase 2 (testado e desfeito)

Testado (a Fase 2 começou com a faixa nova e o registro do áudio mostrou `deserto2/calmo`, depois
`deserto2/combate`) e desfeito. **1.** Em `data/audio/musica.js`, dentro de `faixas`, acrescente:

```js
    deserto2: {
      bpm: 90,
      tonica: 52,                         // mi 3
      escala: [0, 1, 4, 5, 7, 8, 10],     // frígio dominante (sabor árabe/deserto)
      progressao: [0, 1, 0, 6],
      camadas: {
        pad:    { instrumento: 'pad',    padrao: 'X...............', acorde: true, passos: 16 },
        baixo:  { instrumento: 'baixo',  padrao: 'X..x..X.X..x..x.', notas: [0, 0, 2, 0], oitava: -1, passos: 1 },
        corda:  { instrumento: 'violao', padrao: 'x.xxX.x.x.xxX.x.', notas: [0, 1, 2, 3, 2, 1] },
        tambor: { instrumento: 'tambor', padrao: 'X.....X.X.......' },
        caixa:  { instrumento: 'caixa',  padrao: '....X.......X...' }
      },
      niveis: {
        calmo:   { filtro: 2500, volumes: { pad: 0.6, corda: 0.4 } },
        combate: { filtro: 9000, volumes: { pad: 0.3, baixo: 0.8, corda: 0.5, tambor: 0.9, caixa: 0.6 } },
        tenso:   { filtro: 12000, volumes: { pad: 0.3, baixo: 0.85, corda: 0.55, tambor: 1, caixa: 0.7 } },
        chefe:   { filtro: 14000, volumes: { baixo: 0.9, corda: 0.6, tambor: 1, caixa: 0.8 } },
        pausa:   { filtro: 800, imediato: true, volumes: { pad: 0.5 } },
        fim:     { filtro: 1200, imediato: true, volumes: { pad: 0.35 } }
      }
    },
```

**2.** Em `data/fases/fase-2.js`, troque `musica: 'canion'` por `musica: 'deserto2'`.

Se a faixa não existir ou faltar um nível, a tela vermelha diz qual (ex.: `fase "fase-2": a faixa
"deserto2" não existe em data/audio/musica.js`).

### Volumes

- O jogador muda os volumes no **menu de pausa** (botão Menu): **Volume da música** e **Volume dos efeitos**,
  de 0 a 10 com ◀ ▶; **A** liga/desliga. Em **Opções** (menu principal) também há o **Volume das vozes**
  (falas da história). A escolha fica salva no navegador.
- Os valores da primeira vez ficam em `data/audio/volumes.js` (`musica`, `efeitos`, `vozes`). O bloco `falas`
  do mesmo arquivo diz quanto a música baixa enquanto alguém fala (`abafarMusica`) e a velocidade.
- **Som picotando ou jogo pesado no Xbox One:** baixe `maxVozes` e `maxVozesMusica` em `volumes.js`, ou
  aumente o `intervaloMinimo` dos efeitos que tocam muito (`metralhadora_leve`, `impacto_bala`).

### Som não sai

**Testar som** (na tela de ativação, depois de ativar, e em Opções > Som) refaz o áudio e toca um efeito e uma fala
curta. Se o navegador recusar, o botão diz "Som bloqueado — aperte de novo". Fala, quanto dela toca e tempos:
`data/audio/volumes.js`, bloco `teste`.

O navegador só deixa tocar som depois de um **clique** ou **tecla**. No Xbox, clique em **"Ativar som"** na
tela de ativação (com a setinha, ainda no modo navegação). Se o som continuar bloqueado, o jogo mostra
"🔇 Som desativado" no canto e tenta de novo a cada botão apertado. Se o jogo diz que o som está ligado e nada
sai, use **Opções > Som > Religar som**: cada vez tenta o próximo caminho de
`saidas`, em `data/audio/volumes.js`, e o escolhido fica salvo. A página `teste-controle.html` mostra o
estado do som e o que conseguiu liberá-lo.

### Sons profissionais: escuta e candidatos (v0.17.0)

Para cada evento de som há de 3 a 8 candidatos tirados de bibliotecas profissionais (Kenney, Sonniss, Pixabay) e uma
página para você ouvir e escolher. Desde a v0.18.0 os escolhidos tocam no jogo (veja "Pôr no jogo" logo abaixo);
o que não tem escolha continua com o som sintetizado.

**Ouvir e escolher (passo a passo):**
1. Dê dois cliques em `ferramentas\escuta.bat` (ou rode `python ferramentas/sons/sons.py servir` na pasta do
   projeto e abra `http://127.0.0.1:8140/ferramentas/escuta.html` no Edge). Deixe a janela preta aberta.
2. Clique uma vez na página: o navegador só libera o som depois de um clique.
3. À esquerda, escolha a categoria (Tiros, Explosões...). Cada cartão é um evento do jogo:
   **Hoje** = o som sintetizado de agora; **1, 2, 3...** = os candidatos.
   ▶ ouve, 🎯 toca "em contexto" (ex.: 3 tiros seguidos variando ±2 semitons e ±1,5 dB, como no jogo; motor
   acelerando e parando), ✔ escolhe. Na música, ↻ toca a **emenda do laço** (5 s antes do fim, voltando ao ponto
   de laço). Se nenhum servir, aperte **Nenhum serve**; a nota é opcional.
4. Com o controle: direcional move, **A** ouve, **X** escolhe, **Y** em contexto, **B** ouve o de hoje,
   **LB/RB** trocam a categoria, **Start** salva, **View** para tudo. Teclado: setas, Enter, Espaço, C, H, N, Esc.
5. **Só eventos sem escolha** (caixinha no alto, F no teclado, L3 no controle) esconde o que já foi escolhido.
   Candidatos com o selo **NOVO** foram acrescentados depois (v0.17.1); a categoria mostra quantos eventos sem
   escolha têm candidatos novos.
6. As escolhas ficam guardadas no navegador a cada clique. **💾 Salvar no projeto** grava
   `sons/escolhas-audio.json` (é este arquivo que a parte 2 usa); **⬇ Baixar JSON** baixa uma cópia;
   **⬆ Carregar JSON** volta uma cópia. Ao abrir, a página lê `sons/escolhas-audio.json` e marca o que já foi
   escolhido (o que você marcou neste navegador e ainda não salvou continua valendo). Antes de gravar por cima, o
   servidor guarda o arquivo anterior em `sons/trabalho/escolhas-anteriores/`.

**Como os candidatos são feitos** (`ferramentas/sons/`):
- `sons.py catalogar` mede todas as bibliotecas (`sons/bibliotecas/`, fora do git) e grava o índice
  `sons/indice-bibliotecas.json` / `.tsv`: duração, taxa, loudness integrada (LUFS), pico, % de graves e de agudos e
  os trechos com som de cada arquivo. OGG e MP3 são decodificados antes pela página `ferramentas/sons/decodificar.html`
  (o Python padrão não lê esses formatos).
- `ferramentas/sons/candidatos.py` é a lista comentada: evento, categoria, onde toca, som de hoje e candidatos
  (arquivo, trecho, velocidade, camadas). Mude ali e rode `sons.py preparar` (ou `sons.py preparar <evento>`).
- **Acrescentar candidatos sem estragar as escolhas:** ponha os novos no bloco `NOVOS` do fim de `candidatos.py`
  (eles entram sempre no FIM da lista do evento) e rode `python ferramentas/sons/sons.py preparar --novos`. Só os
  novos são feitos; os que você já ouviu continuam com o mesmo número e o mesmo MP3. Nunca apague nem reordene
  candidatos: a escolha salva é o número.
- Nomes muito longos da Sonniss (mais de 260 letras no caminho) funcionam: os scripts usam o prefixo `\\?\` do Windows.
- O preparo corta o trecho, passa para mono 44 100 Hz (filtro antes de trocar a taxa), tira o silêncio, faz fade,
  faz laço sem estalo nos contínuos (motor, rotor, hélices: o fim é misturado no começo), acerta a loudness da
  categoria (interface −24 a −27 LUFS, tiros −18, explosões −15, chefão −14 a −16, música −18) sem passar de −1 dBFS
  de pico (um limitador corta de 3 a 8 dB dos picos, conforme a categoria; se ainda faltar, o som fica mais baixo e a página avisa) e
  converte para MP3 com o codificador do próprio Windows (efeitos 96 kbit/s mono; música 112 kbit/s estéreo).
- Música: procura um ponto de laço limpo (dois instantes que soam igual nos 6 s seguintes, acerto na amostra e 60 ms
  de mistura). Se não acha, faz um laço simples (o fim é misturado no começo) e a página avisa.
- `docs/LICENCAS-AUDIO.md` (licença e origem de cada arquivo) e `docs/EVENTOS-SOM.md` (todos os eventos) são refeitos
  a cada preparo.

### Pôr no jogo e trocar um som profissional (v0.18.0)

**Trocar um som (passo a passo):**
1. Abra a página de escuta (passo 1 acima), ache o evento, ouça e aperte ✔ no candidato que quer.
2. Aperte **💾 Salvar no projeto**.
3. Na pasta do projeto, rode:
   ```
   python ferramentas/sons/sons.py aplicar
   ```
   Ele lê `sons/escolhas-audio.json`, copia **só** os MP3 escolhidos para `assets/sons/` (os que saíram da escolha são
   apagados de lá), escreve `data/audio/arquivos.js` e a seção "No jogo" de `docs/LICENCAS-AUDIO.md`. No fim mostra
   quantos sons entraram, o tamanho e os avisos.
4. Abra o jogo (recarregue com Ctrl+F5) e ouça. Se ficou alto ou baixo, mude `ajusteArquivo` do som em
   `data/audio/mistura.js` (em dB: −3 = um pouco mais baixo, +3 = um pouco mais alto).
5. Para voltar ao som sintetizado de um evento: na página, escreva na nota **"mantenha o de hoje"** ou "mantém o original" (ou aperte
   **Nenhum serve**), salve e rode `aplicar` de novo.

**Regras do `aplicar`:**
- Entra no jogo: evento com escolha (✔). Fica sintetizado: evento sem escolha, com "Nenhum serve" ou com nota
  "mantenha o de hoje". Nada fica mudo: arquivo que não carregar toca o sintetizado e a partida segue (o console
  mostra um aviso).
- Músicas viram `assets/sons/musica-<faixa>.mp3`: menu, campos (Fase 1), canion (Fase 2), picos (Fase 3, a da neve),
  chefe (entra quando o chefão aparece, em qualquer fase) e vitoria (tela de resultado ao vencer, depois da vinheta).
- Evento de som que o jogo ainda não tem (ex.: passos do Titã) aparece como aviso: precisa de um gancho no código.

**A mistura** (`data/audio/mistura.js`, comentada): grupos com volume próprio (tiros, explosões, interface, avisos,
motores, música, falas); variação a cada disparo dos arquivos (tom ±2 semitons e volume ±1,5 dB; interface, avisos e
vinhetas sem variar o tom); limite de vozes total, por grupo e por evento, com prioridade (avisos e chefão nunca são
cortados por tiros; falas têm canal próprio); a música abaixa nas falas, na explosão gigante e na entrada do chefão e
volta suave; um limitador final segura o teto.

**Comparar com os sons antigos:** no laboratório, a chave **Sons antigos (sintetizados)** troca na hora, jogando.
`sonsNovos: false` na mistura desliga os arquivos de vez.

**Música no Xbox:** só a faixa do momento fica decodificada na memória (de 24 a 52 MB; na troca, as duas por 1,6 s);
a anterior é solta depois do cruzamento. A faixa do chefão é baixada (só os bytes) no começo da fase, para a troca
não esperar a rede.

---

## Outras mudanças comuns

- **Mais ou menos inimigos / ondas mais difíceis numa fase:** a lista `ondas` da ficha em `data/fases/`.
- **Modo sem fim:** `data/modos/sem-fim.js` usa as ondas de `data/modos/ondas.js` e, depois da última,
  continua para sempre repetindo-a cada vez mais forte (`crescimentoPorRepeticao`). O mapa dele fica em
  `data/index.js` (`partida.semFim`).
- **Tanque sempre na tela:** `data/ajustes.js`, bloco `camera.manterNaTela` (`margem`, `margemTopo`,
  `margemBase`, frações da tela). Em qualquer luta (chefe ou combate), se o enquadramento deixaria o tanque
  do jogador sair, a câmera é corrigida para ele ficar inteiro na tela; se tanque e chefe não cabem juntos,
  o chefe é que sai em parte.
- **Empurrão das explosões no tanque:** campo `empurraoMaximo` na ficha do veículo (m/s): a velocidade do
  casco muda no máximo isso por explosão, por mais forte que ela seja (Tatu 5, Jabuti 4, Lebre 5). Sem o
  campo, não há limite (inimigos voam à vontade).
- **Tremor de tela:** `data/ajustes.js`, bloco `camera.tremor`. `geral` multiplica todos os tremores
  (1 = forte como até a v0.6.0; 0 = desliga); `maximoPx` é o deslocamento da bomba gigante; `decaimento`
  diz quão rápido ele acaba; `limiteSoma` segura vários tremores somados (um evento sozinho maior, como a
  bomba gigante, passa disso). Cada explosão/habilidade tem seu `tremor` (0 a 1) na própria ficha; os
  eventos sem ficha (chegada e fúria do chefe) ficam em `eventos`.
- **Mira do drone:** `data/suportes/beija-flor.js`, bloco `mira`:
  - `velocidadeMaxima`: graus por segundo com o analógico todo empurrado;
  - `expoente`: curva do analógico (1 = linear; maior = mais fino no começo, rápido no fim);
  - `limiarAnalogico`: abaixo dessa inclinação (0 a 1) o analógico é ignorado (contra tremidas);
  - `aproximacao`: perto da direção apontada a mira desacelera (graus/s por grau que falta), para o tremor
    da mão não sacudir a mira; `0` desliga;
  - `suavidade`: quão rápido o drone acompanha a mira (maior = mais seco; menor = mais suave);
  - `assistencia: { forca, freio, puxarParado, cone, alcance }`: com o inimigo mais alinhado dentro do
    `cone` (graus) e do `alcance` (m), a mira gira `freio` mais devagar (0,2 = 20%) e é puxada de leve
    para ele (`forca`) só enquanto o jogador mexe no analógico (`puxarParado: true` puxa sempre). `forca: 0`
    e `freio: 0` desligam;
  - Com o analógico apontando, a ajuda escolhe o inimigo mais perto da direção apontada: com dois juntos, apontar
    para o segundo troca de alvo;
  - Opções > Jogo > **Sensibilidade da mira** (Baixa, Média, Alta) multiplica `velocidadeMaxima` e `aproximacao` na hora,
    sem mexer na ficha nem na assistência: `data/ajustes.js`, `sensibilidadeMira`; a de fábrica é `padroes.sensibilidade`,
    em `data/qualidade.js`;
  - `reticula: { distancia, raio, espessura, cor, corContorno }`: o alvo desenhado na frente do drone.
    Vem **desligado** (`reticula: null`); o exemplo para religar está comentado na ficha. A assistência
    de mira continua funcionando sem a retícula.
- **Interface (HUD):** `data/ajustes.js`, bloco `hud`:
  - `vidaBaixa`: fração da vida (0.3 = 30%) abaixo da qual a borda da tela pulsa em vermelho;
  - `vida`: `cores` da barra do tanque e da base por fração de vida (da maior para a menor, terminando em 0), `passagem`
    (quanto de vida leva a troca de cor), `rastroEspera` e `rastroEncolhe` (segundos do pedaço creme que acabou de sair)
    e `claraoEstagio` (segundos do brilho da barra do chefe ao mudar de estágio);
  - `barraChefe`: tamanho e `cores` da barra do chefão. A cor conta o estágio: a primeira é o começo, a última é o fim
    (chefe de dois estágios usa só essas duas). Não há mais riscos;
  - `vinheta: { cor, intensidade, pulsosPorSegundo }`: a borda vermelha (`intensidade: 0` desliga);
  - `barraTanque` / `barraInimigo`: tamanho e altura das barras de vida que flutuam sobre os veículos (a
    dos inimigos só aparece depois de levarem dano);
  - a energia e os ícones A/B/X do drone ficam só no canto superior direito (painel do Jogador 2);
  - `cores`: todas as cores da interface, inclusive `dano` (a piscada do veículo ao levar dano);
  - `mensagens`: a mensagem grande do centro ("ONDA 3", "ESPECIAL PRONTO (Y)"). Aparece uma por vez; as
    outras esperam numa fila de até `fila`. `linha` é a altura na tela (0 = topo, 1 = base); entre ondas
    ela desce para `linhaEntreOndas` (ou `linhaEntreOndasChefe`), abaixo de "Onda N completa!";
  - `prontoPiscando: { cor, velocidade, minimo }`: o anel amarelo que pisca nos botões de habilidade prontos.
- **Botão "Tela cheia":** é do próprio jogo (canto de baixo, à direita). Só aparece na tela de entrada e nos
  menus, e some sozinho quando a página já está em tela cheia (inclusive a tela cheia do navegador, como o
  botão Exibir do Edge no Xbox).
- **Tamanho do mapa:** `comprimento` na ficha do mapa. Os inimigos sempre surgem **à frente** do tanque;
  perto do fim do mapa eles surgem no último trecho antes da parede.
- **Habilidades do drone:** `data/suportes/beija-flor.js`, bloco `habilidades`. Custo, duração, recarga e o
  efeito (`danoRecebidoMult`, `danoCausadoMult`, `curaPorSegundo`). Para criar uma habilidade nova com outro
  nome, também é preciso dar um botão para ela em `data/controles.js` (`botoes`) e uma letra em `rotulos`.
- **Trocar botões:** `data/controles.js`. Os números dos botões aparecem na página `teste-controle.html`.
  Na tela de entrada, a ação `entrar` (botão A; teclas Enter para o Jogador 1 e U para o Jogador 2) ocupa
  um espaço de jogador; com o Jogador 1 dentro, `confirmar` (A/Enter) ou `pausa` (Menu; Esc/P) dele continua.
- **Textos dos menus:** `data/textos.js` (blocos `botoes`, `dicas`, `guia`, `opcoes`, `ativacao`). Botão tem 1 ou
  2 palavras; se precisar explicar mais, é trabalho para a Aurora (bloco `guia`) e não para o botão.
- **Jogo pesado no Xbox One:** em `data/ajustes.js`, baixe `escalaRender` para `0.75` e `limites.particulas`.
- **Textos da tela:** `data/textos.js` (inclusive a tela "Ative os controles do jogo" do Xbox).

## Se der errado

- **Tela vermelha com lista de erros:** leia a mensagem; ela diz o arquivo e o campo. Quase sempre é um
  `id` digitado diferente em dois lugares.
- **Tela preta, nada acontece:** provavelmente um erro de sintaxe (vírgula, aspas ou chave faltando). No
  computador, aperte **F12** e veja a aba "Console": ela aponta o arquivo e a linha. No Xbox, o próprio jogo
  mostra o erro numa faixa vermelha embaixo da tela. Erro repetido aparece uma vez só, com "(2x)".
  Erro de extensão do navegador (carteira, tradutor) não aparece: fica só no console (v0.55.0).
- **Desfazer:** se o projeto está no Git, `git checkout -- data/` volta as fichas ao último commit.
