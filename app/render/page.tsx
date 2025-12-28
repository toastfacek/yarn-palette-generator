"use client"

import { useState, useRef, useEffect } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { ArrowLeft, Download, Share2, ZoomIn, ZoomOut, Home, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useToast } from "@/hooks/use-toast"
import { useSessionStore } from "@/lib/store/useSessionStore"
import { StitchRenderer } from "@/lib/canvas/renderer"
import { exportToPNG, shareImage, isShareSupported } from "@/lib/export/exporter"

export default function RenderPage() {
  const router = useRouter()
  const { toast } = useToast()
  const canvasContainerRef = useRef<HTMLDivElement>(null)
  const [isRendering, setIsRendering] = useState(false)
  const [isExporting, setIsExporting] = useState(false)
  const [renderedCanvas, setRenderedCanvas] = useState<HTMLCanvasElement | null>(null)

  const palettes = useSessionStore((state) => state.palettes)
  const selectedPaletteId = useSessionStore((state) => state.selectedPaletteId)
  const selectedTemplate = useSessionStore((state) => state.selectedTemplate)
  const fabricSettings = useSessionStore((state) => state.fabricSettings)
  const zoom = useSessionStore((state) => state.zoom)
  const setZoom = useSessionStore((state) => state.setZoom)

  const selectedPalette = palettes.find((p) => p.id === selectedPaletteId)

  // Redirect if required data is missing
  useEffect(() => {
    if (!selectedPalette || !selectedTemplate) {
      router.push("/pattern")
    }
  }, [selectedPalette, selectedTemplate, router])

  // Render canvas on mount
  useEffect(() => {
    if (!selectedPalette || !selectedTemplate || renderedCanvas) return

    const renderPattern = async () => {
      setIsRendering(true)
      try {
        // Generate grid from template
        const grid = selectedTemplate.generator(
          selectedTemplate.gridSize,
          selectedPalette.colors.length
        )

        // Render to canvas
        const renderer = new StitchRenderer(480, 480)
        const canvas = await renderer.render(
          grid,
          selectedPalette.colors,
          fabricSettings
        )

        setRenderedCanvas(canvas)

        // Add canvas to DOM
        if (canvasContainerRef.current) {
          canvasContainerRef.current.innerHTML = ""
          canvasContainerRef.current.appendChild(canvas)
        }
      } catch (error) {
        console.error("Failed to render pattern:", error)
        toast({
          title: "Rendering Failed",
          description: "Failed to generate stitch preview. Please try again.",
          variant: "destructive",
        })
      } finally {
        setIsRendering(false)
      }
    }

    renderPattern()
  }, [selectedPalette, selectedTemplate, fabricSettings, renderedCanvas, toast])

  const handleZoomIn = () => setZoom(Math.min(zoom + 0.25, 3))
  const handleZoomOut = () => setZoom(Math.max(zoom - 0.25, 0.5))

  const handleExport = async () => {
    if (!renderedCanvas) return

    setIsExporting(true)
    try {
      const blob = await exportToPNG(renderedCanvas, "high")
      const result = await shareImage(blob, "yarn-palette-preview.png")

      if (result.success) {
        toast({
          title: result.method === "share" ? "Shared!" : "Downloaded!",
          description:
            result.method === "share"
              ? "Pattern shared successfully"
              : "Pattern saved to your device",
        })
      } else {
        throw new Error(result.error || "Export failed")
      }
    } catch (error) {
      toast({
        title: "Export Failed",
        description: error instanceof Error ? error.message : "Failed to export pattern",
        variant: "destructive",
      })
    } finally {
      setIsExporting(false)
    }
  }

  const handleShare = async () => {
    if (!renderedCanvas) return

    setIsExporting(true)
    try {
      const blob = await exportToPNG(renderedCanvas, "high")
      const result = await shareImage(blob, "yarn-palette-preview.png")

      if (result.success) {
        toast({
          title: "Shared!",
          description: "Pattern shared successfully",
        })
      }
    } catch (error) {
      toast({
        title: "Share Failed",
        description: "Failed to share pattern",
        variant: "destructive",
      })
    } finally {
      setIsExporting(false)
    }
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="px-4 py-4 border-b border-border flex items-center gap-3">
        <Link href="/pattern">
          <Button variant="ghost" size="icon" className="rounded-full">
            <ArrowLeft className="w-5 h-5" />
          </Button>
        </Link>
        <h1 className="text-lg font-serif font-semibold text-foreground flex-1">Stitch Preview</h1>
        <div className="flex gap-2">
          {isShareSupported() && (
            <Button
              variant="ghost"
              size="icon"
              className="rounded-full"
              onClick={handleShare}
              disabled={isExporting || isRendering}
            >
              {isExporting ? <Loader2 className="w-5 h-5 animate-spin" /> : <Share2 className="w-5 h-5" />}
            </Button>
          )}
          <Button
            variant="ghost"
            size="icon"
            className="rounded-full"
            onClick={handleExport}
            disabled={isExporting || isRendering}
          >
            {isExporting ? <Loader2 className="w-5 h-5 animate-spin" /> : <Download className="w-5 h-5" />}
          </Button>
        </div>
      </header>

      {/* Canvas Area */}
      <main className="flex-1 relative overflow-hidden bg-muted/30">
        {isRendering ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <Loader2 className="w-12 h-12 text-primary animate-spin mb-4" />
            <p className="text-sm text-muted-foreground">Rendering your pattern...</p>
          </div>
        ) : (
          <div className="absolute inset-0 flex items-center justify-center p-6">
            <div
              ref={canvasContainerRef}
              style={{
                transform: `scale(${zoom})`,
                transition: "transform 0.2s ease-out",
              }}
              className="rounded-xl shadow-2xl overflow-hidden"
            />
          </div>
        )}

        {/* Zoom Controls */}
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-2 bg-card border border-border rounded-full px-2 py-2 shadow-lg">
          <Button variant="ghost" size="icon" onClick={handleZoomOut} className="rounded-full h-10 w-10">
            <ZoomOut className="w-5 h-5" />
          </Button>
          <div className="px-3 text-sm font-medium text-foreground min-w-[4rem] text-center">
            {Math.round(zoom * 100)}%
          </div>
          <Button variant="ghost" size="icon" onClick={handleZoomIn} className="rounded-full h-10 w-10">
            <ZoomIn className="w-5 h-5" />
          </Button>
        </div>
      </main>

      {/* Actions */}
      <div className="border-t border-border bg-card">
        <div className="px-6 py-4 space-y-3">
          <Button
            size="lg"
            className="w-full h-14 text-base rounded-xl"
            onClick={handleExport}
            disabled={isExporting || isRendering}
          >
            {isExporting ? (
              <>
                <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                Exporting...
              </>
            ) : (
              <>
                <Download className="w-5 h-5 mr-2" />
                Save Preview
              </>
            )}
          </Button>
          <Link href="/">
            <Button variant="outline" size="lg" className="w-full h-12 text-base rounded-xl bg-transparent">
              <Home className="w-5 h-5 mr-2" />
              Start New Project
            </Button>
          </Link>
        </div>
      </div>
    </div>
  )
}
