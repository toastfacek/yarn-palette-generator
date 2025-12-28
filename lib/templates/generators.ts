import type { CellGrid } from "@/lib/types"

/**
 * Create an empty grid filled with color index 0
 */
function createEmptyGrid(size: number): CellGrid {
  return Array(size)
    .fill(0)
    .map(() => Array(size).fill(0))
}

/**
 * Cross Check Pattern: Classic grid with small X stitches every 4 cells
 */
export function crossCheckPattern(gridSize: number, paletteSize: number): CellGrid {
  const grid = createEmptyGrid(gridSize)

  // Fill background with color 0
  // Already done by createEmptyGrid

  // Add crosses every 4x4 cells using color 1
  for (let y = 2; y < gridSize; y += 4) {
    for (let x = 2; x < gridSize; x += 4) {
      // Draw 3x3 cross pattern
      if (y >= 0 && y < gridSize && x >= 0 && x < gridSize) {
        grid[y][x] = 1 // center
      }
      if (y - 1 >= 0 && x >= 0 && x < gridSize) {
        grid[y - 1][x] = 1 // top
      }
      if (y + 1 < gridSize && x >= 0 && x < gridSize) {
        grid[y + 1][x] = 1 // bottom
      }
      if (y >= 0 && y < gridSize && x - 1 >= 0) {
        grid[y][x - 1] = 1 // left
      }
      if (y >= 0 && y < gridSize && x + 1 < gridSize) {
        grid[y][x + 1] = 1 // right
      }
    }
  }

  return grid
}

/**
 * Chevron Pattern: Zigzag diagonal bands
 */
export function chevronPattern(gridSize: number, paletteSize: number): CellGrid {
  const grid = createEmptyGrid(gridSize)
  const bandWidth = 6

  for (let y = 0; y < gridSize; y++) {
    for (let x = 0; x < gridSize; x++) {
      // Create zigzag effect
      const offset = Math.abs((x % (bandWidth * 2)) - bandWidth)
      const band = Math.floor((y + offset) / bandWidth) % paletteSize
      grid[y][x] = band
    }
  }

  return grid
}

/**
 * Diamond Tile Pattern: Tessellated diamonds
 */
export function diamondPattern(gridSize: number, paletteSize: number): CellGrid {
  const grid = createEmptyGrid(gridSize)
  const diamondSize = 8

  for (let y = 0; y < gridSize; y++) {
    for (let x = 0; x < gridSize; x++) {
      // Calculate distance to nearest diamond center
      const centerX = Math.floor(x / diamondSize) * diamondSize + diamondSize / 2
      const centerY = Math.floor(y / diamondSize) * diamondSize + diamondSize / 2
      const distX = Math.abs(x - centerX)
      const distY = Math.abs(y - centerY)
      const manhattanDist = distX + distY

      // Create diamond layers
      if (manhattanDist < diamondSize / 4) {
        grid[y][x] = Math.min(2, paletteSize - 1) // center
      } else if (manhattanDist < diamondSize / 2) {
        grid[y][x] = Math.min(1, paletteSize - 1) // middle
      } else {
        grid[y][x] = 0 // background
      }
    }
  }

  return grid
}

/**
 * Geometric Bands Pattern: Horizontal and vertical stripes intersecting
 */
export function geometricPattern(gridSize: number, paletteSize: number): CellGrid {
  const grid = createEmptyGrid(gridSize)
  const stripeWidth = 4

  for (let y = 0; y < gridSize; y++) {
    for (let x = 0; x < gridSize; x++) {
      const horizontalBand = Math.floor(y / stripeWidth) % 2
      const verticalBand = Math.floor(x / stripeWidth) % 2

      if (horizontalBand === 1 && verticalBand === 1) {
        grid[y][x] = Math.min(2, paletteSize - 1) // intersection
      } else if (horizontalBand === 1) {
        grid[y][x] = 1 // horizontal stripe
      } else if (verticalBand === 1) {
        grid[y][x] = Math.min(1, paletteSize - 1) // vertical stripe
      } else {
        grid[y][x] = 0 // background
      }
    }
  }

  return grid
}

/**
 * Floral Pattern: Organic shapes using simple noise-like algorithm
 */
export function floralPattern(gridSize: number, paletteSize: number): CellGrid {
  const grid = createEmptyGrid(gridSize)

  // Simple pseudo-random function (deterministic)
  const noise = (x: number, y: number, seed: number = 1): number => {
    const n = Math.sin((x * 12.9898 + y * 78.233 + seed) * 43758.5453123)
    return n - Math.floor(n)
  }

  // Create flower centers
  const centers: Array<[number, number]> = []
  for (let y = 8; y < gridSize; y += 12) {
    for (let x = 8; x < gridSize; x += 12) {
      // Add some randomness to center positions
      const offsetX = Math.floor((noise(x, y, 1) - 0.5) * 4)
      const offsetY = Math.floor((noise(x, y, 2) - 0.5) * 4)
      centers.push([
        Math.max(4, Math.min(gridSize - 4, x + offsetX)),
        Math.max(4, Math.min(gridSize - 4, y + offsetY)),
      ])
    }
  }

  // Draw flowers
  for (const [cx, cy] of centers) {
    // Flower center (color 1 or 2)
    const centerColor = Math.min(2, paletteSize - 1)
    if (cy >= 0 && cy < gridSize && cx >= 0 && cx < gridSize) {
      grid[cy][cx] = centerColor
    }

    // Petals (color 1) in a circle
    const petalColor = 1
    const radius = 3
    for (let angle = 0; angle < Math.PI * 2; angle += Math.PI / 4) {
      const px = cx + Math.round(Math.cos(angle) * radius)
      const py = cy + Math.round(Math.sin(angle) * radius)
      if (py >= 0 && py < gridSize && px >= 0 && px < gridSize) {
        grid[py][px] = petalColor
      }
    }

    // Optional: Add leaves if we have enough colors
    if (paletteSize >= 3) {
      const leafColor = Math.min(paletteSize - 1, 2)
      // Add a few leaves below
      if (cy + 4 < gridSize) {
        if (cx - 2 >= 0) grid[cy + 4][cx - 2] = leafColor
        if (cx + 2 < gridSize) grid[cy + 4][cx + 2] = leafColor
      }
    }
  }

  return grid
}
