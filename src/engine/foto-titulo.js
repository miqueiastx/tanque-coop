// FOTO DO TÍTULO com o robô do jogador, guardada no aparelho (IndexedDB). A chave do visual fica no localStorage: sem ela, ou com
// qualquer erro, vale o título de sempre. Pequeno de propósito: é lido antes de a primeira tela aparecer.
const MARCA = 'steel-fauna-titulo', banco = () => new Promise((ok, nao) => {
  const r = indexedDB.open('steel-fauna', 1); r.onupgradeneeded = () => r.result.createObjectStore('fotos'); r.onsuccess = () => ok(r.result); r.onerror = r.onblocked = () => nao(r.error);
});
const usar = (modo, fn) => banco().then((b) => new Promise((ok, nao) => { const t = b.transaction('fotos', modo), q = fn(t.objectStore('fotos')); t.oncomplete = () => { b.close(); ok(q.result); }; t.onerror = t.onabort = () => { b.close(); nao(t.error); }; }));
export const fotoDoVisual = () => { try { return localStorage.getItem(MARCA); } catch (e) { return null; } };
// Endereço da foto guardada, ou null.
export const lerFoto = () => usar('readonly', (s) => s.get('titulo')).then((q) => (q && q.chave === fotoDoVisual() ? URL.createObjectURL(q.foto) : null)).catch(() => null);
export async function guardarFoto(chave, foto) { try { await usar('readwrite', (s) => s.put({ chave, foto }, 'titulo')); localStorage.setItem(MARCA, chave); } catch (e) { console.warn('Foto do título não foi guardada: ' + e); } }
export async function apagarFoto() { try { localStorage.removeItem(MARCA); await usar('readwrite', (s) => s.delete('titulo')); } catch (e) { /* sem banco: nada guardado */ } }
