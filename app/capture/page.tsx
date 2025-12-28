"use client"

import type React from "react"

import { useRef } from "react"
import Link from "next/link"
import { ArrowLeft, Camera, Info } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { useSessionStore } from "@/lib/store/useSessionStore"

export default function CapturePage() {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const photoDataURL = useSessionStore((state) => state.photoDataURL)
  const setPhoto = useSessionStore((state) => state.setPhoto)
  const clearPhoto = useSessionStore((state) => state.clearPhoto)

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = (e) => {
        const dataURL = e.target?.result as string
        // Save both blob and dataURL to store
        setPhoto(file, dataURL)
      }
      reader.readAsDataURL(file)
    }
  }

  const handleRetake = () => {
    clearPhoto()
    if (fileInputRef.current) {
      fileInputRef.current.value = ""
    }
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="px-4 py-4 border-b border-border flex items-center gap-3">
        <Link href="/">
          <Button variant="ghost" size="icon" className="rounded-full">
            <ArrowLeft className="w-5 h-5" />
          </Button>
        </Link>
        <h1 className="text-lg font-serif font-semibold text-foreground">Capture Your Yarn</h1>
      </header>

      {/* Main Content */}
      <main className="flex-1 px-6 py-6 space-y-6">
        {/* Tips Card */}
        <Card className="p-4 bg-muted/50 border-muted">
          <div className="flex gap-3">
            <Info className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <h3 className="font-semibold text-sm text-foreground mb-1">Tips for best results</h3>
              <ul className="text-sm text-muted-foreground space-y-1 leading-relaxed">
                <li>• Use natural lighting when possible</li>
                <li>• Avoid harsh shadows and reflections</li>
                <li>• Include multiple yarn skeins for variety</li>
              </ul>
            </div>
          </div>
        </Card>

        {/* Image Preview or Upload Area */}
        {!photoDataURL ? (
          <div className="flex-1 flex flex-col items-center justify-center py-12">
            <div className="w-full max-w-md space-y-4">
              <div
                className="w-full aspect-square rounded-2xl border-2 border-dashed border-border bg-muted/30 flex flex-col items-center justify-center gap-4 cursor-pointer hover:bg-muted/50 transition-colors"
                onClick={() => fileInputRef.current?.click()}
              >
                <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
                  <Camera className="w-8 h-8 text-primary" />
                </div>
                <div className="text-center px-6">
                  <p className="font-semibold text-foreground mb-1">Take or upload a photo</p>
                  <p className="text-sm text-muted-foreground">Tap to open your camera or photo library</p>
                </div>
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                capture="environment"
                className="hidden"
                onChange={handleFileChange}
              />
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="w-full aspect-square rounded-2xl overflow-hidden bg-muted">
              <img src={photoDataURL} alt="Captured yarn" className="w-full h-full object-cover" />
            </div>

            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={handleRetake}
                className="flex-1 h-12"
              >
                Retake
              </Button>
              <Link href="/colors" className="flex-1">
                <Button className="w-full h-12">Extract Colors</Button>
              </Link>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
