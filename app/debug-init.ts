"use client"

// Initialize debug mode from localStorage
export function initDebugMode() {
  if (typeof window !== "undefined") {
    const debugEnabled = window.localStorage.getItem("debug") === "true"
    ;(window as any).DEBUG_ENABLED = debugEnabled

    if (debugEnabled) {
      console.info("[DEBUG] Debug mode enabled")
    }
  }
}

