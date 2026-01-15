"use client"

import DOMPurify from "dompurify"

export function SafeHtml({ html }: { html?: string | null }) {
  const clean = DOMPurify.sanitize(html ?? "", {
    USE_PROFILES: { html: true }
  })
  return <div dangerouslySetInnerHTML={{ __html: clean }} />
}
