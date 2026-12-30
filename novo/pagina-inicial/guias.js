// Abertura das páginas de pesquisa: toca o filme uma vez e fica na última imagem, em alta resolução.
// Sem movimento, a poupar dados ou se o vídeo não puder tocar, mostra logo essa última imagem.
(() => {
  const tela = document.querySelector('[data-cena]'); if (!tela) return;
  const tel = matchMedia(tela.dataset.tel), calma = matchMedia('(prefers-reduced-motion:reduce)').matches;
  if (calma) return;                                                   // o <picture> já escolheu a imagem final
  const url = fim => new URL(`img/cenas/${tela.dataset.cena}${tel.matches ? '-tel' : ''}${fim}`, document.querySelector('script[src*="guias.js"]').src).href;
  let filme, acabou = false;
  const final = async () => {
    acabou = true; const i = new Image(); i.alt = ''; i.className = 'ultima'; i.src = url('-z.webp');
    try { await i.decode(); } catch { return; }
    tela.querySelector('.ultima')?.remove(); tela.append(i); i.getBoundingClientRect(); i.classList.add('ve'); setTimeout(() => { filme?.remove(); filme = null; }, 900);
  };
  tel.addEventListener('change', () => { if (acabou) final(); else { filme?.remove(); filme = null; final(); } });   // rodou o aparelho: a imagem certa para a nova forma
  if (navigator.connection?.saveData) return void final();
  filme = Object.assign(document.createElement('video'), { muted: true, playsInline: true, preload: 'auto', disableRemotePlayback: true, src: url('.mp4') });
  filme.setAttribute('muted', ''); filme.setAttribute('playsinline', ''); filme.ariaHidden = 'true'; filme.tabIndex = -1;
  filme.addEventListener('playing', () => filme?.classList.add('ve'), { once: true });
  filme.addEventListener('ended', final, { once: true }); filme.addEventListener('error', () => acabou || final(), { once: true });
  tela.append(filme); filme.play().catch(() => acabou || final());
})();
