import type { ColorSwatch, ColorPalette } from "@/lib/types"
import {
  hueDifference,
  getHue,
  getLightness,
  getSaturation,
  sortByHue,
  sortByLightness,
  sortBySaturation,
  sortByPopulation,
  isNeutral,
  isDark,
  isLight,
  averageSaturation,
  generateId,
} from "@/lib/color/utils"
import { generatePaletteName, inferTags } from "./namingUtils"

/**
 * Main entry point: Generate multiple palettes from swatches
 */
export function generatePalettesFromSwatches(
  swatches: ColorSwatch[]
): ColorPalette[] {
  if (swatches.length < 2) {
    return []
  }

  const palettes: ColorPalette[] = []

  // Generate different types of palettes
  const analogous = generateAnalogousPalettes(swatches)
  const complementary = generateComplementaryPalettes(swatches)
  const triadic = generateTriadicPalettes(swatches)
  const monochrome = generateMonochromePalettes(swatches)
  const highContrast = generateHighContrastPalettes(swatches)

  palettes.push(...analogous, ...complementary, ...triadic, ...monochrome, ...highContrast)

  // Score and sort by score
  const scoredPalettes = palettes.map((palette) => ({
    ...palette,
    score: scorePalette(palette, swatches),
  }))

  // Sort by score descending
  scoredPalettes.sort((a, b) => b.score - a.score)

  // Return top 8 palettes
  return scoredPalettes.slice(0, 8)
}

/**
 * Generate analogous palettes (colors within 30° on hue wheel)
 */
function generateAnalogousPalettes(swatches: ColorSwatch[]): ColorPalette[] {
  const palettes: ColorPalette[] = []
  const sortedByHue = sortByHue(swatches)

  // Find clusters of similar hues
  const clusters: ColorSwatch[][] = []
  let currentCluster: ColorSwatch[] = [sortedByHue[0]]

  for (let i = 1; i < sortedByHue.length; i++) {
    const prevHue = getHue(sortedByHue[i - 1])
    const currHue = getHue(sortedByHue[i])

    if (hueDifference(prevHue, currHue) <= 30) {
      currentCluster.push(sortedByHue[i])
    } else {
      if (currentCluster.length >= 3) {
        clusters.push(currentCluster)
      }
      currentCluster = [sortedByHue[i]]
    }
  }

  // Check last cluster
  if (currentCluster.length >= 3) {
    clusters.push(currentCluster)
  }

  // Check wraparound (last and first might be analogous)
  if (sortedByHue.length >= 3) {
    const firstHue = getHue(sortedByHue[0])
    const lastHue = getHue(sortedByHue[sortedByHue.length - 1])
    if (hueDifference(firstHue, lastHue) <= 30) {
      // Merge potential wraparound
      const wraparound = [sortedByHue[sortedByHue.length - 1], ...sortedByHue.slice(0, 3)]
      if (wraparound.length >= 3) {
        clusters.push(wraparound)
      }
    }
  }

  // Create palettes from clusters
  for (const cluster of clusters.slice(0, 2)) {
    // Take top 2 clusters
    // Select 4 colors with varied lightness
    const selected = selectByVariedLightness(cluster, 4)
    const palette = buildPalette(selected, "analogous", swatches)
    palettes.push(palette)
  }

  return palettes
}

/**
 * Generate complementary palettes (opposite colors ~180° apart)
 */
function generateComplementaryPalettes(
  swatches: ColorSwatch[]
): ColorPalette[] {
  const palettes: ColorPalette[] = []

  // Find complementary pairs (hue difference ~180°)
  const pairs: [ColorSwatch, ColorSwatch][] = []

  for (let i = 0; i < swatches.length; i++) {
    for (let j = i + 1; j < swatches.length; j++) {
      const hue1 = getHue(swatches[i])
      const hue2 = getHue(swatches[j])
      const diff = hueDifference(hue1, hue2)

      // Complementary if difference is between 150-210°
      if (diff >= 150 && diff <= 210) {
        pairs.push([swatches[i], swatches[j]])
      }
    }
  }

  // Sort pairs by combined saturation (prefer vivid complementary colors)
  pairs.sort((a, b) => {
    const satA = getSaturation(a[0]) + getSaturation(a[1])
    const satB = getSaturation(b[0]) + getSaturation(b[1])
    return satB - satA
  })

  // Create palettes from top pairs
  for (const [color1, color2] of pairs.slice(0, 2)) {
    const paletteColors = [color1, color2]

    // Add 1-2 neutrals to balance
    const neutrals = swatches
      .filter((s) => isNeutral(s) && s !== color1 && s !== color2)
      .slice(0, 2)

    paletteColors.push(...neutrals)

    if (paletteColors.length >= 2) {
      const palette = buildPalette(paletteColors, "complementary", swatches)
      palettes.push(palette)
    }
  }

  return palettes
}

/**
 * Generate triadic palettes (3 colors ~120° apart)
 */
function generateTriadicPalettes(swatches: ColorSwatch[]): ColorPalette[] {
  const palettes: ColorPalette[] = []

  // Find triadic groups
  const triads: [ColorSwatch, ColorSwatch, ColorSwatch][] = []

  for (let i = 0; i < swatches.length; i++) {
    for (let j = i + 1; j < swatches.length; j++) {
      for (let k = j + 1; k < swatches.length; k++) {
        const h1 = getHue(swatches[i])
        const h2 = getHue(swatches[j])
        const h3 = getHue(swatches[k])

        const diff12 = hueDifference(h1, h2)
        const diff23 = hueDifference(h2, h3)
        const diff31 = hueDifference(h3, h1)

        // Check if roughly 120° apart (with 40° tolerance)
        const isTriadic =
          Math.abs(diff12 - 120) < 40 &&
          Math.abs(diff23 - 120) < 40 &&
          Math.abs(diff31 - 120) < 40

        if (isTriadic) {
          triads.push([swatches[i], swatches[j], swatches[k]])
        }
      }
    }
  }

  // Sort by saturation balance
  triads.sort((a, b) => {
    const balanceA = Math.min(getSaturation(a[0]), getSaturation(a[1]), getSaturation(a[2]))
    const balanceB = Math.min(getSaturation(b[0]), getSaturation(b[1]), getSaturation(b[2]))
    return balanceB - balanceA
  })

  // Create palette from best triad
  if (triads.length > 0) {
    const best = triads[0]
    const palette = buildPalette([...best], "triadic", swatches)
    palettes.push(palette)
  }

  return palettes
}

/**
 * Generate monochrome palettes (same hue, varied lightness)
 */
function generateMonochromePalettes(swatches: ColorSwatch[]): ColorPalette[] {
  const palettes: ColorPalette[] = []

  // Group by hue (tolerance: 15°)
  const hueGroups = new Map<number, ColorSwatch[]>()

  for (const swatch of swatches) {
    const hue = getHue(swatch)
    let found = false

    for (const [groupHue, group] of hueGroups.entries()) {
      if (hueDifference(hue, groupHue) <= 15) {
        group.push(swatch)
        found = true
        break
      }
    }

    if (!found) {
      hueGroups.set(hue, [swatch])
    }
  }

  // Convert to array and sort by size
  const groups = Array.from(hueGroups.values()).sort(
    (a, b) => b.length - a.length
  )

  // Create palettes from top 2 groups
  for (const group of groups.slice(0, 2)) {
    if (group.length >= 3) {
      // Select 4-5 colors with maximum lightness spread
      const selected = selectByVariedLightness(group, Math.min(5, group.length))
      const palette = buildPalette(selected, "monochrome", swatches)
      palettes.push(palette)
    }
  }

  return palettes
}

/**
 * Generate high-contrast palettes (max lightness difference)
 */
function generateHighContrastPalettes(
  swatches: ColorSwatch[]
): ColorPalette[] {
  const palettes: ColorPalette[] = []

  // Find dark colors (L < 40)
  const darks = swatches.filter((s) => isDark(s))

  // Find light colors (L > 70)
  const lights = swatches.filter((s) => isLight(s))

  if (darks.length > 0 && lights.length > 0) {
    // Sort by saturation, pick most saturated
    const sortedDarks = sortBySaturation(darks).reverse()
    const sortedLights = sortBySaturation(lights).reverse()

    const paletteColors: ColorSwatch[] = []

    // Pick 1-2 darks
    paletteColors.push(...sortedDarks.slice(0, 2))

    // Pick 1-2 lights
    paletteColors.push(...sortedLights.slice(0, 2))

    // Find a mid-tone accent
    const midTone = swatches.find(
      (s) =>
        getLightness(s) >= 40 &&
        getLightness(s) <= 70 &&
        !paletteColors.includes(s)
    )

    if (midTone) {
      paletteColors.push(midTone)
    }

    if (paletteColors.length >= 3) {
      const palette = buildPalette(paletteColors, "high-contrast", swatches)
      palettes.push(palette)
    }
  }

  return palettes
}

/**
 * Select N colors from a group with maximum lightness variation
 */
function selectByVariedLightness(
  swatches: ColorSwatch[],
  count: number
): ColorSwatch[] {
  if (swatches.length <= count) {
    return swatches
  }

  const sorted = sortByLightness(swatches)
  const step = Math.floor(sorted.length / count)
  const selected: ColorSwatch[] = []

  for (let i = 0; i < count; i++) {
    const index = Math.min(i * step, sorted.length - 1)
    selected.push(sorted[index])
  }

  return selected
}

/**
 * Build a ColorPalette object from selected swatches
 */
function buildPalette(
  swatches: ColorSwatch[],
  baseTag: string,
  allSwatches: ColorSwatch[]
): ColorPalette {
  const id = generateId()
  const colors = swatches.map((s) => s.hex)
  const colorIds = swatches.map((s) => s.id)
  const tags = inferTags(swatches, baseTag)
  const name = generatePaletteName(baseTag, swatches)

  return {
    id,
    name,
    colors,
    colorIds,
    tags,
    score: 0, // Will be calculated later
  }
}

/**
 * Score a palette based on color harmony, contrast, and balance
 */
function scorePalette(
  palette: ColorPalette,
  allSwatches: ColorSwatch[]
): number {
  const swatches = palette.colorIds
    .map((id) => allSwatches.find((s) => s.id === id))
    .filter((s): s is ColorSwatch => s !== undefined)

  if (swatches.length === 0) return 0

  let score = 0

  // 1. Hue diversity (30 points) - except for monochrome
  if (!palette.tags.includes("monochrome")) {
    const hues = swatches.map(getHue)
    const hueSpread = Math.max(...hues) - Math.min(...hues)
    score += (Math.min(hueSpread, 180) / 180) * 30
  } else {
    // Monochrome gets points for staying within hue range
    const hues = swatches.map(getHue)
    const hueSpread = Math.max(...hues) - Math.min(...hues)
    score += (1 - Math.min(hueSpread, 30) / 30) * 30
  }

  // 2. Lightness range (20 points)
  const lightnesses = swatches.map(getLightness)
  const lightnessRange = Math.max(...lightnesses) - Math.min(...lightnesses)
  score += (Math.min(lightnessRange, 70) / 70) * 20

  // 3. Saturation balance (20 points) - prefer moderate saturation spread
  const saturations = swatches.map(getSaturation)
  const avgSat = averageSaturation(swatches)
  const satVariance =
    saturations.reduce((sum, s) => sum + Math.abs(s - avgSat), 0) /
    swatches.length

  // Prefer some variation but not too extreme
  const idealVariance = 20
  const satScore = 1 - Math.abs(satVariance - idealVariance) / 50
  score += Math.max(0, satScore) * 20

  // 4. Population weight (15 points) - prefer colors that appear more in photo
  const avgPop =
    swatches.reduce((sum, s) => sum + (s.population || 0), 0) / swatches.length
  const maxPop = Math.max(...allSwatches.map((s) => s.population || 0))
  score += (avgPop / maxPop) * 15

  // 5. Size/count bonus (15 points) - prefer palettes with 4-5 colors
  const idealCount = 4
  const countScore = 1 - Math.abs(swatches.length - idealCount) / 3
  score += Math.max(0, countScore) * 15

  return Math.round(score)
}
