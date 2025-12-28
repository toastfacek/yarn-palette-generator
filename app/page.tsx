import Link from "next/link"
import { Camera, Sparkles, Palette, Grid3x3 } from "lucide-react"
import { Button } from "@/components/ui/button"

export default function HomePage() {
  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="px-6 py-4 border-b border-border">
        <h1 className="text-xl font-serif font-semibold text-foreground">Yarn Palette</h1>
      </header>

      {/* Hero Section */}
      <main className="flex-1 flex flex-col items-center justify-center px-6 py-12">
        <div className="max-w-md w-full space-y-8 text-center">
          {/* Icon */}
          <div className="flex justify-center">
            <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center">
              <Palette className="w-10 h-10 text-primary" />
            </div>
          </div>

          {/* Heading */}
          <div className="space-y-3">
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground text-balance leading-tight">
              Find your perfect yarn colors
            </h2>
            <p className="text-lg text-muted-foreground text-pretty leading-relaxed">
              Capture your yarn stash, get inspired by color combinations, and preview them in beautiful stitch patterns
            </p>
          </div>

          {/* CTA Button */}
          <div className="pt-4">
            <Link href="/capture">
              <Button size="lg" className="w-full max-w-xs h-14 text-base font-medium rounded-xl">
                <Camera className="w-5 h-5 mr-2" />
                Start Creating
              </Button>
            </Link>
          </div>

          {/* Features */}
          <div className="pt-12 grid grid-cols-1 gap-6">
            <div className="flex items-start gap-4 text-left">
              <div className="w-10 h-10 rounded-lg bg-secondary flex items-center justify-center flex-shrink-0">
                <Camera className="w-5 h-5 text-secondary-foreground" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-foreground mb-1">Capture your yarn</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Take a photo of your yarn collection and extract colors instantly
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4 text-left">
              <div className="w-10 h-10 rounded-lg bg-secondary flex items-center justify-center flex-shrink-0">
                <Sparkles className="w-5 h-5 text-secondary-foreground" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-foreground mb-1">Get palette suggestions</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Discover harmonious color combinations with tags like analogous and complementary
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4 text-left">
              <div className="w-10 h-10 rounded-lg bg-secondary flex items-center justify-center flex-shrink-0">
                <Grid3x3 className="w-5 h-5 text-secondary-foreground" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-foreground mb-1">Preview in stitches</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  See how your colors look together in real stitch patterns before you start
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="px-6 py-6 text-center text-sm text-muted-foreground border-t border-border">
        <p>Made with love for crafters</p>
      </footer>
    </div>
  )
}
