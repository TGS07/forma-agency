#!/usr/bin/env python3
"""Gera contacto.html, solucoes.html e as páginas de pesquisa (crm-imobiliario, crm-consultores-imobiliarios, automacoes-imobiliarias) em português e a pasta en/ (inglês) a partir de index.html, contacto.html e textos de i18n/.
Correr sempre que mudar index.html ou os ficheiros desta pasta: python3 fonte/gerar.py"""
import html,json,re,sys
from pathlib import Path
F=Path(__file__).parent; P=F.parent; R=P.parent.parent
pt=json.loads((R/'i18n/pt.json').read_text()); en=json.loads((R/'i18n/en.json').read_text()); t=lambda k:pt['solucoes.'+k]
inicio=(P/'index.html').read_text(); V=re.search(r'\?v=(\d+)',inicio)[1]
MEU=dict(clinicas='da sua clínica',restaurantes='do seu restaurante',advogados='do seu escritório',lojas='da sua loja',ginasios='do seu ginásio',contabilidade='do seu gabinete',hotelaria='do seu alojamento',outro='do seu negócio')
SETORES=pt['solucoes.sectors']; pto='<i class="ponto"></i>'

def solucoes():
    fotos=''.join(f'<img src="img/setores/{k}.webp" srcset="img/setores/{k}-900.webp 900w, img/setores/{k}.webp 1800w" sizes="(max-width:859px) 150vw, 70vw" width="1800" height="1200"{"" if i==0 else ' loading="lazy"'} decoding="async" data-frase="{MEU[k]}" alt="">' for i,k in enumerate(SETORES))
    cartoes=''
    for k,s in SETORES.items():
        mais='<details><summary>Exemplos</summary><ul>'+''.join(f'<li><h4>{a}</h4><p>{b}</p></li>' for a,b in s['ex'])+'</ul></details>' if 'ex' in s else ''
        cartoes+=f'''    <li id="{k}"><div class="foto"><img src="img/setores/{k}.webp" srcset="img/setores/{k}-900.webp 900w, img/setores/{k}.webp 1800w" sizes="(max-width:859px) 110vw, 48vw" width="1800" height="1200" loading="lazy" decoding="async" alt=""></div><h3>{s["name"]}</h3><p>{s["intro"]}</p>{mais}<a href="contacto.html?setor={s["name"].replace(" ","%20")}">{s["cta"]} <span aria-hidden="true">→</span></a></li>\n'''
    formas=[('Websites','#0f3437','Para transformar visitas em contactos, reservas ou vendas.','<div class="cartao vem" style="--i:0;left:0;right:12%;top:0;padding:14px 18px 18px"><b style="font-weight:500">formaagency.pt</b><div style="height:92px;margin-top:12px;border-radius:9px;background:url(img/setores/restaurantes-900.webp) 50% 60%/cover"></div></div><div class="cartao vem" style="--i:2;right:0;bottom:8px;padding:14px 20px"><b style="font-weight:500">'+t('servicos.08')+'</b></div>'),
     ('Software à medida','#5a2413','Feito para a forma como o seu negócio trabalha.','<div class="cartao vem" style="--i:0;inset:6px 4% 6px;padding:20px 24px"><b style="font-weight:500">'+t('servicos.12')+'</b><div class="barras" style="margin-top:22px">'+''.join(f'<i style="--h:{h}%;--i:{i}"></i>' for i,h in enumerate([32,44,38,56,50,68,62,84,100]))+'</div></div>'),
     ('Automações','#60400f','As tarefas repetidas passam a fazer-se sozinhas.','<div class="linha3"><b>'+t('servicos.20')+'</b><b>'+t('servicos.21')+'</b><b>'+t('servicos.22')+'</b><i></i></div>'),
     ('Assistente IA 24/7','#152c44','Responde aos seus clientes a qualquer hora.','<div class="cartao vem" style="--i:1;right:0;top:16px;padding:13px 18px;background:#8c5a3a;color:#fffaf2;font-size:16px">'+t('servicos.28')+'</div><div class="cartao vem" style="--i:4;left:0;right:12%;top:88px;padding:14px 18px;font-size:16px">'+t('servicos.29')+'</div>')]
    formas=''.join(f'    <li><div><h3>{n}</h3><p>{k}</p></div><div class="mini" aria-hidden="true">{m}</div></li>\n' for n,c,k,m in formas)
    q=[('08','Assistente IA 24/7','06'),('12',t('diagnostico.09'),'10'),('18','Software à medida','16'),('21',t('diagnostico.19'),'20'),('24',t('diagnostico.22'),'23')]
    queixas=''.join(f'<label><input type="checkbox" data-t="{a}" data-d="{t("diagnostico."+d)}"><span>{t("diagnostico."+k)}</span></label>' for k,a,d in q)
    passos=''.join(f'<li><h3>{a}</h3><p>{b}</p></li>' for a,b in [('Conversa','Percebemos como trabalha hoje.'),('Proposta','Prazo e orçamento por escrito.'),('Construção','Vê o progresso todas as semanas.'),('Lançamento e suporte','Pomos online e continuamos consigo.')])
    nomes=['Century 21 Lux','Global Jersey','AAS Documentação','Piercing Lover']; fila=''.join(f'<li>{n}</li>' for n in nomes); eco=''.join(f'<li aria-hidden="true">{n}</li>' for n in nomes)
    return f'''<section id="abrir">
  <div class="diz"><h1>Software e websites à medida para o seu negócio</h1><p class="frase">Tecnologia à medida <em>{MEU["clinicas"]}</em></p><a class="bt" href="#setor">Ver o meu setor</a></div>
  <div class="montra" aria-hidden="true">{fotos}</div>
</section>

<section id="setor" data-claro>
  <header><h2 data-sobe>Feito para <em>o seu setor</em>{pto}</h2><div class="setas"><button type="button" aria-label="Setor anterior"><span aria-hidden="true">←</span></button><button type="button" aria-label="Setor seguinte"><span aria-hidden="true">→</span></button></div></header>
  <ul class="carrossel" tabindex="0" aria-label="Setores">
{cartoes}  </ul>
</section>

<section id="formas" data-claro>
  <div class="preso">
    <h2>O que fazemos</h2>
    <ul class="quatro">
{formas}    </ul>
  </div>
</section>

<section id="tempo">
  <div class="duas">
    <div><h2 data-sobe>O que lhe está a <em>roubar tempo?</em></h2><p>Escolha e veja como resolvemos.</p><div class="queixas" role="group" aria-label="{t("diagnostico.05")}">{queixas}</div></div>
    <div class="plano"><h3>O seu plano</h3><p class="vazio">Escolha uma opção para o ver aqui.</p><ul aria-live="polite"></ul><a class="bt" href="contacto.html" data-antes="{pt["solucoes.dg"]["msgIntro"]}" hidden>Falar sobre este plano</a></div>
  </div>
</section>

<section id="clientes" data-claro>
  <h2 data-sobe>Quem já <em>trabalha connosco</em>{pto}</h2>
  <div class="obras">
    <figure data-entra><div><div class="minifilme imo" role="img" aria-label="ImoFlow, o CRM imobiliário da Equipa Satus: uma lead entra, passa a visita marcada e abre no telemóvel."></div></div><figcaption><b>Equipa Satus</b><span>CRM imobiliário<small class="exemplo">Ecrã com dados de exemplo</small></span></figcaption></figure>
    <figure data-entra><div><div class="minifilme aas" role="img" aria-label="AAS Gestão, o CRM à medida da AAS Documentação: avisa o cliente por SMS e abre o processo."></div></div><figcaption><b>AAS Documentação</b><span>CRM à medida<small class="exemplo">Ecrã com dados de exemplo</small></span></figcaption></figure>
  </div>
  <ul class="nomes" aria-label="Clientes">{fila}{eco}</ul>
</section>

<section id="passos" data-claro>
  <h2 data-sobe>Do primeiro contacto <em>ao lançamento</em>{pto}</h2>
  <ol>{passos}</ol>
</section>

<section id="ultimo">
  <h2 data-sobe>Conte-nos <em>o que precisa</em>{pto}</h2>
  <p>Primeira conversa gratuita e sem compromisso.</p>
  <a class="bt" href="contacto.html">Marcar conversa gratuita</a>
</section>'''

EN={'contacto':'contact','solucoes':'solutions','privacidade':'privacy'}   # o que não está aqui só existe em português

def pagina(nome,titulo,desc,corpo,scripts,frase_og,servico=None,guia=False):
    h=inicio; url='https://formaagency.pt/'+nome
    cab=h[:h.index('<script type="application/ld+json">')]; velho=re.search('<title>(.*?)</title>',h)[1]; vd=re.search('name="description" content="(.*?)"',h)[1]
    cab=cab.replace(velho,titulo).replace(vd,desc).replace('content="https://formaagency.pt/"',f'content="{url}"')
    if nome in EN: cab=cab.replace('hreflang="en" href="https://formaagency.pt/en/"',f'hreflang="en" href="https://formaagency.pt/en/{EN[nome]}"')
    else: cab=re.sub(r'<link rel="alternate" hreflang[^>]*>\n|<meta property="og:locale:alternate"[^>]*>\n','',cab)
    cab=re.sub(r'(rel="(?:canonical|alternate)"[^>]*href=")https://formaagency.pt/"',rf'\1{url}"',cab)
    ld=json.dumps({"@context":"https://schema.org","@type":"BreadcrumbList","itemListElement":[{"@type":"ListItem","position":1,"name":"FORMA","item":"https://formaagency.pt/"},{"@type":"ListItem","position":2,"name":frase_og,"item":url}]},ensure_ascii=False)
    lds=[ld]
    if servico: lds.append(json.dumps({"@context":"https://schema.org","@type":"Service","name":servico,"serviceType":servico,"description":desc,"url":url,"provider":{"@type":"ProfessionalService","@id":"https://formaagency.pt/#org","name":"FORMA.","url":"https://formaagency.pt/"},"areaServed":["Lisboa","Cascais","Oeiras","Sintra","Portugal"]},ensure_ascii=False))
    if guia:   # as perguntas para o Google saem do próprio texto da página, para nunca dizerem coisas diferentes
        limpo=lambda x:html.unescape(re.sub(r'<[^>]+>','',x)).strip()
        qs=re.findall(r'<details[^>]*><summary><h3>(.*?)</h3></summary><p>(.*?)</p></details>',corpo,re.S); assert qs,nome
        lds.append(json.dumps({"@context":"https://schema.org","@type":"FAQPage","mainEntity":[{"@type":"Question","name":limpo(q),"acceptedAnswer":{"@type":"Answer","text":limpo(r)}} for q,r in qs]},ensure_ascii=False))
    tipos=h[h.index('<link rel="icon"'):h.index('</head>')]; tipos=re.sub(r'<link rel="preload" as="image"[^>]*>\n','',tipos); tipos=re.sub(r'<script src="abertura.*?</script>\n','',tipos); tipos=re.sub(r'<script>if\(matchMedia.*?</script>\n','<script>if(matchMedia("(prefers-reduced-motion: no-preference)").matches)document.documentElement.classList.add("anima")</script>\n',tipos).replace(f'<link rel="stylesheet" href="seccoes.css?v={V}">',f'<link rel="stylesheet" href="seccoes.css?v={V}">\n<link rel="stylesheet" href="paginas.css?v={V}">')
    barra=h[h.index('<header id="barra">'):h.index('<main>')]; pe=h[h.index('<footer id="rodape">'):h.index('<script src="simulador')]
    fora=lambda x:re.sub(r'href="#(\w+)"',lambda m:'href="index.html"' if m[1]=='topo' else f'href="index.html#{m[1]}"',x)
    barra,pe=fora(barra).replace('<a href="./" lang="pt"',f'<a href="{nome}.html" lang="pt"'),fora(pe)
    if nome=='contacto': pe='<div id="rodape" hidden></div>\n'+pe[pe.index('<div id="cookies"'):]
    if guia: tipos=tipos.replace(f'<link rel="stylesheet" href="paginas.css?v={V}">',f'<link rel="stylesheet" href="paginas.css?v={V}">\n<link rel="stylesheet" href="guias.css?v={V}">')
    en_=EN.get(nome,'index')+'.html'
    barra=barra.replace('en/index.html','en/'+en_); pe=pe.replace('en/index.html','en/'+en_)
    if nome=='solucoes': barra=barra.replace('<a href="solucoes.html">Outros setores</a></nav>\n    <a class="falar"','<a href="solucoes.html" aria-current="page">Outros setores</a></nav>\n    <a class="falar"')
    js=''.join(f'<script src="{s}"></script>\n' for s in scripts)
    return f'<!-- GERADO por fonte/gerar.py: mudar lá, não aqui -->\n'.join(['<!DOCTYPE html>\n',cab.replace('<!DOCTYPE html>\n','')])+''.join(f'<script type="application/ld+json">{x}</script>\n' for x in lds)+f'{tipos}</head>\n<body>\n{barra}<main{" class=guia" if guia else ""}>\n{corpo}\n</main>\n\n{pe}{js}</body>\n</html>\n'

paginas={
 'contacto':pagina('contacto','Contacto: Conversa Gratuita sobre o Seu CRM | FORMA','Marque uma conversa gratuita de 15 minutos sobre o seu CRM, website ou automações. Respondemos em menos de 24 horas úteis, também por WhatsApp.',(F/'contacto.html').read_text().strip(),[f'contacto.js?v={V}',f'pagina.js?v={V}'],'Contacto'),
 'solucoes':pagina('solucoes','Software à Medida para Empresas em Portugal | FORMA','Software, websites e automações à medida para clínicas, restaurantes, advogados, lojas e ginásios. Prazo e orçamento por escrito. Conversa gratuita.',solucoes(),[f'telas.js?v={V}',f'solucoes.js?v={V}',f'pagina.js?v={V}'],'Outros setores'),
 'privacidade':pagina('privacidade','Política de Privacidade | FORMA','Que dados a FORMA recolhe neste site, para que servem e como os pode pedir, corrigir ou apagar.',(F/'privacidade.html').read_text().strip(),[f'pagina.js?v={V}'],'Política de privacidade')}
ligacoes=re.search(r'<section id="ligacoes".*?</section>',inicio,re.S)[0]
guia=lambda nome,titulo,desc,curto,servico=None:pagina(nome,titulo,desc,(F/f'{nome}.html').read_text().strip().replace('<!-- LIGACOES -->',ligacoes),([f'telas.js?v={V}'] if 'minifilme' in (F/f'{nome}.html').read_text() else [])+[f'pagina.js?v={V}'],curto,servico,True)
guias={
 'crm-imobiliario':guia('crm-imobiliario','CRM Imobiliário: O Que É e Como Escolher | FORMA','O que faz um CRM imobiliário, como se compara com o Excel e cinco perguntas para escolher o certo para a sua agência. Com um caso real.','CRM imobiliário'),
 'crm-consultores-imobiliarios':guia('crm-consultores-imobiliarios','CRM para Consultores Imobiliários | FORMA','Um CRM feito para si: responde às leads enquanto está numa visita, cruza imóveis com compradores e lembra-o a quem ligar. Conversa gratuita.','CRM para consultores imobiliários','CRM para consultores imobiliários'),
 'automacoes-imobiliarias':guia('automacoes-imobiliarias','Automações para Imobiliárias: Leads e Visitas | FORMA','Automações para imobiliárias: resposta a leads em menos de 1 minuto, lembretes de visita, seguimento e relatórios ao proprietário. Veja exemplos.','Automações para imobiliárias','Automações para imobiliárias')}
for n,x in {**paginas,**guias}.items(): (P/f'{n}.html').write_text(x)
if (F/'ingles.py').exists():
    sys.path.insert(0,str(F)); import ingles; ingles.gerar(P,{'index':inicio,**paginas},pt,en,V)
print('feito: contacto.html, solucoes.html, '+', '.join(f'{n}.html' for n in guias))
