import * as Vibrant from "node-vibrant"
import { rgbToHsl, rgbToHex, generateId } from "../color/utils"
import type { ColorSwatch, ExtractColorsMessage } from "../types"

// Worker message handler
self.onmessage = async (e: MessageEvent<ExtractColorsMessage>) => {
  const { type, dataURL, colorCount, quality } = e.data

  if (type !== "EXTRACT_COLORS") {
    return
  }

  try {
    // Extract colors using Vibrant
    const vibrant = Vibrant.default
      ? new Vibrant.default(dataURL, {
          colorCount: colorCount || 12,
          quality: quality || 5,
        })
      : new (Vibrant as any)(dataURL, {
          colorCount: colorCount || 12,
          quality: quality || 5,
        })

    const palette = await vibrant.getPalette()

    // Convert Vibrant swatches to our ColorSwatch format
    const swatches: ColorSwatch[] = []

    // Get all non-null swatches from Vibrant
    const vibrantSwatches = Object.values(palette).filter(
      (swatch) => swatch !== null
    )

    for (const swatch of vibrantSwatches) {
      if (!swatch) continue

      const [r, g, b] = swatch.getRgb()
      const rgb: [number, number, number] = [
        Math.round(r),
        Math.round(g),
        Math.round(b),
      ]
      const hex = rgbToHex(rgb[0], rgb[1], rgb[2])
      const hsl = rgbToHsl(rgb[0], rgb[1], rgb[2])

      swatches.push({
        id: generateId(),
        hex,
        rgb,
        hsl,
        population: swatch.getPopulation(),
      })
    }

    // Sort by population (most common colors first)
    swatches.sort((a, b) => (b.population || 0) - (a.population || 0))

    // Send results back to main thread
    self.postMessage({
      type: "EXTRACT_COLORS_RESULT",
      swatches,
    })
  } catch (error) {
    // Send error back to main thread
    self.postMessage({
      type: "EXTRACT_COLORS_ERROR",
      error: error instanceof Error ? error.message : "Unknown error",
    })
  }
}
