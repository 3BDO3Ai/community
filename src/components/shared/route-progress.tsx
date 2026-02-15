"use client"

import * as React from "react"
import { Suspense } from "react"
import { usePathname, useSearchParams } from "next/navigation"
import nProgress from "nprogress"

nProgress.configure({
  showSpinner: false,
  minimum: 0.08,
  trickleSpeed: 120
})

function isModifiedEvent(event: MouseEvent) {
  return event.metaKey || event.ctrlKey || event.shiftKey || event.altKey
}

function isExternalUrl(url: string) {
  try {
    const u = new URL(url, window.location.href)
    return u.origin !== window.location.origin
  } catch {
    return false
  }
}

function RouteProgressInner() {
  const pathname = usePathname()
  const searchParams = useSearchParams()

  React.useEffect(() => {
    nProgress.done()
  }, [pathname, searchParams?.toString()])

  React.useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented) return
      if (isModifiedEvent(event)) return

      const target = event.target as HTMLElement | null
      const anchor = target?.closest("a") as HTMLAnchorElement | null
      if (!anchor) return

      const href = anchor.getAttribute("href") || ""
      const targetAttr = anchor.getAttribute("target")
      const download = anchor.hasAttribute("download")

      if (targetAttr === "_blank" || download) return
      if (!href || href.startsWith("#")) return

      if (isExternalUrl(href)) return

      if (anchor.dataset.nprogress === "false") return

      nProgress.start()
    }

    const onPopState = () => {
      nProgress.start()
    }

    window.addEventListener("popstate", onPopState)
    document.addEventListener("click", onClick, true)

    return () => {
      window.removeEventListener("popstate", onPopState)
      document.removeEventListener("click", onClick, true)
    }
  }, [])

  return null
}

export default function RouteProgress() {
  return (
    <Suspense fallback={null}>
      <RouteProgressInner />
    </Suspense>
  )
}
