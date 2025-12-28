import type { ColorSwatch } from "@/lib/types"
import {
  averageSaturation,
  averageLightness,
  isWarmPalette,
  isCoolPalette,
} from "@/lib/color/utils"

// Adjectives for palette names
const ADJECTIVES = [
  "Gentle",
  "Rustic",
  "Forest",
  "Warm",
  "Cool",
  "Earthy",
  "Vibrant",
  "Soft",
  "Bold",
  "Muted",
  "Cozy",
  "Fresh",
  "Serene",
  "Lively",
  "Delicate",
  "Rich",
  "Subtle",
  "Radiant",
  "Tranquil",
  "Cheerful",
]

// Nouns for palette names
const NOUNS = [
  "Harmony",
  "Meadow",
  "Stone",
  "Charm",
  "Breeze",
  "Sunset",
  "Garden",
  "Mist",
  "Bloom",
  "Valley",
  "Grove",
  "Woodland",
  "Coast",
  "Prairie",
  "Horizon",
  "Twilight",
  "Dawn",
  "Retreat",
  "Haven",
  "Passage",
]

// Tag associations
const WARM_ADJECTIVES = ["Warm", "Cozy", "Rustic", "Rich", "Radiant"]
const COOL_ADJECTIVES = ["Cool", "Serene", "Fresh", "Tranquil", "Mist"]
const SOFT_ADJECTIVES = ["Gentle", "Soft", "Delicate", "Subtle"]
const VIBRANT_ADJECTIVES = ["Vibrant", "Bold", "Lively", "Cheerful", "Radiant"]

/**
 * Generate a palette name based on tags and color characteristics
 */
export function generatePaletteName(
  tag: string,
  swatches: ColorSwatch[]
): string {
  let adjectives = ADJECTIVES
  let nouns = NOUNS

  // Filter adjectives based on tag
  if (tag === "analogous") {
    adjectives = isWarmPalette(swatches)
      ? WARM_ADJECTIVES
      : COOL_ADJECTIVES
  } else if (tag === "complementary" || tag === "high-contrast") {
    adjectives = VIBRANT_ADJECTIVES
  } else if (tag === "monochrome") {
    adjectives = SOFT_ADJECTIVES
  }

  // Pick random adjective and noun
  const adjective =
    adjectives[Math.floor(Math.random() * adjectives.length)]
  const noun = nouns[Math.floor(Math.random() * nouns.length)]

  return `${adjective} ${noun}`
}

/**
 * Infer additional tags based on color characteristics
 */
export function inferTags(
  swatches: ColorSwatch[],
  baseTag: string
): string[] {
  const tags = [baseTag]
  const avgSat = averageSaturation(swatches)
  const avgLight = averageLightness(swatches)

  // Temperature tags
  if (isWarmPalette(swatches)) {
    tags.push("warm")
    // Seasonal tags for warm colors
    if (avgLight > 60) {
      tags.push("spring")
    } else if (avgSat > 40) {
      tags.push("autumn")
    }
  } else if (isCoolPalette(swatches)) {
    tags.push("cool")
    // Seasonal tags for cool colors
    if (avgLight > 65 && avgSat > 30) {
      tags.push("spring")
    } else if (avgLight < 50) {
      tags.push("winter")
    }
  }

  // Vibe tags based on saturation
  if (avgSat < 25) {
    tags.push("neutral", "natural")
  } else if (avgSat < 40) {
    tags.push("soft", "gentle")
  } else if (avgSat > 60) {
    tags.push("vibrant", "bold")
  }

  // Lightness-based tags
  if (avgLight < 30) {
    tags.push("dark", "moody")
  } else if (avgLight > 75) {
    tags.push("light", "airy")
  }

  // Cozy tag for warm, medium-light colors
  if (isWarmPalette(swatches) && avgLight >= 45 && avgLight <= 65) {
    tags.push("cozy")
  }

  // Remove duplicates and return
  return Array.from(new Set(tags))
}

/**
 * Get seasonal tag based on hue and characteristics
 */
export function getSeasonalTag(swatches: ColorSwatch[]): string | null {
  const avgLight = averageLightness(swatches)
  const avgSat = averageSaturation(swatches)

  if (isWarmPalette(swatches)) {
    if (avgLight > 60) return "spring"
    if (avgSat > 40) return "autumn"
  } else if (isCoolPalette(swatches)) {
    if (avgLight > 65 && avgSat > 30) return "spring"
    if (avgLight < 50) return "winter"
    return "summer"
  }

  return null
}
