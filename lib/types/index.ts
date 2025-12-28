// Core type definitions for the Yarn Palette Generator

export interface ColorSwatch {
  id: string
  hex: string
  rgb: [number, number, number]
  hsl: [number, number, number]
  population?: number
  label?: string
}

export interface ColorPalette {
  id: string
  name: string
  colors: string[] // hex values
  colorIds: string[] // references to swatches
  tags: string[]
  score: number
}

export type TemplateId =
  | "crosscheck"
  | "floral"
  | "chevron"
  | "geometric"
  | "diamond"

export type CellGrid = number[][] // 2D array where values are color indices

export type TemplateGenerator = (
  gridSize: number,
  paletteSize: number
) => CellGrid

export interface Template {
  id: TemplateId
  name: string
  description: string
  preview: string
  gridSize: number
  generator: TemplateGenerator
  minColors: number
  maxColors: number
}

export interface FabricSettings {
  backgroundColor: string
  weave: "tight" | "loose"
}

export interface SessionState {
  // Photo capture
  photoBlob: Blob | null
  photoDataURL: string | null

  // Color extraction
  swatches: ColorSwatch[]
  isExtracting: boolean
  extractionError: string | null

  // Palette generation
  palettes: ColorPalette[]
  selectedPaletteId: string | null
  isGenerating: boolean

  // Template selection
  selectedTemplate: Template | null
  fabricSettings: FabricSettings

  // Canvas rendering
  renderedCanvas: HTMLCanvasElement | null
  zoom: number
  pan: { x: number; y: number }
}

// Store actions interface
export interface SessionActions {
  // Photo actions
  setPhoto: (blob: Blob, dataURL: string) => void
  clearPhoto: () => void

  // Color extraction actions
  extractColors: () => Promise<void>
  setSwatches: (swatches: ColorSwatch[]) => void
  removeSwatchById: (id: string) => void
  reExtractColors: (colorCount?: number) => Promise<void>

  // Palette actions
  generatePalettes: () => void
  selectPalette: (paletteId: string) => void

  // Template actions
  setTemplate: (template: Template) => void
  updateFabricSettings: (settings: Partial<FabricSettings>) => void

  // Canvas actions
  setRenderedCanvas: (canvas: HTMLCanvasElement) => void
  setZoom: (zoom: number) => void
  setPan: (pan: { x: number; y: number }) => void

  // Session actions
  clearSession: () => void
}

// Combined store type
export type SessionStore = SessionState & SessionActions

// Worker message types
export interface ExtractColorsMessage {
  type: "EXTRACT_COLORS"
  dataURL: string
  colorCount: number
  quality?: number
}

export interface ExtractColorsResultMessage {
  type: "EXTRACT_COLORS_RESULT"
  swatches: ColorSwatch[]
}

export interface ExtractColorsErrorMessage {
  type: "EXTRACT_COLORS_ERROR"
  error: string
}

export type WorkerMessage =
  | ExtractColorsMessage
  | ExtractColorsResultMessage
  | ExtractColorsErrorMessage

// Export result types
export interface ExportResult {
  success: boolean
  method: "share" | "download"
  error?: string
}
