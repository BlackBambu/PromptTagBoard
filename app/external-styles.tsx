"use client"

import { useEffect } from "react"

export function ExternalStyles() {
  useEffect(() => {
    // Create a link element for the external stylesheet
    const link = document.createElement("link")
    link.rel = "stylesheet"
    link.href = "https://2dream.ai/assets/css/screen.css?v=5ca4d761ed"

    // Add it to the document head
    document.head.appendChild(link)

    // Add a style element to override specific external styles for dark mode
    const style = document.createElement("style")
    style.textContent = `
      /* Override external styles for dark mode */
      body {
        background-color: hsl(var(--background));
        color: hsl(var(--foreground));
      }
      
      /* Ensure external components respect our dark theme */
      .dark .external-component {
        background-color: hsl(var(--background));
        color: hsl(var(--foreground));
      }
    `
    document.head.appendChild(style)

    // Clean up function to remove the elements when component unmounts
    return () => {
      document.head.removeChild(link)
      document.head.removeChild(style)
    }
  }, [])

  return null
}

