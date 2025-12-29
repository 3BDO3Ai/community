import {
  LayoutDashboard,
  BookOpen,
  PieChart,
  Users,
  Settings
} from "lucide-react"

export const studentSidebar = {
  teams: [],
  navMain: [
    {
      title: "Dashboard",
      url: "/student",
      icon: LayoutDashboard
    },
    {
      title: "My Courses",
      url: "/student/courses",
      icon: BookOpen
    },
    {
      title: "Settings",
      url: "/student/settings",
      icon: Settings
    }
  ]
}

export const instructorSidebar = {
  teams: [],
  navMain: [
    {
      title: "Dashboard",
      url: "/instructor-dashboard/dashboard",
      icon: LayoutDashboard
    },
    {
      title: "Courses",
      url: "/instructor-dashboard/courses",
      icon: BookOpen
    },
    {
      title: "Projects",
      url: "/instructor-dashboard/projects",
      icon: Users
    },
    {
      title: "Students",
      url: "/instructor-dashboard/students",
      icon: Users
    },
    { title: "Users", url: "/instructor-dashboard/users", icon: Users }
  ]
}
