// ============================================================================
// ÁUDIO — MISTURA (v0.18.0)
// ----------------------------------------------------------------------------
// Como os sons se juntam na saída: grupos (canais) com volume próprio, quantos
// sons cabem ao mesmo tempo, quem pode cortar quem, quando a música abaixa e o
// limitador do fim. Vale para os sons novos (arquivos) e para os sintetizados.
//
// Caminho do som (o volume do jogador, data/audio/volumes.js, vem antes):
//   efeitos do jogador ─┬─ tiros ──────┐
//                       ├─ explosoes ──┤
//                       ├─ interface ──┤
//                       ├─ avisos ─────┼─> compressor ─> master ─> LIMITADOR ─> alto-falantes
//                       └─ motores ────┤
//   música do jogador ── musica ─ abafa(falas) ─ abafa(eventos) ┤
//   vozes do jogador ─── falas ────────┘
//
// Os sons novos vêm de data/audio/arquivos.js (gerado por
// "python ferramentas/sons/sons.py aplicar"). Evento sem arquivo, ou arquivo que
// falhou ao carregar, toca o sintetizado de data/audio/efeitos.js.
// ============================================================================
export default {
  // Sons novos ligados? false = só os sintetizados (como até a v0.17).
  // O laboratório tem a chave "Sons antigos (sintetizados)" para comparar jogando.
  sonsNovos: true,
  // Amostras por segundo dos efeitos em arquivo, depois de abertos (v0.19.0). 32000 = 27% menos memória,
  // sem diferença na TV; o perfil leve usa 32000 (data/qualidade.js).
  taxaEfeitos: 44100,

  // ---------------------------------------------------------------- canais
  // Volume de cada grupo (1 = como veio; 0.5 = metade; até 1.5).
  canais: {
    tiros: 1,          // tiros, mísseis, habilidades, drones, aviões
    explosoes: 1,      // explosões, impactos, cenário quebrando
    interface: 1,      // menus, garagem, diamantes, estrelas, vinhetas
    avisos: 1,         // perigo (bomba caindo, torre), chefão, especial pronto
    motores: 1,        // sons contínuos (motor, rotor)
    musica: 1,         // música (sintetizada ou arquivo)
    falas: 1           // falas da história
  },

  // Volume dos ARQUIVOS em cada grupo (1 = sem mudança). Use para subir ou descer
  // um grupo inteiro de sons novos de uma vez.
  nivelArquivos: {
    tiros: 1,
    explosoes: 1,
    interface: 1,
    avisos: 1,
    motores: 1,
    musica: 0.45      // medido na v0.18.0: a 0.7 a música em arquivo ficava 3,6 dB acima da sintetizada
  },

  // Ajuste fino de cada arquivo, em dB (+3 = mais alto, -6 = bem mais baixo; 0 = como veio).
  // Ponto de partida medido na v0.18.0: a energia de cada arquivo foi comparada com a do
  // som sintetizado do mesmo evento, para o jogo manter o equilíbrio que já tinha
  // (ex.: impacto de bala acontece o tempo todo e era bem baixinho: -17.5 dB).
  // v0.19.0: mais 7 (mísseis, chuva, soco e queda da mola), pela mesma conta.
  // Som novo de "aplicar" que não estiver aqui toca em 0 dB. Mude à vontade, de ouvido.
  ajusteArquivo: {
    abelha_tiro: -12.5,
    bomba_lancamento: 0,
    canhao_inimigo: -3.5,
    canhao_jabuti: -1,
    canhao_pesado: -0.5,
    chefe_rajada: -4,
    chuva_misseis: -12,
    entrou_lobby: -6.5,
    explosao: -2.5,
    explosao_gigante: 2.5,
    explosao_inimigo: 0.5,
    explosao_jogador: 2,
    garagem_melhoria: -3.5,
    garagem_negado: -3,
    garagem_troca: -14.5,
    impacto_bala: -17.5,
    impacto_missil: -8.5,
    luneta_tiro: -4.5,
    menu_confirmar: 1,
    menu_navegar: -0.5,
    menu_voltar: 0,
    metralhadora_dupla: -8.5,
    metralhadora_leve: -6.5,
    mina_explosao: 0.5,
    missil_drone: -22,
    missil_helicoptero: 1.5,
    missil_lancamento: 1,
    missil_voo: -14.5,
    mola_queda: 3,          // a conta dava +7, mas o pico passaria do teto e o limitador amassaria o som
    soco_impacto: 6,
    tiro_jato: -6,
  },

  // Que grupo toca cada efeito de data/audio/efeitos.js. Efeito que não está em
  // nenhuma lista vai para "tiros" (o validador avisa).
  grupos: {
    tiros: ['canhao_pesado', 'canhao_inimigo', 'canhao_jabuti', 'metralhadora_leve', 'metralhadora_dupla', 'luneta_tiro',
      'abelha_tiro', 'vaga_raio', 'vaga_apagao', 'vaga_acorda', 'tiro_jato', 'chefe_rajada', 'bomba_lancamento', 'missil_lancamento', 'missil_voo', 'missil_drone',
      'missil_helicoptero', 'foguetes_leque', 'chuva_misseis', 'turbo_misseis', 'nitro', 'nitro_turbina', 'mina_soltar',
      'mina_armada', 'investida', 'chiclete_lancar', 'chiclete_ploft', 'mola_boing', 'guardachuva_abre', 'soco_foguete',
      'pulo_jato', 'passos_tita', 'escudo_liga', 'escudo_desliga', 'conserto', 'turbo', 'estalinho', 'estalinhos_jogar', 'bexiga_jogar',
      'bexiga_splash', 'olhar_carregar', 'olhar_disparo', 'abelha_picada', 'enxame', 'helicoptero_chegada',
      'helicoptero_saida', 'mosquito_dardo', 'bombardeiro_chegada', 'bomba_aviao', 'jatos_passagem'],
    explosoes: ['impacto_bala', 'explosao', 'explosao_inimigo', 'explosao_jogador', 'explosao_gigante', 'impacto_missil',
      'mina_explosao', 'formiga_explode', 'impacto_tanque', 'polvo_pancada', 'polvo_blindado', 'polvo_agua', 'arara_turbina', 'investida_impacto', 'soco_impacto', 'mola_queda', 'pulo_queda',
      'quebra_madeira', 'queda_arvore', 'desmorona', 'estilhaco', 'fogos'],
    interface: ['menu_navegar', 'menu_confirmar', 'menu_voltar', 'entrou_lobby', 'sair_lobby', 'garagem_compra',
      'garagem_melhoria', 'garagem_negado', 'garagem_troca', 'diamante', 'contar', 'estrela_1', 'estrela_2', 'estrela_3',
      'comecar', 'onda_completa', 'vitoria', 'fim_de_jogo', 'fase_liberada'],
    avisos: ['torre_alerta', 'formiga_acende', 'mosquito_chega', 'mosquito_aviso', 'drone_atingido', 'assobio_bomba', 'especial_pronto', 'desvirar', 'chefe_entrada', 'chefe_estagio',
      'chefe_invocar', 'chefe_derrotado', 'polvo_aviso', 'polvo_olho', 'arara_asa', 'arara_grito', 'arara_rasante', 'arara_bomba', 'tubarao_ronco', 'tubarao_mordida', 'tubarao_passa', 'tubarao_torpedo', 'buzina_carro', 'buzina_onibus', 'sinal_mau', 'onda_azul',
      'netuno_voo', 'netuno_vira', 'netuno_mergulho', 'netuno_nada', 'vidro_racha', 'agua_entra', 'filme_onda'],
    motores: ['motor_tanque', 'netuno_motor', 'netuno_motor_mar', 'helicoptero_rotor_continuo', 'fundo_do_mar']
  },

  // ---------------------------------------------------------------- variação
  // Cada disparo de um ARQUIVO sai um pouco diferente (não soa como cópia):
  //   tom = até quantos semitons para cima ou para baixo; volumeDb = até quantos dB.
  // Interface e vinhetas sem variação de tom (melodia e "plim" ficam afinados).
  // Os sintetizados continuam com a variação da própria ficha (efeitos.js).
  variacao: {
    tiros: { tom: 2, volumeDb: 1.5 },
    explosoes: { tom: 2, volumeDb: 1.5 },
    interface: { tom: 0, volumeDb: 1.5 },
    avisos: { tom: 0, volumeDb: 1 },
    motores: { tom: 0, volumeDb: 0 }
  },

  // ---------------------------------------------------------------- vozes
  // Voz = um som tocando. Passou do limite, o som mais antigo e menos importante
  // é cortado (com 15 ms de rampa, sem estalo).
  vozes: {
    total: 24,                 // todos os grupos de efeitos juntos (a música tem o próprio limite)
    porGrupo: { tiros: 12, explosoes: 8, interface: 6, avisos: 6, motores: 4 },
    porEvento: 4,              // cópias do mesmo arquivo ao mesmo tempo (a ficha do efeito pode pedir menos: maxSimultaneos)
    // Prioridade do grupo: um som só corta outro de prioridade menor ou igual.
    // Avisos (perigo e chefão) nunca são cortados por tiros nem por explosões.
    // As falas têm canal próprio e nunca entram nesta conta.
    prioridade: { tiros: 1, explosoes: 2, interface: 3, avisos: 4, motores: 2 }
  },

  // ---------------------------------------------------------------- música abaixa
  // Além das falas (data/audio/volumes.js, bloco "falas"), estes efeitos abaixam a
  // música por um instante e ela volta suave:
  //   fator = volume da música (0.5 = metade); descer/voltar = segundos da rampa;
  //   segurar = segundos abaixada antes de começar a voltar.
  abafarMusica: {
    explosao_gigante: { fator: 0.55, descer: 0.05, segurar: 0.9, voltar: 1.5 },
    chefe_entrada: { fator: 0.35, descer: 0.15, segurar: 2.5, voltar: 2.0 }
  },

  // ---------------------------------------------------------------- limitador final
  // Último degrau antes dos alto-falantes: nada passa do teto, nem com 2 jogadores,
  // muitos inimigos e o chefão (medição na v0.18.0: docs/BACKLOG.md).
  limitador: {
    teto: -1.5,        // dBFS onde ele começa a segurar
    joelho: 0,         // 0 = corte firme
    razao: 20,         // 20:1 = limitador
    ataque: 0.001,     // segundos
    soltura: 0.08      // segundos
  },

  prepararDepois: false,   // true = os efeitos sintetizados de reserva esperam os arquivos (perfil leve)

  // ---------------------------------------------------------------- música em arquivo
  musica: {
    troca: 1.6,        // segundos de cruzamento entre duas faixas (a velha desce, a nova sobe)
    // Volume e filtro (Hz; abafa os agudos) de cada nível pedido pelo jogo
    // (os mesmos nomes de data/audio/musica.js). 22000 = sem filtro.
    niveis: {
      calmo: { volume: 0.85, filtro: 22000 },
      combate: { volume: 1, filtro: 22000 },
      tenso: { volume: 1, filtro: 22000 },
      chefe: { volume: 1, filtro: 22000 },
      pausa: { volume: 0.45, filtro: 900 },
      fim: { volume: 0.8, filtro: 22000 },
      // v0.33.0: filmes (data/historia/filmes.js); como = nível equivalente da música sintetizada
      baixinho: { volume: 0.4, filtro: 22000, como: 'calmo' },
      fundo: { volume: 0.1, filtro: 600, como: 'pausa' }      // embaixo d'água: quase nada
    },
    rampaNivel: 0.6,   // segundos para ir de um nível ao outro
    // Faixas que entram atrasadas: a de vitória espera a vinheta curta terminar.
    entrada: {
      vitoria: { esperar: 2.6, subir: 1.2 }
    },
    // Faixa do chefão: entra quando o chefe aparece (nível "chefe"). Sem o arquivo,
    // a faixa da fase continua no nível "chefe", como antes.
    faixaChefe: 'chefe',
    // Faixa da tela de resultado quando a fase foi vencida. Sem o arquivo, segue a da fase.
    faixaVitoria: 'vitoria',
    // Carregar o arquivo da faixa do chefão já no começo da fase (só os bytes, ~2 MB;
    // decodificar fica para a hora): a troca não espera a rede.
    adiantarChefe: true,
    // Memória da faixa decodificada (v0.18.1; o perfil leve troca em data/qualidade.js).
    memoria: {
      taxa: 44100,       // amostras por segundo (32000 = 27% menos memória)
      mono: false,       // true = um canal só (metade da memória, sem estéreo)
      ponte: 0           // s: ao trocar de faixa, guarda só este finalzinho tocando, solta a faixa
                         // velha e aí decodifica a nova (0 = as duas inteiras juntas por um instante)
    }
  }
};
