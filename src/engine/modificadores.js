// Efeitos temporários em uma entidade (escudo, turbo, conserto...).
// O motor só sabe aplicar campos genéricos; o que cada efeito faz vem da ficha:
//   efeito.danoRecebidoMult, efeito.danoCausadoMult, efeito.curaPorSegundo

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
  let r = 1;
  for (let i = 0; i < ent.mods.length; i++) {
    const v = ent.mods[i].def.efeito[campo];
    if (v !== undefined) r *= v;
  }
  return r;
}
