# IMP-12 words: Recipe structured data on gochujang.net

HOLD: owner word approval. Nothing on this sheet is live.

Branch `zc/imp-12-recipe-schema`, cut from `main` (`3cd2181`) on 2026-12-19. Draft pull request only.

This sheet lists every changed line that a visitor or a search result could read. **No visible word on any page changes.** On all 24 built pages the HTML outside the JSON-LD `<script>` element is byte-identical to `main`. The only change is inside the Recipe JSON-LD on the 14 recipe pages.

## 1. Recipe `keywords` (structured data on 14 recipe pages)

**Template.** Each recipe's `keywords` arrives from its original export (`source/original-recipes/<slug>/index.html`, copied into `src/content/recipes.json` by `scripts/import-recipes.mjs`, file hash pinned by `scripts/verify.mjs`). The export was written to one template:

```
"keywords": "{recipeCuisine}, {recipeCategory}"
```

**Change.** `scripts/seo.mjs` now drops a keyword that repeats the same Recipe's `recipeCuisine` or `recipeCategory`, and leaves the property out when nothing else is held. On these 14 recipes the list held nothing else, so `keywords` is left out on every recipe page. The two terms stay in the JSON-LD under their own names, `recipeCuisine` and `recipeCategory`, and on the visible page. The source exports are not edited.

**Fact and source, for every row below.** The old words repeat the Recipe's own `recipeCuisine` and `recipeCategory`. Google's Recipe structured data guidance, opened 2026-12-19: "Don't use a tag that's actually a `recipeCategory` or `recipeCuisine`." Source: https://developers.google.com/search/docs/appearance/structured-data/recipe

| file | where it shows | old words | new words | the fact and source it rests on |
| --- | --- | --- | --- | --- |
| `dist/recipes/baechu-kimchi/index.html` | Recipe JSON-LD, `keywords` | `Korean, fermented-funky` | (left out) | repeats `recipeCuisine` "Korean" and `recipeCategory` "fermented-funky" |
| `dist/recipes/buldak-fire-noodles/index.html` | Recipe JSON-LD, `keywords` | `Korean, noodles-broth` | (left out) | repeats `recipeCuisine` "Korean" and `recipeCategory` "noodles-broth" |
| `dist/recipes/doenjang-jjigae/index.html` | Recipe JSON-LD, `keywords` | `Korean, braises-stews` | (left out) | repeats `recipeCuisine` "Korean" and `recipeCategory` "braises-stews" |
| `dist/recipes/dolsot-bibimbap/index.html` | Recipe JSON-LD, `keywords` | `Korean, rice-bowls` | (left out) | repeats `recipeCuisine` "Korean" and `recipeCategory` "rice-bowls" |
| `dist/recipes/gochujang-birria-tacos/index.html` | Recipe JSON-LD, `keywords` | `Korean-Mexican, small-plates` | (left out) | repeats `recipeCuisine` "Korean-Mexican" and `recipeCategory` "small-plates" |
| `dist/recipes/gochujang-bolognese/index.html` | Recipe JSON-LD, `keywords` | `Korean-Italian, noodles-broth` | (left out) | repeats `recipeCuisine` "Korean-Italian" and `recipeCategory` "noodles-broth" |
| `dist/recipes/gochujang-dark-chocolate-tart/index.html` | Recipe JSON-LD, `keywords` | `Korean-French, sweet-heat` | (left out) | repeats `recipeCuisine` "Korean-French" and `recipeCategory` "sweet-heat" |
| `dist/recipes/gochujang-glazed-galbi-short-ribs/index.html` | Recipe JSON-LD, `keywords` | `Korean-American, charred-smoky` | (left out) | repeats `recipeCuisine` "Korean-American" and `recipeCategory` "charred-smoky" |
| `dist/recipes/gochujang-miso-black-cod/index.html` | Recipe JSON-LD, `keywords` | `Korean-Japanese-American, charred-smoky` | (left out) | repeats `recipeCuisine` "Korean-Japanese-American" and `recipeCategory` "charred-smoky" |
| `dist/recipes/gochujang-shakshuka/index.html` | Recipe JSON-LD, `keywords` | `Korean-Middle Eastern, braises-stews` | (left out) | repeats `recipeCuisine` "Korean-Middle Eastern" and `recipeCategory` "braises-stews" |
| `dist/recipes/kimchi-jjigae/index.html` | Recipe JSON-LD, `keywords` | `Korean, braises-stews` | (left out) | repeats `recipeCuisine` "Korean" and `recipeCategory` "braises-stews" |
| `dist/recipes/rose-tteokbokki/index.html` | Recipe JSON-LD, `keywords` | `Korean, small-plates` | (left out) | repeats `recipeCuisine` "Korean" and `recipeCategory` "small-plates" |
| `dist/recipes/ssam-with-ssamjang/index.html` | Recipe JSON-LD, `keywords` | `Korean, fermented-funky` | (left out) | repeats `recipeCuisine` "Korean" and `recipeCategory` "fermented-funky" |
| `dist/recipes/yangnyeom-fried-chicken/index.html` | Recipe JSON-LD, `keywords` | `Korean, small-plates` | (left out) | repeats `recipeCuisine` "Korean" and `recipeCategory` "small-plates" |

14 pages, 11 distinct values. Nothing is added: no recipe holds a keyword of its own, so none is invented. A future recipe whose export carries a term of its own keeps that term.

**Five rendered examples of the template, before and after**

| recipe | template rendered on `main` | on this branch |
| --- | --- | --- |
| Baechu Kimchi | `Korean, fermented-funky` | (left out) |
| Gochujang Birria Tacos | `Korean-Mexican, small-plates` | (left out) |
| Gochujang Dark Chocolate Tart | `Korean-French, sweet-heat` | (left out) |
| Gochujang Miso Black Cod | `Korean-Japanese-American, charred-smoky` | (left out) |
| Yangnyeom Fried Chicken | `Korean, small-plates` | (left out) |

## 2. What does not change

On all 14 recipe pages these properties are identical to `main`: `name` (equals the visible `h1`), `image` (one absolute site URL, 1536 x 1024 file present), `author` (Organization), `publisher`, `description`, `recipeYield`, `recipeIngredient` (153 lines), `recipeInstructions` (50 HowToStep items), `recipeCategory`, `recipeCuisine`, `prepTime` (14), `cookTime` (13), `totalTime` (14), `inLanguage`, `mainEntityOfPage`. The other ten built pages (the home page, the recipes hub, the three collection pages, About, Terms, Privacy and the two 404 pages) carry no Recipe object and are byte-identical to `main`.

## 3. Left out for lack of data (unchanged from `main`)

| property | why it is left out |
| --- | --- |
| `datePublished` | UNKNOWN. No publish date is recorded for any recipe. The site-wide "Last updated: 2026-12-14" is a build date carried on the `WebPage` node, not a recipe's publish date, and is not copied into the Recipe. |
| `nutrition` | the site holds no nutrition analysis |
| `aggregateRating`, `review` | the site holds no ratings or reviews |
| `cookTime` on Baechu Kimchi | the page states "Cook: 0 minutes"; there is no cooking time to state |

## 4. For the owner to decide (not changed here)

Each item is held in place by a test the repository already runs. The tests were left as they are.

1. **Step names.** All 50 method steps are named "Step 1", "Step 2" and so on. Google's guidance asks for a name that summarises the step. `scripts/verify.mjs` requires every step, name included, to equal the original export, so the names stay. Changing them means new reader-facing step titles in the 14 source exports, which is a words decision.
2. **Miso black cod total time.** The page states "Prep: 10 minutes, plus 24 hours curing · Cook: 12 minutes · Total: 10 minutes on the day (cure ahead)". The JSON-LD says the same (`prepTime` PT10M, `cookTime` PT12M, `totalTime` PT10M), so the structured data matches the page, but the total is shorter than prep plus cook. The value is pinned to the export.
3. **Image detail.** Google asks for the image's width and height and for 16x9, 4x3 and 1x1 crops where they exist. The recipe images are 1536 x 1024 (3:2, 1,572,864 pixels, above Google's floor) and no other crops exist as files. `scripts/verify-seo.mjs` requires `image` to equal exactly `[domain + images[slug].jpg]`, so no size or crop list is added.

## 5. Found on `main`, outside this task (not changed)

The four committed Markdown mirrors `public/collections/fusion.md`, `public/collections/modern.md`, `public/collections/traditional.md` and `public/recipes.md` lag behind their pages. Commit `bf0f947` (2026-12-14) added the "Recipe list" heading to the four grid pages. The built mirrors under `dist/` were recompiled after it (last changed in `8f577a9`, 2026-12-16) and carry the heading; the copies under `public/` were last regenerated in `ad17562` and do not. A fresh `compile_md_mirrors.py` run shows the difference for exactly these four files; the other 16 mirrors match byte for byte. CI does not compare them. Re-syncing them is a separate change.
