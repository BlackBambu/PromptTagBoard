"use client"

import { useState } from "react"
import type { Tag as TagType } from "@/components/tag-board"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Copy, Check, X } from "lucide-react"
import { toast } from "@/components/ui/toaster"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

interface SelectedTagsBoxProps {
  selectedTags: TagType[]
}

export function SelectedTagsBox({ selectedTags }: SelectedTagsBoxProps) {
  const [copied, setCopied] = useState(false)
  const [separator, setSeparator] = useState(", ")
  const [prefix, setPrefix] = useState("")
  const [suffix, setSuffix] = useState("")

  const tagsText =
    selectedTags.length > 0 ? `${prefix}${selectedTags.map((tag) => tag.name).join(separator)}${suffix}` : ""

  const handleCopy = async () => {
    if (tagsText) {
      await navigator.clipboard.writeText(tagsText)
      setCopied(true)
      toast({
        title: "Copied to clipboard",
        description: "The selected tags have been copied to your clipboard.",
      })
      setTimeout(() => setCopied(false), 2000)
    }
  }

  const handleClearAll = () => {
    // We can't directly clear the tags here since they're passed as props
    // Instead, we'll show a toast to inform the user
    toast({
      title: "Clear tags",
      description: "To clear tags, deselect them individually from the categories above.",
    })
  }

  return (
    <Card className="border-green/20 bg-card card-hover-effect relative overflow-hidden">
      <div className="absolute inset-0 geometric-pattern-bg opacity-5"></div>
      <CardHeader className="pb-6">
        <CardTitle className="flex justify-between items-center text-foreground text-2xl">
          <span className="bg-clip-text text-transparent bg-green-gradient animate-gradient-flow">Selected Tags</span>
          {selectedTags.length > 0 && (
            <Button
              variant="outline"
              size="lg"
              onClick={handleClearAll}
              className="border-green/30 hover:border-green hover:bg-green/10 py-3 px-5"
            >
              <X className="h-5 w-5 mr-3 text-green" />
              Clear All
            </Button>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent className="relative z-10">
        <div className="space-y-6">
          <div className="flex flex-wrap gap-3 mb-6">
            {selectedTags.map((tag) => (
              <Badge key={tag.id} className="bg-green text-green-foreground px-4 py-2 text-base green-glow">
                {tag.name}
              </Badge>
            ))}
            {selectedTags.length === 0 && <p className="text-lg text-muted-foreground py-2">No tags selected</p>}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-6">
            <div>
              <label htmlFor="prefix" className="text-lg font-medium text-foreground block mb-2">
                Prefix
              </label>
              <Textarea
                id="prefix"
                placeholder="Add text before tags"
                className="h-14 resize-none bg-background border-green/20 focus:border-green/50 text-foreground py-3 px-4"
                value={prefix}
                onChange={(e) => setPrefix(e.target.value)}
              />
            </div>
            <div>
              <label htmlFor="separator" className="text-lg font-medium text-foreground block mb-2">
                Separator
              </label>
              <Textarea
                id="separator"
                placeholder="Separator between tags"
                className="h-14 resize-none bg-background border-green/20 focus:border-green/50 text-foreground py-3 px-4"
                value={separator}
                onChange={(e) => setSeparator(e.target.value)}
              />
            </div>
            <div>
              <label htmlFor="suffix" className="text-lg font-medium text-foreground block mb-2">
                Suffix
              </label>
              <Textarea
                id="suffix"
                placeholder="Add text after tags"
                className="h-14 resize-none bg-background border-green/20 focus:border-green/50 text-foreground py-3 px-4"
                value={suffix}
                onChange={(e) => setSuffix(e.target.value)}
              />
            </div>
          </div>

          <div className="flex flex-col space-y-4">
            <Textarea
              placeholder="Selected tags will appear here"
              className="min-h-[120px] bg-background border-green/20 focus:border-green/50 text-foreground py-3 px-4 text-base"
              value={tagsText}
              readOnly
            />
            <Button
              onClick={handleCopy}
              disabled={selectedTags.length === 0}
              className="self-end bg-green hover:bg-green-muted text-green-foreground py-3 px-5 text-base green-glow"
            >
              {copied ? (
                <>
                  <Check className="h-5 w-5 mr-3" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="h-5 w-5 mr-3" />
                  Copy to Clipboard
                </>
              )}
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

