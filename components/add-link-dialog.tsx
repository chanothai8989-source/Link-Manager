"use client"

import { forwardRef, useImperativeHandle, useState } from "react"
import { Plus, Link2, FileText } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { CATEGORIES, type LinkItem } from "@/lib/types"

export interface AddLinkDialogHandle {
  open: () => void
}

interface AddLinkDialogProps {
  onAdd: (link: Omit<LinkItem, "id" | "createdAt" | "favicon">) => void
}

export const AddLinkDialog = forwardRef<AddLinkDialogHandle, AddLinkDialogProps>(
  function AddLinkDialog({ onAdd }, ref) {
  const [open, setOpen] = useState(false)
  const [name, setName] = useState("")
  const [url, setUrl] = useState("")
  const [description, setDescription] = useState("")
  const [category, setCategory] = useState("")
  const [errors, setErrors] = useState<Record<string, string>>({})

  useImperativeHandle(ref, () => ({
    open: () => setOpen(true),
  }))

  function validate() {
    const newErrors: Record<string, string> = {}
    if (!url.trim()) newErrors.url = "Please enter a URL"
    if (!name.trim()) newErrors.name = "Please enter a name"
    if (!category) newErrors.category = "Please select a category"
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!validate()) return

    onAdd({
      name: name.trim(),
      url: url.trim(),
      description: description.trim(),
      category,
    })

    setName("")
    setUrl("")
    setDescription("")
    setCategory("")
    setErrors({})
    setOpen(false)
  }

  function handleOpenChange(newOpen: boolean) {
    setOpen(newOpen)
    if (!newOpen) {
      setErrors({})
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button className="gap-2 shadow-sm">
          <Plus className="size-4" />
          <span className="hidden sm:inline">Add Link</span>
          <span className="sm:hidden">Add</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[480px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <div className="flex size-8 items-center justify-center rounded-lg bg-secondary">
              <Link2 className="size-4 text-foreground" />
            </div>
            Add New Link
          </DialogTitle>
          <DialogDescription>
            Save a link or file to your collection.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          {/* URL */}
          <div className="flex flex-col gap-2">
            <Label htmlFor="url" className="text-sm font-medium">
              URL
            </Label>
            <div className="relative">
              <Link2 className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="url"
                placeholder="https://example.com"
                value={url}
                onChange={(e) => {
                  setUrl(e.target.value)
                  if (errors.url) setErrors((prev) => ({ ...prev, url: "" }))
                }}
                className="pl-9"
                autoComplete="off"
              />
            </div>
            {errors.url && (
              <p className="text-xs text-destructive">{errors.url}</p>
            )}
          </div>

          {/* Name */}
          <div className="flex flex-col gap-2">
            <Label htmlFor="name" className="text-sm font-medium">
              Name
            </Label>
            <div className="relative">
              <FileText className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="name"
                placeholder="My awesome link"
                value={name}
                onChange={(e) => {
                  setName(e.target.value)
                  if (errors.name)
                    setErrors((prev) => ({ ...prev, name: "" }))
                }}
                className="pl-9"
                autoComplete="off"
              />
            </div>
            {errors.name && (
              <p className="text-xs text-destructive">{errors.name}</p>
            )}
          </div>

          {/* Description */}
          <div className="flex flex-col gap-2">
            <Label htmlFor="description" className="text-sm font-medium">
              Description
              <span className="ml-1 text-muted-foreground font-normal">
                (optional)
              </span>
            </Label>
            <Textarea
              id="description"
              placeholder="Add a brief description..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              className="resize-none"
            />
          </div>

          {/* Category */}
          <div className="flex flex-col gap-2">
            <Label htmlFor="category" className="text-sm font-medium">
              Category
            </Label>
            <Select
              value={category}
              onValueChange={(val) => {
                setCategory(val)
                if (errors.category)
                  setErrors((prev) => ({ ...prev, category: "" }))
              }}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select a category" />
              </SelectTrigger>
              <SelectContent>
                {CATEGORIES.filter((c) => c.value !== "all").map((cat) => (
                  <SelectItem key={cat.value} value={cat.value}>
                    {cat.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.category && (
              <p className="text-xs text-destructive">{errors.category}</p>
            )}
          </div>

          <DialogFooter className="pt-2">
            <Button
              type="button"
              variant="ghost"
              onClick={() => handleOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit">Save Link</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
})
