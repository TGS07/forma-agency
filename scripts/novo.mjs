// Página nova: junta às páginas de novo/pagina-inicial/ (feitas por fonte/gerar.py) o que precisam para viver na raiz do site
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

// endereço limpo: /crm em vez de /crm.html, / em vez de /index.html
export const limpa = u => u.replace(/\/index\.html$/, '/').replace(/\.html$/, '');

export function montar(ROOT, lang, page) {
  const nome = page[lang], de = `/novo/pagina-inicial/${lang === 'en' ? 'en/' : ''}`;
  const certo = u => {
    if (/^(?:https?:|tel:|mailto:|data:|#)/.test(u)) return u;
    const { pathname, search, hash } = new URL(u, `https://x${de}${nome}`);
    return /\.html$|\/$/.test(pathname) ? limpa(pathname).replace('/novo/pagina-inicial', '') + search + hash : pathname + search + hash;
  };
  let h = readFileSync(join(ROOT, de, nome), 'utf8');
  h = h.replace(/(?:<!-- CÓPIA DE TRABALHO[^>]*-->\s*)?<meta name="robots" content="noindex">\n/, '').replace(/<!--(?!\[if)[\s\S]*?-->\n?/g, '')
    .replace(/(\s(?:src|href|poster)=")([^"]+)"/g, (_, a, u) => `${a}${certo(u)}"`)
    .replace(/(\ssrcset=")([^"]+)"/g, (_, a, l) => a + l.split(/,\s+/).map(x => x.replace(/^\S+/, certo)).join(', ') + '"')
    .replace(/url\((?!data:|#)([^)'"]+)\)/g, (_, u) => `url(${certo(u)})`)
    .replace(/https:\/\/formaagency\.pt\/media\/og-index(?:-en)?\.jpg/g, (m, i, s) => /property="og:image"/.test(s.slice(i - 40, i)) ? `https://formaagency.pt/media/og-${page.src === 'privacidade' ? 'index' : page.src}${lang === 'en' ? '-en' : ''}.jpg` : m)
    .replace(/<link rel="icon" href="\/favicon\.svg">/, '<link rel="icon" href="/favicon.svg" type="image/svg+xml">\n<link rel="icon" href="/favicon-32.png" sizes="32x32" type="image/png">\n<link rel="apple-touch-icon" href="/apple-touch-icon.png">\n<link rel="manifest" href="/site.webmanifest">');
  if (/noindex|"\.\.?\//.test(h)) throw new Error(`${nome} (${lang}): sobrou noindex ou um caminho relativo`);
  return h;
}
