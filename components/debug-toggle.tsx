"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Bug } from "lucide-react"

export function DebugToggle() {
  const [debugEnabled, setDebugEnabled] = useState(false)

  useEffect(() => {
    // Initialize state from localStorage
    if (typeof window !== "undefined") {
      const savedDebug = window.localStorage.getItem("debug") === "true"
      setDebugEnabled(savedDebug)
    }
  }, [])

  const toggleDebug = () => {
    const newState = !debugEnabled
    setDebugEnabled(newState)

    // Set debug flag in localStorage and as a global variable
    if (typeof window !== "undefined") {
      window.localStorage.setItem("debug", newState ? "true" : "false")
      ;(window as any).DEBUG_ENABLED = newState

      // Force reload to apply debug settings
      window.location.reload()
    }
  }

  return (
    <Button
      variant="outline"
      size="lg"
      onClick={toggleDebug}
      className={`border-border hover:bg-accent py-3 px-5 text-base ${
        debugEnabled ? "bg-yellow-900/20 text-yellow-500" : ""
      }`}
    >
      <Bug className="h-5 w-5 mr-3" />
      {debugEnabled ? "Debug: ON" : "Debug: OFF"}
    </Button>
  )
}

