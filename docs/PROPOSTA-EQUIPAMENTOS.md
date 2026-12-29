# Proposta: equipamentos na garagem (v0.11.0)

**Encerrada na v0.49.0:** a tela Equipar saiu; cada veículo usa os poderes de fábrica. O texto abaixo é só histórico.

**Feito na v0.11.0 (parte 1), na v0.11.2 (ativos novos), na v0.12.0 (drones Coruja e Abelha) e na v0.13.0 (Robô Titã).** Esta proposta foi escrita antes; os **números
finais**, depois dos testes com bots, estão logo abaixo (seções 0 e 0b) e valem sobre os das seções 3 e 4.
O Espantalho continua no BACKLOG. As fichas em `data/equipamentos/` mandam.

## 0e. Economia nova (v0.14.0)

**Vale sobre a seção 4 e a tabela "Economia e Poder".** Os preços não mudaram; só os prêmios.

Medido com bots (Tatu + Beija-flor, 24 partidas, v0.14.0 antes do ajuste): diamantes ganhos **dentro** da
partida, sem o prêmio, eram ~168 na fase 1, ~270 na fase 2 e ~330 na fase 3 (~255 quando perde). Partidas de
3 a 4 minutos.

| Por partida | Antes (1ª vitória / repetida) | Agora (1ª vitória / repetida) |
|---|---|---|
| Fase 1 | 318 / 213 | ~900 / ~700 |
| Fase 2 | 520 / 345 | ~2000 / ~1600 |
| Fase 3 | 630 / 420 (derrota ~255) | ~3550 / ~2850 (derrota ~1650) |
| Defenda a Base (Campos / Cânion / Neve) | — | ~1100 / ~1300 a 2300 / ~1700 a 3400 (90 s) |

O que mudou, nas fichas:

- prêmio da 1ª vitória (`recompensa.diamantes`): 150/250/300 → **400/800/1400**;
- vitória repetida (`progresso.bonusRepetido`): 30% → **50%**;
- diamantes de cada inimigo, torre, chefe e objeto na fase (`recompensa.inimigos`): ×1 → **×3 / ×4,5 / ×6,5**;
- modo sem fim (`progresso.inimigosSemFim`): **×3**.

Quanto custa tudo, somando as fichas: veículos 12.200 (Jabuti 1500, Lebre 2500, Coruja 2000, Abelha 2200,
Titã 4000); melhorias de todos os veículos e drones 73.750; peças 14.200; bolinhas das peças 50.100; encaixes
extras 2.200. **Tudo no máximo ≈ 152.450** (a conta antiga de "~130 partidas" era da v0.11, antes do Titã, dos
drones novos e das bolinhas).

Partidas até comprar (simulação: fases 1, 2, duas derrotas e a vitória na 3, depois repetindo a fase 3 e o
bônus de 3 estrelas que dá mais):

| Compra | Antes | Agora |
|---|---|---|
| 1º módulo (400) | 2 | 1 |
| Jabuti (1500) | 5 | 2 |
| Coruja (2000) | 6 | 2 |
| Abelha (2200) | 7 | 2 |
| Lebre (2500) | 7 | 2 |
| Titã (4000) | 12 | 3 |
| Tudo no máximo (152.450) | ~365 | **~70** |

A fase 3 não ficou mais fácil: só paga mais. Bots da v0.14.0 sem melhorias (perfil "zero", 4 veículos × 3
drones) venceram 2 de 12, como na v0.13.1; com melhorias médias e no máximo, 4/4 e 8/8. O bônus rende mais por minuto que uma fase normal, mas só abre
com as 3 estrelas da fase, e a fase normal ainda paga o prêmio da 1ª vitória e libera a próxima.

## 0d. Robô Titã (v0.13.0)

Números finais, depois dos bots. As fichas mandam: `data/veiculos/tita.js`, `data/armas/missil-tita.js`,
`data/armas/missil-chuva-tita.js` e, para as peças, `data/equipamentos/tanque-ativos.js`.

| | Titã | Tatu (referência) |
|---|---|---|
| Preço | 4000 💎 | já vem |
| Vida | 950 | 300 |
| Motor (velocidade / força) | 14 / 120 (v0.13.1: 11,2 / 150, roda 25% maior, mesma velocidade): o mais lento, mas sobe rampas de 50° (20–21 m no teste) onde os tanques param | 22 / 35 |
| Arma (RT) | míssil do ombro: 56 de dano, raio 2,3 m, a cada 0,8 s; **6 de cada 10 perseguem o alvo** (cone 28°, até 42 m), os outros erram de propósito | bala de canhão |
| Y — Chuva de Mísseis | carga 560; 14 mísseis (55 de dano cada) caem de 4 a 26 m à frente, 8 deles atrás de alvos; **metade do dano no chefe** e a carga enche devagar na luta do chefe (peso 0,06) | — |
| LB / RB | Soco-Foguete / Pulo a Jato | Foguetes / Nitro |
| Poder na garagem (sem melhorias) | 106 | 100 |

Peças ativas novas (vêm com o Titã; servem em qualquer tanque, como as outras — o desconto vale para quem
já tem a peça):

| Peça | Preço | Recarga | O que faz |
|---|---|---|---|
| **Soco-Foguete** | 900 | 6 s | o punho voa reto até 10 m (11 no nível 5), acerta 85 de dano (até 105), empurra forte e volta; no chefe, metade. Num tanque, sai da boca do cano |
| **Pulo a Jato** | 800 | 7 s | salto de ~6 m (até 7,5) com jato; o analógico guia no ar; ao pousar, impacto pequeno (25 de dano, raio 3,2 m). Não passa do teto da fase nem sai da tela |

**Bots (fase 3, dupla; tempo de vitória contra o Mamute, mediana em segundos):**

| Caso | Titã | Limite / referência |
|---|---|---|
| Tudo no máximo, Pólvora+Dedo / Bico+Reloginho — Beija-flor | 53 | ≥ 37,8 (Tatu 39) |
| idem — Coruja | 42,5 | Tatu 39,5 |
| idem — Abelha | 69,5 | Tatu 64,5 |
| Vitórias no máximo | 6/6 (mais 9/9 na rodada anterior, com motor 95) | |
| **Sem melhorias nem peças** (Poder 106): vitórias | 3/12 (perde quase sempre nas ondas 4 a 6) | Tatu 2/12 |
| "Médio + Pólvora 2 + Casca 2" (Poder 142): vitórias / tempo | 6/6, 70 s | Tatu 3/3 (59 s), Jabuti 2/3, Lebre 2/3 (Poder 136–140) |
| Verificação: 3 fases × solo e dupla × 3 drones ("razoável" + Pólvora 2 + Casca 2) | 18/18, nenhum erro | |
| Tatu com Soco-Foguete + Pulo a Jato (fase 2, médio) | 2/2, nenhum erro | |

Como os números chegaram aqui: a primeira versão (vida 720, míssil 44) **perdia sempre** a fase 3 no
"médio" (0/3). Os bots mostraram por quê: o Titã é um alvo grande e alto, levava tiros diretos (32 de dano
por acerto, contra 17,6 no Tatu) e causava menos dano (27/s × 33/s). Ficou com vida 950, cabeça menor como
alvo (raio 0,6) e míssil 56 a cada 0,8 s. No máximo ele é **mais lento que o Tatu** contra o chefe — de
propósito: é o veículo de aguentar pancada, não de derreter chefes. A Chuva, na primeira versão, caía de
3 a 19 m à frente e contra o Mamute (que fica a ~25 m) acertava só a neve; agora vai até 26 m.

### v0.13.1 — Titã 25% maior

O Titã ficou do tamanho de um tanque grande; agora é 25% maior (desenho e corpo físico, ~4,8 m de
altura). Massa, velocidade e subida de rampa continuam iguais (densidades ÷1,5625, motor 11,2 / 150).
Alvo maior, mas os bots ficaram na mesma faixa — **nenhum número de combate mudou**:

| Caso (fase 3, dupla) | v0.13.0 | v0.13.1 | Limite |
|---|---|---|---|
| Tudo no máximo — Beija-flor / Coruja / Abelha (s) | 53 / 42,5 / 69,5 | 51,5 / 45 / 68,5 | ≥ 37,8 |
| Sem melhorias nem peças: vitórias | 3/12 | 0/9 (perde nas ondas 5 a 7) | costuma perder |
| Médio + Pólvora 2 + Casca 2 (Poder 142): vitórias / tempo | 6/6, 70 s | 5/6, 73 s | parecido com os tanques |
| Verificação: 3 fases × solo e dupla × 3 drones | 18/18 (antes do torque 120 e da Chuva nova) | **18/18, nenhum erro** | |

Desvios: o Poder do "médio" ficou em 142, um pouco acima da faixa 135–140, porque a vida alta pesa na conta;
os bots quase não usam o Pulo a Jato em combate (só para fugir de perigo), então o equilíbrio dele foi visto
em teste manual (sobe ~9,5 m acima do chão, 1,5 s no ar, inclina no máximo 22°).

## 0c. Drones Coruja e Abelha (v0.12.0)

Números finais, depois dos bots. As fichas mandam:
`data/suportes/coruja.js`, `data/suportes/abelha.js`, `data/equipamentos/drone-ativos.js`.

| Drone | Preço | Papel | Tiro | Energia | Cura (Conserto) | Vem com |
|---|---|---|---|---|---|---|
| Beija-flor | já vem | equilibrado | rápido, médio | 100, +10/s | normal | Escudo, Conserto, Turbo |
| Coruja | 2000 | atiradora de longe e **especialista em chefes** (v0.12.1: armas do drone ×1,4 contra chefes): tiro lento e forte, mira assistida generosa (até 60 m) | 27 a cada 0,6 s, teleguiado de leve | 85, +9/s | ×0,85 | Escudo, Conserto, **Olhar de Coruja** |
| Abelha | 2200 | curandeira: tiro fraco, cura e proteção mais fortes, 2 mini-abelhas a partida toda | 4,2 a cada 0,14 s | 105, +10,3/s | ×1,1 (Escudo deixa passar 8% menos) | Escudo, Conserto, **Enxame** |

Ativos novos do drone (servem em qualquer drone):

| Ativo | Preço | Energia | Recarga | O que faz |
|---|---|---|---|---|
| **Olhar de Coruja** | 800 | 40 | 9 s | carrega 0,45 s e solta um tiro reto que atravessa até 5 inimigos (55 de dano cada) |
| **Enxame** | 900 | 40 | 14 s | 3 mini-abelhas por 8 s: curam o tanque aos poucos (4 → 5,5/s) e picam inimigos a até 9 m |

Referência de economia: Jabuti 1500, Lebre 2500. A Coruja e a Abelha ficam no meio, porque o drone pesa
menos que o tanque na partida. Comprar um drone traz o ativo dele (o desconto da peça que já vem junto
segue a regra dos tanques).

**Bots (fase 3, dupla; tempo de vitória contra o Mamute, mediana em segundos):**

| Caso | Tatu | Jabuti | Lebre |
|---|---|---|---|
| Limite: até 15% mais rápido que a v0.10.3 no máximo (44,5 / 54,5 / 55) | ≥ 37,8 | ≥ 46,3 | ≥ 46,8 |
| Beija-flor, tudo no máximo, Pólvora+Dedo / Bico+Reloginho (6 cada) | 39 | 51 | 56,5 |
| Coruja, idem | 51 | 61 | 56 |
| Abelha, idem | 64,5 | 78 | 83 |
| Vitórias no máximo (cada drone, 6 por tanque) | 18/18 cada drone | | |
| Máximo com a configuração de **fábrica**, sem módulos (Tatu, 4 cada) | Beija-flor 4/4 (42,5 s), Coruja 4/4 (53 s), Abelha 4/4 (72 s) | | |
| **Sem melhorias nem peças**: vitórias | Beija-flor 2/12, Coruja 1/12, Abelha 5/20 (v0.11.0: 3/12) | | |
| Poder do "médio + Pólvora 2 + Casca 2" | 136 / 140 / 138 com qualquer drone | | |

Como ler: nenhum drone deixa a luta rápida demais (a Coruja e a Abelha são **mais lentas** contra o chefe
que o Beija-flor com Turbo; a Coruja compensa com alcance e o Olhar, a Abelha com sobrevivência). A
primeira versão da Abelha (energia 115, cura ×1,2, Escudo ×0,85, Enxame com 4 abelhas a cada 1,1 s e cura
5/s) vencia a fase 3 **sem melhorias** 7 de 12 vezes — quase imortal; quem segurava era o Enxame no lugar
do Turbo. Ficou nos números da tabela acima (5 de 20). Partidas das 3 fases, solo e dupla, com cada drone
(Tatu "razoável" + Pólvora 2 + Casca 2): 17 de 18 vitórias, nenhum erro no console. Nitro continua
fazendo o bot fugir na hora errada (distorce os tempos do Tatu e da Lebre, como na v0.11).

### v0.12.1 — Coruja especialista em chefes

Decisão do coordenador: a Coruja é a especialista em CHEFES. Campo novo na ficha do drone,
`danoChefe` (sem ele = 1): multiplica o dano das armas do drone (tiro, Olhar de Coruja, mini-abelhas)
**só contra chefes**. A Coruja ficou com **×1,4**. Nas ondas nada muda: o tiro dela faz 45 de dano por
segundo (27 a cada 0,6 s), contra 50/s do Beija-flor (6 a cada 0,12 s), e o Turbo do Beija-flor segue
melhor que o Olhar contra grupos.

Bots, fase 3 em dupla, tempo de vitória contra o Mamute (mediana, s):

| Coruja | Tatu | Jabuti | Lebre | vitórias |
|---|---|---|---|---|
| Limite (15% mais rápido que a v0.10.3) | ≥ 37,8 | ≥ 46,3 | ≥ 46,8 | — |
| v0.12.0, sem bônus (×1) | 51 | 61 | 56 | 18/18 |
| ×1,6 (testado e descartado) | 38 | **46** | **42,5** | 18/18 |
| **×1,4 (final)** | **39,5** | **50** | **48** | 18/18 |
| Beija-flor, mesma rodada (referência) | 38 | — | — | 6/6 |
| Máximo de fábrica, sem módulos (Tatu, 4) | 47,5 | | | 4/4 |
| Sem melhorias nem peças (com ×1,6, o caso mais fácil) | 1/4 | 0/4 | 1/4 | 2/12 |
| Médio + Pólvora 2 + Casca 2 (com ×1,6) | 57 | 65 | 64 | 9/9 |

Com ×1,6 a Coruja passava dos limites no Jabuti e na Lebre; com ×1,4 todos passam e, no Tatu, ela
fica parecida com o Beija-flor (39,5 × 38 s). Sem melhorias, a fase 3 segue difícil (2 de 12 já com o
bônus maior). Verificação das 3 fases, solo e dupla, com cada drone (Tatu "razoável" + Pólvora 2 +
Casca 2): 18 de 18 vitórias, nenhum erro.

## 0b. Números finais dos ativos novos (v0.11.2)

Mesmas regras da v0.11.0: o comprado já se sente na hora, cada bolinha ganha pouco (metade da proposta, sem
o salto do nível 5), Poder 0 → 5 como os outros ativos.

| Ativo | Botão | Preço | Recarga | Valores (comprado → nível 5) |
|---|---|---|---|---|
| Chicletão | LB/RB | 500 | 9 s | 40 → 45% mais lento (rodas e ritmo do canhão), por 3 → 3,5 s; chefe: 1/4 |
| Mola Maluca | LB/RB | 700 | 7 s | pula ~2,5 m; queda: 30 → 45 de dano num raio de 3,5 m |
| Guarda-chuva de Aço | LB/RB | 900 | 12 s | segura 40 → 47,5% do dano, por 2,5 → 3 s |
| Chuva de Estalinhos | A/B/X (35 de energia) | 600 | 9 s | 6 estalinhos, 72 → 82 de dano no total (até 3 alvos a 16 m do tanque) |
| Bexiga de Tinta | A/B/X (30 de energia) | 700 | 10 s | pinta por 5 s: +15 → +20% de dano recebido; chefe: metade |

- **Guarda-chuva e Escudo do drone não se multiplicam** (`efeito.grupo: 'protecao'`): conferido em jogo,
  50 de dano com o Guarda-chuva = 30; com os dois abertos = 13 (só o Escudo, que é mais forte).
- **Mola** não capota: o casco fica seguro no ar como na Investida (conferido: no máximo 10° no ar).
- O Chicletão voa no **mesmo arco do canhão** (30 m/s, gravidade normal), para a linha de mira valer.
- Lentidão também deixa o canhão do inimigo mais lento (`ritmoMult`), além das rodas.

**Testes com bots (v0.11.2)** — dupla, fase 3, mediana do tempo contra o Mamute (s), 10 partidas por linha
(8 onde marcado). Limite: no máximo ~15% mais rápido que a v0.10.3 (37,8 / 46,3 / 46,75 s).

| Caso (tudo no máximo, Pólvora+Dedo / Bico+Reloginho) | Tatu | Jabuti | Lebre |
|---|---|---|---|
| peças de fábrica (Míssil+Nitro / Mina+Investida / Foguetes+Nitro) | 42 | 51 | 53 |
| LB = Chicletão | 49 | 49 | 61 |
| RB = Mola Maluca | 36,5 | 49 | 45 |
| RB = Guarda-chuva | 36 | 49 | 46,5 |
| **RB vazio** (controle) | 36,5 | — | 42,5 |
| Míssil + RB vazio (controle) | 38 | 41 | 47,5 |
| Chicletão + Míssil | 36,5 | 40 | 42,5 |
| Foguetes + RB vazio (controle) | 39 | 45 | 44,5 |
| Foguetes + Mola | 37,5 | 45 | 44 |
| Guarda-chuva + Escudo (8) | 35,5 | 50 | 45,5 |
| X = Estalinhos | 50 | 63 | 64,5 |
| X = Bexiga | 51,5 | 64 | 65 |

| Vitórias | Tatu | Jabuti | Lebre |
|---|---|---|---|
| Sem melhorias nem peças (10) | 2/10 | 0/10 | 1/10 |
| Médio + Pólvora 2 + Casca 2, peças de fábrica (Poder 136–140) | 6/6 | 6/6 | 5/6 |
| idem com Chicletão / Mola / Guarda-chuva / Estalinhos / Bexiga | 6, 4, 5, 5, 5 de 6 | 6, 6, 6, 4, 4 de 6 | 6, 5, 4, 5, 5 de 6 |
| Tudo no máximo, drone sem Escudo e Conserto (Estalinhos + Bexiga) (8) | 1/8 | 0/8 | 0/8 |
| Tudo no máximo, drone com A e B **vazios** (controle, 6) | 0/6 | 0/6 | — |

Como ler: nenhuma peça nova é dominante. Mola e Guarda-chuva dão o mesmo tempo que deixar o RB **vazio** —
a diferença para as "peças de fábrica" vem do Nitro, que faz o bot fugir na hora errada. Por isso algumas
linhas ficam abaixo do limite (ex.: Tatu 36,5 s), mas o mesmo acontece com o encaixe vazio e com peças da
v0.11.0 (Míssil sem Nitro: 38 / 41 s); a peça nova soma no máximo ~1–2 s, dentro do ruído. Estalinhos e
Bexiga no lugar do Turbo deixam a luta com o chefe mais lenta. Sem o **Conserto** o bot perde a fase 3 com
ou sem peça nova (o drone com A e B vazios também perde): é o Conserto que segura a fase 3 para o bot.

## 0. Números finais (v0.11.0)

Mudanças em relação à proposta: o **Pé no Chão** virou o módulo comum **Esteira Grudenta** (ninguém ganha
módulo de graça; a capotagem em rampa íngreme continua anotada no BACKLOG). Buzina e Anjinho ficaram de
fora. As peças estão agrupadas em 4 arquivos (ativos/módulos do tanque e do drone).

**Módulos** (valores: comprado → bolinhas 1..5; o comprado e a bolinha 1 sentem-se na hora, as bolinhas
2–5 crescem devagar):

| Módulo | Dono | Preço | Efeito | Valores |
|---|---|---|---|---|
| Motor Arretado | tanque | 400 | velocidade e torque | +10, 12, 13, 14, 15, 16% |
| Casca Grossa | tanque | 500 | vida | +12, 14, 15, 16, 17, 18% |
| Pólvora Apimentada | tanque | 600 | dano do canhão | +10, 12, 13, 14, 15, 16% |
| Dedo Ligeiro | tanque | 600 | recarga de LB/RB | −12, 14, 15, 16, 17, 18% |
| Kit Remendo | tanque | 500 | conserta vida no fim da onda | 12, 14, 15, 16, 17, 18% |
| Ímã Guloso | tanque | 400 | diamantes a mais | +15, 17, 19, 21, 23, 25% (Poder 0) |
| Esteira Grudenta | tanque | 400 | aderência das rodas | +20, 24, 28, 32, 36, 45% |
| Pilha Reserva | drone | 400 | energia gasta em A/B/X | −12, 14, 15, 16, 17, 18% |
| Bico Afiado | drone | 500 | dano do drone | +12, 14, 15, 16, 17, 18% |
| Abraço Comprido | drone | 500 | duração de A/B/X | +12, 14, 15, 16, 17, 18% |
| Reloginho Apressado | drone | 500 | recarga de A/B/X | −12, 14, 15, 16, 17, 18% |

**Teto da soma melhoria + módulo** no mesmo campo (`data/garagem.js`, `equipamentos.tetos`): dano +50%
(canhão e drone), recarga −36%, vida +60%, motor +32%. Só pesa com melhoria alta e módulo alto.

**Ativos** (ganho por bolinha pela metade da proposta e sem o salto do nível 5):

| Ativo | Vem com | Avulso | Valores (comprado → nível 5) |
|---|---|---|---|
| Míssil | Tatu | — | 105 → 121 de dano (+3% por bolinha) |
| Nitro | Tatu, Lebre | — | 0,9 → 1,15 s (Lebre com números próprios) |
| Mina | Jabuti | 600 | 95 → 109 de dano; nível 5: até 4 no chão |
| Investida | Jabuti | 700 | 60 → 70 de dano (+2 por bolinha) |
| Foguetes | Lebre | 800 | 168 → 193 de dano |
| Escudo | drone | — | deixa passar 25% → 12,5% do dano |
| Conserto | drone | — | 30 → 51 de vida por segundo |
| Turbo | drone | — | 5 → 5,8 s |

No **Jabuti**, Míssil e Foguetes recarregam mais devagar (8,5 e 10 s; nos outros 7 e 6 s): com eles o
Jabuti pesado ficava rápido demais contra o Mamute.

**Economia:** bolinhas de toda peça custam 100, 200, 300, 450 e 650 (1.700 no total), menos Escudo e
Conserto (150, 300, 500, 800, 1.200, como as melhorias antigas). 2º encaixe de módulo: 1.200 (tanque,
vale para todos) e 1.000 (drone), uma vez. Tanque comprado com desconto pelas peças que já tem (mínimo
200). Tudo comprado e no máximo: cerca de 44.400 diamantes (~130 partidas da fase 3, ~335 cada). Um
conjunto bom (2º encaixe + 2 módulos na bolinha 2) sai por ~2.900, cerca de 9 partidas da fase 3.

**Poder:** zero 100/104/102 (Tatu/Jabuti/Lebre); médio 124/128/126; razoável ou médio + 2 módulos na
bolinha 2: 136/140/138; tudo no máximo 226/230/228.

**Testes com bots** (dupla, fase 3, mesmas condições; tempo de vitória contra o Mamute em segundos):

| Caso | Tatu | Jabuti | Lebre |
|---|---|---|---|
| v0.10.3 tudo no máximo (mediana, 10 partidas) | 44,5 | 54,5 | 55 |
| v0.11.0 tudo no máximo, Pólvora+Dedo / Bico+Reloginho | 38,5 (−13%) | 48,5 (−11%) | 57,5 (+5%) |
| idem com Investida no RB (Tatu) / Foguetes no LB (Jabuti) / Míssil (Lebre) | 38 (−15%) | 47 (−14%) | 55,5 (+1%) |
| idem com Casca+Kit / Abraço+Pilha | 43,5 (−2%) | 52,5 (−4%) | 53 (−4%) |
| Sem melhorias nem peças: vitórias | 3/12 | 2/12 | 1/12 |
| Médio + Pólvora 2 + Casca 2 (Poder ~138): vitórias | 6/6 | 5/6 | 5/6 |

De onde vinha o ganho antes do corte (mediana no máximo, sem tetos): ativos nível 5 sozinhos −12% (Tatu),
módulos do tanque nível 5 sozinhos −22%, módulos do drone nível 5 sozinhos −13%; tudo junto −25%.

Já decidido pelo usuário:

- LB e RB do tanque viram 2 encaixes de equipamento **ativo**, que servem em qualquer tanque. O Y não muda.
- Mais 2 encaixes de **módulo passivo**; o segundo é liberado por compra.
- O drone segue o mesmo modelo.
- Ninguém perde nada do que já tem.
- Equipamentos têm níveis pagos em diamantes e contam no Poder.

---

## 1. O que existe hoje

### Botões

| Quem | Botões usados na partida | Livres |
|---|---|---|
| Tanque (J1) | RT atira, **LB** e **RB** habilidades, **Y** especial (capotado: desvira) | LT |
| Drone (J2) | RT atira, **A** escudo, **B** conserto, **X** turbo | LB, RB, Y, LT |
| Solo (1 controle) | J1 usa tudo do tanque e também A, B e X do drone | LT |

No solo, o drone segue, mira e atira sozinho, mas só usa habilidade quando o J1 aperta A, B ou X.

### Habilidades dos tanques

| Tanque | Preço | Vida | Poder | LB | RB | Y (não muda) |
|---|---|---|---|---|---|---|
| **Tatu** | 0 | 300 | 100 | Míssil: 3 teleguiados de 35, recarga 7 s | Nitro: 0,9 s, até 17 m/s, recarga 8 s | Helicóptero: 10 mísseis de 70 |
| **Jabuti** | 1500 | 600 | 104 | Mina: lançada para a frente, dano 95, até 3 no chão, recarga 4 s | Investida: dano 60, 0,55 s, recarga 7 s | Bombardeiro: 10 bombas de 70 |
| **Lebre** | 2500 | 280 | 102 | Foguetes: leque de 6, dano 28 cada, recarga 6 s | Nitro: 0,9 s, até 20 m/s, recarga 7 s | Caças: 30 tiros de 22 |

### Habilidades do drone Beija-flor

Energia 100, recupera 10 por segundo.

| Botão | Habilidade | Energia | Recarga | Efeito |
|---|---|---|---|---|
| A | Escudo | 40 | 8 s | 4 s recebendo só 25% do dano |
| B | Conserto | 35 | 10 s | 30 de vida por segundo, por 2 s |
| X | Turbo | 30 | 10 s | 5 s de rajada no tanque e mísseis no drone; especial enche 1,5x |

### Melhorias que já existem

5 níveis cada, a 150 / 300 / 500 / 800 / 1200 diamantes (2950 por melhoria completa).

| Onde | Melhoria | No nível 5 |
|---|---|---|
| Cada tanque | Blindagem | +50% de vida |
| | Munição | +45% de dano |
| | Motor | +22% de velocidade |
| | Oficina | −30% de recarga (LB, RB e Y) |
| Drone | Bateria | +50% de energia |
| | Gerador | +60% de energia por segundo |
| | Escudo | −50% do dano que passa |
| | Conserto | +70% de vida consertada |
| | Mira | +45% de dano do drone |

### Economia e Poder

| Fase | Prêmio (1ª vez / repetida) | Diamantes de inimigos* | Poder recomendado |
|---|---|---|---|
| 1 Campos Ondulados | 400 / 200 | ~500 | 95 |
| 2 Cânion Dourado | 800 / 400 | ~1200 | 105 |
| 3 Picos Gelados | 1400 / 700 | ~2150 na vitória, ~1650 na derrota | 135 |

\* Valores da v0.14.0 (seção 0e). Até a v0.13.1 eram 150/45, 250/75 e 300/90, com ~170, ~270 e ~330 dos inimigos.

Poder vai de **100** (Tatu sem melhorias) a **192** (Tatu e drone no máximo).

---

## 2. Como vai funcionar

### Encaixes

| | Ativos | Módulos passivos | Especial |
|---|---|---|---|
| Tanque | **LB** e **RB** | 2 (o 2º é comprado) | Y, próprio do tanque |
| Drone | **A**, **B** e **X** | 2 (o 2º é comprado) | não tem |

O drone fica com **3 ativos**, porque já usa 3 botões hoje; com 2, o jogador perderia uma habilidade.
No solo nada muda: A, B e X continuam no controle do J1, com o que estiver equipado no drone.

### Regras

1. **Comprou uma vez, serve em todos os tanques**, com o nível junto. Cada tanque lembra o que tem em cada encaixe.
2. **Não dá para repetir** o mesmo equipamento em dois encaixes. Equipar um que já está em uso troca os dois de lugar.
3. **LB, RB, A, B e X nunca ficam vazios.** Encaixe de módulo pode ficar.
4. **Equipar e trocar é grátis**, sempre na garagem.
5. **Tanque novo traz os equipamentos dele.** Quem compra o Jabuti ganha a Mina e a Investida para todos os tanques.
   Quem já comprou a Mina avulsa paga o Jabuti com esse valor **descontado**.
6. **O Nitro é um só.** Na Lebre ele continua com os números dela (mais forte), por um ajuste na ficha do tanque.

### Melhorias e módulos: os dois ficam

Blindagem, munição, motor e recarga já existem como melhorias. Transformá-las em módulos faria quem tem as 4
perder 2, porque só há 2 encaixes. Por isso:

- **Melhoria** é o corpo do tanque: fica como está, com níveis, preços e Poder iguais.
- **Módulo** é uma peça extra que se escolhe, com efeito menor.
- **Os dois somam, não multiplicam.** Blindagem +50% com Casca Grossa +15% dá +65% de vida, e não +72%.

### Níveis e preços dos níveis

Todo equipamento tem 5 bolinhas, como as melhorias de hoje. A compra já entrega o equipamento funcionando
("base"); as bolinhas deixam melhor.

| Bolinha | 1 | 2 | 3 | 4 | 5 | Total |
|---|---|---|---|---|---|---|
| Preço | 100 | 200 | 300 | 450 | 650 | **1700** |

Exceção: Escudo e Conserto do drone já têm níveis. Eles guardam níveis, efeitos e preços atuais.

---

## 3. Catálogo

As colunas de nível mostram a base e as bolinhas 1 a 5. Nos ativos, a bolinha 5 é sempre a mais caprichada.

### 3.1 Ativos do tanque (LB e RB)

**Os de hoje.** A base é igual ao que o jogo já tem.

| Equipamento | Preço | O que melhora | Base → 1 → 2 → 3 → 4 → 5 |
|---|---|---|---|
| **Míssil** | vem com o Tatu | dano total da salva | 105 → 111 → 117 → 123 → 129 → **152** (4 mísseis) |
| **Nitro** | vem com o Tatu | duração (s) | 0,9 → 0,95 → 1,0 → 1,05 → 1,1 → **1,2** |
| **Mina** | 600, ou vem com o Jabuti | dano | 95 → 100 → 106 → 112 → 118 → **125** (4 no chão) |
| **Investida** | 700, ou vem com o Jabuti | dano | 60 → 66 → 72 → 78 → 84 → **95** (mais longa) |
| **Foguetes** | 800, ou vem com a Lebre | dano total do leque | 168 → 174 → 186 → 198 → 204 → **240** (8 foguetes) |

**Novos:**

| Equipamento | Preço | Recarga | O que faz | Base → 1 → 2 → 3 → 4 → 5 |
|---|---|---|---|---|
| **Chicletão** | 500 | 9 s | Bola de chiclete que gruda: inimigos em volta ficam lentos. No chefe, só 1/4 do efeito. | lentidão 40 → 42 → 44 → 46 → 48 → **55%**; tempo 3 → 3,2 → 3,4 → 3,6 → 3,8 → **4,5 s** |
| **Mola Maluca** | 700 | 7 s | O tanque pula uns 2,5 m e cai esmagando. Serve para desviar e passar buraco. | dano da queda 30 → 36 → 42 → 48 → 54 → **70** |
| **Guarda-chuva de Aço** | 900 | 12 s | Abre um guarda-chuva de lata que segura parte do dano. | segura 40 → 43 → 46 → 49 → 52 → **55%**; tempo 2,5 → 2,7 → 2,9 → 3,1 → 3,3 → **3,5 s** |
| **Espantalho Valente** | 1000 | 14 s | Planta um espantalho que faz careta, e os inimigos comuns atiram nele. Chefes e torres não caem no truque. | vida 80 → 95 → 110 → 125 → 140 → **180**; tempo 5 → 5,3 → 5,6 → 5,9 → 6,2 → **7 s** |

O Guarda-chuva e o Escudo do drone **não se multiplicam**: vale só o mais forte dos dois. Sem isso, o tanque
ficaria quase invencível.

**Como aparecem no tanque:**

| Equipamento | No veículo | Ao usar |
|---|---|---|
| Míssil | caixinha com 3 pontas na lateral da torre | rastro de fumaça, como hoje |
| Nitro | dois escapamentos na traseira | chama e linhas de velocidade, como hoje |
| Mina | mina pendurada atrás | cai com a luz vermelha piscando, como hoje |
| Investida | para-choque reforçado na frente | linhas de impacto, como hoje |
| Foguetes | tubinhos em leque na torre | leque de foguetes, como hoje |
| Chicletão | pote de vidro com bolas rosa | poça rosa e fios grudando nas rodas |
| Mola Maluca | mola aparecendo embaixo do casco | a mola estica e levanta poeira na queda |
| Guarda-chuva de Aço | guarda-chuva fechado ao lado da antena | abre em cima do tanque e solta faíscas |
| Espantalho Valente | chapéu de palha na traseira | boneco de palha que balança e mostra a língua |

### 3.2 Módulos do tanque

| Módulo | Preço | Efeito | Base → 1 → 2 → 3 → 4 → 5 | No veículo |
|---|---|---|---|---|
| **Pé no Chão** | **grátis** | esteira que ajuda a não capotar: segura o giro do casco | 15 → 20 → 25 → 30 → 37 → **45%** | esteira com garras amarelas |
| **Motor Arretado** | 400 | mais velocidade | +3 → 4 → 5 → 6 → 7 → **9%** | motor cromado tremendo atrás |
| **Ímã Guloso** | 400 | mais diamantes dos inimigos, torres e chefes | +10 → 13 → 16 → 19 → 22 → **25%** | ímã vermelho na frente |
| **Buzina do Reforço** | 400 | o especial (Y) enche mais rápido | 5 → 7 → 9 → 11 → 13 → **16%** | corneta dourada na torre |
| **Casca Grossa** | 500 | mais vida | +4 → 6 → 8 → 10 → 12 → **15%** | placas parafusadas na lateral |
| **Kit Remendo** | 500 | conserta vida ao fim de cada onda | 1,5 → 2 → 2,5 → 3 → 3,5 → **4%** | caixa de ferramentas e um remendo em X |
| **Pólvora Apimentada** | 600 | mais dano | +4 → 5 → 7 → 9 → 11 → **13%** | pimenta pintada no cano |
| **Dedo Ligeiro** | 600 | LB e RB recarregam mais rápido | 3 → 5 → 7 → 9 → 11 → **13%** | engrenagem girando na torre |

O **Pé no Chão** vem de presente para todos. Ele ensina a usar o encaixe e ataca um problema já anotado no
BACKLOG: o tanque capota ao arrancar com tudo em rampa íngreme. O Y continua desvirando como hoje.

O **Ímã Guloso** não mexe no prêmio da fase. Como não ajuda a vencer, vale 0 de Poder.

### 3.3 Ativos do drone (A, B e X)

| Equipamento | Preço | Energia | Recarga | Efeito | Base → 1 → 2 → 3 → 4 → 5 |
|---|---|---|---|---|---|
| **Escudo** | já vem | 40 | 8 s | como hoje | melhoria "Escudo" de hoje |
| **Conserto** | já vem | 35 | 10 s | como hoje | melhoria "Conserto" de hoje |
| **Turbo** | já vem | 30 | 10 s | como hoje; agora ganha níveis | tempo 5 → 5,3 → 5,6 → 5,9 → 6,2 → **7 s** |
| **Chuva de Estalinhos** | 600 | 35 | 9 s | estalinhos juninos caem nos inimigos perto | dano 72 → 76 → 80 → 84 → 88 → **120** (6 estalinhos) |
| **Bexiga de Tinta** | 700 | 30 | 10 s | pinta um inimigo por 5 s, e ele leva mais dano de todos (chefe: metade) | +15 → 17 → 19 → 21 → 23 → **28%** |

No drone: os estalinhos aparecem numa cestinha de festa junina com bandeirinhas; a bexiga, pendurada embaixo,
cheia de tinta. O inimigo pintado fica com uma mancha colorida.

### 3.4 Módulos do drone

| Módulo | Preço | Efeito | Base → 1 → 2 → 3 → 4 → 5 | No drone |
|---|---|---|---|---|
| **Pilha Reserva** | 400 | habilidades gastam menos energia | 3 → 5 → 7 → 9 → 11 → **13%** | pilha amarela nas costas |
| **Bico Afiado** | 500 | mais dano do drone | +4 → 5 → 7 → 9 → 11 → **13%** | ponta dourada no canhãozinho |
| **Abraço Comprido** | 500 | efeitos no tanque duram mais | +4 → 6 → 8 → 10 → 12 → **15%** | laço azul nos esquis |
| **Reloginho Apressado** | 500 | A, B e X recarregam mais rápido | 3 → 5 → 7 → 9 → 11 → **13%** | despertador na traseira |
| **Anjinho da Guarda** | 600 | 1 vez por partida: com a vida abaixo de 20%, o escudo liga sozinho | 1,5 → 1,7 → 1,9 → 2,1 → 2,4 → **3 s** | auréola que apaga depois de usada |

### 3.5 Coruja e Abelha (feito na v0.12.0, números na seção 0c)

A ficha de cada drone diz com quais 3 ativos ele começa. O catálogo do drone é um só, e os módulos e o 2º
encaixe valem para todos. Quando a Coruja e a Abelha chegarem, as habilidades delas entram no catálogo, como
acontece com o Jabuti e a Lebre. O mesmo vale para o Robô Titã do lado dos tanques.

---

## 4. Economia

### Quanto tempo para comprar

Referência: **~350 diamantes por partida**, média de quem joga a fase 3 já com algumas melhorias e vence 6 de
cada 10. Repetir a fase 2 dá ~380. As partidas com bots duram uns 3 a 4 minutos.

| O que | Diamantes | Partidas |
|---|---|---|
| Módulo barato (Motor Arretado, Ímã, Buzina, Pilha) | 400 | ~1 |
| Chicletão ou módulo médio | 500 | ~1 a 2 |
| Mina, Pólvora, Dedo Ligeiro, Estalinhos, Anjinho | 600 | ~2 |
| Investida, Mola Maluca, Bexiga | 700 | 2 |
| Foguetes, Guarda-chuva | 800 a 900 | 2 a 3 |
| Espantalho Valente | 1000 | ~3 |
| **2º encaixe de módulo do drone** | **1000** | ~3 |
| **2º encaixe de módulo do tanque** (vale para todos) | **1200** | 3 a 4 |
| Bolinhas 1 e 2 de um equipamento | 300 | ~1 |
| Um equipamento com as 5 bolinhas | 1700 | ~5 |
| *Para comparar: Jabuti* | *1500* | *~4* |
| *Para comparar: uma melhoria completa* | *2950* | *~8* |

- **Começo:** vencer as fases 1 e 2 pela primeira vez dá uns 875 diamantes, o bastante para um brinquedo novo
  já na 2ª partida.
- **Um conjunto gostoso** custa uns **3900**, ou ~11 partidas: 2º encaixe, 2 módulos, o Chicletão e 2 bolinhas em
  4 equipamentos.
- **Comprar tudo:** hoje custa 54 mil (~155 partidas). Os equipamentos somam mais 55 mil e dobram a vida da garagem.
- **O Ímã se paga em ~14 partidas** na base. É bom para quem joga muito, sem virar obrigação.

### Poder

| Peça equipada | Na base | Com 5 bolinhas |
|---|---|---|
| Ativo do tanque (cada) | 0 | +7 |
| Turbo, Estalinhos, Bexiga (cada) | 0 | +5 |
| Escudo e Conserto do drone | 0 | +7,5 e +7 (como hoje) |
| Casca Grossa / Kit Remendo | +1,6 / +2 | +6 |
| Pólvora Apimentada | +1,6 | +5,2 |
| Dedo Ligeiro | +1 | +4,5 |
| Buzina do Reforço | +1 | +4 |
| Motor Arretado / Pé no Chão | +1 / 0 | +3 |
| Ímã Guloso | 0 | 0 |
| Módulo do drone (cada) | +1 | +4 |

Só conta o que está **equipado**. Quem abrir o jogo depois da atualização vê **o mesmo Poder de antes**.

### A fase 3 continua difícil?

Pelas contas, sim. Falta confirmar com bots.

- **Sem melhorias, nada muda.** Os equipamentos iniciais são iguais aos de hoje, e a fase 3 também não muda.
- **Não há atalho barato.** Calculei o caminho mais econômico até cada Poder, com o Tatu:

| Poder | Hoje | Com equipamentos | Economia |
|---|---|---|---|
| **135** (recomendado da fase 3) | 3250 | 3050 | 6% |
| 150 | 6250 | 5550 | 11% |
| 170 | 12550 | 10250 | 18% |

### Fica fácil demais com tudo?

O teto sobe de **192 para uns 230** de Poder, menos do que parece, porque módulos e melhorias somam:

| No máximo | Hoje | Com equipamentos | Diferença real |
|---|---|---|---|
| Vida | +50% | +65% | 10% mais vida |
| Dano | +45% | +58% | 9% mais dano |
| Velocidade | +22% | +31% | 7% mais rápido |

Além disso, só cabem 2 módulos, então ninguém leva tudo. Com tudo no máximo a fase 3 já é tranquila hoje e
continuará sendo. O desafio para quem chegar lá deve vir das fases novas, com Poder recomendado a partir de 160.

**O que testar com bots antes de publicar:**

1. Sem melhorias, os 3 tanques devem continuar perdendo quase sempre na fase 3.
2. Com Poder perto de 135, devem vencer mais ou menos como hoje.
3. Com tudo no máximo, o Mamute não deve cair em menos de 1 minuto.
4. Nenhum ativo novo deve ser claramente melhor que os outros em todos os tanques.

Se algum falhar, ajustam-se os equipamentos, não a fase.

---

## 5. Tela da garagem

Mesmo visual da v0.9.0: painel creme, contorno marrom, botões grossos, foco amarelo pulsando e dicas no rodapé.
Só usa direcional, A e B.

### Caminho

```
Garagem (◀ ▶ troca o veículo)
   └─ EQUIPAR ──► escolhe o encaixe ──► escolhe a peça ──► A compra ou equipa
                                                       └─► já equipada: A melhora
   B sempre volta um passo
```

### Passo 1: a página do veículo ganha um botão

```
┌──────────┐              ● ○ ○ ○                  💎 3200
│ GARAGEM  │
├────────────────┐                        ┌──────────────┐
│ Jabuti         │                        │  ✔ USAR      │
│ ⚡ Poder 104   │                        ├──────────────┤
│ ♥ ███████░░    │      ◀  [JABUTI]  ▶    │  🧩 EQUIPAR  │ ◄ novo
│ ✹ ██████░░░    │                        ├──────────────┤
│ » ███░░░░░░    │                        │  ⬆ MELHORAR  │
│ LB Mina        │                        └──────────────┘
│ RB Investida   │
│ Y  Bombardeiro │
└────────────────┘       ✚ Trocar   Ⓐ Escolher   Ⓑ Voltar
```

Na página do drone, que hoje abre direto na lista de melhorias, aparecem os botões EQUIPAR e MELHORAR.

### Passo 2: os encaixes em volta do veículo

```
   EQUIPAR                                         💎 3200

        ┌────────┐                          ┌────────┐
        │   LB   │                          │   RB   │
        │  ☀     │                          │  ➠     │
        │ Mina   │        [JABUTI]          │Investida│
        │ ●●○○○  │                          │ ○○○○○  │
        └────────┘                          └────────┘
        ╔════════╗                          ┌────────┐
        ║ MÓDULO ║ ◄ foco amarelo           │  🔒    │
        ║  Pé no ║                          │ 2º     │
        ║  Chão  ║                          │💎 1200 │
        ╚════════╝                          └────────┘
                     Y  Bombardeiro (só mostra)

          ✚ Escolher encaixe   Ⓐ Abrir   Ⓑ Voltar
```

No drone são 5 encaixes: A, B e X em cima, os 2 módulos embaixo.

### Passo 3: a prateleira de peças

```
   MÓDULO 1 DO JABUTI                              💎 3200

  ┌───────┐ ┌───────┐ ╔═══════╗ ┌───────┐
  │ Pé no │ │ Motor │ ║  Ímã  ║ │Buzina │     ┌─────────────────┐
  │ Chão  │ │Arretado│║Guloso ║ │Reforço│     │ ÍMÃ GULOSO      │
  │✔ em uso│ │💎 400 │ ║💎 400 ║ │💎 400 │     │  (desenho)      │
  └───────┘ └───────┘ ╚═══════╝ └───────┘     │ +10% diamantes  │
  ┌───────┐ ┌───────┐ ┌───────┐ ┌───────┐     │ ○○○○○           │
  │ Casca │ │  Kit  │ │Pólvora│ │ Dedo  │     │ ⚡ 104 → 104    │
  │Grossa │ │Remendo│ │Apiment│ │Ligeiro│     │ ┌─────────────┐ │
  │💎 500 │ │💎 500 │ │💎 600 │ │💎 600 │     │ │💎 COMPRAR   │ │
  └───────┘ └───────┘ └───────┘ └───────┘     │ └─────────────┘ │
                                              └─────────────────┘
          ✚ Escolher   Ⓐ Comprar   Ⓑ Voltar
```

- **Um botão só, que muda com a situação:** COMPRAR (azul), EQUIPAR (verde) ou MELHORAR (laranja, com o preço da
  próxima bolinha).
- Comprar pede confirmação, como nos tanques, e já equipa.
- Peça equipada mostra **✔**. Peça em outro encaixe mostra o botão dele (por exemplo, RB).
- Peça cara demais fica apagada e diz quanto falta.
- Cada peça tem desenho grande, nome curto e **uma** linha de efeito. O Poder mostra o antes e o depois.
- A prateleira tem no máximo 9 peças hoje. Passando de 10, ela rola para o lado.
- Na primeira visita, a Aurora diz uma frase: "Escolha um encaixe e coloque uma peça!"

As peças também aparecem no tanque durante a partida. Na garagem, o veículo é uma ilustração pronta, então as
peças ficam nos cartões; desenhá-las em cima da ilustração exigiria marcar posições em cada imagem.

---

## 6. Por dentro

- **Fichas novas** em `data/equipamentos/`, uma por peça: nome, ícone, preço, níveis, Poder e efeito. Cada tanque e
  cada drone diz com quais peças começa. O motor continua sem nomes nem números.
- **Ordem do cálculo:** monta os encaixes, soma as melhorias com os módulos e aplica. Assim a Oficina continua valendo
  para qualquer peça no LB e no RB.
- **Motor:** Mina, Investida, Foguetes, Míssil e Nitro já são tipos genéricos. A Mola aproveita o salto do
  Nitro (campo `vertical`), e o Guarda-chuva, o efeito de reduzir dano do Escudo. São novos: lentidão,
  isca, marca de tinta e estalinhos.
- **Cuidado:** hoje o tanque controla uma só salva de mísseis ou foguetes por vez. Com Míssil no LB e Foguetes no RB, a
  segunda cortaria a primeira, então cada encaixe precisa da sua.

### Saves existentes (versão 5 → 6)

1. Quem tem o Tatu ganha Míssil, Nitro e Pé no Chão; com Jabuti, Mina e Investida; com Lebre, Foguetes.
2. LB, RB, A, B e X já vêm equipados como hoje, e o módulo 1 fica com o Pé no Chão.
3. Diamantes, tanques, melhorias e fases ficam iguais. Os níveis de Escudo e Conserto ficam onde estão.
4. Os equipamentos vão num bloco próprio do save, fora de `garagem`. Se o navegador abrir uma versão antiga da página
   ainda guardada, ela limparia campos desconhecidos dentro de `garagem`, e o jogador perderia as compras.
5. Campo estragado volta ao padrão sozinho, como já é hoje.

---

## 7. Riscos e alternativas

| Risco | O que fazer |
|---|---|
| Combinação forte demais (Lebre com Foguetes e Míssil, por exemplo) | Testar todos os pares com bots e ajustar a recarga da peça |
| Peças demais para crianças pequenas | Poucas palavras, desenhos grandes, uma ação por tela; tudo funciona sem abrir a tela nova |
| Solo com 6 botões de habilidade | Já é assim hoje; nenhum botão novo |
| Mola capotar o tanque | Segurar o giro no ar, como já faz a Investida |
| Espantalho confundir os inimigos | É o mais trabalhoso; pode ficar para depois |
| Mais desenho pesa no Xbox (que já caiu a 12 FPS) | Peças pré-desenhadas uma vez; no perfil Leve, sem partes animadas |
| Jabuti e Lebre perderem a graça com peças avulsas | Vida, canhão, velocidade e Y continuam só deles; o desconto mantém a compra justa |

**Alternativas que deixei de lado:**

- **Transformar as 4 melhorias em módulos:** tela mais simples, mas quem já comprou perderia parte do que tem.
- **Comprar cada peça de novo em cada tanque:** rende mais partidas, mas frustra e trava a experimentação.
- **Drone com só 2 ativos:** igual ao tanque, mas tira uma habilidade de quem já joga.
- **Aumentar a dificuldade da fase 3:** puniria quem não usa equipamentos.

**Sugestão: dividir em duas entregas.**

1. **v0.11.0:** encaixes, tela nova, save, peças atuais com níveis e todos os módulos.
2. **v0.11.1:** ativos novos (Chicletão, Mola, Guarda-chuva, Estalinhos, Bexiga) e, se couber, o Espantalho.

Assim a parte delicada, o save e a tela, é testada no Xbox antes de chegarem as novidades.

---

## 8. Decisões do usuário

| # | Pergunta | Recomendo |
|---|---|---|
| 1 | Manter as 4 melhorias de hoje e somar os módulos? | Sim |
| 2 | Uma compra vale para todos os tanques? | Sim |
| 3 | Vender Mina, Investida e Foguetes avulsos, com desconto no tanque? | Sim |
| 4 | Drone com 3 ativos (A, B, X)? | Sim |
| 5 | Pé no Chão de presente para todos? | Sim |
| 6 | 2º encaixe por 1200 (tanque) e 1000 (drone), uma vez só? | Sim |
| 7 | Dividir em v0.11.0 e v0.11.1? | Sim |
| 8 | O Espantalho entra já ou fica para depois? | Depois |
| 9 | Algum nome para trocar? | Vale mostrar a lista às crianças |
