(() => {
const $ = s => document.querySelector(s);
let mexeu = false;
const dedo = matchMedia('(pointer: coarse)').matches;                   // com o dedo o scroll já é suave: a cena segue-o ao pixel, sem atraso
const palco = $('#palco'), texto = $('#texto'), crm = $('#crm'), janela = $('#janela'), el = $('#fc');
gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });
const BASE = new URL('.', document.currentScript.src).href, img = n => `${BASE}img/${document.documentElement.lang === 'en' && /^(ecra|tel)-/.test(n) ? 'en/' : ''}${n}.webp`;
// medidas a que o CRM é desenhado antes de ser escalado ao ecrã 3D; as mesmas de fonte/texturas.cjs
const DESENHOS = { largo: [1240, 805], estreito: [1000, 649], alto: [360, 783], baixo: [330, 640] };
const AR = 1.5403, TELAR = 1.4552 / .669;                             // proporções dos ecrãs do modelo
const temGL = () => { try { return !!document.createElement('canvas').getContext('webgl2'); } catch { return false; } };
const AB = window.ABERTURA;                                          // a fotografia de abertura (pagina-inicial/aberturas.js); sem ela, a casa de sempre
const mm = gsap.matchMedia();
let demo, irAoCrm = () => crm.scrollIntoView({ block: 'center' });
const montar = (tel, curto = false) => { const novo = el.cloneNode(false); $('#fc').replaceWith(novo); demo = MaxCRM(novo, { modo: tel ? 'telemovel' : 'computador', curto }); };
montar(innerWidth < 860, innerWidth >= 860 && innerWidth < 1180);

if (temGL()) mm.add({ mexe: '(prefers-reduced-motion: no-preference) and (min-height: 540px)', estreito: '(max-width: 859px)' }, ctx => {
  if (!ctx.conditions.mexe) return;
  const tel = ctx.conditions.estreito, raiz = document.documentElement, tela = $('#cena');
  // PASSO: quanto se anda (em % da altura da janela) por cada unidade da linha de tempo
  const PASSO = tel ? 36 : 38, FIM = tel ? 15.2 : 17.4, SOBE = FIM - 100 / PASSO;
  raiz.style.setProperty('--alt', FIM * PASSO + 100); raiz.classList.add('anima');
  let cena, morto = false, desenho, rolou = -1e3, olho, dorme = false;
  const mao = o => ({ ver: 0, w: 100, x: 0, y: 0, yaw: 0, pitch: 0, roll: 0, p: 0, l: 1, est: 1, vivo: 1, ...o });
  const m = {}, s = { az: 0, el: 18, tx: 0, ty: 0, tz: 0, foto: 0, avisado: 0, claro: 0, recorte: 0, fundo: 0, foge: 0, acende: scrollY > 40 ? 1 : 0, rx: 0, ry: 0, A: mao(), B: mao() };

  const medir = () => {
    const w = palco.clientWidth, f = palco.clientHeight, x = palco.appendChild(document.createElement('div')); x.style.cssText = 'position:absolute;height:100svh';
    const h = Math.min(f, x.offsetHeight || f); x.remove(); Object.assign(m, { w, h, f });   // h: o que se vê com a barra do browser aberta; f: o ecrã todo
    m.cobre = Math.max(f, w / AR) * 1.004;                             // o ecrã do portátil enche a janela
    m.cx0 = tel ? w / 2 + (.5 - (AB?.foco ?? .3)) * m.cobre * AR * Math.min(1, Math.max(0, (m.cobre * AR - w) / w)) : w / 2;  // ao alto, enquadra a sala iluminada
    if (tel) {
      const cabe = ([a, b]) => Math.min((w - 40) / a, (h - 100) / b, 1.25);
      desenho ||= cabe(DESENHOS.alto) * 360 >= 300 ? 'alto' : 'baixo';
      const [a, b] = DESENHOS[desenho], e = cabe([a, b]);
      m.W = a * e; m.H = b * e; m.y = 80 + (h - 100 - m.H) / 2; m.est = b / a / TELAR;
      m.meio = Math.min(w * .4, h * .25);
      m.tw = Math.min(w * .62, h * .6 / TELAR, (h - 296) / TELAR); m.ty = h - 22 - m.tw * TELAR / 2;
    } else {
      const H = Math.min(805, h - 216, (w - 84) / AR);
      desenho ||= H > 610 ? 'largo' : 'estreito';
      const [a, b] = DESENHOS[desenho];
      m.H = H; m.W = H / b * a; m.y = 98 + Math.max(0, (h - 216 - H) * .4);
      m.meio = Math.min(h * .45, w * .275);
      m.tw = Math.min(h * .68 / TELAR, w * .18); m.ty = h * .54;          // um telemóvel, abaixo da barra
      m.par = Math.min(h * .6 / TELAR, w * .16);                       // os dois lado a lado
      // o balão que explica cada área fica à esquerda do portátil, se houver lugar; senão, por baixo
      const livre = w - m.W, lado = livre >= 290; m.bal = lado ? Math.min(270, livre - 84) : 0; m.cx = lado ? Math.max(w / 2, m.bal + 44 + m.W / 2) : w / 2;
      palco.classList.toggle('balao-lado', lado); palco.style.setProperty('--cx', m.cx + 'px'); palco.style.setProperty('--bal', m.bal + 'px'); palco.style.setProperty('--bal-x', m.cx - m.W / 2 - m.bal - 20 + 'px'); palco.style.setProperty('--bal-y', m.y + m.H + 'px');
    }
    const [a, b] = DESENHOS[desenho]; m.a = a; m.b = b;
    crm.style.width = a + 'px'; crm.style.setProperty('--mx-h', b + 'px');
    janela.style.borderRadius = tel ? `${a * .154}px / ${b * .0709}px` : `${a * .0089}px ${a * .0089}px 0 0`;
    if (!dorme) cena?.medir(w, f);
  };
  medir(); montar(tel, desenho === 'estreito');
  const v = f => () => f(m);
  Object.assign(s, { hs: m.cobre, cx: m.cx0, cy: m.f / 2 });

  const tl = gsap.timeline({
    defaults: { ease: 'sine.inOut' },
    scrollTrigger: { trigger: '#topo', start: 'top top', end: 'bottom bottom', scrub: dedo ? true : .15, invalidateOnRefresh: true, onRefreshInit: medir, onUpdate: st => { if (dedo) seguir(st); } },
    onUpdate: estado,
  });
  const entra = (q, t) => tl.fromTo(q, { autoAlpha: 0, y: 36 }, { autoAlpha: 1, y: 0, duration: .7, ease: 'power2.out' }, t);
  const sai = (q, t) => tl.to(q, { autoAlpha: 0, y: -36, duration: .5, ease: 'power1.in' }, t);
  // 1. a casa enche o ecrã; ao primeiro scroll vê-se que está num portátil  2. a fotografia encolhe para a ficha do CRM
  // 3. os compradores são avisados  4. mexe-se no CRM (no telemóvel, no fim)  5. dois telemóveis: a cliente e a consultora
  tl.fromTo([texto, $('#avisos')].filter(Boolean), { autoAlpha: 1, y: 0 }, { autoAlpha: 0, y: -60, duration: .5, ease: 'power1.in' }, .05)
    .fromTo('#veu', { opacity: 1 }, { opacity: 0, duration: .6, ease: 'none' }, .05)
    .fromTo(s, { recorte: 0 }, { recorte: 1, duration: .25, ease: 'none' }, .1)
    .fromTo(s, { hs: v(m => m.cobre), az: 0, el: 18, tx: 0, ty: 0, tz: 0, cx: v(m => m.cx0), cy: v(m => m.f / 2) },
      tel ? { hs: v(m => m.meio), az: 17, el: 24, ty: -.42, tz: .4, cx: v(m => m.w / 2), cy: v(m => m.h * .5), duration: 1.7, ease: 'power2.out' }
          : { hs: v(m => m.meio), az: 31, el: 17, tx: -.02, ty: -.4, tz: .3, cx: v(m => m.w / 2), cy: v(m => m.h * .53), duration: 1.7, ease: 'power2.out' }, 0)
    .to(s, { az: tel ? 4 : 13, duration: 2.1, ease: 'sine.inOut' }, 1.7)
    .fromTo(s, { foto: 0 }, { foto: 1, duration: 1, ease: 'power2.inOut' }, 1.35)
    .fromTo(s, { avisado: 0 }, { avisado: 1, duration: .25, ease: 'none' }, 2.75);
  let troca, fimMexer;
  if (tel) {
    troca = 10.02; fimMexer = SOBE;
    tl.to(s, { cy: v(m => -m.h * .7), duration: 1.6, ease: 'power1.in' }, 3.6)
      .fromTo(s, { fundo: 0 }, { fundo: 1, duration: .5, ease: 'none' }, 4.7)
      .set(s.A, { ver: 1 }, 4.1)
      .fromTo(s.A, { w: v(m => m.tw), x: v(m => m.w * .5), y: v(m => m.h * 1.7), yaw: -34, pitch: 10, roll: -8 }, { y: v(m => m.ty), yaw: -13, pitch: 3, roll: -2, duration: 1.4, ease: 'power2.out' }, 4.1);
    entra('#t1', 4.7);
    tl.to(s.A, { p: 1, duration: .25, ease: 'none' }, 5.4).to(s.A, { p: 2, duration: .25, ease: 'none' }, 6.1).to(s.A, { yaw: -6, duration: 1.4 }, 5.4);
    sai('#t1', 6.9);
    tl.to(s.A, { x: v(m => -m.w * .6), yaw: 30, roll: -10, duration: 1.3, ease: 'power1.in' }, 6.9).set(s.A, { ver: 0 }, 8.2)
      .set(s.B, { ver: 1 }, 7.1)
      .fromTo(s.B, { w: v(m => m.tw), x: v(m => m.w * 1.6), y: v(m => m.ty), yaw: -40, pitch: 4, roll: 8 }, { x: v(m => m.w * .5), yaw: -10, pitch: 3, roll: 1, duration: 1.3, ease: 'power2.out' }, 7.1);
    entra('#t2', 7.5);
    tl.to(s.B, { p: 1, duration: .25, ease: 'none' }, 8);
    sai('#t2', 9);
    tl.to(s.B, { w: v(m => m.W), y: v(m => m.y + m.H / 2), est: v(m => m.est), yaw: 0, pitch: 0, roll: 0, vivo: 0, duration: 1 }, 9)
      .set(s.B, { p: 2 }, troca + .4)   // o ecrã bloqueado abre direto no CRM verdadeiro; a imagem igual só entra por trás, já tapada
      .fromTo(s, { foge: 0 }, { foge: v(m => m.f), duration: FIM - SOBE, ease: 'none' }, SOBE);   // sai do ecrã a imagem já desenhada, sem voltar a desenhar o telemóvel
  } else {
    troca = 5.7; fimMexer = 8.1;
    tl.to(s, { hs: v(m => m.H), az: 0, el: 18, tx: 0, ty: 0, tz: 0, cx: v(m => m.cx), cy: v(m => m.y + m.H / 2), duration: 1.8 }, 3.8)
      .fromTo(s, { claro: 0 }, { claro: 1, duration: .35, ease: 'none' }, 4.5)
      .fromTo('#dica', { autoAlpha: 0 }, { autoAlpha: 1, duration: .3, ease: 'none' }, 5.8).to('#dica', { autoAlpha: 0, duration: .3, ease: 'none' }, 7.8)
      .fromTo('#balao', { autoAlpha: 0 }, { autoAlpha: 1, duration: .3, ease: 'none' }, 5.8).to('#balao', { autoAlpha: 0, duration: .3, ease: 'none' }, 7.9)
      .to(s, { cy: v(m => -m.H * 2.15), duration: 2.2, ease: 'sine.in' }, 8.2)
      .fromTo(s, { fundo: 0 }, { fundo: 1, duration: .6, ease: 'none' }, 9.8)
      .set(s.A, { ver: 1 }, 9.5)
      .fromTo(s.A, { w: v(m => m.tw), x: v(m => m.w * .7), y: v(m => m.h * 1.75), yaw: -38, pitch: 12, roll: -9 }, { y: v(m => m.ty), yaw: -17, pitch: 4, roll: -3, duration: 1.3, ease: 'power2.out' }, 9.5);
    entra('#t1', 10.1);
    tl.to(s.A, { p: 1, duration: .2, ease: 'none' }, 10.8).to(s.A, { p: 2, duration: .2, ease: 'none' }, 11.4);
    sai('#t1', 11.9);
    tl.to(s.A, { w: v(m => m.par), x: v(m => m.w * .605), y: v(m => m.h * .53), yaw: 12, pitch: 3, roll: -2, duration: 1.2 }, 11.8)
      .set(s.B, { ver: 1 }, 11.6)
      .fromTo(s.B, { w: v(m => m.par), x: v(m => m.w * .825), y: v(m => m.h * 1.6), yaw: -40, pitch: 12, roll: 9 }, { y: v(m => m.h * .55), yaw: -13, pitch: 3, roll: 2, duration: 1.2, ease: 'power2.out' }, 11.6);
    entra('#t2', 12.5);
    tl.to(s.B, { p: 1, duration: .25, ease: 'none' }, 13.3)
      .to([s.A, s.B], { y: '-=' + m.h, duration: FIM - SOBE, ease: 'none' }, SOBE + .25)
      .to('#t2', { y: v(m => -m.h), duration: FIM - SOBE, ease: 'none' }, SOBE + .25);
  }
  // o CRM em HTML entra por cima da imagem igual, já parada, e depois segue o aparelho para fora do ecrã
  // no telemóvel o CRM está sempre pintado e no sítio, mas transparente: assim aparece logo. Pintado só na altura de aparecer, parava o scroll
  if (tel) tl.fromTo(crm, { opacity: .001 }, { opacity: 1, duration: .35, ease: 'none', immediateRender: true }, troca);
  else tl.fromTo(crm, { autoAlpha: 0 }, { autoAlpha: 1, duration: .2, ease: 'none', immediateRender: true }, troca);
  if (!tel) tl.set(crm, { autoAlpha: 0 }, 9.95);
  tl.to({}, { duration: .01 }, FIM - .01);

  if (tel) crm.style.setProperty('will-change', 'transform,opacity', 'important');   // camada própria do princípio ao fim, mesmo com .longe
  let chegou = false, fuga = 0; const antes = [];
  const mudou = () => { let i = 0, d = false; for (const o of [s, s.A, s.B]) for (const k in o) { const x = o[k]; if (typeof x !== 'number' || k === 'foge') continue; if (antes[i] !== x) { antes[i] = x; d = true; } i++; } return d; };   // se nada mexeu, não se volta a desenhar
  function estado() {
    const t = tl.time(), w = tel ? m.W : s.hs * AR;                 // de frente, o ecrã 3D é um retângulo: o CRM segue-o
    if (tel || t >= troca) { const k = w / m.a; crm.style.transform = `translate(${(tel ? m.w / 2 : s.cx) - w / 2}px,${(tel ? m.y + m.H / 2 - s.foge : s.cy) - m.b * k / 2}px) scale(${k})`; }
    if (t >= troca !== chegou) { chegou = t >= troca; if (chegou) explicar(mexeu ? demo.vista : 'demo', !mexeu || !tel); }
    if (tel && (t < troca || t > fimMexer + .15)) $('#balao')?.classList.remove('visto');   // ao voltar para trás a etiqueta não fica esquecida
    else if (tel && !mexeu) $('#balao')?.classList.add('visto');
    const quieto = t < troca + (tel ? .35 : .15) || t > fimMexer + .3; if (crm.inert !== quieto) crm.inert = quieto;
    if (!tel) { const parte = t > fimMexer - .2 ? 'transform' : ''; if (crm.style.willChange !== parte) crm.style.willChange = parte; }   // ao sair do ecrã anda numa camada só, sem voltar a ser pintado
    if (tel && fuga !== s.foge) tela.style.transform = (fuga = s.foge) ? `translateY(${-fuga}px)` : '';
    if (cena && mudou()) cena.sujo = true;
  }
  estado();

  const alvo = { x: 0, y: 0 }, rato = e => { if (e.pointerType === 'mouse') { alvo.x = e.clientX / innerWidth * 2 - 1; alvo.y = e.clientY / innerHeight * 2 - 1; } };
  addEventListener('pointermove', rato, { passive: true });
  // Parada, a página só redesenha as nuvens 25 vezes por segundo; e se a placa gráfica não acompanhar, a cena perde um pouco de nitidez até acompanhar
  // (mede-se logo enquanto as luzes se acendem, antes do primeiro scroll). Se perder nitidez não ajudar, o travão é outro (poupança de bateria, por exemplo) e a nitidez volta
  const base = Math.max(1.25, Math.min(2, Math.sqrt(8e6 / (m.w * m.f)))), ip = !!window.DEDO?.ativo, NIT = tel ? ip ? [2, 1.5, 1.25] : [1.5, 1.25, 1] : [base, Math.max(1, base * .8), Math.max(1, base * .62)]; let nit = 0, ult = 0, vez = 0, soma = 0, n = 0, lenta = 0, baixa = false;
  const ritmo = agora => {
    const d = agora - vez; vez = agora; if (d > 90 || !cena.sujo && s.acende === 1) return; soma += d; if (++n < 24) return;
    const x = soma / n; soma = n = 0;
    if (lenta < 0 || baixa) return;
    if (lenta && x > lenta * .9) { nit--; lenta = -1; baixa = true; } else if (x > (ip ? 18.8 : 21) && nit < 2) { lenta = x; nit++; baixa = true; } else lenta = 0;
  };
  // com o dedo: a linha de tempo vai logo para onde o dedo já está (dedo.js), e desenha-se uma vez
  function seguir(st) {
    if (morto) return; rolou = performance.now();
    if (window.DEDO?.ativo && st.end > st.start) st.animation.progress(Math.min(1, Math.max(0, (DEDO.y() - st.start) / (st.end - st.start))));
    passo(gsap.ticker.time, true);
  }
  if (dedo) window.DEDO?.ouvir(() => { if (!morto) seguir(tl.scrollTrigger); });
  function passo(seg, veio) {
    const agora = performance.now(), scroll = veio === true;           // o relógio do GSAP também passa aqui um segundo valor (um número): só o scroll manda true
    if (cena && !dorme) {
      if (scroll || !dedo && cena.sujo || s.acende > 0 && s.acende < 1) ritmo(agora);
      if (!scroll) { if (baixa && agora - rolou > 200) { baixa = false; soma = n = 0; cena.nitidez(NIT[nit]); } if (!cena.sujo && s.acende === 1 && s.foto < .97 && agora - ult < 38) return; }
    }
    if (!scroll && performance.now() - rolou < 80 && !cena?.sujo) return;   // durante o scroll desenha-se uma vez por imagem, já na posição certa
    if (!cena || dorme || tl.scrollTrigger.progress === 1 && !cena.sujo) return;
    if (Math.abs(alvo.x - s.rx) + Math.abs(alvo.y - s.ry) > .004) { s.rx += (alvo.x - s.rx) * .06; s.ry += (alvo.y - s.ry) * .06; if (s.A.ver || s.B.ver) cena.sujo = true; }
    if (cena.sujo || s.foto < .97) cena.desenhar(s, seg), ult = agora;   // as nuvens só mexem enquanto se veem
    const f = cena.filme; if (f) { const ve = s.foto < .97 && !document.hidden; if (ve === f.paused) ve ? f.play().catch(() => {}) : f.pause(); }
  }
  (async () => {
    const { criar } = await import(BASE + 'lib/cena.js?v=5');
    if (morto) return;
    const tex = n => img(n + (tel ? '-t' : ''));                       // no telemóvel, imagens já do tamanho a que lá se veem (npm run imagens)
    const c = await criar(tela, { base: BASE, final: tel ? null : img('ecra-' + desenho), ficha: tex('ecra-ficha'), avisado: tex('ecra-avisado'), foto: AB ? tel ? AB.fotoTel : AB.foto : img(tel ? 'casa-tel' : 'casa'), abertura: AB && { ...AB, antes: tel && AB.antesTel || AB.antes, filme: tel ? AB.filmeTel : AB.filme }, dprMax: NIT[0], leve: tel, conversa: [1, 2, 3].map(n => tex('tel-conversa' + n)), aviso: ['tel-bloqueado', 'tel-aviso', tel && 'ecra-' + desenho].filter(Boolean).map(tex) });
    if (morto) return c.fim();
    // Aquecer: tudo o que vai aparecer (portátil, teclado, ecrãs dos telemóveis) passa já pela placa gráfica, atrás do ecrã de carregamento, para o scroll não parar à espera
    c.medir(m.w, m.f);
    for (let i = 0; i < 3 && !morto; i++) {
      const t = x => mao({ ver: 1, w: m.w * .3, x: m.w * x, y: m.h / 2, yaw: 12, p: i });
      c.desenhar({ ...s, hs: m.meio, cx: m.w / 2, cy: m.h / 2, az: 17, el: 24, ty: -.4, tz: .3, foto: i / 2, claro: i > 1 ? 1 : 0, acende: 1, A: t(.3), B: t(.7) });
      await new Promise(ok => { requestAnimationFrame(ok); setTimeout(ok, 60); });
    }
    if (morto) return c.fim();
    cena = c; cena.desenhar(s); tela.classList.add('pronta'); gsap.ticker.add(passo);
    // passada a abertura, a cena pára e larga a memória; volta a acordar um ecrã antes de se ver
    olho = new IntersectionObserver(es => { const longe = !es.at(-1).isIntersecting; if (longe === dorme) return; dorme = longe; palco.classList.toggle('longe', longe); if (longe) { gsap.ticker.remove(passo); cena.dormir(); } else { cena.medir(m.w, m.f); cena.desenhar(s, gsap.ticker.time); gsap.ticker.add(passo); } }, { rootMargin: '100% 0px' }); olho.observe($('#topo')); document.dispatchEvent(new Event('cena-pronta'));
    AB?.entra && await AB.entra; if (morto) return;                   // as luzes só acendem depois de sair o ecrã de carregamento
    if (!s.acende) gsap.to(s, { acende: 1, duration: AB?.dura || 2.8, delay: .5, ease: 'power1.inOut' });
    tela.addEventListener('webglcontextlost', () => { if (!morto) mm.revert(); }, { once: true });
  })().catch(e => { console.warn('Sem cena 3D, fica a versão parada.', e); document.dispatchEvent(new Event('cena-pronta')); if (!morto) mm.revert(); });

  document.fonts.ready.then(() => { if (!morto) ScrollTrigger.refresh(); });
  irAoCrm = () => { const st = tl.scrollTrigger; scrollTo({ top: st.start + (st.end - st.start) * (troca + .8) / FIM, behavior: 'smooth' }); };
  return () => {
    morto = true; olho?.disconnect(); palco.classList.remove('longe'); tela.style.transform = ''; gsap.ticker.remove(passo); removeEventListener('pointermove', rato); gsap.killTweensOf(s); cena?.fim(); tela.classList.remove('pronta'); raiz.classList.remove('anima');
    crm.inert = false; for (const x of [crm, janela, texto, $('#avisos'), $('#veu'), $('#dica'), $('#balao'), $('#t1'), $('#t2')]) x?.removeAttribute('style');
    // um canvas só dá um contexto WebGL: fica um novo para a próxima vez
    const nova = tela.cloneNode(); tela.replaceWith(nova); irAoCrm = () => crm.scrollIntoView({ block: 'center' });
  };
});

document.querySelectorAll('a[href="#crm"]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); irAoCrm(); }));
$('#nav details')?.addEventListener('click', e => { if (e.target.closest('a')) e.currentTarget.open = false; });

// Balão que explica cada área do CRM: ao lado do portátil; no telemóvel aparece por cima do menu e desaparece sozinho
const AREAS = {
  demo: ['CRM de demonstração', 'Tem tudo o que podemos pôr no seu. Clique à vontade.'],
  demoTel: ['Pode mexer', 'Toque e experimente.'],
  assistente: ['Início', 'Faça uma pergunta como a faria a uma pessoa. O CRM procura nos seus dados e responde.'],
  leads: ['Leads', 'Todos os pedidos novos num só sítio, venham do Idealista, do site ou do Instagram. Vê quem espera e há quanto tempo.'],
  contactos: ['Contactos', 'Compradores e proprietários, com o que cada um procura, o orçamento e se está quente ou frio.'],
  cliente: ['Ficha do cliente', 'Tudo sobre uma pessoa: o que procura, o próximo passo e os imóveis que lhe servem.'],
  pipeline: ['Pipeline', 'O caminho de cada negócio, do primeiro contacto à proposta. Arraste um cliente e o próximo passo fica marcado.'],
  imoveis: ['Imóveis', 'A sua carteira, com o preço, as fotografias e quantos compradores combinam com cada casa.'],
  imovel: ['Ficha do imóvel', 'Os dados da casa e os compradores a quem ela serve. Avisa-os a todos com um toque.'],
  matches: ['Matches', 'O CRM cruza cada casa com o que os clientes procuram e mostra quem combina mais.'],
  agenda: ['Agenda e tarefas', 'Visitas, escrituras e chamadas da semana, com as tarefas de hoje.'],
  mensagens: ['Mensagens', 'WhatsApp, Instagram e SMS numa só caixa. Responde daqui, sem trocar de aplicação.'],
  campanhas: ['Campanhas', 'Uma mensagem para o grupo certo, como os compradores de Cascais ou os contactos parados há seis meses.'],
  automacoes: ['Automações', 'O trabalho repetido que o CRM faz por si: responder, lembrar e procurar casas novas. Liga e desliga aqui.'],
  relatorios: ['Relatórios', 'De onde vêm os clientes, quanto demora a responder e o que mudou desde o mês passado.'],
  equipa: ['Equipa', 'Os negócios, as propostas e o tempo de resposta de cada consultor.'],
  definicoes: ['Definições', 'As fases, os campos e os avisos mudam-se aqui, à maneira da sua agência.'],
  mais: ['Mais', 'As outras áreas do CRM: contactos, imóveis, matches, mensagens e relatórios.'],
};
const balao = $('#balao'); let relogioB;   // ao chegar diz que é uma demonstração; depois do primeiro clique explica cada área
const explicar = (v, mostra = true) => {
  if (!balao || !AREAS[v]) return;
  const b = document.createElement('b'), p = document.createElement('span'); const tel = innerWidth < 860; [b.textContent, p.textContent] = AREAS[tel && v === 'demo' ? 'demoTel' : v]; if (tel) p.textContent = p.textContent.split('. ')[0].replace(/\.?$/, '.'); balao.replaceChildren(b, p);
  const item = crm.querySelector(`.mx-menu [data-v="${{ imovel: 'imoveis', cliente: 'contactos' }[v] || v}"]`), pal = palco.getBoundingClientRect(), r = item?.getBoundingClientRect();
  if (r?.height) { const meio = r.top + r.height / 2 - pal.top, alt = balao.offsetHeight, topo = Math.max(92, Math.min(palco.clientHeight - alt - 20, meio - 34)); balao.style.setProperty('--y', topo + 'px'); balao.style.setProperty('--seta', Math.max(18, Math.min(alt - 18, meio - topo)) + 'px'); }
  else balao.style.setProperty('--y', '36%');
  balao.classList.toggle('demo', v === 'demo'); palco.classList.toggle('fora-pipeline', v !== 'pipeline'); clearTimeout(relogioB); balao.classList.toggle('visto', mostra); if (tel && v !== 'demo') relogioB = setTimeout(() => balao.classList.remove('visto'), 4200);   // o convite fica até a pessoa tocar no CRM
  if (mostra && !matchMedia('(prefers-reduced-motion: reduce)').matches) balao.animate([{ opacity: 0, transform: 'translateX(-8px)' }, { opacity: 1, transform: 'none' }], { duration: 260, easing: 'cubic-bezier(.23,1,.32,1)' });
};
explicar('demo', false);
crm.addEventListener('click', () => { if (innerWidth < 860) { mexeu = true; balao?.classList.remove('visto'); } }, true);   // no telemóvel não pode tapar os botões
crm.addEventListener('crm:vista', e => { mexeu = true; explicar(e.detail); });
balao?.addEventListener('click', () => balao.classList.remove('visto'));

// Pequenas reações a cada gesto no CRM
const FRASES = { avisar: 'Compradores avisados', responder: 'Resposta enviada', perguntar: 'Agenda consultada', mover: ['Seguimento marcado', 'Contacto registado', 'Lembrete marcado', 'Proposta registada'] };
let lado = 0;
crm.addEventListener('crm:acao', ({ detail: d }) => {
  const s = document.createElement('span'), parado = matchMedia('(prefers-reduced-motion: reduce)').matches;
  s.textContent = d.tipo === 'mover' ? FRASES.mover[d.fase] : FRASES[d.tipo];
  $('#reacoes').replaceChildren(s);
  if (innerWidth < 860) Object.assign(s.style, { left: '50%', top: '54px', bottom: 'auto', translate: '-50% 0' });
  else { lado ^= 1; Object.assign(s.style, { right: `${-Math.min(34, (innerWidth - crm.getBoundingClientRect().width) / 2 - 12)}px`, top: lado ? '64%' : '76%' }); }
  gsap.timeline({ onComplete: () => s.remove() })
    .from(s, { opacity: 0, scale: parado ? 1 : .9, y: parado ? 0 : 16, duration: .35, ease: 'back.out(2)' })
    .to(s, { opacity: 0, y: parado ? 0 : -14, duration: .3, ease: 'power2.in' }, 2.6);
});
})();
