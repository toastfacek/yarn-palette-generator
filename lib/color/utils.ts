// Color utility functions for RGB/HSL conversions and color calculations

import type { ColorSwatch } from "@/lib/types"

/**
 * Convert RGB to HSL
 * @param r Red (0-255)
 * @param g Green (0-255)
 * @param b Blue (0-255)
 * @returns [h, s, l] where h is 0-360, s and l are 0-100
 */
export function rgbToHsl(
  r: number,
  g: number,
  b: number
): [number, number, number] {
  r /= 255
  g /= 255
  b /= 255

  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  let h = 0
  let s = 0
  const l = (max + min) / 2

  if (max !== min) {
    const d = max - min
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min)

    switch (max) {
      case r:
        h = ((g - b) / d + (g < b ? 6 : 0)) / 6
        break
      case g:
        h = ((b - r) / d + 2) / 6
        break
      case b:
        h = ((r - g) / d + 4) / 6
        break
    }
  }

  return [Math.round(h * 360), Math.round(s * 100), Math.round(l * 100)]
}

/**
 * Convert HSL to RGB
 * @param h Hue (0-360)
 * @param s Saturation (0-100)
 * @param l Lightness (0-100)
 * @returns [r, g, b] where values are 0-255
 */
export function hslToRgb(
  h: number,
  s: number,
  l: number
): [number, number, number] {
  h /= 360
  s /= 100
  l /= 100

  let r: number, g: number, b: number

  if (s === 0) {
    r = g = b = l
  } else {
    const hue2rgb = (p: number, q: number, t: number) => {
      if (t < 0) t += 1
      if (t > 1) t -= 1
      if (t < 1 / 6) return p + (q - p) * 6 * t
      if (t < 1 / 2) return q
      if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6
      return p
    }

    const q = l < 0.5 ? l * (1 + s) : l + s - l * s
    const p = 2 * l - q

    r = hue2rgb(p, q, h + 1 / 3)
    g = hue2rgb(p, q, h)
    b = hue2rgb(p, q, h - 1 / 3)
  }

  return [Math.round(r * 255), Math.round(g * 255), Math.round(b * 255)]
}

/**
 * Convert RGB to hex string
 */
export function rgbToHex(r: number, g: number, b: number): string {
  return (
    "#" +
    [r, g, b]
      .map((x) => {
        const hex = Math.round(x).toString(16)
        return hex.length === 1 ? "0" + hex : hex
      })
      .join("")
  )
}

/**
 * Convert hex to RGB
 */
export function hexToRgb(hex: string): [number, number, number] {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex)
  if (!result) {
    throw new Error(`Invalid hex color: ${hex}`)
  }
  return [
    parseInt(result[1], 16),
    parseInt(result[2], 16),
    parseInt(result[3], 16),
  ]
}

/**
 * Calculate the shortest difference between two hues (accounts for 360° wraparound)
 * @returns Hue difference in degrees (0-180)
 */
export function hueDifference(hue1: number, hue2: number): number {
  const diff = Math.abs(hue1 - hue2)
  return diff > 180 ? 360 - diff : diff
}

/**
 * Calculate Euclidean distance between two colors in RGB space
 */
export function colorDistance(
  rgb1: [number, number, number],
  rgb2: [number, number, number]
): number {
  const [r1, g1, b1] = rgb1
  const [r2, g2, b2] = rgb2
  return Math.sqrt((r1 - r2) ** 2 + (g1 - g2) ** 2 + (b1 - b2) ** 2)
}

/**
 * Get saturation from HSL array
 */
export function getSaturation(swatch: ColorSwatch): number {
  return swatch.hsl[1]
}

/**
 * Get lightness from HSL array
 */
export function getLightness(swatch: ColorSwatch): number {
  return swatch.hsl[2]
}

/**
 * Get hue from HSL array
 */
export function getHue(swatch: ColorSwatch): number {
  return swatch.hsl[0]
}

/**
 * Check if a color is considered "neutral" (low saturation)
 */
export function isNeutral(swatch: ColorSwatch, threshold: number = 20): boolean {
  return getSaturation(swatch) < threshold
}

/**
 * Check if a color is dark
 */
export function isDark(swatch: ColorSwatch, threshold: number = 40): boolean {
  return getLightness(swatch) < threshold
}

/**
 * Check if a color is light
 */
export function isLight(swatch: ColorSwatch, threshold: number = 70): boolean {
  return getLightness(swatch) > threshold
}

/**
 * Sort swatches by hue
 */
export function sortByHue(swatches: ColorSwatch[]): ColorSwatch[] {
  return [...swatches].sort((a, b) => getHue(a) - getHue(b))
}

/**
 * Sort swatches by lightness
 */
export function sortByLightness(swatches: ColorSwatch[]): ColorSwatch[] {
  return [...swatches].sort((a, b) => getLightness(a) - getLightness(b))
}

/**
 * Sort swatches by saturation
 */
export function sortBySaturation(swatches: ColorSwatch[]): ColorSwatch[] {
  return [...swatches].sort((a, b) => getSaturation(a) - getSaturation(b))
}

/**
 * Sort swatches by population (most common first)
 */
export function sortByPopulation(swatches: ColorSwatch[]): ColorSwatch[] {
  return [...swatches].sort(
    (a, b) => (b.population || 0) - (a.population || 0)
  )
}

/**
 * Calculate average saturation of a set of swatches
 */
export function averageSaturation(swatches: ColorSwatch[]): number {
  if (swatches.length === 0) return 0
  return (
    swatches.reduce((sum, s) => sum + getSaturation(s), 0) / swatches.length
  )
}

/**
 * Calculate average lightness of a set of swatches
 */
export function averageLightness(swatches: ColorSwatch[]): number {
  if (swatches.length === 0) return 0
  return (
    swatches.reduce((sum, s) => sum + getLightness(s), 0) / swatches.length
  )
}

/**
 * Check if a palette is "warm" (average hue in warm range)
 */
export function isWarmPalette(swatches: ColorSwatch[]): boolean {
  const avgHue =
    swatches.reduce((sum, s) => sum + getHue(s), 0) / swatches.length
  // Warm hues: red to yellow (0-60) and red-violet (300-360)
  return (avgHue >= 0 && avgHue <= 60) || avgHue >= 300
}

/**
 * Check if a palette is "cool" (average hue in cool range)
 */
export function isCoolPalette(swatches: ColorSwatch[]): boolean {
  const avgHue =
    swatches.reduce((sum, s) => sum + getHue(s), 0) / swatches.length
  // Cool hues: green to blue-violet (60-300)
  return avgHue > 60 && avgHue < 300
}

/**
 * Generate a random ID for swatches and palettes
 */
export function generateId(): string {
  return Math.random().toString(36).substring(2, 11)
}
