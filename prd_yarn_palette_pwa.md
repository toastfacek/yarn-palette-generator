# PRD — Yarn Color Palette & Stitch Preview (Mobile Web App)

## 1) Product Overview
A **mobile-optimized web app (PWA)** that helps yarn crafters choose harmonious color combinations from their personal yarn collection and visualize those colors in common stitch patterns. Users take/upload a photo of their yarn, the app extracts representative colors, suggests palettes, and renders a stitch preview. Simple linear flow: **image → palette → pattern → render → export**.

## 2) Target User
- Yarn crafters (cross stitch, embroidery, knitting/crochet-friendly previews later)
- Primary need: **help selecting pleasing color pairings**
- Secondary need: **confidence via visual preview before starting a project**

## 3) User Problems
| Problem | How the app helps |
|---|---|
| Too many yarn colors → decision paralysis | Extracts colors from *their own stash* and proposes curated palettes |
| Hard to predict how colors work together | Generates palette options with tags (contrast, soft, seasonal, etc.) |
| Hard to imagine finished look in a stitch | Renders a stitch preview with zoom/pan |
| Wants something quick, not a complex design tool | Simple flow: photo → palettes → template → preview |

## 4) Goals
- Reduce time/stress of choosing colors
- Provide inspiring, personalized palette suggestions
- Provide realistic-enough stitch previews to increase confidence
- Keep UX **fast and simple on mobile**, no install required (optional PWA install)

## 5) Non-Goals (MVP)
- Full pattern editor or custom stitch placement
- Project management or saving multiple designs
- Account system / sync across devices
- Perfect skein-level segmentation (we'll do "dominant colors + user correction")
- Shopping/marketplace features

## 6) MVP Feature Requirements

### 6.1 Photo Capture / Upload
- Use device camera (via browser) or photo library upload
- Works on iOS Safari and Android Chrome
- Basic guidance: “Use good lighting; avoid harsh shadows”

### 6.2 Color Extraction (On-device)
- Extract N representative colors from the photo (default N=12)
- Present swatches to user for review
- Allow:
  - Delete swatch
  - Edit swatch color (picker)
  - Re-extract (change N, ignore near-white/near-black)

### 6.3 Palette Suggestions
- Generate 6–10 palettes from extracted swatches using color-theory heuristics
- Palette tags: `analogous`, `complementary`, `high-contrast`, `soft`, `seasonal` (simple rule-based)
- User selects one palette to proceed to pattern selection

### 6.4 Stitch Template Selection
- Provide 5–10 built-in templates of common stitches
- Choose:
  - Fabric/background color
  - “Weave” look: tight/loose (visual toggle)

### 6.5 Stitch Preview Rendering
- Render the chosen template using the selected palette
- Must support:
  - Zoom + pan
  - Export as PNG (download/share sheet where supported)
- Rendering should be deterministic and quick (no server dependency in MVP)

### 6.6 Export / Share
- Export preview as PNG image
- Share via Web Share API when available (iOS/Android share sheet)
- Fallback: download to device

## 7) UX Flow
Linear workflow (no project management):

1. **Capture** → Take/upload yarn photo
2. **Extract Colors** → Review and edit color swatches
3. **Choose Palette** → Select from suggested palettes
4. **Choose Pattern** → Pick template + fabric settings
5. **Render & Export** → View preview, share/download PNG

## 8) Success Metrics
- 70%+ of sessions reach palette selection screen
- 40%+ of sessions complete the full flow and export a render
- Median time photo→palette selection < 2 minutes
- "Helpful palette suggestions" rating ≥ 4.2/5 (lightweight in-app prompt later)

## 9) Accessibility & Quality
- High-contrast UI option (later), minimum 44px touch targets
- Works on small screens (iPhone SE size)
- Avoid heavy compute on main thread; keep UI responsive

## 10) Privacy & Data
- MVP is **offline-first** and processes photos **on-device**
- No photo upload to servers by default

## 11) Future Enhancements
- Gallery view: save and browse exported renders
- Project management: save sessions with ability to edit later
- Better yarn segmentation (separate skeins)
- Custom templates / import
- Craft modes (crochet/knit textures)
- Cloud sync (optional) via simple auth
- Style presets (e.g., "cottagecore", "modern", "holiday")
