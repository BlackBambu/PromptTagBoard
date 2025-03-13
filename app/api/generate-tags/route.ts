import { openai } from "@ai-sdk/openai"
import { generateText } from "ai"
import { NextResponse } from "next/server"
import { ENABLE_OPENAI_API } from "@/app/config"

// Allow streaming responses up to 30 seconds
export const maxDuration = 30

// Tag generator function
function generateLocalTags(text: string): string[] {
  // Simple algorithm to extract potential keywords
  // Remove common words and punctuation
  const cleanText = text
    .toLowerCase()
    .replace(/[^\w\s]/g, "")
    .replace(/\s+/g, " ")

  // Split into words
  const words = cleanText.split(" ")

  // Filter out common words and short words
  const commonWords = new Set([
    "the",
    "and",
    "a",
    "an",
    "in",
    "on",
    "at",
    "to",
    "for",
    "of",
    "with",
    "by",
    "as",
    "is",
    "are",
    "was",
    "were",
    "be",
    "been",
    "being",
    "have",
    "has",
    "had",
    "do",
    "does",
    "did",
    "but",
    "or",
    "if",
    "then",
    "else",
    "when",
    "where",
    "why",
    "how",
    "all",
    "any",
    "both",
    "each",
    "few",
    "more",
    "most",
    "some",
    "such",
    "no",
    "nor",
    "not",
    "only",
    "own",
    "same",
    "so",
    "than",
    "that",
    "this",
    "will",
    "you",
    "your",
    "from",
  ])

  const potentialKeywords = words.filter((word) => word.length > 3 && !commonWords.has(word))

  // Count word frequency
  const wordFrequency: Record<string, number> = {}
  potentialKeywords.forEach((word) => {
    wordFrequency[word] = (wordFrequency[word] || 0) + 1
  })

  // Sort by frequency
  const sortedWords = Object.entries(wordFrequency)
    .sort((a, b) => b[1] - a[1])
    .map((entry) => entry[0])

  // Return top 5-10 words as tags
  return sortedWords.slice(0, Math.min(10, sortedWords.length))
}

export async function POST(req: Request) {
  try {
    const { text } = await req.json()

    if (!text || typeof text !== "string") {
      return NextResponse.json({ error: "Text is required and must be a string" }, { status: 400 })
    }

    let tags: string[] = []
    let source: "ai" | "local" = "local"

    // Check if OpenAI API is enabled
    if (ENABLE_OPENAI_API) {
      try {
        // Try to use OpenAI
        const result = await generateText({
          model: openai("gpt-4o"),
          prompt: `
            Extract relevant keywords or tags from the following text. 
            Return only a JSON array of strings with 5-10 tags. 
            Make tags concise (1-3 words each) and relevant to the content.
            
            Text: ${text}
          `,
        })

        // Parse the response to get the tags array
        try {
          // The model should return a JSON array, but we'll handle potential formatting issues
          const cleanedText = result.text.replace(/```json|```/g, "").trim()
          const parsedTags = JSON.parse(cleanedText)

          // Ensure we have an array of strings
          if (Array.isArray(parsedTags)) {
            tags = parsedTags
            source = "ai"
          } else {
            // Fall back to our algorithm
            tags = generateLocalTags(text)
          }
        } catch (error) {
          console.error("Error parsing tags from AI response:", error)
          // Fall back to our algorithm
          tags = generateLocalTags(text)
        }
      } catch (error) {
        console.error("Error generating tags with OpenAI:", error)
        // Fall back to our algorithm
        tags = generateLocalTags(text)
      }
    } else {
      // OpenAI API is disabled, use local generation
      console.log("OpenAI API is disabled, using local tag generation")
      tags = generateLocalTags(text)
    }

    return NextResponse.json({
      tags,
      source,
      message: source === "local" ? "Using local tag generation" : undefined,
    })
  } catch (error) {
    console.error("Error in generate-tags route:", error)
    return NextResponse.json(
      {
        error: "Failed to generate tags",
        tags: [],
        source: "error",
      },
      { status: 500 },
    )
  }
}

