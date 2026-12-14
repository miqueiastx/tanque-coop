# Falas da história (War Machine)

Áudios das falas da história, gerados com IA. Os WAV desta pasta são os ORIGINAIS e ficam fora do git
(`.gitignore`); o jogo usa as versões comprimidas em `assets/falas/<nome>.m4a` (essas vão para o git).

Formato dos originais: WAV, mono, 24 000 Hz, 16 bits.

## Formato no jogo (v0.8.0)

**AAC-LC em .m4a, mono, 24 000 Hz, 48 kbit/s** (~6 KB por segundo; as 11 falas somam ~260 KB, contra
~3 MB em WAV). Por quê: o Edge (Windows e Xbox) decodifica AAC nativamente, a qualidade de voz a 48 kbit/s
é limpa na TV, e o codificador é o do próprio Windows (Media Foundation), então a conversão não exige
instalar nada (`ferramentas/converter_fala.ps1`, chamado pelo script). Opus seria um pouco menor, mas
precisaria de um programa a mais para codificar.

## Como trocar uma fala

1. Salve o WAV novo nesta pasta com o MESMO nome (ex.: `abertura-02-vortex.wav`). Qualquer taxa serve.
2. Rode `python ferramentas/processar_cenario.py historia` (converte todas as falas e atualiza as durações
   em `data/historia/arquivos.js`).
3. Faça commit de `assets/falas/` e `data/historia/arquivos.js`.
4. Se o TEXTO mudou, atualize a legenda na ficha da cena (`data/historia/*.js`) ou, nas falas dos chefes,
   no bloco `apresentacao` da ficha do chefe (`data/chefes/*.js`), e a tabela abaixo.

Fala nova (outro nome): coloque o WAV aqui, rode o script e use o nome na ficha da cena.

> Hoje todas as falas usam a mesma voz; no futuro cada personagem terá voz própria — regerar mantendo
> o mesmo nome de arquivo.

## Personagens

- **Narrador** — conta a história (abertura).
- **AURORA** — IA do bem, amiga dos pilotos; nasceu na Base Esperança.
- **VÓRTEX** — IA do mal, mandona e trapalhona; controla os robôs e os chefes.
- **Base Esperança** — o último QG, protegido pelos cientistas (lugar, não fala).

## Nome dos arquivos

`<momento>-<nº, se houver mais de uma>-<personagem>.wav`. Momentos: `abertura`, `chefe-<chefe>` (quando o
chefe chega), `vitoria-<chefe>` (depois de vencê-lo).

## Roteiro

| Arquivo | Quem | Fala | Duração |
|---|---|---|---|
| `abertura-01-narrador.wav` | Narrador | "Era uma vez um mundo cheio de robôs ajudantes... até que uma inteligência artificial chamada Vórtex resolveu mandar em tudo." | 9,9 s |
| `abertura-02-vortex.wav` | Vórtex | "Ha-ha! Agora todos os robôs obedecem a mim! Os países serão meus!" | 6,6 s |
| `abertura-03-narrador.wav` | Narrador | "Mas um grupo de cientistas protegeu o último QG: a Base Esperança. E lá nasceu uma nova amiga." | 8,3 s |
| `abertura-04-aurora.wav` | Aurora | "Olá, pilotos! Eu sou a Aurora. Juntos, vamos recuperar cada país. Preparados?" | 5,9 s |
| `chefe-colosso-vortex.wav` | Vórtex | "Conheçam o Colosso, o tanque mais gigante que eu já construí!" | 4,5 s |
| `chefe-fortaleza-vortex.wav` | Vórtex | "Ninguém passa pela minha Fortaleza! Nem tentem!" | 3,4 s |
| `chefe-mamute-vortex.wav` | Vórtex | "No gelo, quem manda é o Mamute! Brrr, que medo... de vocês não!" | 5,3 s |
| `vitoria-colosso-aurora.wav` | Aurora | "Conseguimos! Os Campos estão livres! Mas o Vórtex fugiu para o deserto..." | 5,0 s |
| `vitoria-fortaleza-aurora.wav` | Aurora | "O Cânion Dourado voltou a brilhar! Próxima parada: as montanhas geladas!" | 5,5 s |
| `vitoria-mamute-01-vortex.wav` | Vórtex | "Grrr! Vocês venceram desta vez... mas eu tenho mais robôs escondidos!" | 5,3 s |
| `vitoria-mamute-02-aurora.wav` | Aurora | "E nós vamos estar prontos. Bom trabalho, pilotos!" | 3,1 s |

Nomes originais (v0.7.1): `narrador 1`, `vortex`, `narrador 2`, `aurora`, `colosso`, `fortaleza`,
`mamute`, `Colosso, AURORA`, `Fortaleza, AURORA`, `Mamute, VÓRTEX`, `AURORA 2` (nesta ordem da tabela).
A conferência foi por duração e ritmo (1,8 a 2,6 palavras por segundo em todas, com fala do começo ao
fim); o conteúdo não foi ouvido.
