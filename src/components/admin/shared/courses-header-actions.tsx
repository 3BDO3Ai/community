"use client"

import * as React from "react"
import { Button } from "@/components/ui/button"
import { Plus, ChevronDown } from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem
} from "@/components/ui/dropdown-menu"

export default function CoursesHeaderActions() {
  const exportPdf = () => {
    console.log("Export PDF")
  }

  const exportCsv = () => {
    console.log("Export CSV")
  }

  const createCourse = () => {
    console.log("Create Course")
  }

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger className="border-base-gray bg-white" asChild>
          <Button variant="outline" className="gap-2">
            Export Course Report <ChevronDown className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>

        <DropdownMenuContent align="end">
          <DropdownMenuItem onClick={exportPdf}>Export PDF</DropdownMenuItem>
          <DropdownMenuItem onClick={exportCsv}>Export CSV</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <Button className="gap-2 bg-secondary" onClick={createCourse}>
        <Plus className="h-4 w-4" /> Create New Course
      </Button>
    </>
  )
}
