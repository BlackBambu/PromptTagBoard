"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Toast, ToastClose, ToastDescription, ToastTitle, ToastViewport } from "@/components/ui/toast"

// Simple toast type
type ToastType = {
  id: string
  title?: string
  description?: string
  action?: React.ReactNode
}

// Global toast state
let toasts: ToastType[] = []
let listeners: (() => void)[] = []

// Function to add a toast
export function toast({ title, description, action }: Omit<ToastType, "id">) {
  const id = Math.random().toString(36).substring(2, 9)
  const newToast = { id, title, description, action }

  toasts = [...toasts, newToast]
  listeners.forEach((listener) => listener())

  // Auto-dismiss after 5 seconds
  setTimeout(() => {
    toasts = toasts.filter((t) => t.id !== id)
    listeners.forEach((listener) => listener())
  }, 5000)

  return newToast
}

export function Toaster() {
  const [localToasts, setLocalToasts] = useState<ToastType[]>([])

  useEffect(() => {
    // Update local state when global toasts change
    const updateToasts = () => {
      setLocalToasts([...toasts])
    }

    listeners.push(updateToasts)
    updateToasts() // Initial update

    return () => {
      listeners = listeners.filter((l) => l !== updateToasts)
    }
  }, [])

  const removeToast = (id: string) => {
    toasts = toasts.filter((t) => t.id !== id)
    setLocalToasts([...toasts])
  }

  return (
    <>
      {localToasts.map(({ id, title, description, action }) => (
        <Toast key={id} onOpenChange={() => removeToast(id)}>
          <div className="grid gap-1">
            {title && <ToastTitle>{title}</ToastTitle>}
            {description && <ToastDescription>{description}</ToastDescription>}
          </div>
          {action}
          <ToastClose />
        </Toast>
      ))}
      <ToastViewport />
    </>
  )
}

