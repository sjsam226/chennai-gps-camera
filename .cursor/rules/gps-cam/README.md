# GPS Cam context rules

Authoritative agent context lives here.

Human/docs map of the repo: [`AGENTS.md`](../../../AGENTS.md).

| File | Role |
|------|------|
| [`prd.mdc`](./prd.mdc) | Product idea, scope, surfaces |
| [`design.mdc`](./design.mdc) | UX / visual / watermark invariants |
| [`logic.mdc`](./logic.mdc) | Capture path, geo packs, privacy, EXIF |
| [`agent.mdc`](./agent.mdc) | How agents work on this repo |
| [`code-map.mdc`](./code-map.mdc) | Where code lives (pointers only) |

**Authority order when sources conflict:**
1. Running code + `app/scripts/check:*.mjs` / `smoke.mjs`
2. These `.mdc` files
3. Root `README.md` and `docs/`
4. Comments elsewhere (may be stale)

When product decisions change, **edit these files in the same change** as the code.
