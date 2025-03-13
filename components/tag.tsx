"use client"

import { X } from "lucide-react"
import type { Tag as TagType } from "@/components/tag-board"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"

interface TagProps {
  tag: TagType
  isSelected: boolean
  onToggle: () => void
  onRemove: () => void
}

export function Tag({ tag, isSelected, onToggle, onRemove }: TagProps) {
  return (
    <Badge
      variant={isSelected ? "default" : "outline"}
      className={`cursor-pointer group flex items-center gap-2 text-base px-4 py-2 transition-all duration-300 ${
        isSelected
          ? "bg-green text-green-foreground green-glow"
          : "bg-background text-foreground border-border hover:bg-green/10 hover:border-green/50"
      }`}
      onClick={(e) => {
        // Prevent toggling when clicking the remove button
        if (!(e.target as HTMLElement).closest(".tag-remove-btn")) {
          onToggle()
        }
      }}
    >
      {tag.name}
      <Button
        variant="ghost"
        size="icon"
        className="tag-remove-btn h-6 w-6 rounded-full p-0 opacity-70 hover:opacity-100 text-current"
        onClick={(e) => {
          e.stopPropagation()
          onRemove()
        }}
      >
        <X className="h-4 w-4" />
      </Button>
    </Badge>
  )
}

