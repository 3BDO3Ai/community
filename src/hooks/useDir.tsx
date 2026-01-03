"use client"
import * as React from "react"

export function useDir() {
  const [dir, setDir] = React.useState<"ltr" | "rtl">("ltr")

  React.useEffect(() => {
    const el = document.documentElement
    const read = () => (el.getAttribute("dir") === "rtl" ? "rtl" : "ltr")
    setDir(read())

    const obs = new MutationObserver(() => setDir(read()))
    obs.observe(el, { attributes: true, attributeFilter: ["dir"] })
    return () => obs.disconnect()
  }, [])

  return dir
}
