// ============================================================================
// TITÃ AO VIVO (v0.46.0): o Titã 3D da garagem dele. O WebGL nasce em trazer() e morre em soltar(): só existe com a página aberta.
//   quadro(...) devolve a foto do instante, LARG x 1080 da tela, com fundo transparente (a tela a desenha por cima do hangar).
//   pronto = já tem o que mostrar; caiu = sem WebGL, ou a placa de vídeo desistiu (a página passa para a garagem de sempre).
// Peças que voam, contorno dourado e poses: do protótipo aprovado (vendor/robo-3d/fonte/tita.js é o modelo).
// ============================================================================
import { fichaVisual, listasRobo } from '../engine/robo.js';
import { palco, usarListas } from '../engine/robo-gerar.js';
import { tem3d } from '../engine/tem-3d.js';

const W = 1920, H = 1080, PI = Math.PI, T10 = Math.tan(10 * PI / 180);
export const LARG = 1440;                       // px da tela que a foto cobre, com o Titã no meio
const X0 = (W - LARG) / 2, IW = 300, IH = 230;   // I = foto de cada peça para a bancada
const corta = (t) => Math.max(0, Math.min(1, t)), suave = (t) => { t = corta(t); return t * t * (3 - 2 * t); };

export class TitaVivo {
  constructor() { this.pronto = false; this.caiu = false; this.P = null; this.pedido = 0; this.icones = null; this.voos = []; this.nitido({ nitidez: 0.8 }); }

  // pele = endereço da pintura do modelo; niveis = { arma, lanca, blindagem, motor }; folga() = deixa o jogo respirar entre as peças
  async trazer(visual, niveis, pele, escala, folga) {
    if (!tem3d) { this.caiu = true; return; }
    const eu = ++this.pedido, vale = () => eu === this.pedido;
    try {
      const m = await import('../../vendor/robo-3d/robo-3d.min.js');
      if (!m.PELE.value) await m.carregaPele(pele);
      if (!vale()) return;
      usarListas(m, listasRobo());
      this.m = m; this.P = palco(m);
      const E = this.P.E, T = m.T;
      this.lona = E.r.domElement;
      this.aoCair = (e) => { e.preventDefault(); this.derrubar('a placa de vídeo caiu'); };
      this.lona.addEventListener('webglcontextlost', this.aoCair);
      for (const o of E.s.children) if (o.isAmbientLight) o.intensity = 1.3;
      const luz = new T.DirectionalLight('#bcd3ff', 0.55); luz.position.set(6, 3, 5); E.s.add(luz);
      const t = this.t = m.tita(fichaVisual(visual), { arma: 5, lanca: 5, blindagem: 5, motor: 5 });
      this.juntar(T);
      for (const k in t.K) for (const o of t.K[k]) o.userData.casa = { p: o.position.clone(), r: o.rotation.clone() };
      if (!this.icones) { const l = {}; for (const k in t.K) { l[k] = this.fotoDaPeca(k); await folga(); if (!vale()) return; } this.icones = l; }
      this.prepararContorno(T);
      this.v1 = new T.Vector3(); this.nv = {}; this.poe(niveis); this.escala = escala; this.w = 0; this.voos.length = 0;
      this.quadro({ x: 0, y: 3, alto: 9, giro: 0.5 }, { t: 0, pulo: 0, treme: 0, recuo: [0, 0], luz: 0, brilha: 1, parte: 'arma' });   // aquece os programas da placa
      this.pronto = true;
    } catch (e) { if (vale()) this.derrubar(e); }
  }
  // Menos pedidos à placa de vídeo: o que anda junto e tem o mesmo material vira uma malha só. A cor que separa cada peça no traço
  // a tinta (userData.id) vai para os vértices, e o contorno entre elas continua igual.
  juntar(T) {
    const t = this.t, raiz = t.g, soltos = new Set([raiz, t.t, t.bac, t.cb, t.la, t.la0, t.prop0]), fora = new Set([t.moch]);
    t.pil.g.traverse((o) => fora.add(o));
    for (const b of t.br) for (const o of [b.o, b.c, b.omb, b.m, b.lat]) soltos.add(o);
    for (const q of t.pn) for (const o of [q.o, q.j, q.p]) soltos.add(o);
    for (const k in t.K) for (const o of t.K[k]) { soltos.add(o); if (o.userData.gira) soltos.add(o.userData.gira); for (const f of o.userData.fogo || []) soltos.add(f); }
    raiz.updateMatrixWorld(true);
    const grupos = new Map(), num = new Map(), n = (o) => { if (!num.has(o)) num.set(o, num.size); return num.get(o); };
    raiz.traverse((o) => {
      if (!o.isMesh || fora.has(o) || o.children.length || !o.visible || o.material.transparent || !o.geometry.index) return;
      let d = o.parent; while (d && !soltos.has(d)) { if (!d.visible) return; d = d.parent; }
      if (!d) return;
      const m = new T.Matrix4().copy(d.matrixWorld).invert().multiply(o.matrixWorld); if (m.determinant() <= 0) return;
      const at = Object.keys(o.geometry.attributes).sort(), k = [n(d), n(o.material), o.castShadow, o.receiveShadow, !!o.userData.semTraco, o.renderOrder, at].join('|');
      if (!grupos.has(k)) grupos.set(k, { d, at, l: [] });
      grupos.get(k).l.push([o, m]);
    });
    const v = new T.Vector3(), nm = new T.Matrix3(), idUnico = new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide });
    for (const { d, at, l } of grupos.values()) {
      if (l.length < 2) continue;
      const total = l.reduce((s, [o]) => s + o.geometry.attributes.position.count, 0), g = new T.BufferGeometry(), S = {}, cor = new Float32Array(total * 3), ix = [];
      for (const a of at) S[a] = new Float32Array(total * l[0][0].geometry.attributes[a].itemSize);
      let base = 0;
      for (const [o, m] of l) {
        const q = o.geometry, c = q.attributes.position.count, id = o.userData.id.color; nm.getNormalMatrix(m);
        for (const a of at) {
          const w = q.attributes[a], z = w.itemSize;
          if (a !== 'position' && a !== 'normal') { S[a].set(w.array.subarray(0, c * z), base * z); continue; }
          for (let i = 0; i < c; i++) { v.fromBufferAttribute(w, i); if (a === 'position') v.applyMatrix4(m); else v.applyMatrix3(nm).normalize(); v.toArray(S[a], (base + i) * 3); }
        }
        for (let i = 0; i < c; i++) id.toArray(cor, (base + i) * 3);
        const x = q.index.array; for (let i = 0; i < x.length; i++) ix.push(x[i] + base);
        base += c;
      }
      for (const a of at) g.setAttribute(a, new T.BufferAttribute(S[a], l[0][0].geometry.attributes[a].itemSize));
      g.setAttribute('color', new T.BufferAttribute(cor, 3)); g.setIndex(ix);
      const e = l[0][0], junta = new T.Mesh(g, e.material);
      junta.castShadow = e.castShadow; junta.receiveShadow = e.receiveShadow; junta.renderOrder = e.renderOrder; junta.userData = { id: idUnico, semTraco: e.userData.semTraco };
      for (const [o] of l) { o.parent.remove(o); o.geometry.dispose(); }
      d.add(junta);
    }
  }
  derrubar(e) { console.warn('Titã ao vivo: ' + e); this.soltar(); this.caiu = true; }
  soltar() {
    this.pedido++; this.pronto = false; this.voos.length = 0;
    if (!this.P) return;
    this.lona.removeEventListener('webglcontextlost', this.aoCair);
    try {
      // o que é do pacote 3D continua na memória dele: sem isto, seguraria também o WebGL morto
      if (this.t) this.t.g.traverse((o) => { if (o.isMesh) { o.geometry.dispose(); o.material.dispose(); if (o.userData.id) o.userData.id.dispose(); } });
      if (this.m.PELE.value) this.m.PELE.value.dispose();
      if (this.alvo) this.alvo.dispose();
      this.P.soltar();
    } catch (e) { /* o contexto já tinha caído */ }
    this.P = this.t = this.lona = this.alvo = this.m = null;
  }

  // Nitidez: começa um pouco abaixo da tela (o traço grosso não deixa ver) e desce por etapas em aparelho lento (R = "ritmo" da ficha
  // data/oficina/tita.js). Só desiste, e vale a página de sempre, se continuar travando na menor delas.
  nitido(R) { this.R = R; this.qualidade = R.nitidez; this.soma = this.quadros = this.pesado = 0; }
  // vale = este quadro conta (não é abertura, compra nem peça sendo refeita); podeCair = só o Titã inteiro na tela
  ritmo(ms, vale, podeCair) {
    if (!vale) { this.soma = this.quadros = 0; return; }
    if (ms > 1500) return;   // voltou de outra aba
    this.soma += ms;
    if (++this.quadros < 45 && this.soma < 3000) return;
    const R = this.R, media = this.soma / this.quadros, menor = R.etapas.find(([q]) => q < this.qualidade - 0.001); this.soma = this.quadros = 0;
    if (menor) { if (media > menor[1]) this.qualidade = menor[0]; return; }
    this.pesado = media > R.desistir ? this.pesado + 1 : 0;
    if (this.pesado >= R.vezes && podeCair) this.derrubar('devagar demais neste aparelho');
  }

  // ------------------------------------------------------------ foto de cada peça, para a bancada
  fotoDaPeca(k) {
    const { T } = this.m, E = this.P.E, o = this.t.K[k][0], pai = o.parent, casa = o.userData.casa, tipo = k.split('-')[0], g = new T.Group(), dentro = new T.Group();
    this.P.tamanho(IW * 2, IH * 2, 5); E.l.castShadow = false;
    g.add(dentro); dentro.add(o); o.visible = true; o.position.set(0, 0, 0); o.rotation.set(0, 0, 0);
    if (tipo === 'arma') dentro.rotation.set(-PI / 2, 0, 0);
    g.rotation.y = tipo === 'motor' ? PI - 0.55 : tipo === 'arma' ? 1.28 : 0.6; g.updateMatrixWorld(true);
    const b = new T.Box3().setFromObject(g), c = b.getCenter(new T.Vector3()), s = b.getSize(new T.Vector3()), alto = Math.max(s.y * 1.24, s.x * 1.2 * IH / IW, 0.3), d = alto / (2 * T10);
    E.c.position.set(c.x, c.y + 0.22 * d, c.z + d); E.c.lookAt(c);
    const n = Object.assign(document.createElement('canvas'), { width: IW, height: IH }), q = n.getContext('2d');
    q.imageSmoothingQuality = 'high'; q.drawImage(E.foto(g), 0, 0, IW, IH);
    pai.add(o); o.position.copy(casa.p); o.rotation.copy(casa.r); E.l.castShadow = true;
    return n;
  }

  // ------------------------------------------------------------ peças que voam
  poe(niveis) { this.limpar(); for (const p in niveis) if (this.nv[p] !== niveis[p]) { this.t.nivel(p, niveis[p]); this.nv[p] = niveis[p]; } }
  limpar() { for (const a of this.voos) a.fecha(); this.voos.length = 0; }
  // A parte p passa para o nível n: o que sobra volta voando para (x, y) da tela, e o que falta vem de lá. Devolve os segundos.
  mostrar(p, n, x, y, aoSoar) {
    const K = this.t.K, meus = Object.keys(K).filter((k) => k.startsWith(p + '-')), antes = new Set(meus.filter((k) => K[k][0].visible));
    this.limpar(); this.t.nivel(p, n); this.nv[p] = n;
    const entra = meus.filter((k) => K[k][0].visible && !antes.has(k)).sort(), sai = meus.filter((k) => !K[k][0].visible && antes.has(k));
    let fim = 0;
    for (const k of sai) for (const o of K[k]) { o.visible = true; this.voos.push(this.voo(o, false, 0.38, 0, x, y, K[k][0] === o && aoSoar)); fim = 0.38; }
    entra.forEach((k, i) => {
      const espera = (sai.length ? 0.2 : 0) + i * 0.16;
      for (const o of K[k]) { o.visible = false; this.voos.push(this.voo(o, true, 0.62, espera, x, y, K[k][0] === o && aoSoar)); }
      fim = Math.max(fim, espera + 0.62);
    });
    return fim;
  }
  voo(o, entra, dura, espera, x, y, soar) {
    const { p, r } = o.userData.casa, de = new this.m.T.Vector3();
    let u = -espera / dura, ini = false, feito = false;
    const fecha = () => { if (feito) return; feito = true; o.position.copy(p); o.rotation.copy(r); o.scale.setScalar(1); o.visible = entra; };
    const passo = (dt) => {
      u += dt / dura;
      if (u < 0) return true;
      if (!ini) { ini = true; o.visible = true; o.parent.updateWorldMatrix(true, false); de.copy(o.parent.worldToLocal(this.doVidro(x, y))); if (soar) soar('voa'); }
      if (u >= 1) { fecha(); if (entra && soar) soar('encaixa', o); return false; }
      const k = entra ? u : 1 - u, e = k < 0.72 ? suave(k / 0.72) * 0.94 : 0.94 + 0.06 * Math.pow((k - 0.72) / 0.28, 3), g = 1 - e;
      o.position.lerpVectors(de, p, e); o.position.y += Math.sin(PI * corta(e)) * 0.35;
      o.rotation.set(r.x + g * 1.6, r.y + g * 3.4, r.z + g * 0.8); o.scale.setScalar(0.32 + 0.68 * Math.min(1, e * 1.15));
      return true;
    };
    return { fecha, passo };
  }
  andar(dt) { if (this.voos.length) this.voos = this.voos.filter((a) => a.passo(dt)); }

  // ------------------------------------------------------------ da cena para a tela e de volta
  naTela(o, x = 0, y = 0, z = 0) { const v = o.localToWorld(this.v1.set(x, y, z)).project(this.P.E.c); return [X0 + (v.x + 1) / 2 * LARG, (1 - v.y) / 2 * H]; }
  chao(x) { const v = this.v1.set(x, 0, 0).project(this.P.E.c); return [X0 + (v.x + 1) / 2 * LARG, (1 - v.y) / 2 * H]; }
  doVidro(x, y, longe = 0.72) {
    const c = this.P.E.c, v = new this.m.T.Vector3((x - X0) / LARG * 2 - 1, 1 - y / H * 2, 0.5).unproject(c).sub(c.position).normalize();
    return c.position.clone().addScaledVector(v, c.position.length() * longe);
  }

  // ------------------------------------------------------------ o quadro
  medida() {
    const k = this.escala * this.qualidade, w = Math.round(LARG * k / 8) * 8;
    if (w !== this.w) { this.w = w; this.P.tamanho(w, Math.round(H * k), Math.max(1.5, 3.4 * k)); }
  }
  // cam = { x, y, alto, giro } (alto = unidades de altura que cabem na tela); e = { t, pulo, treme, recuo, luz, brilha, parte }
  quadro(cam, e) {
    this.medida();
    const E = this.P.E, t = this.t, c = E.c, d = cam.alto / (2 * T10), y = cam.y + Math.sin(e.t * 55) * e.treme * 0.05;
    t.posa(e.t, 0); t.g.rotation.y = cam.giro; t.g.position.y = e.pulo;
    t.br.forEach((b, i) => {
      b.o.rotation.x += e.recuo[i] * 0.13;
      if (!this.voos.length) for (const n in t.K) if (n.startsWith('arma-')) { const o = t.K[n][i]; o.position.y = o.userData.casa.p.y + e.recuo[i] * (n === 'arma-3' ? 0.06 : 0.2); }
    });
    t.g.updateMatrixWorld(true);
    c.position.set(cam.x, y + 0.1 * d, d); c.lookAt(cam.x, y, 0); c.updateMatrixWorld();
    E.l.intensity = 2.05 * (1 + e.luz * 0.9);
    // sombra num quadro, contorno no outro: um quadro de atraso não aparece, e cada um fica mais leve
    this.par = !this.par; E.r.shadowMap.autoUpdate = false; E.r.shadowMap.needsUpdate = this.par || !this.pronto;
    const foto = E.foto(t.g);
    if (e.brilha > 0.02) this.contornar(e.parte, e.brilha * (0.86 + 0.14 * Math.sin(e.t * 3.4)));
    return foto;
  }

  // ------------------------------------------------------------ contorno dourado da parte escolhida (sem tapar a peça)
  prepararContorno(T) {
    this.preto = new T.MeshBasicMaterial({ color: '#000' }); this.branco = new T.MeshBasicMaterial({ color: '#fff' });
    this.tinta = new T.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor, blendSrcAlpha: T.OneFactor, blendDstAlpha: T.OneMinusSrcAlphaFactor,
      uniforms: { s: { value: null }, p: { value: new T.Vector2() }, f: { value: 0 } },
      vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader: `varying vec2 u;uniform sampler2D s;uniform vec2 p;uniform float f;void main(){float c=texture2D(s,u).r,a=0.,b=0.;
        for(int i=0;i<16;i++){float t=float(i)*.3927;vec2 d=vec2(cos(t),sin(t))*p;a+=texture2D(s,u+d*2.6).r;b+=texture2D(s,u+d*8.).r;}a/=16.;b/=16.;
        float o=max(0.,a-c)*1.1+max(0.,b-c)*.75+c*.07+c*(1.-a)*.9;gl_FragColor=vec4(vec3(1.,.86,.5)*o*f,o*f*.8);}` });
    this.vidro = new T.Scene(); this.vidro.add(new T.Mesh(new T.PlaneGeometry(2, 2), this.tinta)); this.vidro.children[0].frustumCulled = false; this.olho = new T.Camera();
  }
  objetosDe(p) {
    const t = this.t, l = [];
    if (p === 'robo') return [t.pil.g];
    if (p === 'arma') for (const b of t.br) l.push(b.c);
    if (p === 'lanca') l.push(t.la);
    if (p === 'motor') l.push(t.moch, t.prop0);
    if (p === 'blindagem') { l.push(t.bac); for (const b of t.br) l.push(b.omb); for (const q of t.pn) l.push(q.j); }
    for (const k in t.K) if (k.startsWith(p + '-')) l.push(...t.K[k]);
    return l;
  }
  contornar(p, forca) {
    const { T } = this.m, E = this.P.E, R = E.r; let nova = !this.par || this.marcada !== p;
    const w = Math.ceil(E.r.domElement.width / 2), h = Math.ceil(E.r.domElement.height / 2);
    if (!this.alvo || this.alvo.width !== w || this.alvo.height !== h) { if (this.alvo) this.alvo.dispose(); this.alvo = new T.WebGLRenderTarget(w, h, { type: T.UnsignedByteType }); nova = true; }
    if (nova) this.mascara(p);
    const u = this.tinta.uniforms; u.s.value = this.alvo.texture; u.p.value.set(1 / w, 1 / h); u.f.value = forca;
    const limpa = R.autoClear; R.autoClear = false; R.render(this.vidro, this.olho); R.autoClear = limpa;
  }
  // A parte em branco e o resto em preto: de onde sai o contorno.
  mascara(p) {
    const E = this.P.E, R = E.r; this.marcada = p; R.shadowMap.autoUpdate = false;
    const dela = new Set(), volta = [];
    for (const o of this.objetosDe(p)) o.traverse((m) => m.isMesh && dela.add(m));
    this.t.g.traverse((m) => { if (m.isMesh) { volta.push([m, m.material]); m.material = dela.has(m) ? this.branco : this.preto; } });
    R.setRenderTarget(this.alvo); R.setClearColor(0, 0); R.clear(); R.render(E.s, E.c);
    for (const [m, k] of volta) m.material = k;
    R.setRenderTarget(null);
  }
}

