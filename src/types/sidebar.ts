import { LucideIcon } from "lucide-react"

export type SidebarUser = {
  name: string
  email: string
  avatar: string
}

export type SidebarTeam = {
  name: string
  logo: LucideIcon
  plan: string
}

export type SidebarNavItem = {
  title: string
  url: string
  icon?: LucideIcon
  isActive?: boolean
  items?: {
    title: string
    url: string
  }[]
}

export type SidebarProject = {
  name: string
  url: string
  icon: LucideIcon
}

export type SidebarData = {
  teams: SidebarTeam[]
  navMain: SidebarNavItem[]
  projects?: SidebarProject[]
}
