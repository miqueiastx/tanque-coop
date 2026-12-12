# Como personalizar o Tanque Coop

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
| `data/armas/` | armas e projéteis |
| `data/mapas/` | mapas (relevo e cores) |
| `data/modos/` | modos de jogo (hoje: "ondas") |
| `data/index.js` | registro de todas as fichas + qual tanque/drone/mapa/modo a partida usa |
| `data/controles.js` | qual botão/tecla faz cada coisa |
| `data/ajustes.js` | câmera, desempenho, física geral |
| `data/textos.js` | todos os textos mostrados na tela |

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
  desvirar: { anguloLimite: 75, tempoConfirmar: 1, tempoSegurar: 1, tempoAutomatico: 3,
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
  subidas. É bem sensível: o Tatu usa `{ x: -0.25, y: 0.2 }`; com `y: 0.3` ele já capota sozinho.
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
  (só no tanque do jogador; sem o bloco, não desenha).
- **desvirar** — quando o veículo conta como capotado e como ele volta:
  - `anguloLimite`: inclinação (graus) a partir da qual está capotado (75 = quase de lado);
  - `tempoConfirmar`: segundos seguidos capotado até aparecer "Segure Y para desvirar" (evita avisos em
    sacudidas rápidas);
  - `tempoSegurar`: segundos segurando Y para desvirar (a barra de progresso enche nesse tempo);
  - `tempoAutomatico`: segundos depois do aviso até desvirar sozinho;
  - `penalidadeVida`: vida perdida ao desvirar; `alturaReposicao`: altura (m) em que ele é recolocado.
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
    morrosFundo: '#e8b27a',
    chao: '#d9a35b',
    chaoBorda: '#f3cf8a',
    larguraBorda: 0.3
  },

  fundo: { amplitude: 8, comprimentoOnda: 60, altura: 5, paralaxe: 0.4 }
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

Sobre o relevo: o chão é a **soma das camadas**. `amplitude` é a altura dos morros daquela camada e
`comprimentoOnda` é a largura de cada morro. Poucas camadas grandes = colinas suaves; camadas pequenas e
curtas = chão esburacado (mais difícil de dirigir).

---

## Outras mudanças comuns

- **Mais ou menos inimigos / ondas mais difíceis:** `data/modos/ondas.js`. Cada onda é uma linha com a lista
  de inimigos. Depois da última onda aparece **VITÓRIA!**. Com `modoSemFim: true` o jogo continua para
  sempre repetindo a última onda, cada vez mais forte (`crescimentoPorRepeticao`).
- **Mira do drone:** `data/suportes/beija-flor.js`, bloco `mira`:
  - `velocidadeMaxima`: graus por segundo com o analógico todo empurrado;
  - `expoente`: curva do analógico (1 = linear; maior = mais fino no começo, rápido no fim);
  - `limiarAnalogico`: abaixo dessa inclinação (0 a 1) o analógico é ignorado (contra tremidas);
  - `suavidade`: quão rápido o drone acompanha a mira (maior = mais seco; menor = mais suave);
  - `assistencia: { forca, cone, alcance }`: puxa a mira de leve para o inimigo mais alinhado dentro do
    `cone` (graus) e do `alcance` (m). `forca: 0` desliga;
  - `reticula: { distancia, raio, espessura, cor, corContorno }`: o alvo desenhado na frente do drone.
- **Interface (HUD):** `data/ajustes.js`, bloco `hud`:
  - `vidaBaixa`: fração da vida (0.3 = 30%) abaixo da qual a barra fica vermelha e a borda da tela pulsa;
  - `vinheta: { cor, intensidade, pulsosPorSegundo }`: a borda vermelha (`intensidade: 0` desliga);
  - `barraTanque` / `barraInimigo`: tamanho e altura das barras de vida que flutuam sobre os veículos (a
    dos inimigos só aparece depois de levarem dano);
  - `painelDrone`: energia e ícones A/B/X que acompanham o drone;
  - `cores`: todas as cores da interface, inclusive `dano` (a piscada do veículo ao levar dano).
- **Tamanho do mapa:** `comprimento` na ficha do mapa. Os inimigos sempre surgem **à frente** do tanque;
  perto do fim do mapa eles surgem no último trecho antes da parede.
- **Habilidades do drone:** `data/suportes/beija-flor.js`, bloco `habilidades`. Custo, duração, recarga e o
  efeito (`danoRecebidoMult`, `danoCausadoMult`, `curaPorSegundo`). Para criar uma habilidade nova com outro
  nome, também é preciso dar um botão para ela em `data/controles.js` (`botoes`) e uma letra em `rotulos`.
- **Trocar botões:** `data/controles.js`. Os números dos botões aparecem na página `teste-controle.html`.
- **Jogo pesado no Xbox One:** em `data/ajustes.js`, baixe `escalaRender` para `0.75` e `limites.particulas`.
- **Textos da tela:** `data/textos.js` (inclusive a tela "Ative os controles do jogo" do Xbox).

## Se der errado

- **Tela vermelha com lista de erros:** leia a mensagem; ela diz o arquivo e o campo. Quase sempre é um
  `id` digitado diferente em dois lugares.
- **Tela preta, nada acontece:** provavelmente um erro de sintaxe (vírgula, aspas ou chave faltando). No
  computador, aperte **F12** e veja a aba "Console": ela aponta o arquivo e a linha. No Xbox, o próprio jogo
  mostra o erro numa faixa vermelha embaixo da tela.
- **Desfazer:** se o projeto está no Git, `git checkout -- data/` volta as fichas ao último commit.
