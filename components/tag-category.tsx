"use client"

import { useState } from "react"
import { Tag } from "@/components/tag"
import { AddTagForm } from "@/components/add-tag-form"
import type { Category, Tag as TagType } from "@/components/tag-board"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { PlusCircle, Trash2 } from "lucide-react"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"

interface TagCategoryProps {
  category: Category
  selectedTags: TagType[]
  onTagToggle: (tag: TagType) => void
  onAddTag: (categoryId: string, tagName: string) => void
  onRemoveTag: (categoryId: string, tagId: string) => void
  onRemoveCategory: (categoryId: string) => void
}

export function TagCategory({
  category,
  selectedTags,
  onTagToggle,
  onAddTag,
  onRemoveTag,
  onRemoveCategory,
}: TagCategoryProps) {
  const [isAddingTag, setIsAddingTag] = useState(false)

  return (
    <Card className="border-border bg-card card-hover-effect">
      <CardHeader className="pb-4">
        <div className="flex justify-between items-center">
          <CardTitle className="text-foreground text-2xl">{category.name}</CardTitle>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="ghost" size="icon" className="h-10 w-10 text-muted-foreground hover:text-destructive">
                <Trash2 className="h-5 w-5" />
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent className="bg-background border-border p-6">
              <AlertDialogHeader>
                <AlertDialogTitle className="text-foreground text-xl">Are you sure?</AlertDialogTitle>
                <AlertDialogDescription className="text-muted-foreground text-base">
                  This will delete the "{category.name}" category and all its tags.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter className="mt-6 gap-4">
                <AlertDialogCancel className="bg-background text-foreground border-border hover:bg-accent text-base py-3 px-5">
                  Cancel
                </AlertDialogCancel>
                <AlertDialogAction
                  onClick={() => onRemoveCategory(category.id)}
                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90 text-base py-3 px-5"
                >
                  Delete
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex flex-wrap gap-3 mb-6">
          {category.tags.map((tag) => (
            <Tag
              key={tag.id}
              tag={tag}
              isSelected={selectedTags.some((t) => t.id === tag.id)}
              onToggle={() => onTagToggle(tag)}
              onRemove={() => onRemoveTag(category.id, tag.id)}
            />
          ))}
          {category.tags.length === 0 && <p className="text-lg text-muted-foreground py-2">No tags yet</p>}
        </div>

        {isAddingTag ? (
          <AddTagForm
            onSubmit={(name) => {
              onAddTag(category.id, name)
              setIsAddingTag(false)
            }}
            onCancel={() => setIsAddingTag(false)}
            placeholder="Tag name"
            buttonText="Add"
          />
        ) : (
          <Button
            variant="outline"
            size="lg"
            className="w-full border-green/30 hover:border-green hover:bg-green/10 py-4 text-base group"
            onClick={() => setIsAddingTag(true)}
          >
            <PlusCircle className="h-6 w-6 mr-3 text-green group-hover:text-green" />
            Add Tag
          </Button>
        )}
      </CardContent>
    </Card>
  )
}

