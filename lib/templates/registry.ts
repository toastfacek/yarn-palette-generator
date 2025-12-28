import type { Template } from "@/lib/types"
import {
  crossCheckPattern,
  chevronPattern,
  diamondPattern,
  geometricPattern,
  floralPattern,
} from "./generators"

/**
 * Registry of all available stitch templates
 */
export const TEMPLATES: Template[] = [
  {
    id: "crosscheck",
    name: "Cross Check",
    description: "Classic grid pattern with small cross stitches",
    preview: "/cross-stitch-pattern-grid.jpg",
    gridSize: 60,
    generator: crossCheckPattern,
    minColors: 2,
    maxColors: 2,
  },
  {
    id: "chevron",
    name: "Chevron Waves",
    description: "Zigzag diagonal bands creating a chevron effect",
    preview: "/chevron-pattern.jpg",
    gridSize: 60,
    generator: chevronPattern,
    minColors: 2,
    maxColors: 5,
  },
  {
    id: "diamond",
    name: "Diamond Tile",
    description: "Tessellated diamonds with layered centers",
    preview: "/diamond-geometric-pattern.jpg",
    gridSize: 60,
    generator: diamondPattern,
    minColors: 2,
    maxColors: 3,
  },
  {
    id: "geometric",
    name: "Geometric Bands",
    description: "Intersecting horizontal and vertical stripes",
    preview: "/geometric-grid.jpg",
    gridSize: 60,
    generator: geometricPattern,
    minColors: 2,
    maxColors: 3,
  },
  {
    id: "floral",
    name: "Floral Sampler",
    description: "Delicate flowers and leaves in an organic arrangement",
    preview: "/floral-embroidery-sampler.jpg",
    gridSize: 60,
    generator: floralPattern,
    minColors: 2,
    maxColors: 4,
  },
]

/**
 * Get a template by ID
 */
export function getTemplateById(id: string): Template | undefined {
  return TEMPLATES.find((t) => t.id === id)
}

/**
 * Get all templates
 */
export function getAllTemplates(): Template[] {
  return TEMPLATES
}
