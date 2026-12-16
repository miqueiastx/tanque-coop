# Teste no Xbox (v0.10.3): som, qualidade e crateras

São **3 fotos da TV** e uns 10 minutos. Se alguma coisa ainda estiver errada, há uma segunda parte.

## Ligar o medidor

**Opções > aba Tela > Medidor: SIM.** (RB troca de aba.)
Atalho em qualquer tela: segure **LB** e, sem soltar, segure **View** por 2 segundos.

## Parte 1: som

1. Abra o jogo no Edge. Na tela de ativação, use a setinha e clique em **Ativar som**. Deve tocar um aviso e a
   Aurora dizer "Olá, pilotos! Eu sou a Aurora".
2. O cartão vira **Testar som**. **Não ouviu?** Clique de novo: cada clique liga o som outra vez e repete o teste.
   Se aparecer **"Som bloqueado — aperte de novo"**, anote: é o navegador recusando.
3. Continua mudo? Com o controle já ligado, vá em **Opções > aba Som**. Ali há o mesmo **Testar som** e, embaixo,
   **Religar som**, que **troca o caminho de saída** (são três). Aperte A em Religar som, espere
   2 segundos e, se continuar mudo, aperte de novo. Ele mostra "Saída 1", "Saída 2" ou "Saída 3".
   A saída que ficar escolhida é lembrada na próxima vez.
4. Confira também se a **aba do Edge não está silenciada** (menu da aba: "Reativar som da guia").
5. **Foto 1**: menu principal com o medidor ligado. As linhas que importam:

| Linha do medidor | O que deve mostrar |
|---|---|
| **áudio** | `ligado`, a taxa (ex.: `48000 Hz`), a saída e o **pico** |
| **volumes** | `geral`, `música`, `efeitos` e `falas` maiores que 0 |

Como ler o **pico** com a música tocando:
- **pico maior que 0.02 e nenhum som na TV**: o jogo está mandando som e ele se perde depois, no navegador
  ou no console. Tente as outras saídas e anote se alguma funcionou.
- **pico 0.00**: o defeito está no jogo. Mande a foto.
- **`suspenso`** em vez de `ligado`: falta o clique em Ativar som.

## Histórias e chefes (só conferir)

- A abertura toca toda vez que você entra na fase 1, e o Colosso é apresentado toda vez que chega.
- O que você já viu nesse console mostra **"A Pular"** no alto à direita. O que nunca viu vai até o fim, sem pular.

## Parte 2: qualidade e fluidez

1. Em **Opções > Tela**, deixe **Qualidade: Auto** e **Quadros: 60**.
2. **Foto 2**: comece a fase 1 e fotografe logo no começo, com o medidor ligado.
   - A linha **qualidade** deve dizer **`Auto → Leve`** e `1280x720`, com o motivo entre parênteses.
   - Se disser `Auto → Alta (Xbox não detectado)`, as linhas **aparelho** e **placa de vídeo** mostram como
     o console se identifica. A foto delas resolve o caso.
   - Mesmo sem ser reconhecido, o jogo desce sozinho para Leve depois de uns 6 segundos lento.
3. Jogue até a luta contra o **Colosso** e deixe o chão bem esburacado.
   **Foto 3**: no meio da luta. Importam a 1ª linha (FPS e quadro), a linha **fora do JS** e **crateras**.

## Se a luta do Colosso ainda estiver lenta

Durante a luta, segure **RB** e, sem soltar, **View** por 2 segundos: abre o **MODO LABORATÓRIO**. Sua vida
não passa da metade para baixo e o Colosso não morre.

- **Direcional para cima/baixo** escolhe a linha; **esquerda/direita** liga ou desliga.
- Depois de cada mudança, jogue 10 segundos. A lista "Combinações já medidas" guarda as 8 últimas, então
  **uma foto no fim basta**.

Meça nesta ordem, ligando de volta cada linha antes da próxima:

1. Tudo LIGADO
2. **Marcas e rachaduras** desligado
3. **Crateras no contorno** desligado
4. **Terreno** desligado
5. **Veículos** desligado
6. **Partículas/fumaça** desligado
7. Tudo ligado, **Resolução 960x540**

*"Chão em cache" é só para comparar: desligado, o jogo redesenha o chão inteiro a cada quadro e fica mais
pesado de propósito.*

Para sair, segure **RB** e **View** por 2 segundos de novo.

## O que mandar

As fotos e três respostas: **saiu som (aviso e fala)? em qual saída? a luta do Colosso ficou lisa?**

## Como ler (para quem for ajustar)

- O FPS **sobe bastante** quando um grupo é desligado: é ele que pesa.
- Sobe só com a resolução 960x540: o limite é a quantidade de pixels. Baixe `escalaRender` do perfil "leve"
  em `data/qualidade.js`.
- Não muda com nada: o limite é o navegador ou a TV. Use **Quadros: 30 estável**.
- **chão: N blocos, X refeitos/s**: sem explosões, X tem de ser 0 com a câmera parada. Se não for, o cache do
  chão está sendo refeito à toa.
