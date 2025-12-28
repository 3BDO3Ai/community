"use client"

import {
  BadgeCheck,
  Bell,
  ChevronsUpDown,
  CreditCard,
  LogOut,
  Sparkles,
} from "lucide-react"

import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  SidebarMenu,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar"

import { useLogout } from "@/hooks/auth/useLogout"
import { useDispatch } from "react-redux"
import { logout as logoutAction } from "@/store/slices/auth.slice"

type User = {
  name: string
  email: string
  avatar: string
}

export function NavUser({ user }: { user: User }) {
  const { isMobile } = useSidebar()
  const dispatch = useDispatch()
  const { mutate: logout } = useLogout()

  const handleLogout = () => {
    dispatch(logoutAction())
    logout()
  }

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              className="flex w-full items-center gap-2 rounded-lg p-2 text-left hover:bg-sidebar-accent"
            >
              <Avatar className="h-8 w-8 rounded-lg">
                <AvatarImage src={"/images/avatar.png"} />
                <AvatarFallback>{"Name"}</AvatarFallback>
              </Avatar>

              <div className="flex-1 overflow-hidden">
                <p className="truncate text-sm font-medium">{"Name"}</p>
                <p className="truncate text-xs text-muted-foreground">
                  {"Email"}
                </p>
              </div>

              <ChevronsUpDown className="ml-auto h-4 w-4" />
            </button>
          </DropdownMenuTrigger>

          <DropdownMenuContent
            side={isMobile ? "bottom" : "right"}
            align="end"
            sideOffset={6}
            className="min-w-56 rounded-lg"
          >
            <DropdownMenuLabel>
              Signed in as
              <div className="truncate text-sm font-medium">
                {"email"}
              </div>
            </DropdownMenuLabel>

            <DropdownMenuSeparator />

            <DropdownMenuGroup>
              <DropdownMenuItem>
                <BadgeCheck className="mr-2 h-4 w-4" />
                Account
              </DropdownMenuItem>
              <DropdownMenuItem>
                <CreditCard className="mr-2 h-4 w-4" />
                Billing
              </DropdownMenuItem>
              <DropdownMenuItem>
                <Bell className="mr-2 h-4 w-4" />
                Notifications
              </DropdownMenuItem>
            </DropdownMenuGroup>

            <DropdownMenuSeparator />

            <DropdownMenuItem
              onClick={handleLogout}
              className="text-red-600 focus:text-red-600"
            >
              <LogOut className="mr-2 h-4 w-4" />
              Log out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  )
}
