// Efeitos temporários em uma entidade (escudo, turbo, conserto, chiclete, tinta...).
// O motor só sabe aplicar campos genéricos; o que cada efeito faz vem da ficha:
//   efeito.danoRecebidoMult, efeito.danoCausadoMult, efeito.curaPorSegundo,
//   efeito.velocidadeMult (rodas), efeito.ritmoMult (recarga do canhão)  (v0.11.2)
//   efeito.recargaMult (v0.37.0): descanso entre ataques dos chefes (Apagão); ataque começado e avisos não mudam
//   efeito.grupo (v0.11.2): efeitos do mesmo grupo NÃO se multiplicam; vale só o
//   mais forte (o menor multiplicador). Ex.: Escudo do drone e Guarda-chuva de Aço.

export function aplicarModificador(ent, def) {
  for (let i = 0; i < ent.mods.length; i++) {
    if (ent.mods[i].def === def) { ent.mods[i].restante = def.duracao; return; }
  }
  ent.mods.push({ def, restante: def.duracao });
}

export function atualizarModificadores(ent, dt) {
  for (let i = ent.mods.length - 1; i >= 0; i--) {
    const m = ent.mods[i];
    const cura = m.def.efeito.curaPorSegundo;
    if (cura) ent.curar(cura * dt);
    m.restante -= dt;
    if (m.restante <= 0) ent.mods.splice(i, 1);
  }
}

// Algum efeito ativo liga esta opção (ex.: efeito.armasTurbo: true)?
export function temEfeito(ent, campo) {
  for (let i = 0; i < ent.mods.length; i++) if (ent.mods[i].def.efeito[campo]) return true;
  return false;
}

export function multiplicador(ent, campo) {
  let r = 1, grupo = null, g = 1;
  for (let i = 0; i < ent.mods.length; i++) {
    const ef = ent.mods[i].def.efeito, v = ef[campo];
    if (v === undefined) continue;
    if (!ef.grupo) r *= v;
    else if (grupo === null || grupo === ef.grupo) { g = grupo === null ? v : Math.min(g, v); grupo = ef.grupo; }
    else r *= v;     // um segundo grupo diferente (raro): multiplica como antes
  }
  return r * g;
}
