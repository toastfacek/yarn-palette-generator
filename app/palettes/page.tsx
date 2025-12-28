"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { ArrowLeft, Check, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { useSessionStore } from "@/lib/store/useSessionStore"

export default function PalettesPage() {
  const router = useRouter()
  const swatches = useSessionStore((state) => state.swatches)
  const palettes = useSessionStore((state) => state.palettes)
  const isGenerating = useSessionStore((state) => state.isGenerating)
  const selectedPaletteId = useSessionStore((state) => state.selectedPaletteId)
  const generatePalettes = useSessionStore((state) => state.generatePalettes)
  const selectPalette = useSessionStore((state) => state.selectPalette)

  // Generate palettes on mount if we have swatches but no palettes
  useEffect(() => {
    if (swatches.length === 0) {
      router.push("/colors")
      return
    }

    if (palettes.length === 0 && !isGenerating) {
      generatePalettes()
    }
  }, [swatches.length, palettes.length, isGenerating, generatePalettes, router])

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="px-4 py-4 border-b border-border flex items-center gap-3">
        <Link href="/colors">
          <Button variant="ghost" size="icon" className="rounded-full">
            <ArrowLeft className="w-5 h-5" />
          </Button>
        </Link>
        <h1 className="text-lg font-serif font-semibold text-foreground flex-1">Choose a Palette</h1>
      </header>

      {/* Main Content */}
      <main className="flex-1 px-6 py-6 space-y-6">
        {/* Loading State */}
        {isGenerating && (
          <div className="flex flex-col items-center justify-center py-12 space-y-4">
            <Loader2 className="w-12 h-12 text-primary animate-spin" />
            <div className="text-center">
              <p className="font-semibold text-foreground">Generating palettes...</p>
              <p className="text-sm text-muted-foreground">Finding harmonious color combinations</p>
            </div>
          </div>
        )}

        {/* Palettes Display */}
        {!isGenerating && palettes.length > 0 && (
          <>
            {/* Info */}
            <div className="text-center">
              <p className="text-sm text-muted-foreground leading-relaxed">
                Select a harmonious color combination to preview in stitch patterns
              </p>
            </div>

            {/* Palettes Grid */}
            <div className="space-y-4">
              {palettes.map((palette) => (
                <Card
                  key={palette.id}
                  className={`p-4 cursor-pointer transition-all ${
                    selectedPaletteId === palette.id ? "ring-2 ring-primary bg-primary/5" : "hover:bg-muted/50"
                  }`}
                  onClick={() => selectPalette(palette.id)}
                >
                  <div className="flex items-start gap-3">
                    {/* Color Swatches */}
                    <div className="flex gap-1.5 flex-1">
                      {palette.colors.map((color, idx) => (
                        <div
                          key={idx}
                          className="h-12 rounded-lg flex-1 border border-border"
                          style={{ backgroundColor: color }}
                        />
                      ))}
                    </div>

                    {/* Check Icon */}
                    {selectedPaletteId === palette.id && (
                      <div className="w-6 h-6 rounded-full bg-primary flex items-center justify-center shrink-0">
                        <Check className="w-4 h-4 text-primary-foreground" />
                      </div>
                    )}
                  </div>

                  {/* Palette Name and Tags */}
                  <div className="mt-3 space-y-2">
                    <h3 className="font-serif font-semibold text-foreground">{palette.name}</h3>
                    <div className="flex flex-wrap gap-1.5">
                      {palette.tags.map((tag) => (
                        <Badge key={tag} variant="secondary" className="text-xs rounded-full">
                          {tag}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </Card>
              ))}
            </div>

            {/* Continue Button */}
            <div className="pt-4">
              <Link href="/pattern">
                <Button size="lg" className="w-full h-14 text-base rounded-xl" disabled={!selectedPaletteId}>
                  Choose Stitch Pattern
                </Button>
              </Link>
            </div>
          </>
        )}

        {/* Empty State */}
        {!isGenerating && palettes.length === 0 && (
          <div className="text-center py-12">
            <p className="text-muted-foreground mb-4">No palettes generated</p>
            <Button onClick={() => generatePalettes()}>Generate Palettes</Button>
          </div>
        )}
      </main>
    </div>
  )
}
