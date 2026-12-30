// Cena 3D da proposta 1 (three.js r188). Depois de mexer aqui: npm run cena
import { WebGLRenderer, Scene, PerspectiveCamera, PMREMGenerator, Mesh, PlaneGeometry, BoxGeometry, MeshBasicMaterial, MeshStandardMaterial, ShaderMaterial, AdditiveBlending, Color, TextureLoader, CanvasTexture, VideoTexture, DirectionalLight, SRGBColorSpace, NoColorSpace, Texture, ACESFilmicToneMapping, BackSide, DoubleSide, FrontSide, Vector3, Vector4, Quaternion, Euler, Box3 } from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';

const FOV = 28, TAN = Math.tan(FOV * Math.PI / 360), ECRA = [3.024, 1.9632], TEL = [.669, 1.4552];
// A fotografia enche o ecrã (f=0) e encolhe até ao lugar que tem na ficha do CRM (f=1).
// luz: a casa começa às escuras e as divisões acendem-se uma a uma. As nuvens derivam devagar. n: recorte da câmara.
const FRAG = `uniform sampler2D a,b,foto;uniform float m,l,f,t,temFoto,luz,n;uniform vec4 r;varying vec2 u;
const float AR=1.5403,FT=1.5;
vec3 casa(vec2 w){
float ceu=1.-smoothstep(.10,.235,w.y),k=t*.045,p1=fract(k),p2=fract(k+.5);vec2 d=vec2(.035,.004)*ceu;
vec3 c=texture2D(foto,w).rgb;
if(ceu>.0)c=mix(c,mix(texture2D(foto,w+d*(p1-.5)).rgb,texture2D(foto,w+d*(p2-.5)).rgb,abs(p1*2.-1.)),smoothstep(0.,.25,ceu));
if(luz<.999){float y=dot(c,vec3(.3,.59,.11)),q=max(smoothstep(.015,.16,c.r-c.b*.82),smoothstep(.22,.5,y)*smoothstep(.255,.275,w.y)*(1.-smoothstep(.66,.70,w.y))*smoothstep(.13,.17,w.x)*(1.-smoothstep(.43,.45,w.x)))*(1.-ceu);
// cada divisão da casa tem a sua hora de acender: sala, entrada, cozinha, primeiro andar, alpendre
float h=mix(.5,.0,smoothstep(.10,.16,w.x));h=mix(h,.24,smoothstep(.42,.45,w.x));h=mix(h,mix(.62,.38,smoothstep(.39,.43,w.y)),smoothstep(.55,.59,w.x));
vec3 escuro=mix(c*vec3(.62,.70,.86),vec3(.30,.38,.54)*(y*.16+.03),q);c=mix(escuro,c,mix(luz,smoothstep(h,h+.3,luz),q));}
return c;}
void main(){vec3 p=mix(texture2D(a,u).rgb,texture2D(b,u).rgb,m);
if(temFoto>.0&&f<.999){vec4 q=mix(vec4(0.,0.,1.,1.),r,f);vec2 s=q.zw-q.xy,v=(u-q.xy)/s;float k=s.x/s.y*AR/FT;
vec2 w=v-.5;w*=k<1.?vec2(k,1.):vec2(1.,1./k);w+=.5;
vec2 raio=vec2(.0113,.0174)*smoothstep(0.,.25,f),e=abs(u-(q.xy+q.zw)*.5)-s*.5+raio;float d=length(max(e/max(raio,vec2(1e-5)),0.))-1.;float g=fwidth(d);
float dentro=f<=.0?1.:1.-smoothstep(-g,g,d);dentro*=1.-smoothstep(.97,.999,f);
vec2 ne=abs(u-vec2(.5,.0))-vec2(.061,.0373)+vec2(.0075,.0115);float nd=length(max(ne/vec2(.0075,.0115),0.))-1.,ng=fwidth(nd);
vec3 fo=mix(casa(w),vec3(.012),(1.-smoothstep(-ng,ng,nd))*n);
p=mix(p,fo,dentro);}
gl_FragColor=vec4(p*l,1.);}`;
// As outras aberturas (img/aberturas): N-antes passa a N-foto segundo o N-mapa (R: hora de acender, G: céu, B: água).
// farol: x, y e se roda. deriva: as nuvens andam. propria: a foto fica na ficha; senão, encolhe e transforma-se na casa da ficha.
const CASA = `uniform sampler2D antes,mapa;uniform vec3 farol;uniform float deriva;
vec3 par(sampler2D s,vec2 w,vec2 d,float a,float b,vec2 gx,vec2 gy){return deriva<.5||d.x<.00002?textureGrad(s,w,gx,gy).rgb:mix(textureGrad(s,w+d*(a-.5),gx,gy).rgb,textureGrad(s,w+d*(b-.5),gx,gy).rgb,abs(a*2.-1.));}
vec3 casa(vec2 w){vec4 mp=texture2D(mapa,w);float k=t*.04;vec2 d=vec2(.03,.003)*mp.g;
w+=mp.b*vec2(sin(w.y*240.+t*1.5+sin(w.x*34.+t*.6)*1.6)*.0010,sin(w.y*150.-t*1.2+w.x*26.)*.0008);
vec2 gx=dFdx(w)*.7071,gy=dFdy(w)*.7071;float acesa=luz<.999?smoothstep(mp.r,mp.r+.3,luz):1.;
vec3 c=acesa>.0?par(foto,w,d,fract(k),fract(k+.5),gx,gy):vec3(0.);
if(acesa<1.)c=mix(par(antes,w,d,fract(k),fract(k+.5),gx,gy),c,acesa);
if(farol.z>.0){float on=smoothstep(.72,1.,luz),g=t*.55;vec2 p=(w-farol.xy)*vec2(1.5,1.);float dl=length(p);vec3 am=vec3(1.,.88,.62);
for(int i=0;i<2;i++){float a=g+float(i)*3.14159,co=cos(a),si=sin(a),x=p.x*sign(co),L=.12+1.25*abs(co),mei=.0035+x*(.030+.022*max(si,0.)),y=p.y-x*.05*si;
float fx=step(0.,x)*(1.-smoothstep(.0,L,x))*exp(-pow(y/mei,2.)*1.4)*smoothstep(.02,.35,abs(co));c+=am*fx*.55*on*mp.g;}
float fr=pow(max(abs(sin(g)),0.),24.);c+=am*on*(exp(-dl*dl*9000.)*1.2+exp(-dl*46.)*(.35+.9*fr)+exp(-dl*9.)*.10*(.4+fr));}
return c;}
`;
const troca = f => f.replace(/vec3 casa\(vec2 w\)\{[\s\S]*?return c;\}\n/, CASA).replace('uniform vec4 r;', 'uniform vec4 r;uniform float propria;')
  .replace('&&f<.999', '&&(f<.999||propria>.5)').replace('dentro*=1.-smoothstep(.97,.999,f);', 'dentro*=propria>.5?temFoto:1.-smoothstep(.97,.999,f);')
  .replace('p=mix(p,fo,dentro);', 'if(propria<.5)fo=mix(fo,texture2D(a,r.xy+clamp(v,0.,1.)*(r.zw-r.xy)).rgb,smoothstep(.35,.85,f));p=mix(p,fo,dentro);');
const VERT = 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';

export async function criar(canvas, { base, final, ficha, avisado, foto, abertura, conversa, aviso, dprMax = 2, leve = false }) {
  const r = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  r.toneMapping = ACESFilmicToneMapping; r.toneMappingExposure = 1.08; r.setClearColor(0x0e0e0c, 1); r.autoClear = false;
  const cena = new Scene(), cam = new PerspectiveCamera(FOV, 1, .05, 60), camF = new PerspectiveCamera(FOV, 1, .05, 60), tl = new TextureLoader();
  // leve (telemóvel): as imagens entram na placa gráfica do tamanho a que lá se veem, e não do tamanho do computador
  // Fora do Safari e do Firefox a imagem é aberta fora do fio principal; e cada uma entra na placa gráfica à vez, para o carregamento não parar a página
  const solta = typeof createImageBitmap === 'function' && /chrom(e|ium)\//i.test(navigator.userAgent); let vez = Promise.resolve();
  const abrir = async u => { if (solta) try { const q = await fetch(u); if (q.ok) { const t = new Texture(await createImageBitmap(await q.blob(), { premultiplyAlpha: 'none' })); t.needsUpdate = true; return t; } } catch {} return tl.loadAsync(u); };
  const entrar = t => (vez = vez.then(() => new Promise(ok => setTimeout(() => { r.initTexture(t); ok(); }, 0))));
  const tex = async (u, cor = NoColorSpace, max = 1240) => {
    const t = await abrir(u), i = t.image, k = leve ? max / Math.max(i.width, i.height) : 1; t.colorSpace = cor; t.anisotropy = leve ? 2 : 8;
    if (k < 1) { const z = document.createElement('canvas'); z.width = Math.round(i.width * k); z.height = Math.round(i.height * k); const c = z.getContext('2d'); c.imageSmoothingQuality = 'high'; c.drawImage(i, 0, 0, z.width, z.height); t.image = z; t.onUpdate = () => { t.onUpdate = null; z.width = z.height = 0; }; }   // já na placa gráfica, a cópia larga-se: no Safari ocupava o dobro
    return t;
  };
  const sufixo = leve ? '-t.webp' : '.webp';                         // versões pequenas: npm run imagens
  const draco = new DRACOLoader().setDecoderPath(base + 'lib/draco/'), gl = new GLTFLoader().setDRACOLoader(draco);
  const [glb, mesaT, ao, letras, finalT, convT, avT, fichaT, avisT, fotoT, abT, onde] = await Promise.all([gl.loadAsync(base + 'modelo/cena.glb'), tex(base + 'modelo/secretaria' + sufixo, SRGBColorSpace, 1024), tex(base + 'modelo/ao' + sufixo, NoColorSpace, 1024), tex(base + 'modelo/teclado' + sufixo, SRGBColorSpace, 1536), final ? tex(final) : null, Promise.all(conversa.map(u => tex(u, NoColorSpace, 1566))), Promise.all(aviso.map(u => tex(u, NoColorSpace, 1566))), tex(ficha), tex(avisado), tex(foto, NoColorSpace, 1800), abertura ? Promise.all([tex(abertura.antes, NoColorSpace, 1800), tex(abertura.mapa)]) : [], fetch(base + 'img/foto.json').then(r => r.json())]);
  draco.dispose(); mesaT.flipY = ao.flipY = letras.flipY = false;

  // estúdio: painéis de luz só para os reflexos
  const est = new Scene(), painel = (x, y, z, w, h, cor, f) => { const m = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ color: new Color(cor).multiplyScalar(f), side: DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); est.add(m); };
  est.add(new Mesh(new BoxGeometry(40, 40, 40), new MeshBasicMaterial({ color: 0x1a1613, side: BackSide })));
  painel(1, 5.5, -11, 18, 9, '#fff4e8', .5); painel(-7, 7, -1, 7, 4, '#fff1e2', 7); painel(8, 4, -6, 2, 8, '#e4e9f2', 6); painel(0, 9, -7, 12, 1.6, '#ffffff', 4); painel(3, 5, 11, 11, 4, '#fff0e2', 2.6); painel(-9, 2.5, 7, 3, 5, '#ffe9d6', 2.2);
  const pm = new PMREMGenerator(r); cena.environment = pm.fromScene(est, .03).texture; pm.dispose();
  const sol = new DirectionalLight('#ffeedd', .8); sol.position.set(-5, 6, -1.5); cena.add(sol);

  const g = glb.scene; cena.add(g); g.updateMatrixWorld(true);
  const ecraMat = (a, b) => new ShaderMaterial({ uniforms: { a: { value: a }, b: { value: b }, m: { value: 0 }, l: { value: 1 }, foto: { value: fotoT }, f: { value: 1 }, t: { value: 0 }, r: { value: new Vector4(...onde) }, temFoto: { value: 0 }, luz: { value: 1 }, n: { value: 1 } }, vertexShader: VERT, fragmentShader: FRAG, toneMapped: false });
  const ecras = [fichaT, avisT, fotoT, ...abT, ...convT, ...avT]; if (finalT) ecras.push(finalT); for (const x of ecras) x.flipY = false;
  for (const x of [mesaT, ao, letras, ...ecras]) await entrar(x);
  let pc, tel, telEcra, mesaM;
  g.traverse(o => {
    if (o.name === 'telemovel') tel = o;
    if (!o.isMesh) return;
    const nome = o.material.name; if (/^(aluminio|borracha|tecla|vidro|sulco|caneta|trackpad|aco|costas|antena)$/.test(nome)) o.material.side = FrontSide;   // o avesso das peças fechadas nunca se vê
    if (nome === 'madeira') o.material = mesaM = new MeshBasicMaterial({ map: mesaT, toneMapped: false, transparent: true, depthWrite: false }), o.renderOrder = -2, mesaM;
    else if (nome === 'letras') o.material = new MeshBasicMaterial({ map: letras, transparent: true, opacity: .85, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2 });
    else if (nome === 'ecra') { if (o.name.startsWith('ecra_pc')) pc = o; else telEcra = o; }
    else if (o.geometry.attributes.uv && o.parent !== tel && !o.parent?.name.startsWith('telemovel')) { o.material.aoMap = ao; if (nome === 'aluminio' || nome === 'trackpad') o.material.color.multiplyScalar(.66); if (nome === 'tecla') o.material.envMapIntensity = .45; o.material.needsUpdate = true; }
  });
  // vidro por cima dos ecrãs: só acrescenta o reflexo do estúdio, e apaga-se quando o ecrã fica de frente
  const vidro = de => { const v = new Mesh(de.geometry, new MeshStandardMaterial({ color: 0, roughness: .06, metalness: 0, transparent: true, opacity: 0, blending: AdditiveBlending, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 })); v.renderOrder = 3; de.add(v); return v; };
  const brilho = (v, o) => { v.material.opacity = o; v.visible = o > .002; };   // reflexo a zero não se desenha: custava um ecrã inteiro de luz para nada
  const mPc = pc.material = ecraMat(fichaT, avisT), vPc = vidro(pc);
  mPc.uniforms.temFoto.value = 1; pc.renderOrder = -5;   // o ecrã desenha-se primeiro: o portátil que fica tapado por trás dele já não gasta placa gráfica
  let filme;
  if (abertura) {
    mPc.fragmentShader = troca(FRAG);
    Object.assign(mPc.uniforms, { antes: { value: abT[0] }, mapa: { value: abT[1] }, farol: { value: new Vector3(...(abertura.farol || [0, 0]), abertura.farol ? 1 : 0) }, deriva: { value: +!!abertura.deriva }, propria: { value: +!!abertura.ficha } });
    if (abertura.filme) {                                            // o vídeo começa na mesma imagem; se não puder tocar, fica a fotografia
      filme = Object.assign(document.createElement('video'), { muted: true, loop: true, playsInline: true, preload: 'auto', src: abertura.filme });
      filme.addEventListener('playing', () => { const v = new VideoTexture(filme); v.colorSpace = NoColorSpace; v.flipY = false; mPc.uniforms.foto.value = v; }, { once: true });
    }
  }
  const centro = new Box3().setFromObject(pc).getCenter(new Vector3());
  const mesaPos = tel.position.clone(), escala = tel.scale.clone();
  // o telemóvel deitado olha para cima (eixo Y); de pé tem de olhar para a câmara (eixo Z)
  const deDeitado = new Quaternion().setFromEuler(new Euler(Math.PI / 2, 0, 0));
  // o da secretária fica apagado; os da segunda secção são cópias, cada uma com o seu ecrã
  telEcra.visible = false;
  const frente = new Scene(); frente.environment = cena.environment; frente.environmentIntensity = 2.1; // passagem à parte, sempre à frente da secretária
  const naMao = lista => { const o = tel.clone(true); frente.add(o); let e; o.traverse(x => { if (x.name === telEcra.name) e = x; }); e.visible = true; e.material = ecraMat(lista[0], lista[0]); e.renderOrder = -5; o.visible = false; return { o, m: e.material, v: vidro(e), lista }; };
  const maos = { A: naMao(convT), B: naMao(avT) };
  const luzTel = new DirectionalLight('#fff1e2', 0); luzTel.position.set(4, 7, 9); frente.add(luzTel);

  const cs = document.createElement('canvas'); cs.width = cs.height = 128; const cx = cs.getContext('2d'), gr = cx.createRadialGradient(64, 64, 10, 64, 64, 64);
  gr.addColorStop(0, 'rgba(0,0,0,.9)'); gr.addColorStop(.55, 'rgba(0,0,0,.6)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); cx.fillStyle = gr; cx.fillRect(0, 0, 128, 128);
  const sombra = new Mesh(new PlaneGeometry(1.1, 1.85), new MeshBasicMaterial({ map: new CanvasTexture(cs), transparent: true, depthWrite: false, toneMapped: false }));
  sombra.rotation.set(-Math.PI / 2, 0, -14 * Math.PI / 180); sombra.position.set(mesaPos.x + .03, .004, mesaPos.z + .03); cena.add(sombra);

  // enquanto a fotografia tapa tudo, só se desenha o ecrã: o portátil e a mesa ficam por trás e não se veem
  const resto = [sombra]; g.traverse(o => { if (o.isMesh && o !== pc && o !== telEcra && o.parent !== pc && !o.getObjectById(pc.id)) resto.push(o); });
  let W = 1, H = 1, so = false;
  const RAD = Math.PI / 180, p2 = new Vector3(), q2 = new Quaternion(), e1 = new Euler();
  const api = {
    sujo: true,
    nitidez(v) { dprMax = v; api.medir(W, H); },
    dormir() { r.setSize(1, 1, false); },                            // longe do ecrã devolve a memória do desenho; medir() acorda-a
    medir(w, h) { W = w; H = h; r.setPixelRatio(Math.min(devicePixelRatio, dprMax)); r.setSize(w, h, false); cam.aspect = camF.aspect = w / h; camF.updateProjectionMatrix(); api.sujo = true; },
    /* s: hs altura do ecrã do portátil em px, cx/cy centro do alvo em px, az/el em graus, tx/ty/tz desvio do alvo,
       foto 0..1 (ecrã inteiro → ficha), avisado 0..1, claro 0..1 (→ pipeline), acende 0..1, tempo em segundos (nuvens)
       A e B, os telemóveis: ver 0/1, w largura do ecrã em px, x/y centro, yaw/pitch/roll, p passo na lista de ecrãs, l brilho, est esticar; rx/ry rato */
    desenhar(s, tempo = 0) {
      const d = H * ECRA[1] / (2 * TAN * s.hs), az = s.az * RAD, el = s.el * RAD;
      const ax = centro.x + s.tx, ay = centro.y + s.ty, azz = centro.z + s.tz;
      cam.position.set(ax + d * Math.cos(el) * Math.sin(az), ay + d * Math.sin(el), azz + d * Math.cos(el) * Math.cos(az)); cam.lookAt(ax, ay, azz);
      const ox = W / 2 - s.cx, oy = H / 2 - s.cy; cam.setViewOffset(W, H, ox, oy, W, H); cam.updateMatrixWorld();
      for (const nome of ['A', 'B']) {
        const h = maos[nome], c = s[nome]; h.o.visible = c.ver > 0; if (!h.o.visible) continue;
        const z = H * TEL[0] / (2 * TAN * c.w), u = 2 * TAN * z / H, vivo = c.vivo ?? 1;
        const livre = Math.min(1, (Math.abs(c.yaw) + Math.abs(c.pitch)) / 6);
        q2.setFromEuler(e1.set((c.pitch + s.ry * 3 * vivo) * RAD, (c.yaw + s.rx * 5 * vivo) * RAD, c.roll * RAD));
        h.o.quaternion.copy(q2).multiply(deDeitado);
        h.o.position.set((c.x - W / 2) * u, -(c.y - H / 2) * u, -z).add(p2.set(0, 0, -.0436).applyQuaternion(q2));
        h.o.scale.copy(escala); h.o.scale.z *= c.est || 1;
        const i = Math.min(h.lista.length - 1, Math.floor(c.p)), U = h.m.uniforms; U.a.value = h.lista[i]; U.b.value = h.lista[Math.min(h.lista.length - 1, i + 1)]; U.m.value = c.p - i; U.l.value = c.l ?? 1;
        brilho(h.v, .75 * livre);
      }
      luzTel.intensity = 1.3;
      const P = mPc.uniforms, fim = s.claro > 0; P.a.value = fim ? avisT : fichaT; P.b.value = fim && finalT || avisT; P.m.value = fim ? s.claro : s.avisado; P.f.value = s.foto; P.t.value = tempo; P.luz.value = s.acende; P.n.value = s.recorte; if (abertura?.ficha) P.temFoto.value = fim ? 1 - s.claro : 1;
      brilho(vPc, .5 * Math.min(1, Math.abs(s.az) / 12));
      mesaM.opacity = 1 - s.fundo; sombra.visible = s.fundo < .5; const tapa = leve && !s.recorte && s.hs >= H; if (tapa !== so) { so = tapa; for (const o of resto) o.visible = !so; } if (so) sombra.visible = false; r.clear(); if (s.fundo < 1) r.render(cena, cam);
      if (maos.A.o.visible || maos.B.o.visible) { r.clearDepth(); r.render(frente, camF); } api.sujo = false;
    },
    get filme() { return filme; },
    fim() { filme?.pause(); r.dispose(); },
  };
  return api;
}
