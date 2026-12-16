# House of Saeyl – slow cinematic background video

## Run
1. Extract the ZIP.
2. Open `house-of-saeyl-frontend` in VS Code.
3. Open `index.html` with Live Server.

## Video changes
- Rebuilt the background montage with a locked, stable camera.
- No shake, no jitter, no zoom or parallax.
- Each supplied image holds for 7.5 seconds.
- Soft 1.6-second cinematic dissolves connect the scenes.
- Full product/craft composition stays visible within the frame.
- Warm cinematic colour grading and subtle vignette.
- Hero video remains autoplay, muted and looping.

## Page
- No separate multi-product gallery.
- The single copper-vessels client product remains in the product section.
- Brand story and WhatsApp enquiry remain.

The MP4 is an image-based cinematic montage, not footage of the objects being physically used. Confirm image licensing before public launch.

## Current production release

The original fullscreen design uses the supplied coloured-tote videos:

- `assets/video/saeyl-coloured-desktop.mp4`: supplied `IMG_3064.MP4`, silent H.264.
- `assets/video/saeyl-coloured-mobile.mp4`: supplied `IMG_3050.MP4`, silent H.264 for screens up to 800px wide.
- Matching poster images come from the clips; `kurunthokai-painted.jpg` is the supplied coloured Kurunthokai 18 product photo.
- `assets/audio/poetry-carried.wav`: original 24-second synthesized instrumental sketch, created for this site without third-party recordings or samples. Music is off by default and starts only when requested.

Video has play/pause controls and a still fallback for reduced motion. The catalogue remains connected to EmDash; enquiries open WhatsApp at +91 90438 83893.

Deploy only this storefront using its `wrangler.jsonc`. The Cloudflare account is pinned to the account owning the live Worker. `.assetsignore` excludes source configuration, build files, and unused design explorations.

Verified production version: `24da5270-cec3-4f4e-a0fb-7089be016dba` (16 December 2026). Checks included desktop and 390px browser viewport video playback, music off on fresh visits, live catalogue/image loading, and WhatsApp link inspection. A physical phone was not used.
