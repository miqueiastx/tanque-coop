// ============================================================================
// VEZ (motor, v0.18.1) — uma coisa pesada por vez.
// No perfil leve, decodificar música e preparar desenhos ao mesmo tempo enche a
// memória e a placa de vídeo do console. Aqui os dois combinam:
//   ocuparVez(fn)  roda fn (que devolve uma promessa) depois das anteriores; enquanto
//                  ela não termina, vezLivre() é falso e ninguém prepara desenhos
//   vezLivre()     dá para fazer um pedaço de preparo agora?
//   usouVez()      acabei de fazer um: começa a contar o respiro
// Números: data/ajustes.js, bloco "abertura" (respiro = 0: tudo como antes).
// ============================================================================
let respiro = 0, ultimo = -1e9, ocupado = false;
const fila = [];
const LIMITE = 12000;   // ms: um trabalho que nunca responde não segura os outros para sempre

export function configurarVez(segundos) { respiro = (segundos || 0) * 1000; }
// parte: fração do respiro (trabalhos pequenos esperam menos)
export function vezLivre(parte = 1) { return !respiro || (!ocupado && !fila.length && performance.now() - ultimo >= respiro * parte); }
export function usouVez() { ultimo = performance.now(); }

// primeiro = passa na frente dos que ainda esperam (a música não espera a fila dos efeitos).
export function ocuparVez(fn, primeiro) {
  if (!respiro) return fn();
  return new Promise((ok, erro) => {
    const t = () => {
      ocupado = true;
      let solto = false;
      const soltar = () => { if (solto) return; solto = true; ocupado = false; usouVez(); proximo(); };
      setTimeout(soltar, LIMITE);
      let p;
      try { p = Promise.resolve(fn()); } catch (e) { p = Promise.reject(e); }
      p.then((v) => { ok(v); soltar(); }, (e) => { erro(e); soltar(); });
    };
    if (primeiro) fila.unshift(t); else fila.push(t);
    proximo();
  });
}
function proximo() { if (!ocupado && fila.length) fila.shift()(); }
