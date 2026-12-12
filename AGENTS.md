# GPS Cam — agent map

Privacy-first location-stamped camera (PWA / Android / Docker). **No backend.** Everything sensitive stays on-device.

## Start here

| Link | What it is |
|------|------------|
| [`.cursor/rules/gps-cam.mdc`](.cursor/rules/gps-cam.mdc) | Rules entrypoint (always-on) |
| [`.cursor/rules/gps-cam/README.md`](.cursor/rules/gps-cam/README.md) | Authority order + file index |
| [`.cursor/rules/gps-cam/prd.mdc`](.cursor/rules/gps-cam/prd.mdc) | Product scope |
| [`.cursor/rules/gps-cam/design.mdc`](.cursor/rules/gps-cam/design.mdc) | UX / watermark invariants |
| [`.cursor/rules/gps-cam/logic.mdc`](.cursor/rules/gps-cam/logic.mdc) | Capture, packs, privacy, EXIF |
| [`.cursor/rules/gps-cam/agent.mdc`](.cursor/rules/gps-cam/agent.mdc) | How to work in this repo |
| [`.cursor/rules/gps-cam/code-map.mdc`](.cursor/rules/gps-cam/code-map.mdc) | Where code lives |
| [`.cursor/rules/skills-first.mdc`](.cursor/rules/skills-first.mdc) | Consult skills before coding |
| [`.cursor/rules/model-cost-efficiency.mdc`](.cursor/rules/model-cost-efficiency.mdc) | Affordable-tier / value-for-money models only |
| [`README.md`](README.md) | Human product + deploy docs |
| [`docs/play-store/`](docs/play-store/) | Store listing / data safety |

## Local HTTPS (phone GPS / camera)

Browsers only allow geolocation/camera on **HTTPS** or `localhost`. For LAN phone testing:

```bash
# from repo root
dev-ssl.cmd          # Windows
./dev-ssl.sh         # macOS / Linux

# or from app/
npm run gen:cert     # writes app/.certs/*.pem (gitignored)
npm run dev:ssl      # Vite on https://0.0.0.0:5173
```

Open `https://YOUR_PC_LAN_IP:5173` on the phone, accept the self-signed warning once, then Allow location/camera.

## Mental model (one page)

```
┌─────────────┐     grabFrame      ┌──────────────┐
│ CameraView  │ ─────────────────► │ captureQueue │──► IDB media/blobs
│ (always on) │                    │ + watermark  │──► optional gallery save
└──────┬──────┘                    └──────▲───────┘
       │ live fix / card preview          │ backfill / lateFix (network OK here)
       ▼                                  │
┌─────────────┐    loadedPackFor   ┌──────┴───────┐
│ location +  │ ─────────────────► │ lookup(pack) │  polygons only — omit ≠ invent
│ live store  │                    └──────────────┘
└─────────────┘
       │
       ▼
  renderWatermark  ←── single renderer for preview, capture, recomposite
```

**Hard rules:** shutter never waits on network · EXIF GPS is true · packs omit unknowns · host is static files only.

## Key paths

- App: `app/src/` (`main.tsx`, `App.tsx`, `nav.ts`, `store.ts`, `types.ts`)
- Capture: `app/src/lib/capture.ts`, `captureQueue.ts`, `camera.ts`
- Geo: `app/src/lib/geo/*`, packs in `app/public/data/packs/`
- Watermark: `app/src/lib/watermark/render.ts`
- Storage: `app/src/lib/db.ts`
- Checks: `cd app && npm run check:shutter` (and other `check:*` / `smoke`)

## Live surfaces

- PWA: https://cam.reclaimchennai.city
- APK: GitHub releases / `cam.reclaimchennai.city/download/`
- Docker: `reclaimchennai/chennai-gps-camera`
- iOS (Capacitor): `app/ios/` — **build on a Mac with Xcode** (see below)

## iPhone — how to run

### Fastest: Safari PWA (no Mac / App Store)

1. On the PC: `dev-ssl.cmd` (or open https://cam.reclaimchennai.city).
2. On iPhone Safari open `https://YOUR_PC_LAN_IP:5173` (same Wi‑Fi), accept the cert warning once.
3. Allow Camera, Microphone, Location.
4. Share → **Add to Home Screen** for an app-like icon.
5. Videos: iOS WebKit often cannot burn the watermark into the file (black frames). The app records the **plain camera** on those browsers and keeps card metadata in the gallery.

### Native Capacitor iOS app (needs a Mac)

From `app/` on a Mac:

```bash
npm ci
npm run build
npx cap sync ios
npx cap open ios
```

In Xcode: select your Team (Signing), plug in the iPhone, trust the developer cert on the phone (**Settings → General → VPN & Device Management**), then Run. Bundle id: `city.reclaimchennai.cam`.

Windows can keep the `ios/` project in git; **compile/run requires macOS + Xcode**.
