// Secções com scroll. Cada cena recebe p, de 0 a 1: quanto já se andou enquanto está presa ao ecrã.
(() => {
const AQUI = new URL('.', document.currentScript.src).href, raiz = document.documentElement, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const lim = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t;
const seg = (p, a, b) => { const t = lim((p - a) / (b - a)); return t * t * (3 - 2 * t); };
const cor = (a, b, t) => `rgb(${a.map((v, i) => Math.round(mix(v, b[i], t))).join()})`;
const PRETO = [14, 14, 12], AREIA = [230, 223, 210], NOITE = [38, 34, 30], CREME = [244, 241, 235];
const sobe = (e, q, d = 24) => { q.style.opacity = e; q.style.transform = `translateY(${(1 - e) * d}px)`; };
let W = innerWidth, H = innerHeight, medidas = 0;   // medidas: sobe sempre que a página muda de tamanho
// Com o dedo o scroll já é suave: as cenas seguem-no ao pixel. Com o rato amacia-se só o salto da roda
const dedo = matchMedia('(pointer: coarse)').matches;

// 1. A frase que se divide: o olhar vai para uma palavra, depois para a outra, e as duas juntam-se
const frase = (() => {
  const s = $('#final'), [um, ou, dois, fim] = s.querySelectorAll('h2 span');
  return p => {
    const a = seg(p, .1, .2) - seg(p, .33, .4), b = seg(p, .36, .44) - seg(p, .57, .63), junta = seg(p, .6, .74), entra = seg(p, 0, .1), lado = W < 768 ? 19 : 24, cresce = W < 768 ? .07 : .16;
    const luz = (x, o) => lim(entra * mix(.92, .16, o) + x * .1) * (1 - seg(p, .69, .75));
    um.style.opacity = luz(a, b); dois.style.opacity = luz(b, a);
    um.style.transform = `translateX(${junta * lado}vw) scale(${1 + a * cresce})`;
    dois.style.transform = `translateX(${-junta * lado}vw) scale(${1 + b * cresce})`;
    ou.style.opacity = entra * (1 - lim(a + b) * .6) * (1 - junta);
    const e = seg(p, .72, .82); fim.style.opacity = e; fim.style.transform = `scale(${mix(.86, 1, e)})`;
  };
})();
// Anúncio: chega pequeno e inclinado, endireita-se e cresce até encher o ecrã; no fim o fundo clareia.
// No telemóvel o vídeo ocupa a largura toda e o título fica por cima; no computador as palavras saem para os lados
const anuncio = (() => {
  const s = $('#anuncio'), fixo = s.firstElementChild, tela = s.querySelector('.tela'), pe = s.querySelector('.pe'), [e1, e2] = s.querySelectorAll('h2 span'), t = s.querySelector('h2'), luz = $('#luz');
  return p => {
    const tel = W < 768, w = tel ? W - 24 : Math.min((H - (H < 500 ? 144 : 190)) * 16 / 9, W * .9), alto = w * .5625, g = seg(p, .03, .46), a = seg(p, 0, .36), k = mix(tel ? .74 : .34, 1, g), meio = tel ? H * .53 : Math.max((H < 500 ? 60 : 88) + alto / 2, H * .5 - 36);
    tela.style.width = w + 'px';
    tela.style.transform = `translate(${W / 2 - w / 2}px,${mix(H * (tel ? .62 : .54), meio, g) - alto / 2}px) perspective(1400px) rotateX(${mix(46, 0, a)}deg) rotateZ(${mix(-13, 0, a)}deg) scale(${k})`;
    const v = seg(p, .34, .46); pe.style.opacity = v; pe.style.visibility = v > .01 ? '' : 'hidden';
    if (tel) { t.style.opacity = 1; t.style.transform = `translateY(${meio - alto / 2 - 36}px) translateY(-100%)`; }
    else { const x = w * k / 2 + W * mix(.03, .05, g); t.style.opacity = 1 - seg(p, .17, .33); t.style.transform = ''; e1.style.transform = `translate(${W / 2 - x}px,${H / 2}px) translate(-100%,-50%)`; e2.style.transform = `translate(${W / 2 + x}px,${H / 2}px) translateY(-50%)`; }
    const c = seg(p, .9, .99); luz.style.opacity = seg(p, .16, .5) * .62 * (1 - c); fixo.style.background = cor(PRETO, AREIA, c); s.style.background = c > .5 ? cor(PRETO, AREIA, 1) : ''; t.style.color = cor([255, 250, 242], PRETO, seg(p, .92, .97)); s.toggleAttribute('data-claro', c > .5);
  };
})();
// 2. As peças pousam no CRM, uma a uma, até alguém mexer nos botões
const crm = (() => {
  const f = $('.escolhas'); return p => { if (!f.dataset.mao) f.dispatchEvent(new CustomEvent('ligar', { detail: Math.floor(lim((p - .06) / .13, 0, 9)) })); };
})();
// 3. O dia: anda para o lado e o fundo segue a hora
const dia = (() => {
  const s = $('#dia'), fixo = s.firstElementChild, via = $('#linha'), sol = $('#sol'), CEU = [[7, AREIA], [10, CREME], [13, CREME], [16, AREIA], [18.4, NOITE], [22, PRETO]];
  let hs = [8];
  const ler = () => { hs = [...via.querySelectorAll('time')].map(t => { const [h, m] = t.textContent.split(':'); return +h + m / 60; }); s.style.setProperty('--n', hs.length); };
  via.addEventListener('mudou', () => { ler(); refaz = true; medidas++; pedir(); }); ler();
  return p => {
    const n = hs.length - 1, x = lim((p - .05) / .88) * n, i = Math.min(Math.max(0, n - 1), Math.floor(x)), t = seg(x - i, .22, .88), k = n ? i + t : 0;
    via.style.transform = `translateX(${-k * W}px)`;
    const h = n ? mix(hs[i], hs[i + 1], t) : hs[0]; let c = CEU.findIndex(q => q[0] > h); c = c < 0 ? CEU.length - 1 : Math.max(1, c);
    const fundo = cor(CEU[c - 1][1], CEU[c][1], lim((h - CEU[c - 1][0]) / (CEU[c][0] - CEU[c - 1][0]))), claro = h < 17.2;
    fixo.style.background = fundo; if (p < .04 || p > .94) s.style.background = fundo;   // a secção só se vê à volta do ecrã preso, ao entrar e ao sair
    fixo.style.color = claro ? '#0e0e0c' : '#fffaf2'; s.toggleAttribute('data-claro', claro);
    const g = lim((h - 7.5) / 16); sol.style.transform = `translate(${mix(W < 768 ? .06 : .8, .9, g) * W}px,${(W < 768 ? .31 - Math.sin(g * Math.PI) * .07 : .25 - Math.sin(g * Math.PI) * .12) * H}px) rotate(${g * 270}deg)`; sol.style.background = h > 16 ? '#e0ab80' : '#8c5a3a';
  };
})();
// 4. Galeria lateral
const clientes = (() => { const via = $('.via'), fs = $$('.foto img'), ns = $$('#clientes .n b');
  // os números contam uma vez, em 1 s, quando aparecem: quem pára a ver o filme vê sempre o resultado certo
  const olho = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; olho.unobserve(e.target); const t = e.target.textContent, n = +t.match(/\d+/)[0], o = { v: 0 }; gsap.to(o, { v: n, duration: 1, ease: 'power2.out', onUpdate: () => { e.target.textContent = t.replace(/\d+/, Math.round(o.v)); } }); }), { threshold: .5 }); ns.forEach(b => olho.observe(b));
  return p => { const x = seg(p, .2, .8); via.style.transform = `translateX(${-x * W}px)`; fs.forEach((f, i) => { f.style.transform = `translateX(${(x - i) * 11}%)`; }); }; })();
// 5. Testemunhos, palavra a palavra
const testemunhos = (() => {
  const fs = $$('#testemunhos figure').map(f => { const q = f.firstElementChild, ps = q.textContent.split(' '); q.replaceChildren(...ps.flatMap((w, i) => { const x = document.createElement('span'); x.textContent = w; return i ? [' ', x] : [x]; })); return [f, [...q.children], f.lastElementChild, []]; });
  const f = p => { const n = fs.length; fs.forEach(([f, ps, quem, luz], i) => {
    const t = p * n - i, ve = (i ? seg(t, 0, .1) : 1) * (i < n - 1 ? 1 - seg(t, .9, 1) : 1); f.style.visibility = ve > .01 && t > -.01 && t < 1.01 || (i === n - 1 && t >= 1) || (!i && t <= 0) ? 'visible' : 'hidden'; f.style.opacity = ve;
    const k = lim((t - .04) / .62) * (ps.length + 5); ps.forEach((w, j) => { const x = (.16 + .84 * lim((k - j) / 5)).toFixed(2); if (luz[j] !== x) w.style.color = `rgb(255 250 242/${luz[j] = x})`; });   // pela cor: pinta-se muito mais depressa do que uma transparência por palavra
    sobe(seg(t, .04, .2), quem, 16);
  }); }; f.limpa = () => fs.forEach(x => { x[3].length = 0; }); return f;
})();
// 6. Retratos: aparecem à volta do título e arrumam-se numa fila
const equipa = (() => {
  const t = $('#equipa h2'), sub = $('#equipa .diz p'), ls = $$('#equipa li'), L = [[-.33, -.25, 1.25], [.31, -.27, .95], [-.12, .28, 1.1], [-.25, .29, .9]];
  return p => {
    const tel = W < 768, w = tel ? W * .285 : Math.min(W * .17, H * .34), alto = w * 1.12, n = ls.length, vao = tel ? 10 : Math.min(48, W * .03), f = seg(p, .42, .66), ft = seg(p, .54, .72);
    ls.forEach((l, i) => {
      l.style.setProperty('--w', w + 'px'); const [x, y, s] = L[i % 4], e = seg(p, .02 + i * .07, .2 + i * .07), col = i - (n - 1) / 2;
      const fx = col * (w + vao), fy = tel ? Math.max(-H * .5 + 334 + alto / 2, H * .04) : H * .13;
      const sx = x * W * (tel ? .92 : 1), sy = y * H + (.45 - p) * H * (.2 + i * .09);
      l.style.transform = `translate(${W / 2 + mix(sx, fx, f) - w / 2}px,${H / 2 + mix(sy, fy, f) - alto / 2}px) scale(${mix(e * s * (tel ? 1.25 : 1), 1, f)}) rotate(${mix((i % 2 ? 1 : -1) * (1 - e) * 14, 0, f)}deg)`;
      const m = seg(p, .74, .84); for (const q of [l.children[1], l.children[2]]) q.style.opacity = m;
    });
    const alvo = tel ? -H * .5 + 132 : -H * .29, k = tel ? 1 : .72; t.style.transform = `translateY(${ft * alvo}px) scale(${mix(1, k, ft)})`; const m = seg(p, .72, .82); sub.style.opacity = m; sub.style.transform = `translateY(${alvo - (tel ? 6 : 44)}px)`;
  };
})();
// 7. Do desenho à casa
const metodo = (() => {
  const l = $('.regua1'), ps = $$('#metodo li'), caixa = $('#metodo .casa');
  // cada imagem vive numa janela que desliza, e a imagem desliza ao contrário: parece um recorte, mas nada volta a ser pintado
  const [r, c] = $$('#metodo .casa img').map(i => { const j = document.createElement('div'); j.className = 'vidraca'; i.replaceWith(j); j.append(i); return j; });
  const abre = (j, x) => { j.style.transform = `translateX(${x - 100}%)`; j.firstElementChild.style.transform = `translateX(${100 - x}%)`; };
  let k, lida;
  return p => {
    if (lida !== medidas) { lida = medidas; k = caixa.getBoundingClientRect(); }
    const a = seg(p, .02, .46), b = seg(p, .54, .86), v = x => lim((x * W - k.left) / k.width) * 100;
    abre(r, v(a)); abre(c, v(b));
    const x = b > 0 ? b : a; l.style.transform = `translateX(${x * W - 1}px)`; l.style.opacity = x > .003 && x < .997 ? 1 : 0;
    ps.forEach((q, i) => { const de = [-.1, .29, .62][i], ate = [.27, .6, 2][i]; sobe(seg(p, de, de + .05) * (1 - seg(p, ate - .03, ate + .02)), q); });
  };
})();
// 10. Fecho: o sol põe-se e as luzes da casa apagam-se, menos a do terraço. Divisões em % da fotografia: esquerda, direita, cima, baixo
const fecho = (() => {
  const LUZ = [[33, 42.5, 34, 63], [48, 66.5, 45, 69], [67, 92, 11, 44], [41.3, 52, 31, 62], [48, 66.5, 18, 45], [66.5, 94, 40, 78]], casa = $('#fecho .casa');
  const nova = n => { const i = new Image(2000, 1333); i.alt = ''; i.loading = 'lazy'; i.decoding = 'async'; i.sizes = '(max-width:767px) 1px, 116vw'; i.srcset = `${AQUI}img/${n}.webp 2000w, ${AQUI}img/${n}-g.webp 3000w`; i.src = `${AQUI}img/${n}.webp`; casa.append(i); return i; };
  // cada luz é um recorte pequeno da casa acesa, já esbatido nas bordas, e não a fotografia inteira com uma máscara por cima
  const L = LUZ.map(() => { const t = document.createElement('canvas'); casa.append(t); return t; }), tudo = nova('villa');
  const acender = async () => {
    const i = new Image(); i.src = `${AQUI}img/villa-acesa${W > 767 && W * 1.16 * devicePixelRatio > 2000 ? '-g' : ''}.webp`; await i.decode(); const w = i.naturalWidth, h = i.naturalHeight;
    LUZ.forEach(([a, b, c, d], k) => {
      const t = L[k], x = Math.floor(a * w / 100), y = Math.floor(c * h / 100), g = t.getContext('2d'); t.width = Math.ceil(b * w / 100) - x; t.height = Math.ceil(d * h / 100) - y;
      t.style.cssText += `;left:${x / w * 100}%;top:${y / h * 100}%;width:${t.width / w * 100}%;height:${t.height / h * 100}%`; g.drawImage(i, -x, -y); g.globalCompositeOperation = 'destination-in';
      for (const [e, f, p, q, m] of [[a, b, 3, 3, w], [c, d, 1, 4, h]]) { const o = m === w ? x : y, r = m === w ? g.createLinearGradient(a * w / 100 - x, 0, b * w / 100 - x, 0) : g.createLinearGradient(0, c * h / 100 - y, 0, d * h / 100 - y), n = f - e; r.addColorStop(0, '#0000'); r.addColorStop(p / n, '#000'); r.addColorStop(1 - q / n, '#000'); r.addColorStop(1, '#0000'); g.fillStyle = r; g.fillRect(0, 0, t.width, t.height); }
    });
  };
  new IntersectionObserver((es, o) => { if (es.at(-1).isIntersecting) { o.disconnect(); acender().catch(() => {}); } }, { rootMargin: '250% 0px' }).observe(casa);
  const fica = () => W < 768 ? 1 : 5;   // ao alto fica acesa a sala; ao baixo, o terraço
  const ts = [$('#fecho h2'), $('#fecho .txt p'), $('#fecho .acoes')];
  const f = p => {
    tudo.style.opacity = 1 - seg(p, .03, .12); L.forEach((l, i) => { l.style.opacity = i === fica() ? 1 : 1 - seg(p, .13 + i * .066, .17 + i * .066); });
    ts.forEach((t, i) => sobe(seg(p, .46 + i * .08, .6 + i * .08), t, 30)); ts[2].style.visibility = p > .6 ? '' : 'hidden';
  };
  f.parar = () => { tudo.style.opacity = 0; L.forEach((l, i) => { l.style.opacity = i === fica() ? 1 : 0; }); ts.forEach(t => t.removeAttribute('style')); }; return f;
})();

// 8. Tapete de sites: três colunas que andam em sentidos contrários
const tapete = (() => {
  const s = $('#servicos'), d = $('.tapete>div');
  const cs = [0, 1, 2].map(k => { const c = document.createElement('span'); for (let i = 0; i < 8; i++) { const m = new Image(720, 461); m.loading = 'lazy'; m.decoding = 'async'; m.alt = ''; m.src = `${AQUI}img/sites/${(i * 3 + k * 5) % 8 + 1}.webp`; c.append(m); } d.append(c); return c; });
  const f = p => cs.forEach((c, k) => { c.style.transform = `translateY(${k % 2 ? -34 + p * 30 : -p * 34}%)`; }); f(.5); f.el = s; return f;
})();
// Outros setores: um baralho de fotografias. A de cima sai, a palavra roda e aparece a seguinte
const setores = (() => {
  const cs = $$('.baralho img'), n = cs.length, fita = $$('.roda span');
  return p => {
    const x = lim((p - .06) / .84) * (n - 1), i = Math.min(n - 2, Math.floor(x)), k = i + seg(x - i, .3, .95); fita.forEach(q => { q.style.transform = `translateY(${-1.4 * k}em)`; });
    cs.forEach((c, j) => { const sai = lim(k - j), d = Math.max(0, j - k); c.style.transform = sai ? W < 860 ? `translate(${-sai * 118}%,${-sai * 14}%) rotate(${-sai * 16}deg)` : `translate(${sai * 34}%,${-sai * 135}%) rotate(${sai * 20}deg)` : `translate(${d * 3.2}%,${-d * 3.6}%) scale(${1 - d * .05}) rotate(${d * 2.2}deg)`; c.style.opacity = sai === 1 || d > 3 ? 0 : 1; c.style.zIndex = n - j; });   // a ordem repõe-se sempre: ao rodar o ecrã, os estilos são apagados
  };
})();

const CENAS = [['#final', frase], ['#anuncio', anuncio], ['#automacoes', crm], ['#dia', dia], ['#clientes', clientes], ['#testemunhos', testemunhos], ['#equipa', equipa], ['#metodo', metodo], ['#setores', setores], ['#fecho', fecho]].map(([s, f]) => ({ el: $(s), f, p: null }));
CENAS.push({ el: tapete.el, f: tapete, p: null, solta: true });
// No Safari do iPhone, desde a versão 26.4, o próprio iPhone anima transform e opacity pelo scroll, sem esperar pela página: nunca salta, mesmo com o dedo no ecrã.
// Tira-se a cada cena uma amostra das posições (a função é a mesma) e entrega-se-lhe. Inteiras: não têm mais nada a mudar, e a página deixa de as calcular; nas partes, as cores continuam aqui
const INTEIRAS = ['final', 'clientes', 'equipa', 'metodo', 'setores', 'servicos'], PARTES = ['anuncio', 'dia', 'fecho'], AMOSTRAS = 120;
const [, v1 = 0, v2 = 0] = navigator.userAgent.match(/Version\/(\d+)\.(\d+)/) || [], nativo = !!window.DEDO?.ativo && 'ViewTimeline' in window && v1 * 100 + +v2 >= 2604;
const chave = () => `${W}|${H}|${medidas}`;
const amostrar = c => {
  const m = new Map(), n = c.solta ? 1 : AMOSTRAS;
  for (let i = 0; i <= n; i++) { c.f(i / n); for (const e of i && m.size ? m.keys() : c.el.querySelectorAll('[style]')) { if (!m.has(e)) m.set(e, []); m.get(e).push([e.style.transform || 'none', e.style.opacity || '1']); } }
  const q = []; for (const [e, v] of m) for (const [k, nome] of ['transform', 'opacity'].entries()) if (v.some(x => x[k] !== v[0][k])) q.push([e, v.map((x, i) => ({ offset: i / n, [nome]: x[k] }))]);
  return q;
};
const soltar = c => { if (!c.anims) return; c.anims.forEach(a => a.cancel()); c.anims = null; c.p = null; };
const prender = c => {
  if (!nativo || !ligado || !(INTEIRAS.includes(c.el.id) || PARTES.includes(c.el.id))) return; soltar(c);
  const k = chave(); if (c.chave !== k) { c.quadros = amostrar(c); c.chave = k; }
  const timeline = new ViewTimeline({ subject: c.el, axis: 'block' }), [rangeStart, rangeEnd] = c.solta ? ['cover 0%', 'cover 100%'] : ['contain 0%', `contain ${c.el.offsetHeight - H}px`];
  c.anims = c.quadros.map(([e, q]) => e.animate(q, { timeline, rangeStart, rangeEnd, fill: 'both', easing: 'linear' })); c.presa = k; c.p = null;
};
// longe do ecrã, uma secção não precisa de camadas próprias na placa gráfica (.longe, no CSS): só as de perto as têm
const perto = new IntersectionObserver(es => es.forEach(e => { const c = CENAS.find(c => c.el === e.target); e.target.classList.toggle('longe', !e.isIntersecting); c.perto = e.isIntersecting; if (c.perto) prender(c); else soltar(c); pedir(); }), { rootMargin: '70% 0px' }); CENAS.forEach(c => perto.observe(c.el));
const vivo = window.DEDO;   // no iPhone, a posição do scroll calculada pelo dedo (dedo.js)
let ligado = false, quadro = 0, antes = 0, refaz = true, lugar = null;
const passo = agora => {
  quadro = 0; if (!ligado) return; let mexe = false; const dt = Math.min(64, agora - antes || 16), suave = dedo ? 1 : 1 - Math.exp(-dt / 30), tudo = refaz; antes = agora; refaz = false;
  // as posições das secções só mudam quando a página muda de tamanho: ficam guardadas, e o scroll não obriga o browser a medir
  const y = vivo ? vivo.y() : scrollY; if (!lugar) lugar = CENAS.map(c => { const r = c.el.getBoundingClientRect(); return { top: r.top + scrollY, height: r.height }; });
  if (nativo) for (const c of CENAS) if (c.anims && c.presa !== chave()) prender(c);   // a página mudou de tamanho
  const rs = lugar.map(r => ({ top: r.top - y, bottom: r.top - y + r.height, height: r.height }));
  for (const [i, c] of CENAS.entries()) {
    const r = rs[i], livre = r.height - H; if (r.bottom < -H * .5 || r.top > H * 1.5) { if (c.p !== null) { const f = r.top > 0 ? 0 : 1; if (c.p !== f) c.f(c.p = f); } continue; }
    const alvo = c.solta ? lim((H - r.top) / (r.height + H)) : c.el.id === 'automacoes' && getComputedStyle(c.el.firstElementChild).position !== 'sticky' ? lim((H * .8 - $('.escolhas').getBoundingClientRect().top - scrollY + y) / (H * .9)) : lim(-r.top / livre);
    const p = c.p === null || Math.abs(alvo - c.p) < .0004 ? alvo : c.p + (alvo - c.p) * suave; if (p !== alvo) mexe = true; if (c.anims && c.p !== null && !tudo && INTEIRAS.includes(c.el.id)) continue; if (p !== c.p || tudo) c.f(c.p = p);
  }
  document.dispatchEvent(new Event('cenas')); if (mexe) pedir();
};
function pedir() { quadro ||= requestAnimationFrame(passo); }
const estado = () => {
  const sim = raiz.classList.contains('anima'); if (sim === ligado) return; ligado = sim;
  if (sim) { CENAS.forEach(c => { c.p = null; if (c.perto) prender(c); }); testemunhos.limpa(); refaz = true; pedir(); }
  else { // versão parada: tira tudo o que o scroll pôs
    CENAS.forEach(soltar);
    for (const s of ['#final', '#anuncio', '#dia', '#clientes', '#testemunhos', '#equipa', '#metodo', '#setores']) { const q = $(s); const n = q.style.getPropertyValue('--n'); [q, ...q.querySelectorAll('[style]')].forEach(e => e.removeAttribute('style')); if (n) q.style.setProperty('--n', n); }
    $('#anuncio').removeAttribute('data-claro'); $('#dia').setAttribute('data-claro', ''); fecho.parar(); tapete(.5); const f = $('.escolhas'); if (!f.dataset.mao) f.dispatchEvent(new CustomEvent('ligar', { detail: 9 }));
  }
};
const regua = Object.assign(document.createElement('div'), { style: 'position:fixed;top:0;height:100svh;visibility:hidden;pointer-events:none' }); document.body.append(regua);
const medir = () => { const w = raiz.clientWidth, h = regua.offsetHeight || innerHeight; if (w === W && h === H && !refaz) return; W = w; H = h; refaz = true; pedir(); };   // a barra do browser a aparecer não muda nada disto
fecho.parar(); medir(); estado(); new MutationObserver(estado).observe(raiz, { attributes: true, attributeFilter: ['class'] });
addEventListener('scroll', () => { if (!vivo?.vivo) pedir(); }, { passive: true }); addEventListener('resize', medir); vivo?.ouvir(t => { cancelAnimationFrame(quadro); passo(t); });
const mudou = new ResizeObserver(() => { lugar = null; medidas++; pedir(); }); mudou.observe(document.body); document.querySelectorAll('main>section').forEach(s => mudou.observe(s));
// ligações para secções presas: param onde o conteúdo já está à vista
addEventListener('click', e => {
  const a = e.target.closest?.('a[href^="#"]'), s = a && a.hash.length > 1 && a.hash !== '#crm' && $(a.hash); if (!s || !ligado || !s.matches('.cena')) return;
  e.preventDefault(); const r = s.getBoundingClientRect(), livre = Math.max(0, r.height - H); scrollTo({ top: scrollY + r.top + (s.id === 'automacoes' && innerWidth < 1024 ? 0 : livre * (s.dataset.ir || 0)), behavior: 'smooth' });
});
})();
