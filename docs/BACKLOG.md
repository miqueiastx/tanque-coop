# BACKLOG — Steel Fauna

Lista de tudo que foi combinado e ainda não terminou (e o que já foi conferido como feito).
**Regra: todo pacote atualiza este arquivo no último commit.**

Status: **pendente**, **em andamento** ou **feito**.
"Combinado em" = versão em que o item entrou na conversa; "—" quando o registro não permite dizer.
A coluna "Conferido" diz o que foi visto no código, nos docs ou no histórico do git.

Última conferência: v0.8.3 (publicada).

---

## Em andamento

Nada em andamento no código. A v0.8.3 está pronta e publicada; falta só o teste no Xbox real (seção "Testes pendentes no Xbox").

---|---|---|---|
| Desempenho no Xbox (v0.8.3): atlas de peças, modo laboratório, HUD por regiões, menos alocações, taxa 30 estável | **em andamento** | v0.8.3 | Commits `05d163b`, `6f982c5`, `bc08610` e `5d359d7` já feitos. Falta fechar as medições antes/depois, jogar as 3 fases, publicar e relatar. Roteiro das fotos: `docs/TESTE-XBOX.md`. O Xbox real ainda não foi testado. |

---

## Próximo pacote: MENUS

| Item | Status | Combinado em | Conferido |
|---|---|---|---|
| Tela de título com ilustração principal (`imagens/historia/titulo`) e logotipo desenhado por código | **pendente** | — | A ilustração não existe em `imagens/historia/`. A tela de entrada atual só escreve o título em texto (`telas.js`). |
| Redesenho de menu principal, mapa de fases, opções, pausa, resultado e tela de entrada no mesmo padrão | **pendente** | — | Todas as telas existem, no estilo atual; nenhuma foi redesenhada para um padrão único. |
| Vitrine da garagem com ilustrações (`imagens/garagem/vitrine-*.jpeg`) | **pendente** | — | Só existe `imagens/garagem/hangar.jpeg`. A garagem tem uma "vitrine" desenhada por código (`garagem.js`), sem as ilustrações. |
| Aurora como guia nos menus (dicas e falas curtas) | **pendente** | — | Aurora existe só na história (retrato e falas). Nenhum menu usa. |

---

## Imagens pendentes (o usuário gera no Nano Banana)

| Item | Status | Conferido |
|---|---|---|
| `vitoria-colosso`, `vitoria-fortaleza`, `vitoria-mamute` (versões com Tatu + drone) | **pendente** | Já existem arquivos com esses nomes em `imagens/historia/` e em `assets/historia/`. Não dá para saber pelo código se são as versões novas com Tatu + drone; confirmar com o usuário. |
| `abertura-04` (drone voando) | **pendente** | Mesma situação: o arquivo existe, falta confirmar se é a versão com o drone voando. |
| `titulo` | **pendente** | Não existe. |
| `vitrine-tatu`, `vitrine-jabuti`, `vitrine-lebre`, `vitrine-drone` | **pendente** | Não existem. |
| Referência do bombardeiro e dos jatos | **feito** | `imagens/referencias/bombardeiro.jpeg` e `jatos.jpeg` existem e as aeronaves foram redesenhadas a partir delas (v0.8.2, commit `7c63e40`). |
| Referências dos novos drones e do Titã | **feito** (só a imagem) | `drone-coruja.jpeg`, `drone-abelha.jpeg` e `robo-tita.jpeg` já estão em `imagens/referencias/`; o jogo ainda não usa. |

---

## Conteúdo combinado

| Item | Status | Combinado em | Conferido |
|---|---|---|---|
| Drones compráveis **Coruja** (atirador) e **Abelha** (curandeira), com melhorias próprias | **pendente** | — | Só as imagens de referência existem. Não há ficha em `data/` nem código. Hoje só há o Beija-Flor. |
| **Robô Titã**: mísseis (~60% de acerto), soco-foguete, salto com jato, chuva de mísseis, ~4000 diamantes | **pendente** | — | Só a imagem de referência existe. Veículos atuais: Tatu, Jabuti, Lebre (e fichas de teste Besouro e Rinoceronte). |
| **Destruição** (ideia do Isaque): peças voando ao destruir tanques, crateras e rachaduras no chão, casas desabando, árvores caindo | **pendente** | — | Preparado, não feito: as versões destruídas das casas e cabanas estão processadas e sem uso; `arte-veiculo.js` tem `pecasDoVeiculo()` marcada como "etapa de destruição (futura)"; `cenario.js` tem o gancho de terreno destrutível. Nada disso aparece no jogo. |
| **Voz própria por personagem** (regerar as falas mantendo os nomes) | **pendente** | v0.8.0 (falas da história) | Há falas de narrador, Vórtex e Aurora em `assets/falas/` (MP3 e AAC). A regeração com vozes próprias não foi feita. |
| **Mais fases** e continuação da história; mapa de fases como mapa dos países a recuperar | **pendente** | — | Existem 3 fases (campos, cânion, neve) e um mapa de fases com caminho. Não há fase 4 nem mapa de países. |

---

## Testes pendentes no Xbox

| Item | Status | Conferido |
|---|---|---|
| Salvamento: o progresso sobrevive a fechar o Edge? | **pendente** | A página `teste-controle.html` (seção Salvamento) já existe; o resultado no Xbox não foi registrado. |
| Desempenho depois da v0.8.3, com o medidor e o modo laboratório | **pendente** | A v0.8.3 já está no ar. Roteiro: `docs/TESTE-XBOX.md` (8 fotos). Se o laboratório mostrar que o limite é a TV/navegador e não a pintura, usar "Taxa de quadros: 30 estável". |

---

## Problemas conhecidos (dos relatórios)

Nenhum dos itens abaixo tem correção no histórico do git; todos seguem **pendentes**.
Não foram reproduzidos de novo agora, só procurados no código e nos commits.

| Problema | Status | Conferido |
|---|---|---|
| Nitro usado em ré luta contra a ré | **pendente** | Há o commit `3a74e08` (nitro segue o analógico); nada trata a ré. |
| Mísseis do helicóptero sem alvo explodem no chão | **pendente** | Sem correção encontrada. |
| Capotagem ao inverter a direção em velocidade máxima | **pendente** | A física voltou aos valores da v0.1 por capotar demais (`8edf175`), mas esse caso não foi tratado. |
| Inimigos a mais de ~30 m fora da tela | **pendente** | Sem correção encontrada. |
| Torres sem corpo físico (veículos atravessam) | **pendente** | `torre.js` ainda guarda `chassi = true` só como marcador, sem corpo no mundo físico. |
| Presas do Mamute não levam tiro | **pendente** | Sem correção encontrada. |
| Torrinhas da Fortaleza saem para a direita | **pendente** | `data/chefes/partes/fortaleza.js` ainda tem `direcao: [1, 0]` nos dois nichos. |
| "ONDA 5" pisca antes do aviso do chefe | **pendente** | Sem correção encontrada. |
| Dificuldade única para dupla e solo (solo vence menos) | **pendente** | Existe o modo solo (`d78a461`), sem ajuste próprio de dificuldade. |
| Pausa sozinha, observada uma vez em teste | **pendente** | Há pausa ao trocar de aba (`visibilitychange`); a causa da pausa observada não foi achada. |
| Emenda suave no fundo do cânion | **pendente** | Só há prova de emenda em `capturas/`; sem correção. |
| Pedacinhos de pingente no recorte do Mamute | **pendente** | Sem correção encontrada. |

---

## Antes de vender

| Item | Status | Conferido |
|---|---|---|
| Trocar o nome (War Machine é personagem da Marvel e já existe jogo de tanque "War Machines") | **pendente** | O nome ainda é "War Machine" no título e nos textos. |
| Tornar o repositório privado e tirar a versão pública do GitHub Pages | **pendente** | O repositório `miqueiastx/tanque-coop` está publicado no Pages. Ações do usuário na conta do GitHub. |
| Declarar o uso de IA generativa (imagens e vozes) nas lojas; verificar os termos de uso comercial do Google para o Nano Banana e o AI Studio | **pendente** | — |
| Versão empacotada para loja (PC primeiro; Xbox via ID@Xbox depois), sem a ativação manual de controle do Edge | **pendente** | Hoje roda só no navegador, com a tela de ativação de controle. |

---

## Feito recentemente (para não se perder)

- v0.8.3: desempenho no Xbox — atlas único de peças, partículas e brilhos; HUD do topo em regiões; cenário sem pintar o que fica escondido; menos lixo de memória (de ~5 para ~3 MB/s); modo laboratório (RB+View / F9); medidor com JS dividido e resolução real; opção Taxa de quadros 60 / 30 estável; falha de abertura do jogo agora aparece na tela. Falta confirmar no Xbox real.
- v0.8.2: medidor de desempenho na tela e perfis de qualidade alta/leve (automático no Xbox).
- v0.8.1: chefes Colosso, Fortaleza e Mamute desenhados a partir das imagens do usuário.
- v0.8.0: história (abertura, vitórias, falas) e apresentação dos chefões.
