"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

interface AddTagFormProps {
  onSubmit: (name: string) => void
  onCancel?: () => void
  placeholder?: string
  buttonText?: string
}

export function AddTagForm({ onSubmit, onCancel, placeholder = "Enter name", buttonText = "Add" }: AddTagFormProps) {
  const [name, setName] = useState("")

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (name.trim()) {
      onSubmit(name.trim())
      setName("")
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex gap-3">
      <Input
        type="text"
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder={placeholder}
        className="flex-1 py-3 px-4 text-base"
        autoFocus
      />
      <div className="flex gap-3">
        <Button type="submit" size="lg" disabled={!name.trim()} className="py-3 px-5 text-base">
          {buttonText}
        </Button>
        {onCancel && (
          <Button type="button" variant="outline" size="lg" onClick={onCancel} className="py-3 px-5 text-base">
            Cancel
          </Button>
        )}
      </div>
    </form>
  )
}

