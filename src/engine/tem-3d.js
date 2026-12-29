// ============================================================================
// 3D LIGADO OU NÃO (v0.46.1). No Xbox o WebGL fica DESLIGADO: com ele, a memória de vídeo acabava e os tanques, o Titã e partes das telas
// sumiam (visto pelo dono na TV em 28/12/2026). Sem 3D valem as figuras prontas. As do robô do jogador e do Titã
// com as peças compradas são feitas na garagem, uma vez, e ficam guardadas no aparelho (v0.49.1, robo-guarda.js).
//   Para testar: abrir com ?3d=1 (liga) ou ?3d=0 (desliga). Fica lembrado neste aparelho; ?3d=auto esquece a escolha.
// ============================================================================
const CHAVE = 'steel-fauna-3d', PLACA = 'tanqueCoop.placa';
const ler = (k) => { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } };
const pedido = typeof location === 'undefined' ? null : new URLSearchParams(location.search).get('3d');
if (pedido !== null) try { if (pedido === '1' || pedido === '0') localStorage.setItem(CHAVE, pedido); else localStorage.removeItem(CHAVE); } catch (e) { /* sem armazenamento: vale só agora */ }
const xbox = /xbox/i.test((navigator.userAgent || '') + ' ' + ((navigator.userAgentData && navigator.userAgentData.platform) || '')) || /xbox|srakmd|scarlett/i.test(ler(PLACA));
const escolha = pedido === '1' || pedido === '0' ? pedido : ler(CHAVE);
export let tem3d = escolha ? escolha === '1' : !xbox;
// A oficina do robô é a exceção: um 3D só, na página, e só enquanto ela está aberta. Na TV ela apareceu certa (fotos do dono, 28/12/2026).
export const tem3dVivo = escolha !== '0';
export let motivo3d = escolha ? 'escolhido' : xbox ? 'xbox' : 'padrao';
// Navegador que não se diz Xbox, mas a placa de vídeo mostra que é: desliga já, sem esperar abrir o jogo de novo.
export function achouXbox() { if (!escolha && tem3d) { tem3d = false; motivo3d = 'placa'; } }
