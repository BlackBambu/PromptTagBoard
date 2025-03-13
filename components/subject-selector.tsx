"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Shuffle, Edit } from "lucide-react"
import { createLogger } from "@/lib/logger"

const logger = createLogger("SubjectSelector")

// Predefined list of interesting subjects for random selection
const PREDEFINED_SUBJECTS = [
  "A futuristic cityscape with flying vehicles",
  "An ancient temple hidden in a lush jungle",
  "A mystical creature in its natural habitat",
  "A cozy cabin in a snowy forest",
  "An underwater scene with bioluminescent creatures",
  "A steampunk airship flying through clouds",
  "A cyberpunk street market at night",
  "A peaceful meadow with wildflowers at sunset",
  "A space station orbiting a colorful nebula",
  "A medieval castle on a cliff overlooking the sea",
  "A desert oasis with palm trees and clear water",
  "A floating island with waterfalls cascading down",
  "A robot companion in a post-apocalyptic world",
  "A magical library with books that glow",
  "A crystal cave with gems of various colors",
  "A samurai warrior meditating under cherry blossoms",
  "A witch's cottage deep in an enchanted forest",
  "A dragon's hoard of treasure in a mountain cave",
  "A bustling alien marketplace with exotic goods",
  "A portal between dimensions showing parallel worlds",
]

interface SubjectSelectorProps {
  onSubjectChange: (subject: string) => void
}

export function SubjectSelector({ onSubjectChange }: SubjectSelectorProps) {
  const [inputMode, setInputMode] = useState<"manual" | "random">("manual")
  const [manualSubject, setManualSubject] = useState("")
  const [randomSubject, setRandomSubject] = useState("")
  const [activeSubject, setActiveSubject] = useState("")

  const selectRandomSubject = () => {
    const newSubject = PREDEFINED_SUBJECTS[Math.floor(Math.random() * PREDEFINED_SUBJECTS.length)]
    setRandomSubject(newSubject)
    setActiveSubject(newSubject)
    setInputMode("random")
    onSubjectChange(newSubject)
    logger.debug("Selected random subject:", newSubject)
  }

  const handleManualInput = (value: string) => {
    setManualSubject(value)
    setActiveSubject(value)
    setInputMode("manual")
    onSubjectChange(value)
  }

  const switchToManualMode = () => {
    setInputMode("manual")
    setActiveSubject(manualSubject)
    onSubjectChange(manualSubject)
  }

  return (
    <div className="space-y-4">
      <h3 className="text-xl font-medium text-foreground">Subject Matter</h3>

      <div className="flex flex-col space-y-4">
        <div className="flex items-center gap-3">
          <div className={`flex-1 relative ${inputMode === "manual" ? "opacity-100" : "opacity-70"}`}>
            <Input
              placeholder="Enter your subject or description..."
              value={manualSubject}
              onChange={(e) => handleManualInput(e.target.value)}
              className="pr-10 bg-background text-foreground font-medium text-base border-2 focus:border-primary focus:ring-1 focus:ring-primary focus:text-white dark:text-white"
              onFocus={switchToManualMode}
              style={{ caretColor: "hsl(var(--primary))" }}
            />
            {inputMode === "manual" && (
              <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                <Edit className="h-5 w-5 text-primary" />
              </div>
            )}
          </div>

          <Button
            onClick={selectRandomSubject}
            variant={inputMode === "random" ? "default" : "outline"}
            className={inputMode === "random" ? "bg-primary" : ""}
          >
            <Shuffle className="h-5 w-5 mr-2" />
            Random
          </Button>
        </div>

        {inputMode === "random" && randomSubject && (
          <div className="bg-secondary/30 p-4 rounded-lg border border-secondary">
            <p className="text-base font-medium">{randomSubject}</p>
          </div>
        )}

        {!activeSubject && (
          <p className="text-sm text-muted-foreground">
            Enter a subject for your prompt or click "Random" to get a suggestion.
          </p>
        )}
      </div>
    </div>
  )
}

