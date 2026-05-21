export interface LinkItem {
  id: string
  name: string
  url: string
  description: string
  category: string
  createdAt: Date
  favicon?: string
}

export const CATEGORIES = [
  { value: "all", label: "All" },
  { value: "work", label: "Work" },
  { value: "personal", label: "Personal" },
  { value: "learning", label: "Learning" },
  { value: "design", label: "Design" },
  { value: "dev", label: "Development" },
  { value: "social", label: "Social" },
  { value: "other", label: "Other" },
] as const

export type CategoryValue = (typeof CATEGORIES)[number]["value"]
