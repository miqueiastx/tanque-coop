# Steel Fauna: o que falta fazer

Atualizado em 23/12/2026. Versão no ar: **0.20.0**.

Esta é a lista simples, para acompanhar. Os detalhes técnicos ficam em `docs/BACKLOG.md`.

**Regras**
- Uma etapa só começa quando a anterior termina.
- Ideia nova entra em "Ideias guardadas", não no meio da etapa atual.
- Personagem novo só depois de refazer os antigos.
- Ao fim de cada versão, o Claude Code atualiza este arquivo.

---

## Agora

- [x] **1. Versões 0.19.0 e 0.19.1**: Abelha pintada, base em cinco estágios com barra de vida, 7 sons novos, inimigos em fila
- [ ] **2. Teste no Xbox** (Miquéias): abertura sem tela preta, foto da tabela de desempenho, foto do diagnóstico
- [ ] **3. Desempenho no Xbox**: decidir pela tabela. Último número: 17 FPS na luta do Colosso. Opções: otimizar o desenho, trocar para WebGL ou testar o instalável

## Depois, nesta ordem

- [x] **4. Tanques inimigos**: Rinoceronte e Besouro refeitos no ângulo certo (0.20.0; falta ver na TV)
- [ ] **5. Drones**: refazer Coruja e Beija-flor (imagens geradas; falta o código das asas e das chamas da Coruja; versão 0.21.0)
- [ ] **6. Torres e apoio aéreo**: refazer as duas torres, o helicóptero, o bombardeiro e os jatos
- [ ] **7. Chefões**: refazer Colosso e Mamute de lado
- [ ] **8. Inimigos novos**: Formiga e Libélula
- [ ] **9. Fase 4**: Terceira Ponte, com o Polvo-robô
- [ ] **10. Fase 5**: Rio de Janeiro, sem o Cristo

Em paralelo, quando der: **escolher os sons que faltam**.

---

## Personagens: quem já foi refeito

| Personagem | Situação hoje | Imagens | No jogo |
|---|---|---|---|
| Titã | Pintado, de lado | [x] | [x] |
| Tatu | Pintado, de lado | [x] | [x] |
| Jabuti | Pintado, de lado | [x] | [x] |
| Lebre | Pintada, de lado | [x] | [x] |
| Abelha | Pintada | [x] | [x] |
| Rinoceronte (tanque inimigo) | Pintado, de lado | [x] | [x] |
| Besouro (inimigo leve) | Pintado, de lado | [x] | [x] |
| **Coruja** | Desenho por código; imagens novas geradas | [x] | [ ] |
| **Beija-flor** | Desenho por código; imagens novas geradas | [x] | [ ] |
| **Torre Canhão** | Desenho por código | [ ] | [ ] |
| **Torre Metralhadora** | Desenho por código | [ ] | [ ] |
| **Helicóptero** (apoio) | Desenho por código; a referência está um pouco virada | [ ] | [ ] |
| **Bombardeiro** (apoio) | Desenho por código | [ ] | [ ] |
| **Jatos** (apoio) | Desenho por código | [ ] | [ ] |
| **Colosso** (chefão 1) | Por imagem, mas virado: aparece a frente das esteiras | [ ] | [ ] |
| **Mamute** (chefão 3) | Por imagem, mas virado: aparece a frente das esteiras | [ ] | [ ] |
| Fortaleza (chefão 2) | Por imagem; é um prédio parado, pode ficar como está | [x] | [x] |

**Personagens novos, só depois:** Formiga, Libélula, Gafanhoto, Marimbondo, Polvo-robô.

---

## Cenários

- [x] Campos
- [x] Cânion (falta suavizar uma emenda no fundo)
- [x] Neve
- [x] Base Esperança: cinco estágios no jogo
- [ ] Terceira Ponte: fundo, convento, ponte, objetos, barcos
- [ ] Rio de Janeiro

## Sons

- [x] 37 sons e músicas no jogo
- [ ] Escolher, nesta ordem: motor, esteira, rotor e hélices; impactos; diamante e estrelas; vinhetas; habilidades do tanque; habilidades do drone; apoio aéreo; cenário; avisos; chefão
- [ ] Ouvir no jogo e acertar os volumes
- [ ] Dar uma voz própria a cada personagem nas falas

## Testes no Xbox (nada foi visto na TV desde a 0.11)

- [ ] Abre 5 vezes seguidas sem tela preta
- [ ] Tabela do teste automático de desempenho
- [ ] Luta do chefão com o som novo
- [ ] Tanques pintados: dá para reconhecer cada um?
- [ ] Garagem, melhorias e EQUIPAR só com o controle
- [ ] Estrelas, diamantes e Defenda a Base com o Isaque
- [ ] O progresso continua salvo depois de fechar o Edge

## Defeitos conhecidos

- [x] Inimigos embolados, um em cima do outro (0.19.1)
- [ ] Torre e cano entram no chão com o tanque de cabeça para baixo
- [ ] Tanque pode capotar ao inverter a direção em velocidade máxima
- [ ] Tanque empina ao arrancar em rampa muito íngreme
- [ ] Mísseis do helicóptero sem alvo explodem no chão
- [ ] Veículos atravessam as torres
- [x] Presas do Mamute não levam tiro (0.19.1)
- [x] Aviso de "ONDA" pisca antes do chefão (0.19.1)
- [x] Tranco quando aparecia o primeiro inimigo na Defenda a Base (0.20.0; medido no PC)
- [ ] Torrinhas da Fortaleza apontam só para a direita (é a pintura; fazer junto com os chefões)
- [ ] Jogar sozinho é mais difícil que em dupla

## Antes de vender

- [ ] Repositório privado e página pública fora do ar
- [ ] Reler os termos do Google na hora de vender. Lido em 22/12/2026: o Google não reivindica a propriedade do que é gerado; quem usa responde pelo uso
- [ ] Declarar o uso de IA na Steam: imagens e vozes entram como conteúdo "pré-gerado", e o aviso aparece na página da loja
- [ ] Revisar as licenças dos sons (`docs/LICENCAS-AUDIO.md`)
- [ ] Versão instalável para PC
- [ ] Esconder do público o laboratório e a chave que liga e desliga a Aurora
- [ ] Consultar um advogado se quiser usar o Cristo Redentor

## Ideias guardadas

- Gafanhoto (robô saltador) e Marimbondo (helicóptero pesado)
- Espantalho (equipamento)
- Melhorar o Titã: falta o Miquéias dizer o que mudaria
- Mapa de fases como mapa do Brasil a recuperar
- Versão instalável no Xbox
