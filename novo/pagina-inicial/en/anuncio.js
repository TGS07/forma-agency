/* GERADO por pagina-inicial/fonte/gerar.py */
// Anúncio: toca sem som quando está à vista; "Ver com som" recomeça do princípio, com comandos próprios.
// Em ecrã inteiro, com o telemóvel ao alto, o vídeo deita-se para encher o ecrã.
(() => {
const caixa = document.querySelector('#anuncio .tela'); if (!caixa) return;
const v = caixa.querySelector('video'), q = s => caixa.querySelector(s), [ver, tocar, barra, leg, som, alargar, fechar, pista] = ['.ver', '.tocar', '.andar', '.leg', '.som', '.alargar', '.fechar', '.pista'].map(q);
const luz = document.querySelector('#luz'), tinta = luz.getContext('2d'), cores = Object.assign(document.createElement('canvas'), { width: 10, height: 6 }), cor = cores.getContext('2d', { alpha: false }), raiz = document.documentElement;
let aVista = false, parou = false, comSom = false, relogio = 0;
const carregar = () => { if (!v.getAttribute('src')) v.preload = 'auto', v.src = `${v.poster.replace(/capa.*/, '')}forma-${innerWidth < 768 ? 720 : 1080}.mp4`; };
const mostrar = () => { caixa.classList.add('mexe'); clearTimeout(relogio); relogio = setTimeout(() => { if (!v.paused && !caixa.querySelector(':focus-visible')) caixa.classList.remove('mexe'); }, 2400); };
const tentar = () => v.play().catch(() => {});   // com pouca bateria o iPhone recusa: fica a capa e o botão
const estado = () => { caixa.classList.toggle('parado', v.paused); tocar.setAttribute('aria-label', v.paused ? 'Play' : 'Pause'); caixa.classList.toggle('mudo', v.muted); som.setAttribute('aria-label', v.muted ? 'Turn sound on' : 'Mute'); };
const alternar = () => { if (v.paused) { parou = false; tentar(); } else { parou = true; v.pause(); } mostrar(); };

new IntersectionObserver(es => { if (es.at(-1).isIntersecting) carregar(); }, { rootMargin: '300% 0px' }).observe(caixa);
new IntersectionObserver(es => {
  aVista = es.at(-1).isIntersecting;
  if (!aVista) { if (!v.paused) v.pause(); return; }
  if (!parou && (comSom || raiz.classList.contains('anima') && !navigator.connection?.saveData)) { carregar(); tentar(); pintar(); }
}, { threshold: .3 }).observe(caixa);

ver.addEventListener('click', () => {
  carregar(); comSom = true; parou = false; v.muted = false; v.textTracks[0].mode = 'showing'; leg.setAttribute('aria-pressed', true); v.loop = false; v.currentTime = 0; caixa.classList.add('aberto'); tentar(); mostrar(); tocar.focus({ preventScroll: true }); pintar();
});
v.addEventListener('click', () => { if (!comSom) ver.click(); else if (matchMedia('(hover:none)').matches && !caixa.classList.contains('mexe')) mostrar(); else alternar(); });
caixa.addEventListener('pointermove', e => { if (comSom && e.pointerType === 'mouse') mostrar(); });
caixa.addEventListener('focusin', () => { if (comSom) mostrar(); });
tocar.addEventListener('click', alternar);
som.addEventListener('click', () => { v.muted = !v.muted; mostrar(); });
leg.addEventListener('click', () => { const t = v.textTracks[0], liga = t.mode !== 'showing'; t.mode = liga ? 'showing' : 'hidden'; leg.setAttribute('aria-pressed', liga); mostrar(); });
barra.addEventListener('input', () => { if (v.duration) v.currentTime = barra.value / 1000 * v.duration; mostrar(); });
v.addEventListener('timeupdate', () => { if (!v.duration) return; const x = v.currentTime / v.duration; barra.value = x * 1000; barra.style.setProperty('--v', x * 100 + '%'); barra.setAttribute('aria-valuetext', `${Math.round(v.currentTime)} of ${Math.round(v.duration)} seconds`); });
for (const e of ['play', 'pause', 'volumechange']) v.addEventListener(e, estado);
v.addEventListener('ended', () => { if (cheio()) sair(); comSom = false; v.loop = true; parou = true; caixa.classList.remove('aberto', 'mexe'); ver.lastElementChild.textContent = 'Watch again'; v.muted = true; });

// Ecrã inteiro: o do browser onde existe; no iPhone, que não o deixa, uma camada por cima de tudo
const cheio = () => caixa.classList.contains('cheio'), noDoc = () => document.fullscreenElement || document.webkitFullscreenElement, deitado = matchMedia('(orientation:landscape)'), pequeno = matchMedia('(pointer:coarse) and (max-width:767px),(pointer:coarse) and (max-height:500px)');
let sitio = 0, repor = 0;
const seccao = caixa.closest('section'), livre = () => Math.max(1, seccao.offsetHeight - innerHeight), marcar = () => { sitio = Math.min(1, Math.max(0, -seccao.getBoundingClientRect().top / livre())); }, voltar = () => scrollTo({ top: seccao.getBoundingClientRect().top + scrollY + sitio * livre(), behavior: 'instant' });
const entrar = () => { if (cheio()) return; caixa.classList.add('cheio'); mostrar(); };
const camada = () => {
  if (!caixa.showPopover) { v.webkitEnterFullscreen?.(); return; }
  entrar(); caixa.popover = 'manual'; caixa.showPopover();
};
const abrir = nativo => {
  if (cheio()) return; if (nativo) marcar(); if (!comSom) ver.click();
  const pede = nativo && (caixa.requestFullscreen || caixa.webkitRequestFullscreen); if (!pede) return camada();
  Promise.resolve(pede.call(caixa)).then(() => { if (pequeno.matches) return screen.orientation?.lock?.('landscape'); }).catch(() => { if (!noDoc() && !cheio()) camada(); });
};
const arrumar = () => {   // a página volta ao sítio onde estava, mesmo que o telemóvel tenha rodado entretanto
  if (!cheio()) return; caixa.classList.remove('cheio', 'mexe'); if (caixa.popover) { caixa.hidePopover(); caixa.removeAttribute('popover'); }
  voltar(); repor = performance.now() + 2500; alargar.focus({ preventScroll: true });
};
const sair = () => { if (noDoc()) (document.exitFullscreen || document.webkitExitFullscreen).call(document); else arrumar(); };
for (const e of ['fullscreenchange', 'webkitfullscreenchange']) document.addEventListener(e, () => { if (noDoc() === caixa) entrar(); else arrumar(); });
addEventListener('resize', () => { if (performance.now() < repor) voltar(); }); for (const e of ['wheel', 'touchstart', 'keydown']) addEventListener(e, () => { repor = 0; }, { passive: true });   // quem mexe na página manda
alargar.addEventListener('click', () => abrir(true)); fechar.addEventListener('click', sair);
addEventListener('keydown', e => { if (e.key === 'Escape' && cheio() && !noDoc()) sair(); });
v.addEventListener('timeupdate', () => { if (comSom && !cheio() && !deitado.matches && performance.now() > repor) marcar(); });
// deitar o telemóvel enquanto se vê com som abre o ecrã inteiro; pô-lo ao alto fecha-o
deitado.addEventListener('change', () => { if (!pequeno.matches) return; if (deitado.matches) { if (comSom && !v.paused && aVista) abrir(false); } else if (cheio()) sair(); });
// com o vídeo deitado por nós, a barra corre de cima para baixo do ecrã
const procurar = e => { if (!cheio() || deitado.matches || getComputedStyle(barra).pointerEvents !== 'none' || !v.duration) return; const r = pista.getBoundingClientRect(); v.currentTime = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height)) * v.duration; mostrar(); };
pista.addEventListener('pointerdown', e => { pista.setPointerCapture(e.pointerId); procurar(e); }); pista.addEventListener('pointermove', e => { if (pista.hasPointerCapture(e.pointerId)) procurar(e); });
estado();

// A luz do vídeo espalha-se pelo fundo: poucos pontos, esticados, a mudar devagar para não dar clarões
let quadro = 0, rolou = -1e3; addEventListener('scroll', () => { rolou = performance.now(); }, { passive: true });   // durante o scroll a luz fica como está
const dedo = matchMedia('(pointer: coarse)').matches;
// as bordas esbatidas fazem parte do desenho: uma máscara por cima obrigava a placa gráfica a recompor o ecrã todo a cada imagem do vídeo
const esbate = () => { const w = luz.width, h = luz.height; tinta.globalCompositeOperation = 'copy'; tinta.drawImage(cores, 0, 0, w, h); tinta.globalCompositeOperation = 'destination-in'; tinta.setTransform(w * .58, 0, 0, h * .78, w * .5, h * .52); tinta.fillStyle = bordas; tinta.fillRect(-2, -2, 4, 4); tinta.setTransform(1, 0, 0, 1, 0, 0); };
const bordas = tinta.createRadialGradient(0, 0, 0, 0, 0, 1); bordas.addColorStop(.18, '#000'); bordas.addColorStop(1, '#0000');
function pintar() {
  clearTimeout(quadro); if (!aVista || !raiz.classList.contains('anima')) return;
  if (v.readyState > 1 && performance.now() - rolou > 120) { cor.globalAlpha = dedo ? .3 : .15; cor.drawImage(v, 0, 0, 10, 6); cor.globalCompositeOperation = 'multiply'; cor.fillStyle = '#ffd9b8'; cor.fillRect(0, 0, 10, 6); cor.globalCompositeOperation = 'source-over'; esbate(); }
  if (!v.paused || v.readyState < 2) quadro = setTimeout(pintar, dedo ? 250 : 100);
}
v.addEventListener('playing', () => pintar());
})();
