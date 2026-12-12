// ============================================================================
// FICHA DE MODO — "Sem fim" (menu principal > Modo sem fim)
// ----------------------------------------------------------------------------
// Usa tudo do modo "Ondas" (data/modos/ondas.js) e só liga o modoSemFim: depois
// da lista, as ondas continuam para sempre, cada vez mais fortes, e o chefe
// volta a cada "chefeACada" ondas extras. Termina quando o tanque é destruído.
// ============================================================================
import ondas from './ondas.js';

export default {
  ...ondas,
  id: 'sem-fim',
  nome: 'Sem fim',
  modoSemFim: true
};
