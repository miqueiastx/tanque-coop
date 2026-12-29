// ============================================================================
// TEXTOS mostrados na tela. {n} é trocado por um número.
// ============================================================================
export default {
  titulo: 'STEEL FAUNA',
  // PALAVRAS DOS BOTÕES (1 ou 2 palavras: botão é objeto, não frase)
  botoes: {
    jogar: 'JOGAR', garagem: 'GARAGEM', opcoes: 'OPÇÕES', continuar: 'CONTINUAR', sair: 'SAIR',
    proxima: 'PRÓXIMA', extra: 'FASE EXTRA', denovo: 'DE NOVO', menu: 'MENU', nao: 'NÃO', apagar: 'APAGAR',
    selecionar: 'USAR', emUso: 'EM USO', melhorar: 'MELHORAR', voltarGaragem: 'GARAGEM', configurar: 'BOTÕES', robo: 'ROBÔ', comprar: 'COMPRAR', faltam: 'FALTAM', voltar: 'VOLTAR', cancelar: 'CANCELAR'
  },
  // BARRA DE DICAS (rodapé): palavra ao lado de cada botão do controle
  dicas: {
    confirmar: 'Confirmar', voltar: 'Voltar', entrar: 'Entrar', sair: 'Sair', continuar: 'Continuar', jogar: 'Jogar',
    semFim: 'Sem fim', bonusCurto: 'Bônus', mudar: 'Mudar', assistir: 'Assistir', aba: 'Aba', menu: 'Menu', trocar: 'Trocar', comprar: 'Comprar', melhorar: 'Melhorar', usar: 'Usar', cancelar: 'Cancelar', pular: 'Pular',
    escolher: 'Escolher', testar: 'Testar', garagem: 'Garagem', ver: 'Ver', irFase: 'Ir até ela'
  },
  // Título e entrada dos jogadores
  aperte: 'Aperte',
  quemJoga: 'QUEM VAI JOGAR?',
  jogador1: 'TANQUE', jogador2: 'DRONE', j1: 'J1', j2: 'J2', auto: 'AUTO',
  entrar: 'Entrar',
  teclaEntrar: ['Enter', 'U'],   // tecla que ocupa cada vaga (data/controles.js, teclado)
  droneSozinho: 'Vazio? O drone voa sozinho',
  // AURORA COMO GUIA: 1 frase na primeira visita a cada tela (liga/desliga: data/ui.js, aurora.guia)
  guia: {
    entrada: 'Um pilota o tanque, o outro voa no drone!',
    menu: 'Aperte JOGAR e vamos libertar o mapa!',
    fases: 'Vença uma fase para abrir a próxima!',
    garagem: 'Aqui você melhora seu tanque com diamantes!',
    garagemOficina: 'Escolha uma parte do tanque e aperte A!',   // página do Tatu (v0.38.0)
    garagemDrone: 'Aqui você melhora seu drone com diamantes!',   // na página de um drone (v0.18.2)
    opcoes: 'Deixe o jogo do seu jeito!'
  },
  // Chefão
  chefeChegou: 'CHEFÃO: {nome}',
  prepareChefe: 'Prepare-se: CHEFÃO!',
  // Habilidades do tanque
  especialPronto: 'ESPECIAL PRONTO ({especial})',   // {especial} = o botão (ou a tecla) que o jogador usa
  especialPorcento: 'ESPECIAL {n}%',
  especialCarregar: 'Especial ({especial}): cause dano para carregar',
  // Dica mostrada uma vez só, na primeira partida (fica marcada como vista no progresso salvo).
  dicaEspecial: [
    'DICA: barra dourada = ESPECIAL ({especial})',
    'Ela enche com o dano que tanque e drone causam.',
    'Cheia: aperte {especial} para {apoio}.'
  ],
  // Dica da primeira vez que um inimigo aparece na tela (v0.27.0): id da ficha -> linhas (a primeira é o título).
  dicaInimigo: {
    formiga: ['FORMIGA-BOMBA', 'Atire de longe! Se ela explodir perto', 'de outros inimigos, eles também levam dano.'],
    'mina-mar': ['MINA FLUTUANTE', 'Atire de longe! Perto de você ela acende,', 'pisca e explode.'],
    'formiga-mar': ['FORMIGA-HÉLICE', 'Ela nada atrás de você e explode.', 'Atire antes, ou suba e desça para escapar.'],
    mosquito: ['MOSQUITO', 'Ele rouba a energia do drone!', 'Acerte quando o olho brilhar,', 'ou ande com o tanque para desviar.']
  },
  // {apoio} da dica, por tanque (v0.23.1). Tanque novo sem linha aqui usa "padrao".
  dicaApoio: { tatu: 'chamar o helicóptero', jabuti: 'chamar o bombardeiro', lebre: 'chamar os jatos', tita: 'soltar a chuva de mísseis', padrao: 'usar o especial' },
  // Progresso salvo
  progressoNaoSalvo: 'Progresso não será salvo',
  pausado: 'PAUSA',
  // v0.41.0: um controle apagou no meio da partida. toque, teclado, outro e semDrone = o botão, conforme o que dá para fazer
  controleCaiu: {
    titulo: 'CONTROLE DESLIGADO', jogador: ['Jogador 1 (tanque)', 'Jogador 2 (drone)'], jogadorVoo: ['Jogador 1 (piloto)', 'Jogador 2 (copiloto)'], religar: 'Ligue o controle de novo e aperte A.', xbox: 'Não voltou? Escolha “Usar os controles do jogo”.',
    toque: 'CONTINUAR PELO TOQUE', teclado: 'TECLADO: APERTE ENTER', outro: 'SEGUIR COM O OUTRO', semDrone: 'CONTINUAR SEM O JOGADOR 2'
  },
  somDesativado: 'Som desativado',
  fimDeJogo: 'DERROTA',
  vitoria: 'VITÓRIA!',
  // Seleção de fase
  escolhaFase: 'Escolha a fase',
  emBreve: 'Em breve',
  // rodapé do mapa de fases (v0.31.0): palavra antes de cada valor
  mapaChefe: 'Chefe:', mapaPoder: 'Poder', mapaRecorde: 'Recorde', mapaPremio: 'Prêmio', mapaFalta: 'Falta:', mapaTodas: '{n} estrelas',
  faseBloqueadaDica: 'Vença a fase anterior',
  // fase que pede um veículo e uma melhoria (campo "exige"): o que falta, nesta ordem. Com A, o mapa leva ao lugar certo (v0.57.0)
  faseFalta: { fase: 'Vença a fase {n}', veiculo: 'Compre o Netuno', melhoria: 'Compre o Kit de mergulho' },
  // Área de teste (v0.53.0)
  treinoTitulo: 'Área de Teste', treinoDano: 'Dano por segundo: {n}', treinoEntrou: 'O drone agora é seu!',
  // v0.14.0: estrelas (os critérios vêm de data/ajustes.js) e a fase bônus "Defenda a Base"
  bonusNome: 'Defenda a Base',
  bonusBloqueado: 'Defenda a Base: consiga as 3 estrelas',
  bonusNovoLiberado: 'DEFENDA A BASE LIBERADO!',
  // Resultado (v0.18.2): botão "Fase extra" com cadeado = quantas estrelas faltam; novo = selo no botão
  extraFaltam: 'Fase extra: faltam {n} estrelas',
  extraFaltaUma: 'Fase extra: falta "{criterio}"',
  extraNovo: 'NOVO!',
  bonusBaseSalva: 'A BASE AGUENTOU!',
  bonusBaseCaiu: 'A BASE CAIU!',
  bonusTanqueCaiu: 'O TANQUE CAIU!',
  bonusRecorde: 'Recorde: {n}',
  bonusLeva: 'Você leva todos os diamantes!',
  bonusInimigos: 'Inimigos destruídos: {n}',
  bonusPremioBase: 'Base salva',
  bonusBase: 'BASE',
  polvoDica: 'Drone nos tentáculos, canhão no olho!',
  tubaraoDica: 'Quando ele abrir a boca, mirem lá dentro!',   // v0.55.1: igual à voz da Aurora
  ajudaJ2Dica: 'Jogador 2, o tanque precisa de você! Aperte o botão que está pulando!',   // v0.56.0
  araraDica: 'Olhem a sombra no chão e saiam de baixo! Drone, mire nas turbinas!',   // v0.36.0
  bonusFala: 'Proteja a Base Esperança até o tempo acabar! Cada inimigo destruído vale diamantes.',
  faseBloqueadaAviso: 'Vença a fase anterior!',
  // Apagar progresso
  apagarPergunta1: 'Apagar tudo?',
  apagarDetalhe1: 'Fases, diamantes e tanques voltam ao zero.',
  apagarPergunta2: 'Tem certeza?',
  apagarDetalhe2: 'Não dá para desfazer.',
  progressoApagado: 'Progresso apagado',
  // Tela de resultado
  resultadoSemFim: 'Chegou à onda {n}',
  resultadoPontos: '{n} pontos',
  novoRecorde: 'RECORDE!',
  faseNovaLiberada: 'Nova fase: {nome}!',
  onda: 'ONDA {n}',
  ondaDeTotal: 'Onda {n} de {total}',
  ondaSemFim: 'Onda {n} (sem fim)',
  restam: 'Restam {n}',
  ondaCompleta: 'Onda {n} completa!  +{bonus}',
  viagemParada: 'PRÓXIMA PARADA',   // v0.43.0: fim da viagem pelo mapa, em cima do nome da fase
  proximaOnda: 'Próxima onda em {n}',
  prepareSe: 'Prepare-se!',
  primeiraOnda: 'Primeira onda em {n}',
  pontos: '{n} pts',
  tanque: 'TANQUE',
  drone: 'DRONE',
  // v0.54.0 (Netuno): o Jogador 2 é o copiloto
  copiloto: { drone: 'COPILOTO', droneAuto: 'COPILOTO (auto)', droneSolo: 'COPILOTO (botões J1)', nome: 'Copiloto', piloto: 'PILOTO', sozinho: 'Vazio? O copiloto atira sozinho' },
  netunoDica: ['NETUNO: VOCÊ VOA!', 'Analógico esquerdo: voar e subir.', 'O copiloto cuida da arma de baixo.'],
  netunoDicaDois: ['NETUNO: VOO EM DUPLA!', 'Jogador 1 voa e atira pela frente.', 'Jogador 2 mira a arma de baixo.'],
  netunoDicaToque: ['NETUNO: VOCÊ VOA!', 'Alavanca para cima: subir.', 'Para baixo: descer.'],
  droneAuto: 'DRONE (auto)',
  droneSolo: 'DRONE (botões J1)',   // modo solo: A/B/X do drone ficam no controle do Jogador 1
  desvirar: 'Segure {especial} para desvirar',
  desviraSozinho: 'desvira sozinho em {n}',
  telaCheia: 'Tela cheia',
  // Garagem
  garagem: 'GARAGEM',
  // Garagem nova do Tatu (v0.38.0)
  oficina: {
    pecas: 'Peças', ver: 'Ver', colocar: 'Colocar', devolver: 'Devolver', testar: 'Testar', sua: 'Sua', faltaCurto: 'Falta a anterior',
    danoSegundo: 'Dano por segundo {a} → {b}', antesDepois: '{nome} {a} → {b}', misseis: 'Mísseis a cada {a} → {b} s', poderes: 'Poderes voltam {n}% mais rápido',
    poder: 'Poder {a} → {b}', faltaAnterior: 'Falta a peça que vem antes!', trancada: 'Trancada', trancadaO: 'Compre o {nome} para liberar essa arma', trancadaA: 'Compre a {nome} para liberar essa arma',   // v0.41.0
    casa: 'Arma da casa: +{n}%', maximo: 'No máximo!', tudo: 'Tudo montado nesta parte!'
  },
  // Oficina do robô (v0.39.0): nomes das partes e das opções em data/robo.js
  oficinaRobo: { parte: 'Robô piloto', surpresa: 'Surpresa', verTanque: 'Ver no tanque', verOficina: 'Voltar à oficina', trocar: 'Trocar', outroTanque: 'Outro tanque', cor: 'Cor', gira: 'Girar', arraste: 'Arraste para girar',
    danca: 'Dançar', semFoto: 'Este aparelho só mostra o robô de sempre' },
  garagemSelecionadoAviso: '{nome} vai para a luta!',
  // v0.12.0: páginas dos drones
  garagemDroneEmUso: 'Drone {nome} vai junto!',
  garagemConfirmarDrone: 'Comprar o drone {nome}?',
  garagemDroneComprado: 'Drone {nome} comprado!',
  garagemFaltamAviso: 'Faltam {n} diamantes',
  garagemConfirmarCompra: 'Comprar o {nome}?',
  garagemComprado: '{nome} comprado!',
  garagemDevolvido: 'Peças antigas devolvidas: +{n} diamantes!',   // v0.49.0: a tela Equipar saiu
  garagemNovo: 'NOVO!',
  garagemLimite: 'Já está no limite',   // melhoria que não soma mais por causa do teto (data/garagem.js)
  garagemNivelMaximo: 'Nível máximo',
  // Aurora na garagem: a melhoria escolhida (v0.49.2)
  garagemFala: {
    custa: '{nome}: {explica} {valor}. Custa {custo} diamantes.',
    falta: '{nome}: {explica} {valor}. Custa {custo}: faltam {falta} diamantes.',
    maximo: '{nome}: {explica} Já está no máximo!',
    unica: '{nome}: {explica} Já é seu!',
    // v0.57.0 (Netuno): a peça que aparece no desenho neste nível, ou a próxima; e a compra que depende de outra
    vemPeca: ' Vem com: {peca}.', proximaPeca: ' Nível {n}: {peca}.',
    depende: '{nome}: {explica} Compre primeiro a {antes}.'
  },
  garagemDepende: 'Compre primeiro a {antes}',
  garagemJaTem: 'Já é seu!',
  garagemPoder: 'Poder {n}',
  dicaGaragemPoder: 'Melhore seu tanque na garagem!',

  // Tela de ativação dos controles (aparece quando nenhum controle chega ao jogo): 3 a 5 palavras por passo
  ativacao: {
    falaXbox: 'Vamos ligar o seu controle!',
    falaPC: 'Ligue um controle e aperte um botão!',
    view: 'Aperte View: tela cheia',
    som: 'Ativar som', somTestar: 'Testar som', somBloqueado: 'Som bloqueado — aperte de novo',
    controle: '“Usar os controles do jogo”',
    a: 'Aperte A',
    teclado: 'TECLADO', telaCheia: 'Tela cheia', clicar: 'Clicar', entrar: 'Entrar'
  },
  erroFichas: 'Erro nas fichas — veja a lista abaixo',

  // Opções: nomes curtos, abas e valores
  opcoes: {
    abas: { som: 'Som', jogo: 'Jogo', tela: 'Tela', controles: 'Botões' },
    musica: 'Música', efeitos: 'Efeitos', vozes: 'Vozes',
    testar: 'Testar som', religar: 'Religar som', saidas: { direta: 'Saída 1', folgada: 'Saída 2', elemento: 'Saída 3' },
    legendas: 'Legendas', ajudaJ2: 'Ajuda ao Jogador 2', sensibilidade: 'Sensibilidade da mira', apagar: 'Apagar progresso',
    filmes: 'Rever filmes', filmes_: { abertura: 'Abertura do jogo', 'vitoria-colosso': 'Fase 1: vitória', 'vitoria-fortaleza': 'Fase 2: vitória', 'vitoria-mamute': 'Fase 3: vitória', 'abertura-ponte': 'Fase 4: abertura', 'vitoria-polvo': 'Fase 4: vitória', 'abertura-rio': 'Fase 5: abertura', 'vitoria-arara': 'Fase 5: vitória', 'abertura-noronha': 'Fase 6: abertura', 'vitoria-tubarao': 'Fase 6: vitória' },
    qualidade: 'Qualidade', resolucao: 'Resolução', taxa: 'Quadros', desempenho: 'Medidor', medir: 'Testar desempenho',
    sim: 'SIM', nao: 'NÃO',
    valores: {
      qualidade: { auto: 'Automática', alta: 'Alta', leve: 'Leve' },
      resolucao: { auto: 'Automática', '720p': '720p', '1080p': '1080p' },
      taxa: { 60: '60', 30: '30 estável' },
      sensibilidade: { baixa: 'Baixa', media: 'Média', alta: 'Alta' }
    },
    // v0.18.2: explicação curta embaixo da linha em foco (aba Tela), por opção escolhida
    explica: {
      ajudaJ2: { true: 'O drone mira e conserta sozinho quando ele não consegue.', false: 'O drone só faz o que o Jogador 2 mandar.' },
      qualidade: {
        auto: 'O jogo escolhe a melhor para este aparelho.',
        alta: 'Mais detalhes na tela. Pode ficar lenta em aparelhos fracos.',
        leve: 'Menos efeitos, e o jogo roda mais liso.',
        altaXbox: 'Mais detalhes, mas fica lenta neste aparelho. Prefira Automática.'
      },
      resolucao: {
        auto: 'Usa a resolução da qualidade escolhida.',
        '720p': 'Imagem mais leve, para o jogo rodar liso.',
        '1080p': 'Imagem mais nítida. Usa mais memória do aparelho.'
      },
      taxa: { 60: 'Movimento mais liso.', 30: 'Movimento mais calmo e estável, bom para aparelhos lentos.' },
      sensibilidade: { baixa: 'A mira do drone gira devagar e com calma.', media: 'A mira do drone no ponto certo para a maioria.', alta: 'A mira do drone gira mais rápido.' },
      desempenho: { true: 'Mostra números de velocidade na tela, para testes.', false: 'Os números de teste ficam escondidos.' },
      medir: { menu: 'Mede sozinho por uns 4 minutos e mostra uma tabela para fotografar.', pausa: 'Encerra esta partida e mede sozinho por uns 4 minutos.' }
    }
  },
  // Qualidade Alta escolhida à mão e a partida ficou lenta (v0.22.0): uma vez por partida
  avisoLento: ['O jogo está lento neste aparelho', 'Em Opções > Tela, escolha a qualidade Automática.'],
  // Resolução 1080p com a qualidade Leve (v0.23.1): partida lenta (uma vez por partida) e volta sozinha para 720p
  avisoLento1080: ['O jogo está lento em 1080p', 'Em Opções > Tela, a resolução 720p deixa mais liso.'],
  avisoVolta720: { aberturas: 'O jogo não abriu bem em 1080p. Voltou para 720p.', imagem: 'A imagem parou em 1080p. Voltou para 720p.' },
  // Aba "Botões": o que cada botão do controle faz
  botoesJogador: {
    quem: ['Tanque no controle', 'Tanque no teclado', 'Drone no controle', 'Drone no teclado'],
    solo: 'Drone: {nome}', espere: { controle: 'Aperte o botão novo', teclado: 'Aperte a tecla nova' }, padrao: 'Voltar ao padrão',
    trocaram: '{a} e {b} trocaram!', mudou: 'Pronto: {a}', negado: 'Essa tecla já tem outro uso', voltou: 'Tudo como antes!', nada: 'Nada mudou',
    ajuda: ['Os menus continuam', 'com os botões de sempre.'], fixos: ['Andar', 'Mirar']
  },
  controles: { andar: 'Andar', mirar: 'Mirar', atirar: 'Atirar', lb: 'Poder 1', rb: 'Poder 2', especial: 'Especial', drone: 'Drone', pausa: 'Pausa', tela: 'Tela cheia' },

  // NO CELULAR, com os botões na tela (v0.40.0): entram no lugar dos textos de mesmo nome daqui de cima.
  toque: {
    aperte: 'Toque para jogar',
    especialPronto: 'ESPECIAL PRONTO!',
    especialCarregar: 'Especial: cause dano para carregar',
    dicaEspecial: ['DICA: barra dourada = ESPECIAL', 'Ela enche com o dano que tanque e drone causam.', 'Cheia? Toque no botão amarelo!'],
    droneSolo: 'DRONE', desvirar: 'Segure o especial para desvirar', droneSozinho: 'O drone voa sozinho',
    guia: { entrada: 'Você pilota o tanque e eu ajudo com o drone!', menu: 'Toque em JOGAR e vamos libertar o mapa!', garagemOficina: 'Toque em uma parte do tanque!' }
  },

  // Opções > Controles, no celular
  controlesToque: {
    andar: 'Arraste para os lados: o tanque anda', atirar: 'Toque: atira. Arraste: escolhe a mira',
    poderes: 'Poderes: segure, mire e solte', especial: 'Especial: segure, mire e solte', drone: 'Poderes do drone: só tocar', pausa: 'Pausa'
  },
  // No celular, textos das fichas que citam botões do controle: [procura (expressão), troca]
  toqueTroca: [['^LB e RB voltam', 'Os poderes voltam'], ['Os poderes LB e RB', 'Os poderes'], [' \\(LB RB( Y)?\\)', ''], ['Espera do LB', 'Espera do poder'],
    ['^LB$', 'Poder 1'], ['^RB$', 'Poder 2'], ['^A$', 'Poder 1'], ['^B$', 'Poder 2'], ['^X$', 'Poder 3']],

  // História (v0.8.0): cenas
  cenaCarregando: 'Carregando…',
  // Medidor de desempenho (v0.8.2)
  // Modo laboratório (v0.8.3): liga/desliga cada grupo de pintura durante a partida
  labTitulo: 'MODO LABORATÓRIO (a vida fica protegida)',
  labAjuda: 'Direcional ▲▼: escolher   ◀▶: mudar',
  labLigado: 'LIGADO', labDesligado: 'DESLIGADO', labResolucao: 'Resolução',
  labTudo: 'tudo ligado', labNada: 'tudo desligado', labSem: 'sem',
  labAgora: 'Agora:', labMedindo: 'Agora: medindo...', labHistorico: 'Combinações já medidas:',
  labPolvo: 'Começar no Polvo (não vale para o progresso)',
  labArara: 'Começar na Arara (não vale para o progresso)',
  labTubarao: 'Começar no Tubarão (não vale para o progresso)',
  labEscondida: 'Fase {n} (em construção)', labAbrir: '▶ abrir',   // v0.30.0: fases com "escondida" na ficha
  labGrupos: { ceu: 'Céu/fundo', meio: 'Camada do meio', objetos: 'Objetos do cenário', terreno: 'Terreno', deformacao: 'Crateras no contorno', marcas: 'Marcas e rachaduras', cacheChao: 'Chão em cache',
    veiculos: 'Veículos', chefe: 'Chefe', furia: 'Fúria (tinta e aura)', brilhos: 'Brilhos (olhos, luzes, clarões)', pecas: 'Destroços', particulas: 'Partículas',
    fumaca: 'Fumaça', projeteis: 'Projéteis', habilidadesNovas: 'Habilidades novas (chiclete, mola, guarda-chuva, tinta)', dronesNovos: 'Drones novos (mini-abelhas, carga do Olhar)', tita: 'Titã (chama do soco, propulsores)', bonus: 'Fase bônus (base e fala da Aurora)', titaPecas: 'Titã com peças IA (teste)', titaCodigo: 'Titã por código (reserva)', tanquesCodigo: 'Tanques por código (reserva)', dronesCodigo: 'Drones por código (reserva)', torresCodigo: 'Torres por código (reserva)', apoioCodigo: 'Apoio aéreo por código (reserva)', colossoAntigo: 'Chefões antigos (reserva)', efeitosAntigos: 'Efeitos antigos', sonsAntigos: 'Sons antigos (sintetizados)', chefeImagem: 'Chefe direto da imagem (como antes da v0.22)', suaveAlta: 'Suavização alta na tela (como antes da v0.22)', hud: 'HUD', vinheta: 'Vinheta de vida baixa', clima: 'Clima (neve, poeira)', tremor: 'Tremor da câmera' },
  // Teste automático de desempenho (v0.11.1, modo laboratório)
  labTeste: {
    linha: 'TESTE AUTOMÁTICO ▶ começar (~{m} min)', linhaUltimo: 'Último resultado ▶ ver', semUltimo: 'Último resultado: nenhum ainda',
    titulo: 'TESTE AUTOMÁTICO DE DESEMPENHO', montando: 'Montando a cena (fase 1, Colosso em fúria)...', aquecendo: 'Aquecendo, até a velocidade parar de mudar...',
    etapa: 'Etapa {i} de {n}', falta: 'Falta:', cancelar: 'B cancela (não mexa no controle)', cancelado: 'Teste cancelado.',
    tudo: 'Tudo ligado, no começo', tudo2: 'Tudo ligado, no meio', tudo3: 'Tudo ligado, no fim', referencia: 'REFERÊNCIA (mediana)',
    chefeImagem: 'Chefe como antes (<img>)', suaveAlta: 'Suavização alta (antes)', efeitosAntigos: 'Efeitos antigos (bolinhas)', comApoio: 'Com torres e apoio aéreo', resolucao: '{p}% ({r})',
    nada: 'Tudo desligado', crateras: 'Tudo + {n} crateras', sem: 'Sem',
    itens: { vinheta: 'vinheta de vida baixa', furia: 'fúria (tinta e aura)', brilhos: 'brilhos (olhos, luzes)',
      particulas: 'partículas', fumaca: 'fumaça', pecas: 'destroços', deformacao: 'crateras no contorno', marcas: 'marcas e rachaduras',
      cacheChao: 'cache do chão', chefe: 'chefe', hud: 'HUD', fundos: 'fundos (céu e longe)',
      objetos: 'objetos do cenário', clima: 'clima', tremor: 'tremor da câmera', projeteis: 'projéteis' },
    tabelaTitulo: 'TESTE DE DESEMPENHO', perfil: 'Perfil:', placa: 'Placa de vídeo:',
    quadroItens: 'UM ITEM DESLIGADO', quadroComparar: 'COMPARAÇÕES',
    colMediana: 'ms', colFps: 'FPS', colJs: 'JS', colDesenhos: 'desenhos', colGanho: 'ganho ms',
    aqueceu: 'aqueceu em {s} s', naoAqueceu: 'NÃO estabilizou em {s} s',
    firme: 'Tudo ligado variou {p}% entre o começo, o meio e o fim: medida firme.',
    variou: 'ATENÇÃO: tudo ligado variou {p}% entre o começo, o meio e o fim. Repita o teste.',
    part: 'partículas', pecas: 'destroços', crat: 'crateras',
    rodape: 'ms = tempo de cada quadro (mediana). Desenhos = drawImage por quadro. Ganho = quanto o tempo cai em relação à referência.   B fecha.'
  },
  medidorQuadro: 'quadro', medidorPior: 'pior', medidorTrabalho: 'JS',
  medidorAtualizacao: 'atualização', medidorDesenho: 'comandos de desenho', medidorResto: 'fora do JS (pintura, navegador, espera):',
  medidor3d: '3D', medidor3dLigado: 'ligado', medidor3dDesligado: 'desligado', medidorImagens: 'imagens', medidorTelas: 'telas', medidorPerdas: 'desenhos perdidos', medidorNenhum: 'nenhum',
  medidor3dMotivos: { padrao: 'padrão', xbox: 'navegador do Xbox', placa: 'placa de vídeo do Xbox', escolhido: 'escolhido no endereço' },
  medidorQualidade: 'qualidade', medidorEscolhida: 'escolhida', medidorAparelho: 'aparelho', medidorPlaca: 'placa de vídeo',
  // por que o "auto" escolheu o perfil (src/game/qualidade.js)
  medidorMotivos: { manual: 'escolha nas Opções', navegador: 'navegador do Xbox', placa: 'placa de vídeo do Xbox', quadros: 'quadros lentos', padrao: 'Xbox não detectado', seguro: 'modo seguro' },
  medidorRegistro: 'Pior do último minuto:', medidorHa: 'há',
  medidorParticulas: 'partículas', medidorProjeteis: 'projéteis', medidorVeiculos: 'veículos', medidorPecas: 'destroços', medidorCrateras: 'crateras', medidorChao: 'chão', medidorBlocos: 'blocos', medidorRefeitos: 'refeitos/s',
  medidorVozes: 'vozes de áudio', medidorAudio: 'áudio', medidorVolumes: 'volumes', medidorGeral: 'geral', medidorMusica: 'música', medidorEfeitos: 'efeitos', medidorFalas: 'falas', medidorPico: 'pico',
  medidorOrigem: { clique: 'clique', tecla: 'tecla', controle: 'controle', automatico: 'automático', relogio: 'refeito sozinho' },
  medidorEstado: { running: 'ligado', suspended: 'suspenso', interrupted: 'interrompido', closed: 'fechado', 'nao-criado': 'não criado', 'sem-suporte': 'sem suporte' }, medidorMomento: 'agora', medidorCena: 'cena',
  medidorApresentacao: 'apresentação', medidorOnda: 'onda', medidorFuria: '(fúria)', medidorAeronave: 'aeronave',
  chefaoCartao: 'CHEFÃO'
};
