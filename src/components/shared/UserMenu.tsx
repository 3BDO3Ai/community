"use client"

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from "@/components/ui/dropdown-menu"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { LogOut, User } from "lucide-react"
import { useRouter } from "@/i18n/routing"
import { useLogout } from "@/hooks/auth/useLogout"

export default function UserMenu() {
  const { mutate: logout } = useLogout()
  const router = useRouter()
  const role =
    typeof window !== "undefined" ? localStorage.getItem("userRole") : null
  const isInstructor = ["teacher", "supervisor", "instructor"].includes(
    String(role ?? "").toLowerCase()
  )
  const handleLogout = () => {
    logout()
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="outline-none">
        <Avatar className="cursor-pointer">
          <AvatarImage src="/images/avatar.png" alt="User" />
          <AvatarFallback>U</AvatarFallback>
        </Avatar>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-40">
        <DropdownMenuItem
          onClick={() => {
            if (isInstructor) {
              router.push("/admin/instructor/profile")
            } else {
              router.push("/student/dashboard/settings")
            }
          }}
          className="cursor-pointer"
        >
          <User className="w-4 h-4 mr-2" />
          Profile
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={() => {
            if (isInstructor) {
              router.push("/admin/instructor/courses")
            } else {
              router.push("/student/dashboard")
            }
          }}
          className="cursor-pointer"
        >
          <User className="w-4 h-4 mr-2" />
          Dashboard
        </DropdownMenuItem>

        <DropdownMenuItem
          onClick={handleLogout}
          className="cursor-pointer text-red-500"
        >
          <LogOut className="w-4 h-4 mr-2" />
          Logout
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
