// IMP-12: every published recipe page carries one valid Recipe object that
// says what the page says. Run after `pnpm build`; this reads the pages in
// dist/, so a missing or stale build fails loudly. `verify.mjs` pins the recipe
// fields to the original exports; this adds the rules Google's Recipe guidance
// states (https://developers.google.com/search/docs/appearance/structured-data/recipe)
// and checks that every value is on the visible page.
import { readFile, readdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { load } from 'cheerio';
import sharp from 'sharp';

const root=fileURLToPath(new URL('../',import.meta.url));
const read=p=>readFile(path.join(root,p),'utf8');
const recipes=JSON.parse(await read('src/content/recipes.json'));
const images=JSON.parse(await read('src/content/images.json'));
const domain='https://gochujang.net';
const LD_JSON=/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g;
// Whole days, hours, minutes and seconds; not a bare "P" and no free text.
const ISO_DURATION=/^P(?=\d|T\d)(?:\d+D)?(?:T(?=\d)(?:\d+H)?(?:\d+M)?(?:\d+(?:\.\d+)?S)?)?$/;
// Nothing on the site holds these; publishing one would be a guess.
const NOT_HELD=['aggregateRating','review','reviewCount','nutrition','datePublished'];
const GOOGLE_MIN_IMAGE_PIXELS=50_000;
const failures=[];
const plain=html=>load(`<div>${html}</div>`)('div').first().text().replace(/\s+/g,' ').trim();
const words=text=>text.toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const text=value=>typeof value==='string'&&value.trim().length>0;
// Parse rather than regex-strip: a parser drops every <script>/<style>, whatever its case or spacing.
const visibleWords=html=>{const $=load(html);$('script,style').remove();return words($.root().text().replace(/\s+/g,' ').trim());};
const nodesOf=blocks=>blocks.flatMap(block=>block['@graph']||[block]);

/** Every way one recipe page's structured data breaks a rule; empty when it keeps them all. */
function recipeProblems(html, slug){
  let blocks;
  try{blocks=[...html.matchAll(LD_JSON)].map(match=>JSON.parse(match[1]));}
  catch(error){return[`JSON-LD is not valid JSON (${error.message})`];}
  if(!blocks.length)return['no JSON-LD'];
  const problems=[];
  const fail=message=>problems.push(message);
  for(const block of blocks)if(block['@graph']&&block['@context']!=='https://schema.org')fail('@context is not schema.org');
  const found=nodesOf(blocks).filter(node=>node?.['@type']==='Recipe');
  if(found.length!==1)return[`expected exactly one Recipe object, found ${found.length}`];
  const r=found[0],$=load(html),canonical=$('link[rel="canonical"]').attr('href');
  const visible=visibleWords(html);
  // Required by Google: name and image.
  if(!text(r.name))fail('missing required name');
  else if(words(r.name)!==words(plain($('h1').html()||'')))fail(`name must match the visible h1 (${r.name})`);
  if(r.url!==canonical)fail('url must be the page');
  if(!Array.isArray(r.image)||!r.image.length)fail('missing required image');
  else{
    const [first]=r.image;
    if(typeof first!=='string'||!first.startsWith(`${domain}/`))fail(`image must be an absolute site URL (${first})`);
    else if(first!==domain+images[slug].jpg)fail(`image must be the recipe's own image (${first})`);
  }
  if(r.author?.['@type']!=='Organization'||!text(r.author?.name))fail('author must be the publishing Organization');
  if(!r.publisher)fail('missing publisher');
  if(!text(r.description))fail('missing description');
  else if(r.description.includes('**'))fail('description carries Markdown marks');
  if(!text(r.recipeYield))fail('missing recipeYield');
  if(!text(r.recipeCategory))fail('missing recipeCategory');
  if(!text(r.recipeCuisine))fail('missing recipeCuisine');
  // Google: "Don't use a tag that's actually a recipeCategory or recipeCuisine."
  if(r.keywords!==undefined){
    const terms=(Array.isArray(r.keywords)?r.keywords.map(String):String(r.keywords).split(',')).map(term=>term.trim());
    const facets=[r.recipeCategory,r.recipeCuisine].map(field=>String(field??'').trim().toLowerCase());
    if(!terms.some(Boolean))fail('empty keywords');
    else if(terms.every(term=>facets.includes(term.toLowerCase())))fail(`keywords only repeat the cuisine and the category (${r.keywords})`);
    if(new Set(terms.map(term=>term.toLowerCase())).size!==terms.length)fail('a keyword is listed twice');
  }
  if(!Array.isArray(r.recipeIngredient)||!r.recipeIngredient.length)fail('missing recipeIngredient');
  else for(const line of r.recipeIngredient){
    if(!text(line))fail('blank ingredient line');
    else if(!visible.includes(words(line)))fail(`ingredient is not on the visible page (${line})`);
  }
  if(!Array.isArray(r.recipeInstructions)||!r.recipeInstructions.length)fail('missing recipeInstructions');
  else for(const [index,step] of r.recipeInstructions.entries()){
    // `verify.mjs` pins every step to the original export, which names it
    // "Step N", so a step's name is not judged here.
    if(step?.['@type']!=='HowToStep'||!text(step?.text))fail(`step ${index+1} must be a HowToStep with text`);
    else if(!visible.includes(words(step.text)))fail(`step ${index+1} is not on the visible page`);
    if(step?.url!==`${canonical}#step-${index+1}`||$(`#step-${index+1}`).length!==1)fail(`step ${index+1} must link to its anchor on the page`);
  }
  for(const key of ['prepTime','cookTime','totalTime'])if(r[key]!==undefined&&!ISO_DURATION.test(r[key]))fail(`${key} must be an ISO 8601 duration (${r[key]})`);
  // Google: cookTime is always used together with prepTime.
  if('cookTime' in r&&!('prepTime' in r))fail('cookTime without prepTime');
  for(const key of NOT_HELD)if(key in r)fail(`${key} is not held as data and must not be published`);
  const page=nodesOf(blocks).find(node=>node?.['@type']==='WebPage');
  if(page?.mainEntity?.['@id']!==r['@id'])fail('the WebPage node must name the Recipe as its main entity');
  return problems;
}

let ingredients=0,steps=0;
for(const recipe of recipes){
  const file=`recipes/${recipe.slug}/index.html`,html=await read(`dist/${file}`);
const problems=recipeProblems(html,recipe.slug);
  const blocks=problems.some(problem=>problem.startsWith('JSON-LD is not valid'))?[]:[...html.matchAll(LD_JSON)].map(match=>JSON.parse(match[1]));
  const schema=nodesOf(blocks).find(node=>node?.['@type']==='Recipe');
  // The image must be a real file of the size the site states for it.
  if(Array.isArray(schema?.image)&&schema.image[0]===domain+images[recipe.slug].jpg){
    const target=path.join(root,'dist',new URL(schema.image[0]).pathname);
    const metadata=await sharp(target).metadata().catch(()=>null);
    if(!metadata)problems.push('image file is missing from dist/');
    else if(metadata.width!==images[recipe.slug].width||metadata.height!==images[recipe.slug].height)problems.push('image file is not the size the site states for it');
    else if(metadata.width*metadata.height<GOOGLE_MIN_IMAGE_PIXELS)problems.push('image is under 50k pixels');
  }
  ingredients+=schema?.recipeIngredient?.length??0;steps+=schema?.recipeInstructions?.length??0;
  for(const problem of problems)failures.push(`${file}: ${problem}`);
}

// No other page carries a Recipe object.
const htmlFiles=[];
async function walk(dir){for(const entry of await readdir(dir,{withFileTypes:true})){const file=path.join(dir,entry.name);if(entry.isDirectory())await walk(file);else if(entry.name.endsWith('.html'))htmlFiles.push(file);}}
await walk(path.join(root,'dist'));
let recipePages=0;
for(const file of htmlFiles){
  const html=await readFile(file,'utf8');
  if(!html.includes('"@type":"Recipe"'))continue;
  recipePages++;
  if(!recipes.some(recipe=>file===path.join(root,'dist','recipes',recipe.slug,'index.html')))failures.push(`${path.relative(root,file)}: a page that is not a recipe carries a Recipe object`);
}
if(recipePages!==recipes.length)failures.push(`expected ${recipes.length} pages with a Recipe object, found ${recipePages}`);

// The checker must be able to fail: break one built page on purpose and
// expect each break to be reported.
const sample=recipes[0],sampleHtml=await read(`dist/recipes/${sample.slug}/index.html`);
const rewrite=(html,transform)=>html.replace(LD_JSON,(block,json)=>json.includes('"@type":"Recipe"')?block.replace(json,()=>JSON.stringify(transform(JSON.parse(json))).replace(/</g,'\\u003c')):block);
const recipeBlock=[...sampleHtml.matchAll(LD_JSON)][0][0];
const broken=[
  ['invalid JSON',sampleHtml.replace('"@context":"https://schema.org","@type":"Recipe"','"@context":https://schema.org,"@type":"Recipe"'),/not valid JSON/],
  ['no image',rewrite(sampleHtml,schema=>{delete schema.image;return schema;}),/missing required image/],
  ['an empty name',rewrite(sampleHtml,schema=>({...schema,name:''})),/missing required name/],
  ['a name the page does not show',rewrite(sampleHtml,schema=>({...schema,name:'A Different Dish'})),/visible h1/],
  ["another recipe's image",rewrite(sampleHtml,schema=>({...schema,image:[domain+images[recipes[1].slug].jpg]})),/recipe's own image/],
  ['keywords that repeat the cuisine and category',rewrite(sampleHtml,schema=>({...schema,keywords:`${schema.recipeCategory}, ${schema.recipeCuisine}`})),/keywords only repeat/],
  ['a description with Markdown marks',rewrite(sampleHtml,schema=>({...schema,description:'**Lane: modern.** A changed description.'})),/Markdown marks/],
  ['a rating',rewrite(sampleHtml,schema=>({...schema,aggregateRating:{ratingValue:'4.9',ratingCount:'120'}})),/aggregateRating/],
  ['a time that is not ISO 8601',rewrite(sampleHtml,schema=>({...schema,totalTime:'55 minutes'})),/ISO 8601/],
  ['a second Recipe object',sampleHtml.replace('</head>',`${recipeBlock}</head>`),/exactly one Recipe object/],
];
for(const [label,mutated,expected] of broken){
  if(mutated===sampleHtml)failures.push(`the ${label} mutation did not change the page`);
  else if(!expected.test(recipeProblems(mutated,sample.slug).join('\n')))failures.push(`the checker accepted a page with ${label}`);
}

if(failures.length){console.error(failures.join('\n'));process.exitCode=1;}
else console.log(`PASS Recipe JSON-LD: ${recipes.length} recipe pages with one valid Recipe object each (required name and image, author, description, yield, ${ingredients} ingredients and ${steps} HowToStep items that all appear on the visible page, ISO 8601 times, no keyword list that only repeats the cuisine and the category, every image a real file above Google's 50k-pixel floor); no other page carries a Recipe object; no ratings, reviews, nutrition or publish date; ten deliberate breakages of a built page were each rejected.`);
