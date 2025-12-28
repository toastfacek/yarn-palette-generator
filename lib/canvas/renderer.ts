import type { CellGrid, FabricSettings } from "@/lib/types"

/**
 * StitchRenderer class for rendering stitch patterns on canvas
 */
export class StitchRenderer {
  private canvas: HTMLCanvasElement
  private ctx: CanvasRenderingContext2D
  private cellSize: number

  constructor(width: number = 480, height: number = 480) {
    this.canvas = document.createElement("canvas")
    this.canvas.width = width
    this.canvas.height = height
    this.ctx = this.canvas.getContext("2d")!
    this.cellSize = 8 // Will be calculated based on grid size
  }

  /**
   * Main render method
   */
  async render(
    grid: CellGrid,
    colors: string[],
    fabricSettings: FabricSettings
  ): Promise<HTMLCanvasElement> {
    const gridSize = grid.length
    this.cellSize = this.canvas.width / gridSize

    // Clear canvas
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height)

    // Step 1: Draw fabric background
    this.drawFabric(fabricSettings)

    // Step 2: Draw color grid
    this.drawGrid(grid, colors)

    // Step 3: Apply stitch texture overlay
    this.applyStitchTexture(fabricSettings.weave)

    // Step 4: Add subtle vignette
    this.applyVignette()

    return this.canvas
  }

  /**
   * Draw fabric background with subtle weave texture
   */
  private drawFabric(settings: FabricSettings): void {
    // Fill with base color
    this.ctx.fillStyle = settings.backgroundColor
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height)

    // Add fabric weave texture
    const weaveTexture = this.generateWeaveTexture(settings.weave)
    this.ctx.globalAlpha = 0.12
    this.ctx.drawImage(
      weaveTexture,
      0,
      0,
      this.canvas.width,
      this.canvas.height
    )
    this.ctx.globalAlpha = 1.0
  }

  /**
   * Generate a procedural weave texture
   */
  private generateWeaveTexture(weave: "tight" | "loose"): HTMLCanvasElement {
    const size = weave === "tight" ? 4 : 8
    const tex = document.createElement("canvas")
    tex.width = size
    tex.height = size
    const ctx = tex.getContext("2d")!

    // Checkerboard pattern with subtle color variation
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const brightness = (x + y) % 2 === 0 ? 250 : 245
        ctx.fillStyle = `rgb(${brightness}, ${brightness}, ${brightness})`
        ctx.fillRect(x, y, 1, 1)
      }
    }

    return tex
  }

  /**
   * Draw the colored grid
   */
  private drawGrid(grid: CellGrid, colors: string[]): void {
    const gridSize = grid.length

    for (let y = 0; y < gridSize; y++) {
      for (let x = 0; x < gridSize; x++) {
        const colorIndex = grid[y][x]
        const color = colors[colorIndex] || colors[0]

        this.ctx.fillStyle = color
        this.ctx.fillRect(
          x * this.cellSize,
          y * this.cellSize,
          this.cellSize,
          this.cellSize
        )
      }
    }
  }

  /**
   * Apply stitch texture overlay
   */
  private applyStitchTexture(weave: "tight" | "loose"): void {
    const texture = this.generateStitchTexture(weave)

    // Apply as multiply blend
    this.ctx.globalCompositeOperation = "multiply"
    this.ctx.globalAlpha = 0.25
    this.ctx.drawImage(texture, 0, 0)

    // Reset blend mode
    this.ctx.globalCompositeOperation = "source-over"
    this.ctx.globalAlpha = 1.0
  }

  /**
   * Generate procedural stitch texture (X patterns)
   */
  private generateStitchTexture(weave: "tight" | "loose"): HTMLCanvasElement {
    const tex = document.createElement("canvas")
    tex.width = this.canvas.width
    tex.height = this.canvas.height
    const ctx = tex.getContext("2d")!

    const cellSize = this.cellSize
    const spacing = weave === "tight" ? 0.5 : 1.5
    const gridSize = Math.ceil(this.canvas.width / cellSize)

    ctx.strokeStyle = "rgba(0, 0, 0, 0.2)"
    ctx.lineWidth = 0.8

    // Draw X pattern in each cell
    for (let y = 0; y < gridSize; y++) {
      for (let x = 0; x < gridSize; x++) {
        const px = x * cellSize
        const py = y * cellSize

        // Draw X
        ctx.beginPath()
        ctx.moveTo(px + spacing, py + spacing)
        ctx.lineTo(px + cellSize - spacing, py + cellSize - spacing)
        ctx.stroke()

        ctx.beginPath()
        ctx.moveTo(px + cellSize - spacing, py + spacing)
        ctx.lineTo(px + spacing, py + cellSize - spacing)
        ctx.stroke()
      }
    }

    return tex
  }

  /**
   * Apply vignette effect for depth
   */
  private applyVignette(): void {
    const gradient = this.ctx.createRadialGradient(
      this.canvas.width / 2,
      this.canvas.height / 2,
      0,
      this.canvas.width / 2,
      this.canvas.height / 2,
      this.canvas.width / 1.5
    )

    gradient.addColorStop(0, "rgba(0, 0, 0, 0)")
    gradient.addColorStop(1, "rgba(0, 0, 0, 0.12)")

    this.ctx.fillStyle = gradient
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height)
  }

  /**
   * Get the canvas element
   */
  getCanvas(): HTMLCanvasElement {
    return this.canvas
  }
}

/**
 * Helper function to render a stitch pattern
 */
export async function renderStitchPattern(
  grid: CellGrid,
  colors: string[],
  fabricSettings: FabricSettings,
  canvasSize: number = 480
): Promise<HTMLCanvasElement> {
  const renderer = new StitchRenderer(canvasSize, canvasSize)
  return renderer.render(grid, colors, fabricSettings)
}
