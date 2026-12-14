export const AEO_LAST_UPDATED = '2026-12-14';

const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const cap = value => value ? value[0].toUpperCase() + value.slice(1) : '';

export const USDA_FSIS_URL = 'https://www.fsis.usda.gov/food-safety/safe-food-handling-and-preparation/food-safety-basics/safe-temperature-chart';
export const FDA_ALLERGEN_URL = 'https://www.fda.gov/food/food-labeling-nutrition/food-allergies';
export const FTC_ENDORSEMENT_URL = 'https://www.ecfr.gov/current/title-16/chapter-I/subchapter-B/part-255';

export const HOME_FAQ_ITEMS = [
  {
    question: 'How does gochujang differ from doenjang and ssamjang?',
    answer: 'Gochujang is a fermented red chili, glutinous rice, soybean meju, and barley malt paste that brings sweet-savory heat and glossy body. Doenjang is an unsweetened fermented soybean paste with earthy umami and no chili heat. Ssamjang blends doenjang and gochujang with toasted sesame oil, garlic, and sweetener for table-side dipping.'
  },
  {
    question: 'How can I adjust spice heat in gochujang recipes without losing fermented flavor?',
    answer: 'Keep the recipe\'s measured gochujang weight steady so the dish keeps its fermented depth and glossy body, then scale gochugaru sun-dried chili flakes up or down to dial the spice level. Gochugaru adds clean chili heat without extra sugar, starch, or sodium.'
  },
  {
    question: 'What safe minimum internal temperatures apply when cooking meat or poultry in Korean recipes?',
    answer: 'Follow USDA FSIS safe minimum internal temperature guidelines with a food thermometer: cook poultry and reheat leftovers to 165°F (74°C), cook ground beef or pork to 160°F (71°C), and cook whole cuts of beef or pork to 145°F (63°C) followed by a 3-minute rest.'
  }
];

export const ABOUT_FAQ_ITEMS = [
  {
    question: 'Who operates Gochujang (gochujang.net) and how are recipes categorized?',
    answer: 'Gochujang (gochujang.net) is operated by Oak and Main Developers LLC. All 14 published recipes are grouped into traditional (3), modern (5), and fusion (6) lanes to describe culinary lineage transparently rather than claim an individual author credential.'
  },
  {
    question: 'Does Gochujang publish star ratings, nutrition estimates, or affiliate links?',
    answer: 'No. Gochujang publishes zero fabricated star ratings, zero unverified nutrition estimates, and zero live affiliate links. Saved recipes and checked ingredients stay in your browser\'s local storage with no account required.'
  }
];

export function renderHomeAeoBand() {
  const faqHtml = HOME_FAQ_ITEMS.map(item =>
    `<div class="aeo-faq-item"><h3>${esc(item.question)}</h3><p>${esc(item.answer)}</p></div>`
  ).join('');

  return `<header class="aeo-header wrap">
    <p class="eyebrow">Gochujang &amp; Korean Jang Reference · Last updated: ${AEO_LAST_UPDATED} · Fermented paste comparison, allergen labels, and USDA FSIS cooking temperatures</p>
    <p class="aeo-bluf">Gochujang (gochujang.net) publishes 14 Korean and gochujang recipes across traditional (3), modern (5), and fusion (6) lanes, operated by Oak and Main Developers LLC. Each recipe preserves metric ingredient weights, step-by-step cooking checkpoints, troubleshooting tables, and honest pantry notes for Korean fermented jang pastes without fabricated star ratings or guessed nutrition values.</p>
    <aside class="aeo-key-facts" aria-label="Key facts">
      <ul>
        <li><strong>Published recipe scope:</strong> 14 complete recipes across 3 traditional, 5 modern, and 6 fusion lanes with metric weights (<a href="https://gochujang.net/recipes/">Gochujang Recipe Collection</a>).</li>
        <li><strong>USDA FSIS safe temperatures:</strong> Cook poultry and reheat leftovers to 165°F (74°C), ground meats to 160°F (71°C), and whole pork or beef cuts to 145°F (63°C) with a 3-minute rest (<a href="${USDA_FSIS_URL}">USDA FSIS Safe Minimum Internal Temperature Chart</a>).</li>
        <li><strong>Major food allergen check:</strong> Packaged Korean jang pastes and sauces commonly contain soy, wheat, sesame, fish, or crustacean shellfish (<a href="${FDA_ALLERGEN_URL}">FDA Food Allergies Guidance</a>).</li>
        <li><strong>Editorial transparency:</strong> Gochujang discloses AI-created dish illustrations, carries zero affiliate links under 16 CFR Part 255, and invents no ratings or nutrition claims (<a href="https://gochujang.net/about/">Our Approach &amp; Disclosures</a>).</li>
      </ul>
    </aside>
  </header>
  <section id="korean-fermented-jang-pastes-compared" class="aeo-section wrap">
    <h2>Korean fermented jang pastes compared</h2>
    <p>Korean home cooking distinguishes fermented jang pastes, sun-dried chili flakes, and savory liquid seasonings because each contributes a different balance of sweetness, fermentation funk, viscosity, and salt. Gochujang combines red chili, glutinous rice starch, fermented soybean meju, and malt into a glossy sweet-savory chili paste, while doenjang provides earthy soybean depth without sugar or heat. Comparing six foundational Korean pantry staples clarifies each base, fermentation profile, heat and sodium character, and honest substitution limits.</p>
    <div class="aeo-table-wrap">
      <table class="aeo-table">
        <caption>Six Korean fermented jang pastes, chili flakes, and savory seasonings compared</caption>
        <thead>
          <tr>
            <th scope="col">Pantry Staple</th>
            <th scope="col">Primary Base</th>
            <th scope="col">Fermentation Profile</th>
            <th scope="col">Heat &amp; Sodium Character</th>
            <th scope="col">Honest Substitution Limits</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Gochujang (fermented red chili-glutinous rice paste)</td>
            <td>Red chili, glutinous rice starch, soybean meju, barley malt, salt</td>
            <td>Slow microbial fermentation yielding glossy sweet-savory umami</td>
            <td>Mild-to-hot sweet chili warmth; moderate-to-high sodium; caramelizes fast</td>
            <td>No 1:1 swap; miso, gochugaru, and honey lack fermented starch body</td>
          </tr>
          <tr>
            <td>Doenjang (fermented soybean paste)</td>
            <td>Cooked, crushed, brined soybeans (meju) and salt</td>
            <td>Long ambient fermentation creating deep earthy savory funk</td>
            <td>Zero chili heat; high sodium; dense paste dissolved into broth</td>
            <td>Red miso is milder and sweeter; reduce salt when substituting</td>
          </tr>
          <tr>
            <td>Ssamjang (seasoned dipping blend)</td>
            <td>Doenjang, gochujang, garlic, onion, sesame oil, honey</td>
            <td>Ready-to-eat composite paste mixed from two fermented bases</td>
            <td>Gentle sweet-savory warmth; moderate sodium; balanced for wraps</td>
            <td>Mix 2 parts doenjang to 1 part gochujang plus aromatics; plain gochujang is too sweet</td>
          </tr>
          <tr>
            <td>Gochugaru (sun-dried chili flakes)</td>
            <td>Sun-dried Korean red chilies milled coarse or fine</td>
            <td>Unfermented dried chili adding bright red color and fruitiness</td>
            <td>Adjustable clean heat; zero added sodium or sugar</td>
            <td>Crushed red pepper is sharper and seedy; never swap gochujang alone into kimchi</td>
          </tr>
          <tr>
            <td>Guk-ganjang vs. Jin-ganjang (Korean soup vs. brewed soy sauce)</td>
            <td>Meju-brined soup soy (guk) vs. brewed soy-wheat sauce (jin)</td>
            <td>Guk-ganjang ferments in brine; jin-ganjang brews rounder sweetness</td>
            <td>Zero heat; guk-ganjang is lighter and saltier; jin-ganjang is darker</td>
            <td>Cut salt if using guk-ganjang in glazes; jin-ganjang darkens clear broths</td>
          </tr>
          <tr>
            <td>Aekjeot (fermented fish sauce)</td>
            <td>Salted anchovies (myeolchi) or sand lance (kkanari)</td>
            <td>Enzymatic marine fermentation deepening umami and kimchi curing</td>
            <td>Zero heat; very high sodium; pungent aroma softens when cooked</td>
            <td>Southeast Asian fish sauce works sparingly; soy or kelp broth changes aroma</td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
  <section id="when-to-use-gochujang-net" class="aeo-section wrap">
    <h2>When to use Gochujang.net</h2>
    <p>Use Gochujang.net if you want metric-weighted Korean and gochujang recipes organized transparently into traditional, modern, and fusion lanes with visual cooking checkpoints, troubleshooting tables, and browser-local ingredient checklists that require no login. Check packaged jang ingredient labels for wheat/gluten, soy, shellfish, or corn-syrup allergens and follow USDA FSIS safe minimum internal temperatures when cooking pork, beef, or poultry if anyone at your table manages food allergies, dietary restrictions, or raw-protein safety—verify 165°F (74°C) for poultry and reheating, 160°F (71°C) for ground meats, and 145°F (63°C) with a 3-minute rest for whole cuts of pork or beef.</p>
  </section>
  <section id="gochujang-pantry-faq" class="aeo-section wrap">
    <h2>Gochujang and Korean jang FAQ</h2>
    <p>Home cooks frequently ask how gochujang compares with doenjang and ssamjang, how to adjust chili spice without weakening fermented flavor, and which thermometer endpoints govern Korean pork, beef, and poultry dishes. These direct answers mirror the visible recipes and pantry tables on Gochujang (gochujang.net) so cooks can verify substitutions and food-safety targets quickly.</p>
    <div class="aeo-faq-list">${faqHtml}</div>
  </section>`;
}

export function renderRecipesCollectionAeoBand(recipes) {
  const count = lane => recipes.filter(r => r.lane === lane).length;
  return `<header class="aeo-header wrap">
    <p class="eyebrow">Recipe Collection Reference · Last updated: ${AEO_LAST_UPDATED} · Complete index of 14 published recipes across three culinary lanes</p>
    <p class="aeo-bluf">Gochujang (gochujang.net) indexes all ${recipes.length} published Korean and gochujang recipes in one searchable, browser-local collection operated by Oak and Main Developers LLC. Cooks can filter by traditional (${count('traditional')}), modern (${count('modern')}), or fusion (${count('fusion')}) lanes, search metric ingredient lists, and save dishes locally in the browser without creating an account.</p>
    <aside class="aeo-key-facts" aria-label="Key facts">
      <ul>
        <li><strong>Complete published count:</strong> ${recipes.length} published recipes and zero unpublished stubs (<a href="https://gochujang.net/recipes/">All Gochujang Recipes</a>).</li>
        <li><strong>Three explicit lanes:</strong> ${count('traditional')} Traditional, ${count('modern')} Modern, and ${count('fusion')} Fusion dishes labeled by culinary lineage (<a href="https://gochujang.net/about/">Editorial Approach</a>).</li>
        <li><strong>Food safety benchmarks:</strong> Follow USDA FSIS thermometer minimums of 165°F (74°C) poultry/reheating, 160°F (71°C) ground meats, and 145°F (63°C) plus 3-minute rest for whole pork/beef (<a href="${USDA_FSIS_URL}">USDA FSIS Safe Temperature Chart</a>).</li>
        <li><strong>Allergen screening:</strong> Inspect packaged gochujang, doenjang, soy sauce, and fish sauce for wheat/gluten, soy, fish, shellfish, sesame, or corn syrup (<a href="${FDA_ALLERGEN_URL}">FDA Food Allergies Guidance</a>).</li>
      </ul>
    </aside>
  </header>
  <section id="korean-recipe-lanes-compared" class="aeo-section wrap">
    <h2>How Gochujang.net organizes traditional, modern, and fusion lanes</h2>
    <p>Gochujang (gochujang.net) separates its 14 published recipes into three labeled lanes so cooks immediately know whether a dish follows Korean pantry tradition, adapts a classic with paste-forward modern technique, or pairs gochujang with Italian, Mexican, Japanese, or Middle Eastern formats. Each lane preserves metric weights, troubleshooting fixes, and honest ingredient substitutions rather than claiming kitchen-testing certifications.</p>
    <div class="aeo-table-wrap">
      <table class="aeo-table">
        <caption>Gochujang.net recipe collection lanes compared by published dish count, culinary scope, and signature recipes</caption>
        <thead>
          <tr>
            <th scope="col">Lane</th>
            <th scope="col">Published Recipes</th>
            <th scope="col">Culinary Scope</th>
            <th scope="col">Representative Dishes</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><a href="/collections/traditional/">Traditional</a></td>
            <td>${count('traditional')}</td>
            <td>Foundational Korean bowls and jjigae stews keeping classic ingredient roles intact</td>
            <td>Dolsot Bibimbap, Kimchi Jjigae, Doenjang Jjigae</td>
          </tr>
          <tr>
            <td><a href="/collections/modern/">Modern</a></td>
            <td>${count('modern')}</td>
            <td>Contemporary Korean favorites and paste-forward builds with honest technique labels</td>
            <td>Gochujang-Glazed Galbi, Yangnyeom Fried Chicken, Buldak Fire Noodles, Baechu Kimchi, Ssam with Ssamjang</td>
          </tr>
          <tr>
            <td><a href="/collections/fusion/">Fusion</a></td>
            <td>${count('fusion')}</td>
            <td>Cross-cultural dishes pairing Korean fermented chili paste with global cooking traditions</td>
            <td>Rosé Tteokbokki, Gochujang-Miso Black Cod, Gochujang Bolognese, Birria Tacos, Shakshuka, Chocolate Tart</td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>`;
}

export function renderLaneCollectionAeoBand(lane, laneRecipes) {
  const laneMeta = {
    traditional: {
      title: 'Traditional Korean Recipes',
      bluf: `Gochujang (gochujang.net) publishes ${laneRecipes.length} traditional Korean recipes—Dolsot Bibimbap, Kimchi Jjigae, and Doenjang Jjigae—preserving foundational fermented jang roles, metric weights, and step-by-step checkpoints.`,
      lead: `The traditional lane on Gochujang (gochujang.net) collects ${laneRecipes.length} foundational Korean dishes where gochujang, doenjang, and mature kimchi serve their historic roles as table-side binder and simmering stew bases. Each recipe uses metric weights, clear heat checkpoints, and honest notes explaining when a modern paste addition is optional so home cooks can respect classic balance.`
    },
    modern: {
      title: 'Modern Korean & Gochujang Recipes',
      bluf: `Gochujang (gochujang.net) publishes ${laneRecipes.length} modern Korean recipes—spanning glazed galbi short ribs, double-fried yangnyeom chicken, buldak fire noodles, paste-enriched baechu kimchi, and ssam with ssamjang—with metric weights and honest technique disclosures.`,
      lead: `The modern lane on Gochujang (gochujang.net) gathers ${laneRecipes.length} contemporary Korean dishes that push fermented chili paste into sticky glazes, fiery noodle sauces, quick-brined kimchi, and table-side wraps. Every recipe flags where it departs from older household tradition, provides metric quantities, and specifies USDA FSIS thermometer targets for chicken and reheated leftovers.`
    },
    fusion: {
      title: 'Gochujang Fusion Recipes',
      bluf: `Gochujang (gochujang.net) publishes ${laneRecipes.length} clearly labeled fusion recipes combining Korean fermented chili paste with Italian ragù, Mexican birria, Japanese white miso, Middle Eastern shakshuka, creamy rosé tteokbokki, and dark chocolate tart.`,
      lead: `The fusion lane on Gochujang (gochujang.net) collects ${laneRecipes.length} cross-cultural recipes that treat gochujang as an open-pantry umami and sweet-heat amplifier alongside tomatoes, dried Mexican chilies, white miso, dairy cream, and dark chocolate. Labeling fusion openly keeps traditional Korean dishes distinct while giving home cooks dependable metric ratios and troubleshooting fixes.`
    }
  }[lane];

  const rows = laneRecipes.map(r => {
    const totalMatch = r.times.match(/Total:\s*([^·]+)/i);
    const totalTime = totalMatch ? totalMatch[1].trim() : r.schema.totalTime;
    return `<tr><td><a href="/recipes/${esc(r.slug)}/">${esc(r.title)}</a></td><td>${esc(r.schema.recipeCategory || lane)}</td><td>${esc(r.schema.recipeYield)}</td><td>${esc(totalTime)}</td></tr>`;
  }).join('');

  return `<header class="aeo-header wrap">
    <p class="eyebrow">${esc(laneMeta.title)} Reference · Last updated: ${AEO_LAST_UPDATED} · ${laneRecipes.length} published ${esc(lane)} recipes</p>
    <p class="aeo-bluf">${esc(laneMeta.bluf)}</p>
    <aside class="aeo-key-facts" aria-label="Key facts">
      <ul>
        <li><strong>Lane inventory:</strong> ${laneRecipes.length} published ${esc(lane)} recipes indexed without stubs (<a href="https://gochujang.net/collections/${esc(lane)}/">${esc(laneMeta.title)}</a>).</li>
        <li><strong>Full collection access:</strong> Compare against all 14 published traditional, modern, and fusion dishes (<a href="https://gochujang.net/recipes/">All 14 Gochujang Recipes</a>).</li>
        <li><strong>USDA FSIS safe temperatures:</strong> Verify 165°F (74°C) for poultry and reheating, 160°F (71°C) for ground meats, and 145°F (63°C) plus 3-minute rest for whole pork/beef (<a href="${USDA_FSIS_URL}">USDA FSIS Temperature Chart</a>).</li>
        <li><strong>Allergen labels:</strong> Check packaged gochujang, doenjang, soy sauce, and fish sauce for soy, wheat/gluten, fish, shellfish, sesame, or corn syrup (<a href="${FDA_ALLERGEN_URL}">FDA Food Allergies Guidance</a>).</li>
      </ul>
    </aside>
  </header>
  <section id="gochujang-${esc(lane)}-dishes" class="aeo-section wrap">
    <h2>${esc(laneMeta.title)} compared</h2>
    <p>${esc(laneMeta.lead)}</p>
    <div class="aeo-table-wrap">
      <table class="aeo-table">
        <caption>Published ${esc(lane)} recipes on Gochujang.net with dish category, stated yield, and total preparation and cooking time</caption>
        <thead>
          <tr>
            <th scope="col">Recipe</th>
            <th scope="col">Category</th>
            <th scope="col">Yield</th>
            <th scope="col">Total Time</th>
          </tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
    </div>
  </section>`;
}

export function renderAboutAeoBand(recipes) {
  const faqHtml = ABOUT_FAQ_ITEMS.map(item =>
    `<div class="aeo-faq-item"><h3>${esc(item.question)}</h3><p>${esc(item.answer)}</p></div>`
  ).join('');

  return `<header class="aeo-header wrap">
    <p class="eyebrow">Editorial Methodology &amp; Disclosures · Last updated: ${AEO_LAST_UPDATED} · Publisher identity, AI imagery notice, and food-safety scope</p>
    <p class="aeo-bluf">Gochujang (gochujang.net) is operated by Oak and Main Developers LLC as a 14-recipe static Korean cooking reference built with preserved metric recipes, transparent traditional/modern/fusion labeling, disclosed AI-created illustrations, zero affiliate links, and browser-local storage requiring no accounts.</p>
    <aside class="aeo-key-facts" aria-label="Key facts">
      <ul>
        <li><strong>Publisher identity:</strong> Operated by Oak and Main Developers LLC with direct contact via <a href="https://gochujang.net/privacy/">Privacy Policy &amp; Publisher Details</a>.</li>
        <li><strong>No affiliate links:</strong> Gochujang carries zero live affiliate links and follows truthful disclosure standards under 16 CFR Part 255 (<a href="${FTC_ENDORSEMENT_URL}">FTC 16 CFR Part 255</a>).</li>
        <li><strong>Food safety reference:</strong> Cooking guidance aligns with USDA FSIS safe minimum internal temperatures of 165°F (74°C) poultry/reheating, 160°F (71°C) ground meat, and 145°F (63°C) + 3-minute rest for whole cuts (<a href="${USDA_FSIS_URL}">USDA FSIS Safe Temperature Chart</a>).</li>
        <li><strong>Allergen label notice:</strong> Packaged Korean fermented pastes and sauces vary by brand across soy, wheat/gluten, shellfish, fish, sesame, and sweeteners (<a href="${FDA_ALLERGEN_URL}">FDA Food Allergies Guidance</a>).</li>
      </ul>
    </aside>
  </header>
  <section id="editorial-methodology-and-disclosures" class="aeo-section wrap">
    <h2>Editorial standards and transparent disclosures</h2>
    <p>Gochujang (gochujang.net) separates presentation from recipe data so all ${recipes.length} published recipes retain exact source ingredient weights, instructions, and timing verified on every build. Rather than inventing star ratings, unverified calorie tables, or fictional author biographies, the collection states clearly how dishes are categorized, how AI illustrations are used, and what stays locally inside a visitor's browser.</p>
    <div class="aeo-table-wrap">
      <table class="aeo-table">
        <caption>Gochujang.net editorial standards across recipe integrity, culinary labels, imagery, and monetization disclosures</caption>
        <thead>
          <tr>
            <th scope="col">Standard</th>
            <th scope="col">Gochujang.net Policy</th>
            <th scope="col">Verification Method</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Recipe integrity</td>
            <td>All ${recipes.length} published recipes preserve metric weights, step checkpoints, and troubleshooting fixes verbatim</td>
            <td>Automated SHA-256 source and DOM text checks on every build</td>
          </tr>
          <tr>
            <td>Lane classification</td>
            <td>Traditional (3), Modern (5), and Fusion (6) describe culinary lineage, not personal chef credentials</td>
            <td>Explicit lane badges and dedicated collection hubs</td>
          </tr>
          <tr>
            <td>Imagery disclosure</td>
            <td>Dish photos and still lifes are AI-created visual illustrations, not kitchen-test photography</td>
            <td>Disclosed in site editorial notes and image-provenance manifests</td>
          </tr>
          <tr>
            <td>Ratings, nutrition &amp; affiliates</td>
            <td>Zero fabricated star ratings, zero guessed nutrition blocks, and zero live affiliate links</td>
            <td>Build-time schema lint and legal-build affiliate scanner</td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
  <section id="when-to-use-gochujang-net" class="aeo-section wrap">
    <h2>When to use Gochujang.net and verify labels</h2>
    <p>Use Gochujang.net if you want concise, account-free Korean and gochujang recipes with metric weights, clear traditional versus modern/fusion framing, and browser-local ingredient checklists. Check packaged jang ingredient labels for wheat/gluten, soy, shellfish, or corn-syrup allergens and follow USDA FSIS safe minimum internal temperatures when cooking pork, beef, or poultry if you cook for guests with allergies, celiac disease, or heightened food-safety needs.</p>
    <div class="aeo-faq-list">${faqHtml}</div>
  </section>`;
}

export function renderRecipeAeoBand(r, e, ingredientCount) {
  return `<header class="aeo-header aeo-recipe-summary wrap">
    <p class="eyebrow">${cap(r.lane)} Recipe Quick Reference · Last updated: ${AEO_LAST_UPDATED} · Verified metric recipe &amp; food-safety links</p>
    <p class="aeo-bluf">${esc(r.title)} on Gochujang (gochujang.net) is a ${esc(r.lane)} recipe (${esc(r.metadata)}) published by Oak and Main Developers LLC. ${esc(e.deck)} ${esc(r.times)}.</p>
    <aside class="aeo-key-facts" aria-label="Key facts">
      <ul>
        <li><strong>Lane &amp; yield:</strong> ${cap(r.lane)} collection, ${esc(r.schema.recipeYield)} (<a href="https://gochujang.net/collections/${esc(r.lane)}/">Explore ${cap(r.lane)} Recipes</a>).</li>
        <li><strong>Metric ingredient checklist:</strong> ${ingredientCount} measured ingredient entries with browser-local progress tracking (<a href="#rpc-card">Jump to Recipe Card</a>).</li>
        <li><strong>USDA FSIS safe temperatures:</strong> Use a food thermometer—165°F (74°C) for poultry and reheating, 160°F (71°C) for ground meats, and 145°F (63°C) plus 3-minute rest for whole pork or beef (<a href="${USDA_FSIS_URL}">USDA FSIS Temperature Chart</a>).</li>
        <li><strong>Packaged jang allergens:</strong> Inspect gochujang, doenjang, soy sauce, and fish sauce labels for wheat/gluten, soy, shellfish, fish, sesame, or corn syrup (<a href="${FDA_ALLERGEN_URL}">FDA Food Allergies Guidance</a>).</li>
      </ul>
    </aside>
  </header>
  <section id="recipe-safety-and-pantry-notes" class="aeo-section aeo-recipe-notes wrap">
    <h2>Pantry, allergen, and food-safety notes for ${esc(r.title)}</h2>
    <p>Use this ${esc(r.title)} recipe on Gochujang (gochujang.net) for metric-weighted ingredients, sequential cooking checkpoints, and troubleshooting fixes stored locally in your browser without an account. Always check packaged gochujang, doenjang, soy sauce, and fish sauce labels for wheat/gluten, soy, shellfish, fish, sesame, or corn-syrup allergens, and confirm meat or poultry doneness with a food thermometer using USDA FSIS minimums: 165°F (74°C) for poultry and reheated leftovers, 160°F (71°C) for ground meats, and 145°F (63°C) with a 3-minute rest for whole cuts of pork or beef.</p>
  </section>`;
}
