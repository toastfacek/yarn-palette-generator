import type { ExportResult } from "@/lib/types"

/**
 * Export canvas as PNG blob
 * @param canvas The canvas to export
 * @param quality Export quality: 'preview' (1x) or 'high' (2x resolution)
 */
export async function exportToPNG(
  canvas: HTMLCanvasElement,
  quality: "preview" | "high" = "high"
): Promise<Blob> {
  let exportCanvas = canvas

  if (quality === "high") {
    // Render at 2x resolution for export
    exportCanvas = await renderHighRes(canvas, 2)
  }

  return new Promise((resolve, reject) => {
    exportCanvas.toBlob(
      (blob) => {
        if (blob) {
          resolve(blob)
        } else {
          reject(new Error("Failed to generate PNG"))
        }
      },
      "image/png",
      1.0
    )
  })
}

/**
 * Render canvas at higher resolution
 */
async function renderHighRes(
  originalCanvas: HTMLCanvasElement,
  scale: number
): Promise<HTMLCanvasElement> {
  const highResCanvas = document.createElement("canvas")
  highResCanvas.width = originalCanvas.width * scale
  highResCanvas.height = originalCanvas.height * scale

  const ctx = highResCanvas.getContext("2d")!
  ctx.imageSmoothingEnabled = false
  ctx.scale(scale, scale)
  ctx.drawImage(originalCanvas, 0, 0)

  return highResCanvas
}

/**
 * Share or download image using Web Share API with fallback
 * @param blob Image blob to share/download
 * @param filename Filename for the export
 */
export async function shareImage(
  blob: Blob,
  filename: string = "yarn-palette.png"
): Promise<ExportResult> {
  // Check if Web Share API is available and supports files
  if (navigator.share && navigator.canShare) {
    const file = new File([blob], filename, { type: "image/png" })

    const shareData = {
      files: [file],
      title: "My Yarn Palette",
      text: "Check out my stitch pattern preview!",
    }

    // Check if we can share this data
    if (navigator.canShare(shareData)) {
      try {
        await navigator.share(shareData)
        return {
          success: true,
          method: "share",
        }
      } catch (err) {
        // User cancelled or error
        if (err instanceof Error && err.name === "AbortError") {
          // User cancelled, treat as success
          return {
            success: true,
            method: "share",
          }
        }
        console.error("Share failed:", err)
        // Fall through to download
      }
    }
  }

  // Fallback to download
  return downloadImage(blob, filename)
}

/**
 * Download image file
 */
function downloadImage(blob: Blob, filename: string): ExportResult {
  try {
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = filename
    a.click()
    URL.revokeObjectURL(url)

    return {
      success: true,
      method: "download",
    }
  } catch (error) {
    return {
      success: false,
      method: "download",
      error: error instanceof Error ? error.message : "Failed to download",
    }
  }
}

/**
 * Check if Web Share API is available
 */
export function isShareSupported(): boolean {
  return typeof navigator !== "undefined" && !!navigator.share
}
