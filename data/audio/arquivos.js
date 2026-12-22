// ============================================================================
// ÁUDIO — ARQUIVOS (sons profissionais escolhidos de ouvido)
// ----------------------------------------------------------------------------
// GERADO por "python ferramentas/sons/sons.py aplicar" a partir de
// sons/escolhas-audio.json. Não edite à mão: escolha na página
// ferramentas/escuta.html, salve e rode "aplicar" de novo.
// Efeito que não está aqui toca o sintetizado (data/audio/efeitos.js).
// Volumes, grupos e variação: data/audio/mistura.js.
//   duracao (s), lufs e pico (dBFS) = medidas do arquivo; laco = trecho que repete
//   (segundos, sem contar o atraso do MP3); fonte/licenca = de onde veio
//   (docs/LICENCAS-AUDIO.md, seção "No jogo").
// ============================================================================
export default {
  pasta: 'assets/sons/',
  // segundos de silêncio que o decodificador põe no começo de cada MP3: o jogo pula
  atrasoMp3: 0.011995,
  // total dos arquivos: 9.45 MB (gerado em 2026-12-22 11:56)
  efeitos: {
    abelha_tiro: {"arquivo": "abelha_tiro.mp3", "evento": "abelha_tiro", "escolha": 2, "duracao": 0.168, "lufs": -22.0, "pico": -3.8, "canais": 1, "fonte": "kenney/kenney_interface-sounds/Audio/drop_002.ogg", "licenca": "CC0 1.0 (domínio público)"},
    bomba_lancamento: {"arquivo": "bomba_lancamento.mp3", "evento": "bomba_lancamento", "escolha": 4, "duracao": 0.68, "lufs": -20.7, "pico": -1.0, "canais": 1, "fonte": "kenney/kenney_impact-sounds/Audio/impactPunch_heavy_001.ogg", "licenca": "CC0 1.0 (domínio público)"},
    canhao_inimigo: {"arquivo": "canhao_inimigo.mp3", "evento": "canhao_inimigo", "escolha": 4, "duracao": 0.469, "lufs": -20.4, "pico": -1.0, "canais": 1, "fonte": "kenney/kenney_impact-sounds/Audio/impactPunch_heavy_002.ogg", "licenca": "CC0 1.0 (domínio público)"},
    canhao_jabuti: {"arquivo": "canhao_jabuti.mp3", "evento": "canhao_jabuti", "escolha": 2, "duracao": 1.3, "lufs": -18.0, "pico": -3.0, "canais": 1, "fonte": "sonniss-2026/Sonniss.com-GDC2026-GameAudioBundle2of5/Federico Soler - Effective Trailer Booms Vol. 2/EffectiveTrailer_Booms_Vol2_214.wav", "licenca": "Sonniss GDC Game Audio Bundle — royalty-free"},
    canhao_pesado: {"arquivo": "canhao_pesado.mp3", "evento": "canhao_pesado", "escolha": 3, "duracao": 0.9, "lufs": -18.0, "pico": -4.0, "canais": 1, "fonte": "sonniss-2026/Sonniss.com-GDC2026-GameAudioBundle2of5/Federico Soler - Effective Trailer Booms Vol. 2/EffectiveTrailer_Booms_Vol2_214.wav", "licenca": "Sonniss GDC Game Audio Bundle — royalty-free"},
    chefe_rajada: {"arquivo": "chefe_rajada.mp3", "evento": "chefe_rajada", "escolha": 4, "duracao": 1.4, "lufs": -19.9, "pico": -1.0, "canais": 1, "fonte": "sonniss-2026/Sonniss.com-GDC2026-GameAudioBundle5of5/The Noisery - Moaning Metal/DSGNImpt_Metal Hit Thud Thump Low Ring Geofon 1_The Noisery_Moaning Metal.wav", "licenca": "Sonniss GDC Game Audio Bundle — royalty-free"},
    entrou_lobby: {"arquivo": "entrou_lobby.mp3", "evento": "entrou_lobby", "escolha": 1, "duracao": 0.25, "lufs": -22.0, "pico": -7.7, "canais": 1, "fonte": "kenney/kenney_interface-sounds/Audio/select_006.ogg", "licenca": "CC0 1.0 (domínio público)"},
    explosao: {"arquivo": "explosao.mp3", "evento": "explosao", "escolha": 4, "duracao": 1.761, "lufs": -16.0, "pico": -2.3, "canais": 1, "fonte": "sonniss-2026/Sonniss.com-GDC2026-GameAudioBundle2of5/Federico Soler - Effective Trailer Booms Vol. 2/EffectiveTrailer_Booms_Vol2_214.wav", "licenca": "Sonniss GDC Game Audio Bundle — royalty-free"},
    explosao_gigante: {"arquivo": "explosao_gigante.mp3", "evento": "explosao_gigante", "escolha": 5, "duracao": 4.0, "lufs": -18.6, "pico": -1.0, "canais": 1, "fonte": "sonniss-2026/Sonniss.com-GDC2026-GameAudioBundle3of5/Jake Fielding - Interior Wind Rain and Storms/THUN_Interior Thunder Rumble_JF_INT Storm_01.wav", "licenca": "Sonniss GDC Game Audio Bundle — royalty-free"},
    explosao_inimigo: {"arquivo": "explosao_inimigo.mp3", "evento": "explosao_inimigo", "escolha": 1, "duracao": 2.3, "lufs": -15.0, "pico": -1.0, "canais": 1, "fonte": "sonniss-2026/Sonniss.com-GDC2026-GameAudioBundle2of5/Federico Soler - Effective Trailer Booms Vol. 2/EffectiveTrailer_Booms_Vol2_011.wav", "licenca": "Sonniss GDC Game Audio Bundle — royalty-free"},
    explosao_jogador: {"arquivo": "explosao_jogador.mp3", "evento": "explosao_jogador", "escolha": 4, "duracao": 1.75, "lufs": -16.5, "pico": -1.0, "canais": 1, "fonte": "kenney/kenney_sci-fi-sounds/Audio/lowFrequency_explosion_000.ogg", "licenca": "CC0 1.0 (domínio público)"},
    garagem_melhoria: {"arquivo": "garagem_melhoria.mp3", "evento": "garagem_melhoria", "escolha": 1, "duracao": 2.0, "lufs": -24.0, "pico": -1.0, "canais": 1, "fonte": "sonniss-2026/Sonniss.com-GDC2026-GameAudioBundle1of5/344 Audio - Antique Small Metals/METLMvmt_  Tinkering Antique Lock_344 Audio_Antique Small Metals.wav", "licenca": "Sonniss GDC Game Audio Bundle — royalty-free"},
    garagem_negado: {"arquivo": "garagem_negado.mp3", "evento": "garagem_negado", "escolha": 1, "duracao": 0.119, "lufs": -23.4, "pico": -1.0, "canais": 1, "fonte": "kenney/kenney_interface-sounds/Audio/error_008.ogg", "licenca": "CC0 1.0 (domínio público)"},
    garagem_troca: {"arquivo": "garagem_troca.mp3", "evento": "garagem_troca", "escolha": 1, "duracao": 1.4, "lufs": -22.0, "pico": -4.2, "canais": 1, "fonte": "sonniss-2026/Sonniss.com-GDC2026-GameAudioBundle1of5/344 Audio - Historical Weapons Vol. 2/WEAPArmr_Metal Shield Spin On Floor, Buckler MKH_344 Audio_Medieval Weapons Vol 2.wav", "licenca": "Sonniss GDC Game Audio Bundle — royalty-free"},
    impacto_bala: {"arquivo": "impacto_bala.mp3", "evento": "impacto_bala", "escolha": 1, "duracao": 0.095, "lufs": -22.4, "pico": -1.0, "canais": 1, "fonte": "kenney/kenney_impact-sounds/Audio/impactGeneric_light_001.ogg", "licenca": "CC0 1.0 (domínio público)"},
    impacto_missil: {"arquivo": "impacto_missil.mp3", "evento": "impacto_missil", "escolha": 4, "duracao": 0.433, "lufs": -20.3, "pico": -1.0, "canais": 1, "fonte": "kenney/kenney_impact-sounds/Audio/impactPunch_heavy_003.ogg", "licenca": "CC0 1.0 (domínio público)"},
    luneta_tiro: {"arquivo": "luneta_tiro.mp3", "evento": "luneta_tiro", "escolha": 3, "duracao": 0.279, "lufs": -23.5, "pico": -1.0, "canais": 1, "fonte": "kenney/kenney_impact-sounds/Audio/impactBell_heavy_004.ogg", "licenca": "CC0 1.0 (domínio público)"},
    menu_confirmar: {"arquivo": "menu_confirmar.mp3", "evento": "menu_confirmar", "escolha": 1, "duracao": 0.47, "lufs": -24.0, "pico": -14.0, "canais": 1, "fonte": "kenney/kenney_interface-sounds/Audio/confirmation_004.ogg", "licenca": "CC0 1.0 (domínio público)"},
    menu_navegar: {"arquivo": "menu_navegar.mp3", "evento": "menu_navegar", "escolha": 1, "duracao": 0.05, "lufs": -27.0, "pico": -5.8, "canais": 1, "fonte": "kenney/kenney_ui-audio/Audio/rollover2.ogg", "licenca": "CC0 1.0 (domínio público)"},
    menu_voltar: {"arquivo": "menu_voltar.mp3", "evento": "menu_voltar", "escolha": 3, "duracao": 0.238, "lufs": -24.0, "pico": -17.2, "canais": 1, "fonte": "kenney/kenney_interface-sounds/Audio/minimize_002.ogg", "licenca": "CC0 1.0 (domínio público)"},
    metralhadora_dupla: {"arquivo": "metralhadora_dupla.mp3", "evento": "metralhadora_dupla", "escolha": 2, "duracao": 0.215, "lufs": -21.0, "pico": -13.5, "canais": 1, "fonte": "kenney/kenney_sci-fi-sounds/Audio/laserRetro_000.ogg", "licenca": "CC0 1.0 (domínio público)"},
    metralhadora_leve: {"arquivo": "metralhadora_leve.mp3", "evento": "metralhadora_leve", "escolha": 4, "duracao": 0.098, "lufs": -22.0, "pico": -4.5, "canais": 1, "fonte": "kenney/kenney_impact-sounds/Audio/impactGeneric_light_000.ogg", "licenca": "CC0 1.0 (domínio público)"},
    mina_explosao: {"arquivo": "mina_explosao.mp3", "evento": "mina_explosao", "escolha": 1, "duracao": 0.947, "lufs": -15.4, "pico": -1.0, "canais": 1, "fonte": "kenney/kenney_sci-fi-sounds/Audio/lowFrequency_explosion_001.ogg", "licenca": "CC0 1.0 (domínio público)"},
    tiro_jato: {"arquivo": "tiro_jato.mp3", "evento": "tiro_jato", "escolha": 1, "duracao": 0.25, "lufs": -21.0, "pico": -6.6, "canais": 1, "fonte": "kenney/kenney_sci-fi-sounds/Audio/laserSmall_002.ogg", "licenca": "CC0 1.0 (domínio público)"},
  },
  // faixa do jogo -> arquivo (menu, campos, canion, picos = Neve, chefe, vitoria)
  musica: {
    campos: {"arquivo": "musica-campos.mp3", "evento": "musica_campos", "escolha": 2, "duracao": 69.0, "lufs": -18.0, "pico": -8.1, "canais": 2, "fonte": "musica/campos/nastelbom-kids-kids-happy-music-490163.mp3", "licenca": "Pixabay Content License", "laco": {"inicio": 15.0, "fim": 69.00009, "tipo": "ponto achado"}},
    canion: {"arquivo": "musica-canion.mp3", "evento": "musica_canion", "escolha": 1, "duracao": 74.25, "lufs": -18.0, "pico": -3.7, "canais": 2, "fonte": "musica/canion/atlasaudio-action-adventure-648363.mp3", "licenca": "Pixabay Content License", "laco": {"inicio": 8.1, "fim": 74.25143, "tipo": "ponto achado"}},
    chefe: {"arquivo": "musica-chefe.mp3", "evento": "musica_chefe", "escolha": 2, "duracao": 146.68, "lufs": -18.0, "pico": -9.0, "canais": 2, "fonte": "musica/chefe/openmindaudio-japanese-gaming-boss-battle-music-624650.mp3", "licenca": "Pixabay Content License", "laco": {"inicio": 78.6, "fim": 146.67991, "tipo": "ponto achado"}},
    menu: {"arquivo": "musica-menu.mp3", "evento": "musica_menu", "escolha": 1, "duracao": 106.1, "lufs": -18.0, "pico": -6.2, "canais": 2, "fonte": "musica/menu/aberrantrealities-forgotten-grooves-547126.mp3", "licenca": "Pixabay Content License", "laco": {"inicio": 26.1, "fim": 106.09859, "tipo": "ponto achado"}},
    picos: {"arquivo": "musica-picos.mp3", "evento": "musica_neve", "escolha": 2, "duracao": 120.84, "lufs": -18.0, "pico": -9.3, "canais": 2, "fonte": "musica/neve/nastelbom-epic-adventure-481604.mp3", "licenca": "Pixabay Content License", "laco": {"inicio": 7.7, "fim": 120.8429, "tipo": "ponto achado"}},
    vitoria: {"arquivo": "musica-vitoria.mp3", "evento": "musica_vitoria", "escolha": 1, "duracao": 137.32, "lufs": -18.0, "pico": -7.6, "canais": 2, "fonte": "musica/vitoria/alex-morgan-victory-591331.mp3", "licenca": "Pixabay Content License", "laco": {"inicio": 0.0, "fim": 137.32063, "tipo": "simples (fim misturado no começo)"}},
  }
};
