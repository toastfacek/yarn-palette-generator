"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { ArrowLeft, Trash2, RefreshCw, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { useSessionStore } from "@/lib/store/useSessionStore"

export default function ColorsPage() {
  const router = useRouter()
  const photoDataURL = useSessionStore((state) => state.photoDataURL)
  const swatches = useSessionStore((state) => state.swatches)
  const isExtracting = useSessionStore((state) => state.isExtracting)
  const extractionError = useSessionStore((state) => state.extractionError)
  const extractColors = useSessionStore((state) => state.extractColors)
  const removeSwatchById = useSessionStore((state) => state.removeSwatchById)
  const reExtractColors = useSessionStore((state) => state.reExtractColors)

  // Extract colors on mount if we have a photo but no swatches
  useEffect(() => {
    if (!photoDataURL) {
      router.push("/capture")
      return
    }

    if (swatches.length === 0 && !isExtracting && !extractionError) {
      extractColors()
    }
  }, [photoDataURL, swatches.length, isExtracting, extractionError, extractColors, router])

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="px-4 py-4 border-b border-border flex items-center gap-3">
        <Link href="/capture">
          <Button variant="ghost" size="icon" className="rounded-full">
            <ArrowLeft className="w-5 h-5" />
          </Button>
        </Link>
        <h1 className="text-lg font-serif font-semibold text-foreground flex-1">Review Colors</h1>
        <Button
          variant="ghost"
          size="sm"
          className="gap-2"
          onClick={() => reExtractColors()}
          disabled={isExtracting}
        >
          <RefreshCw className={`w-4 h-4 ${isExtracting ? 'animate-spin' : ''}`} />
          Re-extract
        </Button>
      </header>

      {/* Main Content */}
      <main className="flex-1 px-6 py-6 space-y-6">
        {/* Loading State */}
        {isExtracting && (
          <div className="flex flex-col items-center justify-center py-12 space-y-4">
            <Loader2 className="w-12 h-12 text-primary animate-spin" />
            <div className="text-center">
              <p className="font-semibold text-foreground">Extracting colors...</p>
              <p className="text-sm text-muted-foreground">This may take a few seconds</p>
            </div>
          </div>
        )}

        {/* Error State */}
        {extractionError && !isExtracting && (
          <div className="text-center py-12">
            <p className="text-destructive mb-4">{extractionError}</p>
            <Button onClick={() => extractColors()}>Try Again</Button>
          </div>
        )}

        {/* Colors Display */}
        {!isExtracting && !extractionError && swatches.length > 0 && (
          <>
            {/* Info */}
            <div className="text-center space-y-2">
              <p className="text-sm text-muted-foreground leading-relaxed">
                We found <span className="font-semibold text-foreground">{swatches.length} colors</span> in your yarn photo.
                Remove any you don't want to use.
              </p>
            </div>

            {/* Color Grid */}
            <div className="grid grid-cols-3 gap-3">
              {swatches.map((swatch) => (
                <Card
                  key={swatch.id}
                  className="relative aspect-square rounded-xl overflow-hidden group"
                  style={{ backgroundColor: swatch.hex }}
                >
                  <button
                    onClick={() => removeSwatchById(swatch.id)}
                    className="absolute top-2 right-2 w-7 h-7 rounded-full bg-background/90 backdrop-blur-sm flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <Trash2 className="w-4 h-4 text-destructive" />
                  </button>
                  <div className="absolute bottom-2 left-2 right-2">
                    <div className="text-xs font-mono font-medium bg-background/90 backdrop-blur-sm px-2 py-1 rounded text-foreground text-center">
                      {swatch.hex}
                    </div>
                  </div>
                </Card>
              ))}
            </div>

            {/* Actions */}
            <div className="pt-4">
              <Link href="/palettes">
                <Button size="lg" className="w-full h-14 text-base rounded-xl">
                  Generate Palettes
                </Button>
              </Link>
            </div>
          </>
        )}
      </main>
    </div>
  )
}
