# BACKLOG — Steel Fauna

Lista de tudo que foi combinado e ainda não terminou (e o que já foi conferido como feito).
**Regra: todo pacote atualiza este arquivo no último commit.**

Status: **pendente**, **em andamento** ou **feito**.
"Combinado em" = versão em que o item entrou na conversa; "—" quando o registro não permite dizer.
A coluna "Conferido" diz o que foi visto no código, nos docs ou no histórico do git.

Última conferência: v0.58.1 (ondas 3 a 5 de Noronha e texto da garagem).

---

## Em andamento

**Ajuda ao Jogador 2 (v0.56.0)**: pronta e conferida no PC, com robôs. **Falta jogar com uma criança de verdade no segundo controle.**

- Sem o drone acertar ninguém por 3 s, e com a mão fora do controle há 2 s, ele mira e atira sozinho, na metade da cadência. Mexeu ou apertou: volta na hora.
- Tanque abaixo de 40% da vida e conserto (ou escudo) pronto: o botão pula por 2,5 s; ninguém apertou, o drone usa.
- Com a ajuda ligada, o tanque leva 20% menos dano em dupla. No Netuno isso substitui o `danoEmDupla` antigo, que só vale com a ajuda desligada.
- Opções > Jogo > "Ajuda ao Jogador 2", ligada de fábrica. Números em `data/ajuda-j2.js`.
- **J2 que joga bem ganha demais com a ajuda** (fases 3 e 4: de 78% para 100% no robô). Tirar o desconto de quem sabe usar os poderes foi tentado: tirou da criança e não segurou o bom.
- **Meta não alcançada em todos os casos:** a média ficou na meta nas fases 1, 2 e 5; as fases 3 e 4 ficaram perto de 57%.
- **Correção (v0.57.1):** nessa medição, o Tatu, a Lebre e o Jabuti jogaram com o canhão do Tatu no nível 0. Com a arma própria e o nível certo, o Jabuti passa de 50% nas cinco fases em dupla e já está na meta sozinho: não foi reforçado.

**Fase 6: Fernando de Noronha, debaixo d'água, e o Tubarão-robô (v0.55.0)**: pronta e conferida no PC. **Falta jogar na TV, com dois controles, e no S25.**

- A fase se joga com o Netuno em modo mergulho. Abre depois da fase 5, com o Netuno e o Kit de mergulho; o cadeado do mapa diz o que falta, nesta ordem, e o A leva ao lugar certo.
- Na água: movimento macio, tiros mais lentos com bolhas, sons abafados (as vozes não), torpedo no lugar da bomba.
- Inimigos: Mina flutuante e Formiga-hélice (feitas da mina e da Formiga) e as torres de sempre na areia. Seis ondas.
- Tubarão-robô: vem do fundo da tela. Ronda, bote de frente (a boca é o ponto fraco), investida numa faixa e três torpedos.
- Dificuldade: o robô de teste perde nas ondas (quase sempre na 4), nunca para o Tubarão. O dano dele ficou só um pouco acima do da Arara, por causa da criança.
- A faixa vermelha ignora erros de extensões do navegador (0024b) e junta os repetidos.
- v0.56.1: onda 4 mais leve (8 Formigas-hélice em duplas, com um descanso no meio) e teto do voo e do nado mais baixo, para o corpo ficar sempre abaixo do painel.
- v0.55.1: vozes da luta (Vórtex na apresentação; Aurora na dica e na primeira vez que ele fica tonto).
- v0.58.0: **filmes de abertura e de vitória**, com o Netuno, as seis falas e a água entrando na cabine do Vórtex. Conferidos no PC. **Falta ver na TV e no S25.**
- **Falta (outro pedido):** bônus "Defenda a Base" de Noronha, música própria (usa a do Cânion) e sons definitivos do Tubarão.

**Netuno: drone de guerra de dois pilotos (v0.57.0, no lugar do Pelicano da v0.54.0)**: pronto e conferido no PC. **Falta jogar na TV, com dois controles, e no S25.**

- Página nova na garagem, depois do Titã (5600 diamantes). Ocupa o lugar do tanque e do drone. Vale em todas as fases, nos bônus e na área de teste.
- Quem tinha o Pelicano ficou com o Netuno, com os mesmos níveis; quem tinha o Kit submarino ganhou a Cabine de vidro e o Kit de mergulho (progresso, versão 16).
- Cada compra aparece no desenho, na garagem, no mapa e na partida. "Ver" (X) mostra a peça antes de comprar.
- As duas armas giram para onde atiram, e o tiro sai da ponta.
- Jogador 1 pilota e atira pela proa; Jogador 2 cuida da arma de baixo, do escudo, do conserto e do ímã. Sozinho, o copiloto atira sem ajuda.
- Cabine de vidro (1000) e Kit de mergulho (1800, só depois do vidro): transformação na garagem. As fases do mar pedem o Kit.
- Camadas prontas, sem 3D. Os foguetes são só desenho por enquanto.

**Bônus do Rio e fase 5 mais justos (v0.53.1)**: pronto e conferido no PC. **Falta ver na TV.**

- Bônus do Rio: base com 3200 de vida e inimigos com menos dano. Parado, só atirando, a base dura o mesmo que na Neve.
- Fase 5: ondas comuns com 10% menos dano. A Arara e o ritmo não mudaram.
- Regra nova para os bônus: além do robô de teste, medir a partida passiva; ela não pode durar menos que a da Neve menos 5 segundos.

**Área de teste e botões do jeito do jogador (v0.53.0)**: pronto e conferido no PC. **Falta ver na TV e no S25.**

- Garagem, botão Menu (no toque, "Testar"): pista de treino com alvos que voltam, saco de pancada com o dano por segundo e a lista dos poderes. Não vale diamante nem progresso.
- Opções > Botões e a pausa da área de teste: trocar o botão (ou a tecla) de cada comando da partida. Uma lista para o tanque e outra para o drone.
- Os menus continuam com os botões de sempre. O toque não muda.

**Acertos depois da 0.52.0 (v0.52.1)**: pronto e conferido no PC. **Falta ver na TV.**

- Fases 4 e 5: inimigos um pouco mais espaçados (`ajustesModo.ritmo` de cada fase), porque a Lebre tinha ficado mais difícil.
- Bônus do Rio: mais rinocerontes, base com menos vida e inimigos mais fortes. Estava fácil demais.
- Garagem: a barra de dicas embaixo voltou a aparecer com controle e teclado (tinha sumido na 0.49.0).

**O robô dança, reage e fala como robô (v0.52.0)**: pronto e conferido no PC. **Falta ouvir na TV e no S25.**

- Sons da oficina refeitos por código (motorzinho, metal, bipes). Saiu a voz de "bolha".
- Cada peça ou cor nova: um gesto e uma fala curta. A ou toque no robô inteiro: ele dança, com música própria (116 BPM).
- A música da dança cala a do menu e para ao sair, trocar de parte, perder o foco ou trocar de aba.

**Menu, mapa mais curto e bônus das fases 4 e 5 (v0.51.0)**: pronto e conferido no PC. **Falta ver na TV e no S25.**

- Menu: JOGAR e GARAGEM do mesmo tamanho embaixo do Vórtex, engrenagem no canto, sem os diamantes.
- Mapa: 600 px a menos entre a Ponte e o Rio. As luzes da noite e o filme de vitória do Rio acompanham.
- "Defenda a Base" na Terceira Ponte e na Orla do Rio (`data/bonus/defenda-ponte.js`, `defenda-rio.js`).
- Segunda estrela: vencer com um terço da vida (era metade). Garagem sem o nome das partes.

**Calçadão do Rio e filme (v0.50.1)**: pronto e conferido no PC. **Falta ver na TV e no S25.**

- O piso da orla virou um calçadão só, de pedrinhas, com ondas grandes e a luz de cada poste no chão. O terreno é o mesmo.
- Abertura do Rio: a Arara aparece inteira contra a lua e atrás do Vórtex.

**A Arara em 3D (v0.50.0)**: pronto e conferido no PC. **Falta ver na TV e no S25.**

- 60 quadros de um modelo 3D no lugar das 8 peças. A luta é a mesma; mudaram as áreas de acerto. As imagens dela gastam 39 MB, só na fase 5.
- O balão da Aurora na luta foi para baixo, para não tapar a Arara.

**Ritmo das ondas e um só convento (v0.49.3)**: pronto e conferido no PC. **Falta ver na TV e no S25.**

- Quem avança depressa não espera mais no fim da pista: antes chegava a 79 s parado (Lebre no nitro, fase 4), agora no máximo 3 s com a pista vazia. Devagar, nada muda.
- O morro do convento é um só na fase 4 inteira.

**Melhorias em círculos (v0.49.2)**: pronto e conferido no PC, com controle e toque simulado. **Falta ver na TV e no S25.**

- Drones e Titã sem 3D: uma coluna de círculos à esquerda, e a Aurora conta o nome, o efeito e o preço. Com ela desligada, o balão aparece sem o retrato.

**Titã com as peças e robô no título, no Xbox (v0.49.1)**: pronto e conferido no PC, com Xbox simulado. **Falta ver na TV.**

- Onde o 3D é desligado, a garagem faz as figuras na própria página, uma vez, e guarda no aparelho. Fora da garagem, nenhum WebGL.
- Sair no meio para a obra; a visita seguinte termina. Apagar o progresso apaga também as figuras guardadas.
- Perder os desenhos no meio da luta não troca mais o Titã pela reserva.

**Garagem leve, sem a tela Equipar (v0.49.0)**: pronto e conferido no PC, com controle, teclado, mouse e toque simulado. **Falta ver na TV e no S25.**

- Nome, Poder, atributos em anéis e poderes soltos por cima do hangar; as ações ficam na barra de baixo.
- Cada veículo usa os poderes de fábrica. Peças avulsas, níveis de peça e módulos saíram, com os diamantes devolvidos uma vez (save versão 15).
- O código dos módulos em `src/engine/equipamentos.js` ficou sem uso no jogo; dá para tirar num pacote de limpeza.

**Titã de canhões na vitrine sem 3D (v0.48.1)**: pronto e conferido no PC, sem 3D e com o 3D derrubado. **Falta ver na TV e no S25.**

- A pintura antiga, de punhos, saiu. A nova serve à vitrine, ao cartão com cadeado, aos cartões da dupla e à espera.
- A página 3D baixa a nitidez por etapas (0,6, 0,45, 0,3) e só desiste abaixo de 7 quadros por segundo na menor, nunca com a bancada aberta.

**Vitória: filme, viagem inteira e resultado (v0.48.0)**: pronto e conferido no PC. **Falta ver na TV e no S25.**

- O trecho curto de viagem saiu dos três filmes, com todas as falas mantidas. O tentáculo do Mamute passou para o fim da viagem neve-ponte.
- Na primeira vitória o filme toca inteiro. Nas outras, um aperto pula o filme e outro pula a viagem. Segurar o botão não passa nada.
- Pontos e diamantes são salvos antes do filme. PRÓXIMA começa a fase direto.
- A Defenda a Base não tem viagem. Da fase 4 para a 5, a viagem é a da abertura do Rio.

**Titã novo na viagem pelo mapa (v0.47.2)**: pronto e conferido no PC. **Falta ver na TV e no S25.** Ele aparece com as peças compradas e o robô do jogador.

- A folha é feita depois da vitória, durante o filme: 3 a 12 s no PC, conforme a estrada (o filme tem de 9 a 16 s). Até lá, e se falhar, vale a reserva sem peças. Nada espera por ela.
- O tranco do pé caiu de até 9 px para 3 a 5 px (tela de 1080p): 16 poses por ciclo no lugar de 8.
- Memória: 9 a 31 MB, conforme a estrada e as peças. Ao ficar pronta, a reserva sai da memória.
- No Xbox (sem 3D) vale a folha pronta, sem as peças. Menus e mapa só voltam à memória depois da viagem: 131 MB na fase 1, contra 145 da 0.41.
- O `robo-3d.min.js` ganhou o módulo por fora do empacotador, que não existe neste PC. `fonte/pacote.js` já o exporta para a próxima vez.

**Encaixe das armas na cor do tanque (v0.47.1)**: pronto e conferido no PC, em imagem (níveis 0 a 5 das duas armas, nos dois tanques, e as trocas).

- Um remendo pequeno por tanque (`assets/garagem/oficina-encaixe-*.webp`) é colado por cima da peça. O Tatu não mudou.
- **Atenção**: os remendos valem para a folha das armas da 0.42.2. Se `oficina-armas.webp` mudar, têm de ser refeitos.

**Mina do Jabuti para a frente (v0.47.0)**: pronta e medida com os robôs de teste. **Falta jogar com gente de verdade.** O LB lança a mina num arco baixo,
que cai um pouco antes do inimigo mais perto (6 a 22 m) ou a 12 m, e explode no ar se tocar em alguém.

| Robôs de teste, Jabuti | 0.46.0 | 0.47.0 |
|---|---|---|
| Vida e dano | 760 e x1,15 | 600 e x1 (saiu todo o reforço da 0.42.1) |
| Minas que acertam | 1 a 22% | 54 a 87% |
| Fase 4 | 73% (100) | 65% (100 partidas, sementes novas) |
| Fase 1 / fase 3 | 100% / 95% | 98% / 94% |

- **Atenção**: nas fases 1 e 3 ele segue mais de 10 pontos acima do Tatu (67% e 75%). Tirar mais vida ou dano derruba a fase 4 para menos de 65%.
- Fase 4 com a giratória: 72%. Com o raio: 55%. Na 0.42.1 eram 98% e 90%.
- Comprada para a Lebre, a Mina recarrega em 11 s (o normal é 4): com 4 s ela vencia 88% na fase 4; com 11 s, 68% contra 78% sem a Mina. No Tatu, a Mina rende menos que o Míssil.

**Conserto do Xbox (v0.46.1)**: conferido no PC, com o navegador dizendo que é Xbox. **Só vale como corrigido depois do teste na TV.** Na 0.46.0,
tanques, robô e diamantes sumiam: o Xbox jogava fora os desenhos guardados e o jogo não percebia.

- Agora qualquer desenho perdido é notado e tudo é refeito. O 3D fica desligado no Xbox, menos na oficina do robô.
- O robô do jogador é fotografado ao sair da oficina e guardado no aparelho.
- O medidor mostra o 3D, a memória e os desenhos perdidos.
- A pintura do título e do menu com o robô do jogador, no Xbox, veio na 0.49.1.

**Garagem do Titã em 3D (v0.46.0)**: pronta e conferida no PC. **Falta ver na TV e no S25.** A página dele é uma cena 3D: gira com o analógico direito, o
mouse ou o dedo, e as 20 peças voam da bancada, encaixam e mostram o que fazem.

- Preços, níveis e efeitos são os do jogo. Sem 3D, vale a página de antes.
- No PC (vídeo Intel, 1080p): 60 quadros por segundo sem melhorias e 50 com tudo comprado, com a foto do Titã em 60% da nitidez. A página do Tatu faz 60.
- As peças da luta são refeitas ainda na garagem, uns segundos depois da última compra.

**Titã 3D na partida (v0.45.0)**: pronto e conferido no PC. **Falta ver na TV e no S25.** O Titã da luta é feito do modelo 3D da garagem, com as peças
compradas e o robô do jogador na cabine. O punho-foguete saiu: os dois canhões de antebraço se revezam.

- As peças são feitas uma vez por montagem, em 3 a 4 s no PC, fora da luta. Até lá, e sem 3D, vale a reserva sem melhorias. Quadros por segundo iguais aos da 0.44.0.
- **Dano medido, não o do pacote**: 22 por tiro e 47% no chefão (era 36 e 80%, com o qual ele vencia bem mais que com o punho).
- O Titã novo entrou na viagem pelo mapa na 0.47.2.

**Robô do jogador nas pinturas (v0.44.0)**: pronto e conferido no PC. **Falta ver na TV e no S25.** As nove artes perderam o piloto antigo e mostram o robô
com o visual do jogador: título, abertura, vitórias do Colosso, da Fortaleza e do Mamute, e as quatro vitrines.

- O título abre com o robô de sempre, ou com a foto do visual guardada na vez anterior. O arquivo ficou 2 KB menor que o antigo.
- Sem 3D, ou se a foto demora mais de 5 s: robô de sempre. A escotilha vazia nunca aparece.
- **Achado**: as pinturas da abertura e das três vitórias só aparecem se o filme não montar. Os filmes de hoje usam os veículos de verdade.

**Viagem 3D pelo mapa (v0.43.0)**: pronto e conferido no PC. **Falta ver na TV e no S25.** O veículo do jogador anda pela estrada pintada, virado para
onde vai, nos filmes de vitória e ao escolher PRÓXIMA (uma viagem só). Os cartões do jogador 1 mostram o tanque escolhido com o robô dele, também no Titã.

- Folhas em `assets/viagem/` (1,1 a 1,8 MB): só a do veículo em uso, baixada quando a fase começa. Aberta só na viagem: 28 a 30 MB (7 a 9 MB no Leve).
- **O pé do Titã**: segue o chão, mas a folha tem 8 poses por ciclo. Sobra um tranco de até 9 px (tela de 1080p) a cada pose. Só some com mais poses.
- **Decidido na 0.48.0**: o filme novo vai até o fim; a viagem vem depois dele e sempre pode ser pulada.
- Da fase 4 para a 5, a viagem é sempre a do filme de abertura do Rio, que toca toda vez.

**Arte das peças corrigida (v0.42.2)**: pronto e conferido no PC, em imagem. **Falta ver na TV.** Os 16 defeitos de recorte da v0.41.0 saíram, na
garagem e na partida, e as pás do nível 5 ganharam braço nos três tanques. Só mudou arte: a ponta de cada cano e o tamanho das peças são os mesmos.

- Conferido: as 120 trocas da garagem (45 de blindagem, motor e lançador; 75 de armas), quadro a quadro; mira para cima e para baixo; tanque virado.
- **Corrigido na 0.47.1**: na garagem, o encaixe da giratória e do raio era verde na Lebre e no Jabuti; na partida ele sai na cor do tanque. Já era
  assim na 0.41.0. Imagem: `capturas/v0.42.2/perto-d.jpg` (só no PC).

**Lebre e Jabuti reforçados (v0.42.1)**: pronto e medido com os robôs de teste. **Falta jogar com gente de verdade.**

| | Antes | Agora |
|---|---|---|
| Lebre | dano x1 | dano x1,3 (tiro e Foguetes; os Caças não mudam). Vida 280, igual |
| Jabuti | vida 600, dano x1 | vida 760, dano x1,15 (tiro, Mina e Investida; o Bombardeiro não muda) |

Causa: não era defeito nem o robô de teste jogando mal. Os dois perdiam nas ondas 4 e 6, para o canhão dos inimigos, e quem chegava ao chefão
sempre vencia. Causavam menos dano por segundo que o Tatu (Tatu 156, Lebre 128, Jabuti 110): a luta durava mais. A Lebre perdia 79% da vida por
minuto (Tatu 57%), e a cura fixa por segundo vale menos para quem tem a barra grande, como o Jabuti.

| Fase 4, arma de cada um | Antes (100) | Agora (100) | Sem melhorias (40) | Tudo no máximo (40) |
|---|---|---|---|---|
| Tatu | 85% | 75% | 10% | 95% |
| Lebre | 43% | 72% | 5% | 98% |
| Jabuti | 25% | 78% | 5% | 100% |

O Tatu não mudou: 85% e 75% são sementes diferentes. Margem de erro: uns 9 pontos para mais ou para menos com 100 partidas, 15 com 40.

- **Atenção**: o Jabuti passa o Tatu em mais de 10 pontos na fase 1 (100% contra 85%) e na fase 3 (95% contra 81%), com 100 partidas de cada.
  Antes do reforço ele já vencia 95% na fase 1; na fase 3 eram 70% (40 partidas).
- **Atenção**: na fase 4 com a giratória (98%) e o raio (90%), o Jabuti também fica bem acima do Tatu (40 partidas).
- A Mina do Jabuti quase não acerta ninguém (6%): cai atrás dele, e os inimigos atiram de 16 a 22 metros. É escolha de desenho: decidir.
- Dados e scripts em `capturas/v0.42.1/` e `capturas/teste/` (`cq43.py`, `causa43.js`, `soma43.py`), só no PC.

**Robô 3D em todo o jogo (v0.42.0)**: pronto e testado no PC. **Falta ver no Xbox e num celular de verdade.** A oficina do robô é 3D: o boneco gira,
reage e comemora a compra de quatro jeitos. O mesmo modelo aparece na partida (Tatu, Lebre, Jabuti e Titã), na garagem, no mapa, no cartão do J1
e nas telas de vitória e derrota. De vez em quando ele olha para quem joga e sorri. Progresso salvo na versão 14; nada comprado se perde.

- O WebGL só existe com a oficina aberta ou enquanto uma folha é feita (num worker). Na luta, nada é gerado.
- Sem WebGL: o robô de sempre, em fotos (`assets/robo/padrao*.webp`). Se a placa cair com a oficina aberta: fotos em 8 voltas do robô montado.
- **O robô antigo continua pintado em:** fundo do título e do menu, ilustrações de vitrine e quadros parados da história.

Tempo para fazer cada folha no PC (placa Intel UHD), em segundos, e a memória de cada uma:

| Folha | Onde | 1080p | Memória | 720p (Leve) | Memória |
|---|---|---|---|---|---|
| lado + corpo | tanques, menus e resultado | 1,0 a 1,3 | 7,1 MB | 0,9 a 1,0 | 3,2 MB |
| mapa | andando, 16 direções | 2,1 a 3,0 | 10,3 MB | 1,4 a 1,6 | 4,6 MB |
| voltas | só sem 3D | 1,1 a 1,6 | 9,5 MB | 0,6 | 4,2 MB |

Na 0.41.0, só a folha do mapa usava 3D: 1,8 s e 9,0 MB em 1080p. A imagem do robô pintado (2000 x 3182, cerca de 25 MB aberta) saiu do jogo.
Oficina: 18 ms por quadro em 1080p e 17 ms em 720p. Luta igual à 0.41.0 (7,2 ms contra 7,3 ms). Primeira carga igual: 1,32 MB antes do título.

**Garagem da Lebre e do Jabuti, e armas compartilhadas (v0.41.0)**: pronto e testado no PC. **Falta ver no Xbox e num celular de verdade.** A
Lebre e o Jabuti têm garagem nova, com troca de peças, e evoluem na partida. Comprar um tanque libera a arma dele para os três, com o mesmo
nível. No tanque de origem a arma causa +10% no tiro básico. Progresso salvo na versão 13.

Vitórias dos robôs de teste e tempo médio das vitórias, com as mesmas melhorias (vida 3, velocidade 2, recarga 2, dano 3) e as mesmas sementes:

| Fase 2 | Canhão | Metr. dupla | Canhão pesado | Giratória | Raio |
|---|---|---|---|---|---|
| Tatu | 95%, 215 s | 92%, 244 s | 95%, 226 s | 88%, 231 s | 100%, 228 s |
| Lebre | 90%, 242 s | 95%, 257 s | 98%, 234 s | 92%, 237 s | 98%, 248 s |
| Jabuti | 100%, 241 s | 98%, 252 s | 100%, 239 s | 100%, 244 s | 100%, 234 s |

| Fase 4 | Canhão | Metr. dupla | Canhão pesado | Giratória | Raio |
|---|---|---|---|---|---|
| Tatu | 80%, 223 s | 75%, 235 s | 85%, 226 s | 78%, 226 s | 72%, 230 s |
| Lebre | 28%, 241 s | 50%, 240 s | 42%, 244 s | 45%, 236 s | 25%, 242 s |
| Jabuti | 10%, 267 s | 20%, 282 s | *29%, 263 s | *41%, 272 s | *35%, 275 s |

40 partidas por casa (* = 100), 1.380 no total. Na fase 4 a Lebre e o Jabuti vencem bem menos que o Tatu com qualquer arma. **Reforçados na 0.42.1.** Já era assim na
0.40.0, com a arma de cada um e 40 partidas: Tatu 70%, Lebre 35%, Jabuti 25%. Nenhuma arma passou de 10 pontos acima da segunda.

Os robôs não jogam como gente: seguem sempre as mesmas regras, não aprendem e não inventam jogada. A tabela serve para
comparar uma arma com a outra, não para dizer a chance de um jogador. Diferença pequena é empate.

Primeira carga (visita nova, pela rede): 1,35 MB antes do título na 0.40.0 → 1,32 MB.

**Defeitos de arte da v0.41.0, corrigidos na v0.42.2** (folha com imagens em `capturas/v0.41.0/defeitos-arte-0.41.0-revisao4.jpg`, só no PC):

1. Jabuti, canhão pesado 5: fresta entre o cilindro do escudo e a flange.
2. Canhão pesado 2 (peça nova, velha e da vitrine): risco curvo solto na rosca.
3. Canhão pesado 5, peça velha saindo: risco curvo e vão depois da rosca.
4. Canhão pesado 3, peça nova: sobra do cano entre as braçadeiras.
5. Canhão pesado 4 e 5: riscos e pedaços da torre debaixo do escudo.
6. Jabuti, blindagem 2 a 5: pontas lisas, sem textura.
7. Jabuti, blindagem 5: pedaço do casco preso na pá.
8. Lebre, blindagem 5: ponta da pá cortada reta.
9. Lebre, escape 4: cano de trás em degrau, topo cortado reto.
10. Lebre, blindagem 1: borda cinza serrilhada sobre a roda.
11. Lebre, blindagem 3 a 5: restos azuis e brancos em degrau.
12. Lebre, blindagem 4 e 5: risco preto solto.
13. Lebre, tampa da escotilha: borda direita serrilhada.
14. Tatu, esteira 3 e 5: ponta da frente cortada.
15. Tatu, esteira 3 e 5: emenda vertical na quarta roda.
16. Tatu, blindagem 5: pedaço verde do casco preso na pá.

**O jogo no celular (v0.40.0)**: pronto e testado **só em simulação de celular, no PC**. **Falta ver num aparelho de verdade** (roteiro em
`docs/TESTE-CELULAR.md`) **e conferir no Xbox que nada mudou.** Botões na tela, partida em tela inteira, menus com o dedo, tela cheia, ícone para
instalar, pausa ao sair e primeira carga mais leve. Sem tela de toque, o jogo é o mesmo da 0.39.0. O progresso salvo continua na versão 12.

Tempo de quadro na luta, em modo toque, com o processador 4x mais lento (média de duas rodadas, em ms):

| | 16:9 (640x360) | Tela larga (800x360) | A mais |
|---|---|---|---|
| Leve | 12,1 | 12,4 | 3% |
| Alta | 14,9 | 15,2 | 2% |

Primeira carga (visita nova, pela rede): 1,87 MB antes do título na 0.39.0 → 1,35 MB. O código é a maior parte (1,1 MB).

**Robô personalizado (v0.39.0)**: pronto e testado no PC. **Falta ver no Xbox.** O jogador monta o robô (cabeça, olhos, pescoço e costas,
pintura) na oficina dele, aberta de qualquer página da garagem. O robô pilota o Tatu, a Lebre, o Jabuti e o Titã, e anda no mapa de fases. Progresso
salvo na versão 12. Sem WebGL, o mapa usa o robô pintado.

Tempo de quadro no PC, média em ms (0.38.0 → 0.39.0):

| | Leve | Alta |
|---|---|---|
| Luta (canhão, nível 5) | 7,8 → 6,3 | 8,1 → 8,4 |
| Garagem, tanque | 5,3 → 5,5 | 8,9 → 9,5 |
| Mapa parado | 3,9 → 4,7 | 4,3 → 7,1 |
| Mapa, robô andando | 3,8 → 5,3 | 4,2 → 7,3 |
| Oficina do robô | 4,8 | 5,9 |

Figura 3D do mapa: 1 a 3 s para ficar pronta, em 16 partes e fora da linha principal; folha de 1008 x 2240 (9 MB). O maior intervalo entre
quadros enquanto ela nasce foi de 51 a 156 ms. Dez entradas e saídas: memória igual da segunda em diante.

**O piloto antigo continua pintado em:** ilustrações de vitrine da garagem (Lebre, Jabuti e Titã), cenas da história e fundo do menu.

**Diamante novo, troca de peças e melhorias mais fortes (v0.38.1)**: pronto e testado no PC. **Falta ver no Xbox.**

| Total por nível | 1 | 2 | 3 | 4 | 5 | Antes (0.38.0) |
|---|---|---|---|---|---|---|
| Dano | +15% | +27% | +38% | +49% | +60% | 8, 16, 25, 35, 45 |
| Vida, blindagem | +15% | +28% | +40% | +50% | +60% | 10, 20, 30, 40, 50 |
| Espera | -10% | -18% | -25% | -32% | -38% | -6, -12, -18, -24, -30 |
| Velocidade | +6% | +11% | +16% | +21% | +26% | 4, 8, 12, 17, 22 |

Vida dos inimigos e dos chefes das fases 4 e 5: +20%. Fases 1, 2 e 3 iguais. Bots com o canhão do Tatu e o Beija-flor:

| Fase | Poder recomendado (antes) | Partidas | Vitórias | Metralhadora | Raio | Tudo no nível 5 |
|---|---|---|---|---|---|---|
| 1 | 95 (95) | 80 | 72% | 60% | 85% | |
| 2 | 110 (105) | 20 | 85% | 85% | 95% | |
| 3 | 135 (135) | 20 | 90% | 90% | 80% | 100% (20) |
| 4 | 145 (150) | 40 | 82% | 75% | 55% | 92% (60) |
| 5 | 165 (175) | 60 | 82% | 90% | 95% | 90% (60) |

A fase 1 não mudou em nada: a 0.38.0 repetida deu 80% em 40 partidas (95% e 65%). É sorteio do bot, não efeito da versão.
Metralhadora e raio: 20 partidas por casa, só medidos. O raio na fase 4 (55%) é o ponto a olhar na TV.

**Garagem nova do Tatu e duas armas (v0.38.0)**: pronto e testado no PC. **Falta ver no Xbox.** O jogador escolhe a parte no próprio tanque; a
peça voa da bancada, encaixa e pode ser devolvida antes de comprar. O Tatu evolui também na partida, no menu e na tela de entrada. Metralhadora
giratória (1.500) e canhão de raio (2.400), cada arma com o próprio nível. Progresso salvo na versão 11.

Dano por segundo no PC, sem melhorias, com mira perfeita e alvos parados:

| | 1 alvo | 3 alinhados | 3 espalhados | Colosso | Turbo, 1 alvo |
|---|---|---|---|---|---|
| Canhão | 53,3 | 56 | 56 | 49,6 | 113,4 |
| Metralhadora giratória | 58,2 | 59,1 | 59,1 | 51,2 | 124,2 |
| Canhão de raio | 52,5 | 157,5 | 52,5 | 54,0 | 108,8 |

Vitórias dos bots na fase inteira (Tatu, Beija-flor automático, Poder recomendado, 20 partidas por linha):

| Fase (Poder) | Canhão | Metralhadora | Raio |
|---|---|---|---|
| 1 (100) | 95% | 65% | 75% |
| 2 (107) | 95% | 65% | 85% |
| 3 (136) | 70% | 40% | 80% |
| 4 (153) | 90% | 95% | 95% |
| 5 (157) | 90% | 95% | 85% |

Com mira perfeita as três empatam; nas mãos do bot, que erra a mira, a metralhadora rende menos nas fases 1 a 3.

Vaga-lume contra chefes: `danoChefe` subiu de 0,8 para **1,0**. Só a luta do chefe, 60 lutas por linha no Colosso e no Mamute, 20 nos outros:

| | Vaga-lume 0,9 | Vaga-lume 1,0 | Beija-flor |
|---|---|---|---|
| Colosso | 60% | **65%** | 70% |
| Fortaleza | 90% | **100%** | - |
| Mamute | 30% | **30%** | 65% |
| Polvo | 100% | **100%** | - |
| Arara | 100% | **100%** | - |

Tempo de quadro no PC, em ms:

| | 0.37.0 | Canhão | Metralhadora | Raio |
|---|---|---|---|---|
| Partida, Leve | 12,1 | 11,1 | 10,6 | 10,9 |
| Partida, Alta | 15,6 | 16,6 | 13,6 | 13,7 |

| | 0.37.0 | Página do Tatu | Bancada aberta |
|---|---|---|---|
| Garagem, Leve | 7,3 | 7,7 | 8,1 |
| Garagem, Alta | 26,5 | 10,9 | 12,4 |

Médias de três rodadas, Tatu no nível 5. As rodadas variam uns 3 ms entre si. Ao abrir a bancada há quadros isolados acima de 33 ms.

**Drone Vaga-lume e Apagão (v0.37.0)**: pronto e testado no PC. **Falta ver no Xbox.** O raio salta em até 3 inimigos (dano 15, 70% e 50% nos
saltos; 80% em chefes). O Apagão desliga os robôs a até 16 m por 2 s. A rajada da Arara agora espera ela terminar de virar.

Dano por segundo no PC, sem melhorias, com mira perfeita:

| | 1 alvo | 2 alvos | 3 alvos | Chefe (Colosso) |
|---|---|---|---|---|
| Vaga-lume | 32,3 | 54,8 | 71,0 | 24,0 |
| Beija-flor | 44,4 | 44,4 | 44,4 | 44,1 |
| Coruja | 44,6 | 44,6 | 44,6 | 54,8 |
| Abelha | 27,7 | 27,7 | 27,7 | 26,3 |

Vitórias dos bots no PC (Tatu, drone automático, Poder recomendado, 20 partidas por linha; 21 no Vaga-lume contra o Mamute):

| | Vaga-lume | Beija-flor | Coruja | Abelha |
|---|---|---|---|---|
| Colosso | 50% | 85% | 75% | 90% |
| Fortaleza | 95% | 95% | 95% | 100% |
| Mamute | 28% | 45% | 75% | 65% |
| Polvo e Arara | 100% | 100% | 100% | 100% |
| Ondas da fase 3 | 100% | 100% | 100% | 100% |
| Ondas da fase 4 | 95% | 90% | 100% | 100% |
| Ondas da fase 5 | 100% | 85% | 100% | 95% |

Nas ondas, os bots não mostram vantagem clara do Vaga-lume: quem dita o tempo é a chegada dos inimigos.

Tempo de quadro no PC (média de três rodadas), seis inimigos dormindo com o raio em 3, contra o Beija-flor na mesma cena: Leve 9,4 contra
9,0 ms; Alta 13,9 contra 12,4 ms.

**Barras de vida, tiros dos chefões e mira do drone (v0.36.1)**: pronto e testado no PC. **Falta ver no Xbox.** A cor da barra do chefe conta o
estágio e o dano deixa um rastro; o canhão de trás do Colosso, da Fortaleza e do Mamute vira para o alvo antes da bomba, que sai do seu tubo;
o tiro da Arara sai da ponta da arma do bico; a mira do drone treme menos e tem a opção Sensibilidade da mira.

Boca desenhada contra o tiro, no PC, o pior caso (chão plano e ladeira, alvo na frente e atrás):

| | Antes | Agora |
|---|---|---|
| Canhão de trás (os três) | 0,13 m e 101 graus | 0,05 m e 0,1 grau |
| Arara, arma do bico | 2,57 m e 12,4 graus | 0,13 m e 2,7 graus |
| Canhão da frente, alvo atrás | 180 graus | 17,9 graus (ladeira, 12 m); até 7,5 no plano |

Mira com mão simulada, tempo no alvo com tremor de 5 e de 12 graus: Beija-flor 84% para 99% e 44% para 67%; Abelha 87% para 99% e 47% para 68%;
Coruja 95% para 99% e 63% para 77%. Virar 120 graus: 0,82 s para 0,93 a 0,95 s.

Só a luta do chefe, bots no PC, vitórias antes e depois (21 lutas por linha; 42 nas fases 1 e 3):

| | Sozinho | Dupla |
|---|---|---|
| Fase 1, Poder 100 | 83% e 85% | 9% e 2% |
| Fase 2, Poder 107 | 100% e 95% | 42% e 47% |
| Fase 3, Poder 136 | 61% e 69% | 9% e 2% |
| Fase 4, Poder 120 | 100% e 100% | 100% e 100% |
| Fase 5, Poder 142 | 100% e 100% | 100% e 100% |

Tempo de quadro no PC com o chefe na tela: igual ao da 0.36.0, dentro da variação entre rodadas.

**Arara-robô e Orla do Rio aberta (v0.36.0)**: pronto e testado no PC. **Falta ver no Xbox.** Chefão que voa: turbina como ponto fraco,
bombas com sombra, canhão do bico, rasante, queda e pouso por cansaço. Abertura e vitória em filme, 9 falas, mapa com duas pinturas e
fim da orla com barreiras.

Só a luta da Arara, bots no PC, Poder 166 a 170 (a fase pede 175), 21 lutas por linha:

| | Vitória | Duração média (menor a maior) | Quedas | Por cansaço |
|---|---|---|---|---|
| Tatu, sozinho | 100% | 78 s (70 a 89) | 4,1 | 0,0 |
| Jabuti, sozinho | 100% | 121 s (109 a 133) | 5,7 | 0,0 |
| Lebre, sozinha | 100% | 115 s (94 a 138) | 4,1 | 0,3 |
| Tatu, dupla | 100% | 120 s (102 a 145) | 5,3 | 0,1 |

O bot venceu todas começando com a vida cheia. Só jogando dá para saber se ficou fácil.

Tempo de quadro no PC, em ms (média das duas rodadas), contra a luta do Polvo na mesma rodada: Leve 6,9 contra 6,5; Alta 9,3 contra 9,8.

**Abertura e vitórias das fases 1, 2 e 3 em filme (v0.34.0)**: pronto e testado no PC. **Falta ver no Xbox.** Abertura (46 s), Colosso (16 s),
Fortaleza (14,5 s) e Mamute (25,2 s), com robôs, Aurora, nave e o boneco do Vórtex, e a viagem do tanque pelo mapa. Agora toda cena da história
é filme; as paradas ficam de reserva.

Tempo de quadro no PC, em ms (média do plano mais pesado de cada filme), contra a luta do Mamute medida na mesma rodada:

| | Abertura | Colosso | Fortaleza | Mamute (filme) | Luta do Mamute |
|---|---|---|---|---|---|
| Leve 720p | 8,0 | 5,1 | 7,5 | 5,7 | 5,9 |
| Alta | 9,2 | 6,3 | 7,8 | 6,1 | 9,7 |

Quadros isolados ainda passam de 33 ms: na Alta, até 46 ms na abertura (o pior primeiro quadro de plano levou 41 ms, na marcha do exército);
na Leve, até 47 ms (pior primeiro quadro: 39 ms).

**Filmes da Fase 4 e vozes novas (v0.33.0)**: pronto e testado no PC. **Falta ver no Xbox.** A abertura (41,5 s) e a vitória (29,5 s) são
animadas com as peças do jogo, num palco separado da partida. Todas as 20 falas têm voz própria por personagem. Opções > Jogo > Rever filmes.

Tempo de quadro no PC (mediana, ms), o plano mais pesado contra a luta do Mamute medida na mesma rodada:

| | Plano mais pesado | Os outros planos | Mamute |
|---|---|---|---|
| Leve 720p | 6,7 (fundo do mar) | 3,3 a 5,0 | 7,0 |
| Alta | 11,4 (fundo do mar) | 4,7 a 7,9 | 11,1 a 11,5 |

Na Alta, o fundo do mar empata com o Mamute: não há folga. O primeiro quadro de alguns planos ainda leva de 20 a 40 ms.

**Polvo-robô e Terceira Ponte aberta (v0.32.0)**: pronto e testado no PC. **Falta ver no Xbox.** Chefe preso na pista com olho que abre e fecha,
2 a 3 tentáculos que o drone derruba, cenas de abertura e de vitória (sem voz ainda) e a Fase 4 no mapa. O tanque para 50 m antes do fim da
ponte: sem isso, quem chegava ao fim recebia o Polvo em cima e a luta não terminava.

Vitória dos bots, medida no PC, Fase 4 inteira com o chefe, Poder perto de 150, 60 partidas de cada. **As duas rodadas de ajuste foram usadas:**

| | 1ª rodada | 1ª, com o fim da ponte corrigido | 2ª rodada (rajada 25) | **Final (rajada de volta a 9)** | Meta |
|---|---|---|---|---|---|
| Tatu | 77% | 97% | 95% | **100%** | 55% a 85% (**passou do teto**) |
| Jabuti | 45% | 38% | 48% | **50%** | 40% ou mais |
| Tatu, dupla (drone atira pouco e mal) | - | - | 5% | **38%** | só medir |

A 2ª rodada tirou Rinocerontes da onda 6 e subiu a rajada do Polvo de 9 para 25. A rajada quase não mudou o Tatu e derrubou a dupla (só com o
chefe: 2 vitórias em 8, contra 8 em 8), então essa metade foi desfeita.

Por que o Jabuti perdia: os grupos de 5 Rinocerontes das ondas 4 e 6 (trocados por Besouros, venceu 8 de 8). Ladeira, alcance, Mosquitos e
velocidade não explicam. Ele recarrega em 1,25 s contra 0,75 s do Tatu, então apanha de mais inimigos ao mesmo tempo, e o conserto do drone é
fixo, o que vale metade numa vida de 840. A ficha dele não mudou.

**Tela "Escolha a fase" nova (v0.31.0)**: pronta e testada no PC. **Falta ver no Xbox.** Pintura única, marcadores pequenos e rodapé.
Interface: 19,5% da tela (antes 27 a 28%). Canvas do mapa: 7,9 MB em Alta e 3,5 MB em Leve (antes 15,8 e 7,0). 

**Terceira Ponte, parte 1 (v0.30.0)**: cenário, pista de ponte e 6 ondas, prontos e testados no PC. **Falta ver no Xbox.** O chefão e a
história entraram na v0.32.0.

Vitória dos bots, medida no PC, Poder perto de 150, 60 partidas de cada com o Tatu. As duas rodadas de ajuste foram usadas:

| | Vitória | Onde mais perdeu |
|---|---|---|
| Tatu, primeira versão | 100% | - |
| Tatu, 1ª rodada | 88% | onda 4 |
| **Tatu, final** (meta: 55% a 85%) | **72%** | onda 6 (13 de 17) |
| Tatu, dupla (drone atira pouco e mal) | 5% | onda 4 (33 de 57) |
| Jabuti, 75 partidas | 8% | onda 6 |

**Resolvido na v0.32.0** (Jabuti: 8% sem chefe na v0.30.0, 50% com chefe agora).

Desempenho no PC, 10 inimigos (2 Mosquitos), fase 4 contra fase 3: Leve 720p, 6,6 a 6,9 ms contra 7,2 a 9,9 ms por quadro; Alta, 8,4 a
9,0 ms contra 9,2 a 12,0 ms. Memória: Leve, 68 MB contra 82 MB; Alta, 238 MB contra 232 a 245 MB.

**Mosquito-robô (v0.29.0)**: pronto e testado no PC. **Falta ver no Xbox.** Voa, paira perto do drone, avisa (o olho brilha) e
solta um dardo que tira 35 de energia do drone; não tira vida de ninguém. Acertá-lo no aviso cancela o dardo; andar com o tanque
desvia. Fase 2 (ondas 3 e 5) e fase 3 (ondas 3, 5 e 6), somado às ondas. Nenhum Besouro saiu.

Vitória dos bots, medida no PC, Tatu, mesmo Poder, 100 partidas de cada (o ruído de um lote é de uns 10 pontos):

| | 0.28.0 | 0.29.0 | Diferença |
|---|---|---|---|
| Fase 2, drone automático (Poder 107) | 95% | 90% | -5 pontos |
| Fase 2, dupla (drone atira pouco e mal) | 50% | 53% | +3 pontos |
| Fase 3, drone automático (Poder 136) | 79% | 80% | +1 ponto |
| Fase 3, dupla | 5% | 4% | -1 ponto |

| Dardos por partida | Avisos | Soltos | Cancelados | Acertaram | Erraram |
|---|---|---|---|---|---|
| Drone automático, fases 2 e 3 | 0 | 0 | 0 | 0 | 0 |
| Fase 2, dupla | 1,28 | 0,60 | 0,68 | 0,44 | 0,16 |
| Fase 3, dupla | 0,95 | 0,41 | 0,54 | 0,34 | 0,07 |

Só o miolo do drone conta como acerto (`voador.dardo.miolo` 0,45): com o desenho todo, quem desviava andando para a frente ainda
levava o dardo de raspão.

Desempenho no PC, Leve 720p, 3 medidas de cada: 10 inimigos na 0.28.0, 7,4 a 7,6 ms por quadro; 8 inimigos mais 2 Mosquitos na 0.29.0,
7,5 a 7,6 ms. Inteiro na tela em 100% dos quadros, andando as fases 2 e 3 de ponta a ponta com dois Mosquitos.

**A decidir:** com o drone automático o Mosquito cai em cerca de 1,4 s e nunca chega a avisar; quem joga sozinho quase não o vê agir.

**Robô Titã (v0.28.0)**: postura, tiro básico e som, prontos e testados no PC. **Falta ver no Xbox.** Corpo quase em pé na
ladeira (até 8 graus) com os pés no chão; punhos-foguete no RT, uma mão de cada vez; Salva do Ombro no LB; passos no lugar do
motor de tanque.

Vitória dos bots, medida no PC, mesmo Poder:

| | 0.27.1 | 0.28.0 | Diferença |
|---|---|---|---|
| Fase 2 (Poder 106) | 63,5% de 200 (70% e 57%, em dois lotes de 100) | 71,7% de 60 | +8,2 pontos |
| Fase 3 (Poder 142) | 87,7% de 130 | 100% de 60 | +12,3 pontos |

Aceito assim em 26/12/2026 (meta nova: até 15 pontos na fase 2 e nada abaixo de 85% na fase 3). Na fase 3 a folga vem da
postura (em pé, ele leva cerca de 20% menos dano nas ondas) e da salva. Na fase 2 o resultado depende muito do ponto do mapa em
que o chefão cai (de 8% a 100% de vitória, nas duas versões): por isso dois lotes iguais de 100 partidas variaram 13 pontos.

**Dano da Formiga (v0.27.1)**: pronto e testado no PC. **Falta ver no Xbox.** Acende a 1,5 m, dano 70 no tanque (cerca de 26 dos 300 do
Tatu na fase 2 e 39 na fase 3), com teto de 15% da vida cheia por explosão: um trio tira no máximo 45%. Na base e nos inimigos
continua 40.

Vitória dos bots, medida no PC, mesmo Poder:

| Drone automático | 0.27.0 | 0.27.1 | Diferença |
|---|---|---|---|
| Fase 2 | 97,3% de 225 | 95,1% de 225 | -2,2 pontos |
| Fase 3 | 84,0% de 100 | 82,0% de 100 | -2,0 pontos |
| Defenda a Base, Cânion | 93,3% de 60 | 91,7% de 60 | -1,7 ponto |
| Defenda a Base, Neve | 95,0% de 60 | 98,3% de 60 | +3,3 pontos |

| Dupla (drone atira pouco e mal) | 0.26.0 | 0.27.1 |
|---|---|---|
| Fase 1 | 7,0% de 100 | 4,0% de 100 |
| Fase 2 | 38,0% de 100 | 37,0% de 100 |
| Fase 3 | 2,9% de 102 | 4,0% de 100 |

**Formiga-bomba (v0.27.0)**: pronta e testada no PC. **Falta ver no Xbox** (só depois do teste de 1080p).
Vitória dos bots, mesmo Poder, medida no PC:

| | Antes (0.26.0) | Depois (0.27.0) | Diferença |
|---|---|---|---|
| Fase 2 (Poder 107) | 94,7% de 150 | 94,0% de 150 | -0,7 ponto |
| Fase 3 (Poder 136) | 93,3% de 150 | 91,7% de 120 | -1,7 ponto |
| Defenda a Base, Cânion (Poder 124) | 90,7% de 75 | 95,0% de 40 | +4,3 pontos |
| Defenda a Base, Neve (Poder 136) | 95,3% de 150 | 97,5% de 40 | +2,2 pontos |

Nenhuma onda travada nas partidas medidas. O sorteio sozinho explica diferenças desse tamanho.
**Correção (v0.27.1):** essas partidas usaram o controle 2 com mira perfeita no drone, não o drone automático. Com um Jogador 2 de
verdade ela chega ao tanque; por isso vida, tranco, quantidade e lugar de surgir ficam como estão.

Desempenho no PC, Leve 720p, com espera da placa de vídeo a cada quadro (por isso maior que nas tabelas antigas): 10 inimigos na
0.26.0, 7,0 a 11,2 ms; 6 formigas em cadeia sem parar mais 4 inimigos na 0.27.0, 14,4 a 24,1 ms (cerca do dobro). São as seis
explosões ao mesmo tempo: 4 inimigos com seis explosões grandes na 0.26.0 já davam 10,4 ms. Com 10 inimigos, a 0.27.0 dá 7,4 ms.

**Mamute novo, de lado (v0.26.0)**: pronto e testado no PC. **Falta ver no Xbox** (só depois do teste de 1080p).
Contra a 0.25.0, medido no PC, na luta em fúria (dois ensaios de cada, com a máquina livre):

| | ms por quadro | `drawImage` por quadro | Todas as telas | Imagens |
|---|---|---|---|---|
| Leve 720p | 3,4 e 4,0 → 3,6 e 4,0 | 125 e 128 → 124 e 123 | 49,0 e 49,5 → 50,5 MB | 30,8 → 30,8 MB |
| Alta 1080p | 5,9 e 5,8 → 6,6 e 6,9 | 188 e 163 → 161 e 179 | 146,1 → 153,8 MB | 79,5 → 79,4 MB |

Piora: na Alta, cerca de 0,9 ms por quadro e 7,7 MB de telas. Na Leve a diferença ficou dentro da variação entre ensaios.
O círculo de acerto da torre não mudou: cobre 67,5% do desenho; com x 0,2 cobriria 71,4% (ganho de 3,9 pontos, abaixo dos 5 combinados).

**Explosões, fogo, fumaça e poeira desenhados (v0.25.0)**: pronto e testado no PC. **Falta ver no Xbox** (só depois do teste de 1080p).
Contra a 0.24.0, no PC, mesma cena com explosões em sequência, chefes em fúria (dois ensaios de cada):

| | ms por quadro | `drawImage` por quadro | Telas dos efeitos |
|---|---|---|---|
| Leve 720p, Colosso | 3,9 e 4,0 → 3,5 e 3,5 | 112 e 105 → 116 e 91 | 12,2 → 3,2 MB |
| Leve 720p, Fortaleza | 3,6 e 3,8 → 2,9 e 3,0 | 105 e 111 → 96 e 97 | 12,2 → 3,2 MB |
| Leve 720p, Mamute | 3,5 e 3,4 → 3,1 e 3,4 | 113 e 107 → 119 e 122 | 12,2 → 5,0 MB |
| Leve 720p, Defenda a Base | 2,8 e 2,7 → 2,6 e 2,6 | 92 e 86 → 92 e 96 | 12,2 → 3,2 MB |
| Leve 1080p, Colosso | 5,8 e 6,2 → 5,5 e 5,3 | 139 e 139 → 114 e 126 | 21,5 → 6,0 MB |
| Leve 1080p, Fortaleza | 5,6 e 5,2 → 4,9 e 4,5 | 96 e 105 → 88 e 93 | 21,5 → 6,0 MB |
| Leve 1080p, Mamute | 5,2 e 5,2 → 4,5 e 4,9 | 102 e 112 → 93 e 119 | 21,5 → 9,3 MB |
| Leve 1080p, Defenda a Base | 4,4 e 4,5 → 3,7 e 3,8 | 93 e 94 → 94 e 91 | 21,5 → 6,0 MB |
| Alta 1080p, Colosso | 6,3 e 6,1 → 6,2 e 6,0 | 244 e 242 → 184 e 188 | 4,9 → 6,0 MB |
| Alta 1080p, Fortaleza | 6,1 e 5,1 → 4,7 e 5,0 | 248 e 243 → 119 e 119 | 4,9 → 6,0 MB |
| Alta 1080p, Mamute | 5,4 e 5,5 → 5,3 e 5,7 | 290 e 259 → 174 e 160 | 4,9 → 9,3 MB |
| Alta 1080p, Defenda a Base | 3,8 e 3,9 → 3,9 e 3,7 | 169 e 173 → 127 e 117 | 4,9 → 6,0 MB |

Piora: na Leve 720p com o Mamute são uns 10 desenhos a mais por quadro, e na Alta a memória sobe 1,1 MB (4,4 com o Mamute, pela
explosão azul). **As duas camadas de bolinhas da Leve saíram**: com menos figuras, desenhar direto custou 0,2 a 0,6 ms contra 1,0 a 1,3 ms
das camadas em 1080p, e elas ocupavam 7,4 MB (720p) ou 16,6 MB (1080p). Só existem ainda na chave "Efeitos antigos".

**Colosso novo, de lado (v0.24.0)**: pronto e testado no PC. **Falta ver no Xbox** (só depois do teste de 1080p da v0.23.1).
Antigo contra novo, no PC, na luta em fúria (dois ensaios; a diferença de tempo ficou dentro da variação entre ensaios):

| | ms por quadro | `drawImage` do chefe por quadro | `drawImage` ao refazer a rodagem | Telas do chefe |
|---|---|---|---|---|
| Leve 720p | 3,6 e 3,6 → 3,5 e 4,1 | 12 → 18 | 10 → 16 | 3,0 → 3,9 MB |
| Leve 1080p | 5,3 e 5,6 → 5,5 e 5,6 | 12 → 18 | 10 → 16 | 6,4 → 8,6 MB |
| Alta 1080p | 5,7 e 5,9 → 6,1 e 5,7 | 18 → 26 | 8 → 16 | 8,6 → 11,5 MB |

**Caixa de acerto do Colosso: proposta RECUSADA** (25/12/2026). Era descer o círculo da torre para (-0,45; 1,5) e pôr chanfro 1,5 no
casco. O ganho é pequeno (acerto sem desenho de 13% para 10%) e mexe na física. Fica como está.

**Tela preta ao recarregar no Xbox (relato na v0.18.0)**: a v0.18.1 alivia a abertura e trata a perda da imagem, mas a
causa **não foi reproduzida** no PC. No Xbox real, em 25/12/2026 (v0.21.0), foram 5 recargas seguidas **sem tela preta**.
Fica aberto até completar algumas semanas de uso sem voltar.

**Opção de resolução (v0.23.1)**: pronta e testada no PC. **Falta ver no Xbox** (roteiro no topo de `docs/TESTE-XBOX.md`).
Leve em 720p contra 1080p, no PC, em MB (telas guardadas + imagens):

| Cena | 720p | 1080p | Cena | 720p | 1080p |
|---|---|---|---|---|---|
| Menu | 74 + 45 | 60 + 45 | Chefe da fase 1 | 54 + 31 | 107 + 31 |
| Garagem (todas as páginas) | 80 + 45 | 102 + 45 | Chefe da fase 2 | 54 + 29 | 109 + 29 |
| Defenda a Base | 50 + 25 | 103 + 25 | Chefe da fase 3 | 57 + 31 | 115 + 31 |

Abertura com o processador 4x mais lento, mediana de 7: 5,0 s contra 5,1 s até a primeira imagem; pico de telas + imagens
118 MB contra 124 MB. Desenho por quadro nos chefes: 5,9 / 4,6 / 6,2 ms contra 6,8 / 8,3 / 9,5 ms.
O limite das peças de menu (`memoriaUi`, 14 milhões de pixels) foi mantido em 1080p: por isso o menu gasta menos, mas repinta
peças ao trocar de tela (tranco de uns 20 ms no PC, contra 3 em 720p). Tirar o tranco custaria uns 90 MB.

**Torres e apoio aéreo pintados (v0.23.0)**: prontos e testados no PC. **Falta ver na TV** (roteiro no topo de
`docs/TESTE-XBOX.md`): nada desta versão foi medido no Xbox. No PC, cena com 3 torres e uma aeronave (Leve / Alta), ms de desenho por
quadro: Tatu 3,1 contra 3,7 por código / 4,4 contra 5,4; Jabuti 2,4 contra 2,6 / 4,1 contra 4,5; Lebre 2,6 contra 2,9 / 3,7
contra 4,1. São 5 a 13 `drawImage` a mais e, na fase 1 com o Tatu, 1,5 MB (Leve) ou 6,6 MB (Alta) a mais de memória.

**Desempenho no Xbox (v0.22.0): resolvido.** Resultado do Xbox real em **25/12/2026**, v0.22.0, Automática → Leve, 1280x720. O
jogador confirmou: "ficou liso".

| Etapa | ms | Etapa | ms |
|---|---|---|---|
| **Referência** (variação 1%) | **16,8** (60 FPS) | 1920x1080 | 16,8 |
| Suavização alta (antes) | 34,0 (29 FPS) | Sem cache do chão | 36,0 |
| Chefe por `<img>` (antes) | 16,6 | JS | 4 a 6 |

A causa era a **suavização alta** que ficava ligada depois da cena de abertura e da garagem. A hipótese da `<img>` foi
**descartada**. Fica a regra: preparar peça em suavização alta só fora da tela, e nunca desenhar `<img>` na partida.

<details><summary>Histórico: a medida de antes da correção (v0.21.0)</summary>

Resultado do Xbox real em **25/12/2026** (v0.21.0; perfil **Alta escolhido à mão**, 1920x1080; placa
`SraKmd Direct3D11 vs_4_1 ps_4_1`; Edg/150). Mediana em ms por quadro, luta do Colosso em fúria:

| Etapa | ms | Etapa | ms |
|---|---|---|---|
| Tudo ligado (1ª etapa) | 175,0 | Tudo ligado, de novo | 99,1 |
| Tudo desligado | 16,7 | Tudo ligado + 60 crateras | 101,2 |
| Sem chefe | 49,8 | Sem HUD | 99,7 |
| Sem partículas | 72,8 | Sem objetos | 100,0 |
| Sem fúria | 78,6 | Sem destroços | 100,7 |
| Sem fumaça | 83,4 | Sem crateras no contorno | 101,0 |
| Sem marcas | 83,6 | Sem vinheta | 102,5 |
| Sem brilhos | 84,3 | Sem tremor | 113,2 |
| Sem projéteis | 89,8 | Sem cache do chão | 164,0 |
| Sem fundos | 96,4 | | |

O JS levava de 8 a 11 ms; o resto era fora dele. A 1ª etapa saiu inflada (a referência era ~99 ms, 10 FPS).

</details>

**Próximo pacote:** inimigo voador (imagem em aprovação). Fora por enquanto: WebGL (não fez falta), versão instalável, personagens novos.

---

## Menus e identidade (v0.9.0)

| Item | Status | Combinado em | Conferido |
|---|---|---|---|
| Nome **Steel Fauna** | **feito** | v0.9.0 | Textos, páginas e docs. O repositório e o endereço continuam `tanque-coop`. |
| Sistema de componentes (botão-objeto, foco, dicas, painéis, pílula) | **feito** | v0.9.0 | `src/engine/ui/` + `data/ui.js`. |
| Tela de título com ilustração e logotipo | **feito** | v0.9.0 | `telas.js`, `ui/logo.js`. Desde a v0.10.1 o logotipo é a imagem do usuário (`assets/logo/`) e o título tem ilustração nova; o logotipo por código ficou como reserva se a imagem faltar. |
| Redesenho de ativação, entrada, menu, opções, pausa, resultado e alinhamento do mapa | **feito** | v0.9.0 | Todas usam os mesmos componentes. |
| Vitrine da garagem com ilustrações | **feito** | v0.9.0 | Tatu, Jabuti e Lebre na v0.9.0; drone Beija-Flor na v0.9.1. |
| Aurora como guia nos menus | **feito** | v0.9.0 | Primeira visita a cada tela; interruptor `aurora.guia` em `data/ui.js`. |

---

## Imagens pendentes (o usuário gera no Nano Banana)

| Item | Status | Conferido |
|---|---|---|
| `vitoria-colosso`, `vitoria-fortaleza`, `vitoria-mamute` (Tatu verde + drone) | **feito** | Confirmado pelo usuário; reprocessadas na v0.9.0. |
| `abertura-04` (drone voando) | **feito** | Confirmado pelo usuário; reprocessada na v0.9.0. |
| `titulo` | **feito** | Em uso no título, no menu, nas opções e na ativação. |
| `vitrine-tatu`, `vitrine-jabuti`, `vitrine-lebre` | **feito** | Em uso na garagem, na entrada e no menu. |
| `vitrine-drone` | **feito** | Processada na v0.9.1. Em uso na garagem, na entrada e no menu. |
| Referência do bombardeiro e dos jatos | **feito** | `imagens/referencias/bombardeiro.jpeg` e `jatos.jpeg` existem e as aeronaves foram redesenhadas a partir delas (v0.8.2, commit `7c63e40`). |
| Retratos com expressões `retrato-vortex` e `retrato-aurora` (fundo magenta) | **feito** | v0.14.1: recortados por expressão (Vórtex normal e bravo com fumacinhas; Aurora feliz e preocupada), em uso em todas as falas com retrato. |
| Peças do Titã para o teste (`imagens/pecas/tita-pecas.jpeg`) | **feito** | v0.14.1: 13 peças recortadas e montadas (veja "Titã com peças IA" abaixo). |
| Ilustrações da Base Esperança (`base-1-inteira` a `base-5-ruina`) | **feito** | v0.19.0: cinco estágios em uso nas 3 fases bônus (a imagem única da v0.14.2 saiu do jogo). |
| Peças do Titã **de perfil** (se o teste agradar) | **substituído** | O Nano Banana não desenha perfil exato; na v0.14.3 o caminho passou a ser repintar as peças por código (linha abaixo). |
| **Folha do Titã repintada** (`imagens/pecas/tita-folha-repintada.png`, a partir de `tita-folha-para-repintar.png`) | **pendente** | v0.14.3: exportação e volta prontas e testadas com uma repintura de teste. v0.14.4: a folha foi reexportada com o **design novo** (34 peças, 5120x2880, mais `tita-montado-referencia.png`); falta a repintura de verdade e rodar `python ferramentas/processar_cenario.py repintura tita`. |
| Referências dos novos drones e do Titã | **feito** | Usadas: Coruja e Abelha na v0.12.0, Titã (vitrine `imagens/garagem/vitrine-tita.jpeg`) na v0.13.0. |

---

## Som profissional (v0.17.0 a v0.18.0)

| Item | Status | Combinado em | Conferido |
|---|---|---|---|
| Bibliotecas em `sons/bibliotecas/` (Sonniss GDC 2026, Kenney, Pixabay) fora do git | **feito** | v0.17.0 | `.gitignore`. |
| Sonniss completa (347 de 347 WAV da Filelist oficial) | **em andamento** | v0.17.1 | 344 de 347: os 84 que faltavam das partes 2 e 5 foram extraídos dos ZIPs (caminhos de até 303 letras). Faltam 3 da Sonik Sound Library (ambiências espanholas), que estão na parte 3 ou 4: os ZIPs dessas partes não estão no PC — baixar de novo `Sonniss.com-GDC2026-GameAudioBundle3of5.zip` e `...4of5.zip` só se quiser esses 3. |
| Candidatos novos (v0.17.1) | **feito** | v0.17.1 | 56 acrescentados no fim das listas (selo NOVO), `preparar --novos` não mexe nos já ouvidos; as 30 escolhas conferidas (mesmo arquivo, fonte e trecho). Filtro "Só eventos sem escolha". |
| Índice medido das bibliotecas (duração, LUFS, pico, graves/agudos, trechos) | **feito** | v0.17.0 | `sons/indice-bibliotecas.json` / `.tsv`, 632 arquivos, `ferramentas/sons/sons.py catalogar`. |
| Lista de todos os eventos de som e onde tocam | **feito** | v0.17.0 | `docs/EVENTOS-SOM.md` (100 eventos; 6 novos que hoje são mudos ou emprestados). |
| 3 a 5 candidatos por evento, tratados (corte, fade, laço, loudness por categoria, MP3) | **feito** | v0.17.0 | `ferramentas/sons/candidatos.py` + `sons.py preparar` -> `sons/candidatos/` (fora do git, refeito pelo script). |
| Página de escuta com controle, "em contexto" e escolhas em JSON | **feito** | v0.17.0 | `ferramentas/escuta.html` (atalho `ferramentas/escuta.bat`). Testada no PC; ninguém ouviu ainda. |
| Licença de cada arquivo candidato | **feito** | v0.17.0 | `docs/LICENCAS-AUDIO.md` (Sonniss proíbe usar para treinar IA; nada foi feito disso). |
| Pôr no jogo as escolhas novas (7 a mais: 37 no total) | **feito** | v0.19.0 | 31 efeitos e 6 músicas em arquivo. `foguetes_leque` ("mantem o original") segue sintetizado. `sons/escolhas-audio.json` não foi alterado nem publicado. |
| **Escolher de ouvido** e salvar `sons/escolhas-audio.json` | **em andamento** | v0.17.0 | 30 escolhidos + 2 notas "mantenha o de hoje" (garagem_compra, sair_lobby); 68 eventos sem escolha seguem sintetizados. Só o usuário pode (o Claude não ouve). |
| **Parte 2: pôr os sons escolhidos no jogo** (pular o atraso de 12 ms do MP3, laços pelos pontos do manifesto, orçamento < ~15 MB) | **feito** | v0.17.0 | v0.18.0: `sons.py aplicar` -> `assets/sons/` (24 efeitos + 6 músicas, 9,45 MB; com as falas, 10,1 MB de áudio) e `data/audio/arquivos.js`. Laço conferido (chefão: 78,612 a 146,692 s no buffer = manifesto + 0,012 s). |
| Mistura em ficha (`data/audio/mistura.js`): grupos, variação, vozes com prioridade, música abaixa, limitador | **feito** | v0.18.0 | Medido no PC: pico na saída −3,2 dBFS (chefão Fase 3, dupla, 11 inimigos, tempo real, 15 vozes de efeito); −1,8 dBFS com todos os volumes no máximo em tempo acelerado (24 vozes, o limite). Prioridade: enchendo de tiros, 0 avisos e 0 interface cortados. |
| Arquivo que falha toca o sintetizado; chave "Sons antigos" no laboratório | **feito** | v0.18.0 | Pasta inexistente: 24 falhas, efeito e música "campos" sintetizados tocaram, sem travar. |
| Música no Xbox: só a faixa atual decodificada, troca sem engasgo | **feito (PC)** | v0.18.0 | PC: decodificar 0,20 a 0,39 s por faixa, fora do quadro (0 tarefas longas, maior intervalo entre quadros igual ao sem troca); memória 24 a 52 MB, até 100 MB nos 1,6 s de troca. **Falta ver no Xbox** (decodificar lá é mais lento; a faixa anterior segue tocando enquanto isso). |
| **Ouvir no jogo e acertar `ajusteArquivo`** | **pendente** | v0.18.0 | Os ajustes em dB foram medidos (energia do arquivo x sintetizado), não ouvidos. |

---

## Conteúdo combinado

| Item | Status | Combinado em | Conferido |
|---|---|---|---|
| **Equipamentos na garagem** — v0.11.0 (parte 1) | **feito** | v0.10.3 | Encaixes LB/RB + 2 módulos no tanque e A/B/X + 2 módulos no drone; tela EQUIPAR; save v6 com migração; 11 módulos; números finais por bots em `docs/PROPOSTA-EQUIPAMENTOS.md` (seção 0). Pé no Chão virou o módulo comum Esteira Grudenta; Buzina e Anjinho ficaram de fora. |
| **Ativos novos** Chicletão, Mola Maluca, Guarda-chuva de Aço, Chuva de Estalinhos, Bexiga de Tinta — v0.11.2 | **feito** | v0.11.0 | Fichas em `data/equipamentos/`, desenho em `src/game/efeitos-ativos.js` (pré-desenhado; grupo "Habilidades novas" no laboratório). Números finais e bots em `docs/PROPOSTA-EQUIPAMENTOS.md` (seção 0b). Falta ver no Xbox real. |
| **Espantalho** (equipamento) | **pendente** | v0.11.0 | Ficou fora da v0.11.2. |
| Desenho dos ativos **guardados** no tanque/drone (pote de chiclete, guarda-chuva fechado, cestinha de estalinhos, bexiga pendurada) | **pendente** | v0.11.0 | A v0.11.2 mostra cada ativo só quando é usado (como os da v0.11.0). |
| Conserto quase obrigatório na fase 3 (bots sem Conserto perdem mesmo no máximo) | **pendente** | v0.11.2 | Visto nos bots da v0.11.2 (drone com A e B vazios: 0/6). Decidir se é para ser assim. |
| Drones compráveis **Coruja** (atiradora de longe) e **Abelha** (curandeira), com melhorias próprias | **feito** | — | v0.12.0: fichas em `data/suportes/`, desenho por partes em `src/engine/arte-drones.js`, mini-abelhas em `src/game/mini-abelhas.js`, garagem com uma página por drone, save v7. Bots e números em `docs/PROPOSTA-EQUIPAMENTOS.md` (seção 0c). Falta ver no Xbox real. |
| Versão **pintada** da Abelha (corpo, arma, hélices, mini-abelhas) | **feito** | v0.19.0 | `pintado-drone abelha`; o desenho por código fica de reserva (ficha ou chave "Drones por código"). |
| Drone **Vaga-lume** (grupos) e poder **Apagão** | **feito** | v0.37.0 | Quarto drone da garagem, 2.800; Apagão avulso por 900. Falta ver na TV. |
| Vaga-lume contra o Colosso e o Mamute | **feito** | v0.37.0 | v0.38.0: `danoChefe` de 0,8 para 1,0. Os bots vencem 65% e 30%, ainda abaixo do Beija-flor (70% e 65%). |
| **Rinoceronte e Besouro pintados** (inimigos) | **feito** | v0.20.0 | `pintado-tanque rinoceronte` e `besouro`; o desenho por código fica de reserva (ficha ou chave "Tanques por código"). |
| **Beija-flor e Coruja pintados** | **feito** | v0.21.0 | `pintado-drone beija-flor` e `coruja`; asas, chamas dos jatinhos e olho que acompanha a mira são campos opcionais do motor. O desenho por código fica de reserva (ficha ou chave "Drones por código"). |
| Tiro da mira manual que bate na lombada (Abelha a 22 m: 0 de 38, igual na v0.18.2) | **não é defeito** | v0.19.0 | O tiro acerta o chão antes do alvo; explica o "0 acertos" sem causa anotado na v0.18.2. |
| Coruja e Abelha **mais lentas** contra o chefe que o Beija-flor com Turbo (bots no máximo: 51 e 64,5 s × 39 s no Tatu) | **feito** (Coruja) | v0.12.0 | v0.12.1: a Coruja é a especialista em chefes (`danoChefe` ×1,4): 39,5 s no Tatu. A Abelha continua mais lenta (64,5 s), de propósito: o papel dela é segurar o tanque vivo. |
| Desenho por código dos drones na garagem (só aparece se faltar a ilustração) é grande e simples | **pendente** | v0.12.0 | Visto no exemplo 18 do COMO-PERSONALIZAR (hoje "Joaninha"). Os 4 drones do jogo têm ilustração. |
| **Robô Titã**: mísseis (~60% de acerto), soco-foguete, salto com jato, chuva de mísseis, ~4000 diamantes | **feito** | — | v0.13.0: ficha `data/veiculos/tita.js`, desenho por partes `src/engine/arte-tita.js` (pernas andam, jatos, punho voa), efeitos `src/game/efeitos-tita.js`, Soco-Foguete e Pulo a Jato como peças de qualquer tanque, vitrine processada, save v8. Bots na PROPOSTA-EQUIPAMENTOS (0d). Falta ver no Xbox real. |
| Bots quase não usam o Pulo a Jato em combate | **pendente** | v0.13.0 | O equilíbrio do pulo foi visto à mão; o bot só pula para fugir. |
| Ajustes do Titã: nome do veículo no HUD, bolha do Escudo do tamanho de cada veículo, lançador com as pontas dos mísseis, Titã 25% maior | **feito** | v0.13.1 | `src/game/hud.js` (nomeVeiculo), `src/engine/veiculo.js` (bolha e caixaDesenho), `src/engine/arte-tita.js` (pecaLancador, escala), `data/veiculos/tita.js`. Bots na PROPOSTA-EQUIPAMENTOS (0d). |
| **Base Esperança ilustrada** na fase bônus: intacta/danificada pela vida, piscar e pedacinhos no dano, queda escurecida | **feito** | v0.14.2 | `src/engine/base-defesa.js`, `data/bonus/base-esperanca.js`, `ferramentas/processar_base.py`. Capturas nas 3 fases (`capturas/v0.14.2/`). Neve no telhado desligada na v0.14.3 (faixas lisas; o recurso continua no motor). |
| **Titã: redesenho profissional das peças** (34 peças, juntas no centro, movimento secundário, design antigo na ficha) | **em andamento** | v0.14.4 | `src/engine/arte-tita-novo.js`, `visual.robo.design`/`movimento` em `data/veiculos/tita.js`. Capturas em `capturas/v0.14.4/`. **Falta o coordenador aprovar** o design novo; aprovado, o antigo pode sair. |
| **Repintar peças de veículo**: folha das peças por código (fundo magenta, mapa com máscaras) e volta pela forma original | **feito** | v0.14.3 | `ferramentas/exportar_pecas.py` + `exportar-pecas.html/.js`, `ferramentas/repintar_pecas.py`, `ArteTitaRepintada` em `src/engine/arte-tita.js`. |
| **Retratos dos personagens sem moldura**, com expressão por fala e balanço ao falar | **feito** | v0.14.1 | `src/engine/cenas.js` (desenharRetrato), `data/historia/personagens.js` (retratos, expressao, escalaRetrato), `expressao` nas cenas, nos chefes e em `data/ui.js` (aurora.expressoes); validado em `src/game/validar.js`. Capturas: abertura, 3 vitórias, 3 chefes, guia da Aurora. |
| **Tatu pintado** (três vistas laterais) + script reutilizável para tanques | **feito** | v0.16.0 | `src/engine/arte-tanque-pintado.js`, `ferramentas/processar_tanque_pintado.py` (`processar_cenario.py pintado-tanque <id>`), `data/veiculos/partes/tatu-pintado.js`; padrão do Tatu, reserva pela chave "Tanques por código". Capturas em `capturas/v0.16.0/`. v0.16.1: piloto se esconde e escotilha fecha ao capotar, folha 0°–360° (`capturas/v0.16.1/`). v0.16.2: **Jabuti pintado** (padrão do Jabuti; `data/veiculos/partes/jabuti-pintado.js`, `capturas/v0.16.2/`). v0.16.3: **Lebre pintada** e ordem de tamanho Tatu < Lebre < Jabuti < Titã (`capturas/v0.16.3/`). Próximos: inimigos com o mesmo script (faltam as três imagens de cada). |
| **Titã pintado** (estilo da vitrine) montado das vistas laterais: folha de giro (braço) + vista sem braço (resto) | **feito** | v0.15.0 | v0.15.1: polido e **padrão** (`visual.modo: 'pintado'`): joelheira presa na canela + caixa do joelho, contorno nas bordas de corte, caminhada com peso (`visual.robo.pintado`), lançador no encaixe da arte com mísseis saindo da boca, 12% maior. Código de reserva: `'codigo'` ou chave "Titã por código". Capturas em `capturas/v0.15.1/`. |
| **Titã com peças IA** (teste): mesmo esqueleto e animação, peças do Nano Banana | **feito** (teste) | v0.14.1 | `ArteTitaPecas` em `src/engine/arte-tita.js`, `ferramentas/processar_pecas.py`, `data/veiculos/partes/tita.js`; `visual.modo` 'codigo' (padrão) / 'pecas'; chave "Titã com peças IA" no laboratório. **Decidir** se vira o padrão (o relatório da v0.14.1 diz o que não encaixou). |
| Avisos de bomba do Mamute têm quase a cor do Escudo (#3fb6ff × #5fd3ff): dois círculos azuis grandes no chão (círculo + anel que fecha) que parecem uma bolha | **pendente** (sugestão) | v0.13.1 | Visto na captura `partida-chefe-chuva.jpg` da v0.13.0: não era o Escudo. Fora do escopo fechado da v0.13.1; trocar a cor em `data/chefes/mamute.js` (aviso.cor) resolve. |
| **Destruição** (ideia da família): peças voando ao destruir tanques, crateras e rachaduras no chão, casas desabando, árvores caindo | **feito** | — | Peças voando (v0.10.0); casas desabando, árvores tombando, cercas e bonecos de neve quebrando, crateras e rachaduras (v0.10.1). Tudo em `data/destruicao.js`. |
| **Voz própria por personagem** (regerar as falas mantendo os nomes) | **feito** | v0.8.0 (falas da história) | v0.33.0: 20 falas, Charon (narrador), Algenib (Vórtex) e Leda (Aurora). `falas/LEIAME.md`. |
| **Mais fases** e continuação da história; mapa de fases como mapa dos países a recuperar | **pendente** | — | Existem 5 fases (campos, cânion, neve, ponte e orla do Rio) e um mapa de fases com caminho. A fase 5 abriu na v0.36.0. Não há mapa de países. |

---

## Testes pendentes no Xbox

| Item | Status | Conferido |
|---|---|---|
| Beija-flor e Coruja pintados (v0.21.0) na TV: arma do Beija-flor legível, ritmo das asas (2,2 batidas por segundo), chamas, FPS no perfil Leve | **pendente** | Medido só no PC. |
| Rinoceronte e Besouro pintados (v0.20.0) na TV: leitura do Besouro (pequeno), piscada vermelha sobre o casco vermelho, FPS da Defenda a Base com 5 inimigos no perfil Leve | **pendente** | Medido só no PC. |
| Titã design novo (v0.14.4) na TV: leitura das peças pequenas (pistões, joelheira, saia) no perfil Leve e FPS com o Titã | **pendente** | No PC o custo por quadro ficou igual ao do design antigo; não visto no Xbox. |
| Lebre pintada e nova ordem de tamanho (v0.16.3) na TV: cano duplo, asa, chamas do Nitro; o Jabuti lido como o maior; FPS em dupla no perfil Leve | **pendente** | No PC o custo por quadro ficou igual ao do desenho por código; não visto no Xbox. |
| Jabuti pintado (v0.16.2) na TV: saia sobre as rodas, esteira correndo, os dois olhos, FPS em dupla no perfil Leve | **pendente** | No PC o custo por quadro ficou igual ao do desenho por código; não visto no Xbox. |
| Tatu pintado (v0.16.0) na TV: rodas girando e esteira correndo legíveis no perfil Leve, contorno das bordas, FPS em dupla | **pendente** | No PC o custo por quadro ficou igual ou menor que o do desenho por código; não visto no Xbox. |
| Titã pintado (padrão desde a v0.15.1) na TV: nitidez das peças, contorno das bordas e caminhada no perfil Leve, FPS | **pendente** | No PC o custo por quadro ficou igual ou menor que o do desenho por código; não visto no Xbox. |
| Retratos sem moldura e Titã com peças IA (v0.14.1) na TV: leitura do retrato, nitidez das peças no perfil Leve | **pendente** | Vistos no PC; não no Xbox. |
| Fase bônus "Defenda a Base" (v0.14.0) no perfil Leve: até 5 inimigos ao mesmo tempo; FPS e leitura da barra da base na TV; desde a v0.14.2 também a base ilustrada (tamanho na TV, piscar, pedacinhos) | **pendente** | Testada no PC (bots e controle simulado), não no Xbox. |
| Tabela nova do teste de desempenho (v0.22.0) na Automática | **feito** | 25/12/2026: 16,8 ms (60 FPS), variação 1%. Tabela em "Em andamento". Na Alta escolhida à mão não houve foto. |
| **Leve em 1080p (v0.23.1) no Xbox**: tabela do teste, 5 recargas, garagem e chefão | **pendente** | Testado só no PC. |
| **Torres e aeronaves pintadas (v0.23.0) na TV**: etapa "Com torres e apoio aéreo", distinguir as duas torres de longe, aeronave sem tapar a luta | **pendente** | Testado só no PC. |
| **Colosso novo (v0.24.0) na TV**: rodas e esteira legíveis no perfil Leve, contorno das bordas, FPS na luta em dupla | **pendente** | Testado só no PC. |
| **Explosões, fogo, fumaça e poeira desenhados (v0.25.0) na TV**: leitura do tanque, dos inimigos e dos avisos no meio das explosões, poeira visível nos três mapas, FPS na luta em dupla | **pendente** | Testado só no PC. |
| **Formiga-bomba (v0.27.0) na TV**: a regra fica clara só de olhar, tempo de fugir, FPS com três explodindo juntas | **pendente** | Testado só no PC. |
| Onda parada (um bot da 0.26.0 ficou na onda 6 da fase 2) | **pendente** (sem causa) | v0.27.1: 750 partidas da fase 2 com o vigia (200 na 0.26.0) e nenhuma parada. Sem correção inventada. O vigia fica ligado na bancada de testes (`capturas/teste/bots13.js`, só no PC). |
| Mosquito-robô (inimigo voador) | **feito** | v0.29.0. |
| **Mosquito-robô (v0.29.0) na TV**: a criança entende o aviso, o dardo atrapalha sem irritar, leitura no céu da Neve, FPS com dois | **pendente** | Testado só no PC. |
| **Terceira Ponte (v0.30.0) na TV**: asfalto, mureta e pilares nítidos no perfil Leve, Mosquitos legíveis no céu alaranjado, FPS na onda 6 | **pendente** | Testado só no PC. |
| Terceira Ponte: escolher a música (usa a do Cânion) | **pendente** (fica para depois) | `musica` em `data/fases/fase-4.js`. |
| Terceira Ponte: o Jabuti vencia só 8% | **feito** | v0.32.0: 50% em 60 partidas, com o chefe. |
| Terceira Ponte: o Tatu com drone automático vence 100% (meta: até 85%); em dupla, 38% | **pendente** (decisão) | v0.32.0: as duas rodadas acabaram. Subir o dano da rajada derruba a dupla antes de segurar o Tatu. |
| **Polvo-robô**, história da ponte e fase 4 liberada no mapa | **feito** | v0.32.0. |
| **Polvo (v0.32.0) na TV**: a criança entende que os tentáculos são dela, tempo de fugir da sombra, tempo de ler as cenas, FPS com três tentáculos | **pendente** | Testado só no PC. |
| Vozes da Fase 4, da apresentação do Polvo e da dica da Aurora | **feito** | v0.33.0: 9 falas novas. |
| **Filmes da Fase 4 (v0.33.0) na TV**: engasgos, vozes na hora certa, música por baixo | **pendente** | Testado só no PC. |
| Escolher os sons `buzina_carro`, `buzina_onibus`, `fogos` e `fundo_do_mar` | **pendente** | v0.33.0: provisórios, sintetizados. |
| **Filmes da abertura e das vitórias 1 a 3 (v0.34.0) na TV**: engasgos, boca do Vórtex, viagem no mapa, volume do motor e da música | **pendente** | Testado só no PC. |
| Escolher os sons `sinal_mau` e `onda_azul` | **pendente** | v0.34.0: provisórios, sintetizados. |
| Aviso "A imagem voltou", visto uma vez na 0.33.0 | **pendente** (sem causa) | v0.34.0: não apareceu em 46 filmes seguidos no PC. Com a perda forçada no meio da abertura, o filme se refaz e continua. Sem correção inventada. |
| Robô com o drone manual (dupla) perde muito com Jabuti e Lebre | **pendente** (sugestão) | v0.35.0: 0 a 10% de vitórias na fase 5 e 0% já na fase 4. É o robô que joga mal nesse modo, ou a dupla é difícil mesmo? Só jogando para saber. |
| Uma só ordem de desenho do mundo para a partida e para o filme | **pendente** (sugestão) | v0.33.0: o filme tem a dele (`desenharMundo`), porque põe carros entre as camadas. |
| Polvo: escolher os sons `polvo_aviso`, `polvo_pancada`, `polvo_blindado`, `polvo_olho` e `polvo_agua` | **pendente** | Provisórios sintetizados. |
| **Tela "Escolha a fase" (v0.31.0) na TV**: leitura do rodapé do sofá, margens, nitidez da pintura no perfil Leve | **pendente** | Testado só no PC. |
| Segunda pintura do mapa, à direita (fase 5) | **feito** | v0.36.0: uma tela guardada por pintura; emenda conferida em 80 posições por perfil. |
| **Arara-robô, filmes do Rio e mapa com duas pinturas (v0.36.0) na TV**: turbina, tempo de sair da sombra e da faixa, dificuldade, engasgos | **pendente** | Testado só no PC. |
| Escolher os sons `arara_asa`, `arara_grito`, `arara_rasante`, `arara_turbina` e `arara_bomba` | **pendente** | v0.36.0: provisórios, sintetizados. |
| **Barras, canhão de trás, tiro da Arara e mira do drone (v0.36.1) na TV** | **pendente** | Testado só no PC. Roteiro em `docs/TESTE-XBOX.md`. |
| Canhão da frente dos chefões: em ladeira, com o alvo a 12 m, o tiro ainda sai até 18 graus fora do cano | **pendente** (sugestão) | v0.36.1: o giro é limitado para a arte não quebrar. Uns 5 graus são a dispersão do próprio tiro. |
| **Vaga-lume e Apagão (v0.37.0) na TV**: mira, som do raio, 2 s do Apagão, luz à noite, engasgos | **pendente** | Testado só no PC. Roteiro em `docs/TESTE-XBOX.md`. |
| Escolher os sons `vaga_raio`, `vaga_apagao` e `vaga_acorda` | **pendente** | v0.37.0: provisórios, sintetizados. |
| Garagem nova do Tatu, com peças que encaixam (`garagem-0.38.0.zip`) | **feito** | v0.38.0. Falta ver na TV (roteiro em `docs/TESTE-XBOX.md`). |
| **0.38.1: melhorias mais fortes e fases finais** (percentuais, preços e inimigos) | **feito** | v0.38.1. Metralhadora e raio só medidos: decidir depois de jogar na TV. |
| **Robô personalizado: oficina, piloto dos quatro tanques e mapa** (`garagem-0.39.0.zip`) | **feito** | v0.39.0. Falta ver na TV (roteiro em `docs/TESTE-XBOX.md`). |
| Arte do cachecol e da mochila a jato **de lado** (`l-cachecol`, `l-jato`) | **feito** | v0.40.0. No Titã a mochila fica escondida atrás da janela. |
| **O jogo no celular (v0.40.0) num aparelho de verdade**: Android e iPhone, dedos, som, tela cheia, instalar, desempenho | **pendente** | Testado só em simulação. Roteiro em `docs/TESTE-CELULAR.md`. |
| **Conferir a 0.40.0 no Xbox**: igual à 0.39.0, sem botões de toque | **pendente** | Roteiro em `docs/TESTE-XBOX.md`. |
| Celular: jogar sem internet (service worker) | **pendente** (sugestão) | Ficou de fora da v0.40.0 de propósito. |
| **Viagem do tanque depois da vitória**, com a pintura em vários ângulos | **pendente** (arte) | Combinado na v0.39.0. A arte ainda está sendo feita. |
| Armas de um tanque em outro, com cadeado e 10% a mais de dano no tanque de origem | **feito** (v0.41.0) | Tatu, Lebre e Jabuti. O Titã ficou fora por enquanto. |
| Titã com canhões nos antebraços no lugar do punho | **feito** (v0.45.0) | `data/armas/canhoes-tita.js`; `src/engine/arte-tita-3d.js`. |
| Trocar o piloto antigo nas vitrines, na história e no fundo do menu | **feito** (v0.44.0) | `data/robo.js`, "pinturas"; `src/engine/robo-pinturas.js`. |
| Metralhadora e raio: reforçar ou não | **feito** (v0.41.0) | Raio: carga de 0,45 para 0,2 s, mesmo dano (67% → 72%; canhão 75%, 100 partidas de cada). Metralhadora sem mexer. |
| Garagem nova para a Lebre e o Jabuti | **feito** (v0.41.0) | `data/oficina/lebre.js`, `jabuti.js` e `armas.js`. |
| **Garagem nova para o Titã e os drones** | **pendente** | Precisa das peças de cada um. Como fazer: `docs/COMO-PERSONALIZAR.md`, "Dar evolução a outro tanque". |
| **Arte: 16 defeitos de recorte da garagem e da partida** | **feito** (v0.42.2) | Arte nova. Lista em "Defeitos de arte da v0.41.0". |
| **Arte: encaixe verde da giratória e do raio na garagem da Lebre e do Jabuti** | **pendente** (arte) | v0.42.2: na partida já sai na cor do tanque. |
| **Reforçar a Lebre e o Jabuti na fase 4** | **feito** (v0.42.1) | Só as fichas deles: `data/veiculos/lebre.js` e `jabuti.js`. |
| **Jabuti forte demais nas fases 1 e 3, e na 4 com giratória ou raio?** | **pendente** (decisão) | v0.42.1: números em "Em andamento". |
| **Viagem 3D pelo mapa com o veículo do jogador** | **feito** (v0.43.0) | `data/viagem.js`, `src/game/viagem.js`. |
| **Viagem: deixar pular já na primeira vez?** | **pendente** (decisão) | v0.43.0: hoje o filme inédito vai até o fim. |
| **Mina do Jabuti: quase nunca acerta** | **feito** (v0.47.0) | Agora é lançada para a frente: mais da metade acerta. |
| **Oficina do robô em 3D** | **feito** (v0.42.0) | `src/game/oficina-robo.js`, `src/game/robo-vivo.js`. |
| **Conferir a 0.42.0 no Xbox e no celular** | **pendente** | Roteiros em `docs/TESTE-XBOX.md` e `docs/TESTE-CELULAR.md` (S25). |
| **Conferir a 0.41.0 no Xbox e no celular** | **pendente** | Roteiros em `docs/TESTE-XBOX.md` e `docs/TESTE-CELULAR.md`. |
| **Ajustes finos da garagem nova** | **pendente** | O dono do projeto vai listar depois de jogar. |
| Escolher os sons próprios das duas armas e da garagem nova | **pendente** | v0.38.0: usam sons que já existem. Lista em `docs/EVENTOS-SOM.md`. |
| Arara: o bot vence 100% das lutas. Apertar? | **pendente** (decisão) | v0.36.0: decidir depois de jogar na TV. |
| Escolher uma música só da Orla do Rio | **pendente** | Usa a do Cânion. |
| Fase 4 com limite total de 6 inimigos: a Lebre ficou mais difícil | **pendente** (sugestão) | v0.36.0, só as ondas, Poder 150: Lebre de 90% (30 partidas) para 77% (35), mesmo com a vida das ondas 4 e 6 menor (1,62 e 1,65; eram 1,7 e 1,75). Jabuti de 45% para 50%; Tatu e Titã seguem em 100%. Baixar mais a vida (1,55 e 1,58) não ajudou. Antes eram 5 no chão mais os que voam; agora podem ser 6 no chão. |
| Mosquito com o drone automático: cai antes de avisar. Deixar assim ou fazer o drone automático esperar o aviso? | **pendente** (decisão) | v0.29.0: 200 partidas, nenhum aviso. |
| Mosquito: escolher os sons `mosquito_chega`, `mosquito_aviso`, `mosquito_dardo` e `drone_atingido` | **pendente** | Provisórios sintetizados. |
| **Titã (v0.28.0) na TV**: corpo em pé na ladeira, punhos legíveis indo e voltando, ícone da Salva diferente do da Chuva de Mísseis, passos sem cansar | **pendente** | Testado só no PC. |
| Titã: escolher os sons `passos_tita` (provisório) e `soco_foguete` | **pendente** | Sem escolha: tocam os sintetizados. |
| Titã: a caixa de acerto não cobre a cabine nem as canelas (já era assim no plano) | **pendente** | v0.28.0: a caixa passou a girar com o corpo; o tamanho não mudou, para não mexer no equilíbrio. |
| Formiga: escolher os sons `formiga_acende` e `formiga_explode` | **pendente** | Por enquanto, bipe parecido com o da mina e a explosão da mina. |
| **Mamute novo (v0.26.0) na TV**: bobina azul, rodas e esteira legíveis no perfil Leve, contorno do gelo, FPS na luta em dupla | **pendente** | Testado só no PC. |
| Chefes, rodas e partículas da v0.22.0 na TV: nitidez na aproximação da câmera, emendas, fumaça no perfil Leve | **pendente** | Comparados só no PC. |
| Teste automático de desempenho (v0.11.1): rodar na luta do Colosso e fotografar a tabela | **feito** | 25/12/2026, na v0.21.0: tabela em "Em andamento". |
| Pico de ~490 ms ao abrir a cena de abertura | **pendente** | v0.11.1 decodifica e sobe as imagens antes (no preparo da fase). O PC não reproduz o pico: só o Xbox confirma. |
| Luta do Colosso lenta no Xbox (17 FPS na v0.11.0, perfil Leve 1280x720) | **feito** | v0.22.0, no Xbox real em 25/12/2026: 60 FPS. Causa: suavização alta que ficava ligada. |
| Salvamento: o progresso sobrevive a fechar o Edge? | **pendente** | A página `teste-controle.html` (seção Salvamento) já existe; o resultado no Xbox não foi registrado. |
| Menus da v0.9.0 na TV: leitura a 2-3 m, margem da tela, ativação do controle, engasgo ao trocar de tela | **pendente** | Medido só no PC, com a CPU 4x mais lenta. |
| Luta contra o Colosso com muitas crateras | **pendente** | Testada na v0.10.1: 12 FPS com 60 crateras, em 1920x1080 (o Xbox não foi reconhecido). A v0.10.2 desce para Leve sozinha e barateia o chão; falta repetir. |
| Ajustes da v0.18.2 na TV: câmera da base, clarão dos drones, letra dos 5 botões do resultado, desvirar em 0,2 s | **pendente** | Medido só no PC. |
| Abertura da v0.18.1: 5 recargas seguidas sem tela preta | **feito** | 25/12/2026, no Xbox real, com a v0.21.0. |
| Som profissional (v0.18.0) na TV: volume de cada grupo, música do chefão entrando sem atraso, memória do Edge com a faixa de 52 MB | **pendente** | Medido só no PC. |
| Som no Xbox | **feito** | Funciona (v0.11.0). Estava mudo por cabo desconectado, não era defeito do jogo. |
| Como o Edge do Xbox se identifica | **pendente** | A linha "aparelho" do medidor mostra. Com ela, completar `auto.navegador` em `data/qualidade.js`. |
| Desempenho depois da v0.8.3, com o medidor e o modo laboratório | **pendente** | A v0.8.3 já está no ar. Roteiro: `docs/TESTE-XBOX.md`. Se o laboratório mostrar que o limite é a TV/navegador e não a pintura, usar Opções > Tela > Quadros: 30 estável. |

---

## Problemas conhecidos (dos relatórios)

Nenhum dos itens abaixo tem correção no histórico do git; todos seguem **pendentes**.
Não foram reproduzidos de novo agora, só procurados no código e nos commits.

| Problema | Status | Conferido |
|---|---|---|
| Nitro usado em ré luta contra a ré | **pendente** | Há o commit `3a74e08` (nitro segue o analógico); nada trata a ré. |
| Mísseis do helicóptero sem alvo explodem no chão | **pendente** | Sem correção encontrada. |
| Capotagem ao inverter a direção em velocidade máxima | **pendente** | A física voltou aos valores da v0.1 por capotar demais (`8edf175`), mas esse caso não foi tratado. |
| Tanque empina e capota ao arrancar parado, com tudo, nas rampas mais íngremes dos mapas | **pendente** | Achado no teste das crateras (v0.10.1). Acontece também no chão liso (6 de 72 arrancadas); Y desvira e o tanque segue. Mantido de propósito na v0.11.0 (a Esteira Grudenta só dá aderência). |
| Inimigos a mais de ~30 m fora da tela | **pendente** | Sem correção encontrada. |
| A dica do especial fala em "chamar o helicóptero" também com o Jabuti (bombardeiro) e a Lebre (jatos) | **feito** | v0.23.1: `dicaApoio`, em `data/textos.js`, tem um texto por tanque. |
| Torres sem corpo físico (veículos atravessam) | **pendente** | `torre.js` ainda guarda `chassi = true` só como marcador, sem corpo no mundo físico. |
| Presas do Mamute não levam tiro | **feito** | v0.19.1: `acertoExtra` na ficha do chefe, medido sobre a imagem (95% das presas, dos dois lados). |
| Torrinhas da Fortaleza saem para a direita | **pendente** | `data/chefes/partes/fortaleza.js` ainda tem `direcao: [1, 0]` nos dois nichos. |
| "ONDA 5" pisca antes do aviso do chefe | **feito** | v0.19.1: na onda do chefão, quem avisa é a chegada dele. |
| Tranco ao aparecer e ao destruir o primeiro inimigo de cada tipo na Defenda a Base | **feito** | v0.20.0: o preparo da partida não incluía os inimigos do bônus; as peças eram feitas no meio da luta (~0,45 s no PC). |
| Inimigos subindo em cima uns dos outros | **feito** | v0.19.1: fila (`fila` em `data/ajustes.js`), lugar livre ao surgir e também para os ajudantes que o chefe chama. |
| Inimigos aéreos na fase bônus | **pendente** | Pedido na v0.14.0; o jogo ainda não tem inimigo voador (só tanques e robôs), então o bônus usa os de chão. Precisa de ficha e desenho novos. |
| Dificuldade única para dupla e solo (solo vence menos) | **pendente** | Existe o modo solo (`d78a461`), sem ajuste próprio de dificuldade. |
| Pausa sozinha, observada uma vez em teste | **pendente** | Há pausa ao trocar de aba (`visibilitychange`); a causa da pausa observada não foi achada. |
| Fio roxo no contorno das rochas do Cânion (e, igual, nos morros dos Campos, nos pinheiros da Neve e nos objetos) | **feito** | v0.21.0: 8 a 14% dos pixels da borda eram arroxeados, agora 0%. O pixel transparente continuava magenta por baixo e o WebP o espalhava; o recorte não mudou. |
| Quadros isolados de até 95 ms no PC (vistos na v0.20.0) | **explicado** | v0.21.0, com o gravador e o perfilador do navegador. Só aparecem no teste que empilha quadros sem pausa: o jogo fica esperando a placa de vídeo do navegador esvaziar a fila (`WaitForToken`, até 673 ms). No ritmo normal de 60 por segundo, 25 s de Defenda a Base: maior intervalo de 28 ms no Leve e 35 ms na Alta. **Descartados:** imagem decodificada ou peça grande criada no meio da partida (só textos do painel e peças pequenas) e som. O que resta é a coleta de lixo do navegador (7 a 25 ms, algumas vezes em 25 s) e interrupções do próprio PC. Nada foi mudado; no Xbox não foi medido. |
| Borrão no fundo distante do Cânion; nuvem e pico cortados nos Campos | **feito** | v0.21.1: no Cânion a causa **não era a emenda**: eram os "carimbos" que cobriam os arcos pequenos. Nos Campos (e, menos, na Neve) era a sobreposição da emenda (440 e 200 px), que cortava nuvens e o pico. Agora os três usam `fundo-continuo.png`, que repete de ponta a ponta, sem emenda nem carimbo. |
| Borradinho de uns 20 px na base de uma rocha, na borda esquerda do fundo do Cânion | **pendente** | Visto na v0.21.1, ampliando. Está na própria `imagens/cenarios/canion/fundo-continuo.png` (x 0 a 22, y perto de 565); a camada do meio costuma cobrir. Retocar a imagem e rodar o script. |
| Pedacinhos de pingente no recorte do Mamute | **pendente** | Sem correção encontrada. |

---

## Antes de vender

| Item | Status | Conferido |
|---|---|---|
| Trocar o nome (War Machine é personagem da Marvel) | **feito** | v0.9.0: Steel Fauna. Falta pesquisar se o nome está livre para registro e nas lojas. |
| Tornar o repositório privado e tirar a versão pública do GitHub Pages | **pendente** | O repositório `miqueiastx/tanque-coop` está publicado no Pages. Ações do usuário na conta do GitHub. |
| Declarar o uso de IA generativa (imagens e vozes) nas lojas; verificar os termos de uso comercial do Google para o Nano Banana e o AI Studio | **pendente** | — |
| Versão empacotada para loja (PC primeiro; Xbox via ID@Xbox depois), sem a ativação manual de controle do Edge | **pendente** | Hoje roda só no navegador, com a tela de ativação de controle. |

---

## Feito recentemente (para não se perder)

- v0.58.1: ondas 3 a 5 de Noronha mais fortes (tudo no nível 2, com escudo e conserto também: de 100% para 88% sozinho e 80% com a criança); a garagem não anuncia peça que o Kit já trouxe.
- v0.58.0: filmes da fase 6 e nove gravações de verdade (motor do Netuno no ar e na água, transformação, vidro, água).
- v0.57.1: Netuno aguenta uns 25 s parado no bônus do Rio (`danoVoando`).
- v0.57.0: Netuno no lugar do Pelicano, com as compras aparecendo no desenho.
- v0.56.1: onda 4 de Noronha e teto do voo.
- v0.56.0: ajuda ao Jogador 2.
- v0.55.1: vozes da luta do Tubarão.
- v0.55.0: fase 6 (Fernando de Noronha), modo submarino e o Tubarão-robô.
- v0.54.0: Pelicano, o drone de dois pilotos, e Kit submarino.
- v0.53.1: dano das ondas da fase 5 e bônus do Rio.
- v0.53.0: área de teste na garagem e botões configuráveis.
- v0.52.1: ritmo das fases 4 e 5, bônus do Rio e a barra de dicas da garagem.
- v0.52.0: robô dançarino, gestos e sons novos na oficina do robô.
- v0.51.0: menu novo, mapa mais curto, bônus das fases 4 e 5 e estrela da vida em um terço.
- v0.50.1: calçadão da Orla do Rio redesenhado e Arara inteira no filme de abertura.
- v0.50.0: Arara em 3D (fotos do modelo, sem WebGL), com virada de frente e mergulho de asas recolhidas.
- v0.49.3: ondas no passo do tanque, sem espera no fim da pista, e um só convento na Terceira Ponte.
- v0.49.2: melhorias dos drones e do Titã sem 3D em círculos, com a fala da Aurora no lugar do painel.
- v0.49.1: no Xbox, Titã com as peças compradas (luta, vitrine e cartões) e robô do jogador no título e no menu.
- v0.49.0: garagem sem painéis e sem a tela Equipar; poderes sempre os de fábrica; diamantes das peças avulsas devolvidos.
- v0.48.1: vitrine do Titã com canhões; a página 3D dele desiste menos (`ritmo` em `data/oficina/tita.js`).
- v0.48.0: vitória em ordem nova: filme, viagem inteira e resultado (`viajarDepoisDoFilme` em `partida.js`; `surpresas` em `data/viagem.js`).
- v0.47.2: Titã com as peças compradas na viagem (`viagemTita` em `robo-gerar.js`, bloco `tita` de `data/viagem.js`).
- v0.47.1: encaixe da giratória e do raio na cor da Lebre e do Jabuti, na garagem.
- v0.47.0: **Mina lançada para a frente** (`src/engine/minas.js`, `partida.js`: `soltarMina`, `ondeCaiMina`); Jabuti de volta a 600 de vida e dano x1.
- v0.46.1: **conserto do Xbox** (`src/engine/tem-3d.js`, `vigia-desenho.js`, `robo-guarda.js`); robô inteiro na oficina, mapa na última fase jogada e câmera que mostra as descidas.
- v0.46.0: **garagem do Titã em 3D** (`src/game/garagem-tita.js`, `src/game/tita-vivo.js`, `data/oficina/tita.js`).
- v0.45.0: **Titã 3D na partida** com as peças compradas; canhões de antebraço no lugar do punho-foguete.
- v0.44.0: **robô do jogador nas pinturas** (título, história e vitrines); título guardado no aparelho (`src/engine/foto-titulo.js`).
- v0.43.0: **viagem 3D pelo mapa** nos filmes e no PRÓXIMA; cartões do jogador 1 com o tanque e o robô dele.
- v0.42.2: **arte das peças corrigida**: 16 defeitos de recorte a menos e braço nas pás do nível 5.
- v0.42.1: **Lebre e Jabuti reforçados** (dano da Lebre x1,3; vida do Jabuti 760 e dano x1,15) e as barras deles na garagem.
- v0.42.0: **robô 3D** (`src/engine/robo-gerar.js`, `robo-obra.js` e `robo-worker.js` fazem as folhas; `src/game/robo-vivo.js` é o boneco ao vivo), **oficina 3D** (`src/game/oficina-robo.js`), **ele olha para quem joga** (`src/game/olhar-robo.js`), progresso na versão 14, 42 peças e 18 cores (`data/robo.js`). Corrigido: o título criava 19 workers à toa ao adiantar o mapa.
- v0.41.0: **garagem nova da Lebre e do Jabuti** (`data/oficina/`), **evolução deles na partida** (`data/veiculos/evolucao-lebre.js`, `evolucao-jabuti.js`), **armas compartilhadas** com nível próprio, cadeado e +10% no tanque de origem (`armaDaCasa`, em `data/garagem.js`), canhão de raio mais rápido, **aviso de controle desligado** (`src/game/controle-caiu.js`), câmera do celular que tira o chefe de trás dos botões (`src/game/camera-toque.js`) e primeira carga menor.
- v0.40.0: **o jogo no celular**: toque (`src/engine/toque.js`, `src/game/toque-partida.js`, `src/game/toque-menus.js`, `src/game/modo-toque.js`; ficha `data/toque.js`), aplicativo instalável (`manifesto.webmanifest`, `ferramentas/icones.py`), pausa ao sair e primeira carga em ordem (`src/game/espera.js`). Cachecol e mochila a jato de lado.
- v0.39.0: **robô personalizado** (`data/robo.js`, `src/engine/robo.js`: camadas montadas uma vez por visual), **oficina do robô** (`src/game/oficina-robo.js`), robô no comando de todos os tanques do jogador, **robô andando no mapa** (`src/game/robo-mapa.js`, figura 3D feita num worker com `vendor/robo-3d`), torre inteira na garagem do Tatu e save na versão 12.
- v0.38.1: **diamante novo** (`src/engine/gema.js`: pedra pintada em três tamanhos, pronta uma vez por tamanho, com brilho só no saldo e nos prêmios); **troca de peças sem piscar** (o comando espera a animação, que acelera; a arma devolvida volta antes de a antiga entrar; a bancada desliza); **melhorias mais fortes** em tanques e drones; bônus dos **poderes** pela melhor arma que o jogador tem para aquele tanque; fases 4 e 5 com +20% de vida e Poder recomendado refeito.
- v0.38.0: **garagem nova do Tatu** (`src/game/garagem-oficina.js`, `data/oficina/tatu.js`): partes escolhidas no tanque, bancada, ver antes de comprar, demonstração, mouse opcional; a imagem grande só fica na memória com a garagem aberta. **Tatu evoluído** na partida (`data/veiculos/evolucao-tatu.js`), com o tiro nascendo no ponto do bloqueio quando há morro, prédio ou inimigo no caminho (44.712 tiros testados, nenhum do outro lado). **Metralhadora giratória** e **canhão de raio** (`src/game/armas-tanque.js`). Progresso versão 11: o nível de dano do Tatu virou o nível do canhão dele. Lebre, Jabuti, Titã e drones seguem na garagem de sempre.
- v0.37.0: **drone Vaga-lume** (`data/suportes/vaga-lume.js`) com o **Raio saltador** (`src/game/raio.js`), arma sem projétil que não atravessa morro nem a base e não acerta fora da tela; chefe e partes contam como um alvo. **Apagão** (`src/game/apagao.js`), poder do X que qualquer drone pode usar. O pavio da Formiga para e continua; chefes só ficam 40% mais lentos. **Arara**: a rajada do bico espera a virada do corpo e da cabeça (`src/engine/chefe-voador.js`, `src/game/arara.js`).
- v0.36.1: **barras de vida** com cor por estágio e rastro (`src/game/barra-vida.js`); **canhão de trás** dos chefões com um pivô por tubo (`morteiro.tubos`), virando para o alvo antes de lançar; os chefões antigos do laboratório ficam com o tubo parado (`fixo`); **tiro da Arara** na ponta da arma e bomba caindo da garra; **mira do drone** mais firme, ajuda escolhendo o inimigo mais perto de onde a pessoa aponta (a Coruja prendia no primeiro de dois a 20 graus) e a opção **Sensibilidade da mira**. Trocar a qualidade durante o "preparando" não quebra mais o desenho.
- v0.34.0: **filmes da abertura e das vitórias das fases 1, 2 e 3** (`src/game/filme-atores.js`, `data/historia/filmes-fases.js`). Palco fixo por mapa, sem as marcas da luta, e a partida volta igual. A viagem no mapa usa a física do tanque e chega antes do título com os quatro veículos, a 30 e a 60 quadros. **Boca do Vórtex** calculada da voz (`ferramentas/boca_do_vortex.py`); o validador avisa quando não combina. Dois sons novos. A música da vitória entra junto com o filme, sem buraco. As telas prontas dos filmes são refeitas se a imagem se perder.
- v0.33.0: **filmes da Fase 4** (`src/game/filme.js`, `data/historia/filmes.js`) no lugar das cenas paradas, que ficam de reserva se o filme falhar. O filme usa um palco próprio: começo de fase e resultado saem iguais com filme, pulando ou sem ele. **Vozes próprias** nas 20 falas, com a do Polvo e a dica da Aurora na primeira luta. Quatro sons novos. **Rever filmes** em Opções > Jogo. O validador confere os roteiros. Uma fala pedida e ainda não decodificada também para quando a cena é pulada.
- v0.32.0: **Polvo-robô**, chefe da fase 4 (`src/game/tentaculos.js`, `src/engine/tentaculo.js`, `data/chefes/polvo.js`): olho blindado que abre quando os tentáculos caem; dano do drone em dobro neles. **Fase 4 aberta no mapa**, com cenas sobre as duas pinturas. Falas sem voz com legenda sempre visível. Recorde da fase bônus na tela de resultado dela. Laboratório: "Começar no Polvo". Colosso, Fortaleza e Mamute iguais aos da 0.31.0 (ficha, áreas de acerto, dano recebido e desenho pixel a pixel).
- v0.31.0: **tela "Escolha a fase" nova**: pintura única no lugar do mapa montado por código, marcadores pequenos, rodapé no lugar do painel, fase 4 com "Em breve", analógico andando no mapa. O recorde da fase bônus deixou de aparecer nesta tela. Torres da Terceira Ponte afastadas de postes, carros e ônibus.
- v0.30.0: **Terceira Ponte, parte 1**: tipo de chão novo (tabuleiro de concreto com pilares e água, `src/engine/chao-ponte.js`), em que explosão só marca e não cava; cenário `ponte` com 10 objetos e versões destruídas feitas por script; fases escondidas (`escondida: true`). Relevo, desenho e física dos três mapas antigos idênticos aos da 0.29.0.
- v0.29.0: **Mosquito-robô**, o primeiro inimigo que voa (`src/game/voadores.js`, bloco `voador` na ficha). Ameaça só a energia do drone; cansa depois de 35 s e desce até a linha do canhão, para a onda não travar. Bombardeiro e caças passaram a voar por cima dele quando há um na tela.
- v0.28.0: **Robô Titã**: corpo em pé na ladeira com os pés no chão (`chassi.postura`; a física não mudou); tiro básico de punhos-foguete com mira, uma mão de cada vez; peça nova Salva do Ombro (4 mísseis) no LB; o Soco-Foguete fica para os outros tanques; passos no lugar do motor. Quem já tem o Titã ganha a Salva com os níveis pagos do Soco-Foguete. Cartões de peças da garagem um pouco mais baixos, para caber a terceira fileira.
- v0.27.1: **dano da Formiga acertado**: acende mais perto e machuca de verdade quem fica parado; dando ré na hora, não machuca. Danos separados no tanque, na base e nos inimigos, e teto por explosão. Se um tiro do jogador a capota ou a prende, conta como destruída por ele. Colosso, Fortaleza, Mamute, Besouro e Rinoceronte idênticos aos da 0.27.0 (29 desenhos pixel a pixel e a física de 2 tanques).
- v0.27.0: **Formiga-bomba**, inimigo novo das fases 2 e 3 e do Defenda a Base (Cânion e Neve). Corre, acende a 3 m, apita e explode em 0,7 s. Sozinha, machuca o jogador ou a base e não dá prêmio; destruída, machuca só os inimigos, leva as outras formigas em cadeia (uma a cada 0,08 s) e dá pontos uma vez só. Passa pelos outros inimigos sem empurrar. Ondas aceitam `grupo` (trio junto), veículos aceitam não ter canhão, e há dica na primeira vez que ela aparece. Colosso, Mamute, Besouro e Rinoceronte idênticos aos da 0.26.0 (22 desenhos comparados pixel a pixel e a física de 2 tanques).
- v0.26.0: **Mamute novo, visto exatamente de lado** (reserva: chave "Chefões antigos" do laboratório, que agora vale para o Colosso e o Mamute). Canhão com a bobina azul pulsando, luva por fora do mantelete, morteiro duplo (a bomba dupla da fúria sai uma de cada boca), seis rodas de apoio, esteira em volta toda, olho do mamute brilhando, fumaça alternando nos dois escapamentos. As áreas de acerto da presa foram refeitas (97,6% da presa, com 0,70 m² de ar; as antigas cobririam 78,7% com 2,97 m²). Vida, dano, ataques, velocidades, chassi e rodas físicas não mudaram. Colosso e Fortaleza idênticos, conferidos pixel a pixel em 14 poses.
- v0.25.0: **explosões, fogo, fumaça e poeira desenhados** (reserva: chave "Efeitos antigos" do laboratório). Uma explosão é uma figura animada de 10 quadros, com estrela e explosões extras nas grandes; gomos no lugar das bolinhas; poeira das rodas e dos pousos na cor do chão de cada mapa; faíscas mais finas na ponta. Figuras por código nosso (`ferramentas/gerar_efeitos.py`), números em `data/efeitos.js`. As bolinhas em duas camadas do perfil Leve só existem na chave "Efeitos antigos". O aviso "CHEFÃO: NOME" não fica mais atrás da caixa de dica.
- v0.24.0: **Colosso novo, visto exatamente de lado** (reserva: chave "Colosso antigo" do laboratório). Oito rodas de apoio, rodas das pontas inteiras girando atrás da saia, esteira correndo em volta toda, canos entrando atrás do mantelete, morteiro entre os dois suportes. Curvas da esteira prontas na folha, em 8 posições. Vida, dano, ataques, tempos, tamanho físico e pontos de acerto não mudaram; os tiros saem das bocas novas. Fortaleza e Mamute idênticos, conferidos pixel a pixel.
- v0.23.1: **Opção de resolução** (Automática, 720p, 1080p) em Opções > Tela, com volta sozinha para 720p se a Leve em 1080p não firmar ou perder a imagem; resolução no medidor, na tabela do teste e no diagnóstico; dica do especial com o apoio de cada tanque.
- v0.23.0: **Duas torres e apoio aéreo pintados** (padrão; reserva `modo: 'codigo'` e chaves "Torres por código" e "Apoio aéreo por código"). Torres: base, cúpula, cano e lâmpada; o cano gira atrás da cúpula de 5° a 175°, e a cúpula vira de lado 8° depois da vertical, sem ficar trocando. Metralhadora menor e com gola alaranjada. Helicóptero com rotor e cauda girando, bombardeiro com hélices e porta de bombas que abre e fecha, dois jatos com a mesma peça e chama do jogo. Só a aeronave do tanque escolhido é carregada. Vida, dano, alcance e saída dos tiros não mudaram. Opções > Qualidade: "Automática" mostra o que ela vai escolher, não o perfil em uso. Teste automático com a etapa "Com torres e apoio aéreo".
- v0.22.0: **Desempenho no Xbox, parte 1** (confirmado no Xbox em 25/12/2026). Achado: a suavização "alta" vazava da cena de abertura e da garagem para a partida. Chefes copiados para uma folha própria antes da luta (nenhum desenho direto de `<img>`), rodas e esteira numa camada por veículo, partículas com folha própria e em duas camadas no Leve. Teste automático refeito (aquecimento, três referências, resoluções, FPS e `drawImage`, botão em Opções > Tela); aviso quando a Alta escolhida à mão fica lenta. As marcas do chão já eram parte dos blocos (0 desenhos por quadro).
- v0.21.1: **Fundos distantes sem corte** nos três mapas (imagem contínua de 1344 px, sem emenda); meio e objetos idênticos. Custo: 1,3 MB a mais por imagem nos Campos e 0,6 MB no Cânion e na Neve, mais a cópia no tamanho da tela.
- v0.21.0: **Beija-flor e Coruja pintados** (os três drones agora são da arte): arma do Beija-flor entre os dois esquis e 20% maior que na arte, reflexo no vidro que acompanha a mira; Coruja com asas batendo no ombro (2,2 por segundo), chamas nos jatinhos que crescem ao correr, olhos que piscam e tiro saindo da lente da luneta. Contorno dos três cenários sem fio roxo.
- v0.20.0: **Rinoceronte e Besouro pintados** (mesmo script e motor dos tanques do jogador; dentes da roda dentada, dois escapamentos com fumaça alternada); inimigos da Defenda a Base preparados antes da partida, sem tranco. Cada peça desenhada com uma chamada de posição/giro/escala em vez de quatro (vale para todos os veículos; imagem idêntica).
- v0.19.1: **Inimigos em fila** (guardam distância, não nascem nem caem um em cima do outro; quem fica atrás atira por cima), **presas do Mamute levam tiro** e "ONDA N" não pisca mais na chegada do chefão.
- v0.19.0: **Abelha pintada** (peças recortadas da arte, arma que gira no suporte, olhos que piscam, mini-abelhas saindo pela portinha); **Base Esperança em cinco estágios**, com fumaça, foguinhos, barra de vida em cima e a ruína à vista antes do resultado; **7 sons novos** (37 escolhas) e efeitos a 32 kHz no Leve; critérios das estrelas com letra grande e igual.
- v0.18.2: **Ajustes pedidos jogando**: botão "Fase extra" no resultado (com cadeado e o que falta) e "Próxima" depois do bônus; câmera da base solta e prende sem pulo (maior passo por quadro a 60 FPS: de 0,98 a 9,05 m para 0,10 a 0,45 m); tiro dos 3 drones sai da boca do cano, com clarão, faíscas e recuo (Abelha: verde com gotinhas, arma na frente do corpo); a ajuda de mira não prende mais num inimigo para onde o analógico não aponta (Coruja); Aurora explica cada melhoria e peça, com o número antes → depois e o ganho na barra; textos da garagem conferidos por `ferramentas/textos-garagem.html`; desvirar segurando Y por 0,2 s; "Automática" e explicações na aba Tela; dica e fala da Aurora nunca juntas. Testado só no PC.
- v0.18.1: **Tela preta no Xbox, tentativa de correção**: tela "Carregando..." em HTML com a etapa e botão de modo seguro se parar; no perfil leve a abertura prepara uma coisa por vez, larga o que a tela não usa e decodifica a música a 32 kHz (menos 27% de memória), uma vez só (a do menu era decodificada duas vezes); a perda da imagem pausa a partida, avisa e refaz todos os desenhos, com no máximo uma recarga automática; `seguro.html`, `diagnostico.html` (5 últimas aberturas) e conferência de versão para não misturar arquivos em cache (`versao.json`). No PC, título com som, CPU 4x mais lenta: pico somado de 206 para 79 MB.

- v0.18.0: **Som profissional no jogo**: os 30 sons escolhidos tocam (24 efeitos e 6 músicas: menu, as 3 fases, chefão e vitória); os outros 70 eventos (68 sem escolha e 2 com "mantenha o de hoje") seguem sintetizados. `python ferramentas/sons/sons.py aplicar` põe as escolhas no jogo. Mistura comentada em `data/audio/mistura.js` (grupos, ajuste em dB por arquivo, variação, vozes com prioridade, música abaixa na explosão gigante e na entrada do chefão, limitador). A música do chefão entra quando ele aparece e fica até o resultado; a de vitória entra 2,6 s depois da vinheta. Arquivo que falha toca o sintetizado. Chave "Sons antigos (sintetizados)" no laboratório. Testado no PC: 3 fases solo e dupla até o chefão, bônus, garagem, pausa, Testar som e mudo, sem erros; ninguém ouviu ainda.
- v0.17.1: **Sonniss quase completa** (344 de 347; os 84 que faltavam estavam nos ZIPs das partes 2 e 5 e não tinham sido extraídos — nomes longos demais para o Windows) e **56 candidatos novos** no fim das listas (mola, bomba, passos do Titã, esteira, motor, hélices, diamante, estrelas, chiclete, bexiga, estalinhos, vinhetas; 3 explosões de outras gravações). Página: selo NOVO, filtro "Só eventos sem escolha", lê as escolhas salvas no projeto ao abrir. As 30 escolhas do usuário seguem iguais.
- v0.17.0: **Som profissional, parte 1** (o jogo não mudou): índice medido das bibliotecas Sonniss/Kenney/Pixabay, lista dos 100 eventos de som, 3 a 5 candidatos tratados por evento (MP3 do codificador do Windows, sem instalar nada), página `ferramentas/escuta.html` para ouvir e escolher (mouse, teclado ou controle; som de hoje pelo mesmo motor do jogo; "em contexto"; emenda do laço da música) e `docs/LICENCAS-AUDIO.md`. Falta: escolher de ouvido e a parte 2.
- v0.16.3: **Lebre pintada** (padrão; reserva "Tanques por código"): cano duplo numa peça só girando no mantelete (a metralhadora não alterna os canos: o tiro sai entre as bocas e o clarão aparece nas duas), 4 rodas de apoio + dentada + polia sob a saia, aerofólio vibrando de leve em alta velocidade e no Nitro, chamas do Nitro e fumaça saindo do escapamento da arte, piloto branco com os olhos piscando, escotilha e antena. **Ordem de tamanho**: o Jabuti parecia menor que o Tatu; escalas da arte agora Tatu 0,0072 < Lebre 0,0072 (mais comprida) < Jabuti 0,0092 < Titã — caixas físicas e números iguais (o Jabuti pintado passa ~0,35 m de cada lado da caixa). Script: juntas em lista (`bocas`), `escape`, peça `asa`, franja roxa limpa sozinha. Testado nas 3 fases, solo e dupla, com os três tanques, sem erros; Lebre desvira sozinha em ~2,5 s e com Y em 1,1 s; Xbox real ainda não visto.
- v0.16.2: **Jabuti pintado** (padrão; reserva "Tanques por código"): peças das três vistas laterais com a mesma física e números; nova peça `saia` desenhada por cima das rodas e da esteira (a parte escondida de cada roda é completada girando a parte visível); 5 rodas de apoio + dentada + polia girando; cano grosso girando no mantelete; piloto com os dois olhos piscando, se esconde passando de 100° e a escotilha fecha; antena opcional no motor. Script: `saia`, `simetria` por roda, `esteira.girar`/`repetirElo`/`cortarCores`, `olho2`. Esteira (Tatu também): cada trecho reto agora é um desenho só, sem o risco claro nas emendas dos elos. Testado nas 3 fases, solo e dupla, sem erros; desvira sozinho em 2,5 s e com Y em 1,1 s; Xbox real ainda não visto.
- v0.16.1: **Correções do Tatu pintado**: (1) piscada de dano — no jogo o tanque do jogador já piscava BRANCO (Tatu e Titã pintados); o vermelho da folha da v0.16.0 veio da ferramenta de captura, que passava a cor do inimigo (corrigida). As versões piscando agora ficam guardadas por cor (antes só a última) e o preaquecimento tenta de novo se a arte pintada ainda não carregou. (2) Todas as peças da torre giram juntas em qualquer ângulo (folha 0°–360° de 15 em 15); a tampa da escotilha virou peça própria. (3) Capotado: passou de 100°, o piloto desce para dentro da torre e a escotilha fecha (0,25 s); a física continua só com o casco, como no desenho por código. (4) Desvirar: Tatu (pintado e código), Jabuti e Lebre desviram sozinhos 2,5 s depois de capotar e com Y em 1,1 s; o "não desvirou" da v0.16.0 era o teste. O Titã (que se endireita devagar sozinho) perdia a contagem ao passar pelos 70° e o aviso sumia: novo `desvirar.anguloDePe` (45°) — agora 2,5 s também. Testado nas 3 fases, solo e dupla, sem erros; Xbox real ainda não visto.
- v0.16.0: **Tatu pintado** (padrão do Tatu): casco, torre com escotilha, piloto (pisca, abaixa no dano), antena, cano na mira (tiro e clarão da boca), 9 rodas girando (rodas de apoio seguem a suspensão), esteira com textura de elos correndo (parte de cima pré-desenhada em 8 fases por elo, parte de baixo segue as rodas); destruição com as peças pintadas. Script reutilizável `python ferramentas/processar_cenario.py pintado-tanque <id>` com passo a passo em `imagens/LEIAME.md`. Chave "Tanques por código" (reserva). Testado nas 3 fases, solo e dupla, no PC sem erros; Xbox real ainda não visto.
- v0.15.1: **Titã pintado vira o padrão**: joelheira da perna de trás não flutua mais (presa na canela, com uma caixa redonda do joelho atrás); bordas de corte com contorno marrom e máscaras suaves; caminhada com peso (passada 1,04 m entre os pés contra 0,88, pé sobe 0,53 m, corpo desce no apoio e sobe na passagem, braço e ombreira atrasados; números em `visual.robo.pintado`); lançador gira no encaixe da arte e os mísseis saem do centro da boca; 12% maior (física igual); destruição do Titã pintado corrigida (faltava a cabine do piloto). Chave do laboratório agora é "Titã por código" (reserva). Testado nas 3 fases no PC sem erros; Xbox real ainda não visto.
- v0.15.0: **Titã pintado** (estilo da vitrine): 16 peças recortadas nas juntas da vista lateral sem braço e do braço da folha de giro (separado pela diferença entre as duas), braço e perna de trás como cópias escuras, partes escondidas das juntas completadas com cor lisa escura; mesmo esqueleto e movimento do design novo, mesma física. `visual.modo` 'pintado' (padrão segue 'codigo'), chave no laboratório. Testado nas 3 fases no PC sem erros; Xbox real ainda não visto.
- v0.14.4: **Titã redesenhado** a partir da vitrine (34 peças pré-desenhadas: ombreira em camadas, saia de placas, joelheira, pé em 2 partes, pistões telescópicos, punho com placas; lado de trás mais escuro) com **movimento secundário** (balanço do tronco, ombreira e saia com atraso, ponta do pé dobrando, peso na aterrissagem), números em `visual.robo.movimento`; design antigo por `visual.robo.design: 'antigo'`. Física igual. Folha para repintar reexportada (5120x2880 + Titã montado à parte). Testado nas 3 fases no PC; Xbox real ainda não visto.
- v0.14.3: neve do telhado da base desligada na fase bônus da Neve (ficou como faixas brancas lisas); **folha de peças do Titã para repintar**: `exportar-pecas tita` gera a folha (3200x1800, magenta, peças por código ~3,7x o tamanho de jogo, Titã montado no canto) e o mapa com as máscaras; `repintura tita` recorta a folha repintada pela forma original e alimenta o modo 'pecas' (testado com uma repintura de teste e desfeito). Xbox real ainda não visto.

- v0.14.2: **Base Esperança ilustrada** na fase bônus (Campos, Cânion e Neve): a imagem do usuário (intacta e danificada) no lugar do castelinho por código, ~8 m de largura no lado esquerdo; troca suave para a danificada abaixo de 50% da vida; pisca branco e solta pedacinhos/poeira ao levar dano; ao cair, explosão e base danificada escurecida (o jogador continua levando os diamantes); montinhos de neve nos telhados na fase da Neve. Tudo pré-desenhado. Xbox real ainda não visto.

- v0.14.1: **retratos recortados** das imagens novas (fundo magenta), sem moldura: o personagem fica em pé sobre a faixa da legenda e balança ao falar; **expressão por fala** (Vórtex normal/bravo, Aurora feliz/preocupada) nas cenas, na apresentação dos chefes e na Aurora guia. **Titã com peças IA** (teste): 13 peças recortadas de `imagens/pecas/tita-pecas.jpeg`, montadas no mesmo esqueleto (andar, pulo com chamas, soco com punho voando, lançador com 9 pontas que somem e voltam, piloto na cabine); `visual.modo` 'codigo' continua o padrão; chave no laboratório. Xbox real ainda não visto.

- v0.14.0: **desvirar rápido** (aviso "Segure Y" em 0,5 s, segurar Y 0,6 s, sozinho em 2,5 s; todos os veículos; o Titã às vezes leva ~3 s sozinho porque balança de volta perto do limite); avisos de bomba do Mamute em **vermelho** (o validador recusa aviso azul); **estrelas com critérios visíveis** (vencer, vencer com metade da vida, destruir todas as torres; acumulam entre partidas; no cartão do mapa e no resultado); **economia nova** (prêmios 400/800/1400, diamantes dos inimigos ×3/×4,5/×6,5 por fase, repetida paga 50%; tudo no máximo em ~70 partidas, antes ~365); **fase bônus "Defenda a Base"** (uma por fase, liberada com 3 estrelas, 90 s, base com vida, ondas crescentes, leva o que ganhou mesmo perdendo; fala da Aurora na 1ª vez; chave "Fase bônus" no laboratório). Save v9 testado com saves reais, vazio e estragado. Xbox real ainda não visto.

- v0.13.1: ajustes do Titã — a barra de vida mostra o nome do veículo (TATU, JABUTI, LEBRE, TITÃ); o Escudo do drone é uma bolha só, do tamanho de cada veículo (sem o anel solto que parecia uma segunda bolha); lançador do ombro fiel à vitrine, com 6 pontas de mísseis (cada tiro tira uma, que volta na recarga); Titã 25% maior (desenho e corpo físico; massa e velocidade iguais); câmera mantém o robô alto inteiro na tela. Bots refeitos depois de tudo: 18/18 nas 3 fases solo e dupla, nada fora da faixa. Xbox real ainda não visto.

- v0.13.0: **Robô Titã** (4000): robô de duas pernas com corpo estável de tanque (pernas só no desenho, os passos seguem o chão), mais lento, 950 de vida, sobe rampas de 50° que os tanques não sobem; mísseis do ombro teleguiados em 6 de cada 10 tiros; Y = Chuva de Mísseis (14 mísseis na área à frente, metade no chefe). Peças novas em qualquer tanque: **Soco-Foguete** (900; o punho voa, bate e volta) e **Pulo a Jato** (800; salto alto guiado no ar, impacto ao pousar). Garagem com o Titã na fila de veículos (compra, usar, equipar, melhorias próprias); vitrine sem franja rosa. Save v8 (testado com saves reais das versões antigas, vazio e estragado). Chave "Titã" no laboratório. "Como criar um veículo novo" no COMO-PERSONALIZAR (exemplo Sentinela testado e desfeito). Xbox real ainda não visto.

- v0.12.1: Coruja em jogo redesenhada de frente, fiel à vitrine (disco facial, olhos âmbar grandes, bico no meio, tufos curtos — antes parecia um gato); Abelha com 3 hélices separadas, cada uma com borrão de giro; o drone agora fica sempre inteiro na tela (antes saía em parte em 13–28% dos quadros, com qualquer drone); Coruja especialista em chefes (`danoChefe` ×1,4, bots na PROPOSTA-EQUIPAMENTOS 0c). Xbox real ainda não visto.

- v0.12.0: drones **Coruja** (atiradora de longe, 2000: tiro lento e forte, mira assistida generosa, Olhar de Coruja) e **Abelha** (curandeira, 2200: tiro fraco, cura e Escudo reforçados, 2 mini-abelhas, Enxame). Ativos novos do drone em qualquer drone: Olhar de Coruja (tiro carregado que atravessa) e Enxame (mini-abelhas que curam e picam). Garagem com uma página por drone (◀ ▶ ou LB/RB; Comprar, Usar, Equipar, Melhorar; barras de ataque, cura e energia). Save v7 (drones, níveis e encaixes por drone; melhorias antigas do drone passam para o Beija-flor). Aurora avisa "Sem Conserto, o tanque não se cura!". Chave "Drones novos" no laboratório. Vitrines: chama da Coruja quente e sem franja roxa. Bots: nada rápido demais; Abelha sem melhorias foi enfraquecida (vencia 7/12, agora 5/20). "Como criar um drone novo" no COMO-PERSONALIZAR.

- v0.11.2: ativos novos — Chicletão (gruda e deixa lento; chefe 1/4), Mola Maluca (pulo que esmaga, sem capotar), Guarda-chuva de Aço (segura dano; não soma com o Escudo), Chuva de Estalinhos e Bexiga de Tinta (drone; tinta no chefe pela metade). Ícones, sons, figuras pré-desenhadas, chave "Habilidades novas" no laboratório. Bots: nenhuma peça dominante, fase 3 sem melhorias segue difícil. Correção do coordenador: o tanque do jogador agora pisca branco ao levar dano (não mais vermelho, a cor dos inimigos); a tinta da Bexiga é roxa com pingos escorrendo.

- v0.11.1: teste automático de desempenho no modo laboratório (cena fixa do Colosso em fúria, ~20 etapas desligando um item por vez, tabela para foto guardada no navegador); grupos novos no laboratório (chefe, fúria, brilhos, fumaça, vinheta, clima, tremor); imagens da abertura preparadas antes da cena.

- v0.11.0: equipamentos na garagem — encaixes (LB/RB + 2 módulos no tanque; A/B/X + 2 módulos no drone), tela EQUIPAR com prateleira, selos dos módulos sobre a vitrine, save v6 (cada save recebe só as peças que já tinha), módulos com sinal visível na partida, teto da soma melhoria + módulo. Testado com bots (fase 3 sem melhorias segue difícil; no máximo o Mamute cai até 15% mais rápido que na v0.10.3).

- v0.10.3: abertura, cenas de vitória e apresentação dos chefes tocam sempre (a primeira vez até o fim; depois "A Pular"); opção "Entrada dos chefes" removida; botão "Testar som" na ativação e em Opções > Som.
- v0.10.2: correções do teste no Xbox real — "qualidade: undefined"; salvamento antigo ou estragado conferido ao abrir; Auto desce para Leve quando a partida fica lenta; "Religar som"; chão em blocos menores e marcas antigas juntadas; entrada na partida sem engasgo; medidor e laboratório com linhas novas. Histórias conferidas, sem defeito (tocam uma vez; sem menu de história, por decisão do usuário).
- v0.10.1: logotipo em imagem e título novo; cenário destrutível; crateras com limites de profundidade e inclinação; fumaça das peças pré-aquecida.
- v0.10.0: peças voando ao destruir veículos, torres e chefes.
- v0.9.1: ilustração do drone na vitrine da garagem.
- v0.9.0: nome Steel Fauna, menus novos com componentes próprios, título ilustrado, vitrine da garagem e Aurora guia.
- v0.8.3: desempenho no Xbox — atlas único de peças, partículas e brilhos; HUD do topo em regiões; cenário sem pintar o que fica escondido; menos lixo de memória (de ~5 para ~3 MB/s); modo laboratório (RB+View / F9); medidor com JS dividido e resolução real; opção Taxa de quadros 60 / 30 estável; falha de abertura do jogo agora aparece na tela. Falta confirmar no Xbox real.
- v0.8.2: medidor de desempenho na tela e perfis de qualidade alta/leve (automático no Xbox).
- v0.8.1: chefes Colosso, Fortaleza e Mamute desenhados a partir das imagens do usuário.
- v0.8.0: história (abertura, vitórias, falas) e apresentação dos chefões.
