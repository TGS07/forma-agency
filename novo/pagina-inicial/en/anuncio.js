/* GERADO por pagina-inicial/fonte/gerar.py */
// Anúncio: toca sem som quando está à vista; "Ver com som" recomeça do princípio, com comandos próprios.
(() => {
const caixa = document.querySelector('#anuncio .tela'); if (!caixa) return;
const v = caixa.querySelector('video'), q = s => caixa.querySelector(s), [ver, tocar, barra, leg, som] = ['.ver', '.tocar', '.andar', '.leg', '.som'].map(q);
const luz = document.querySelector('#luz'), tinta = luz.getContext('2d', { alpha: false }), raiz = document.documentElement;
let aVista = false, parou = false, comSom = false, relogio = 0;
const carregar = () => { if (!v.getAttribute('src')) v.preload = 'auto', v.src = `${v.poster.replace(/capa.*/, '')}anuncio-${innerWidth < 768 ? 720 : 1080}.mp4`; };
const mostrar = () => { caixa.classList.add('mexe'); clearTimeout(relogio); relogio = setTimeout(() => { if (!v.paused && !caixa.querySelector('.comandos').matches(':focus-within')) caixa.classList.remove('mexe'); }, 2400); };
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
v.addEventListener('ended', () => { comSom = false; v.loop = true; parou = true; caixa.classList.remove('aberto', 'mexe'); ver.lastElementChild.textContent = 'Watch again'; v.muted = true; });
estado();

// A luz do vídeo espalha-se pelo fundo: poucos pontos, esticados, a mudar devagar para não dar clarões
let quadro = 0, rolou = -1e3; addEventListener('scroll', () => { rolou = performance.now(); }, { passive: true });   // durante o scroll a luz fica como está
function pintar() {
  clearTimeout(quadro); if (!aVista || !raiz.classList.contains('anima')) return;
  if (v.readyState > 1 && performance.now() - rolou > 120) { tinta.globalAlpha = .15; tinta.drawImage(v, 0, 0, luz.width, luz.height); tinta.globalCompositeOperation = 'multiply'; tinta.fillStyle = '#ffd9b8'; tinta.fillRect(0, 0, luz.width, luz.height); tinta.globalCompositeOperation = 'source-over'; }
  if (!v.paused || v.readyState < 2) quadro = setTimeout(pintar, 100);
}
v.addEventListener('playing', () => pintar());
})();
