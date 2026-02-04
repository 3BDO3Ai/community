export interface Subcategory {
  id: number
  title: string
  icon: string | null
}

export interface Category {
  id: number
  title: string
  icon: string | null
  color: string | null
  subcategories: Subcategory[]
}