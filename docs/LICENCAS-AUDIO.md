# Licenças do áudio (bibliotecas profissionais)

> Gerado por `ferramentas/sons/sons.py` (não edite à mão: rode `python ferramentas/sons/sons.py licencas`).
> Lista **todos os arquivos usados como candidatos** na página de escuta (`ferramentas/escuta.html`).
> Quando um som for para o jogo (próxima etapa), esta lista diz de onde ele veio e com que licença.
> **Obrigatório para vender o jogo.**

## As três bibliotecas

| Biblioteca | Pasta (fora do git) | Licença | O que permite | O que NÃO pode |
|---|---|---|---|---|
| **Kenney** (kenney.nl) | `sons/bibliotecas/kenney/` | CC0 1.0 — domínio público (arquivo `License.txt` de cada pacote) | uso pessoal, educacional e comercial; mudar à vontade; crédito não exigido | — |
| **Sonniss — GDC 2026 Game Audio Bundle** (sonniss.com) | `sons/bibliotecas/sonniss-2026/` | "Sonniss #GameAudioGDC Bundle Licensing Agreement" — royalty-free, mundial, não exclusiva (`License - GDC Game Audio.pdf`) | usar e modificar em projetos pessoais e comerciais, sem crédito, sem pagar por uso, em quantos projetos quiser (jogos incluídos) | vender os sons **soltos, como vieram** (só dentro do jogo); dizer que é autor da gravação original; **usar para treinar, desenvolver ou melhorar inteligência artificial** |
| **Pixabay** (pixabay.com/music) | `sons/bibliotecas/musica/<momento>/` | Pixabay Content License | uso comercial em jogo, sem crédito obrigatório, pode editar | vender ou distribuir o arquivo de música **solto** (fora do jogo); usar de forma enganosa ou ofensiva |

Observações:
- Os arquivos originais **não entram no git** (`.gitignore`: `sons/bibliotecas/`), porque não podem ser redistribuídos soltos.
  No jogo vão só as versões tratadas (MP3), embutidas no jogo — o que as três licenças permitem.
- Sonniss: o tratamento feito aqui (cortar, normalizar, mudar a velocidade, misturar) é edição comum de áudio com scripts
  (`ferramentas/sons/audio.py`); nenhum som foi usado para treinar ou alimentar IA. Mantenha assim.
- Pixabay: guarde o nome do arquivo baixado (ele tem o autor e o número da faixa, ex.: `atlasaudio-happy-cartoon-617572`);
  é a prova de onde veio. A data abaixo é a do arquivo no disco (quando foi baixado/copiado).
- Crédito é opcional nas três. Se quiser: "Sons: Kenney (kenney.nl), Sonniss GDC Game Audio Bundle; músicas: Pixabay".


## Vozes da história (assets/falas/)

As falas da história **não vêm destas bibliotecas**: são vozes geradas por IA para o jogo, com texto próprio. A lista (quem fala, texto e
duração), as vozes usadas e o formato ficam em `falas/LEIAME.md`. Na v0.36.0 entraram nove, da fase 5 (Orla do Rio).

<!-- no-jogo:inicio -->
## Prontos (assets/sons/, v0.58.0) — 9 arquivos

Netuno e filmes de Noronha. Vieram tratados e estão em `data/audio/arquivos-prontos.js` (feito à mão; `sons.py aplicar` não mexe neles):
`netuno_voo`, `netuno_vira`, `netuno_mergulho`, `netuno_nada`, `netuno_motor`, `netuno_motor_mar`, `vidro_racha`, `agua_entra` e `filme_onda`.

- Sonniss GDC Game Audio Bundle 2026 (royalty-free): Sonik Sound Library, Epic Stock Media, 344 Audio, Cinematic Sound Design,
  Alexander Kopeikin e Ivo Vicic.
- Kenney (CC0 1.0, domínio público).

## No jogo (assets/sons/) — 37 arquivos

Os únicos sons das bibliotecas que vão junto com o jogo publicado. Refeita por `sons.py aplicar`.

| Arquivo no jogo | Evento (candidato) | Origem | Licença |
|---|---|---|---|
| `assets/sons/abelha_tiro.mp3` | abelha_tiro (#2) | `kenney/kenney_interface-sounds/Audio/drop_002.ogg` | CC0 1.0 (domínio público) |
| `assets/sons/bomba_lancamento.mp3` | bomba_lancamento (#4) | `kenney/kenney_impact-sounds/Audio/impactPunch_heavy_001.ogg` | CC0 1.0 (domínio público) |
| `assets/sons/canhao_inimigo.mp3` | canhao_inimigo (#4) | `kenney/kenney_impact-sounds/Audio/impactPunch_heavy_002.ogg` | CC0 1.0 (domínio público) |
| `assets/sons/canhao_jabuti.mp3` | canhao_jabuti (#2) | `sonniss-2026/Sonniss.com-GDC2026-GameAudioBundle2of5/Federico Soler - Effective Trailer Booms Vol. 2/EffectiveTrailer_Booms_Vol2_214.wav` | Sonniss GDC Game Audio Bundle — royalty-free |
| `assets/sons/canhao_pesado.mp3` | canhao_pesado (#3) | `sonniss-2026/Sonniss.com-GDC2026-GameAudioBundle2of5/Federico Soler - Effective Trailer Booms Vol. 2/EffectiveTrailer_Booms_Vol2_214.wav` | Sonniss GDC Game Audio Bundle — royalty-free |
| `assets/sons/chefe_rajada.mp3` | chefe_rajada (#4) | `sonniss-2026/Sonniss.com-GDC2026-GameAudioBundle5of5/The Noisery - Moaning Metal/DSGNImpt_Metal Hit Thud Thump Low Ring Geofon 1_The Noisery_Moaning Metal.wav` | Sonniss GDC Game Audio Bundle — royalty-free |
| `assets/sons/chuva_misseis.mp3` | chuva_misseis (#4) | `sonniss-2026/Sonniss.com-GDC2026-GameAudioBundle1of5/344 Audio - Air Designed/AEROJet_Blast Off Clean_344 Audio_Air Designed.wav` | Sonniss GDC Game Audio Bundle — royalty-free |
| `assets/sons/entrou_lobby.mp3` | entrou_lobby (#1) | `kenney/kenney_interface-sounds/Audio/select_006.ogg` | CC0 1.0 (domínio público) |
| `assets/sons/explosao.mp3` | explosao (#4) | `sonniss-2026/Sonniss.com-GDC2026-GameAudioBundle2of5/Federico Soler - Effective Trailer Booms Vol. 2/EffectiveTrailer_Booms_Vol2_214.wav` | Sonniss GDC Game Audio Bundle — royalty-free |
| `assets/sons/explosao_gigante.mp3` | explosao_gigante (#5) | `sonniss-2026/Sonniss.com-GDC2026-GameAudioBundle3of5/Jake Fielding - Interior Wind Rain and Storms/THUN_Interior Thunder Rumble_JF_INT Storm_01.wav` | Sonniss GDC Game Audio Bundle — royalty-free |
| `assets/sons/explosao_inimigo.mp3` | explosao_inimigo (#1) | `sonniss-2026/Sonniss.com-GDC2026-GameAudioBundle2of5/Federico Soler - Effective Trailer Booms Vol. 2/EffectiveTrailer_Booms_Vol2_011.wav` | Sonniss GDC Game Audio Bundle — royalty-free |
| `assets/sons/explosao_jogador.mp3` | explosao_jogador (#4) | `kenney/kenney_sci-fi-sounds/Audio/lowFrequency_explosion_000.ogg` | CC0 1.0 (domínio público) |
| `assets/sons/garagem_melhoria.mp3` | garagem_melhoria (#1) | `sonniss-2026/Sonniss.com-GDC2026-GameAudioBundle1of5/344 Audio - Antique Small Metals/METLMvmt_  Tinkering Antique Lock_344 Audio_Antique Small Metals.wav` | Sonniss GDC Game Audio Bundle — royalty-free |
| `assets/sons/garagem_negado.mp3` | garagem_negado (#1) | `kenney/kenney_interface-sounds/Audio/error_008.ogg` | CC0 1.0 (domínio público) |
| `assets/sons/garagem_troca.mp3` | garagem_troca (#1) | `sonniss-2026/Sonniss.com-GDC2026-GameAudioBundle1of5/344 Audio - Historical Weapons Vol. 2/WEAPArmr_Metal Shield Spin On Floor, Buckler MKH_344 Audio_Medieval Weapons Vol 2.wav` | Sonniss GDC Game Audio Bundle — royalty-free |
| `assets/sons/impacto_bala.mp3` | impacto_bala (#1) | `kenney/kenney_impact-sounds/Audio/impactGeneric_light_001.ogg` | CC0 1.0 (domínio público) |
| `assets/sons/impacto_missil.mp3` | impacto_missil (#4) | `kenney/kenney_impact-sounds/Audio/impactPunch_heavy_003.ogg` | CC0 1.0 (domínio público) |
| `assets/sons/luneta_tiro.mp3` | luneta_tiro (#3) | `kenney/kenney_impact-sounds/Audio/impactBell_heavy_004.ogg` | CC0 1.0 (domínio público) |
| `assets/sons/menu_confirmar.mp3` | menu_confirmar (#1) | `kenney/kenney_interface-sounds/Audio/confirmation_004.ogg` | CC0 1.0 (domínio público) |
| `assets/sons/menu_navegar.mp3` | menu_navegar (#1) | `kenney/kenney_ui-audio/Audio/rollover2.ogg` | CC0 1.0 (domínio público) |
| `assets/sons/menu_voltar.mp3` | menu_voltar (#3) | `kenney/kenney_interface-sounds/Audio/minimize_002.ogg` | CC0 1.0 (domínio público) |
| `assets/sons/metralhadora_dupla.mp3` | metralhadora_dupla (#2) | `kenney/kenney_sci-fi-sounds/Audio/laserRetro_000.ogg` | CC0 1.0 (domínio público) |
| `assets/sons/metralhadora_leve.mp3` | metralhadora_leve (#4) | `kenney/kenney_impact-sounds/Audio/impactGeneric_light_000.ogg` | CC0 1.0 (domínio público) |
| `assets/sons/mina_explosao.mp3` | mina_explosao (#1) | `kenney/kenney_sci-fi-sounds/Audio/lowFrequency_explosion_001.ogg` | CC0 1.0 (domínio público) |
| `assets/sons/missil_drone.mp3` | missil_drone (#3) | `kenney/kenney_sci-fi-sounds/Audio/laserSmall_004.ogg` | CC0 1.0 (domínio público) |
| `assets/sons/missil_helicoptero.mp3` | missil_helicoptero (#3) | `sonniss-2026/Sonniss.com-GDC2026-GameAudioBundle1of5/344 Audio - Barbershop Vol. 1/OBJMisc_Spray Bottle, Spray 1_344 Audio_Barbershop Vol 1.wav` | Sonniss GDC Game Audio Bundle — royalty-free |
| `assets/sons/missil_lancamento.mp3` | missil_lancamento (#3) | `sonniss-2026/Sonniss.com-GDC2026-GameAudioBundle1of5/344 Audio - Elemental Palette Designed Vol. 1/WINDDsgn_Wind, Rush, Whoosh, Long x5 01_344 Audio_Elemental Palette Designed Vol 1.wav` | Sonniss GDC Game Audio Bundle — royalty-free |
| `assets/sons/missil_voo.mp3` | missil_voo (#1) | `kenney/kenney_sci-fi-sounds/Audio/thrusterFire_001.ogg` | CC0 1.0 (domínio público) |
| `assets/sons/mola_queda.mp3` | mola_queda (#2) | `sonniss-2026/Sonniss.com-GDC2026-GameAudioBundle3of5/InMotionAudio - Instrument Case/OBJLug_CaseDown_Concrete12_InMotionAudio_InstrumentCase.wav` | Sonniss GDC Game Audio Bundle — royalty-free |
| `assets/sons/soco_impacto.mp3` | soco_impacto (#6) | `sonniss-2026/Sonniss.com-GDC2026-GameAudioBundle2of5/Epic Stock Media - Anime Game/FGHTImpt_Combat Punch Impact Light Hit Delay Crunchy Vintage Quick Smack 05_ESM_AG.wav` | Sonniss GDC Game Audio Bundle — royalty-free |
| `assets/sons/tiro_jato.mp3` | tiro_jato (#1) | `kenney/kenney_sci-fi-sounds/Audio/laserSmall_002.ogg` | CC0 1.0 (domínio público) |
| `assets/sons/musica-campos.mp3` | musica_campos (#2) | `musica/campos/nastelbom-kids-kids-happy-music-490163.mp3` | Pixabay Content License |
| `assets/sons/musica-canion.mp3` | musica_canion (#1) | `musica/canion/atlasaudio-action-adventure-648363.mp3` | Pixabay Content License |
| `assets/sons/musica-chefe.mp3` | musica_chefe (#2) | `musica/chefe/openmindaudio-japanese-gaming-boss-battle-music-624650.mp3` | Pixabay Content License |
| `assets/sons/musica-menu.mp3` | musica_menu (#1) | `musica/menu/aberrantrealities-forgotten-grooves-547126.mp3` | Pixabay Content License |
| `assets/sons/musica-picos.mp3` | musica_neve (#2) | `musica/neve/nastelbom-epic-adventure-481604.mp3` | Pixabay Content License |
| `assets/sons/musica-vitoria.mp3` | musica_vitoria (#1) | `musica/vitoria/alex-morgan-victory-591331.mp3` | Pixabay Content License |

<!-- no-jogo:fim -->

## Kenney (kenney.nl) — 137 arquivos

Fonte: Kenney (kenney.nl) · Licença: CC0 1.0 (domínio público)

| Arquivo | Pacote | Data | Usado em (evento#candidato) |
|---|---|---|---|
| `footstep_concrete_000.ogg` | kenney_impact-sounds | 2026-12-22 | passos_tita#1 |
| `footstep_concrete_003.ogg` | kenney_impact-sounds | 2026-12-22 | passos_tita#2 |
| `footstep_snow_001.ogg` | kenney_impact-sounds | 2026-12-22 | boneco_neve#1 |
| `impactBell_heavy_002.ogg` | kenney_impact-sounds | 2026-12-22 | estrela_1#1, estrela_2#1, estrela_3#1 |
| `impactBell_heavy_004.ogg` | kenney_impact-sounds | 2026-12-22 | luneta_tiro#3, diamante#5 |
| `impactGeneric_light_000.ogg` | kenney_impact-sounds | 2026-12-22 | metralhadora_leve#4 |
| `impactGeneric_light_001.ogg` | kenney_impact-sounds | 2026-12-22 | impacto_bala#1 |
| `impactGeneric_light_003.ogg` | kenney_impact-sounds | 2026-12-22 | estalinho#3 |
| `impactGlass_heavy_001.ogg` | kenney_impact-sounds | 2026-12-22 | estilhaco#4 |
| `impactGlass_light_000.ogg` | kenney_impact-sounds | 2026-12-22 | abelha_picada#1 |
| `impactGlass_light_002.ogg` | kenney_impact-sounds | 2026-12-22 | diamante#3 |
| `impactGlass_medium_002.ogg` | kenney_impact-sounds | 2026-12-22 | estilhaco#5 |
| `impactMetal_heavy_000.ogg` | kenney_impact-sounds | 2026-12-22 | explosao_jogador#4, impacto_tanque#1 |
| `impactMetal_heavy_001.ogg` | kenney_impact-sounds | 2026-12-22 | explosao_inimigo#1, passos_tita#6 |
| `impactMetal_heavy_002.ogg` | kenney_impact-sounds | 2026-12-22 | investida_impacto#2 |
| `impactMetal_heavy_003.ogg` | kenney_impact-sounds | 2026-12-22 | explosao_inimigo#4, impacto_tanque#2 |
| `impactMetal_light_000.ogg` | kenney_impact-sounds | 2026-12-22 | tiro_jato#2 |
| `impactMetal_light_001.ogg` | kenney_impact-sounds | 2026-12-22 | impacto_bala#2 |
| `impactMetal_medium_000.ogg` | kenney_impact-sounds | 2026-12-22 | passos_tita#5, mina_soltar#2 |
| `impactMining_002.ogg` | kenney_impact-sounds | 2026-12-22 | desmorona#3 |
| `impactPlank_medium_000.ogg` | kenney_impact-sounds | 2026-12-22 | quebra_madeira#1 |
| `impactPlate_heavy_000.ogg` | kenney_impact-sounds | 2026-12-22 | impacto_tanque#3 |
| `impactPlate_heavy_001.ogg` | kenney_impact-sounds | 2026-12-22 | explosao_inimigo#3 |
| `impactPlate_heavy_002.ogg` | kenney_impact-sounds | 2026-12-22 | investida_impacto#1, passos_tita#8 |
| `impactPlate_heavy_004.ogg` | kenney_impact-sounds | 2026-12-22 | soco_impacto#4 |
| `impactPlate_light_000.ogg` | kenney_impact-sounds | 2026-12-22 | desvirar#4 |
| `impactPlate_medium_002.ogg` | kenney_impact-sounds | 2026-12-22 | mina_soltar#4 |
| `impactPunch_heavy_000.ogg` | kenney_impact-sounds | 2026-12-22 | canhao_pesado#5 |
| `impactPunch_heavy_001.ogg` | kenney_impact-sounds | 2026-12-22 | bomba_lancamento#4 |
| `impactPunch_heavy_002.ogg` | kenney_impact-sounds | 2026-12-22 | canhao_inimigo#4 |
| `impactPunch_heavy_003.ogg` | kenney_impact-sounds | 2026-12-22 | impacto_missil#4 |
| `impactPunch_heavy_004.ogg` | kenney_impact-sounds | 2026-12-22 | soco_impacto#3 |
| `impactPunch_medium_000.ogg` | kenney_impact-sounds | 2026-12-22 | metralhadora_dupla#5 |
| `impactSoft_heavy_000.ogg` | kenney_impact-sounds | 2026-12-22 | bomba_lancamento#1, boneco_neve#3 |
| `impactSoft_heavy_001.ogg` | kenney_impact-sounds | 2026-12-22 | mola_queda#1, desvirar#2 |
| `impactSoft_heavy_002.ogg` | kenney_impact-sounds | 2026-12-22 | pulo_queda#2 |
| `impactSoft_heavy_003.ogg` | kenney_impact-sounds | 2026-12-22 | chiclete_ploft#5 |
| `impactSoft_heavy_004.ogg` | kenney_impact-sounds | 2026-12-22 | queda_arvore#3 |
| `impactSoft_medium_000.ogg` | kenney_impact-sounds | 2026-12-22 | metralhadora_leve#2 |
| `impactSoft_medium_001.ogg` | kenney_impact-sounds | 2026-12-22 | impacto_bala#3 |
| `impactTin_medium_000.ogg` | kenney_impact-sounds | 2026-12-22 | metralhadora_dupla#4 |
| `impactTin_medium_001.ogg` | kenney_impact-sounds | 2026-12-22 | impacto_bala#5 |
| `impactWood_heavy_001.ogg` | kenney_impact-sounds | 2026-12-22 | quebra_madeira#2 |
| `impactWood_heavy_002.ogg` | kenney_impact-sounds | 2026-12-22 | desmorona#3 |
| `back_001.ogg` | kenney_interface-sounds | 2026-12-22 | menu_voltar#2 |
| `back_002.ogg` | kenney_interface-sounds | 2026-12-22 | sair_lobby#2 |
| `back_004.ogg` | kenney_interface-sounds | 2026-12-22 | menu_voltar#1 |
| `click_002.ogg` | kenney_interface-sounds | 2026-12-22 | contar#3 |
| `close_001.ogg` | kenney_interface-sounds | 2026-12-22 | sair_lobby#3 |
| `close_004.ogg` | kenney_interface-sounds | 2026-12-22 | menu_voltar#4 |
| `confirmation_001.ogg` | kenney_interface-sounds | 2026-12-22 | garagem_compra#2, especial_pronto#4, onda_completa#1 |
| `confirmation_002.ogg` | kenney_interface-sounds | 2026-12-22 | conserto#3 |
| `confirmation_003.ogg` | kenney_interface-sounds | 2026-12-22 | estrela_1#3, estrela_2#3, estrela_3#3, comecar#2 |
| `confirmation_004.ogg` | kenney_interface-sounds | 2026-12-22 | diamante#2, menu_confirmar#1 |
| `drop_001.ogg` | kenney_interface-sounds | 2026-12-22 | abelha_tiro#1 |
| `drop_002.ogg` | kenney_interface-sounds | 2026-12-22 | abelha_tiro#2 |
| `drop_003.ogg` | kenney_interface-sounds | 2026-12-22 | chiclete_lancar#1 |
| `error_001.ogg` | kenney_interface-sounds | 2026-12-22 | garagem_negado#2 |
| `error_003.ogg` | kenney_interface-sounds | 2026-12-22 | garagem_negado#3 |
| `error_004.ogg` | kenney_interface-sounds | 2026-12-22 | fim_de_jogo#4 |
| `error_006.ogg` | kenney_interface-sounds | 2026-12-22 | garagem_negado#4 |
| `error_008.ogg` | kenney_interface-sounds | 2026-12-22 | garagem_negado#1 |
| `glass_003.ogg` | kenney_interface-sounds | 2026-12-22 | diamante#1, estrela_1#2, estrela_2#2, estrela_3#2, garagem_compra#4, garagem_compra#4 |
| `maximize_002.ogg` | kenney_interface-sounds | 2026-12-22 | menu_confirmar#4 |
| `maximize_003.ogg` | kenney_interface-sounds | 2026-12-22 | garagem_melhoria#3 |
| `maximize_004.ogg` | kenney_interface-sounds | 2026-12-22 | especial_pronto#5, fase_liberada#1 |
| `maximize_005.ogg` | kenney_interface-sounds | 2026-12-22 | escudo_liga#5, entrou_lobby#4 |
| `maximize_006.ogg` | kenney_interface-sounds | 2026-12-22 | bexiga_jogar#3 |
| `minimize_002.ogg` | kenney_interface-sounds | 2026-12-22 | menu_voltar#3 |
| `minimize_005.ogg` | kenney_interface-sounds | 2026-12-22 | escudo_desliga#2, sair_lobby#1 |
| `open_001.ogg` | kenney_interface-sounds | 2026-12-22 | guardachuva_abre#5 |
| `pluck_001.ogg` | kenney_interface-sounds | 2026-12-22 | abelha_tiro#3 |
| `pluck_002.ogg` | kenney_interface-sounds | 2026-12-22 | chiclete_lancar#4 |
| `question_001.ogg` | kenney_interface-sounds | 2026-12-22 | entrou_lobby#2 |
| `question_004.ogg` | kenney_interface-sounds | 2026-12-22 | torre_alerta#3 |
| `scratch_005.ogg` | kenney_interface-sounds | 2026-12-22 | estalinho#4 |
| `scroll_003.ogg` | kenney_interface-sounds | 2026-12-22 | estalinhos_jogar#4 |
| `select_002.ogg` | kenney_interface-sounds | 2026-12-22 | menu_confirmar#2 |
| `select_004.ogg` | kenney_interface-sounds | 2026-12-22 | mina_armada#3, menu_navegar#2 |
| `select_006.ogg` | kenney_interface-sounds | 2026-12-22 | entrou_lobby#1 |
| `switch_002.ogg` | kenney_interface-sounds | 2026-12-22 | turbo_misseis#4 |
| `switch_007.ogg` | kenney_interface-sounds | 2026-12-22 | garagem_troca#2 |
| `tick_001.ogg` | kenney_interface-sounds | 2026-12-22 | contar#1 |
| `tick_002.ogg` | kenney_interface-sounds | 2026-12-22 | mina_armada#4, menu_navegar#4 |
| `tick_004.ogg` | kenney_interface-sounds | 2026-12-22 | abelha_picada#3 |
| `computerNoise_000.ogg` | kenney_sci-fi-sounds | 2026-12-22 | torre_alerta#5 |
| `doorClose_000.ogg` | kenney_sci-fi-sounds | 2026-12-22 | escudo_desliga#4 |
| `doorClose_002.ogg` | kenney_sci-fi-sounds | 2026-12-22 | chefe_invocar#4 |
| `doorOpen_000.ogg` | kenney_sci-fi-sounds | 2026-12-22 | turbo_misseis#3 |
| `doorOpen_001.ogg` | kenney_sci-fi-sounds | 2026-12-22 | garagem_troca#4 |
| `engineCircular_000.ogg` | kenney_sci-fi-sounds | 2026-12-22 | motor_tanque#3 |
| `engineCircular_002.ogg` | kenney_sci-fi-sounds | 2026-12-22 | helicoptero_rotor_continuo#3 |
| `explosionCrunch_000.ogg` | kenney_sci-fi-sounds | 2026-12-22 | canhao_pesado#4, impacto_missil#1 |
| `explosionCrunch_001.ogg` | kenney_sci-fi-sounds | 2026-12-22 | canhao_inimigo#1, mina_explosao#2 |
| `explosionCrunch_002.ogg` | kenney_sci-fi-sounds | 2026-12-22 | explosao#1 |
| `explosionCrunch_003.ogg` | kenney_sci-fi-sounds | 2026-12-22 | explosao#2, explosao_inimigo#3 |
| `explosionCrunch_004.ogg` | kenney_sci-fi-sounds | 2026-12-22 | impacto_missil#2 |
| `forceField_000.ogg` | kenney_sci-fi-sounds | 2026-12-22 | escudo_liga#2 |
| `forceField_001.ogg` | kenney_sci-fi-sounds | 2026-12-22 | nitro_turbina#5 |
| `forceField_002.ogg` | kenney_sci-fi-sounds | 2026-12-22 | escudo_liga#3 |
| `forceField_003.ogg` | kenney_sci-fi-sounds | 2026-12-22 | escudo_desliga#1 |
| `forceField_004.ogg` | kenney_sci-fi-sounds | 2026-12-22 | olhar_carregar#4 |
| `impactMetal_002.ogg` | kenney_sci-fi-sounds | 2026-12-22 | chefe_invocar#2 |
| `laserLarge_000.ogg` | kenney_sci-fi-sounds | 2026-12-22 | luneta_tiro#1 |
| `laserLarge_001.ogg` | kenney_sci-fi-sounds | 2026-12-22 | olhar_disparo#1 |
| `laserLarge_003.ogg` | kenney_sci-fi-sounds | 2026-12-22 | olhar_disparo#2 |
| `laserRetro_000.ogg` | kenney_sci-fi-sounds | 2026-12-22 | metralhadora_dupla#2 |
| `laserRetro_001.ogg` | kenney_sci-fi-sounds | 2026-12-22 | tiro_jato#4 |
| `laserRetro_003.ogg` | kenney_sci-fi-sounds | 2026-12-22 | luneta_tiro#2 |
| `laserSmall_000.ogg` | kenney_sci-fi-sounds | 2026-12-22 | metralhadora_leve#1 |
| `laserSmall_001.ogg` | kenney_sci-fi-sounds | 2026-12-22 | metralhadora_dupla#1 |
| `laserSmall_002.ogg` | kenney_sci-fi-sounds | 2026-12-22 | tiro_jato#1 |
| `laserSmall_004.ogg` | kenney_sci-fi-sounds | 2026-12-22 | missil_drone#3 |
| `lowFrequency_explosion_000.ogg` | kenney_sci-fi-sounds | 2026-12-22 | canhao_inimigo#2, canhao_jabuti#3, chefe_rajada#3, explosao#3, explosao_inimigo#4, explosao_jogador#4 |
| `lowFrequency_explosion_001.ogg` | kenney_sci-fi-sounds | 2026-12-22 | canhao_pesado#1, bomba_lancamento#3, mina_explosao#1 |
| `slime_000.ogg` | kenney_sci-fi-sounds | 2026-12-22 | chiclete_lancar#3, chiclete_ploft#1, bexiga_splash#3 |
| `slime_001.ogg` | kenney_sci-fi-sounds | 2026-12-22 | chiclete_ploft#2 |
| `spaceEngineLarge_001.ogg` | kenney_sci-fi-sounds | 2026-12-22 | pulo_jato#3 |
| `spaceEngineLow_000.ogg` | kenney_sci-fi-sounds | 2026-12-22 | motor_tanque#4 |
| `spaceEngineLow_001.ogg` | kenney_sci-fi-sounds | 2026-12-22 | bombardeiro_chegada#3 |
| `spaceEngineSmall_000.ogg` | kenney_sci-fi-sounds | 2026-12-22 | missil_voo#4, helices_drone#3 |
| `spaceEngineSmall_002.ogg` | kenney_sci-fi-sounds | 2026-12-22 | enxame#5 |
| `spaceEngine_000.ogg` | kenney_sci-fi-sounds | 2026-12-22 | helicoptero_rotor_continuo#4 |
| `thrusterFire_000.ogg` | kenney_sci-fi-sounds | 2026-12-22 | missil_lancamento#2, nitro_turbina#2 |
| `thrusterFire_001.ogg` | kenney_sci-fi-sounds | 2026-12-22 | missil_voo#1, helicoptero_chegada#4 |
| `thrusterFire_002.ogg` | kenney_sci-fi-sounds | 2026-12-22 | missil_drone#2, pulo_jato#4 |
| `thrusterFire_003.ogg` | kenney_sci-fi-sounds | 2026-12-22 | missil_helicoptero#1, turbo#3 |
| `thrusterFire_004.ogg` | kenney_sci-fi-sounds | 2026-12-22 | foguetes_leque#2, soco_foguete#4 |
| `click1.ogg` | kenney_ui-audio | 2026-12-22 | menu_confirmar#3 |
| `click3.ogg` | kenney_ui-audio | 2026-12-22 | menu_navegar#3 |
| `click4.ogg` | kenney_ui-audio | 2026-12-22 | contar#2 |
| `rollover2.ogg` | kenney_ui-audio | 2026-12-22 | menu_navegar#1 |
| `switch3.ogg` | kenney_ui-audio | 2026-12-22 | menu_confirmar#5 |
| `switch4.ogg` | kenney_ui-audio | 2026-12-22 | menu_navegar#5 |
| `switch5.ogg` | kenney_ui-audio | 2026-12-22 | menu_voltar#5 |
| `switch6.ogg` | kenney_ui-audio | 2026-12-22 | entrou_lobby#3 |
| `switch7.ogg` | kenney_ui-audio | 2026-12-22 | sair_lobby#4 |

## Sonniss.com — GDC 2026 Game Audio Bundle — 145 arquivos

Fonte: Sonniss.com — GDC 2026 Game Audio Bundle · Licença: Sonniss GDC Game Audio Bundle — royalty-free

| Arquivo | Pacote | Data | Usado em (evento#candidato) |
|---|---|---|---|
| `AEROJet_Blast Off Clean_344 Audio_Air Designed.wav` | 344 Audio - Air Designed | 2026-12-22 | missil_lancamento#1, missil_voo#2, missil_helicoptero#2, foguetes_leque#1, chuva_misseis#4, investida#1, nitro_turbina#1, soco_foguete#1, pulo_jato#1, turbo#4 |
| `AEROJet_Unidentified Encounter_344 Audio_Air Designed.wav` | 344 Audio - Air Designed | 2026-12-22 | nitro_turbina#3, pulo_jato#2, helicoptero_chegada#1, helicoptero_saida#1, bombardeiro_chegada#2, jatos_passagem#2 |
| `PAPRMisc_Pile Of Antique Books Falling Over 8_344 Audio_Antiques - Books.wav` | 344 Audio - Antique Books | 2026-12-22 | mola_queda#4, quebra_madeira#4, queda_arvore#1, desmorona#1 |
| `METLMvmt_  Tinkering Antique Lock_344 Audio_Antique Small Metals.wav` | 344 Audio - Antique Small Metals | 2026-12-22 | conserto#2, garagem_melhoria#1 |
| `COMType_Typewriter Space Key, Typewriter 05_344 Audio_Antiques - Typewriter.wav` | 344 Audio - Antique Typewriter | 2026-12-22 | estalinho#2, contar#4 |
| `OBJMisc_Hair Dryer, On, Idle, Off 4_344 Audio_Barbershop Vol 1.wav` | 344 Audio - Barbershop Vol. 1 | 2026-12-22 | turbo#2, helices_drone#4 |
| `OBJMisc_Spray Bottle, Spray 1_344 Audio_Barbershop Vol 1.wav` | 344 Audio - Barbershop Vol. 1 | 2026-12-22 | missil_helicoptero#3 |
| `OBJMisc_Wahl Sterling Trimmer, On, Idle, Off_344 Audio_Barbershop Vol 2.wav` | 344 Audio - Barbershop Vol. 2 | 2026-12-22 | helices_drone#2 |
| `DSGNBass_Bass Drop & Downer Fast 16_344 Audio_Bass Drops & Downers.wav` | 344 Audio - Bass Drops & Downers Vol. 1 | 2026-12-22 | nitro_turbina#4, escudo_desliga#5, chefe_estagio#5 |
| `DSGNBass_Bass Drop & Downer Medium 04_344 Audio_Bass Drops & Downers.wav` | 344 Audio - Bass Drops & Downers Vol. 1 | 2026-12-22 | chefe_derrotado#2 |
| `DSGNBass_Bass Drop & Downer Slow 10_344 Audio_Bass Drops & Downers.wav` | 344 Audio - Bass Drops & Downers Vol. 1 | 2026-12-22 | explosao_jogador#3 |
| `DSGNBass_Bass Drop & Downer Fast 12_344 Audio_Bass Drops & Downers Vol 2.wav` | 344 Audio - Bass Drops & Downers Vol. 2 | 2026-12-22 | bomba_aviao#3, assobio_bomba#3 |
| `DSGNBass_Bass Drop & Downer Slow 07_344 Audio_Bass Drops & Downers Vol 2.wav` | 344 Audio - Bass Drops & Downers Vol. 2 | 2026-12-22 | fim_de_jogo#2 |
| `DSGNBass_Tone Downer (Reverb)_344 Audio_Bass Drops and Downers Vol 3.wav` | 344 Audio - Bass Drops & Downers Vol. 3 | 2026-12-22 | chefe_derrotado#1, chefe_derrotado#3, fim_de_jogo#1 |
| `VEHInt_CUP HOLDER, RELEASE 1_344 Audio_Car Foley Vol 1.wav` | 344 Audio - Car Foley Vol. 1 | 2026-12-22 | mola_boing#4, desvirar#3 |
| `GAMECas_Automatic Shuffler, Shuffling 1_344 Audio_Casino Cards Vol 1.wav` | 344 Audio - Casino Cards Vol. 1 | 2026-12-22 | estalinhos_jogar#1 |
| `MAGMisc_Magic Christmas Bells 2_344 Audio_Christmas.wav` | 344 Audio - Christmas Vol. 1 | 2026-12-22 | conserto#4, estrela_1#4, estrela_2#4, estrela_3#4, especial_pronto#1, onda_completa#3, fase_liberada#2, fase_bonus#2 |
| `MAGMisc_Sleigh Movement, Pulling_344 Audio_Christmas.wav` | 344 Audio - Christmas Vol. 1 | 2026-12-22 | estalinhos_jogar#3 |
| `MAGMisc_Wrapping Paper, Opening Present 1_344 Audio_Christmas.wav` | 344 Audio - Christmas Vol. 1 | 2026-12-22 | guardachuva_abre#4 |
| `FOODMisc_Broom Sweeping Up Snacks On Hard Floor 2_344 Audio_CInema Experience.wav` | 344 Audio - Cinema Experience Vol. 1 | 2026-12-22 | estalinhos_jogar#2 |
| `FGHTImpt_4 x Punch, Body 02_344 Audio_Cinematic Fight Vol 1.wav` | 344 Audio - Cinematic Fight Vol. 1 | 2026-12-22 | investida_impacto#3, soco_impacto#1, soco_impacto#2, pulo_queda#4 |
| `EQUISprt_Climbing Gear, Carabiner, Screwing Lock 01_344 Audio_Climbing Gear Foley Vol 1.wav` | 344 Audio - Climbing Gear Foley Vol. 1 | 2026-12-22 | conserto#1, garagem_melhoria#2 |
| `EQUISprt_Climbing Gear, Flicking Carabiner On Rope_344 Audio_Climbing Gear Foley Vol 1.wav` | 344 Audio - Climbing Gear Foley Vol. 1 | 2026-12-22 | turbo_misseis#2 |
| `ANMLRept_Raptor Flair_344 Audio_Dinosaurs.wav` | 344 Audio - Dinosaurs Vol. 1 | 2026-12-22 | chefe_estagio#2 |
| `ANMLRept_T Rex_344 Audio_Dinosaurs.wav` | 344 Audio - Dinosaurs Vol. 1 | 2026-12-22 | chefe_entrada#3, chefe_estagio#1 |
| `ANMLRept_Large Herbivore Roar 01_344 Audio_Dinosaurs Vol 2.wav` | 344 Audio - Dinosaurs Vol. 2 | 2026-12-22 | chefe_entrada#4, chefe_estagio#4 |
| `METLMisc_Metal, Slow Whoosh, Rattle, Pass By x4 01_344 Audio_Elemental Palette Designed Vol 1.wav` | 344 Audio - Elemental Palette Designed Vol. 1 | 2026-12-22 | missil_lancamento#4, foguetes_leque#4, jatos_passagem#5 |
| `WATRMisc_Water, Liquid Impact, Bubble, Sci Fi, Hit 04_344 Audio_Elemental Palette Designed Vol 1.wav` | 344 Audio - Elemental Palette Designed Vol. 1 | 2026-12-22 | abelha_tiro#4, chiclete_lancar#2, chiclete_ploft#4, bexiga_splash#1, bexiga_splash#2 |
| `WINDDsgn_Wind, Rush, Whoosh, Long x5 01_344 Audio_Elemental Palette Designed Vol 1.wav` | 344 Audio - Elemental Palette Designed Vol. 1 | 2026-12-22 | missil_lancamento#3, missil_drone#1, bexiga_jogar#1, helicoptero_chegada#2, helicoptero_saida#2 |
| `METLFric_Large Metal Box, Drag, Geofon_344 Audio_Extreme Winds Vol 1.wav` | 344 Audio - Extreme Winds Vol. 1 | 2026-12-22 | esteira#1 |
| `WOODImpt_Wooden Hit, Dark, Heavy Hit, Vampire's Prison_344 Audio_Haunting Ambiences Vol 3.wav` | 344 Audio - Haunting Ambiences Vol. 3 | 2026-12-22 | chefe_rajada#5, quebra_madeira#5, desmorona#4 |
| `WEAPArmr_Metal Shield Spin On Floor, Buckler MKH_344 Audio_Medieval Weapons Vol 2.wav` | 344 Audio - Historical Weapons Vol. 2 | 2026-12-22 | garagem_troca#1 |
| `WEAPBlnt_Spear And Stick Impact, Wooden MKH 2_344 Audio_Medieval Weapons Vol 2.wav` | 344 Audio - Historical Weapons Vol. 2 | 2026-12-22 | quebra_madeira#3 |
| `ice, block of ice crushed, heavy-015.wav` | Alexander Kopeikin - 100 kHz Designed Ice | 2026-12-22 | mina_explosao#4, boneco_neve#2, desmorona#2 |
| `ice, crack, ice block snapping-001.wav` | Alexander Kopeikin - 100 kHz Designed Ice | 2026-12-22 | estilhaco#1 |
| `ice, surface cracking, fissure, fast, hard-003.wav` | Alexander Kopeikin - 100 kHz Designed Ice | 2026-12-22 | estilhaco#2 |
| `magic, action gesture, evil presence, onslaught-004.wav` | Alexander Kopeikin - Emotion and Magic | 2026-12-22 | olhar_disparo#4 |
| `magic, energy flow, astonishment-001.wav` | Alexander Kopeikin - Emotion and Magic | 2026-12-22 | olhar_carregar#3, especial_pronto#6 |
| `UIMisc_Kalimba 3 Up_CB Sounddesign_APPlicable Sounds.wav` | CB_Sounddesign - Applicable Sounds - Organic UI and Building Games SFX | 2026-12-22 | fase_liberada#6 |
| `UIMisc_Xylophone Ringtone 2_CB Sounddesign_APPlicable Sounds.wav` | CB_Sounddesign - Applicable Sounds - Organic UI and Building Games SFX | 2026-12-22 | fase_bonus#6 |
| `Cartoon Bubbles Short.wav` | Cinematic Sound Design - Cartoon & Animation Vol 2 | 2026-12-22 | chiclete_lancar#7, chiclete_ploft#6 |
| `Cartoon Pull Swoosh Readout.wav` | Cinematic Sound Design - Cartoon & Animation Vol 2 | 2026-12-22 | bexiga_jogar#6 |
| `Cartoon Transition Bass Down.wav` | Cinematic Sound Design - Cartoon & Animation Vol 2 | 2026-12-22 | bomba_aviao#5, assobio_bomba#6, fim_de_jogo#6 |
| `Cartoon Confused Dizzy.wav` | Cinematic Sound Design - Cartoon Bloopers | 2026-12-22 | fim_de_jogo#5 |
| `Vibrato Impact Snap Spin Transition.wav` | Cinematic Sound Design - Cartoon Impacts | 2026-12-22 | mola_boing#6 |
| `Impact Cut Sweep.wav` | Cinematic Sound Design - Colossal Impacts | 2026-12-22 | explosao#8 |
| `Transition Frantic Shaker Snap.wav` | Cinematic Sound Design - Colossal Impacts | 2026-12-22 | estalinhos_jogar#6 |
| `Woosh Debris.wav` | Cinematic Sound Design - Colossal Impacts | 2026-12-22 | desmorona#5 |
| `Game Entry Happy Short.wav` | Cinematic Sound Design - Hybrid Game & UI Elements | 2026-12-22 | comecar#5, fase_bonus#5 |
| `Interface Accept Glassy Snap.wav` | Cinematic Sound Design - Interface & Infographics | 2026-12-22 | diamante#8 |
| `Interface Percussion Snap.wav` | Cinematic Sound Design - Interface & Infographics | 2026-12-22 | estalinho#5 |
| `Interface Pop High Short.wav` | Cinematic Sound Design - Interface & Infographics | 2026-12-22 | chiclete_lancar#6 |
| `Dark Industrial Ambience.wav` | Cinematic Sound Design - Sci-Fi Drones | 2026-12-22 | motor_tanque#6 |
| `Interface Arp Reveal Down Long.wav` | Cinematic Sound Design - System & UI Feedback Elements | 2026-12-22 | especial_pronto#7 |
| `Interface Deny Low Fat Dark.wav` | Cinematic Sound Design - System & UI Feedback Elements | 2026-12-22 | fim_de_jogo#7 |
| `Interface Sci-Fi Ping Down.wav` | Cinematic Sound Design - System & UI Feedback Elements | 2026-12-22 | bomba_aviao#6 |
| `Accept Boing Crunch.wav` | Cinematic Sound Design - UI Interaction Elements | 2026-12-22 | mola_boing#5 |
| `Ting Coins.wav` | Cinematic Sound Design - UI Interaction Elements | 2026-12-22 | diamante#6 |
| `Impact Hit Rapid Chord Reverb.wav` | Cinematic Sound Design - Ultra Transitions & Impacts | 2026-12-22 | chefe_estagio#6 |
| `Transition Braam Slow Dark Creepy.wav` | Cinematic Sound Design - Ultra Transitions & Impacts | 2026-12-22 | chefe_entrada#6 |
| `Woosh Sweep Slide Infographics Basic.wav` | Cinematic Sound Design - Ultra Transitions & Impacts | 2026-12-22 | bexiga_jogar#5 |
| `Button Arp Twinkle.wav` | Cinematic Sound Design - User Interface | 2026-12-22 | estrela_1#5, estrela_2#5, estrela_3#5, onda_completa#6 |
| `Interface Plucks Happy.wav` | Cinematic Sound Design - User Interface | 2026-12-22 | comecar#6 |
| `METLImpt_METAL SWING HIT Weapon Swing To Metallic Body Impact And Resonant Tail 01_DDUMAIS_MWP2.wav` | David Dumais Audio - Melee Weapons Sound Effects Pack 2 | 2026-12-22 | investida_impacto#5 |
| `SWSH_SWING IMPACTS Quick Heavy Weapon Swing To Thud Impact Var 01_DDUMAIS_MWP2.wav` | David Dumais Audio - Melee Weapons Sound Effects Pack 2 | 2026-12-22 | passos_tita#7 |
| `WEAPWhip_WHIP Snap Crack 05_DDUMAIS_MWP2.wav` | David Dumais Audio - Melee Weapons Sound Effects Pack 2 | 2026-12-22 | estalinho#6 |
| `DSGNStngr_Power Up Bright Positive Successful Light Saturation Crash Shimmer 05_ESM_AG.wav` | Epic Stock Media - Anime Game | 2026-12-22 | estrela_1#6, estrela_2#6, estrela_3#6, onda_completa#5, fase_liberada#5 |
| `EXPLDsgn_Explosion Small Blast Enemy Death Crunchy Boom Cartoon Noisy Crash Impact Delay 03_ESM_AG.wav` | Epic Stock Media - Anime Game | 2026-12-22 | explosao#6 |
| `FGHTImpt_Combat Punch Impact Light Hit Delay Crunchy Vintage Quick Smack 05_ESM_AG.wav` | Epic Stock Media - Anime Game | 2026-12-22 | impacto_tanque#6, soco_impacto#6 |
| `GAMEBoard_Game Play Piece Action Organic Connect Dots Fall Bounce 04_ESM_BG.wav` | Epic Stock Media - Board Game - Sound Set Kit for Tabletop and Digital Games | 2026-12-22 | contar#6 |
| `GLASMvmt_Whoosh Glass Crystal Fragments Sharp Shards Dry 05_ESM_EMWI.wav` | Epic Stock Media - Elemental Mutation Whooshes and Impacts | 2026-12-22 | estilhaco#6 |
| `WATRImpt_Impact Water Deep Submerge Bubble Drown Ship Hit 05_ESM_EMWI.wav` | Epic Stock Media - Elemental Mutation Whooshes and Impacts | 2026-12-22 | bexiga_splash#5 |
| `UIAlert_Collect Scifi Futuristic Electronic Bass Burst Sweep Heavy 04_ESM_FG2.wav` | Epic Stock Media - Fantasy Game 2 - Sound Kit for Enchanted Realms | 2026-12-22 | diamante#7 |
| `METLImpt_Metal Old File Impact Tap Against Tire Iron Metallic Hit 01_ESM_HDGM.wav` | Epic Stock Media - HD Game Materials | 2026-12-22 | conserto#5 |
| `WOODFric_Wood Shaker Microphone Head Roll Table Alternate Grainy 05_ESM_HDGM.wav` | Epic Stock Media - HD Game Materials | 2026-12-22 | estalinhos_jogar#7, esteira#5 |
| `MACHMech_Mechanism Counting Machine Interact Loose Container Short 01_ESM_HDLM.wav` | Epic Stock Media - HD Lock And Mechanism Sound Design Kit | 2026-12-22 | mina_soltar#5 |
| `MECHLtch_Click Deep Mechanism Latch Button Nearfield Thunk 02_ESM_HDLM.wav` | Epic Stock Media - HD Lock And Mechanism Sound Design Kit | 2026-12-22 | mina_soltar#1, soco_foguete#1, turbo_misseis#1, chefe_invocar#1 |
| `MECHMisc_Tool Tape Measure Pull Retract Spring Slide Spin Long 07_ESM_HDLM.wav` | Epic Stock Media - HD Lock And Mechanism Sound Design Kit | 2026-12-22 | mola_boing#3, garagem_compra#3, garagem_melhoria#4 |
| `METLTonl_Item Spring Wire Impact Flick Top Clatter Light Tap Roll Handling Short 01_ESM_HDLM.wav` | Epic Stock Media - HD Lock And Mechanism Sound Design Kit | 2026-12-22 | mola_boing#1, mola_boing#2, desvirar#1 |
| `AEROInt_Airplane Interior Small Plane Cruise Altitude Calm Flight 01_ESM_CPS.wav` | Epic Stock Media - Public Spaces - Basic Transportation Sounds | 2026-12-22 | helicoptero_rotor_continuo#2, bombardeiro_chegada#1 |
| `BOATMotr_Diesel Engine Boat Idle Steady Rpm Hum Motor Mic One 01_ESM_CPS.wav` | Epic Stock Media - Public Spaces - Basic Transportation Sounds | 2026-12-22 | motor_tanque#1, motor_tanque#7 |
| `TRNElec_Electric Train Passby 02 Long Subway Slow_ESM_CPS.wav` | Epic Stock Media - Public Spaces - Basic Transportation Sounds | 2026-12-22 | helicoptero_saida#4 |
| `STORM_Texas Rain Thunder Initial Crash Boom Storm 01 Clap Lightning_ESM_CPS.wav` | Epic Stock Media - Public Spaces - Storms Lakes Parks and Rural Nature Exteriors | 2026-12-22 | explosao#7, explosao_gigante#4 |
| `AMBRoom_Factory Loop Heavy Machinery Tonal Roomtone Dark Wind Vent_ESM_SGA3.wav` | Epic Stock Media - Strange Game Ambient Loops 3 | 2026-12-22 | bombardeiro_chegada#4 |
| `MAGShim_Shimmer Loop Small Bell Metal Taps_ESM_SGA3.wav` | Epic Stock Media - Strange Game Ambient Loops 3 | 2026-12-22 | especial_pronto#2, comecar#4, fase_bonus#1 |
| `AMBTrop_Loop Ambience Jungle Night Humid Birds Bug Chirps 01_ESM_SNLS.wav` | Epic Stock Media - Synthesized Nature Loops and Sounds | 2026-12-22 | enxame#4 |
| `ANMLAmph_Animal Frog Echo Short Squished Frequency Formant 03_ESM_SNLS.wav` | Epic Stock Media - Synthesized Nature Loops and Sounds | 2026-12-22 | chiclete_lancar#5 |
| `WINDInt_Loop Weather Wind Whipping Constricted Flow Turbulent 01_ESM_SNLS.wav` | Epic Stock Media - Synthesized Nature Loops and Sounds | 2026-12-22 | missil_voo#3 |
| `DSGNStngr_Action Deploy Units Sword Slice Special Move Layered Swish 04_ESM_TDG.wav` | Epic Stock Media - Tower Defense Game | 2026-12-22 | missil_lancamento#5, foguetes_leque#3, soco_foguete#2, olhar_disparo#5 |
| `ICEBrk_Skill Freeze Whoosh Break Impact Layered Movement Shatter 03_ESM_TDG.wav` | Epic Stock Media - Tower Defense Game | 2026-12-22 | estilhaco#3 |
| `ROBTMvmt_Tower Deploy Hitech Robot Motor Dark Thump Servo Whine 04_ESM_TDG.wav` | Epic Stock Media - Tower Defense Game | 2026-12-22 | passos_tita#3, passos_tita#8, soco_foguete#3, chefe_invocar#5 |
| `WOODImpt_Hit Blood Spill Splat Wood Impact Light Hit Squelch Small Thump 03_ESM_TDG.wav` | Epic Stock Media - Tower Defense Game | 2026-12-22 | impacto_bala#4, chiclete_ploft#3, bexiga_splash#2 |
| `EffectiveTrailer_Alarms_Vol2_HalfNotes_003.wav` | Federico Soler - Effective Trailer Alarms Vol. 2 | 2026-12-22 | chuva_misseis#2, chefe_estagio#3 |
| `EffectiveTrailer_Alarms_Vol2_QuarterNotes_013.wav` | Federico Soler - Effective Trailer Alarms Vol. 2 | 2026-12-22 | chuva_misseis#1, torre_alerta#1 |
| `EffectiveTrailer_Alarms_Vol2_WholeNotes_011.wav` | Federico Soler - Effective Trailer Alarms Vol. 2 | 2026-12-22 | chuva_misseis#3 |
| `EffectiveTrailer_Booms_Vol2_011.wav` | Federico Soler - Effective Trailer Booms Vol. 2 | 2026-12-22 | canhao_pesado#2, canhao_jabuti#1, chefe_rajada#1, explosao_inimigo#1, explosao_jogador#1, explosao_gigante#1, chefe_derrotado#1 |
| `EffectiveTrailer_Booms_Vol2_075.wav` | Federico Soler - Effective Trailer Booms Vol. 2 | 2026-12-22 | canhao_inimigo#3, chefe_rajada#2, explosao_jogador#2, mina_explosao#3, mola_queda#3, pulo_queda#3 |
| `EffectiveTrailer_Booms_Vol2_214.wav` | Federico Soler - Effective Trailer Booms Vol. 2 | 2026-12-22 | canhao_pesado#3, canhao_jabuti#2, explosao#4, explosao_inimigo#2, explosao_gigante#2, chefe_derrotado#4 |
| `ELECArc_ArcDesign15_InMotionAudio_Arc.wav` | InMotionAudio - Arc | 2026-12-22 | escudo_liga#4, escudo_desliga#3, olhar_disparo#3, abelha_picada#2 |
| `ELECArc_ArcPowerUpDesign04_InMotionAudio_Arc.wav` | InMotionAudio - Arc | 2026-12-22 | escudo_liga#1, olhar_carregar#1, especial_pronto#3, fase_liberada#4 |
| `ELECBuzz_Buzz27_InMotionAudio_Arc.wav` | InMotionAudio - Arc | 2026-12-22 | olhar_carregar#5, enxame#2, helices_drone#5 |
| `OBJMisc_CrackerPull_WithBang_Effected_03_InMotionAudio_ChristmasCracker.wav` | InMotionAudio - Christmas Cracker | 2026-12-22 | metralhadora_leve#3, metralhadora_dupla#3, tiro_jato#3, estalinho#1 |
| `FOLYClth_ClothMovement24_InMotionAudio_FoleyT-Shirt.wav` | InMotionAudio - Foley T-Shirt | 2026-12-22 | guardachuva_abre#3, queda_arvore#2 |
| `FOLYClth_ClothMovement29_InMotionAudio_FoleyT-Shirt.wav` | InMotionAudio - Foley T-Shirt | 2026-12-22 | guardachuva_abre#1, bexiga_jogar#2 |
| `FOLYClth_SinglePats04_InMotionAudio_FoleyT-Shirt.wav` | InMotionAudio - Foley T-Shirt | 2026-12-22 | boneco_neve#4 |
| `OBJLug_CaseDown_Concrete12_InMotionAudio_InstrumentCase.wav` | InMotionAudio - Instrument Case | 2026-12-22 | bomba_lancamento#2, mola_queda#2 |
| `OBJLug_Case_Closed06_InMotionAudio_InstrumentCase.wav` | InMotionAudio - Instrument Case | 2026-12-22 | mina_soltar#3 |
| `BEEPMed_Thermometer_Beep11_InMotionAudio_MedicalThermometer.wav` | InMotionAudio - Medical Thermometer | 2026-12-22 | mina_armada#1 |
| `ELECEmf_Thermometer02_InMotionAudio_MedicalThermometer.wav` | InMotionAudio - Medical Thermometer | 2026-12-22 | olhar_carregar#2 |
| `MACHMed_Thermometer_ButtonPress_Beep03_InMotionAudio_MedicalThermometer.wav` | InMotionAudio - Medical Thermometer | 2026-12-22 | mina_armada#2, torre_alerta#2 |
| `GOREMisc_Concrete_MetalPipe02_InMotionAudio_SinisterTextures5.wav` | InMotionAudio - Sinister Textures 5 | 2026-12-22 | luneta_tiro#4, impacto_tanque#4, chefe_invocar#3 |
| `CREAEthr_Aztec Death Whistle Distortion_02_IMA_Death Whistle Samples.wav` | InMotionAudio - The Death Whistle | 2026-12-22 | bomba_aviao#4, assobio_bomba#4 |
| `CREAEthr_Aztec Death Whistle DryPitch12_IMA_Death Whistle Samples.wav` | InMotionAudio - The Death Whistle | 2026-12-22 | bomba_aviao#1, assobio_bomba#1 |
| `MECHClik_USALightSwitch_On05_InMotionAudio_USAHotel.wav` | InMotionAudio - USA Hotel | 2026-12-22 | contar#5 |
| `OBJTape_VelcroRip29_InMotionAudio_Velcro.wav` | InMotionAudio - Velcro | 2026-12-22 | missil_drone#4, missil_helicoptero#4, guardachuva_abre#2, bexiga_jogar#4 |
| `FOLYMisc_WashingBasket_Pats&Movement12_InMotionAudio_WashingBasketFoley.wav` | InMotionAudio - Washing Basket Foley | 2026-12-22 | queda_arvore#4 |
| `FOLYMisc_WashingBasket_Pats&Movement43_InMotionAudio_WashingBasketFoley.wav` | InMotionAudio - Washing Basket Foley | 2026-12-22 | estalinhos_jogar#5 |
| `42 Campfire, Putting Out Fire, Water from Bottle, Variation, Close.wav` | Ivo Vicic - Campfire - Bonfire FX | 2026-12-22 | bexiga_splash#4 |
| `02 Fireworks_ explosions_dense_whistles.wav` | Ivo Vicic - Fireworks FX | 2026-12-22 | assobio_bomba#5 |
| `13 Fireworks_powerful explosions_multiples in a row_near.wav` | Ivo Vicic - Fireworks FX | 2026-12-22 | explosao#5, impacto_missil#3, explosao_gigante#3 |
| `DSGNBram____Cinematic Horn Braam, Epic, Cinematic, Dark, Instrument, Huge-32.wav` | Jake Fielding - Cinematic Horn Braams | 2026-12-22 | chefe_entrada#1 |
| `DSGNBram____Cinematic Horn Braam, Epic, Cinematic, Dark, Instrument, Huge-67.wav` | Jake Fielding - Cinematic Horn Braams | 2026-12-22 | chefe_entrada#2 |
| `THUN_Interior Thunder Rumble_JF_INT Storm_01.wav` | Jake Fielding - Interior Wind Rain and Storms | 2026-12-22 | explosao_gigante#5 |
| `SBmb_Music Box A 013.wav` | Sonic Bat - Music Boxes | 2026-12-22 | diamante#4, comecar#3, fase_liberada#3 |
| `SBmb_Music Box B 028.wav` | Sonic Bat - Music Boxes | 2026-12-22 | onda_completa#2 |
| `SBmb_Music Box C 059.wav` | Sonic Bat - Music Boxes | 2026-12-22 | fim_de_jogo#3, fase_bonus#3 |
| `SBmb_Music Box C Wind Up 006.wav` | Sonic Bat - Music Boxes | 2026-12-22 | garagem_compra#1 |
| `SBvr_Mode Select Wheel 006.wav` | Sonic Bat - Vintage Radio | 2026-12-22 | garagem_troca#3 |
| `CRWDCheer_Small Club, 50 People, Crowd, Spanish, Cheering and Applause-Surround_KSL_KS015.wav` | Sonik Sound Library - Spanish Crowds | 2026-12-22 | vitoria#4 |
| `AERORadio_Quadcopter, Toy, Flying Sustained Close to Mic_KSL_KS013.wav` | Sonik Sound Library - Toy Quadcopter | 2026-12-22 | enxame#1, helicoptero_rotor_continuo#1, helices_drone#1, helices_drone#6 |
| `AERORadio_Quadcopter, Toy, Turn On, Turn Off, Syncing, Calibrate, Beeps_KSL_KS013.wav` | Sonik Sound Library - Toy Quadcopter | 2026-12-22 | turbo#1, helicoptero_chegada#3, torre_alerta#4 |
| `VEHCar_Various Driving at Slow Speed 15 06_SNDBTS_CRS-MMM.wav` | SoundBits - Cars - Mad Mustang Mercury | 2026-12-22 | motor_tanque#2 |
| `VEHSkid_Tire Skids on Gravel 15 06_SNDBTS_CRS-MMM.wav` | SoundBits - Cars - Mad Mustang Mercury | 2026-12-22 | esteira#2 |
| `VEHMoto_Honda CB500F Approach Fast Engine Stop 04_SNDBTS_MCH.wav` | SoundBits - Motorcycles - Honda | 2026-12-22 | investida#3 |
| `VEHBy_Kawasaki Ninja ZX 10R Pass By Fast 04 mono_SNDBTS_MCK.wav` | SoundBits - Motorcycles - Kawasaki | 2026-12-22 | investida#2, jatos_passagem#1 |
| `AMBTraf_Traffic Multiple Cars Passing By 25_SNDBTS_PB-TTC2.wav` | SoundBits - Pass-By - Trains, Trucks & Cars 2 | 2026-12-22 | jatos_passagem#4 |
| `TRNMisc_Pass By Train 41_SNDBTS_PB-TTC2.wav` | SoundBits - Pass-By - Trains, Trucks & Cars 2 | 2026-12-22 | esteira#4 |
| `VEHFrght_Freight Truck Pass By 22_SNDBTS_PB-TTC2.wav` | SoundBits - Pass-By - Trains, Trucks & Cars 2 | 2026-12-22 | investida#4, helicoptero_saida#3 |
| `CREAInsc_Insectoid Creature Tremble Attack Long 1_SNDBTS_VB-SE.wav` | SoundBits - Vox Bestiae - Source Elements | 2026-12-22 | abelha_picada#4, enxame#3 |
| `WHSTHmn_Whistle Male 06 09_SNDBTS_VH.wav` | SoundBits - Vox Hominis - Human Effort Voices | 2026-12-22 | bomba_aviao#2, assobio_bomba#2 |
| `DSGNImpt_Metal Hit Thud Thump Low Ring Geofon 1_The Noisery_Moaning Metal.wav` | The Noisery - Moaning Metal | 2026-12-22 | canhao_jabuti#4, chefe_rajada#4, impacto_tanque#5, investida_impacto#4, soco_impacto#5, pulo_queda#1, passos_tita#4 |
| `DSGNTonl_Designed Metal Bowed Screech Tonal Reverb 7_The Noisery_Moaning Metal.wav` | The Noisery - Moaning Metal | 2026-12-22 | chefe_entrada#5 |
| `UIGlitch_Designed_Glitch_Corrupted_Data Error_The Noisery_Rich Glitch_06.wav` | The Noisery - Rich Glitch | 2026-12-22 | garagem_negado#5 |
| `TRNElec_Train Electric Passenger By Close Right To_The Noisery_Transit Tunes_ The German Train Collection_01.wav` | The Noisery - Transit Tunes - The German Train Collection | 2026-12-22 | jatos_passagem#3 |
| `MACHInd_Crane Onboard Ride Squeaks Motors_CW.wav` | Victor Ermakov - Industrial Ambiences - Ship Repair Factory | 2026-12-22 | motor_tanque#5, esteira#3 |

## Pixabay (pixabay.com/music) — 18 arquivos

Fonte: Pixabay (pixabay.com/music) · Licença: Pixabay Content License

| Arquivo | Pacote | Data | Usado em (evento#candidato) |
|---|---|---|---|
| `atlasaudio-happy-cartoon-617572.mp3` | campos | 2026-12-22 | musica_campos#1 |
| `nastelbom-kids-kids-happy-music-490163.mp3` | campos | 2026-12-22 | musica_campos#2 |
| `the_mountain-kids-cartoon-634007.mp3` | campos | 2026-12-22 | musica_campos#3 |
| `atlasaudio-action-adventure-648363.mp3` | canion | 2026-12-22 | musica_canion#1 |
| `atlasaudio-adventure-636768.mp3` | canion | 2026-12-22 | musica_canion#2 |
| `atlasaudio-western-519642.mp3` | canion | 2026-12-22 | musica_canion#3 |
| `nastelbom-game-game-music-647409.mp3` | chefe | 2026-12-22 | musica_chefe#1 |
| `openmindaudio-japanese-gaming-boss-battle-music-624650.mp3` | chefe | 2026-12-22 | musica_chefe#2 |
| `the_mountain-game-game-music-508018.mp3` | chefe | 2026-12-22 | musica_chefe#3 |
| `aberrantrealities-forgotten-grooves-547126.mp3` | menu | 2026-12-22 | musica_menu#1 |
| `aberrantrealities-maybe-a-merchant-542391.mp3` | menu | 2026-12-22 | musica_menu#2 |
| `vaitsez-game-game-music-607172.mp3` | menu | 2026-12-22 | musica_menu#3 |
| `atlasaudio-adventure-epic-645072.mp3` | neve | 2026-12-22 | musica_neve#1 |
| `nastelbom-epic-adventure-481604.mp3` | neve | 2026-12-22 | musica_neve#2 |
| `nastelbom-epic-adventure-485879.mp3` | neve | 2026-12-22 | musica_neve#3 |
| `alex-morgan-victory-591331.mp3` | vitoria | 2026-12-22 | vitoria#1, musica_vitoria#1 |
| `lnplusmusic-fanfare-award-awards-music-614541.mp3` | vitoria | 2026-12-22 | comecar#1, vitoria#2, musica_vitoria#2 |
| `tatamusic-winner-winner-music-599003.mp3` | vitoria | 2026-12-22 | onda_completa#4, vitoria#3, fase_bonus#4, musica_vitoria#3 |

---
Total: 300 arquivos de origem em 498 usos (manifesto de 2026-12-22 11:28).
