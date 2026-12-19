# House of Saeyl storefront

The Cloudflare storefront keeps its fullscreen video hero and shows the three published totes together. Product images, names and outlined view buttons open separate product pages. Filled red **Order on WhatsApp** buttons open a product-specific enquiry to +91 90438 83893; this is a conversation handoff rather than an online payment checkout.

## Product pages

- `/products/kurunthokai-18/`
- `/products/kurunthokai-115/`
- `/products/natrinai-172/`

Each page includes the current CMS price and description, the source Tamil poem, an original English explanation, coloured product photos, model photos, and a model video. The catalogue refreshes through the existing public `/api/products` and `/api/product-image` endpoints. Poem text and gallery mappings are editorial content; new products need an accompanying page and gallery.

## Media and music

Hero footage uses the supplied `IMG_3064.MP4` and `IMG_3050.MP4`. Product model videos use `IMG_3036.MP4`, `IMG_3084.MOV`, and `IMG_3085.MOV`. The latter two turn from an English side to the coloured Tamil side, as described in their captions. Web videos are silent H.264 with matching posters. Model films load after a visitor requests playback.

The original 24-second instrumental loop contains no third-party recordings or samples. Music is requested on by default, subject to browser autoplay restrictions. If blocked, the control says **Enable music**. A visitor's off preference persists across product pages. The system volume is never changed.

The bundled Noto Serif Tamil font is covered by `THIRD_PARTY_NOTICES.md` in the repository root.

## Poem sources

The ancient Tamil texts are linked to Tamil Virtual Academy beside each poem. English explanations are original summaries, not copied modern translations.

- Kurunthokai 18: https://www.tamilvu.org/library/l1220/html/l1220715.htm
- Kurunthokai 115: https://www.tamilvu.org/slet/l1220/l1220uri.jsp?poemno=115
- Natrinai 172: https://www.tamilvu.org/library/l1210/html/l1210728.htm

## Deployment

Use this directory's `wrangler.jsonc` to deploy only `houseofsaeyl-customer`. The verified Cloudflare account is pinned; backend/admin configuration is unchanged. `.assetsignore` excludes source configuration, build files and unused design explorations. See the root `DEPLOYMENT.md` for the Worker setup.

Checks include JavaScript syntax, local page/asset resolution, and browser verification of product links, WhatsApp destinations, images, model-film playback and responsive widths. Mobile browser emulation does not substitute for testing a physical phone.

Production version: `fb2748da-35a3-464f-b9a5-947d9298c227` (16 December 2026). Verified live at 390px: three collection cards, 50px order/view buttons, image-to-product navigation, all three model videos playing, gallery images, poem anchor and WhatsApp destinations. No overflow or browser console errors were observed. The ordering controls use visible filled/outlined states, consistent placement, keyboard focus and reduced-motion-aware feedback.
