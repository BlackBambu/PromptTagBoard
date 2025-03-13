"use client"

import { useState, useEffect } from "react"
import { TagCategory } from "@/components/tag-category"
import { SelectedTagsBox } from "@/components/selected-tags-box"
import { AddTagForm } from "@/components/add-tag-form"
import { Button } from "@/components/ui/button"
import { PlusCircle } from "lucide-react"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { TagGenerator } from "@/components/tag-generator"
import { PromptGenerator } from "@/components/prompt-generator"
import { createLogger } from "@/lib/logger"
import { DebugToggle } from "./debug-toggle"

const logger = createLogger("TagBoard")

export interface Tag {
  id: string
  name: string
}

export interface Category {
  id: string
  name: string
  tags: Tag[]
}

// Initial categories and tags
const initialCategories: Category[] = [
  {
    id: "c1",
    name: "MJ V. 6.1.",
    tags: [
      { id: "t1", name: "raw" },
      { id: "t2", name: "cinematic" },
      { id: "t3", name: "dramatic lighting" },
    ],
  },
  {
    id: "c2",
    name: "Niji V. 6.1",
    tags: [
      { id: "t4", name: "anime" },
      { id: "t5", name: "illustration" },
      { id: "t6", name: "vibrant" },
    ],
  },
  {
    id: "c3",
    name: "Style Raw",
    tags: [
      { id: "t7", name: "photorealistic" },
      { id: "t8", name: "detailed" },
      { id: "t9", name: "8k" },
    ],
  },
]

export function TagBoard() {
  // Load categories from localStorage or use initial data
  const [categories, setCategories] = useState<Category[]>(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("tagCategories")
      return saved ? JSON.parse(saved) : initialCategories
    }
    return initialCategories
  })

  const [selectedTags, setSelectedTags] = useState<Tag[]>([])

  // Save categories to localStorage when they change
  useEffect(() => {
    if (typeof window !== "undefined") {
      localStorage.setItem("tagCategories", JSON.stringify(categories))
    }
  }, [categories])

  const handleTagToggle = (tag: Tag) => {
    setSelectedTags((prevSelected) => {
      const isSelected = prevSelected.some((t) => t.id === tag.id)
      if (isSelected) {
        return prevSelected.filter((t) => t.id !== tag.id)
      } else {
        return [...prevSelected, tag]
      }
    })
    logger.debug("Tag toggled", { tagId: tag.id, tagName: tag.name })
  }

  const handleAddTag = (categoryId: string, tagName: string) => {
    const newTag: Tag = {
      id: `t${Date.now()}`,
      name: tagName,
    }

    setCategories((prevCategories) =>
      prevCategories.map((category) =>
        category.id === categoryId ? { ...category, tags: [...category.tags, newTag] } : category,
      ),
    )
    logger.debug("Tag added", { categoryId, tagName })
  }

  const handleAddCategory = (categoryName: string) => {
    const newCategory: Category = {
      id: `c${Date.now()}`,
      name: categoryName,
      tags: [],
    }

    setCategories((prevCategories) => [...prevCategories, newCategory])
    logger.debug("Category added", { categoryName })
  }

  const handleRemoveTag = (categoryId: string, tagId: string) => {
    setCategories((prevCategories) =>
      prevCategories.map((category) =>
        category.id === categoryId
          ? {
              ...category,
              tags: category.tags.filter((tag) => tag.id !== tagId),
            }
          : category,
      ),
    )

    // Also remove from selected tags if it was selected
    setSelectedTags((prevSelected) => prevSelected.filter((tag) => tag.id !== tagId))
    logger.debug("Tag removed", { categoryId, tagId })
  }

  const handleRemoveCategory = (categoryId: string) => {
    // Remove any selected tags from this category
    const categoryTags = categories.find((c) => c.id === categoryId)?.tags || []
    const categoryTagIds = categoryTags.map((t) => t.id)

    setSelectedTags((prevSelected) => prevSelected.filter((tag) => !categoryTagIds.includes(tag.id)))

    // Remove the category
    setCategories((prevCategories) => prevCategories.filter((category) => category.id !== categoryId))
    logger.debug("Category removed", { categoryId })
  }

  const handleAddMultipleTags = (categoryId: string, tagNames: string[]) => {
    logger.info(`Adding ${tagNames.length} tags to category ${categoryId}`)

    const newTags = tagNames.map((name) => ({
      id: `t${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      name,
    }))

    setCategories((prevCategories) =>
      prevCategories.map((category) =>
        category.id === categoryId ? { ...category, tags: [...category.tags, ...newTags] } : category,
      ),
    )

    logger.debug("Updated categories after adding tags", { categoryId, newTags })
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
        <h2 className="text-3xl font-semibold bg-clip-text text-transparent bg-green-gradient animate-gradient-flow">
          Tag Categories
        </h2>
        <div className="flex flex-wrap gap-4">
          <DebugToggle />
          <Sheet>
            <SheetTrigger asChild>
              <Button
                variant="outline"
                size="lg"
                className="py-3 px-5 border-green/30 hover:border-green hover:bg-green/10"
              >
                <PlusCircle className="h-5 w-5 mr-3 text-green" />
                Add Category
              </Button>
            </SheetTrigger>
            <SheetContent className="p-6 border-green/20 bg-background">
              <SheetHeader className="mb-6">
                <SheetTitle className="text-2xl">Add New Category</SheetTitle>
                <SheetDescription className="text-lg">Create a new category to organize your tags.</SheetDescription>
              </SheetHeader>
              <div className="py-4">
                <AddTagForm
                  onSubmit={(name) => {
                    handleAddCategory(name)
                  }}
                  placeholder="Category name"
                  buttonText="Add Category"
                />
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {categories.map((category) => (
          <TagCategory
            key={category.id}
            category={category}
            selectedTags={selectedTags}
            onTagToggle={handleTagToggle}
            onAddTag={handleAddTag}
            onRemoveTag={handleRemoveTag}
            onRemoveCategory={handleRemoveCategory}
          />
        ))}
      </div>

      <div className="my-10">
        <TagGenerator onAddTags={handleAddMultipleTags} categories={categories} />
      </div>

      <div className="my-10">
        <PromptGenerator selectedTags={selectedTags} />
      </div>

      <SelectedTagsBox selectedTags={selectedTags} />
    </div>
  )
}

