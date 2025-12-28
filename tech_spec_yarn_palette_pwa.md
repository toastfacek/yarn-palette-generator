# Tech Spec — Practical MVP (Mobile-Optimized Web App / PWA)

## 0) Summary
Build a **mobile-first web app** (optionally installable as a **PWA**) that:
1) captures/uploads a yarn photo,
2) extracts dominant colors on-device,
3) suggests palettes,
4) renders a stitch preview on a template,
5) supports sharing/export.

No Apple developer license required. Simple linear flow: **image → palette → pattern → render**.

---

## 1) Stack (Recommended)
### Frontend
- **Next.js** (or Vite + React) — mobile-first SPA
- **TypeScript**
- UI: **Tailwind CSS** (simple, fast) + lightweight components (shadcn/ui optional)
- State: **Zustand** (simple global store for session state)
- Persistence: **None required for MVP** (optional: localStorage for session recovery)

### Image + Rendering
- Color extraction: **Canvas 2D** + JS k-means (or median-cut) quantization
- Preview rendering: **Canvas 2D** (MVP)  
  - optional upgrade: **WebGL** / **OffscreenCanvas** for performance

### PWA
- Service Worker + manifest
  - Next.js: `next-pwa` (or custom SW)
  - Vite: `vite-plugin-pwa`

### Sharing/Export
- **Web Share API** (when available)
- Fallback: download PNG

### Hosting
- Vercel / Netlify / Cloudflare Pages (any static + serverless capable host)

---

## 2) Browser Support (MVP Targets)
- iOS Safari (recent versions)
- Android Chrome
- Desktop Chrome/Safari as bonus

Constraints/notes:
- iOS Safari camera input uses `<input type="file" accept="image/*" capture="environment">`
- Web Share API support varies; always provide download fallback.
- Heavy computation should run in a **Web Worker** to keep UI responsive.

---

## 3) Architecture
**Client-only, offline-first**. Single-session workflow with optional save/export.

### Core pipeline
1. **Image**: Acquire image (camera/upload)
2. **Image**: Preprocess (resize, blur, optional background filtering)
3. **Palette**: Extract dominant colors (k-means on sampled pixels)
4. **Palette**: User review & correction (edit/delete/re-extract)
5. **Palette**: Generate palette candidates (rule-based) + selection
6. **Pattern**: Choose stitch template + fabric settings
7. **Render**: Render preview on Canvas
8. **Render**: Export/share PNG (no persistence required for MVP)

---

## 4) Data Models
```ts
export type Swatch = {
  id: string;
  rgb: [number, number, number];
  hex: string;
  label?: string;
  locked?: boolean;
};

export type Palette = {
  id: string;
  name: string;
  swatchIds: string[];
  score: number;
  tags: string[];
};

export type TemplateId =
  | "CROSSCHECK_SMALL"
  | "FLORAL_SAMPLER"
  | "GEOMETRIC_BANDS"
  | "MONOGRAM_BLOCK"
  | "CHEVRON"
  | "DIAMOND_TILE";

export type SessionState = {
  // Current session data (in-memory only)
  photoBlob?: Blob;
  extractedSwatches: Swatch[];
  palettes: Palette[];
  selectedPaletteId?: string;
  templateId?: TemplateId;
  fabric: { colorHex: string; weave: "tight" | "loose" };
  previewBlob?: Blob;
};
```

### State Management
- Use **Zustand** for in-memory session state
- No persistence required for MVP
- Optional future: save exported renders to IndexedDB for gallery view

---

## 5) Screens / Routes
Simple linear flow (no project IDs needed):

- `/` Start: Photo capture/upload (or "Start New" button)
- `/colors` Review extracted swatches (edit/delete/re-extract)
- `/palettes` Suggested palettes + selection
- `/pattern` Template picker + fabric settings
- `/render` Rendered preview + share/download

Navigation: Use browser history (back/forward) or explicit "Next"/"Back" buttons. State persists in Zustand store during session.

---

## 6) Photo Capture & Preprocessing
### Acquisition
- Use file input:
  - `accept="image/*"`
  - `capture="environment"` (hint to open camera on mobile)
- Read as Blob, create Object URL for display.

### Preprocessing (Canvas)
- Downscale to max dimension 256–512px for extraction
- Optional: mild blur (box blur) to reduce noise
- Optional pixel filtering:
  - ignore near-white pixels (background)
  - ignore near-black pixels
  - toggles on UI: “Ignore light background”, “Ignore dark background”

Implementation detail:
- Convert image to ImageBitmap (faster) when supported.
- Draw to offscreen canvas; extract pixel data via `getImageData`.

---

## 7) Dominant Color Extraction (MVP)
### Algorithm
- Sample pixels (e.g., every 3rd pixel) to reduce work
- Run **k-means** clustering in RGB space
  - default `k = 12`
  - allow user to re-run with k ∈ {8, 12, 16, 20}
- Post-process:
  - drop tiny clusters (population < 1–2%)
  - merge close clusters (RGB distance threshold)
  - sort by cluster size

### Performance & Responsiveness
- Run k-means in a **Web Worker**
- Main thread:
  - shows progress indicator
  - remains responsive

Worker interface:
```ts
// main -> worker
{ type: "EXTRACT_COLORS", imageData, k, options }

// worker -> main
{ type: "EXTRACT_COLORS_RESULT", swatches }
```

---

## 8) Palette Generation (Rule-Based)
Generate candidate palettes from extracted swatches and rank them.

### Candidate recipes
- Analogous
- Complementary
- Triadic-ish (approx)
- Monochrome family
- High-contrast (maximize lightness range)

### Scoring
Weighted score from:
- Harmony (hue relationships)
- Contrast (lightness spread)
- Distinctness (avoid too-similar unless monochrome)
- Balance (avoid extreme saturation combos)

Return top 6–10 unique palettes.

---

## 9) Template System
Templates are deterministic region maps.

### Representation
- Grid size: 60x60 (preview) for speed
- `regions[y][x] = regionId`
- Region count 3–8

Color mapping:
- If regions > palette colors: repeat colors or map by luminance order
- If regions < palette colors: use first N or best N by contrast

Templates shipped as JSON or TS constants.

---

## 10) Preview Rendering (Canvas 2D)
### MVP renderer
1. Fill background with fabric color
2. Draw colored cells for each grid position
3. Overlay stitch texture pattern
   - Use a small transparent PNG tile
   - Blend with globalAlpha or `multiply` where supported

Optional “tighter/looser weave”:
- tight: smaller texture tile / higher contrast
- loose: larger texture tile / lower contrast

### Zoom & Pan
- Use pointer gestures:
  - single-finger pan
  - pinch-to-zoom (implement with pointer events)
- Maintain transform state and redraw.

### Export PNG
- Use `canvas.toBlob("image/png")`
- Save blob to IndexedDB
- Share:
  - `navigator.share({ files: [new File([blob], "preview.png", { type: "image/png" })] })` when supported
  - fallback: create download link

---

## 11) Persistence
**MVP: No persistence required.** Session state lives in memory (Zustand).

Optional future enhancements:
- Save exported renders to IndexedDB for a simple gallery view
- Save last session state to localStorage for recovery on refresh
- Export full session data as JSON for backup/restore

---

## 12) PWA Offline Support
- Cache app shell (HTML/CSS/JS) via service worker.
- Cached templates/textures.
- Note: Current session works entirely offline (no network required).

---

## 13) Security & Privacy
- No network calls in MVP
- No third-party analytics by default (optional later)
- Clear disclosure about on-device processing

---

## 14) Milestones (Suggested)
1. Scaffold app + routes + basic UI + Zustand store
2. Photo capture/upload flow
3. Worker-based color extraction + swatch review/edit
4. Palette generation + selection UI
5. Template picker + basic renderer
6. Zoom/pan + export PNG
7. PWA install/offline polish
8. (Optional) Add gallery view for saved renders

---

## 15) Default Parameters (MVP)
- Extract colors: `k=12`
- Palettes shown: 8
- Preview grid: 60×60
- Fabric default: `#f6f0e6`, weave “tight”
