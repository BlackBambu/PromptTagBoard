"use client"

import { TagBoard } from "@/components/tag-board"

export default function Home() {
  return (
    <main className="container mx-auto py-8 px-4 min-h-screen bg-background">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-5xl font-bold tracking-tight bg-clip-text text-transparent bg-green-gradient animate-gradient-flow">
          Prompt Tag Board & Generator
        </h1>
      </div>
      <TagBoard />
    </main>
  )
}

