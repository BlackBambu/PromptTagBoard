/**
 * A client-side tag generator for when OpenAI API is unavailable
 */
export function generateMockTags(text: string): string[] {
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

