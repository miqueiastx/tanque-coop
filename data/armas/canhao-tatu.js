// ============================================================================
// FICHA DE ARMA — canhão do Tatu (tanque do Jogador 1)
// ----------------------------------------------------------------------------
// Todo projétil é balístico (cai com a gravidade) e explode ao tocar o chão
// ou um veículo inimigo. Distâncias em metros, tempos em segundos.
// ============================================================================
export default {
  id: 'canhao-tatu',
  nome: 'Canhão do Tatu',
  loja: { nome: 'Canhão', preco: 0, origem: 'tatu', desenho: 'canhao',   // cartão na garagem (v0.38.0): docs/COMO-PERSONALIZAR.md
    explica: 'Uma bala grande que explode. Bom para tudo!',
    pecas: ['Colar de aço', 'Freio de boca duplo', 'Aletas de resfriamento', 'Anéis de latão', 'Boca incandescente'] },
  // Sons (ids de data/audio/efeitos.js). Apague uma linha para deixar silencioso.
  sons: { tiro: 'canhao_pesado', explosao: 'explosao' },

  velocidade: 30,          // velocidade de saída do projétil (m/s)
  gravidadeMult: 1,        // 1 = gravidade normal do mapa; 0.3 = cai bem menos
  intervaloTiro: 0.75,     // segundos entre um tiro e outro (segurar o gatilho repete)
  dispersao: 0,            // erro aleatório de cada tiro, em graus
  recuo: 4,                // empurrão para trás no veículo que atira
  tempoVida: 6,            // segundos até o projétil sumir se não acertar nada

  dano: 40,                // dano no centro da explosão (cai até a borda do raio)
  raioExplosao: 2.6,       // alcance da explosão em metros
  cratera: { raio: 1.4, profundidade: 0.22 },   // buraco no chão (metros)
  impulso: 16,             // empurrão físico da explosão nos veículos

  // Aparência do projétil.
  projetil: { raio: 0.18, cor: '#2b2b2b', corRastro: '#ffe9a8' },

  // Explosão ao acertar.
  explosao: {
    particulas: 22,                                   // quantidade de fagulhas
    cores: ['#ffe066', '#ff9f43', '#ff5e3a', '#6b6b6b'],
    tamanho: 0.3,                                     // tamanho das fagulhas
    tremor: 0.35,                                     // tremor de câmera (0 a 1)
    vibracao: 0.5                                     // vibração do controle (0 a 1)
  },

  // Durante o TURBO do drone: cada aperto do gatilho sai em rajada.
  //   rajada = tiros por aperto; intervalo = segundos entre os tiros da rajada;
  //   multiplicadorDano = dano de cada tiro da rajada (0.7 = 70% do normal).
  turbo: { rajada: 3, intervalo: 0.12, multiplicadorDano: 0.7 },

  // Clarão na boca do cano ao atirar.
  disparo: { particulas: 6, estrela: 0.7, cor: '#ffd27a', vibracao: 0.35 }
};
