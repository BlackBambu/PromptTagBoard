"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Sparkles, Copy, Check, RefreshCw, Film, Camera, CuboidIcon as Cube, PenTool, Layers, Type } from "lucide-react"
import { createLogger } from "@/lib/logger"
import type { Tag } from "./tag-board"
import { toast } from "@/components/ui/toaster"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Label } from "@/components/ui/label"
import { SubjectSelector } from "./subject-selector"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

const logger = createLogger("PromptGenerator")

// Professional photography setups
const photographySetups = [
  {
    id: "canon-r5",
    name: "Canon EOS R5",
    description:
      "Canon EOS R5 + RF 50mm f/1.2L USM & RF 85mm f/1.2L USM | ISO 100-800 | f/1.2-f/8 | 1/60s-1/8000s | RAW 14-bit",
  },
  {
    id: "sony-a1",
    name: "Sony Alpha 1",
    description:
      "Sony Alpha 1 + FE 24-70mm f/2.8 GM II & FE 135mm f/1.8 GM | ISO 50-400 | f/1.8-f/11 | 1/125s-1/8000s | RAW 14-bit",
  },
  {
    id: "fuji-gfx",
    name: "Fujifilm GFX",
    description:
      "Fujifilm GFX100 II + Fujinon GF 55mm f/1.7 R WR & GF 110mm f/2 R LM WR | ISO 100-400 | f/1.7-f/8 | 1/125s-1/4000s | RAW 16-bit",
  },
  {
    id: "nikon-z9",
    name: "Nikon Z9",
    description:
      "Nikon Z9 + NIKKOR Z 50mm f/1.2 S & NIKKOR Z 85mm f/1.2 S | ISO 64-400 | f/1.2-f/8 | 1/200s-1/32000s | RAW 14-bit",
  },
  {
    id: "leica-m11",
    name: "Leica M11",
    description:
      "Leica M11 + Summilux-M 35mm f/1.4 ASPH & APO-Summicron-M 50mm f/2 ASPH | ISO 64-400 | f/1.4-f/8 | 1/60s-1/4000s | DNG 14-bit",
  },
  {
    id: "hasselblad",
    name: "Hasselblad X2D",
    description:
      "Hasselblad X2D 100C + XCD 2,5/55V & XCD 2,5/90V | ISO 64-200 | f/2.5-f/11 | 1/125s-1/4000s | 16-bit 3FR RAW",
  },
]

// Descriptive elements to enhance prompts
const descriptiveElements = [
  "highly detailed",
  "intricate",
  "professional",
  "award-winning",
  "stunning",
  "breathtaking",
  "photorealistic",
  "cinematic lighting",
  "dramatic composition",
  "8K resolution",
  "ultra HD",
  "sharp focus",
  "vibrant colors",
  "masterpiece",
  "trending on artstation",
  "octane render",
  "unreal engine",
  "ray tracing",
]

// Design principles to incorporate
const designPrinciples = [
  "rule of thirds",
  "golden ratio",
  "balanced composition",
  "dynamic lighting",
  "complementary colors",
  "depth of field",
  "perspective",
  "symmetry",
  "asymmetrical balance",
  "focal point",
  "contrast",
  "harmony",
]

// Model-specific modifiers
const modelModifiers = {
  version6: ["--v 6.1", "--style raw", "--ar 16:9", "--q 2"],
  niji6: ["--niji 6", "--style expressive", "--ar 1:1"],
  version5: ["--v 5.2", "--ar 3:2", "--q 2"],
}

// Add style-specific descriptors for each style option
const styleDescriptors = {
  cinematic: [
    "cinematic lighting",
    "dramatic composition",
    "movie scene",
    "film grain",
    "anamorphic lens",
    "depth of field",
    "atmospheric",
    "epic scale",
    "golden hour",
    "dramatic shadows",
    "lens flare",
  ],
  photography: [
    "professional photography",
    "studio lighting",
    "high resolution",
    "DSLR",
    "sharp focus",
    "bokeh effect",
    "natural lighting",
    "portrait lens",
    "photorealistic",
    "high dynamic range",
    "color grading",
  ],
  "3d": [
    "3D render",
    "octane render",
    "blender",
    "ray tracing",
    "subsurface scattering",
    "physically based rendering",
    "3D model",
    "CGI",
    "volumetric lighting",
    "ambient occlusion",
    "global illumination",
  ],
  sketch: [
    "concept art",
    "sketch",
    "pencil drawing",
    "rough draft",
    "storyboard",
    "line art",
    "hand-drawn",
    "charcoal",
    "preliminary design",
    "architectural sketch",
    "gesture drawing",
  ],
  vector: [
    "vector art",
    "flat design",
    "geometric shapes",
    "clean lines",
    "minimalist",
    "scalable",
    "Adobe Illustrator",
    "graphic design",
    "logo design",
    "2D illustration",
    "bold colors",
  ],
  typography: [
    "typography",
    "lettering",
    "calligraphy",
    "font design",
    "text layout",
    "serif",
    "sans-serif",
    "script font",
    "typographic composition",
    "letterpress",
    "text as art",
  ],
}

// Model-specific aspect ratios (overridden by style-specific ones when needed)
const modelAspectRatios = {
  version6: "--ar 16:9",
  niji6: "--ar 1:1",
  version5: "--ar 3:2",
}

// Add style-specific aspect ratios
const styleAspectRatios = {
  cinematic: "--ar 21:9",
  photography: "--ar 3:2",
  "3d": "--ar 16:9",
  sketch: "--ar 4:3",
  vector: "--ar 1:1",
  typography: "--ar 16:9",
}

// Define the style options type
type StyleOption = "cinematic" | "photography" | "3d" | "sketch" | "vector" | "typography"
type ModelType = "version6" | "niji6" | "version5"

// Model display names
const modelDisplayNames: Record<ModelType, string> = {
  version6: "Version 6",
  niji6: "Niji v6",
  version5: "Version 5",
}

// Update the PromptGenerator component to include the style selection
export function PromptGenerator({ selectedTags }: { selectedTags: Tag[] }) {
  const [generatedPrompts, setGeneratedPrompts] = useState<Record<ModelType, string>>({
    version6: "",
    niji6: "",
    version5: "",
  })
  const [copiedModel, setCopiedModel] = useState<ModelType | null>(null)
  const [selectedStyle, setSelectedStyle] = useState<StyleOption>("cinematic")
  const [subjectMatter, setSubjectMatter] = useState<string>("")
  const [canGenerate, setCanGenerate] = useState<boolean>(false)
  const [typographyText, setTypographyText] = useState<string>("")
  const [selectedCameraSetup, setSelectedCameraSetup] = useState<string>("fuji-gfx")

  // Check if we can generate prompts (need either tags or subject matter)
  useEffect(() => {
    setCanGenerate(selectedTags.length > 0 || subjectMatter.trim().length > 0)
  }, [selectedTags, subjectMatter])

  const generatePrompt = () => {
    logger.info("Generating prompts with:", {
      tags: selectedTags,
      style: selectedStyle,
      subject: subjectMatter,
    })

    // Create model-specific prompts
    const newPrompts: Record<ModelType, string> = {
      version6: "",
      niji6: "",
      version5: "",
    }

    // Generate a prompt for each model
    const models: ModelType[] = ["version6", "niji6", "version5"]

    models.forEach((model) => {
      // Start with the subject matter if provided, otherwise use selected tags
      // If neither is available, use a default placeholder
      let basePrompt = ""

      if (subjectMatter.trim()) {
        basePrompt = subjectMatter.trim()

        // Add selected tags as additional elements if available
        if (selectedTags.length > 0) {
          basePrompt += ", " + selectedTags.map((tag) => tag.name).join(", ")
        }
      } else if (selectedTags.length > 0) {
        basePrompt = selectedTags.map((tag) => tag.name).join(", ")
      } else {
        basePrompt = "fantasy landscape with mountains and water"
      }

      // Add style-specific descriptors (2-3)
      const styleSpecificDescriptors = styleDescriptors[selectedStyle] || []
      const numStyleDescriptors = Math.floor(Math.random() * 2) + 2
      const selectedStyleDescriptors = shuffleArray([...styleSpecificDescriptors]).slice(0, numStyleDescriptors)

      // Add some random descriptive elements (1-2)
      const numDescriptive = Math.floor(Math.random() * 2) + 1
      const selectedDescriptive = shuffleArray([...descriptiveElements]).slice(0, numDescriptive)

      // Add a design principle (1)
      const selectedPrinciples = shuffleArray([...designPrinciples]).slice(0, 1)

      // Get model-specific modifiers
      const modelModifier = modelModifiers[model]

      // Determine which aspect ratio to use (style-specific overrides model default)
      const styleAspectRatio = styleAspectRatios[selectedStyle]
      const modelAspectRatio = modelAspectRatios[model]

      // Construct the prompt
      let prompt = basePrompt

      // Format: "subject matter + description, in the style of [style], [principles], [characteristics]"
      prompt += ", in the style of "

      // Add style-specific format
      switch (selectedStyle) {
        case "cinematic":
          prompt +=
            "cinematic film, " +
            selectedPrinciples.join(", ") +
            ", " +
            "dramatic lighting, atmospheric depth, movie scene quality"
          break
        case "photography":
          prompt += "high-end photography, " + selectedPrinciples.join(", ") + ", "

          // Add the selected camera setup if photography style is selected
          const cameraSetup = photographySetups.find((setup) => setup.id === selectedCameraSetup)
          if (cameraSetup) {
            prompt += cameraSetup.description + ", "
          }

          prompt += "professional lighting, sharp focus, photorealistic detail"
          break
        case "3d":
          prompt +=
            "3D rendered art, " +
            selectedPrinciples.join(", ") +
            ", " +
            "volumetric lighting, realistic textures, depth and dimension"
          break
        case "sketch":
          prompt +=
            "concept sketch, " +
            selectedPrinciples.join(", ") +
            ", " +
            "hand-drawn quality, gestural lines, artistic interpretation"
          break
        case "vector":
          prompt +=
            "vector design, " +
            selectedPrinciples.join(", ") +
            ", " +
            "bold sharp lines, clean edges, geometric precision"
          break
        case "typography":
          prompt +=
            "typographic art, " +
            selectedPrinciples.join(", ") +
            ", " +
            "letterform composition, font design, text as visual element"

          // Add the typography text in double quotes if provided
          if (typographyText.trim()) {
            prompt += `, text reading "${typographyText.trim()}"`
          }
          break
      }

      // Add a few descriptive elements for quality
      prompt += ", " + selectedDescriptive.join(", ")

      // Add model-specific modifiers
      // For aspect ratio, prefer style-specific if available
      const aspectRatio = styleAspectRatio || modelAspectRatio
      const modifiers = modelModifier.filter((mod) => !mod.startsWith("--ar"))
      prompt += " " + modifiers.join(" ") + " " + aspectRatio

      // Special case for Niji - add anime style for better results
      if (model === "niji6" && !prompt.toLowerCase().includes("anime")) {
        prompt += ", anime style"
      }

      newPrompts[model] = prompt
    })

    setGeneratedPrompts(newPrompts)
    logger.debug("Generated prompts:", newPrompts)
  }

  const handleCopy = (model: ModelType) => {
    navigator.clipboard.writeText(generatedPrompts[model])
    setCopiedModel(model)
    toast({
      title: "Copied to clipboard",
      description: `The ${modelDisplayNames[model]} prompt has been copied to your clipboard.`,
    })
    setTimeout(() => setCopiedModel(null), 2000)
  }

  // Add the style option component with icons
  const StyleOption = ({
    value,
    label,
    icon: Icon,
  }: { value: StyleOption; label: string; icon: React.ElementType }) => (
    <div className="flex items-center space-x-2">
      <RadioGroupItem value={value} id={`style-${value}`} />
      <Label htmlFor={`style-${value}`} className="flex items-center cursor-pointer">
        <Icon className="h-5 w-5 mr-2" />
        <span>{label}</span>
      </Label>
    </div>
  )

  return (
    <div className="space-y-6">
      <Card className="border-border bg-card card-hover-effect relative overflow-hidden">
        <div className="absolute inset-0 geometric-pattern-bg opacity-5"></div>
        <CardHeader>
          <CardTitle className="flex items-center gap-3 text-foreground text-2xl">
            <Sparkles className="h-7 w-7 text-green" />
            <span className="bg-clip-text text-transparent bg-green-gradient animate-gradient-flow">
              Prompt Generator
            </span>
          </CardTitle>
        </CardHeader>
        <CardContent className="relative z-10">
          <div className="space-y-6">
            <p className="text-lg text-muted-foreground">
              Generate optimized Midjourney prompts based on your selected tags and subject matter. The generator will
              add descriptive elements and design principles to enhance your prompts.
            </p>

            {/* Subject Matter Selector */}
            <SubjectSelector onSubjectChange={setSubjectMatter} />

            {/* Style Selector */}
            <div className="space-y-4">
              <h3 className="text-xl font-medium text-foreground">Select Style</h3>
              <RadioGroup
                value={selectedStyle}
                onValueChange={(value) => setSelectedStyle(value as StyleOption)}
                className="grid grid-cols-2 md:grid-cols-3 gap-4"
              >
                <StyleOption value="cinematic" label="Cinematic" icon={Film} />
                <StyleOption value="photography" label="High End Photography" icon={Camera} />
                <StyleOption value="3d" label="3D Rendered Art" icon={Cube} />
                <StyleOption value="sketch" label="Concept Sketches" icon={PenTool} />
                <StyleOption value="vector" label="Vector Designs" icon={Layers} />
                <StyleOption value="typography" label="Typography" icon={Type} />
              </RadioGroup>
            </div>

            {/* Photography Camera Setup Selector */}
            {selectedStyle === "photography" && (
              <div className="space-y-3 mt-4 p-4 bg-secondary/20 rounded-lg border border-green/20">
                <label htmlFor="camera-setup" className="text-lg font-medium text-foreground block">
                  Camera Setup
                </label>
                <Select value={selectedCameraSetup} onValueChange={setSelectedCameraSetup}>
                  <SelectTrigger
                    id="camera-setup"
                    className="bg-background text-foreground border-green/30 focus:ring-green"
                  >
                    <SelectValue placeholder="Select a camera setup" />
                  </SelectTrigger>
                  <SelectContent>
                    {photographySetups.map((setup) => (
                      <SelectItem key={setup.id} value={setup.id}>
                        {setup.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <div className="mt-3 p-3 bg-background/50 rounded border border-green/20 text-sm">
                  <p className="font-mono text-xs text-foreground/80 break-words">
                    {photographySetups.find((setup) => setup.id === selectedCameraSetup)?.description}
                  </p>
                </div>
              </div>
            )}

            {/* Typography Text Input */}
            {selectedStyle === "typography" && (
              <div className="space-y-3 mt-4 p-4 bg-secondary/20 rounded-lg border border-green/20">
                <label htmlFor="typography-text" className="text-lg font-medium text-foreground block">
                  Typography Text
                </label>
                <Input
                  id="typography-text"
                  placeholder='Enter text to display (e.g. "Black Bambu")'
                  value={typographyText}
                  onChange={(e) => setTypographyText(e.target.value)}
                  className="bg-background text-foreground font-medium text-base border-2 border-green/30 focus:border-green focus:ring-1 focus:ring-green focus:text-white dark:text-white"
                />
                <p className="text-sm text-muted-foreground">
                  This text will be added to your prompt in double quotes.
                </p>
              </div>
            )}

            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <p className="text-lg text-muted-foreground">
                <strong className="text-foreground">Selected Tags:</strong>{" "}
                {selectedTags.length > 0 ? selectedTags.map((tag) => tag.name).join(", ") : "No tags selected"}
              </p>

              <Button
                onClick={generatePrompt}
                disabled={!canGenerate}
                className="flex items-center gap-3 bg-green hover:bg-green-muted text-green-foreground py-3 px-5 text-base green-glow"
                size="lg"
              >
                <Sparkles className="h-5 w-5" />
                Generate Prompts
              </Button>
            </div>

            {!canGenerate && (
              <div className="bg-secondary/30 p-4 rounded-lg border border-green/20">
                <p className="text-base">Please enter a subject matter or select tags to generate prompts.</p>
              </div>
            )}

            {generatedPrompts.version6 && (
              <div className="space-y-6 mt-8">
                <h3 className="text-2xl font-semibold text-foreground">Generated Prompts:</h3>

                <div className="space-y-6">
                  {(Object.keys(generatedPrompts) as ModelType[]).map((model) => (
                    <div
                      key={model}
                      className="border border-green/20 rounded-lg p-5 bg-background/50 hover:bg-background/70 transition-all duration-300"
                    >
                      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3 mb-4">
                        <h4 className="font-medium text-foreground text-xl">{modelDisplayNames[model]}</h4>
                        <Button
                          variant="outline"
                          size="lg"
                          onClick={() => handleCopy(model)}
                          className="flex items-center gap-2 border-green/30 hover:border-green hover:bg-green/10 py-2 px-4"
                        >
                          {copiedModel === model ? (
                            <>
                              <Check className="h-4 w-4 text-green" />
                              Copied
                            </>
                          ) : (
                            <>
                              <Copy className="h-4 w-4 text-green" />
                              Copy
                            </>
                          )}
                        </Button>
                      </div>
                      <Textarea
                        value={generatedPrompts[model]}
                        readOnly
                        className="min-h-[120px] font-mono text-base bg-background border-green/20 focus:border-green/50 text-foreground p-4"
                      />
                    </div>
                  ))}
                </div>

                <Button
                  variant="outline"
                  onClick={generatePrompt}
                  className="flex items-center gap-3 border-green/30 hover:border-green hover:bg-green/10 py-3 px-5 text-base"
                  size="lg"
                >
                  <RefreshCw className="h-5 w-5 text-green" />
                  Regenerate Prompts
                </Button>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

// Helper function to shuffle an array
function shuffleArray<T>(array: T[]): T[] {
  const newArray = [...array]
  for (let i = newArray.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[newArray[i], newArray[j]] = [newArray[j], newArray[i]]
  }
  return newArray
}

