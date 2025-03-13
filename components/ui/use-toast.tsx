import type React from "react"

type ToastProps = {
  title?: string
  description?: string
  action?: React.ReactNode
}

export const toast = ({ title, description, action }: ToastProps) => {
  // Simple implementation that just returns the props
  // This will be connected to the actual toast system
  return { title, description, action }
}

// Create a simple useToast hook
export function useToast() {
  return {
    toasts: [] as any[],
    toast,
  }
}

