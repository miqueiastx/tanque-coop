# Eventos de som do jogo (v0.17.0)

> Gerado por `ferramentas/sons/sons.py preparar` a partir de `ferramentas/sons/candidatos.py`.
> "Hoje" = id do som sintetizado em `data/audio/efeitos.js` (ou faixa de `data/audio/musica.js`).
> Candidatos: ouça e escolha em `ferramentas/escuta.html` (veja `docs/COMO-PERSONALIZAR.md`, "Sons profissionais").

## Tiros

| Evento | Hoje | Onde toca | Candidatos |
|---|---|---|---|
| **Tiro do canhão do Tatu** `canhao_pesado` | canhao_pesado | data/armas/canhao-tatu.js | 1) lowFrequency_explosion_001; 2) EffectiveTrailer_Booms_Vol2_011; 3) EffectiveTrailer_Booms_Vol2_214; 4) explosionCrunch_000; 5) impactPunch_heavy_000 |
| **Tiro dos tanques inimigos e das torres** `canhao_inimigo` | canhao_inimigo | data/armas/canhao-inimigo.js, canhao-torre.js | 1) explosionCrunch_001; 2) lowFrequency_explosion_000; 3) EffectiveTrailer_Booms_Vol2_075; 4) impactPunch_heavy_002 |
| **Tiro do canhão pesado do Jabuti** `canhao_jabuti` | canhao_jabuti | data/armas/canhao-jabuti.js | 1) EffectiveTrailer_Booms_Vol2_011; 2) EffectiveTrailer_Booms_Vol2_214; 3) lowFrequency_explosion_000; 4) DSGNImpt_Metal Hit Thud Thump Low Ring Geofon 1_ |
| **Metralhadora do Beija-flor e da torre** `metralhadora_leve` | metralhadora_leve | data/armas/metralhadora-beija-flor.js, metralhadora-torre.js | 1) laserSmall_000; 2) impactSoft_medium_000; 3) OBJMisc_CrackerPull_WithBang_Effected_03_InMotio; 4) impactGeneric_light_000 |
| **Metralhadora dupla da Lebre** `metralhadora_dupla` | metralhadora_dupla | data/armas/metralhadora-dupla.js | 1) laserSmall_001; 2) laserRetro_000; 3) OBJMisc_CrackerPull_WithBang_Effected_03_InMotio; 4) impactTin_medium_000; 5) impactPunch_medium_000 |
| **Canhão-luneta da Coruja** `luneta_tiro` | luneta_tiro | data/armas/luneta-coruja.js | 1) laserLarge_000; 2) laserRetro_003; 3) impactBell_heavy_004; 4) GOREMisc_Concrete_MetalPipe02_InMotionAudio_Sini |
| **Bico da Abelha (gotinha)** `abelha_tiro` | abelha_tiro | data/armas/ferrao-abelha.js | 1) drop_001; 2) drop_002; 3) pluck_001; 4) WATRMisc_Water, Liquid Impact, Bubble, Sci Fi, H |
| **Canhão dos caças (Lebre)** `tiro_jato` | tiro_jato | data/armas/tiro-jato.js | 1) laserSmall_002; 2) impactMetal_light_000; 3) OBJMisc_CrackerPull_WithBang_Effected_03_InMotio; 4) laserRetro_001 |
| **Tiro do canhão do chefão** `chefe_rajada` | chefe_rajada | data/armas/canhao-colosso.js, canhao-fortaleza.js, canhao-mamute.js | 1) EffectiveTrailer_Booms_Vol2_011; 2) EffectiveTrailer_Booms_Vol2_075; 3) lowFrequency_explosion_000; 4) DSGNImpt_Metal Hit Thud Thump Low Ring Geofon 1_; 5) WOODImpt_Wooden Hit, Dark, Heavy Hit, Vampire's  |
| **Bomba/morteiro saindo do canhão do chefão ("fum")** `bomba_lancamento` | bomba_lancamento | data/armas/bomba-colosso.js, bomba-mamute.js, morteiro-fortaleza.js | 1) impactSoft_heavy_000; 2) OBJLug_CaseDown_Concrete12_InMotionAudio_Instrum; 3) lowFrequency_explosion_001; 4) impactPunch_heavy_001 |

## Mísseis e foguetes

| Evento | Hoje | Onde toca | Candidatos |
|---|---|---|---|
| **Míssil saindo (Tatu LB, salva do Titã)** `missil_lancamento` | missil_lancamento | data/equipamentos/tanque-ativos.js, data/armas/missil-tita.js | 1) AEROJet_Blast Off Clean_344 Audio_Air Designed; 2) thrusterFire_000; 3) WINDDsgn_Wind, Rush, Whoosh, Long x5 01_344 Audi; 4) METLMisc_Metal, Slow Whoosh, Rattle, Pass By x4 ; 5) DSGNStngr_Action Deploy Units Sword Slice Specia |
| **Míssil voando (Tatu, salva e chuva do Titã)** `missil_voo` | missil_voo | data/armas/missil-tatu.js, missil-tita.js, missil-chuva-tita.js | 1) thrusterFire_001; 2) AEROJet_Blast Off Clean_344 Audio_Air Designed; 3) WINDInt_Loop Weather Wind Whipping Constricted F; 4) spaceEngineSmall_000 |
| **Mísseis pequenos do drone ("fiu")** `missil_drone` | missil_drone | data/armas/missil-beija-flor.js | 1) WINDDsgn_Wind, Rush, Whoosh, Long x5 01_344 Audi; 2) thrusterFire_002; 3) laserSmall_004; 4) OBJTape_VelcroRip29_InMotionAudio_Velcro |
| **Mísseis do helicóptero ("fssh")** `missil_helicoptero` | missil_helicoptero | data/armas/missil-helicoptero.js | 1) thrusterFire_003; 2) AEROJet_Blast Off Clean_344 Audio_Air Designed; 3) OBJMisc_Spray Bottle, Spray 1_344 Audio_Barbersh; 4) OBJTape_VelcroRip29_InMotionAudio_Velcro |
| **Leque de foguetes da Lebre** `foguetes_leque` | foguetes_leque | data/armas/foguete-lebre.js | 1) AEROJet_Blast Off Clean_344 Audio_Air Designed; 2) thrusterFire_004; 3) DSGNStngr_Action Deploy Units Sword Slice Specia; 4) METLMisc_Metal, Slow Whoosh, Rattle, Pass By x4  |
| **Chuva de Mísseis do Titã (alarme + salva)** `chuva_misseis` | chuva_misseis | data/veiculos/tita.js (especial Y) | 1) EffectiveTrailer_Alarms_Vol2_QuarterNotes_013; 2) EffectiveTrailer_Alarms_Vol2_HalfNotes_003; 3) EffectiveTrailer_Alarms_Vol2_WholeNotes_011; 4) AEROJet_Blast Off Clean_344 Audio_Air Designed |

## Explosões

| Evento | Hoje | Onde toca | Candidatos |
|---|---|---|---|
| **Bala acertando (estalinho)** `impacto_bala` | impacto_bala | data/armas/metralhadoras, ferrão, luneta, tiro-jato | 1) impactGeneric_light_001; 2) impactMetal_light_001; 3) impactSoft_medium_001; 4) WOODImpt_Hit Blood Spill Splat Wood Impact Light; 5) impactTin_medium_001 |
| **Projétil explodindo (canhões, mísseis, bombas)** `explosao` | explosao | src/game/partida.js:1266 (armas: sons.explosao) | 1) explosionCrunch_002; 2) explosionCrunch_003; 3) lowFrequency_explosion_000; 4) EffectiveTrailer_Booms_Vol2_214; 5) 13 Fireworks_powerful explosions_multiples in a ; 6) EXPLDsgn_Explosion Small Blast Enemy Death Crunc; 7) STORM_Texas Rain Thunder Initial Crash Boom Stor; 8) Impact Cut Sweep |
| **Míssil pequeno explodindo (drone, Olhar)** `impacto_missil` | impacto_missil | data/armas/missil-beija-flor.js, olhar-coruja.js | 1) explosionCrunch_000; 2) explosionCrunch_004; 3) 13 Fireworks_powerful explosions_multiples in a ; 4) impactPunch_heavy_003 |
| **Inimigo ou torre destruídos (maior, com lata amassando)** `explosao_inimigo` | explosao_inimigo | data/veiculos/besouro.js, rinoceronte.js, torres | 1) EffectiveTrailer_Booms_Vol2_011; 2) EffectiveTrailer_Booms_Vol2_214; 3) explosionCrunch_003; 4) lowFrequency_explosion_000 |
| **Tanque do jogador destruído (a mais grave)** `explosao_jogador` | explosao_jogador | data/veiculos/tatu.js, jabuti.js, lebre.js, tita.js | 1) EffectiveTrailer_Booms_Vol2_011; 2) EffectiveTrailer_Booms_Vol2_075; 3) DSGNBass_Bass Drop & Downer Slow 10_344 Audio_Ba; 4) lowFrequency_explosion_000 |
| **Bomba do chefão (estrondo longo)** `explosao_gigante` | explosao_gigante | data/armas/bomba-colosso.js, bomba-mamute.js, morteiro-fortaleza.js | 1) EffectiveTrailer_Booms_Vol2_011; 2) EffectiveTrailer_Booms_Vol2_214; 3) 13 Fireworks_powerful explosions_multiples in a ; 4) STORM_Texas Rain Thunder Initial Crash Boom Stor; 5) THUN_Interior Thunder Rumble_JF_INT Storm_01 |
| **Mina do Jabuti explodindo (baque seco com terra)** `mina_explosao` | mina_explosao | data/armas/mina-jabuti.js | 1) lowFrequency_explosion_001; 2) explosionCrunch_001; 3) EffectiveTrailer_Booms_Vol2_075; 4) ice, block of ice crushed, heavy-015 |
| **Formiga-bomba explodindo** `formiga_explode` | mina_explosao (o mesmo arquivo, até você escolher um) | data/armas/bomba-formiga.js | 1) explosionCrunch_002; 2) lowFrequency_explosion_001; 3) explosionCrunch_004 |

## Impactos e baques

| Evento | Hoje | Onde toca | Candidatos |
|---|---|---|---|
| **Tanque do jogador levando dano ("clang")** `impacto_tanque` | impacto_tanque | data/veiculos/*.js (sons.dano) | 1) impactMetal_heavy_000; 2) impactMetal_heavy_003; 3) impactPlate_heavy_000; 4) GOREMisc_Concrete_MetalPipe02_InMotionAudio_Sini; 5) DSGNImpt_Metal Hit Thud Thump Low Ring Geofon 1_; 6) FGHTImpt_Combat Punch Impact Light Hit Delay Cru |
| **Investida do Jabuti batendo num inimigo** `investida_impacto` | investida_impacto | data/equipamentos/tanque-ativos.js | 1) impactPlate_heavy_002; 2) impactMetal_heavy_002; 3) FGHTImpt_4 x Punch, Body 02_344 Audio_Cinematic ; 4) DSGNImpt_Metal Hit Thud Thump Low Ring Geofon 1_; 5) METLImpt_METAL SWING HIT Weapon Swing To Metalli |
| **Punho do Titã acertando (Soco-Foguete)** `soco_impacto` | soco_impacto | data/equipamentos/tanque-ativos.js | 1) FGHTImpt_4 x Punch, Body 02_344 Audio_Cinematic ; 2) FGHTImpt_4 x Punch, Body 02_344 Audio_Cinematic ; 3) impactPunch_heavy_004; 4) impactPlate_heavy_004; 5) DSGNImpt_Metal Hit Thud Thump Low Ring Geofon 1_; 6) FGHTImpt_Combat Punch Impact Light Hit Delay Cru |
| **Tanque caindo da Mola Maluca** `mola_queda` | mola_queda | data/equipamentos/tanque-ativos.js | 1) impactSoft_heavy_001; 2) OBJLug_CaseDown_Concrete12_InMotionAudio_Instrum; 3) EffectiveTrailer_Booms_Vol2_075; 4) PAPRMisc_Pile Of Antique Books Falling Over 8_34 |
| **Aterrissagem do Titã (baque pesado)** `pulo_queda` | pulo_queda | data/equipamentos/tanque-ativos.js | 1) DSGNImpt_Metal Hit Thud Thump Low Ring Geofon 1_; 2) impactSoft_heavy_002; 3) EffectiveTrailer_Booms_Vol2_075; 4) FGHTImpt_4 x Punch, Body 02_344 Audio_Cinematic  |
| **Passos do Robô Titã (um por pé que toca o chão)** `passos_tita` | passos_tita | data/veiculos/tita.js (sons.passos) | 1) footstep_concrete_000; 2) footstep_concrete_003; 3) ROBTMvmt_Tower Deploy Hitech Robot Motor Dark Th; 4) DSGNImpt_Metal Hit Thud Thump Low Ring Geofon 1_; 5) impactMetal_medium_000; 6) impactMetal_heavy_001; 7) SWSH_SWING IMPACTS Quick Heavy Weapon Swing To T; 8) impactPlate_heavy_002 |

## Habilidades do tanque

| Evento | Hoje | Onde toca | Candidatos |
|---|---|---|---|
| **Mina sendo lançada ("clonc")** `mina_soltar` | mina_soltar | data/equipamentos/tanque-ativos.js | 1) MECHLtch_Click Deep Mechanism Latch Button Nearf; 2) impactMetal_medium_000; 3) OBJLug_Case_Closed06_InMotionAudio_InstrumentCas; 4) impactPlate_medium_002; 5) MACHMech_Mechanism Counting Machine Interact Loo |
| **Mina armada (bipe agudo duplo)** `mina_armada` | mina_armada | data/equipamentos/tanque-ativos.js | 1) BEEPMed_Thermometer_Beep11_InMotionAudio_Medical; 2) MACHMed_Thermometer_ButtonPress_Beep03_InMotionA; 3) select_004; 4) tick_002 |
| **Formiga-bomba acesa (um bipe a cada piscada)** `formiga_acende` | formiga_acende (sintetizado, parente do bipe da mina) | data/veiculos/formiga.js | 1) select_004; 2) tick_002; 3) select_001 |
| **Mosquito-robô chegando (zumbido curto)** `mosquito_chega` | mosquito_chega (**provisório sintetizado**) | data/veiculos/mosquito.js (sons.chegar) | 1) engineCircular_000; 2) engineCircular_002 |
| **Mosquito-robô avisando (zumbido subindo, 1,2 s)** `mosquito_aviso` | mosquito_aviso (**provisório sintetizado**) | data/veiculos/mosquito.js (sons.aviso) | 1) forceField_001; 2) forceField_003; 3) engineCircular_002 |
| **Mosquito-robô soltando o dardo** `mosquito_dardo` | mosquito_dardo (**provisório sintetizado**) | data/veiculos/mosquito.js (sons.dardo) | 1) laserSmall_000; 2) laserSmall_001; 3) laserRetro_001 |
| **Drone atingido pelo dardo (perde energia)** `drone_atingido` | drone_atingido (**provisório sintetizado**) | data/veiculos/mosquito.js (sons.acerto) | 1) error_004; 2) error_006; 3) forceField_004 |
| **Polvo: tentáculo recuando, aviso da pancada (1,35 s)** `polvo_aviso` | polvo_aviso (**provisório sintetizado**) | data/chefes/polvo.js (tentaculos.sons.aviso) | (falta escolher) |
| **Polvo: tentáculo batendo no asfalto** `polvo_pancada` | polvo_pancada (**provisório sintetizado**) | data/chefes/polvo.js (tentaculos.sons.pancada) | (falta escolher) |
| **Polvo: tiro na cabeça blindada, e as pálpebras fechando ("tinc")** `polvo_blindado` | polvo_blindado (**provisório sintetizado**) | data/chefes/polvo.js (sons.blindado, sons.olhoFecha) | (falta escolher) |
| **Polvo: olho abrindo (três notas subindo)** `polvo_olho` | polvo_olho (**provisório sintetizado**) | data/chefes/polvo.js (sons.olhoAbre) | (falta escolher) |
| **Polvo: tentáculo caindo na água** `polvo_agua` | polvo_agua (**provisório sintetizado**) | data/chefes/polvo.js (tentaculos.sons.agua) | (falta escolher) |
| **Tubarão: ronco do aviso** `tubarao_ronco` | tubarao_ronco (**provisório sintetizado**) | data/chefes/tubarao.js (sons, bote, investida, torpedos: somAviso) | (falta escolher) |
| **Tubarão: mordida** `tubarao_mordida` | tubarao_mordida (**provisório sintetizado**) | data/chefes/tubarao.js (bote.som) | (falta escolher) |
| **Tubarão: investida atravessando** `tubarao_passa` | tubarao_passa (**provisório sintetizado**) | data/chefes/tubarao.js (investida.som) | (falta escolher) |
| **Tubarão: torpedo saindo da boca** `tubarao_torpedo` | tubarao_torpedo (**provisório sintetizado**) | data/chefes/tubarao.js (torpedos.som) | (falta escolher) |
| **Arara: batida das asas** `arara_asa` | arara_asa (**provisório sintetizado**) | data/chefes/arara.js (voo.som) | (falta escolher) |
| **Arara: grito (chegada, rasante e fúria)** `arara_grito` | arara_grito (**provisório sintetizado**) | data/chefes/arara.js (sons.entrada, sons.estagio, rasante.somAviso, levantar.som) | (falta escolher) |
| **Arara: turbinas do rasante** `arara_rasante` | arara_rasante (**provisório sintetizado**) | data/chefes/arara.js (rasante.som) | (falta escolher) |
| **Arara: turbina quebrando** `arara_turbina` | arara_turbina (**provisório sintetizado**) | data/chefes/arara.js (turbina.som) | (falta escolher) |
| **Arara: bomba caindo da garra (assobio)** `arara_bomba` | arara_bomba (**provisório sintetizado**) | data/chefes/arara.js (bombas.som) | (falta escolher) |
| **Investida do Jabuti (ronco subindo)** `investida` | investida | data/equipamentos/tanque-ativos.js | 1) AEROJet_Blast Off Clean_344 Audio_Air Designed; 2) VEHBy_Kawasaki Ninja ZX 10R Pass By Fast 04 mono; 3) VEHMoto_Honda CB500F Approach Fast Engine Stop 0; 4) VEHFrght_Freight Truck Pass By 22_SNDBTS_PB-TTC2 |
| **Nitro (estouro + turbina subindo)** `nitro_turbina` | nitro_turbina | data/equipamentos/tanque-ativos.js | 1) AEROJet_Blast Off Clean_344 Audio_Air Designed; 2) thrusterFire_000; 3) AEROJet_Unidentified Encounter_344 Audio_Air Des; 4) DSGNBass_Bass Drop & Downer Fast 16_344 Audio_Ba; 5) forceField_001 |
| **Chicletão saindo do cano ("plop")** `chiclete_lancar` | chiclete_lancar | data/armas/chiclete.js | 1) drop_003; 2) WATRMisc_Water, Liquid Impact, Bubble, Sci Fi, H; 3) slime_000; 4) pluck_002; 5) ANMLAmph_Animal Frog Echo Short Squished Frequen; 6) Interface Pop High Short; 7) Cartoon Bubbles Short |
| **Chiclete grudando ("ploft")** `chiclete_ploft` | chiclete_ploft | data/armas/chiclete.js | 1) slime_000; 2) slime_001; 3) WOODImpt_Hit Blood Spill Splat Wood Impact Light; 4) WATRMisc_Water, Liquid Impact, Bubble, Sci Fi, H; 5) impactSoft_heavy_003; 6) Cartoon Bubbles Short |
| **Mola Maluca ("boooing")** `mola_boing` | mola_boing | data/equipamentos/tanque-ativos.js | 1) METLTonl_Item Spring Wire Impact Flick Top Clatt; 2) METLTonl_Item Spring Wire Impact Flick Top Clatt; 3) MECHMisc_Tool Tape Measure Pull Retract Spring S; 4) VEHInt_CUP HOLDER, RELEASE 1_344 Audio_Car Foley; 5) Accept Boing Crunch; 6) Vibrato Impact Snap Spin Transition |
| **Guarda-chuva de lata abrindo** `guardachuva_abre` | guardachuva_abre | data/equipamentos/tanque-ativos.js | 1) FOLYClth_ClothMovement29_InMotionAudio_FoleyT-Sh; 2) OBJTape_VelcroRip29_InMotionAudio_Velcro; 3) FOLYClth_ClothMovement24_InMotionAudio_FoleyT-Sh; 4) MAGMisc_Wrapping Paper, Opening Present 1_344 Au; 5) open_001 |
| **Punho do Titã saindo (Soco-Foguete)** `soco_foguete` | soco_foguete | data/equipamentos/tanque-ativos.js | 1) AEROJet_Blast Off Clean_344 Audio_Air Designed; 2) DSGNStngr_Action Deploy Units Sword Slice Specia; 3) ROBTMvmt_Tower Deploy Hitech Robot Motor Dark Th; 4) thrusterFire_004 |
| **Pulo a Jato do Titã (ronco subindo)** `pulo_jato` | pulo_jato | data/equipamentos/tanque-ativos.js | 1) AEROJet_Blast Off Clean_344 Audio_Air Designed; 2) AEROJet_Unidentified Encounter_344 Audio_Air Des; 3) spaceEngineLarge_001; 4) thrusterFire_002 |

## Habilidades do drone

| Evento | Hoje | Onde toca | Candidatos |
|---|---|---|---|
| **Escudo ligando** `escudo_liga` | escudo_liga | data/equipamentos/drone-ativos.js | 1) ELECArc_ArcPowerUpDesign04_InMotionAudio_Arc; 2) forceField_000; 3) forceField_002; 4) ELECArc_ArcDesign15_InMotionAudio_Arc; 5) maximize_005 |
| **Escudo desligando** `escudo_desliga` | escudo_desliga | data/equipamentos/drone-ativos.js | 1) forceField_003; 2) minimize_005; 3) ELECArc_ArcDesign15_InMotionAudio_Arc; 4) doorClose_000; 5) DSGNBass_Bass Drop & Downer Fast 16_344 Audio_Ba |
| **Conserto (chave + brilho)** `conserto` | conserto | data/equipamentos/drone-ativos.js | 1) EQUISprt_Climbing Gear, Carabiner, Screwing Lock; 2) METLMvmt_  Tinkering Antique Lock_344 Audio_Anti; 3) confirmation_002; 4) MAGMisc_Magic Christmas Bells 2_344 Audio_Christ; 5) METLImpt_Metal Old File Impact Tap Against Tire  |
| **Turbo do drone (arrancada)** `turbo` | turbo | data/equipamentos/drone-ativos.js | 1) AERORadio_Quadcopter, Toy, Turn On, Turn Off, Sy; 2) OBJMisc_Hair Dryer, On, Idle, Off 4_344 Audio_Ba; 3) thrusterFire_003; 4) AEROJet_Blast Off Clean_344 Audio_Air Designed |
| **Turbo: drone trocando para mísseis (trava + bip)** `turbo_misseis` | turbo_misseis | data/equipamentos/drone-ativos.js | 1) MECHLtch_Click Deep Mechanism Latch Button Nearf; 2) EQUISprt_Climbing Gear, Flicking Carabiner On Ro; 3) doorOpen_000; 4) switch_002 |
| **Drone soltando os estalinhos (chocalho)** `estalinhos_jogar` | estalinhos_jogar | data/equipamentos/drone-ativos.js | 1) GAMECas_Automatic Shuffler, Shuffling 1_344 Audi; 2) FOODMisc_Broom Sweeping Up Snacks On Hard Floor ; 3) MAGMisc_Sleigh Movement, Pulling_344 Audio_Chris; 4) scroll_003; 5) FOLYMisc_WashingBasket_Pats&Movement43_InMotionA; 6) Transition Frantic Shaker Snap; 7) WOODFric_Wood Shaker Microphone Head Roll Table  |
| **Estalinho estourando** `estalinho` | estalinho | data/armas/estalinho.js | 1) OBJMisc_CrackerPull_WithBang_Effected_03_InMotio; 2) COMType_Typewriter Space Key, Typewriter 05_344 ; 3) impactGeneric_light_003; 4) scratch_005; 5) Interface Percussion Snap; 6) WEAPWhip_WHIP Snap Crack 05_DDUMAIS_MWP2 |
| **Drone soltando a bexiga ("fiu")** `bexiga_jogar` | bexiga_jogar | data/equipamentos/drone-ativos.js | 1) WINDDsgn_Wind, Rush, Whoosh, Long x5 01_344 Audi; 2) FOLYClth_ClothMovement29_InMotionAudio_FoleyT-Sh; 3) maximize_006; 4) OBJTape_VelcroRip29_InMotionAudio_Velcro; 5) Woosh Sweep Slide Infographics Basic; 6) Cartoon Pull Swoosh Readout |
| **Bexiga de tinta estourando** `bexiga_splash` | bexiga_splash | data/armas/bexiga-tinta.js | 1) WATRMisc_Water, Liquid Impact, Bubble, Sci Fi, H; 2) WOODImpt_Hit Blood Spill Splat Wood Impact Light; 3) slime_000; 4) 42 Campfire, Putting Out Fire, Water from Bottle; 5) WATRImpt_Impact Water Deep Submerge Bubble Drown |
| **Olhar de Coruja carregando (zumbido subindo)** `olhar_carregar` | olhar_carregar | data/equipamentos/drone-ativos.js | 1) ELECArc_ArcPowerUpDesign04_InMotionAudio_Arc; 2) ELECEmf_Thermometer02_InMotionAudio_MedicalTherm; 3) magic, energy flow, astonishment-001; 4) forceField_004; 5) ELECBuzz_Buzz27_InMotionAudio_Arc |
| **Olhar de Coruja disparando ("fuuum")** `olhar_disparo` | olhar_disparo | data/equipamentos/drone-ativos.js | 1) laserLarge_001; 2) laserLarge_003; 3) ELECArc_ArcDesign15_InMotionAudio_Arc; 4) magic, action gesture, evil presence, onslaught-; 5) DSGNStngr_Action Deploy Units Sword Slice Specia |
| **Mini-abelha picando ("zz-tic")** `abelha_picada` | abelha_picada | data/armas/ferrao-mini-abelha.js | 1) impactGlass_light_000; 2) ELECArc_ArcDesign15_InMotionAudio_Arc; 3) tick_004; 4) CREAInsc_Insectoid Creature Tremble Attack Long  |
| **Enxame saindo (zumbido de abelhinhas)** `enxame` | enxame | data/equipamentos/drone-ativos.js | 1) AERORadio_Quadcopter, Toy, Flying Sustained Clos; 2) ELECBuzz_Buzz27_InMotionAudio_Arc; 3) CREAInsc_Insectoid Creature Tremble Attack Long ; 4) AMBTrop_Loop Ambience Jungle Night Humid Birds B; 5) spaceEngineSmall_002 |
| **Vaga-lume: raio saltador (estalo elétrico curto; repete a cada 0,45 s)** `vaga_raio` | vaga_raio (**provisório sintetizado**) | data/armas/raio-vaga-lume.js (sons.tiro) | (falta escolher) |
| **Apagão: a onda saindo (energia caindo)** `vaga_apagao` | vaga_apagao (**provisório sintetizado**) | data/equipamentos/drone-ativos.js (apagao, acao.som) | (falta escolher) |
| **Apagão: robô religando (dois bipes baixinhos)** `vaga_acorda` | vaga_acorda (**provisório sintetizado**) | data/equipamentos/drone-ativos.js (apagao, acao.somAcorda) | (falta escolher) |

## Sons contínuos (laço)

| Evento | Hoje | Onde toca | Candidatos |
|---|---|---|---|
| **Motor dos tanques (acompanha a velocidade)** `motor_tanque` | continuo:motor_tanque | data/veiculos/*.js (sons.motor) | 1) BOATMotr_Diesel Engine Boat Idle Steady Rpm Hum ; 2) VEHCar_Various Driving at Slow Speed 15 06_SNDBT; 3) engineCircular_000; 4) spaceEngineLow_000; 5) MACHInd_Crane Onboard Ride Squeaks Motors_CW; 6) Dark Industrial Ambience; 7) BOATMotr_Diesel Engine Boat Idle Steady Rpm Hum  |
| **Esteira rodando (NOVO: hoje é só o motor)** `esteira` | — (mudo) | novo — junto com o motor | 1) METLFric_Large Metal Box, Drag, Geofon_344 Audio; 2) VEHSkid_Tire Skids on Gravel 15 06_SNDBTS_CRS-MM; 3) MACHInd_Crane Onboard Ride Squeaks Motors_CW; 4) TRNMisc_Pass By Train 41_SNDBTS_PB-TTC2; 5) WOODFric_Wood Shaker Microphone Head Roll Table  |
| **Rotor do helicóptero (Tatu, especial)** `helicoptero_rotor_continuo` | continuo:helicoptero_rotor_continuo | data/veiculos/tatu.js (somRotorContinuo) | 1) AERORadio_Quadcopter, Toy, Flying Sustained Clos; 2) AEROInt_Airplane Interior Small Plane Cruise Alt; 3) engineCircular_002; 4) spaceEngine_000 |
| **Hélices dos drones (NOVO: hoje é mudo)** `helices_drone` | — (mudo) | novo — drones Beija-flor, Coruja, Abelha | 1) AERORadio_Quadcopter, Toy, Flying Sustained Clos; 2) OBJMisc_Wahl Sterling Trimmer, On, Idle, Off_344; 3) spaceEngineSmall_000; 4) OBJMisc_Hair Dryer, On, Idle, Off 4_344 Audio_Ba; 5) ELECBuzz_Buzz27_InMotionAudio_Arc; 6) AERORadio_Quadcopter, Toy, Flying Sustained Clos |

## Apoio aéreo e passagens

| Evento | Hoje | Onde toca | Candidatos |
|---|---|---|---|
| **Helicóptero chegando (sopro subindo)** `helicoptero_chegada` | helicoptero_chegada | data/veiculos/tatu.js | 1) AEROJet_Unidentified Encounter_344 Audio_Air Des; 2) WINDDsgn_Wind, Rush, Whoosh, Long x5 01_344 Audi; 3) AERORadio_Quadcopter, Toy, Turn On, Turn Off, Sy; 4) thrusterFire_001 |
| **Helicóptero indo embora (sopro descendo)** `helicoptero_saida` | helicoptero_saida | data/veiculos/tatu.js (somSaida) | 1) AEROJet_Unidentified Encounter_344 Audio_Air Des; 2) WINDDsgn_Wind, Rush, Whoosh, Long x5 01_344 Audi; 3) VEHFrght_Freight Truck Pass By 22_SNDBTS_PB-TTC2; 4) TRNElec_Electric Train Passby 02 Long Subway Slo |
| **Bombardeiro chegando (hélices graves)** `bombardeiro_chegada` | bombardeiro_chegada | data/veiculos/jabuti.js | 1) AEROInt_Airplane Interior Small Plane Cruise Alt; 2) AEROJet_Unidentified Encounter_344 Audio_Air Des; 3) spaceEngineLow_001; 4) AMBRoom_Factory Loop Heavy Machinery Tonal Roomt |
| **Bomba do bombardeiro caindo (assobio curto)** `bomba_aviao` | bomba_aviao | data/armas/bomba-bombardeiro.js | 1) CREAEthr_Aztec Death Whistle DryPitch12_IMA_Deat; 2) WHSTHmn_Whistle Male 06 09_SNDBTS_VH; 3) DSGNBass_Bass Drop & Downer Fast 12_344 Audio_Ba; 4) CREAEthr_Aztec Death Whistle Distortion_02_IMA_D; 5) Cartoon Transition Bass Down; 6) Interface Sci-Fi Ping Down |
| **Dois caças em voo rasante (Lebre)** `jatos_passagem` | jatos_passagem | data/veiculos/lebre.js | 1) VEHBy_Kawasaki Ninja ZX 10R Pass By Fast 04 mono; 2) AEROJet_Unidentified Encounter_344 Audio_Air Des; 3) TRNElec_Train Electric Passenger By Close Right ; 4) AMBTraf_Traffic Multiple Cars Passing By 25_SNDB; 5) METLMisc_Metal, Slow Whoosh, Rattle, Pass By x4  |

## Cenário quebrando

| Evento | Hoje | Onde toca | Candidatos |
|---|---|---|---|
| **Cerca, placa, barril, tronco quebrando** `quebra_madeira` | quebra_madeira | data/destruicao.js (padrão) | 1) impactPlank_medium_000; 2) impactWood_heavy_001; 3) WEAPBlnt_Spear And Stick Impact, Wooden MKH 2_34; 4) PAPRMisc_Pile Of Antique Books Falling Over 8_34; 5) WOODImpt_Wooden Hit, Dark, Heavy Hit, Vampire's  |
| **Árvore/arbusto/feno/boneco de neve caindo** `queda_arvore` | queda_arvore | data/destruicao.js (somQueda e arbusto, feno, cacto, boneco-neve) | 1) PAPRMisc_Pile Of Antique Books Falling Over 8_34; 2) FOLYClth_ClothMovement24_InMotionAudio_FoleyT-Sh; 3) impactSoft_heavy_004; 4) FOLYMisc_WashingBasket_Pats&Movement12_InMotionA |
| **Boneco de neve quebrando (NOVO: hoje usa a queda da árvore)** `boneco_neve` | queda_arvore | data/destruicao.js (boneco-neve) | 1) footstep_snow_001; 2) ice, block of ice crushed, heavy-015; 3) impactSoft_heavy_000; 4) FOLYClth_SinglePats04_InMotionAudio_FoleyT-Shirt |
| **Casa desabando** `desmorona` | desmorona | data/destruicao.js (casa, casa-adobe, cabana, caixa-dagua) | 1) PAPRMisc_Pile Of Antique Books Falling Over 8_34; 2) ice, block of ice crushed, heavy-015; 3) impactMining_002; 4) WOODImpt_Wooden Hit, Dark, Heavy Hit, Vampire's ; 5) Woosh Debris |
| **Cristal de gelo partindo** `estilhaco` | estilhaco | data/destruicao.js (cristal-gelo) | 1) ice, crack, ice block snapping-001; 2) ice, surface cracking, fissure, fast, hard-003; 3) ICEBrk_Skill Freeze Whoosh Break Impact Layered ; 4) impactGlass_heavy_001; 5) impactGlass_medium_002; 6) GLASMvmt_Whoosh Glass Crystal Fragments Sharp Sh |

## Diamantes e resultado

| Evento | Hoje | Onde toca | Candidatos |
|---|---|---|---|
| **Diamantes ganhos ("plim")** `diamante` | diamante | src/game/partida.js:1677 | 1) glass_003; 2) confirmation_004; 3) impactGlass_light_002; 4) SBmb_Music Box A 013; 5) impactBell_heavy_004; 6) Ting Coins; 7) UIAlert_Collect Scifi Futuristic Electronic Bass; 8) Interface Accept Glassy Snap |
| **Diamantes somando no resultado (tique)** `contar` | contar | src/game/menus.js:236 | 1) tick_001; 2) click4; 3) click_002; 4) COMType_Typewriter Space Key, Typewriter 05_344 ; 5) MECHClik_USALightSwitch_On05_InMotionAudio_USAHo; 6) GAMEBoard_Game Play Piece Action Organic Connect |
| **1ª estrela do resultado** `estrela_1` | estrela_1 | data/audio/volumes.js (sonsInterface) | 1) impactBell_heavy_002; 2) glass_003; 3) confirmation_003; 4) MAGMisc_Magic Christmas Bells 2_344 Audio_Christ; 5) Button Arp Twinkle; 6) DSGNStngr_Power Up Bright Positive Successful Li |
| **2ª estrela (2 semitons mais aguda)** `estrela_2` | estrela_2 | data/audio/volumes.js (sonsInterface) | 1) impactBell_heavy_002; 2) glass_003; 3) confirmation_003; 4) MAGMisc_Magic Christmas Bells 2_344 Audio_Christ; 5) Button Arp Twinkle; 6) DSGNStngr_Power Up Bright Positive Successful Li |
| **3ª estrela (4 semitons mais aguda)** `estrela_3` | estrela_3 | data/audio/volumes.js (sonsInterface) | 1) impactBell_heavy_002; 2) glass_003; 3) confirmation_003; 4) MAGMisc_Magic Christmas Bells 2_344 Audio_Christ; 5) Button Arp Twinkle; 6) DSGNStngr_Power Up Bright Positive Successful Li |

## Interface (menus)

| Evento | Hoje | Onde toca | Candidatos |
|---|---|---|---|
| **Mover o foco no menu** `menu_navegar` | menu_navegar | data/audio/volumes.js (sonsInterface) menuNavegar | 1) rollover2; 2) select_004; 3) click3; 4) tick_002; 5) switch4 |
| **Confirmar (A)** `menu_confirmar` | menu_confirmar | data/audio/volumes.js (sonsInterface) menuConfirmar | 1) confirmation_004; 2) select_002; 3) click1; 4) maximize_002; 5) switch3 |
| **Voltar (B)** `menu_voltar` | menu_voltar | data/audio/volumes.js (sonsInterface) menuVoltar | 1) back_004; 2) back_001; 3) minimize_002; 4) close_004; 5) switch5 |
| **Erro / sem diamantes / fase bloqueada** `garagem_negado` | garagem_negado | data/garagem.js + data/audio/volumes.js (sonsInterface) negado | 1) error_008; 2) error_001; 3) error_003; 4) error_006; 5) UIGlitch_Designed_Glitch_Corrupted_Data Error_Th |
| **Comprar na garagem** `garagem_compra` | garagem_compra | data/garagem.js (comprar) | 1) SBmb_Music Box C Wind Up 006; 2) confirmation_001; 3) MECHMisc_Tool Tape Measure Pull Retract Spring S; 4) glass_003 |
| **Melhorar na garagem** `garagem_melhoria` | garagem_melhoria | data/garagem.js (melhorar) | 1) METLMvmt_  Tinkering Antique Lock_344 Audio_Anti; 2) EQUISprt_Climbing Gear, Carabiner, Screwing Lock; 3) maximize_003; 4) MECHMisc_Tool Tape Measure Pull Retract Spring S |
| **Plataforma girando ao trocar de tanque** `garagem_troca` | garagem_troca | data/garagem.js (trocar) | 1) WEAPArmr_Metal Shield Spin On Floor, Buckler MKH; 2) switch_007; 3) SBvr_Mode Select Wheel 006; 4) doorOpen_001 |
| **Controle novo entrou na tela inicial** `entrou_lobby` | entrou_lobby | data/audio/volumes.js (sonsInterface) entrouLobby | 1) select_006; 2) question_001; 3) switch6; 4) maximize_005 |
| **Jogador saiu da vaga** `sair_lobby` | sair_lobby | data/audio/volumes.js (sonsInterface) saiuLobby | 1) minimize_005; 2) back_002; 3) close_001; 4) switch7 |

## Avisos

| Evento | Hoje | Onde toca | Candidatos |
|---|---|---|---|
| **Torre acordando (dois bipes de alarme)** `torre_alerta` | torre_alerta | data/torres/*.js (sons.ativar) | 1) EffectiveTrailer_Alarms_Vol2_QuarterNotes_013; 2) MACHMed_Thermometer_ButtonPress_Beep03_InMotionA; 3) question_004; 4) AERORadio_Quadcopter, Toy, Turn On, Turn Off, Sy; 5) computerNoise_000 |
| **Bomba do chefão caindo (aviso, dura 1,6 s)** `assobio_bomba` | assobio_bomba | data/chefes/*.js (aviso.som) | 1) CREAEthr_Aztec Death Whistle DryPitch12_IMA_Deat; 2) WHSTHmn_Whistle Male 06 09_SNDBTS_VH; 3) DSGNBass_Bass Drop & Downer Fast 12_344 Audio_Ba; 4) CREAEthr_Aztec Death Whistle Distortion_02_IMA_D; 5) 02 Fireworks_ explosions_dense_whistles; 6) Cartoon Transition Bass Down |
| **Especial carregado** `especial_pronto` | especial_pronto | data/veiculos/*.js (somPronto) | 1) MAGMisc_Magic Christmas Bells 2_344 Audio_Christ; 2) MAGShim_Shimmer Loop Small Bell Metal Taps_ESM_S; 3) ELECArc_ArcPowerUpDesign04_InMotionAudio_Arc; 4) confirmation_001; 5) maximize_004; 6) magic, energy flow, astonishment-001; 7) Interface Arp Reveal Down Long |
| **Tanque desvirando (pulinho + baque)** `desvirar` | desvirar | src/game/partida.js:925 | 1) METLTonl_Item Spring Wire Impact Flick Top Clatt; 2) impactSoft_heavy_001; 3) VEHInt_CUP HOLDER, RELEASE 1_344 Audio_Car Foley; 4) impactPlate_light_000 |

## Chefão

| Evento | Hoje | Onde toca | Candidatos |
|---|---|---|---|
| **Chefão aparecendo (buzina grave)** `chefe_entrada` | chefe_entrada | data/chefes/*.js (sons.entrada) | 1) DSGNBram____Cinematic Horn Braam, Epic, Cinemati; 2) DSGNBram____Cinematic Horn Braam, Epic, Cinemati; 3) ANMLRept_T Rex_344 Audio_Dinosaurs; 4) ANMLRept_Large Herbivore Roar 01_344 Audio_Dinos; 5) DSGNTonl_Designed Metal Bowed Screech Tonal Reve; 6) Transition Braam Slow Dark Creepy |
| **Chefão furioso (rugido subindo + alarme)** `chefe_estagio` | chefe_estagio | data/chefes/*.js (sons.estagio) | 1) ANMLRept_T Rex_344 Audio_Dinosaurs; 2) ANMLRept_Raptor Flair_344 Audio_Dinosaurs; 3) EffectiveTrailer_Alarms_Vol2_HalfNotes_003; 4) ANMLRept_Large Herbivore Roar 01_344 Audio_Dinos; 5) DSGNBass_Bass Drop & Downer Fast 16_344 Audio_Ba; 6) Impact Hit Rapid Chord Reverb |
| **Chefão chamando reforços (estalo metálico)** `chefe_invocar` | chefe_invocar | data/chefes/*.js (invocar.som) | 1) MECHLtch_Click Deep Mechanism Latch Button Nearf; 2) impactMetal_002; 3) GOREMisc_Concrete_MetalPipe02_InMotionAudio_Sini; 4) doorClose_002; 5) ROBTMvmt_Tower Deploy Hitech Robot Motor Dark Th |
| **Chefão destruído (estrondo enorme + tom descendo)** `chefe_derrotado` | chefe_derrotado | data/chefes/*.js (sons.destruido) | 1) EffectiveTrailer_Booms_Vol2_011; 2) DSGNBass_Bass Drop & Downer Medium 04_344 Audio_; 3) DSGNBass_Tone Downer (Reverb)_344 Audio_Bass Dro; 4) EffectiveTrailer_Booms_Vol2_214 |

## Vinhetas (começo, vitória, derrota)

| Evento | Hoje | Onde toca | Candidatos |
|---|---|---|---|
| **Começar a partida** `comecar` | comecar | src/game/partida.js:655 | 1) lnplusmusic-fanfare-award-awards-music-614541; 2) confirmation_003; 3) SBmb_Music Box A 013; 4) MAGShim_Shimmer Loop Small Bell Metal Taps_ESM_S; 5) Game Entry Happy Short; 6) Interface Plucks Happy |
| **Fim de onda (e "Testar som")** `onda_completa` | onda_completa | src/game/ondas.js:101 | 1) confirmation_001; 2) SBmb_Music Box B 028; 3) MAGMisc_Magic Christmas Bells 2_344 Audio_Christ; 4) tatamusic-winner-winner-music-599003; 5) DSGNStngr_Power Up Bright Positive Successful Li; 6) Button Arp Twinkle |
| **Vitória (versão curta)** `vitoria` | vitoria | src/game/partida.js:1660 | 1) alex-morgan-victory-591331; 2) lnplusmusic-fanfare-award-awards-music-614541; 3) tatamusic-winner-winner-music-599003; 4) CRWDCheer_Small Club, 50 People, Crowd, Spanish, |
| **Fim de jogo (derrota)** `fim_de_jogo` | fim_de_jogo | src/game/partida.js:1347 | 1) DSGNBass_Tone Downer (Reverb)_344 Audio_Bass Dro; 2) DSGNBass_Bass Drop & Downer Slow 07_344 Audio_Ba; 3) SBmb_Music Box C 059; 4) error_004; 5) Cartoon Confused Dizzy; 6) Cartoon Transition Bass Down; 7) Interface Deny Low Fat Dark |
| **Fase nova liberada** `fase_liberada` | fase_liberada | data/audio/volumes.js (sonsInterface) faseLiberada | 1) maximize_004; 2) MAGMisc_Magic Christmas Bells 2_344 Audio_Christ; 3) SBmb_Music Box A 013; 4) ELECArc_ArcPowerUpDesign04_InMotionAudio_Arc; 5) DSGNStngr_Power Up Bright Positive Successful Li; 6) UIMisc_Kalimba 3 Up_CB Sounddesign_APPlicable So |
| **Entrada na fase bônus (NOVO: hoje é mudo)** `fase_bonus` | — (mudo) | src/game/bonus.js | 1) MAGShim_Shimmer Loop Small Bell Metal Taps_ESM_S; 2) MAGMisc_Magic Christmas Bells 2_344 Audio_Christ; 3) SBmb_Music Box C 059; 4) tatamusic-winner-winner-music-599003; 5) Game Entry Happy Short; 6) UIMisc_Xylophone Ringtone 2_CB Sounddesign_APPli |

## Música

| Evento | Hoje | Onde toca | Candidatos |
|---|---|---|---|
| **Música do menu** `musica_menu` | musica:menu:calmo | data/audio/musica.js (faixa menu) | 1) aberrantrealities-forgotten-grooves-547126; 2) aberrantrealities-maybe-a-merchant-542391; 3) vaitsez-game-game-music-607172 |
| **Música dos Campos (fase 1)** `musica_campos` | musica:campos:combate | data/audio/musica.js (faixa campos) | 1) atlasaudio-happy-cartoon-617572; 2) nastelbom-kids-kids-happy-music-490163; 3) the_mountain-kids-cartoon-634007 |
| **Música do Cânion** `musica_canion` | musica:canion:combate | data/audio/musica.js (faixa canion) | 1) atlasaudio-action-adventure-648363; 2) atlasaudio-adventure-636768; 3) atlasaudio-western-519642 |
| **Música da Neve (picos)** `musica_neve` | musica:picos:combate | data/audio/musica.js (faixa picos) | 1) atlasaudio-adventure-epic-645072; 2) nastelbom-epic-adventure-481604; 3) nastelbom-epic-adventure-485879 |
| **Música do chefão (hoje: nível "chefe" da faixa da fase)** `musica_chefe` | musica:campos:chefe | data/audio/musica.js (niveis.chefe) | 1) nastelbom-game-game-music-647409; 2) openmindaudio-japanese-gaming-boss-battle-music-; 3) the_mountain-game-game-music-508018 |
| **Música da tela de vitória (laço longo)** `musica_vitoria` | — (mudo) | novo — tela de resultado | 1) alex-morgan-victory-591331; 2) lnplusmusic-fanfare-award-awards-music-614541; 3) tatamusic-winner-winner-music-599003 |

Ids de `data/audio/efeitos.js` sem uso hoje (nenhuma ficha toca): `nitro`.

### Terceira Ponte (fase 4, v0.30.0)

A fase 4 **reaproveita a música do Cânion** (`canion`): é a de aventura, e combina com a corrida a céu aberto. É provisório: falta
escolher uma faixa só dela. Para trocar: `musica` em `data/fases/fase-4.js`. Os objetos da ponte usam sons que já existiam; nenhum
som novo entrou nesta versão.

### Orla do Rio (fase 5, v0.35.0)

A fase 5 também **usa a música do Cânion** (`canion`), **provisória**: falta escolher uma faixa só dela. Para trocar: `musica` em
`data/fases/fase-5.js`. Os objetos da orla usam sons que já existiam.

## Mosquito-robô (v0.29.0)

Quatro eventos novos, todos provisórios e sem escolha: `mosquito_chega`, `mosquito_aviso`, `mosquito_dardo` e `drone_atingido`.
O zumbido **não é contínuo**: toca ao chegar e no aviso. Ao escolher `mosquito_aviso`, prefira um som que **suba** e dure até
1,2 s: ele avisa a hora de atirar. A queda usa o `explosao_inimigo`, que já existe. Os candidatos listados ainda não estão na
página de escuta: rode o preparo dos sons para eles aparecerem.

## Polvo (v0.32.0)

Cinco eventos novos, todos provisórios, sintetizados e sem escolha: `polvo_aviso`, `polvo_pancada`, `polvo_blindado`, `polvo_olho` e
`polvo_agua`. O `polvo_aviso` precisa **durar pelo menos 1,3 s**: é o tempo de sair da sombra. O `polvo_olho` é a hora de atirar: prefira
um som alegre, que suba. O tentáculo derrubado usa o `explosao_inimigo`; o cano da frente, o `chefe_rajada`; a música é a de chefe que já
existe. Ainda não estão na página de escuta.

## Tubarão-robô e debaixo d'água (v0.55.0)

Quatro eventos novos, feitos por código, **provisórios e sem escolha**. O público é criança pequena: tudo grave, nada estridente.

| Evento | Como é | Cuidado ao escolher |
|---|---|---|
| `tubarao_ronco` | ronco de motor que sobe, com duas notas graves, cerca de 1,3 s | é o aviso de todos os ataques; não pode assustar |
| `tubarao_mordida` | duas chapas fechando, seco | toca no fim do aviso, na hora exata da mordida |
| `tubarao_passa` | água sendo empurrada: cresce e passa, cerca de 1,3 s | o forte é quando ele cruza a tela |
| `tubarao_torpedo` | "tum" oco com bolhas | toca três vezes seguidas: curto |

Na fase 6 todos os efeitos e a música ficam **abafados** (`agua.som` em `data/mapas/noronha.js`); as vozes, não. A Mina flutuante e a
Formiga-hélice usam `formiga_acende` e `formiga_explode`; o torpedo do Netuno usa `missil_helicoptero` e `explosao_gigante`.

## Arara-robô (v0.36.0)

Cinco eventos novos, sintetizados, **provisórios e sem escolha**, usados na luta e nos dois filmes do Rio (`data/historia/filmes-rio.js`):

| Evento | Como é | Cuidado ao escolher |
|---|---|---|
| `arara_asa` | batida de asa grande e abafada, cerca de 0,4 s | toca o tempo todo no voo: curto e baixo |
| `arara_grito` | grito de arara em metal, cerca de 1 s | nada agudo demais; é o aviso do rasante |
| `arara_rasante` | jato que cresce, passa e vai embora, cerca de 2 s | o forte é no meio, quando ela passa |
| `arara_turbina` | estouro, chapa solta e o motor morrendo | é a hora boa da criança: não pode dar medo |
| `arara_bomba` | assobio curto que desce, cerca de 0,6 s | toca quando a bomba sai da garra, depois da sombra |

O impacto da bomba, os tiros do bico e a música de chefe são os que já existiam. Ainda não estão na página de escuta.

## Filmes da Fase 4 (v0.33.0)

Quatro eventos novos, sintetizados, provisórios e sem escolha:

| Evento | Onde toca | Observação |
|---|---|---|
| `buzina_carro` | abertura (carros fugindo) e vitória (cidade buzinando) | dois toques curtos e alegres |
| `buzina_onibus` | os mesmos trechos | um toque grave e comprido |
| `fogos` | vitória, os fogos sobre a ponte | estouro macio com estalinhos; não pode lembrar tiro |
| `fundo_do_mar` | abertura e vitória | **contínuo**: intensidade 0 = ondas na baía, 1 = no fundo, abafado |

O resto reaproveita o que existe: `motor_tanque`, `polvo_agua`, `polvo_pancada`, `polvo_olho` e outros. Os tempos ficam em
`data/historia/filmes.js`, lista `sons`. Ainda não estão na página de escuta.

## Filmes das fases 1 a 3 (v0.34.0)

Dois eventos novos, sintetizados, provisórios e sem escolha:

| Evento | Onde toca | Observação |
|---|---|---|
| `sinal_mau` | abertura, quando o Vórtex toma conta dos robôs (duas vezes) | grave e ameaçador, cerca de 1,5 s; sem susto |
| `onda_azul` | abertura (a Aurora nasce) e as três vitórias (os robôs voltam ao normal) | subida brilhante e alegre, cerca de 1 s |

O resto reaproveita o que existe: `chefe_entrada`, `canhao_pesado`, `explosao`, `missil_voo`, `garagem_melhoria`, `mola_queda`, `polvo_agua`
e `fogos`. Durante a viagem no mapa ouve-se o motor do tanque a 35% do volume (`MOTOR`, em `data/historia/filmes-fases.js`).
Ainda não estão na página de escuta.

## Titã na v0.28.0: que som cada coisa usa

| Coisa | Evento | Situação |
|---|---|---|
| Tiro dos canhões de antebraço (v0.45.0) | `canhao_pesado` | já escolhido (o mesmo do Tatu) |
| Explosão do tiro | `explosao` | já escolhido |
| Salva do ombro, cada míssil | `missil_lancamento` | já escolhido (3) |
| Passos | `passos_tita` | **provisório sintetizado** (baque grave curto com um toque de metal): falta escolher |
| Pulo e pouso | `pulo_jato`, `pulo_queda` | sintetizados: falta escolher |
| Motor | nenhum | `motor_tanque` saiu do Titã |

Ainda são os mesmos dos tanques: `impacto_tanque` (levar dano), `desvirar` (levantar depois de capotar) e
`explosao_jogador` (ser destruído). São batidas de metal e explosão, sem ronco de motor nem esteira.

`passos_tita` toca cerca de 6 vezes por segundo na corrida: ao escolher, prefira um som curto (até 0,15 s) e sem eco.

## Armas do Tatu na v0.38.0: sons provisórios

As duas armas novas usam sons que já existem. Quando houver uma escolha própria, crie o evento em `data/audio/efeitos.js` e troque
o nome na linha `sons` da ficha da arma.

| Coisa | Evento usado agora | Onde trocar | O que procurar |
|---|---|---|---|
| Metralhadora giratória atirando | `metralhadora_dupla` (da Lebre) | `data/armas/metralhadora-giratoria.js`, `tiro` | rajada grossa e curta; toca um tiro sim, um não |
| Bala da metralhadora batendo | `impacto_bala` | a mesma ficha, `explosao` | estalinho curto |
| Canhão de raio carregando | `olhar_carregar` (da Coruja) | `data/armas/canhao-raio.js`, `carga` | zumbido subindo, com cerca de 0,2 s (0,1 s no Turbo); o de hoje foi feito para 0,45 s |
| Canhão de raio disparando | `olhar_disparo` (da Coruja) | a mesma ficha, `tiro` | "fuuum" elétrico, sem susto |

A garagem nova do Tatu também usa sons emprestados. Troque em `data/garagem.js`, bloco `oficina`, `sons`:

| Momento | Evento usado agora | Nome na ficha | O que procurar |
|---|---|---|---|
| Peça voando da bancada | `garagem_troca` | `voar` | sopro curto com metal |
| Peça encaixando no tanque | `mola_queda` | `encaixar` | "clac" de metal, seco |
| Bala rebatendo na blindagem | `impacto_tanque` | `bala` | "tim" de bala na chapa |
| Motor soltando fumaça | `nitro` | `motor` | acelerada curta |
| Lançador soltando mísseis | `missil_lancamento` | `missil` | o de sempre serve |

O Netuno (v0.57.0) reaproveita `canhao_pesado` (arma da proa), `metralhadora_dupla` (arma de baixo), `bomba_aviao`, `nitro_turbina`, `arara_rasante`
e `explosao_gigante`.

Gravações prontas da v0.58.0 (`data/audio/arquivos-prontos.js`, feito à mão): `netuno_motor` e `netuno_motor_mar` (contínuos, em `sons.motor` e `sons.motorAgua` da ficha),
`netuno_vira` e `netuno_mergulho` (filme e compra do Kit na garagem), `netuno_voo`, `netuno_nada`, `vidro_racha`, `agua_entra` e `filme_onda` (só nos filmes).

Comprar uma peça toca `garagem_melhoria` e comprar uma arma toca `garagem_compra`, como na garagem de sempre.

## Sons feitos por código (sem arquivo e sem escolha nesta lista)

Oficina do robô (`src/engine/audio/sons-robo.js`, v0.52.0): motorzinho, encaixe de metal, bipes e a música da dança. Seguem o volume de efeitos.
