"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { ArrowLeft, Check } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { useSessionStore } from "@/lib/store/useSessionStore"
import { getAllTemplates } from "@/lib/templates/registry"

const FABRIC_COLORS = [
  { name: "Natural", hex: "#F6F0E6" },
  { name: "Ivory", hex: "#FFFFF0" },
  { name: "Oatmeal", hex: "#E8DCC6" },
  { name: "Stone", hex: "#D4C8BE" },
  { name: "Charcoal", hex: "#4A4A4A" },
]

export default function PatternPage() {
  const router = useRouter()
  const selectedPaletteId = useSessionStore((state) => state.selectedPaletteId)
  const selectedTemplate = useSessionStore((state) => state.selectedTemplate)
  const fabricSettings = useSessionStore((state) => state.fabricSettings)
  const setTemplate = useSessionStore((state) => state.setTemplate)
  const updateFabricSettings = useSessionStore((state) => state.updateFabricSettings)

  const templates = getAllTemplates()

  // Redirect if no palette selected
  useEffect(() => {
    if (!selectedPaletteId) {
      router.push("/palettes")
    }
  }, [selectedPaletteId, router])

  const handleTemplateSelect = (templateId: string) => {
    const template = templates.find((t) => t.id === templateId)
    if (template) {
      setTemplate(template)
    }
  }

  const handleFabricColorChange = (color: string) => {
    updateFabricSettings({ backgroundColor: color })
  }

  const handleWeaveChange = (weave: "tight" | "loose") => {
    updateFabricSettings({ weave })
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="px-4 py-4 border-b border-border flex items-center gap-3">
        <Link href="/palettes">
          <Button variant="ghost" size="icon" className="rounded-full">
            <ArrowLeft className="w-5 h-5" />
          </Button>
        </Link>
        <h1 className="text-lg font-serif font-semibold text-foreground flex-1">Stitch Pattern</h1>
      </header>

      {/* Main Content */}
      <main className="flex-1 px-6 py-6 space-y-8">
        {/* Template Selection */}
        <section className="space-y-4">
          <h2 className="font-serif font-semibold text-foreground">Choose a Template</h2>
          <div className="grid grid-cols-2 gap-3">
            {templates.map((template) => (
              <Card
                key={template.id}
                className={`p-3 cursor-pointer transition-all ${
                  selectedTemplate?.id === template.id ? "ring-2 ring-primary" : "hover:bg-muted/50"
                }`}
                onClick={() => handleTemplateSelect(template.id)}
              >
                <div className="aspect-square rounded-lg bg-muted mb-2 overflow-hidden">
                  <img
                    src={template.preview || "/placeholder.svg"}
                    alt={template.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold text-sm text-foreground">{template.name}</h3>
                    {selectedTemplate?.id === template.id && (
                      <div className="w-5 h-5 rounded-full bg-primary flex items-center justify-center">
                        <Check className="w-3 h-3 text-primary-foreground" />
                      </div>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground leading-relaxed">{template.description}</p>
                </div>
              </Card>
            ))}
          </div>
        </section>

        {/* Fabric Settings */}
        <section className="space-y-4">
          <h2 className="font-serif font-semibold text-foreground">Fabric Settings</h2>

          {/* Fabric Color */}
          <div className="space-y-2">
            <Label className="text-sm font-medium">Background Color</Label>
            <div className="flex gap-2">
              {FABRIC_COLORS.map((color) => (
                <button
                  key={color.hex}
                  className={`w-12 h-12 rounded-lg border-2 transition-all ${
                    fabricSettings.backgroundColor === color.hex ? "border-primary scale-110" : "border-border hover:scale-105"
                  }`}
                  style={{ backgroundColor: color.hex }}
                  onClick={() => handleFabricColorChange(color.hex)}
                  title={color.name}
                />
              ))}
            </div>
          </div>

          {/* Weave */}
          <div className="space-y-2">
            <Label className="text-sm font-medium">Weave Style</Label>
            <div className="flex gap-3">
              <Button
                variant={fabricSettings.weave === "tight" ? "default" : "outline"}
                onClick={() => handleWeaveChange("tight")}
                className="flex-1 h-12"
              >
                Tight
              </Button>
              <Button
                variant={fabricSettings.weave === "loose" ? "default" : "outline"}
                onClick={() => handleWeaveChange("loose")}
                className="flex-1 h-12"
              >
                Loose
              </Button>
            </div>
          </div>
        </section>

        {/* Preview Button */}
        <div className="pt-4">
          <Link href="/render">
            <Button size="lg" className="w-full h-14 text-base rounded-xl" disabled={!selectedTemplate}>
              Generate Preview
            </Button>
          </Link>
        </div>
      </main>
    </div>
  )
}
