import { renderHome, renderHeader, renderFooter } from './presentation.mjs';
import { optimizeStyles, enhanceSite } from './seo.mjs';
import { AEO_LAST_UPDATED, renderRecipesCollectionAeoBand, renderAboutAeoBand, renderRecipeAeoBand } from './aeo.mjs';
import { readFile, writeFile, mkdir, cp, rm } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { createHash } from 'node:crypto';

const root = fileURLToPath(new URL('../', import.meta.url));
const read = (file) => readFile(path.join(root, file), 'utf8');
const recipes = JSON.parse(await read('src/content/recipes.json'));
const editorial = JSON.parse(await read('src/content/editorial.json'));
const images = JSON.parse(await read('src/content/images.json'));
const atmospheres = JSON.parse(await read('src/content/editorial-images.json'));
const draft = process.argv.includes('--draft');
if (!draft && recipes.some(r => !images[r.slug])) throw new Error('Every recipe must have its approved image before publishing.');
const out = path.join(root, 'dist');
if (path.relative(root, out) !== 'dist') throw new Error('Unexpected output path');
await rm(out, { recursive: true, force: true });
await mkdir(out, { recursive: true });
await cp(path.join(root, 'public'), out, { recursive: true, filter: source => !/-master\.(png|jpe?g)$/.test(source) });
const baseStyles = await read('src/styles/site.css');
const refinedStyles = baseStyles.replace('@media(prefers-reduced-motion:reduce)', (await read('src/styles/refinement.css')) + '\n@media(prefers-reduced-motion:reduce)');
const css = await optimizeStyles(root, refinedStyles);
const js = (await read('src/scripts/site.js')).replace(/\r\n/g,'\n');
const version = createHash('sha256').update(css + js).digest('hex').slice(0, 10);
await mkdir(path.join(out, 'assets'), { recursive: true });
await writeFile(path.join(out, `assets/site-${version}.css`), css);
await writeFile(path.join(out, `assets/site-${version}.js`), js);
const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const json = value => JSON.stringify(value).replace(/</g, '\\u003c');
const url = slug => `/recipes/${slug}/`;
const bySlug = slug => recipes.find(r => r.slug === slug);
const ingredientHTML = value => esc(value).replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
const cap = value => value[0].toUpperCase() + value.slice(1);
const arrow = '<span aria-hidden="true">↗</span>';
const searchIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/></svg>';
const mark = '<span class="wordmark">gochujang<span class="brand-dot">.</span></span>';
function photo(slug, cls = '', eager = false, sizes = '(max-width: 700px) 100vw, 50vw') {
  const i = images[slug];
  if (!i) return `<div class="image-pending ${cls}" aria-label="Recipe image in preparation"></div>`;
  return `<img class="${cls}" src="${esc(i.src)}" srcset="${esc(i.srcset)}" sizes="${sizes}" width="${i.width}" height="${i.height}" alt="${esc(i.alt)}" loading="${eager ? 'eager' : 'lazy'}" decoding="async" ${eager ? 'fetchpriority="high"' : ''} style="object-position:${esc(i.position || 'center')}">`;
}
function atmosphere(slug, eager = false) {
  const i = atmospheres[slug];
  const sizes = slug === 'seoul-table-atmosphere' ? '(max-width:760px) 1085px, (max-width:1100px) 1156px, max(100vw, 1351px)' : '(max-width:760px) calc(100vw - 40px), (max-width:1440px) 44vw, 600px';
  return `<img src="${esc(i.src)}" srcset="${esc(i.srcset)}" sizes="${sizes}" data-display-sizes="${sizes}" width="${i.width}" height="${i.height}" alt="${esc(i.alt)}" loading="${eager ? 'eager' : 'lazy'}" decoding="async" ${eager ? 'fetchpriority="high"' : ''}>`;
}
const laneCount = lane => recipes.filter(r => r.lane === lane).length;
function card(slug, index = '', cls = '') {
  const r = bySlug(slug), e = editorial[slug];
  return `<article class="recipe-tile ${cls}" data-recipe data-lane="${r.lane}" data-slug="${slug}" data-search="${esc(`${r.title} ${r.lane} ${e.deck} ${r.schema.recipeIngredient.join(' ')}`.toLowerCase())}"><a class="tile-image" href="${url(slug)}" tabindex="-1" aria-hidden="true">${photo(slug, '', false, '(max-width: 600px) 100vw, (max-width: 1000px) 50vw, 33vw')}<span class="image-arrow">${arrow}</span></a><div class="tile-meta"><span>${cap(r.lane)}</span>${index ? `<span>${index}</span>` : ''}</div><h3><a href="${url(slug)}">${esc(e.shortTitle)}</a></h3><p>${esc(e.note)}</p></article>`;
}
const header = renderHeader({mark,arrow,searchIcon});
const footer = renderFooter({mark,arrow});
const dialog = `<dialog id="search-dialog" aria-labelledby="search-title"><div class="search-dialog-head"><span class="eyebrow">The collection</span><button class="icon-button search-close" aria-label="Close search">×</button></div><h2 id="search-title">What sounds good?</h2><form action="/recipes/" method="get" toolname="search_gochujang_recipes" tooldescription="Search Gochujang (gochujang.net) published Korean recipes locally by dish name or ingredient. Non-PII browser search."><label class="sr-only" for="global-search">Search recipes or ingredients</label><div class="search-field">${searchIcon}<input id="global-search" name="q" type="search" placeholder="Try kimchi, noodles, chocolate…" autocomplete="off" toolparamdescription="Dish name, Korean fermented jang paste, or ingredient keyword (for example: kimchi, bibimbap, doenjang, chocolate)"><button class="button dark" type="submit">Search <span aria-hidden="true">→</span></button></div></form><p class="search-hint">Explore all 14 recipes, from Korean classics to new possibilities.</p><div class="search-suggestions"><a href="/recipes/?lane=traditional">Traditional</a><a href="/recipes/?lane=modern">Modern</a><a href="/recipes/?lane=fusion">Fusion</a></div></dialog><div class="toast" role="status" aria-live="polite"></div>`;
const mdAlternateForRoute = route => {
  if (['/404/', '/privacy/', '/terms/'].includes(route)) return '';
  const rel = route === '/' ? 'index.md' : `${route.replace(/^\/|\/$/g, '')}.md`;
  return `<link rel="alternate" type="text/markdown" href="https://gochujang.net/${rel}">`;
};
function layout({ title, description, route, body, schema, image, type = 'website', bodyClass = '' }) {
  const canonical = `https://gochujang.net${route}`;
  const shareImage = images[image]?.jpg || images[image]?.src;
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="theme-color" content="#f5f1e8"><title>${esc(title)}</title><meta name="description" content="${esc(description)}"><link rel="canonical" href="${canonical}">${mdAlternateForRoute(route)}<meta property="og:type" content="${type}"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}"><meta property="og:url" content="${canonical}"><meta property="og:site_name" content="Gochujang">${shareImage ? `<meta property="og:image" content="https://gochujang.net${shareImage}"><meta name="twitter:card" content="summary_large_image">` : ''}<link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="preload" href="/fonts/newsreader.woff2" as="font" type="font/woff2" crossorigin><link rel="preload" href="/fonts/dm-sans.woff2" as="font" type="font/woff2" crossorigin><link rel="stylesheet" href="/assets/site-${version}.css"><script src="/assets/site-${version}.js" defer></script>${schema ? `<script type="application/ld+json">${json(schema)}</script>` : ''}</head><body id="top" class="${bodyClass}">${header}<main id="main">${body}</main>${footer}${dialog}</body></html>`;
}
const featured = ['dolsot-bibimbap', 'rose-tteokbokki', 'yangnyeom-fried-chicken'];
const lanes = [{id:'traditional',num:'01',text:'The foundations. Familiar Korean dishes, with their identity kept intact.'},{id:'modern',num:'02',text:'Korean cooking in motion. New expressions, honestly named.'},{id:'fusion',num:'03',text:'An open pantry. Korean ingredients in conversation with other cuisines.'}];
const home = renderHome({photo,atmosphere,card,lanes,laneCount,cap,arrow});
await page('/', layout({title:'Gochujang — The Seoul Table',description:'Korean classics, modern favorites, and unexpected ways with gochujang. Explore 14 recipes, from dolsot bibimbap to gochujang chocolate tart.',route:'/',body:home,image:'gochujang-glazed-galbi-short-ribs'}));
const ordered = ['gochujang-glazed-galbi-short-ribs', ...featured, 'kimchi-jjigae', 'gochujang-miso-black-cod', 'baechu-kimchi', 'ssam-with-ssamjang', 'buldak-fire-noodles', 'doenjang-jjigae','gochujang-bolognese','gochujang-birria-tacos','gochujang-shakshuka','gochujang-dark-chocolate-tart'];
const collection = `<article id="gochujang-recipes"><div class="collection-header wrap"><figure class="collection-heading-photo">${photo('dolsot-bibimbap','',false)}</figure><p class="eyebrow">The Seoul Table · Recipe collection</p><h1>Follow your <em>appetite.</em></h1><p>Comforting classics. Something a little fiery. A completely new direction.<br> Find your place at the table.</p></div><div class="wrap collection" data-collection><div class="collection-controls"><div class="filter-buttons" role="group" aria-label="Filter recipe collection"><button data-filter="all" aria-pressed="true">All recipes <span>14</span></button>${lanes.map(l=>`<button data-filter="${l.id}" aria-pressed="false">${cap(l.id)} <span>${laneCount(l.id)}</span></button>`).join('')}<button data-filter="saved" aria-pressed="false">Saved <span data-saved-count>0</span></button></div><form class="collection-search" role="search" data-collection-form toolname="filter_gochujang_collection" tooldescription="Filter the 14 published Gochujang recipes locally in the browser by dish name or ingredient keyword. Non-PII browser filter.">${searchIcon}<label class="sr-only" for="collection-query">Search recipes or ingredients</label><input id="collection-query" name="q" type="search" placeholder="Find a dish or ingredient" toolparamdescription="Dish title, culinary lane (traditional, modern, fusion), or Korean pantry ingredient keyword"></form></div><div class="collection-status"><p aria-live="polite" data-result-count>14 recipes to explore</p><button class="text-button" data-clear hidden>Clear filters ×</button></div><h2 class="sr-only">Recipe list</h2><div class="recipe-grid collection-grid">${ordered.map((s,i)=>card(s,String(i+1).padStart(2,'0'))).join('')}</div><div class="no-results" hidden><h2>A different craving?</h2><p>No recipes match those filters. Try another ingredient or browse the full collection.</p><button class="button dark" data-reset>See all recipes →</button></div><noscript><p>All 14 recipes are shown. Enable JavaScript to search, filter, and save recipes.</p></noscript></div>${renderRecipesCollectionAeoBand(recipes)}</article>`;
await page('/recipes/',layout({title:'The Recipe Collection — Gochujang',description:'Explore every Gochujang recipe. Browse traditional Korean dishes, modern favorites, and clearly labeled fusion recipes.',route:'/recipes/',body:collection,image:'dolsot-bibimbap'}));
function recipePage(r) {
  const e=editorial[r.slug];
  const block = name => r.blocks.find(b=>b.name===name)?.html || '';
  const ingredientNotesHtml = block('ingredient-notes').replace(/<section>/g, '<div class="ingredient-note-group">').replace(/<\/section>/g, '</div>');
  const troubleshootingHtml = block('troubleshooting').replace(/^<h2>Troubleshooting<\/h2><table>/, '<table><caption class="trouble-caption">Troubleshooting</caption>');
  const stepHTML = r.blocks.filter(b=>b.name==='step').map(b=>`<li class="method-step" data-content-block="step-${b.step}"><span class="step-number" aria-hidden="true">${String(b.step).padStart(2,'0')}</span><div>${b.html.replace(/<\/?figcaption>/g,'').replace(/<strong>Step \d+\.<\/strong>/,'')}</div></li>`).join('');
  const extra = r.blocks.filter(b=>['doneness','finish-plate'].includes(b.name)).map(b=>`<div class="recipe-prose extra-block" data-content-block="${b.name}">${b.html}</div>`).join('');
  let ingredientIndex=0;
  const ingredients = r.groups.map(g=>`<fieldset><legend>${esc(g.title)}</legend>${g.items.map(item=>`<label class="ingredient"><input type="checkbox" data-ingredient="${ingredientIndex++}"><span>${ingredientHTML(item)}</span></label>`).join('')}</fieldset>`).join('');
  const schema = {...r.schema, description:e.deck, image:images[r.slug] ? [`https://gochujang.net${images[r.slug].jpg || images[r.slug].src}`] : [], url:`https://gochujang.net${url(r.slug)}`, mainEntityOfPage:`https://gochujang.net${url(r.slug)}`};
  const body = `<article class="recipe-page" id="recipe-${r.slug}" data-recipe-slug="${r.slug}"><div class="wrap recipe-heading"><nav class="breadcrumbs" aria-label="Breadcrumb"><a href="/">Home</a><span>/</span><a href="/recipes/">Recipes</a><span>/</span><a href="/recipes/?lane=${r.lane}">${cap(r.lane)}</a></nav><p class="eyebrow">${cap(r.lane)} · The Seoul Table</p><h1>${esc(r.title)}</h1><p class="recipe-deck">${esc(e.deck)}</p><p class="recipe-meta">${esc(r.metadata)}</p><div class="recipe-actions"><a class="button dark" href="#rpc-card">Jump to recipe <span aria-hidden="true">↓</span></a><button class="button outline" data-save="${r.slug}" aria-pressed="false"><span aria-hidden="true">♡</span> <span data-save-label>Save recipe</span></button><button class="text-button" data-print>Print recipe <span aria-hidden="true">↗</span></button><button class="text-button" data-copy-link>Copy link <span aria-hidden="true">＋</span></button></div></div><figure class="recipe-hero wrap">${photo(r.slug,'',true,'(max-width: 700px) 100vw, 1200px')}<figcaption><span>${esc(e.note)}</span><span>${cap(r.lane)} / ${esc(e.shortTitle)}</span></figcaption></figure><div class="recipe-story wrap"><p class="eyebrow">Behind the dish</p><div class="recipe-prose" data-content-block="intro">${block('intro')}</div></div><div class="recipe-jump wrap"><span class="eyebrow">In the kitchen</span><nav aria-label="Recipe sections"><a href="#rpc-card">Ingredients</a><a href="#rpc-method">Method</a><a href="#rpc-troubleshooting">Troubleshooting</a><a href="#rpc-storage">Storage & variations</a></nav></div><div class="recipe-body wrap" id="rpc-card"><aside class="ingredients-panel" aria-label="Ingredients"><p class="eyebrow">The recipe</p><h2>Everything <br><em>you’ll need.</em></h2><p class="yield">${esc(r.schema.recipeYield)}</p><div class="recipe-timing">${r.times.split(' · ').map(t=>`<p>${esc(t)}</p>`).join('')}</div><p class="ingredient-help">Tap each ingredient as you go.</p><p class="ingredient-progress" data-ingredient-progress aria-live="polite">0 of ${ingredientIndex} ingredients checked</p>${ingredients}<button class="text-button ingredient-reset" data-reset-ingredients>Reset checklist ↺</button></aside><div class="method-panel"><div class="before-cooking recipe-prose" data-content-block="before-you-cook"><p class="eyebrow">Set yourself up</p><h2>Before you cook</h2>${block('before-you-cook')}</div><div id="rpc-method"><div class="method-heading"><h2>Let’s make it.</h2><button class="text-button" data-cook-mode aria-pressed="false">Larger text ＋</button></div><ol class="method-list">${stepHTML}</ol></div>${extra}<details class="ingredient-notes"><summary>More on the ingredients <span aria-hidden="true">＋</span></summary><div class="recipe-prose" data-content-block="ingredient-notes">${ingredientNotesHtml}</div></details><div class="recipe-prose trouble-block" id="rpc-troubleshooting" data-content-block="troubleshooting">${troubleshootingHtml}</div><div class="recipe-prose storage-block" id="rpc-storage" data-content-block="storage-variations">${block('storage-variations')}</div></div></div>${renderRecipeAeoBand(r, e, ingredientIndex)}</article><section class="section related wrap"><div class="section-heading"><div><p class="eyebrow">Keep the good food coming</p><h2>Make room for <em>one more.</em></h2></div><a class="text-link" href="/recipes/">All recipes ${arrow}</a></div><div class="recipe-grid">${e.related.map(s=>card(s)).join('')}</div></section>`;
  return layout({title:`${r.title} — Gochujang`,description:e.deck,route:url(r.slug),body,schema,image:r.slug,type:'article',bodyClass:'is-recipe'});
}
for (const r of recipes) await page(url(r.slug), recipePage(r));
const about = `<article id="gochujang-approach"><div class="about-hero wrap"><p class="eyebrow">Our approach</p><h1>Rooted in Korea.<br><em>Room to explore.</em></h1><p>Gochujang is a collection for curious home cooks: a place for the dishes that anchor Korean cooking, and the ideas that carry its ingredients somewhere new.</p></div><div class="about-image wrap">${photo('ssam-with-ssamjang','',true,'100vw')}<span>Good food is meant to be shared.</span></div><div class="section about-body wrap"><div><p class="eyebrow">Know what you’re cooking</p><h2>Three paths.<br><em>One table.</em></h2></div><div>${lanes.map(l=>`<div class="about-lane"><span class="eyebrow">${l.num} / ${laneCount(l.id)} recipes</span><h3>${cap(l.id)}</h3><p>${l.text}</p><a class="text-link" href="/recipes/?lane=${l.id}">Explore ${l.id} ${arrow}</a></div>`).join('')}</div></div><div class="about-note wrap"><h2>Who operates this collection</h2><p>Gochujang is operated by Oak &amp; Main Developers LLC. The traditional, modern and fusion labels describe the collection; they are not credentials for an individual author or a kitchen-testing certification.</p><h2>A note on the pictures.</h2><p>The recipe images and editorial still lifes in this edition were created with AI. The recipe images illustrate each dish. They are visual interpretations of the ingredients and preparation, rather than photographs of kitchen tests. Follow the written recipe for quantities, technique, and doneness.</p><p>Want to spend more time around the grill? Visit our companion site, <a href="https://kbbqguide.com/">KBBQGuide ↗</a>.</p><a class="button dark" href="/recipes/">Find something to cook ${arrow}</a></div>${renderAboutAeoBand(recipes)}</article>`;
await page('/about/',layout({title:'Our Approach — Gochujang',description:'Korean roots and an open kitchen. Discover how Gochujang brings together traditional, modern, and fusion recipes.',route:'/about/',body:about,image:'ssam-with-ssamjang'}));
// Legal pages: rendered with the site layout from legal/templates + legal/legal.config.json,
// so they get the header, footer, SEO pass and sitemap. scripts/legal-build.mjs then
// finds them built and only re-checks the tokens.
const legal = JSON.parse(await read('legal/legal.config.json'));
const legalFill = s => s.replace(/\{\{([A-Z_]+)\}\}/g, (_, k) => {
  const key = k.toLowerCase();
  if (key === 'analytics_list') return (legal.analytics || []).map(a => `<li>${esc(a)}</li>`).join('') || '<li>None</li>';
  if (key === 'amazon_sentence') return legal.amazon ? '<p>As an Amazon Associate I earn from qualifying purchases.</p>' : '';
  if (legal[key] === undefined) throw new Error(`legal template token {{${k}}} has no config value`);
  return esc(legal[key]);
});
const legalPages = { privacy: { title: 'Privacy Policy', description: 'How The Seoul Table (gochujang.net) handles data: analytics, recipes saved in your browser, who runs the site, and your privacy rights.' }, terms: { title: 'Terms of Use', description: 'The terms for using The Seoul Table (gochujang.net), operated by Oak and Main Developers LLC, including governing law and contact details.' } };
const legalRoutes = [];
for (const slug of legal.pages.filter(p => legalPages[p])) {
  const html = legalFill(await read(`legal/templates/${slug}.html`));
  const heading = html.match(/<h1>(.*?)<\/h1>/)?.[1] || legalPages[slug].title;
  const body = `<article id="gochujang-${slug}"><header class="about-hero wrap legal-hero"><p class="eyebrow">The fine print · Last updated: ${AEO_LAST_UPDATED}</p><h1>${heading}</h1><p class="aeo-bluf">${esc(legalPages[slug].description)}</p></header><div class="about-note wrap legal-page">${html.replace(/<h1>.*?<\/h1>\s*/, '')}</div></article>`;
  await page(`/${slug}/`, layout({ title: `${legalPages[slug].title} — Gochujang`, description: legalPages[slug].description, route: `/${slug}/`, body }));
  legalRoutes.push(`/${slug}/`);
}
await page('/404/',layout({title:'A little off the menu — Gochujang',description:'Find your next dish in the Gochujang recipe collection.',route:'/404/',body:'<section class="not-found wrap"><p class="eyebrow">404 · Page not found</p><h1>A little off<br><em>the menu.</em></h1><p>Let’s get you back to something good.</p><a href="/recipes/" class="button dark">Explore the recipes ↗</a></section>'}));
await cp(path.join(out,'404/index.html'),path.join(out,'404.html'));
const routes=['/','/recipes/','/about/',...legalRoutes,...recipes.map(r=>url(r.slug))];
await writeFile(path.join(out,'sitemap.xml'),`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${routes.map(r=>`<url><loc>https://gochujang.net${r}</loc></url>`).join('')}</urlset>`);
await writeFile(path.join(out,'robots.txt'),'User-agent: *\nAllow: /\nSitemap: https://gochujang.net/sitemap.xml\n');
await writeFile(path.join(out,'search.json'),json(recipes.map(r=>({slug:r.slug,title:r.title,lane:r.lane}))));
console.log(`Built ${routes.length} pages, ${recipes.length} intact recipes, ${Object.keys(images).length} recipe images${draft?' (draft)':''}.`);
async function page(route, html) {const target=path.join(out,route.replace(/^\//,''),'index.html');await mkdir(path.dirname(target),{recursive:true});await writeFile(target,html);}

await enhanceSite({root,recipes,images,editorial,domain:"https://gochujang.net",brand:"Gochujang"});
