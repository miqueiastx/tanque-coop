// ============================================================================
// QUALIDADE E DESEMPENHO (v0.8.2) — medidor na tela e perfis de qualidade.
// ----------------------------------------------------------------------------
// MEDIDOR: Opções > "Mostrar desempenho" (ou segure LB e depois View por
// 2 segundos; no teclado, F8). Mostra FPS, tempo de quadro (média e pior dos
// últimos 2 s), trabalho do jogo por quadro, partículas, projéteis, veículos,
// vozes de áudio e o que está acontecendo. Também guarda o PIOR quadro do
// último minuto e o que acontecia nele (para fotografar a TV).
// ============================================================================
export default {
  medidor: {
    janela: 2,            // segundos da média e do "pior" na primeira linha
    registro: 60,         // segundos do registro do pior quadro
    x: 24, y: 250,        // canto de cima/esquerda da caixa (tela 1920x1080)
    tamanho: 30,          // tamanho do texto (legível na TV)
    largura: 640,
    fundo: 'rgba(0,0,0,0.62)',
    cor: '#ffffff',
    corBom: '#7cff7c',    // tempo de quadro até "bom" ms
    corMedio: '#ffd54f',  // até "medio" ms
    corRuim: '#ff6e6e',   // acima
    bom: 17.5, medio: 34,
    // Atalho para ligar/desligar: segurar estes botões juntos por "segundos"
    // (4 = LB, 8 = View; aperte LB primeiro, para o View não trocar a tela cheia).
    atalho: { botoes: [4, 8], segundos: 2, tecla: 'F8' }
  },

  // PERFIS DE QUALIDADE. Opções > "Qualidade": Automática / Alta / Leve.
  // "Automática" escolhe "leve" quando o navegador se identifica como Xbox
  // (userAgent com a palavra abaixo) e "alta" no resto. Trocar a qualidade
  // reinicia o jogo (a resolução interna só muda ao abrir).
  // Cada perfil SOBREPÕE valores de outras fichas:
  //   ajustes -> data/ajustes.js     audio -> data/audio/volumes.js
  auto: { xbox: 'Xbox', padrao: 'alta' },
  perfis: {
    // PC: exatamente como o jogo já era (nada sobreposto).
    alta: { ajustes: {}, audio: {} },
    // Xbox (v0.8.2): medido com a CPU 4x e 6x mais lenta (relatório da v0.8.2).
    leve: {
      ajustes: {
        // Desenha em 1280x720 e estica para a tela: 2,25x menos pixels para a placa de vídeo.
        escalaRender: 2 / 3,
        fisica: {
          // Com quadros lentos o jogo NÃO tenta recuperar com 3-4 passos de física por
          // quadro (isso deixava o quadro seguinte ainda mais lento: a "lentidão do chefe").
          maxPassosPorQuadro: 2,
          iteracoesVelocidade: 6, iteracoesPosicao: 2
        },
        limites: { particulas: 120, aneis: 8 },
        graficos: {
          densidadeParticulas: 0.5,   // fração das partículas de cada explosão
          fumaca: 0.5,                // fração da fumaça dos escapamentos
          furiaTinta: false,          // fúria do chefe só com a aura (sem a 2ª passada vermelha)
          hudTopoCada: 3              // barras e botões do topo: redesenhados a cada 3 quadros
        }
      },
      audio: { maxVozes: 14, maxVozesMusica: 12 }
    }
  },

  // Opções novas e seus valores padrão.
  padroes: {
    desempenho: false,    // medidor desligado
    qualidade: 'auto'     // 'auto' | 'alta' | 'leve'
  }
};
