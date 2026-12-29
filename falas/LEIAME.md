# Falas da história (Steel Fauna)

Áudios das falas da história, gerados com IA. Os WAV desta pasta são os ORIGINAIS e ficam fora do git
(`.gitignore`); o jogo usa as versões comprimidas em `assets/falas/` (essas vão para o git).

Formato dos originais: WAV, mono, 24 000 Hz, 16 bits.

## Formato no jogo (v0.8.1)

Cada fala vai em **dois formatos**, os dois feitos pelos codificadores do próprio Windows (Media
Foundation, `ferramentas/converter_fala.ps1`, chamado pelo script — nada a instalar):

| Arquivo | Formato | Tamanho (29 falas) | Papel |
|---|---|---|---|
| `<nome>.mp3` | MP3, mono, 32 000 Hz, 48 kbit/s | ~1231 KB | **principal**: o Edge/Chromium decodifica MP3 com decodificador próprio, em qualquer aparelho |
| `<nome>.m4a` | AAC-LC, mono, 24 000 Hz, 48 kbit/s | ~868 KB | **reserva**: depende do decodificador AAC do sistema |

O jogo pergunta ao navegador quais formatos ele toca (`canPlayType`), tenta na ordem da lista
(`FORMATOS_FALA` no script) e, se baixar ou decodificar falhar, passa para o próximo. Se nenhum tocar,
a legenda aparece normalmente, a cena segue pelo tempo da ficha e a **faixa vermelha de erros** embaixo da
tela mostra "Fala não tocou: ... — motivo" (dá para fotografar). Opus seria menor, mas o Windows não tem
codificador Opus embutido.

**Testar no Xbox:** abra `teste-controle.html` e use **🗣 Testar fala**: mostra o formato escolhido, o estado
(tocando/terminou/erro), o erro e o nível medido na saída ("saiu som").

## Como trocar uma fala

1. Salve o WAV novo nesta pasta com o MESMO nome (ex.: `abertura-02-vortex.wav`). Qualquer taxa serve.
2. Rode `python ferramentas/processar_cenario.py historia` (converte a fala nos dois formatos e atualiza as
   durações em `data/historia/arquivos.js`; só reconverte WAV mais novo que a saída, `--falas-todas` força).
3. Faça commit de `assets/falas/` e `data/historia/arquivos.js`.
4. Fala do **Vórtex** em filme (`abertura-02-vortex`, `vitoria-mamute-01-vortex`): rode também
   `python ferramentas/boca_do_vortex.py`, para a boca dele acompanhar a voz nova.
5. Se o TEXTO mudou, atualize a legenda na ficha da cena (`data/historia/*.js`) ou, nas falas dos chefes,
   no bloco `apresentacao` da ficha do chefe (`data/chefes/*.js`), e a tabela abaixo.

Fala nova (outro nome): coloque o WAV aqui, rode o script e use o nome na ficha da cena.

## Vozes (v0.33.0)

Cada personagem tem a sua voz, a mesma em todas as falas. Feitas no Google AI Studio, com o Gemini 3.8 Flash TTS:

| Personagem | Voz |
|---|---|
| Narrador | Charon |
| Vórtex | Algenib |
| Aurora | Leda |

Fala nova: use a voz do personagem, para ele não mudar de jeito no meio da história.

## Personagens

- **Narrador** — conta a história (abertura).
- **AURORA** — IA do bem, amiga dos pilotos; nasceu na Base Esperança.
- **VÓRTEX** — IA do mal, mandona e trapalhona; controla os robôs e os chefes.
- **Base Esperança** — o último QG, protegido pelos cientistas (lugar, não fala).

## Nome dos arquivos

`<momento>-<nº, se houver mais de uma>-<personagem>.wav`. Momentos: `abertura`, `chefe-<chefe>` (quando o
chefe chega), `dica-<chefe>` (Aurora, na primeira luta), `abertura-<lugar>` (antes de uma fase), `vitoria-<chefe>` (depois de vencê-lo),
`<chefe>-caiu` (na primeira vez que ele cai).

## Roteiro

| Arquivo | Quem | Fala | Duração |
|---|---|---|---|
| `abertura-01-narrador.wav` | Narrador | "Era uma vez um mundo cheio de robôs ajudantes... até que uma inteligência artificial chamada Vórtex resolveu mandar em tudo." | 12,5 s |
| `abertura-02-vortex.wav` | Vórtex | "Ha-ha! Agora todos os robôs obedecem a mim! Os países serão meus!" | 8,6 s |
| `abertura-03-narrador.wav` | Narrador | "Mas um grupo de cientistas protegeu o último QG: a Base Esperança. E lá nasceu uma nova amiga." | 8,9 s |
| `abertura-04-aurora.wav` | Aurora | "Olá, pilotos! Eu sou a Aurora. Juntos, vamos recuperar cada país. Preparados?" | 5,5 s |
| `chefe-colosso-vortex.wav` | Vórtex | "Conheçam o Colosso, o tanque mais gigante que eu já construí!" | 6,2 s |
| `chefe-fortaleza-vortex.wav` | Vórtex | "Ninguém passa pela minha Fortaleza! Nem tentem!" | 4,6 s |
| `chefe-mamute-vortex.wav` | Vórtex | "No gelo, quem manda é o Mamute! Brrr, que medo... de vocês não!" | 5,2 s |
| `vitoria-colosso-aurora.wav` | Aurora | "Conseguimos! Os Campos estão livres! Mas o Vórtex fugiu para o deserto..." | 5,6 s |
| `vitoria-fortaleza-aurora.wav` | Aurora | "O Cânion Dourado voltou a brilhar! Próxima parada: as montanhas geladas!" | 5,3 s |
| `vitoria-mamute-01-vortex.wav` | Vórtex | "Grrr! Vocês venceram desta vez... mas eu tenho mais robôs escondidos!" | 7,7 s |
| `vitoria-mamute-02-aurora.wav` | Aurora | "E nós vamos estar prontos. Bom trabalho, pilotos!" | 3,3 s |
| `abertura-ponte-01-narrador.wav` | Narrador | "A baía parecia tranquila. Parecia... Porque, lá no fundo, uma coisa enorme estava dormindo." | 11,3 s |
| `abertura-ponte-02-vortex.wav` | Vórtex | "Acorda, meu polvo! Está na hora de pegar uma ponte... só pra mim! Ha, ha, ha!" | 8,9 s |
| `abertura-ponte-03-aurora.wav` | Aurora | "Pilotos, o polvo do Vórtex tomou a ponte! A cidade inteira está presa do outro lado!" | 5,8 s |
| `abertura-ponte-04-aurora.wav` | Aurora | "Liguem os motores. Vamos abrir esse caminho, juntos!" | 3,4 s |
| `chefe-polvo-vortex.wav` | Vórtex | "Cuidado com os meus oito abraços! Bom... contei só três. Mas são fortes!" | 6,9 s |
| `dica-polvo-aurora.wav` | Aurora | "Drone nos tentáculos, canhão no olho!" | 2,4 s |
| `vitoria-polvo-01-vortex.wav` | Vórtex | "Não, não, não! Meu polvo! Vocês sabem quanto custa um tentáculo?!" | 6,5 s |
| `vitoria-polvo-02-aurora.wav` | Aurora | "A ponte está livre! Olhem só: a cidade inteira está buzinando pra vocês!" | 5,3 s |
| `vitoria-polvo-03-narrador.wav` | Narrador | "E a baía voltou a dormir em paz. Mas, bem longe dali, o Vórtex já tinha outra ideia..." | 10,1 s |
| `abertura-rio-01-narrador.wav` | Narrador | "Já era noite quando eles chegaram ao Rio de Janeiro. A lua estava cheia... e alguma coisa enorme voava lá em cima." | 13,4 s |
| `abertura-rio-02-vortex.wav` | Vórtex | "Perderam o sono, é? Que peninha! Esta noite, quem manda no céu do Rio... sou eu! Ha, ha, ha!" | 11,7 s |
| `abertura-rio-03-aurora.wav` | Aurora | "Pilotos, a cidade está toda acesa, mas os robôs tomaram a praia. Vamos devolver a noite para quem mora aqui!" | 7,6 s |
| `chefe-arara-vortex.wav` | Vórtex | "Conheçam a minha arara! Ela não repete o que os outros falam... ela solta bomba!" | 8,8 s |
| `dica-arara-aurora.wav` | Aurora | "Olhem a sombra no chão e saiam de baixo! Drone, mire nas turbinas!" | 4,5 s |
| `arara-caiu-aurora.wav` | Aurora | "A turbina quebrou! Ela caiu! É agora, atirem!" | 3,9 s |
| `vitoria-arara-01-vortex.wav` | Vórtex | "Não, não, não! Minha ararinha! Olha a bagunça de penas... e agora, quem é que vai varrer tudo isso?!" | 9,9 s |
| `vitoria-arara-02-aurora.wav` | Aurora | "Conseguimos! Olhem para cima, pilotos: agora o céu é só da lua e das estrelas." | 6,1 s |
| `vitoria-arara-03-narrador.wav` | Narrador | "E o Rio voltou a dormir ao som do mar. Só o Vórtex ficou acordado, com a vassoura na mão... e outra ideia na cabeça." | 11,3 s |
| `chefe-tubarao-vortex.wav` | Vórtex | "Conheçam o meu tubarão! Ele tem duzentos dentes... e não escova nenhum!" | 7,5 s |
| `dica-tubarao-aurora.wav` | Aurora | "Quando ele abrir a boca, mirem lá dentro!" | 2,8 s |
| `tubarao-caiu-aurora.wav` | Aurora | "Isso! Ele ficou tonto! É agora, pilotos!" | 3,4 s |

Fase 6, Fernando de Noronha (v0.58.0): `abertura-noronha-01-narrador`, `-02-vortex`, `-03-aurora` e `vitoria-tubarao-01-vortex`, `-02-aurora`, `-03-narrador`. O texto está nas legendas de `data/historia/filmes-noronha.js`.

Nomes originais (v0.7.1): `narrador 1`, `vortex`, `narrador 2`, `aurora`, `colosso`, `fortaleza`,
`mamute`, `Colosso, AURORA`, `Fortaleza, AURORA`, `Mamute, VÓRTEX`, `AURORA 2` (nesta ordem da tabela).
Todas as 11 foram trocadas na v0.33.0 por vozes próprias, com o mesmo texto e o mesmo nome. A conferência foi por
duração e pelo texto das legendas; o conteúdo dos áudios não foi ouvido por quem integrou.
