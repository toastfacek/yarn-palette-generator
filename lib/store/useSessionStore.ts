import { create } from "zustand"
import { persist } from "zustand/middleware"
import type { SessionStore, ColorSwatch, Template } from "@/lib/types"
import { generatePalettesFromSwatches } from "@/lib/palette/paletteGenerator"

// Default fabric settings
const DEFAULT_FABRIC_SETTINGS = {
  backgroundColor: "#f6f0e6",
  weave: "tight" as const,
}

export const useSessionStore = create<SessionStore>()(
  persist(
    (set, get) => ({
      // Initial state
      photoBlob: null,
      photoDataURL: null,
      swatches: [],
      isExtracting: false,
      extractionError: null,
      palettes: [],
      selectedPaletteId: null,
      isGenerating: false,
      selectedTemplate: null,
      fabricSettings: DEFAULT_FABRIC_SETTINGS,
      renderedCanvas: null,
      zoom: 1,
      pan: { x: 0, y: 0 },

      // Photo actions
      setPhoto: (blob, dataURL) => {
        set({
          photoBlob: blob,
          photoDataURL: dataURL,
          // Clear downstream state when new photo is uploaded
          swatches: [],
          palettes: [],
          selectedPaletteId: null,
          selectedTemplate: null,
          renderedCanvas: null,
        })
      },

      clearPhoto: () => {
        set({
          photoBlob: null,
          photoDataURL: null,
          swatches: [],
          palettes: [],
          selectedPaletteId: null,
          extractionError: null,
        })
      },

      // Color extraction actions
      extractColors: async () => {
        const { photoDataURL } = get()
        if (!photoDataURL) {
          set({ extractionError: "No photo to extract colors from" })
          return
        }

        set({ isExtracting: true, extractionError: null })

        try {
          // Create and communicate with worker
          const worker = new Worker(
            new URL("@/lib/workers/colorExtractor.worker.ts", import.meta.url),
            { type: "module" }
          )

          const swatches = await new Promise<ColorSwatch[]>(
            (resolve, reject) => {
              worker.onmessage = (e) => {
                if (e.data.type === "EXTRACT_COLORS_RESULT") {
                  resolve(e.data.swatches)
                  worker.terminate()
                } else if (e.data.type === "EXTRACT_COLORS_ERROR") {
                  reject(new Error(e.data.error))
                  worker.terminate()
                }
              }

              worker.onerror = (error) => {
                reject(error)
                worker.terminate()
              }

              worker.postMessage({
                type: "EXTRACT_COLORS",
                dataURL: photoDataURL,
                colorCount: 12,
                quality: 5,
              })
            }
          )

          set({ swatches, isExtracting: false })
        } catch (error) {
          const errorMessage =
            error instanceof Error ? error.message : "Failed to extract colors"
          set({ extractionError: errorMessage, isExtracting: false })
        }
      },

      setSwatches: (swatches) => {
        set({ swatches })
      },

      removeSwatchById: (id) => {
        set((state) => ({
          swatches: state.swatches.filter((s) => s.id !== id),
        }))
      },

      reExtractColors: async (colorCount = 12) => {
        const { photoDataURL } = get()
        if (!photoDataURL) return

        set({ isExtracting: true, extractionError: null })

        try {
          const worker = new Worker(
            new URL("@/lib/workers/colorExtractor.worker.ts", import.meta.url),
            { type: "module" }
          )

          const swatches = await new Promise<ColorSwatch[]>(
            (resolve, reject) => {
              worker.onmessage = (e) => {
                if (e.data.type === "EXTRACT_COLORS_RESULT") {
                  resolve(e.data.swatches)
                  worker.terminate()
                } else if (e.data.type === "EXTRACT_COLORS_ERROR") {
                  reject(new Error(e.data.error))
                  worker.terminate()
                }
              }

              worker.onerror = (error) => {
                reject(error)
                worker.terminate()
              }

              worker.postMessage({
                type: "EXTRACT_COLORS",
                dataURL: photoDataURL,
                colorCount,
                quality: 5,
              })
            }
          )

          set({ swatches, isExtracting: false })
        } catch (error) {
          const errorMessage =
            error instanceof Error ? error.message : "Failed to extract colors"
          set({ extractionError: errorMessage, isExtracting: false })
        }
      },

      // Palette actions
      generatePalettes: () => {
        const { swatches } = get()
        if (swatches.length === 0) return

        set({ isGenerating: true })

        try {
          const palettes = generatePalettesFromSwatches(swatches)
          set({ palettes, isGenerating: false })
        } catch (error) {
          console.error("Failed to generate palettes:", error)
          set({ isGenerating: false })
        }
      },

      selectPalette: (paletteId) => {
        set({ selectedPaletteId: paletteId })
      },

      // Template actions
      setTemplate: (template: Template) => {
        set({ selectedTemplate: template })
      },

      updateFabricSettings: (settings) => {
        set((state) => ({
          fabricSettings: { ...state.fabricSettings, ...settings },
        }))
      },

      // Canvas actions
      setRenderedCanvas: (canvas) => {
        set({ renderedCanvas: canvas })
      },

      setZoom: (zoom) => {
        set({ zoom })
      },

      setPan: (pan) => {
        set({ pan })
      },

      // Session actions
      clearSession: () => {
        set({
          photoBlob: null,
          photoDataURL: null,
          swatches: [],
          palettes: [],
          selectedPaletteId: null,
          selectedTemplate: null,
          fabricSettings: DEFAULT_FABRIC_SETTINGS,
          renderedCanvas: null,
          zoom: 1,
          pan: { x: 0, y: 0 },
          isExtracting: false,
          extractionError: null,
          isGenerating: false,
        })
      },
    }),
    {
      name: "yarn-palette-session",
      // Exclude blobs and canvas from persistence (too large / not serializable)
      partialize: (state) => ({
        photoDataURL: state.photoDataURL,
        swatches: state.swatches,
        palettes: state.palettes,
        selectedPaletteId: state.selectedPaletteId,
        fabricSettings: state.fabricSettings,
        zoom: state.zoom,
        pan: state.pan,
      }),
    }
  )
)
