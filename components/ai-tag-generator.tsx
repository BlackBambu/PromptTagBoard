"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Loader2, Sparkles, AlertTriangle, Zap } from "lucide-react"
import { createLogger } from "@/lib/logger"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { generateMockTags } from "@/lib/mock-tag-generator"
import { ENABLE_OPENAI_API } from "@/app/config"

const logger = createLogger("TagGenerator")

interface AiTagGeneratorProps {
  onAddTags: (categoryId: string, tags: string[]) => void
  categories: Array<{ id: string; name: string }>
}

export function AiTagGenerator({ onAddTags, categories }: AiTagGeneratorProps) {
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
    <div className="space-y-4 border rounded-lg p-4">
      <h2 className="text-lg font-semibold flex items-center gap-2">
        <Sparkles className="h-5 w-5 text-primary" />
        Tag Generator
      </h2>

      <div className="space-y-2">
        <label htmlFor="category-select" className="text-sm font-medium">
          Select Category
        </label>
        <select
          id="category-select"
          className="w-full p-2 border rounded-md"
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

      <div className="space-y-2">
        <label htmlFor="text-input" className="text-sm font-medium">
          Enter text to generate tags from
        </label>
        <Textarea
          id="text-input"
          placeholder="Paste an article, description, or any text to generate relevant tags..."
          className="min-h-[150px]"
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
      </div>

      <div className="flex flex-wrap gap-2">
        {ENABLE_OPENAI_API && (
          <Button onClick={generateTags} disabled={loading || !text.trim() || !selectedCategoryId}>
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Generating...
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4 mr-2" />
                AI Generate
              </>
            )}
          </Button>
        )}

        <Button
          onClick={generateLocalTags}
          disabled={loading || !text.trim() || !selectedCategoryId}
          variant={ENABLE_OPENAI_API ? "outline" : "default"}
        >
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              Generating...
            </>
          ) : (
            <>
              <Zap className="h-4 w-4 mr-2" />
              {ENABLE_OPENAI_API ? "Local Generate" : "Generate Tags"}
            </>
          )}
        </Button>

        {generatedTags.length > 0 && (
          <Button onClick={handleAddTags} variant="secondary" className="ml-auto">
            Add All Tags
          </Button>
        )}
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle>Error</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {isUsingLocal && generatedTags.length > 0 && ENABLE_OPENAI_API && (
        <Alert>
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle>Notice</AlertTitle>
          <AlertDescription>
            Using basic tag extraction. The generated tags may be less accurate than AI-generated tags.
          </AlertDescription>
        </Alert>
      )}

      {generatedTags.length > 0 && (
        <div className="space-y-2">
          <h3 className="text-sm font-medium">Generated Tags:</h3>
          <div className="flex flex-wrap gap-2">
            {generatedTags.map((tag, index) => (
              <div key={index} className="bg-secondary text-secondary-foreground px-3 py-1 rounded-full text-sm">
                {tag}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

