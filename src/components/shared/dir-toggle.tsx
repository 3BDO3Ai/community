"use client"

import * as React from "react"
import { Button } from "@/components/ui/button"

const DIR_COOKIE = "app_dir"
const ONE_YEAR = 60 * 60 * 24 * 365

function setDirCookie(dir: "ltr" | "rtl") {
  document.cookie = `${DIR_COOKIE}=${dir}; path=/; max-age=${ONE_YEAR}; samesite=lax`
}

export function DirToggle() {
  const [dir, setDir] = React.useState<"ltr" | "rtl">("ltr")

  React.useEffect(() => {
    const current =
      document.documentElement.getAttribute("dir") === "rtl" ? "rtl" : "ltr"
    setDir(current)
  }, [])

  const changeDir = (next: "ltr" | "rtl") => {
    document.documentElement.setAttribute("dir", next)
    setDir(next)
    setDirCookie(next)
  }

  return (
    <div className="flex items-center gap-2">
      <Button
        size="sm"
        variant={dir === "ltr" ? "default" : "outline"}
        onClick={() => changeDir("ltr")}
      >
        LTR
      </Button>

      <Button
        size="sm"
        variant={dir === "rtl" ? "default" : "outline"}
        onClick={() => changeDir("rtl")}
      >
        RTL
      </Button>
    </div>
  )
}
