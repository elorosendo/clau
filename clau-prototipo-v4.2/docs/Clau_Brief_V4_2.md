# Clau V4.2 — Show more. Say less.

**Brief de design e implementação · 09/12/2026**  
Base: V4.1 integrada. Direção visual oficial: V2 Swiss Modular. Feedback do usuário: há texto demais.

## Prompt para a ferramenta

Act as a senior product designer, information architect and front-end engineer. Review the supplied V4.1 HTML, screenshots, selected mockups, illustration kit and cumulative project documentation before making changes.

Do not start from scratch. Make a focused Design & Discovery Sprint, not a feature expansion. The V4.1 has a working search and intelligence experience, but still feels like a technical data directory. Make it feel like an editorial discovery product: useful, visual, intuitive, calm and inviting. **Show more. Say less.**

## 1. Homepage: one clear hierarchy

1. Navigation: Explorar / Analizar / Servicios / Mis proyectos. On mobile, use a compact menu.
2. Hero: **Tu próximo negocio empieza aquí.** Subhead: «Explora barrios, locales y franquicias.» Keep search and its CTA above the fold at 390 × 844. Placeholder: «¿Qué estás buscando?»; action: «Buscar». Compact helpers Barrio / Dirección / Pegar enlace. Move sample queries into autocomplete. Use a neutral open-block illustration only if it does not push search below the fold.
3. «¿Qué tienes en mente?» Four compact optional entry points: Abrir un negocio / Encontrar un local / Explorar franquicias / Mejorar mi negocio. One label and action per card; no descriptive paragraph. Link to existing relevant routes without forcing onboarding or an address for idea discovery.
4. «Explora Barcelona.» Four distinct neighborhood images and cards: Vila de Gràcia, Sant Antoni, El Clot, El Poblenou. Show name, one verified insight with year/source, and a single action. Preserve access to all existing neighborhood profiles. Do not mix neighborhood and district data.
5. «Descubre posibilidades.» A compact entry to franchise/concept discovery, using illustrative cards. A small selection of location case studies may appear here or in a neighboring row, clearly distinguished from available listings. Do not repeat Consell de Cent 621 in multiple promotional blocks. Show one fact, material uncertainty and CTA «Analizar local» or «Ver análisis».
6. «Así funciona Clau.» Three cards: Tell us. / We investigate. / Move forward. Copy: «Tu idea. Tu local. Tu negocio.» / «Datos, historia y normativa.» / «Decide con más información.» Use original speech bubble, intelligence layers and open door illustrations.
7. Consulting: one orange block, «Intelligence meets experience.» + «Tecnología para entender. Especialistas para avanzar.» + «Ver servicios». Move Diagnóstico / Validación / Ejecución and packs to Servicios.
8. Compact footer for methodology, sources, privacy, coverage and professional tools.

Sections are not all equally important. Search first, discovery second, explanation third. Use neutral surfaces and negative space rather than coloring every block.

## 2. Editorial system

- Target approximately 50% fewer visible editorial words on the homepage vs V4.1. Measure the same viewport and visible state, counting titles and explanatory copy, excluding navigation, data labels, inputs, warnings and legal/source notes. Report baseline, final counts and calculation. This is a target, not a reason to remove critical information.
- Headlines preferably 8 words or fewer. One key idea per card; descriptions generally no more than two lines; no truncation of meaningful content.
- Use one primary action per decision state, not several competing CTAs. Avoid repeated labels, eyebrows, disclaimers, numbers, copy and generic icons.
- Do not shrink font sizes to fit more text. Use Inter or system sans; readable body text, moderate title weights, 20–24px rounded modules and pill actions.
- Use the exact V2 colors: #FF5B2E, #F2E443, #8E8A1E, #DCE5D8, #BDB6F2, #EEEAE2, #FAF8F4, #0E0E0E. Neutrals dominate product screens, orange prioritizes the main action. Verify contrast and visible focus.
- UI copy in natural Spanish; preserve selected English brand phrases. Do not convert technical or legal caveats into vague marketing claims.

## 3. Image assets — use the supplied local files

The pack includes 12 original illustrative SVG placeholders with matching 1200×800 WebP versions (3:2) and a JSON manifest. These are geometric, fictional scenes, not documentary photos, maps, real property images or evidence. The attempted photo generation failed. Use them as temporary assets, and replace with individually authorized/verified editorial photos when available. Do not present them as real photos or load external stock imagery without documented rights. Display the small visible caption «Imagen ilustrativa» where an image might be mistaken for an actual property, neighborhood or brand; include the manifest alt text. No fictional logos or real franchise affiliations.

| Placement | Asset (in 02-placeholders/) |
|---|---|
| Vila de Gràcia | barrios/vila-de-gracia.webp |
| Sant Antoni | barrios/sant-antoni.webp |
| El Clot | barrios/el-clot.webp |
| El Poblenou | barrios/el-poblenou.webp |
| Generic corner unit | locales/corner-storefront.webp |
| Transformation case | locales/empty-interior.webp |
| Generic restaurant case | locales/former-restaurant.webp |
| Generic retail unit | locales/retail-front.webp |
| Specialty coffee concept | conceptos/specialty-coffee.webp |
| Bakery concept | conceptos/bakery-coffee.webp |
| Fast casual concept | conceptos/fast-casual.webp |
| Retail concept | conceptos/independent-retail.webp |

Use SVGs if vector fidelity is preferred. Keep 3:2 as default with object-fit: cover; preserve important composition in alternate crops. Include width/height to prevent layout shift, lazy-load below-fold assets, use bundled paths rather than remote dependencies. Do not attach a generic restaurant illustration to Consell de Cent 621 without an explicit illustrative caption. The fourth business concept is a visual asset only; do not add a new franchise profile solely because an image exists. Use the existing original brand illustrations from `03-ilustracoes/` for methodology, progress, consulting and empty states, not as identical thumbnails on every neighborhood card. `04-referencias/` contains the selected mockups and before screenshots.

## 4. Internal screens — same reduction logic

Keep Explorar > Barrios / Locales / Franquicias, with active navigation and preserved context. Neighborhood profile: identity, short evidence-based insight, one next action, then details, related spaces and concepts. Location Passport: preliminary answer, material risk/unknown, next action, then three expandable questions (¿Puedo abrir aquí? / ¿Tiene sentido aquí? / ¿Cuánto necesito?), evidence and optional concepts/franchises. Critical risks must remain visible and free. Distinguish observation date, current license, unit and parcel. Use no unsupported probability or compatibility score. Show alternative concepts as possibilities to investigate, not recommendations of approved activities. Keep existing project persistence, calculations and exports. Services: reveal only relevant available services, with others explicitly under consultation/in preparation. Keep manual Idealista import clear; no unauthorized scraping or invented listings. Assistant should respect real tools, availability and project context. No fake investigation progress.

## 5. Acceptance and delivery

- Run the existing tests if source/test suite is available; if only the provided standalone V4.1 HTML is available, document that limitation and test observable flows. Preserve the original and provide a new version.
- Measure editorial words before/after, homepage height and first action location at desktop 1440 × 900, mobile 390 × 844, and 320 px narrow width. No clipped controls or horizontal overflow. No minimum text cut for safety-critical details.
- Verify search, autocomplete/desambiguation, unsupported query, manual listing URL, bairro → local → passport → concept/franchise → saved project, existing business → services, back navigation, project persistence, concept change, evidence, finance and exports. Check asset paths, SVG/WebP rendering, alt text, keyboard access, contrast, reduced motion and responsive layout.
- Preserve the existing engine and dataset; do not invent facts or change results to suit the design. Distinguish simulated, historical, declared, verified and unknown data.
- Deliver a navigable responsive prototype, source ZIP where available, standalone HTML, before/after screenshots, word-count report, changelog, tests and a clear list of working/simulated/unsupported capabilities. Do not claim tests were performed if they were not.

**Success means the user understands what Clau does in seconds, sees something interesting to explore and knows the next action without reading a long explanation.**
