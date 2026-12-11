# Flare: playable prototype

A romance visual novel where the dates are the game: style Alicia (or him) for each date, and the outfits you pull change how it goes.

**Play:** https://samfliqlab.github.io/flare/

Content comes straight from `docs/prototype-script-v2.md` (v1 is kept for reference): the opening (OP00), the hub intro (HUB00) and the first episode of each timeline (Daniel D01, Theo T01, Kai K01). The rest of each first season shows in the timeline menu as locked ("Episode coming soon").

## Dev menu

Triple-tap the **Flare** logo (title screen or top bar). Tabs:

- **Story:** jump to any episode or scene, and force the next date result (High, Pass or Fail).
- **Wallet:** add or remove gems and coins, or reset the prototype.
- **Chem:** chemistry and stability sliders per guy.
- **Gacha:** force rarity, the "legendary on pull N" switch, and pity.
- **AI:** live on/off, the proxy URL, a health check and a log of live calls.

The store sells dummy gem and coin packs. Purchases are free and only change the local save.

## Live AI (the proxy)

The page never holds a key. Live calls go to a Cloudflare Worker (`worker/`), deployed as `flare-live` at `https://flare-live.sam-712.workers.dev`:

- `POST /reveal` with `mode: "dress"` renders the styling preview: the character stays in the same pose in the venue (`public/live/LOOK.<date>.jpg`) and only the clothes change. Renders are cached per look in the browser, and the date reveal reuses the last one.
- `POST /reveal` (no mode) renders the styled look in the date venue: Runware Flux Klein with the venue plate, the face reference and item thumbnails from `public/live/`. If it fails or times out, the game uses the pre-built `REVEAL.<date>` image.
- `POST /line` writes a power-up choice, his reply and Alicia's thought. If it fails, the game uses the lines in `content/powerups.json`.
- `GET /health`

**Secrets** (set them on the Worker, never in the repo):

1. `RUNWARE_API_KEY` (required). Set it in the Cloudflare dashboard (Workers → flare-live → Settings → Variables and Secrets → add a Secret), or add these repo secrets and run the **Deploy live proxy** workflow:
   - `CLOUDFLARE_API_TOKEN`
   - `CLOUDFLARE_ACCOUNT_ID`
   - `RUNWARE_API_KEY`
2. `ANTHROPIC_API_KEY` (optional). When set, `/line` uses Claude directly. Otherwise it uses Runware text inference (`TEXT_MODEL`).

The Worker only accepts requests from `samfliqlab.github.io` and localhost, only accepts reference images hosted there, and rate-limits each IP.

## Art pipeline

All art is generated with Runware from clay bases plus the face references in `art/refs/`. The references are the source of truth for faces.

```
npm run manifest     # content/media-manifest.json (every shot and its prompt)
npm run gen:media    # generate the missing shots into public/media (flags: --only CODE,CODE --group item --force)
npm run live         # rebuild public/live reference JPGs for the proxy
node scripts/gen-title-video.mjs   # the animated title sky (Runware image-to-video, needs vm.runware.ai)
```

In CI, the **Generate media** workflow (manual) does the same with the `RUNWARE_API_KEY` repo secret and commits the results.

### The CGI idol copy (`/flare/cgi/`)

The same game with a 3D game-CGI art set and K-pop idol versions of the guys. Faces: `art/cgi/refs/`. Clay sets, item shots and the title sky have no people in them, so they are shared with the main set.

```
node scripts/build-manifest.mjs --variant cgi                 # content/media-manifest.cgi.json
NODE_USE_ENV_PROXY=1 node scripts/gen-media.mjs --variant cgi --review   # into variants/cgi/media
node scripts/build-live.mjs --variant cgi                     # variants/cgi/live
npm run build && npm run build:cgi                            # dist/ and dist/cgi/
```

### Models and prompts

- **Image models.** FLUX 3 Klein renders most shots (about 0.005 credits each). Shots with two people go to GPT Image 2 (`FLARE_STRONG_MODEL`, about 0.01), because Klein tends to split them into two panels; so does the last review retry of any shot. Override the default with `FLARE_IMAGE_MODEL`.
- **Prompt director** (`scripts/direct-prompt.mjs`, on with `--variant`, off with `--no-direct`). For every shot with a character in it, Opus 4.8 (`FLARE_DIRECTOR`) looks at the images the render will get (the set layout or parent image, and each face reference) and writes the prompt: which image is which person, a detailed identity description of each, and one concrete frame with a pose that keeps hands simple. The identity descriptions are written once per character into `art/<variant>/refs/sheets.json` (edit them there; delete one to rewrite it). On a review retry the director rewrites the prompt from the reviewer's findings. Every prompt is logged in `art/<variant>/prompts.json`.

### Quality review (`--review`)

`gen-media --review` checks every new render before it's kept (`scripts/review-media.mjs`, Claude vision through Runware):

1. **Whole image** next to the character references: eyes, face, body, limbs, identity, a collage instead of one picture, people in an empty scene, stray text, and whether it shows the brief. It also marks every hand, face and figure.
2. **Hands**, cut out and zoomed, checked for finger count and shape.
3. **Eyes**, cut out and zoomed, compared with labelled examples in `art/review-examples/` (eyes the art director rejected and approved).
4. **Proportions**, measured from the figure landmarks: head-heights, leg length, torso length.

A fail from Sonnet 4.6 is confirmed by Opus 4.8 before it counts, except collages, people in empty scenes, text, eyes and proportions, which stand if either sees them. A failed render is redone with a fix note, up to `--tries` times (default 3), and the best attempt is kept; anything still failing is flagged. Everything is logged in `art/<variant>/review.json`. To review images without re-rendering: `npm run review -- --variant cgi --only CODE,CODE`.

## Develop

```
npm install
npm run dev
npm test
npm run parse        # re-parse docs/prototype-script-v2.md into content/story.json and items.json
```

The **Deploy to GitHub Pages** workflow deploys `main`. In the repo settings, set Pages → Source to **GitHub Actions**.
