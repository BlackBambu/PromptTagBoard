"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Loader2, Sparkles, AlertTriangle, Zap } from "lucide-react"
import { createLogger } from "@/lib/logger"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { generateMockTags } from "@/lib/mock-tag-generator"
import { ENABLE_OPENAI_API } from "@/app/config"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

const logger = createLogger("TagGenerator")

interface TagGeneratorProps {
  onAddTags: (categoryId: string, tags: string[]) => void
  categories: Array<{ id: string; name: string }>
}

export function TagGenerator({ onAddTags, categories }: TagGeneratorProps) {
  const [text, setText] = useState("")
  const [loading, setLoading] = useState(false)
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>("")
  const [generatedTags, setGeneratedTags] = useState<string[]>([])
  const [error, setError] = useState<string | null>(null)
  const [isUsingLocal, setIsUsingLocal] = useState(!ENABLE_OPENAI_API)

  const generateTags = async () => {
    if (!text.trim()) {
      setError("Please enter some text to generate tags from")
      return
    }

    if (!selectedCategoryId) {
      setError("Please select a category for the generated tags")
      return
    }

    setLoading(true)
    setError(null)

    try {
      logger.info("Generating tags for text:", text.substring(0, 100) + (text.length > 100 ? "..." : ""))

      const response = await fetch("/api/generate-tags", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ text }),
      })

      if (!response.ok) {
        throw new Error(`API error: ${response.status}`)
      }

      const data = await response.json()
      logger.debug("Generated tags:", data)

      setGeneratedTags(data.tags || [])

      // Check if we're using the local mechanism
      if (data.source === "local") {
        setIsUsingLocal(true)
        logger.info("Using local tag generation mechanism")
      } else {
        setIsUsingLocal(false)
      }
    } catch (err) {
      logger.error("Error generating tags:", err)
      setError("Failed to generate tags. Try the local generator instead.")
      setGeneratedTags([])
    } finally {
      setLoading(false)
    }
  }

  const generateLocalTags = () => {
    if (!text.trim()) {
      setError("Please enter some text to generate tags from")
      return
    }

    if (!selectedCategoryId) {
      setError("Please select a category for the generated tags")
      return
    }

    setLoading(true)
    setError(null)

    try {
      // Use the client-side tag generator
      const tags = generateMockTags(text)
      setGeneratedTags(tags)
      setIsUsingLocal(true)
      logger.info("Generated tags locally:", tags)
    } catch (err) {
      logger.error("Error generating tags locally:", err)
      setError("Failed to generate tags locally.")
      setGeneratedTags([])
    } finally {
      setLoading(false)
    }
  }

  const handleAddTags = () => {
    if (generatedTags.length > 0 && selectedCategoryId) {
      onAddTags(selectedCategoryId, generatedTags)
      setGeneratedTags([])
      setText("")
    }
  }

  return (
    <Card className="border-green/20 bg-card card-hover-effect relative overflow-hidden">
      <div className="absolute inset-0 geometric-pattern-bg opacity-5"></div>
      <CardHeader>
        <CardTitle className="flex items-center gap-3 text-foreground text-2xl">
          <Sparkles className="h-7 w-7 text-green" />
          <span className="bg-clip-text text-transparent bg-green-gradient animate-gradient-flow">Tag Generator</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="relative z-10">
        <div className="space-y-6">
          <div className="space-y-3">
            <label htmlFor="category-select" className="text-lg font-medium text-foreground block mb-2">
              Select Category
            </label>
            <select
              id="category-select"
              className="w-full p-3 border rounded-md bg-background border-green/20 focus:border-green/50 text-foreground text-base"
              value={selectedCategoryId}
              onChange={(e) => setSelectedCategoryId(e.target.value)}
            >
              <option value="">Select a category</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-3">
            <label htmlFor="text-input" className="text-lg font-medium text-foreground block mb-2">
              Enter text to generate tags from
            </label>
            <Textarea
              id="text-input"
              placeholder="Paste an article, description, or any text to generate relevant tags..."
              className="min-h-[180px] bg-background border-green/20 focus:border-green/50 text-foreground p-4 text-base"
              value={text}
              onChange={(e) => setText(e.target.value)}
            />
          </div>

          <div className="flex flex-wrap gap-4 mt-6">
            {ENABLE_OPENAI_API && (
              <Button
                onClick={generateTags}
                disabled={loading || !text.trim() || !selectedCategoryId}
                className="bg-green hover:bg-green-muted text-green-foreground green-glow"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-5 w-5 mr-3 animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-5 w-5 mr-3" />
                    AI Generate
                  </>
                )}
              </Button>
            )}

            <Button
              onClick={generateLocalTags}
              disabled={loading || !text.trim() || !selectedCategoryId}
              variant={ENABLE_OPENAI_API ? "outline" : "default"}
              className={
                ENABLE_OPENAI_API
                  ? "border-green/30 hover:border-green hover:bg-green/10"
                  : "bg-green hover:bg-green-muted text-green-foreground green-glow"
              }
            >
              {loading ? (
                <>
                  <Loader2 className="h-5 w-5 mr-3 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <Zap className="h-5 w-5 mr-3 text-green" />
                  {ENABLE_OPENAI_API ? "Local Generate" : "Generate Tags"}
                </>
              )}
            </Button>

            {generatedTags.length > 0 && (
              <Button
                onClick={handleAddTags}
                variant="secondary"
                className="ml-auto border-green/30 hover:border-green hover:bg-green/10"
              >
                Add All Tags
              </Button>
            )}
          </div>

          {error && (
            <Alert variant="destructive" className="bg-destructive/10 text-destructive border-destructive/20 p-4">
              <AlertTriangle className="h-5 w-5" />
              <AlertTitle className="text-lg">Error</AlertTitle>
              <AlertDescription className="text-base">{error}</AlertDescription>
            </Alert>
          )}

          {isUsingLocal && generatedTags.length > 0 && ENABLE_OPENAI_API && (
            <Alert className="bg-muted border-green/20 p-4">
              <AlertTriangle className="h-5 w-5 text-green" />
              <AlertTitle className="text-lg">Notice</AlertTitle>
              <AlertDescription className="text-base">
                Using basic tag extraction. The generated tags may be less accurate than AI-generated tags.
              </AlertDescription>
            </Alert>
          )}

          {generatedTags.length > 0 && (
            <div className="space-y-4 mt-6">
              <h3 className="text-xl font-medium text-foreground">Generated Tags:</h3>
              <div className="flex flex-wrap gap-3">
                {generatedTags.map((tag, index) => (
                  <div
                    key={index}
                    className="bg-green/20 text-foreground border border-green/30 px-5 py-3 rounded-full text-base"
                  >
                    {tag}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}

