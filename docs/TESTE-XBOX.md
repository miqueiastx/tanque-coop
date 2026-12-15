# Teste no Xbox (v0.8.3): descobrir o que pesa na tela

São **8 fotos da TV**, todas na luta contra o **Colosso** (fase 1). Leva uns 5 minutos.
O jogo ajuda: enquanto o laboratório está ligado, a sua vida não passa da metade para baixo e o
Colosso não morre. Pode medir com calma.

## Preparar

1. Abra o jogo no Edge do Xbox e espere carregar.
2. Em **Opções**, aba **Tela** (RB troca de aba), confira: **Qualidade: Auto** e **Quadros: 60**.
3. Jogue a **fase 1** com a **Lebre** até o Colosso chegar. Espere a apresentação dele acabar.
4. Segure **RB**, e sem soltar segure **View** (o botão pequeno da esquerda) por **2 segundos**.
   Aparecem duas caixas: o medidor à esquerda e o **MODO LABORATÓRIO** à direita.
   *Aperte o RB primeiro: o View sozinho troca a tela cheia.*

## Como mexer

- **Direcional para cima/baixo**: escolhe a linha.
- **Direcional para esquerda/direita**: liga ou desliga aquela linha (ou troca a resolução).
- Depois de cada mudança, **continue jogando normalmente (andando e atirando) por 10 segundos** e
  só então tire a foto. As duas caixas precisam aparecer na foto.

## As 8 fotos

| Foto | O que deixar na tela |
|---|---|
| 1 | Tudo LIGADO, como abriu (resolução 1280x720) |
| 2 | Só **HUD** desligado |
| 3 | Ligue o HUD de volta. Só **Veículos** desligado |
| 4 | Ligue os veículos de volta. Só **Partículas/fumaça** desligado |
| 5 | Ligue as partículas de volta. **Céu/fundo** e **Camada do meio** desligados |
| 6 | **Tudo desligado** (as 9 linhas; a tela fica quase vazia) |
| 7 | Ligue tudo de volta. **Resolução 960x540** |
| 8 | Tudo ligado. **Resolução 1920x1080** |

A lista **"Combinações já medidas"**, embaixo na caixa da direita, guarda as 8 últimas. Se alguma foto
sair ruim, a foto 8 já traz os números de quase todas.

## Terminar

Segure **RB** e depois **View** por 2 segundos de novo: tudo volta ao normal. Sair da fase também desfaz.

## Se sobrar um minuto

Em **Opções**, aba **Tela**, mude **Quadros** para **30 estável** e jogue a mesma luta. Conte se ficou mais
liso ou mais travado do que em 60. Depois pode voltar para 60.

## O que mandar

As 8 fotos e uma frase: a luta ficou mais lisa do que antes, igual ou pior?

## Como ler (para quem for ajustar)

- O FPS **sobe bastante** quando um grupo é desligado: é ele que pesa.
- O FPS **não muda** nem com tudo desligado (foto 6): o limite não é a pintura do jogo, é o navegador
  ou a TV. Nesse caso o "30 estável" é o melhor caminho.
- O FPS sobe só na foto 7: o limite é a quantidade de pixels. Baixe `escalaRender` do perfil "leve" em
  `data/qualidade.js`.
- Na TV de 60 Hz o FPS não passa de 60. Se a foto 1 já mostrar 60, o problema está resolvido.
