# ============================================================================
# CANDIDATOS — para cada evento de som do jogo, de 3 a 5 sons das bibliotecas
# profissionais (fora do git, em sons/bibliotecas/). Escolhidos SEM OUVIR, pelo
# nome do arquivo, pela categoria e pelas medidas do índice
# (sons/indice-bibliotecas.tsv: duração, loudness, pico, graves/agudos, regiões).
# Quem decide de ouvido é você, na página ferramentas/escuta.html.
#
# Como ler um candidato:
#   K('sci-fi', 'explosionCrunch_000')   Kenney: pacote (impact, interface, sci-fi, ui) + nome
#   S('Booms_Vol2_011', t=(0.2, 1.4))    Sonniss: um pedaço do nome que só esse arquivo tem
#   M('vitoria/alex-morgan-...mp3')      música (Pixabay), pasta do momento + arquivo
# Opções (todas opcionais):
#   r=2            usa a 3ª região com som do arquivo (r=0 é a primeira; veja o índice)
#   t=(ini, fim)   usa esse trecho, em segundos
#   pico=(a, d)    acha o ponto mais forte do trecho e pega "a" s antes e "d" s depois
#   vel=1.2        toca 20% mais rápido (mais agudo e curto); 0.8 = mais grave e longo
#   reverso=True   de trás para frente (um som que cai vira um que sobe)
#   max=0.8        duração máxima (s), com fade de saída
#   mais=[...]     camadas misturadas por cima: dict(f=..., ganho=dB, atraso=s, + opções)
#   alvo=-18       loudness (LUFS) deste candidato, se for diferente da categoria
#   curta=7        (música) versão curta terminando perto de 7 s
#   nota='...'     por que entrou (aparece na página)
# Loudness: cada categoria tem um alvo (interface baixinha, explosão forte); nenhum
# candidato passa de -1 dBFS de pico (se passaria, fica mais baixo e a página avisa).
# ============================================================================


def K(pacote, nome, **o):
    return dict(f='K:%s/%s' % (pacote, nome), **o)


def S(nome, **o):
    return dict(f='S:' + nome, **o)


def M(caminho, **o):
    return dict(f='musica/' + caminho, **o)


# alvo = LUFS; limitador = até quantos dB dos picos podem ser cortados para chegar no alvo
#   (sons de batida têm pico alto e pouca loudness); max = duração máxima (s); contexto = como "Em contexto" toca na página:
#   vezes, intervalo (s), tom (± semitons), volume (± dB)
CATEGORIAS = {
    'tiros':       {'nome': 'Tiros', 'alvo': -18, 'limitador': 6, 'max': 0.9, 'contexto': {'vezes': 3, 'intervalo': 0.32, 'tom': 2, 'volume': 1.5}},
    'misseis':     {'nome': 'Mísseis e foguetes', 'alvo': -19, 'limitador': 6, 'max': 1.4, 'contexto': {'vezes': 3, 'intervalo': 0.25, 'tom': 2, 'volume': 1.5}},
    'explosoes':   {'nome': 'Explosões', 'alvo': -15, 'limitador': 8, 'max': 2.5, 'contexto': {'vezes': 2, 'intervalo': 0.7, 'tom': 1.5, 'volume': 1.5}},
    'impactos':    {'nome': 'Impactos e baques', 'alvo': -20, 'limitador': 8, 'max': 0.8, 'contexto': {'vezes': 3, 'intervalo': 0.3, 'tom': 2, 'volume': 1.5}},
    'habilidades': {'nome': 'Habilidades do tanque', 'alvo': -19, 'limitador': 6, 'max': 1.8, 'contexto': {'vezes': 2, 'intervalo': 1.0, 'tom': 1, 'volume': 1}},
    'drone':       {'nome': 'Habilidades do drone', 'alvo': -20, 'limitador': 6, 'max': 1.6, 'contexto': {'vezes': 2, 'intervalo': 0.9, 'tom': 1, 'volume': 1}},
    'continuos':   {'nome': 'Sons contínuos (laço)', 'alvo': -24, 'max': 3.0, 'laco': True, 'kbps': 96, 'contexto': {'continuo': True}},
    'veiculos':    {'nome': 'Apoio aéreo e passagens', 'alvo': -19, 'limitador': 6, 'max': 3.0, 'contexto': {'vezes': 1, 'intervalo': 0, 'tom': 1, 'volume': 1}},
    'cenario':     {'nome': 'Cenário quebrando', 'alvo': -19, 'limitador': 8, 'max': 1.8, 'contexto': {'vezes': 3, 'intervalo': 0.45, 'tom': 2, 'volume': 1.5}},
    'coleta':      {'nome': 'Diamantes e resultado', 'alvo': -21, 'limitador': 4, 'max': 1.0, 'contexto': {'vezes': 3, 'intervalo': 0.22, 'tom': 1, 'volume': 1}},
    'interface':   {'nome': 'Interface (menus)', 'alvo': -24, 'limitador': 3, 'max': 0.6, 'contexto': {'vezes': 5, 'intervalo': 0.16, 'tom': 0.5, 'volume': 1}},
    'avisos':      {'nome': 'Avisos', 'alvo': -18, 'limitador': 5, 'max': 2.0, 'contexto': {'vezes': 1, 'intervalo': 0, 'tom': 0.5, 'volume': 1}},
    'chefe':       {'nome': 'Chefão', 'alvo': -16, 'limitador': 6, 'max': 4.0, 'contexto': {'vezes': 1, 'intervalo': 0, 'tom': 0.5, 'volume': 1}},
    'jingles':     {'nome': 'Vinhetas (começo, vitória, derrota)', 'alvo': -17, 'limitador': 4, 'max': 4.5, 'kbps': 128, 'contexto': {'vezes': 1, 'intervalo': 0, 'tom': 0, 'volume': 0}},
    'musica':      {'nome': 'Música', 'alvo': -18, 'kbps': 112, 'contexto': {'musica': True}},
}

ARMAS = 'data/armas/'
ATIVOS_T = 'data/equipamentos/tanque-ativos.js'
ATIVOS_D = 'data/equipamentos/drone-ativos.js'
VOL = 'data/audio/volumes.js (sonsInterface)'


def E(id, nome, categoria, onde, atual, candidatos, **extra):
    """Um evento. atual: id do efeito sintetizado de hoje ('continuo:id', 'musica:faixa:nivel' ou None = mudo hoje)."""
    d = dict(id=id, nome=nome, categoria=categoria, onde=onde, atual=atual, candidatos=candidatos)
    d.update(extra)
    return d


BOOM1, BOOM2, BOOM3 = 'Booms_Vol2_011', 'Booms_Vol2_214', 'Booms_Vol2_075'
BLAST = 'AEROJet_Blast Off Clean'
ENCOUNTER = 'Unidentified Encounter'
WHOOSH = 'Wind, Rush, Whoosh, Long x5'
GEOFON = 'Metal Hit Thud Thump Low Ring Geofon'
LATCH = 'Click Deep Mechanism Latch'
CRACKER = 'CrackerPull_WithBang'
SPRING = 'Spring Wire Impact Flick'
BELLS = 'Magic Christmas Bells'
ARC_UP = 'ArcPowerUpDesign04'
PUNCH = '4 x Punch, Body'
QUAD = 'Quadcopter, Toy, Flying Sustained'
WATER = 'Water, Liquid Impact, Bubble'
SPLAT = 'Hit Blood Spill Splat'
BOOKS = 'Pile Of Antique Books Falling Over'
FAN = 'lnplusmusic-fanfare'
WIN = 'tatamusic-winner'
VIC = 'alex-morgan-victory'

EVENTOS = [
    # ------------------------------------------------------------ TIROS
    E('canhao_pesado', 'Tiro do canhão do Tatu', 'tiros', ARMAS + 'canhao-tatu.js', 'canhao_pesado', [
        K('sci-fi', 'lowFrequency_explosion_001', max=0.8, nota='estouro grave curto'),
        S(BOOM1, t=(0.2, 1.3), max=0.9, nota='começo de um "boom" de trailer'),
        S(BOOM2, t=(0.2, 1.3), max=0.9),
        K('sci-fi', 'explosionCrunch_000', max=0.8),
        K('impact', 'impactPunch_heavy_000', vel=0.8, nota='soco pesado mais grave (canhão de brinquedo)')]),
    E('canhao_inimigo', 'Tiro dos tanques inimigos e das torres', 'tiros', ARMAS + 'canhao-inimigo.js, canhao-torre.js', 'canhao_inimigo', [
        K('sci-fi', 'explosionCrunch_001', max=0.6, vel=1.1),
        K('sci-fi', 'lowFrequency_explosion_000', max=0.6, vel=1.15),
        S(BOOM3, t=(0.2, 1.0), max=0.7),
        K('impact', 'impactPunch_heavy_002', vel=0.9)], alvo=-20),
    E('canhao_jabuti', 'Tiro do canhão pesado do Jabuti', 'tiros', ARMAS + 'canhao-jabuti.js', 'canhao_jabuti', [
        S(BOOM1, t=(0.2, 1.8), vel=0.9, max=1.3),
        S(BOOM2, t=(0.2, 1.8), vel=0.85, max=1.3),
        K('sci-fi', 'lowFrequency_explosion_000', vel=0.85, max=1.2),
        S(GEOFON, max=1.2, nota='baque metálico grave')]),
    E('metralhadora_leve', 'Metralhadora do Beija-flor e da torre', 'tiros', ARMAS + 'metralhadora-beija-flor.js, metralhadora-torre.js', 'metralhadora_leve', [
        K('sci-fi', 'laserSmall_000', max=0.25),
        K('impact', 'impactSoft_medium_000', vel=1.3),
        S(CRACKER, vel=1.3, max=0.25, nota='estalo de bombinha'),
        K('impact', 'impactGeneric_light_000', vel=1.2)],
        alvo=-22, contexto={'vezes': 8, 'intervalo': 0.23, 'tom': 1.5, 'volume': 1.5}),
    E('metralhadora_dupla', 'Metralhadora dupla da Lebre', 'tiros', ARMAS + 'metralhadora-dupla.js', 'metralhadora_dupla', [
        K('sci-fi', 'laserSmall_001', max=0.25),
        K('sci-fi', 'laserRetro_000', max=0.25),
        S(CRACKER, vel=1.1, max=0.3),
        K('impact', 'impactTin_medium_000'),
        K('impact', 'impactPunch_medium_000', vel=1.4, max=0.2)],
        alvo=-21, contexto={'vezes': 8, 'intervalo': 0.2, 'tom': 1.5, 'volume': 1.5}),
    E('luneta_tiro', 'Canhão-luneta da Coruja', 'tiros', ARMAS + 'luneta-coruja.js', 'luneta_tiro', [
        K('sci-fi', 'laserLarge_000', max=0.6),
        K('sci-fi', 'laserRetro_003', max=0.4),
        K('impact', 'impactBell_heavy_004', nota='"tum" com brilho de sino'),
        S('Concrete_MetalPipe02', nota='cano de metal: "pim" seco')]),
    E('abelha_tiro', 'Bico da Abelha (gotinha)', 'tiros', ARMAS + 'ferrao-abelha.js', 'abelha_tiro', [
        K('interface', 'drop_001'), K('interface', 'drop_002'), K('interface', 'pluck_001'),
        S(WATER, vel=1.6, max=0.35)], alvo=-22),
    E('tiro_jato', 'Canhão dos caças (Lebre)', 'tiros', ARMAS + 'tiro-jato.js', 'tiro_jato', [
        K('sci-fi', 'laserSmall_002', max=0.25),
        K('impact', 'impactMetal_light_000', vel=1.3, max=0.25),
        S(CRACKER, vel=1.4, max=0.25),
        K('sci-fi', 'laserRetro_001', max=0.25)], alvo=-21, contexto={'vezes': 6, 'intervalo': 0.09, 'tom': 1.5, 'volume': 1.5}),
    E('chefe_rajada', 'Tiro do canhão do chefão', 'tiros', ARMAS + 'canhao-colosso.js, canhao-fortaleza.js, canhao-mamute.js', 'chefe_rajada', [
        S(BOOM1, t=(0.2, 2.0), vel=0.8, max=1.5),
        S(BOOM3, t=(0.2, 1.8), max=1.4),
        K('sci-fi', 'lowFrequency_explosion_000', vel=0.75, max=1.3),
        S(GEOFON, vel=0.9, max=1.4),
        S("Wooden Hit, Dark, Heavy Hit", r=0, max=1.5)], alvo=-17),
    E('bomba_lancamento', 'Bomba/morteiro saindo do canhão do chefão ("fum")', 'tiros', ARMAS + 'bomba-colosso.js, bomba-mamute.js, morteiro-fortaleza.js', 'bomba_lancamento', [
        K('impact', 'impactSoft_heavy_000', vel=0.7),
        S('CaseDown_Concrete12', vel=0.8),
        K('sci-fi', 'lowFrequency_explosion_001', vel=0.7, max=0.7),
        K('impact', 'impactPunch_heavy_001', vel=0.7)]),

    # ------------------------------------------------------------ MÍSSEIS
    E('missil_lancamento', 'Míssil saindo (Tatu LB, salva do Titã)', 'misseis', ATIVOS_T + ', ' + ARMAS + 'missil-tita.js', 'missil_lancamento', [
        S(BLAST, t=(0.1, 1.7), max=1.4),
        K('sci-fi', 'thrusterFire_000', max=1.2, nota='chama de propulsor'),
        S(WHOOSH, max=0.9),
        S('Metal, Slow Whoosh, Rattle', max=1.0),
        S('Sword Slice Special Move Layered Swish', max=1.2)]),
    E('missil_voo', 'Míssil voando (Tatu, salva e chuva do Titã)', 'misseis', ARMAS + 'missil-tatu.js, missil-tita.js, missil-chuva-tita.js', 'missil_voo', [
        K('sci-fi', 'thrusterFire_001', max=1.1, fadeCorte=0.6),
        S(BLAST, t=(1.0, 2.5), max=1.2, fadeCorte=0.6),
        S('Wind Whipping Constricted Flow', t=(0, 1.3), max=1.2, fadeCorte=0.6),
        K('sci-fi', 'spaceEngineSmall_000', max=1.0, fadeCorte=0.5)], alvo=-21),
    E('missil_drone', 'Mísseis pequenos do drone ("fiu")', 'misseis', ARMAS + 'missil-beija-flor.js', 'missil_drone', [
        S(WHOOSH, vel=1.4, max=0.5),
        K('sci-fi', 'thrusterFire_002', vel=1.3, max=0.5),
        K('sci-fi', 'laserSmall_004', max=0.4),
        S('VelcroRip29', vel=0.8)], alvo=-21),
    E('missil_helicoptero', 'Mísseis do helicóptero ("fssh")', 'misseis', ARMAS + 'missil-helicoptero.js', 'missil_helicoptero', [
        K('sci-fi', 'thrusterFire_003', vel=1.2, max=0.6),
        S(BLAST, t=(0.1, 1.0), vel=1.2, max=0.7),
        S('Spray Bottle, Spray 1', nota='borrifador: "pssh" curto'),
        S('VelcroRip29')]),
    E('foguetes_leque', 'Leque de foguetes da Lebre', 'misseis', ARMAS + 'foguete-lebre.js', 'foguetes_leque', [
        S(BLAST, t=(0.1, 1.6), vel=1.15, max=1.3),
        K('sci-fi', 'thrusterFire_004', max=1.0),
        S('Sword Slice Special Move Layered Swish', max=1.2),
        S('Metal, Slow Whoosh, Rattle', max=1.1)]),
    E('chuva_misseis', 'Chuva de Mísseis do Titã (alarme + salva)', 'misseis', 'data/veiculos/tita.js (especial Y)', 'chuva_misseis', [
        S('Alarms_Vol2_QuarterNotes_013', t=(0, 2.2), max=2.2),
        S('Alarms_Vol2_HalfNotes_003', t=(0, 2.4), max=2.4),
        S('Alarms_Vol2_WholeNotes_011', r=0, max=2.4),
        S(BLAST, t=(0.1, 2.2), max=2.0, nota='só a salva saindo')], max=2.4, alvo=-17),

    # ------------------------------------------------------------ EXPLOSÕES
    E('impacto_bala', 'Bala acertando (estalinho)', 'explosoes', ARMAS + 'metralhadoras, ferrão, luneta, tiro-jato', 'impacto_bala', [
        K('impact', 'impactGeneric_light_001'),
        K('impact', 'impactMetal_light_001', max=0.25),
        K('impact', 'impactSoft_medium_001'),
        S(SPLAT, vel=1.2),
        K('impact', 'impactTin_medium_001')], alvo=-22, max=0.4, contexto={'vezes': 5, 'intervalo': 0.14, 'tom': 2, 'volume': 1.5}),
    E('explosao', 'Projétil explodindo (canhões, mísseis, bombas)', 'explosoes', 'src/game/partida.js:1266 (armas: sons.explosao)', 'explosao', [
        K('sci-fi', 'explosionCrunch_002'),
        K('sci-fi', 'explosionCrunch_003'),
        K('sci-fi', 'lowFrequency_explosion_000'),
        S(BOOM2, t=(0.2, 2.2), vel=1.1, max=1.8),
        S('Fireworks_powerful explosions', r=0, rabo=0.8, nota='estouro de fogos (um só)')], alvo=-16, max=1.8),
    E('impacto_missil', 'Míssil pequeno explodindo (drone, Olhar)', 'explosoes', ARMAS + 'missil-beija-flor.js, olhar-coruja.js', 'impacto_missil', [
        K('sci-fi', 'explosionCrunch_000', vel=1.2),
        K('sci-fi', 'explosionCrunch_004', vel=1.2, max=1.0),
        S('Fireworks_powerful explosions', r=1, max=0.9),
        K('impact', 'impactPunch_heavy_003')], alvo=-18, max=1.0),
    E('explosao_inimigo', 'Inimigo ou torre destruídos (maior, com lata amassando)', 'explosoes', 'data/veiculos/besouro.js, rinoceronte.js, torres', 'explosao_inimigo', [
        S(BOOM1, t=(0.2, 2.7), max=2.3, mais=[dict(f='K:impact/impactMetal_heavy_001', ganho=-4, atraso=0.03)], nota='boom + lata'),
        S(BOOM2, t=(0.2, 2.5), max=2.2),
        K('sci-fi', 'explosionCrunch_003', mais=[dict(f='K:impact/impactPlate_heavy_001', ganho=-5, atraso=0.02)]),
        K('sci-fi', 'lowFrequency_explosion_000', mais=[dict(f='K:impact/impactMetal_heavy_003', ganho=-4)])]),
    E('explosao_jogador', 'Tanque do jogador destruído (a mais grave)', 'explosoes', 'data/veiculos/tatu.js, jabuti.js, lebre.js, tita.js', 'explosao_jogador', [
        S(BOOM1, t=(0.2, 3.4), vel=0.9, max=3.0),
        S(BOOM3, t=(0.2, 3.0), max=2.8),
        S('Bass Drop & Downer Slow 10', max=3.0, nota='tom descendo dramático'),
        K('sci-fi', 'lowFrequency_explosion_000', vel=0.8, max=2.0, mais=[dict(f='K:impact/impactMetal_heavy_000', ganho=-3, vel=0.8)])], max=3.0, alvo=-15),
    E('explosao_gigante', 'Bomba do chefão (estrondo longo)', 'explosoes', ARMAS + 'bomba-colosso.js, bomba-mamute.js, morteiro-fortaleza.js', 'explosao_gigante', [
        S(BOOM1, max=4.0),
        S(BOOM2, max=4.0),
        S('Fireworks_powerful explosions', r=2, max=3.5, nota='vários estouros seguidos'),
        S('Texas Rain Thunder Initial Crash', r=1, max=4.0, nota='trovão: estalo + ronco'),
        S('Interior Thunder Rumble', max=4.0)], max=4.0, alvo=-14),
    E('mina_explosao', 'Mina do Jabuti explodindo (baque seco com terra)', 'explosoes', ARMAS + 'mina-jabuti.js', 'mina_explosao', [
        K('sci-fi', 'lowFrequency_explosion_001'),
        K('sci-fi', 'explosionCrunch_001', vel=0.9),
        S(BOOM3, t=(0.2, 1.7), max=1.5),
        S('ice, block of ice crushed, heavy', vel=0.7, max=1.5, nota='esmagado grave, parece terra')], max=1.6),
    # v0.27.0: enquanto não houver escolha, o jogo toca o arquivo da mina (arquivoDe em data/audio/efeitos.js)
    E('formiga_explode', 'Formiga-bomba explodindo', 'explosoes', ARMAS + 'bomba-formiga.js', 'formiga_explode', [
        K('sci-fi', 'explosionCrunch_002'),
        K('sci-fi', 'lowFrequency_explosion_001'),
        K('sci-fi', 'explosionCrunch_004')], max=1.6),

    # ------------------------------------------------------------ IMPACTOS
    E('impacto_tanque', 'Tanque do jogador levando dano ("clang")', 'impactos', 'data/veiculos/*.js (sons.dano)', 'impacto_tanque', [
        K('impact', 'impactMetal_heavy_000'),
        K('impact', 'impactMetal_heavy_003'),
        K('impact', 'impactPlate_heavy_000'),
        S('Concrete_MetalPipe02'),
        S(GEOFON, max=0.8)]),
    E('investida_impacto', 'Investida do Jabuti batendo num inimigo', 'impactos', ATIVOS_T, 'investida_impacto', [
        K('impact', 'impactPlate_heavy_002'),
        K('impact', 'impactMetal_heavy_002'),
        S(PUNCH, r=0),
        S(GEOFON, max=1.0)], alvo=-18),
    E('soco_impacto', 'Punho do Titã acertando (tiro básico e Soco-Foguete)', 'impactos', ARMAS + 'punho-tita.js, ' + ATIVOS_T, 'soco_impacto', [
        S(PUNCH, r=1), S(PUNCH, r=3),
        K('impact', 'impactPunch_heavy_004'),
        K('impact', 'impactPlate_heavy_004'),
        S(GEOFON, vel=1.1, max=0.9)], alvo=-18),
    E('mola_queda', 'Tanque caindo da Mola Maluca', 'impactos', ATIVOS_T, 'mola_queda', [
        K('impact', 'impactSoft_heavy_001'),
        S('CaseDown_Concrete12'),
        S(BOOM3, t=(0.2, 0.9), max=0.8),
        S(BOOKS, r=0, vel=0.8)]),
    E('pulo_queda', 'Aterrissagem do Titã (baque pesado)', 'impactos', ATIVOS_T, 'pulo_queda', [
        S(GEOFON, max=1.0),
        K('impact', 'impactSoft_heavy_002', vel=0.7),
        S(BOOM3, t=(0.2, 1.0), max=0.9),
        S(PUNCH, r=2, vel=0.7)], alvo=-18),
    E('passos_tita', 'Passos do Robô Titã (um por pé que toca o chão)', 'impactos', 'data/veiculos/tita.js (sons.passos)', 'passos_tita', [
        K('impact', 'footstep_concrete_000', vel=0.6),
        K('impact', 'footstep_concrete_003', vel=0.6),
        S('Tower Deploy Hitech Robot Motor', max=0.7, nota='servo de robô + baque'),
        S(GEOFON, vel=1.3, max=0.4),
        K('impact', 'impactMetal_medium_000', vel=0.6)], alvo=-24, contexto={'vezes': 4, 'intervalo': 0.45, 'tom': 1.5, 'volume': 1.5}),

    # ------------------------------------------------------------ HABILIDADES DO TANQUE
    E('mina_soltar', 'Mina caindo atrás do Jabuti ("clonc")', 'habilidades', ATIVOS_T, 'mina_soltar', [
        S(LATCH),
        K('impact', 'impactMetal_medium_000'),
        S('Case_Closed06'),
        K('impact', 'impactPlate_medium_002'),
        S('Mechanism Counting Machine Interact')], max=0.8),
    E('mina_armada', 'Mina armada (bipe agudo duplo)', 'habilidades', ATIVOS_T, 'mina_armada', [
        S('Thermometer_Beep11'),
        S('Thermometer_ButtonPress_Beep03', r=1),
        K('interface', 'select_004'),
        K('interface', 'tick_002')], alvo=-22, max=0.8),
    E('formiga_acende', 'Formiga-bomba acesa (um bipe a cada piscada)', 'habilidades', 'data/veiculos/formiga.js', 'formiga_acende', [
        K('interface', 'select_004'),
        K('interface', 'tick_002'),
        K('interface', 'select_001')], alvo=-22, max=0.15),
    E('mosquito_chega', 'Mosquito-robô chegando (zumbido curto)', 'habilidades', 'data/veiculos/mosquito.js (sons.chegar)', 'mosquito_chega', [
        K('sci-fi', 'engineCircular_000'),
        K('sci-fi', 'engineCircular_002')], alvo=-24, max=0.8),
    E('mosquito_aviso', 'Mosquito-robô avisando (zumbido subindo, 1,2 s)', 'habilidades', 'data/veiculos/mosquito.js (sons.aviso)', 'mosquito_aviso', [
        K('sci-fi', 'forceField_001'),
        K('sci-fi', 'forceField_003'),
        K('sci-fi', 'engineCircular_002')], alvo=-20, max=1.2),
    E('mosquito_dardo', 'Mosquito-robô soltando o dardo', 'habilidades', 'data/veiculos/mosquito.js (sons.dardo)', 'mosquito_dardo', [
        K('sci-fi', 'laserSmall_000'),
        K('sci-fi', 'laserSmall_001'),
        K('sci-fi', 'laserRetro_001')], alvo=-22, max=0.4),
    E('drone_atingido', 'Drone atingido pelo dardo (perde energia)', 'habilidades', 'data/veiculos/mosquito.js (sons.acerto)', 'drone_atingido', [
        K('interface', 'error_004'),
        K('interface', 'error_006'),
        K('sci-fi', 'forceField_004')], alvo=-20, max=0.6),
    E('investida', 'Investida do Jabuti (ronco subindo)', 'habilidades', ATIVOS_T, 'investida', [
        S(BLAST, t=(0.1, 1.9), vel=0.8, max=1.8),
        S('Kawasaki Ninja ZX 10R Pass By Fast', pico=(1.2, 0.6), nota='moto passando: pega o ronco mais forte'),
        S('Honda CB500F Approach Fast', pico=(1.4, 0.4)),
        S('Freight Truck Pass By', pico=(1.2, 0.6))]),
    E('nitro_turbina', 'Nitro (estouro + turbina subindo)', 'habilidades', ATIVOS_T, 'nitro_turbina', [
        S(BLAST, t=(0.1, 2.0), max=1.8),
        K('sci-fi', 'thrusterFire_000', max=1.6),
        S(ENCOUNTER, t=(0, 2.0), max=1.8),
        S('Bass Drop & Downer Fast 16', reverso=True, max=1.8, nota='queda ao contrário = subida'),
        K('sci-fi', 'forceField_001')]),
    E('chiclete_lancar', 'Chicletão saindo do cano ("plop")', 'habilidades', ARMAS + 'chiclete.js', 'chiclete_lancar', [
        K('interface', 'drop_003'),
        S(WATER, max=0.5),
        K('sci-fi', 'slime_000'),
        K('interface', 'pluck_002'),
        S('Frog Echo Short Squished', r=0)], max=0.6),
    E('chiclete_ploft', 'Chiclete grudando ("ploft")', 'habilidades', ARMAS + 'chiclete.js', 'chiclete_ploft', [
        K('sci-fi', 'slime_000', vel=0.85),
        K('sci-fi', 'slime_001', max=0.6),
        S(SPLAT),
        S(WATER, vel=0.8),
        K('impact', 'impactSoft_heavy_003')], max=0.8),
    E('mola_boing', 'Mola Maluca ("boooing")', 'habilidades', ATIVOS_T, 'mola_boing', [
        S(SPRING, t=(0.2, 1.4), max=1.2, nota='mola de arame vibrando'),
        S(SPRING, t=(1.4, 2.8), max=1.2),
        S('Tape Measure Pull Retract Spring', r=1),
        S('CUP HOLDER, RELEASE 1', nota='mola soltando')]),
    E('guardachuva_abre', 'Guarda-chuva de lata abrindo', 'habilidades', ATIVOS_T, 'guardachuva_abre', [
        S('ClothMovement29'),
        S('VelcroRip29'),
        S('ClothMovement24', max=1.2),
        S('Wrapping Paper, Opening Present', r=1),
        K('interface', 'open_001')], max=1.3),
    E('soco_foguete', 'Punho do Titã saindo (tiro básico e Soco-Foguete)', 'habilidades', ARMAS + 'punho-tita.js, ' + ATIVOS_T, 'soco_foguete', [
        S(BLAST, t=(0.1, 1.4), max=1.2, mais=[dict(f='S:' + LATCH, ganho=-2)]),
        S('Sword Slice Special Move Layered Swish', max=1.2),
        S('Tower Deploy Hitech Robot Motor'),
        K('sci-fi', 'thrusterFire_004', max=1.0)]),
    E('pulo_jato', 'Pulo a Jato do Titã (ronco subindo)', 'habilidades', ATIVOS_T, 'pulo_jato', [
        S(BLAST, t=(0.1, 2.0), max=1.8),
        S(ENCOUNTER, t=(0, 2.2), max=1.8),
        K('sci-fi', 'spaceEngineLarge_001', t=(0, 1.8)),
        K('sci-fi', 'thrusterFire_002', max=1.8)]),

    # ------------------------------------------------------------ HABILIDADES DO DRONE
    E('escudo_liga', 'Escudo ligando', 'drone', ATIVOS_D, 'escudo_liga', [
        S(ARC_UP, t=(0, 1.5), max=1.4),
        K('sci-fi', 'forceField_000'),
        K('sci-fi', 'forceField_002'),
        S('ArcDesign15'),
        K('interface', 'maximize_005')]),
    E('escudo_desliga', 'Escudo desligando', 'drone', ATIVOS_D, 'escudo_desliga', [
        K('sci-fi', 'forceField_003', reverso=True),
        K('interface', 'minimize_005'),
        S('ArcDesign15', reverso=True),
        K('sci-fi', 'doorClose_000'),
        S('Bass Drop & Downer Fast 16', vel=1.5, max=0.9)], alvo=-22),
    E('conserto', 'Conserto (chave + brilho)', 'drone', ATIVOS_D, 'conserto', [
        S('Carabiner, Screwing Lock', t=(0.1, 1.5)),
        S('Tinkering Antique Lock', r=3),
        K('interface', 'confirmation_002'),
        S(BELLS, r=1)]),
    E('turbo', 'Turbo do drone (arrancada)', 'drone', ATIVOS_D, 'turbo', [
        S('Quadcopter, Toy, Turn On', r=0),
        S('Hair Dryer, On, Idle, Off', t=(0.1, 1.6)),
        K('sci-fi', 'thrusterFire_003', max=1.2),
        S(BLAST, t=(0.1, 1.4), vel=1.2, max=1.2)]),
    E('turbo_misseis', 'Turbo: drone trocando para mísseis (trava + bip)', 'drone', ATIVOS_D, 'turbo_misseis', [
        S(LATCH),
        S('Flicking Carabiner On Rope', r=0),
        K('sci-fi', 'doorOpen_000'),
        K('interface', 'switch_002')], max=0.8),
    E('estalinhos_jogar', 'Drone soltando os estalinhos (chocalho)', 'drone', ATIVOS_D, 'estalinhos_jogar', [
        S('Automatic Shuffler', t=(0.1, 1.0)),
        S('Broom Sweeping Up Snacks', r=0),
        S('Sleigh Movement, Pulling', t=(0.2, 1.2)),
        K('interface', 'scroll_003', max=0.8),
        S('WashingBasket_Pats&Movement43', r=0)], max=1.0),
    E('estalinho', 'Estalinho estourando', 'drone', ARMAS + 'estalinho.js', 'estalinho', [
        S(CRACKER),
        S('Typewriter Space Key'),
        K('impact', 'impactGeneric_light_003'),
        K('interface', 'scratch_005')], alvo=-21, max=0.4, contexto={'vezes': 6, 'intervalo': 0.11, 'tom': 2, 'volume': 1.5}),
    E('bexiga_jogar', 'Drone soltando a bexiga ("fiu")', 'drone', ATIVOS_D, 'bexiga_jogar', [
        S(WHOOSH, vel=1.2, max=0.7),
        S('ClothMovement29', vel=1.3),
        K('interface', 'maximize_006'),
        S('VelcroRip29', vel=0.9)], max=0.8),
    E('bexiga_splash', 'Bexiga de tinta estourando', 'drone', ARMAS + 'bexiga-tinta.js', 'bexiga_splash', [
        S(WATER),
        S(SPLAT, mais=[dict(f='S:' + WATER, ganho=-3, atraso=0.02)]),
        K('sci-fi', 'slime_000'),
        S('Putting Out Fire, Water from Bottle', r=0, max=1.0)], max=1.0),
    E('olhar_carregar', 'Olhar de Coruja carregando (zumbido subindo)', 'drone', ATIVOS_D, 'olhar_carregar', [
        S(ARC_UP, t=(0, 1.8)),
        S('ELECEmf_Thermometer02'),
        S('energy flow, astonishment', t=(0.6, 2.4)),
        K('sci-fi', 'forceField_004'),
        S('ELECBuzz_Buzz27', t=(0, 1.5))]),
    E('olhar_disparo', 'Olhar de Coruja disparando ("fuuum")', 'drone', ATIVOS_D, 'olhar_disparo', [
        K('sci-fi', 'laserLarge_001'),
        K('sci-fi', 'laserLarge_003'),
        S('ArcDesign15'),
        S('action gesture, evil presence', t=(0.6, 2.2)),
        S('Sword Slice Special Move Layered Swish')], alvo=-18),
    E('abelha_picada', 'Mini-abelha picando ("zz-tic")', 'drone', ARMAS + 'ferrao-mini-abelha.js', 'abelha_picada', [
        K('impact', 'impactGlass_light_000'),
        S('ArcDesign15', vel=1.5, max=0.3),
        K('interface', 'tick_004'),
        S('Insectoid Creature Tremble Attack', vel=1.3, max=0.4)], alvo=-23, max=0.4, contexto={'vezes': 4, 'intervalo': 0.18, 'tom': 2, 'volume': 1.5}),
    E('enxame', 'Enxame saindo (zumbido de abelhinhas)', 'drone', ATIVOS_D, 'enxame', [
        S(QUAD, t=(2, 4), nota='drone de brinquedo = zumbido'),
        S('ELECBuzz_Buzz27', t=(0, 2)),
        S('Insectoid Creature Tremble Attack'),
        S('Jungle Night Humid Birds Bug Chirps', t=(0, 2)),
        K('sci-fi', 'spaceEngineSmall_002', t=(0, 1.8), vel=1.5)], max=2.0),

    # ------------------------------------------------------------ CONTÍNUOS (LAÇO)
    E('motor_tanque', 'Motor dos tanques (acompanha a velocidade)', 'continuos', 'data/veiculos/*.js (sons.motor)', 'continuo:motor_tanque', [
        S('Diesel Engine Boat Idle Steady', t=(2, 6)),
        S('Various Driving at Slow Speed', t=(5, 9)),
        K('sci-fi', 'engineCircular_000'),
        K('sci-fi', 'spaceEngineLow_000'),
        S('Crane Onboard Ride Squeaks Motors', t=(10, 14))], max=3.0),
    E('esteira', 'Esteira rodando (NOVO: hoje é só o motor)', 'continuos', 'novo — junto com o motor', None, [
        S('Large Metal Box, Drag', t=(10, 14)),
        S('Tire Skids on Gravel', t=(4, 8)),
        S('Crane Onboard Ride Squeaks Motors', t=(30, 34)),
        S('Pass By Train 41', t=(3, 7))], alvo=-27),
    E('helicoptero_rotor_continuo', 'Rotor do helicóptero (Tatu, especial)', 'continuos', 'data/veiculos/tatu.js (somRotorContinuo)', 'continuo:helicoptero_rotor_continuo', [
        S(QUAD, t=(5, 8)),
        S('Airplane Interior Small Plane', t=(10, 14)),
        K('sci-fi', 'engineCircular_002'),
        K('sci-fi', 'spaceEngine_000')], alvo=-22),
    E('helices_drone', 'Hélices dos drones (NOVO: hoje é mudo)', 'continuos', 'novo — drones Beija-flor, Coruja, Abelha', None, [
        S(QUAD, t=(10, 13)),
        S('Wahl Sterling Trimmer', t=(5, 8)),
        K('sci-fi', 'spaceEngineSmall_000'),
        S('Hair Dryer, On, Idle, Off', t=(4, 7))], alvo=-30),

    # ------------------------------------------------------------ APOIO AÉREO E PASSAGENS
    E('helicoptero_chegada', 'Helicóptero chegando (sopro subindo)', 'veiculos', 'data/veiculos/tatu.js', 'helicoptero_chegada', [
        S(ENCOUNTER, t=(0, 2.5), max=2.4),
        S(WHOOSH),
        S('Quadcopter, Toy, Turn On', r=0),
        K('sci-fi', 'thrusterFire_001', max=2.0)], max=2.5),
    E('helicoptero_saida', 'Helicóptero indo embora (sopro descendo)', 'veiculos', 'data/veiculos/tatu.js (somSaida)', 'helicoptero_saida', [
        S(ENCOUNTER, t=(4, 6.5), max=2.4),
        S(WHOOSH, reverso=True),
        S('Freight Truck Pass By', t=(2.5, 5.0)),
        S('Electric Train Passby 02', t=(30, 33))], max=2.5),
    E('bombardeiro_chegada', 'Bombardeiro chegando (hélices graves)', 'veiculos', 'data/veiculos/jabuti.js', 'bombardeiro_chegada', [
        S('Airplane Interior Small Plane', t=(5, 8)),
        S(ENCOUNTER, t=(8, 11)),
        K('sci-fi', 'spaceEngineLow_001', t=(0, 3)),
        S('Factory Loop Heavy Machinery', t=(0, 3))]),
    E('bomba_aviao', 'Bomba do bombardeiro caindo (assobio curto)', 'veiculos', ARMAS + 'bomba-bombardeiro.js', 'bomba_aviao', [
        S('Aztec Death Whistle DryPitch12', max=1.0),
        S('Whistle Male 06 09', max=1.0),
        S('Bass Drop & Downer Fast 12', max=1.0),
        S('Death Whistle Distortion_02', max=1.0)], max=1.0),
    E('jatos_passagem', 'Dois caças em voo rasante (Lebre)', 'veiculos', 'data/veiculos/lebre.js', 'jatos_passagem', [
        S('Kawasaki Ninja ZX 10R Pass By Fast', pico=(1.6, 1.2)),
        S(ENCOUNTER, pico=(1.5, 1.2)),
        S('Train Electric Passenger By Close', pico=(1.5, 1.3)),
        S('Traffic Multiple Cars Passing By', pico=(1.5, 1.2)),
        S('Metal, Slow Whoosh, Rattle')]),

    # ------------------------------------------------------------ CENÁRIO
    E('quebra_madeira', 'Cerca, placa, barril, tronco quebrando', 'cenario', 'data/destruicao.js (padrão)', 'quebra_madeira', [
        K('impact', 'impactPlank_medium_000'),
        K('impact', 'impactWood_heavy_001'),
        S('Spear And Stick Impact, Wooden', r=5),
        S(BOOKS, r=0),
        S('Wooden Hit, Dark, Heavy Hit', r=0, max=1.2)], max=1.2),
    E('queda_arvore', 'Árvore/arbusto/feno/boneco de neve caindo', 'cenario', 'data/destruicao.js (somQueda e arbusto, feno, cacto, boneco-neve)', 'queda_arvore', [
        S(BOOKS, t=(0.7, 2.8)),
        S('ClothMovement24'),
        K('impact', 'impactSoft_heavy_004', vel=0.75),
        S('WashingBasket_Pats&Movement12', t=(0, 1.5))]),
    E('boneco_neve', 'Boneco de neve quebrando (NOVO: hoje usa a queda da árvore)', 'cenario', 'data/destruicao.js (boneco-neve)', 'queda_arvore', [
        K('impact', 'footstep_snow_001', vel=0.8),
        S('ice, block of ice crushed, heavy', vel=1.1, max=0.8),
        K('impact', 'impactSoft_heavy_000'),
        S('SinglePats04')], max=1.0),
    E('desmorona', 'Casa desabando', 'cenario', 'data/destruicao.js (casa, casa-adobe, cabana, caixa-dagua)', 'desmorona', [
        S(BOOKS, vel=0.8),
        S('ice, block of ice crushed, heavy', vel=0.6),
        K('impact', 'impactMining_002', mais=[dict(f='K:impact/impactWood_heavy_002', ganho=-2, atraso=0.12)]),
        S('Wooden Hit, Dark, Heavy Hit', r=0)], max=2.2, alvo=-17),
    E('estilhaco', 'Cristal de gelo partindo', 'cenario', 'data/destruicao.js (cristal-gelo)', 'estilhaco', [
        S('ice, crack, ice block snapping', r=0, max=1.4),
        S('surface cracking, fissure, fast, hard', max=1.4),
        S('Skill Freeze Whoosh Break Impact', max=1.5),
        K('impact', 'impactGlass_heavy_001'),
        K('impact', 'impactGlass_medium_002')], max=1.5),

    # ------------------------------------------------------------ DIAMANTES E RESULTADO
    E('diamante', 'Diamantes ganhos ("plim")', 'coleta', 'src/game/partida.js:1677', 'diamante', [
        K('interface', 'glass_003'),
        K('interface', 'confirmation_004'),
        K('impact', 'impactGlass_light_002'),
        S('Music Box A 013', max=0.8),
        K('impact', 'impactBell_heavy_004', vel=1.5)]),
    E('contar', 'Diamantes somando no resultado (tique)', 'coleta', 'src/game/menus.js:236', 'contar', [
        K('interface', 'tick_001'),
        K('ui', 'click4'),
        K('interface', 'click_002'),
        S('Typewriter Space Key', vel=1.5, max=0.1),
        S('USALightSwitch_On05')], alvo=-26, max=0.15, contexto={'vezes': 12, 'intervalo': 0.06, 'tom': 0.5, 'volume': 1}),
    E('estrela_1', '1ª estrela do resultado', 'coleta', VOL, 'estrela_1', [
        K('impact', 'impactBell_heavy_002'), K('interface', 'glass_003'), K('interface', 'confirmation_003'), S(BELLS, r=1)], max=1.4),
    E('estrela_2', '2ª estrela (2 semitons mais aguda)', 'coleta', VOL, 'estrela_2', [
        K('impact', 'impactBell_heavy_002', vel=1.1225), K('interface', 'glass_003', vel=1.1225),
        K('interface', 'confirmation_003', vel=1.1225), S(BELLS, r=1, vel=1.1225)], max=1.4),
    E('estrela_3', '3ª estrela (4 semitons mais aguda)', 'coleta', VOL, 'estrela_3', [
        K('impact', 'impactBell_heavy_002', vel=1.26), K('interface', 'glass_003', vel=1.26),
        K('interface', 'confirmation_003', vel=1.26), S(BELLS, r=1, vel=1.26)], max=1.4),

    # ------------------------------------------------------------ INTERFACE
    E('menu_navegar', 'Mover o foco no menu', 'interface', VOL + ' menuNavegar', 'menu_navegar', [
        K('ui', 'rollover2'), K('interface', 'select_004'), K('ui', 'click3'), K('interface', 'tick_002'), K('ui', 'switch4')],
        alvo=-27, max=0.25),
    E('menu_confirmar', 'Confirmar (A)', 'interface', VOL + ' menuConfirmar', 'menu_confirmar', [
        K('interface', 'confirmation_004'), K('interface', 'select_002'), K('ui', 'click1'), K('interface', 'maximize_002'), K('ui', 'switch3')],
        contexto={'vezes': 2, 'intervalo': 0.5, 'tom': 0.5, 'volume': 1}),
    E('menu_voltar', 'Voltar (B)', 'interface', VOL + ' menuVoltar', 'menu_voltar', [
        K('interface', 'back_004'), K('interface', 'back_001'), K('interface', 'minimize_002'), K('interface', 'close_004'), K('ui', 'switch5')],
        contexto={'vezes': 2, 'intervalo': 0.5, 'tom': 0.5, 'volume': 1}),
    E('garagem_negado', 'Erro / sem diamantes / fase bloqueada', 'interface', 'data/garagem.js + ' + VOL + ' negado', 'garagem_negado', [
        K('interface', 'error_008'), K('interface', 'error_001'), K('interface', 'error_003'), K('interface', 'error_006'),
        S('Glitch_Corrupted_Data Error', t=(0, 0.6))], alvo=-22, contexto={'vezes': 2, 'intervalo': 0.6, 'tom': 0, 'volume': 0}),
    E('garagem_compra', 'Comprar na garagem', 'interface', 'data/garagem.js (comprar)', 'garagem_compra', [
        S('Music Box C Wind Up 006', r=0, nota='catraca de corda'),
        K('interface', 'confirmation_001'),
        S('Tape Measure Pull Retract Spring', r=1),
        K('interface', 'glass_003', mais=[dict(f='K:interface/glass_003', vel=1.26, atraso=0.12, ganho=-1)], nota='plim-plim')],
        alvo=-20, max=1.2, contexto={'vezes': 1, 'intervalo': 0, 'tom': 0, 'volume': 0}),
    E('garagem_melhoria', 'Melhorar na garagem', 'interface', 'data/garagem.js (melhorar)', 'garagem_melhoria', [
        S('Tinkering Antique Lock', t=(0, 3.0), max=2.0),
        S('Carabiner, Screwing Lock', t=(0.1, 2.0)),
        K('interface', 'maximize_003'),
        S('Tape Measure Pull Retract Spring', r=0, max=1.5)], alvo=-20, max=2.0, contexto={'vezes': 1, 'intervalo': 0, 'tom': 0, 'volume': 0}),
    E('garagem_troca', 'Plataforma girando ao trocar de tanque', 'interface', 'data/garagem.js (trocar)', 'garagem_troca', [
        S('Metal Shield Spin On Floor', r=0, max=1.4, nota='escudo girando no chão'),
        K('interface', 'switch_007'),
        S('Mode Select Wheel', r=1),
        K('sci-fi', 'doorOpen_001')], alvo=-22, max=1.4),
    E('entrou_lobby', 'Controle novo entrou na tela inicial', 'interface', VOL + ' entrouLobby', 'entrou_lobby', [
        K('interface', 'select_006'), K('interface', 'question_001'), K('ui', 'switch6'), K('interface', 'maximize_005')], alvo=-22),
    E('sair_lobby', 'Jogador saiu da vaga', 'interface', VOL + ' saiuLobby', 'sair_lobby', [
        K('interface', 'minimize_005'), K('interface', 'back_002'), K('interface', 'close_001'), K('ui', 'switch7')], alvo=-22),

    # ------------------------------------------------------------ AVISOS
    E('torre_alerta', 'Torre acordando (dois bipes de alarme)', 'avisos', 'data/torres/*.js (sons.ativar)', 'torre_alerta', [
        S('Alarms_Vol2_QuarterNotes_013', t=(0, 1.0), max=1.0),
        S('Thermometer_ButtonPress_Beep03', t=(0, 1.3)),
        K('interface', 'question_004'),
        S('Turn On, Turn Off, Syncing', r=2),
        K('sci-fi', 'computerNoise_000', t=(0, 0.8))], alvo=-20, max=1.3),
    E('assobio_bomba', 'Bomba do chefão caindo (aviso, dura 1,6 s)', 'avisos', 'data/chefes/*.js (aviso.som)', 'assobio_bomba', [
        S('Aztec Death Whistle DryPitch12', max=1.6),
        S('Whistle Male 06 09', max=1.6),
        S('Bass Drop & Downer Fast 12', max=1.6, nota='tom caindo (queda)'),
        S('Death Whistle Distortion_02', max=1.6),
        S('explosions_dense_whistles', r=1, max=1.6)], max=1.6),
    E('especial_pronto', 'Especial carregado', 'avisos', 'data/veiculos/*.js (somPronto)', 'especial_pronto', [
        S(BELLS, r=1),
        S('Shimmer Loop Small Bell Metal Taps', t=(0, 1.8)),
        S(ARC_UP, t=(0, 2.0)),
        K('interface', 'confirmation_001'),
        K('interface', 'maximize_004'),
        S('energy flow, astonishment', t=(0.6, 2.6))]),
    E('desvirar', 'Tanque desvirando (pulinho + baque)', 'avisos', 'src/game/partida.js:925', 'desvirar', [
        S(SPRING, t=(0.2, 1.0)),
        K('impact', 'impactSoft_heavy_001'),
        S('CUP HOLDER, RELEASE 1'),
        K('impact', 'impactPlate_light_000')], alvo=-20, max=1.0),

    # ------------------------------------------------------------ CHEFÃO
    E('chefe_entrada', 'Chefão aparecendo (buzina grave)', 'chefe', 'data/chefes/*.js (sons.entrada)', 'chefe_entrada', [
        S('Cinematic Horn Braam, Epic, Cinematic, Dark, Instrument, Huge-32', t=(0.1, 4.2)),
        S('Cinematic Horn Braam, Epic, Cinematic, Dark, Instrument, Huge-67', t=(0.1, 4.2)),
        S('ANMLRept_T Rex'),
        S('Large Herbivore Roar', r=0),
        S('Designed Metal Bowed Screech', t=(0.1, 4.0))], max=4.2),
    E('chefe_estagio', 'Chefão furioso (rugido subindo + alarme)', 'chefe', 'data/chefes/*.js (sons.estagio)', 'chefe_estagio', [
        S('ANMLRept_T Rex', max=3.0),
        S('Raptor Flair'),
        S('Alarms_Vol2_HalfNotes_003', t=(0, 3.0)),
        S('Large Herbivore Roar', r=1, max=3.0),
        S('Bass Drop & Downer Fast 16', reverso=True, nota='queda ao contrário = subida')], max=3.0),
    E('chefe_invocar', 'Chefão chamando reforços (estalo metálico)', 'chefe', 'data/chefes/*.js (invocar.som)', 'chefe_invocar', [
        S(LATCH),
        K('sci-fi', 'impactMetal_002'),
        S('Concrete_MetalPipe02'),
        K('sci-fi', 'doorClose_002'),
        S('Tower Deploy Hitech Robot Motor')], alvo=-18, max=1.2),
    E('chefe_derrotado', 'Chefão destruído (estrondo enorme + tom descendo)', 'chefe', 'data/chefes/*.js (sons.destruido)', 'chefe_derrotado', [
        S(BOOM1, max=5.0, mais=[dict(f='S:Tone Downer (Reverb)', ganho=-4, atraso=0.3)]),
        S('Bass Drop & Downer Medium 04'),
        S('Tone Downer (Reverb)'),
        S(BOOM2, max=5.0)], max=5.0, alvo=-14),

    # ------------------------------------------------------------ VINHETAS
    E('comecar', 'Começar a partida', 'jingles', 'src/game/partida.js:655', 'comecar', [
        M('vitoria/lnplusmusic-fanfare-award-awards-music-614541.mp3', curta=3.0, nota='começo da fanfarra'),
        K('interface', 'confirmation_003'),
        S('Music Box A 013'),
        S('Shimmer Loop Small Bell Metal Taps', t=(0, 2.0))], max=3.5),
    E('onda_completa', 'Fim de onda (e "Testar som")', 'jingles', 'src/game/ondas.js:101', 'onda_completa', [
        K('interface', 'confirmation_001'),
        S('Music Box B 028'),
        S(BELLS, r=1),
        M('vitoria/tatamusic-winner-winner-music-599003.mp3', curta=3.0)], max=3.5),
    E('vitoria', 'Vitória (versão curta)', 'jingles', 'src/game/partida.js:1660', 'vitoria', [
        M('vitoria/alex-morgan-victory-591331.mp3', curta=7.0),
        M('vitoria/lnplusmusic-fanfare-award-awards-music-614541.mp3', curta=7.0),
        M('vitoria/tatamusic-winner-winner-music-599003.mp3', curta=7.0),
        S('Small Club, 50 People, Crowd, Spanish, Cheering', t=(1.5, 6.0), nota='torcida aplaudindo')], max=9.0),
    E('fim_de_jogo', 'Fim de jogo (derrota)', 'jingles', 'src/game/partida.js:1347', 'fim_de_jogo', [
        S('Tone Downer (Reverb)', max=4.0),
        S('Bass Drop & Downer Slow 07', max=3.5),
        S('Music Box C 059', vel=0.85),
        K('interface', 'error_004', vel=0.7)], max=4.0),
    E('fase_liberada', 'Fase nova liberada', 'jingles', VOL + ' faseLiberada', 'fase_liberada', [
        K('interface', 'maximize_004'),
        S(BELLS, r=1),
        S('Music Box A 013'),
        S(ARC_UP, t=(0, 2.0))], max=3.0),
    E('fase_bonus', 'Entrada na fase bônus (NOVO: hoje é mudo)', 'jingles', 'src/game/bonus.js', None, [
        S('Shimmer Loop Small Bell Metal Taps', t=(0, 3.0)),
        S(BELLS, t=(2.2, 5.5)),
        S('Music Box C 059'),
        M('vitoria/tatamusic-winner-winner-music-599003.mp3', curta=4.0)], max=4.0),

    # ------------------------------------------------------------ MÚSICA
    E('musica_menu', 'Música do menu', 'musica', 'data/audio/musica.js (faixa menu)', 'musica:menu:calmo', [
        M('menu/aberrantrealities-forgotten-grooves-547126.mp3'),
        M('menu/aberrantrealities-maybe-a-merchant-542391.mp3'),
        M('menu/vaitsez-game-game-music-607172.mp3')]),
    E('musica_campos', 'Música dos Campos (fase 1)', 'musica', 'data/audio/musica.js (faixa campos)', 'musica:campos:combate', [
        M('campos/atlasaudio-happy-cartoon-617572.mp3'),
        M('campos/nastelbom-kids-kids-happy-music-490163.mp3'),
        M('campos/the_mountain-kids-cartoon-634007.mp3')]),
    E('musica_canion', 'Música do Cânion', 'musica', 'data/audio/musica.js (faixa canion)', 'musica:canion:combate', [
        M('canion/atlasaudio-action-adventure-648363.mp3'),
        M('canion/atlasaudio-adventure-636768.mp3'),
        M('canion/atlasaudio-western-519642.mp3')]),
    E('musica_neve', 'Música da Neve (picos)', 'musica', 'data/audio/musica.js (faixa picos)', 'musica:picos:combate', [
        M('neve/atlasaudio-adventure-epic-645072.mp3'),
        M('neve/nastelbom-epic-adventure-481604.mp3'),
        M('neve/nastelbom-epic-adventure-485879.mp3')]),
    E('musica_chefe', 'Música do chefão (hoje: nível "chefe" da faixa da fase)', 'musica', 'data/audio/musica.js (niveis.chefe)', 'musica:campos:chefe', [
        M('chefe/nastelbom-game-game-music-647409.mp3'),
        M('chefe/openmindaudio-japanese-gaming-boss-battle-music-624650.mp3'),
        M('chefe/the_mountain-game-game-music-508018.mp3')]),
    E('musica_vitoria', 'Música da tela de vitória (laço longo)', 'musica', 'novo — tela de resultado', None, [
        M('vitoria/alex-morgan-victory-591331.mp3'),
        M('vitoria/lnplusmusic-fanfare-award-awards-music-614541.mp3'),
        M('vitoria/tatamusic-winner-winner-music-599003.mp3')]),
]

# Ids de data/audio/efeitos.js que não são tocados por nada hoje (só ficaram na ficha):
SEM_USO = ['nitro']

# ============================================================================
# ACRESCENTADOS NA v0.17.1 — depois de completar a Sonniss (84 arquivos que faltavam
# da parte 2 e 1 da parte 5). Entram SEMPRE NO FIM da lista do evento: a numeração
# antiga não muda (as escolhas salvas apontam para o número). A página mostra "NOVO".
# Só entrou o que combina com o evento pelo nome e pelas medidas (ninguém ouviu).
# ============================================================================
N = '0.17.1'
NOVOS = {
    'mola_boing': [
        S('Accept Boing Crunch', nota='"boing" de desenho (pacote UI Interaction)'),
        S('Vibrato Impact Snap Spin Transition', max=1.6, nota='batida com vibrato de desenho')],
    'assobio_bomba': [
        S('Cartoon Transition Bass Down', max=1.6, nota='tom caindo de desenho (não é assobio de verdade)')],
    'bomba_aviao': [
        S('Cartoon Transition Bass Down', vel=1.3, max=1.0, nota='tom caindo de desenho, mais curto'),
        S('Interface Sci-Fi Ping Down', vel=0.7, max=1.0, nota='"piu" descendo')],
    'passos_tita': [
        K('impact', 'impactMetal_heavy_001', vel=0.55, nota='placa de metal pesada, bem grave'),
        S('Quick Heavy Weapon Swing To Thud Impact', r=2, rabo=0.2, vel=0.7, max=0.7, nota='baque pesado (pegue o fim do golpe)'),
        K('impact', 'impactPlate_heavy_002', vel=0.6, mais=[dict(f='S:Tower Deploy Hitech Robot Motor', ganho=-9, max=0.5)],
          nota='baque + servo de robô por baixo')],
    'esteira': [
        S('Wood Shaker Microphone Head Roll Table', t=(0.5, 3.5), vel=0.6, nota='rolar granulado, mais grave')],
    'motor_tanque': [
        S('Dark Industrial Ambience', t=(6, 10), nota='zumbido industrial grave'),
        S('Diesel Engine Boat Idle Steady', t=(12, 15), vel=1.35, nota='o mesmo diesel do #1, rotação mais alta')],
    'helices_drone': [
        S('Buzz27_InMotionAudio_Arc', t=(2, 5), nota='zumbido elétrico (combina com a Abelha)'),
        S(QUAD, t=(14, 17), vel=1.3, nota='quadricóptero mais agudo')],
    'diamante': [
        S('Ting Coins', nota='moedinhas'),
        S('Collect Scifi Futuristic Electronic Bass Burst', nota='"pegou" de jogo'),
        S('Interface Accept Glassy Snap', nota='vidro curto')],
    'contar': [
        S('Connect Dots Fall Bounce', max=0.15, nota='peça de tabuleiro (tique de madeira)')],
    'estrela_1': [S('Button Arp Twinkle', max=1.4), S('Power Up Bright Positive Successful', max=1.4)],
    'estrela_2': [S('Button Arp Twinkle', vel=1.1225, max=1.4), S('Power Up Bright Positive Successful', vel=1.1225, max=1.4)],
    'estrela_3': [S('Button Arp Twinkle', vel=1.26, max=1.4), S('Power Up Bright Positive Successful', vel=1.26, max=1.4)],
    'chiclete_lancar': [
        S('Interface Pop High Short', vel=0.75, nota='"pop" mais grave'),
        S('Cartoon Bubbles Short', max=0.6, nota='bolhas de desenho')],
    'chiclete_ploft': [
        S('Cartoon Bubbles Short', vel=0.7, max=0.8, nota='bolhas graves')],
    'bexiga_jogar': [
        S('Woosh Sweep Slide Infographics Basic', vel=0.9, nota='"fiu" curto'),
        S('Cartoon Pull Swoosh Readout', max=0.8, nota='puxão de desenho')],
    'bexiga_splash': [
        S('Impact Water Deep Submerge Bubble', vel=1.2, max=1.0, nota='batida de água com bolhas')],
    'estalinhos_jogar': [
        S('Transition Frantic Shaker Snap', max=1.0, nota='chocalho rápido'),
        S('Wood Shaker Microphone Head Roll Table', t=(0, 1.0), nota='chocalho de madeira')],
    'estalinho': [
        S('Interface Percussion Snap', nota='estalo seco'),
        S('WHIP Snap Crack', vel=1.4, max=0.3, nota='estalo de chicote, mais agudo')],
    'explosao': [
        S('Explosion Small Blast Enemy Death Crunchy Boom Cartoon', nota='explosão de desenho, outra gravação (tiro e explosão não se confundem)'),
        S('Texas Rain Thunder Initial Crash Boom', pico=(0.05, 1.7), nota='estrondo de trovão, natural e grave'),
        S('Impact Cut Sweep', vel=0.8, nota='impacto de cinema, curto e seco')],
    'comecar': [
        S('Game Entry Happy Short', nota='entrada alegre de jogo'),
        S('Interface Plucks Happy')],
    'onda_completa': [
        S('Power Up Bright Positive Successful', nota='brilho de "conseguiu"'),
        S('Button Arp Twinkle')],
    'fim_de_jogo': [
        S('Cartoon Confused Dizzy', nota='tontura de desenho (derrota leve, para crianças)'),
        S('Cartoon Transition Bass Down', max=3.5),
        S('Interface Deny Low Fat Dark', vel=0.85)],
    'fase_liberada': [
        S('Power Up Bright Positive Successful'),
        S('Kalimba 3 Up', nota='kalimba subindo')],
    'fase_bonus': [
        S('Game Entry Happy Short'),
        S('Xylophone Ringtone 2', t=(0, 3.0), nota='xilofone')],
    'impacto_tanque': [S('Combat Punch Impact Light Hit Delay Crunchy', max=0.6)],
    'soco_impacto': [S('Combat Punch Impact Light Hit Delay Crunchy', vel=0.85, max=0.7, nota='soco de anime')],
    'investida_impacto': [S('METAL SWING HIT Weapon Swing To Metallic Body', t=(0.3, 1.5), nota='golpe em metal')],
    'chefe_entrada': [S('Transition Braam Slow Dark Creepy', max=4.0, nota='"braam" de cinema')],
    'chefe_estagio': [S('Impact Hit Rapid Chord Reverb', max=3.0)],
    'especial_pronto': [S('Interface Arp Reveal Down Long', reverso=True, max=1.2, nota='arpejo subindo (invertido)')],
    'estilhaco': [S('Whoosh Glass Crystal Fragments Sharp Shards', max=1.2, nota='cacos de vidro')],
    'desmorona': [S('Woosh Debris', nota='escombros')],
    'conserto': [S('Metal Old File Impact Tap Against Tire Iron', nota='batidinha de ferramenta')],
}
for _e in EVENTOS:
    for _c in NOVOS.pop(_e['id'], []):
        _c['novo'] = N
        _e['candidatos'].append(_c)
assert not NOVOS, 'evento desconhecido em NOVOS: %s' % list(NOVOS)
