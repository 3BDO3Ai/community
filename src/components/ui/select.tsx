"use client"

import React, { createContext, useContext, useEffect, useRef, useState } from "react"

type SelectContextType = {
  value?: string
  onValueChange?: (v: string) => void
  open: boolean
  setOpen: (v: boolean) => void
}

const SelectContext = createContext<SelectContextType | null>(null)

export function Select({
  value,
  onValueChange,
  children,
}: React.PropsWithChildren<{
  value?: string
  onValueChange?: (v: string) => void
}>) {
  const [open, setOpen] = useState(false)
  return (
    <SelectContext.Provider value={{ value, onValueChange, open, setOpen }}>
      <div className="relative inline-block">{children}</div>
    </SelectContext.Provider>
  )
}

export function SelectTrigger({
  children,
  className,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  const ctx = useContext(SelectContext)
  if (!ctx) return null
  return (
    <button
      type="button"
      onClick={() => ctx.setOpen(!ctx.open)}
      className={className}
      {...props}
    >
      {children}
    </button>
  )
}

export function SelectValue({ children }: { children?: React.ReactNode }) {
  const ctx = useContext(SelectContext)
  if (!ctx) return null
  return <span>{children ?? ctx.value}</span>
}

export function SelectContent({
  children,
  side,
  className,
}: {
  children?: React.ReactNode
  side?: "top" | "bottom"
  className?: string
}) {
  const ctx = useContext(SelectContext)
  const ref = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (!ref.current) return
      if (!ref.current.contains(e.target as Node)) {
        ctx?.setOpen(false)
      }
    }
    if (ctx?.open) document.addEventListener("mousedown", onClick)
    return () => document.removeEventListener("mousedown", onClick)
  }, [ctx])

  if (!ctx) return null
  if (!ctx.open) return null

  return (
    <div
      ref={ref}
      className={className}
      style={{
        position: "absolute",
        zIndex: 50,
        marginBottom: side === "top" ? "0.25rem" : undefined,
        marginTop: side === "bottom" ? "0.25rem" : undefined,
      }}
    >
      <div className="rounded-md bg-white border shadow-sm">{children}</div>
    </div>
  )
}

export function SelectItem({
  value,
  children,
  className,
}: {
  value: string
  children?: React.ReactNode
  className?: string
}) {
  const ctx = useContext(SelectContext)
  if (!ctx) return null

  return (
    <div
      role="option"
      onClick={() => {
        ctx.onValueChange?.(value)
        ctx.setOpen(false)
      }}
      className={className}
      style={{ cursor: "pointer", padding: "0.25rem 0.5rem" }}
    >
      {children}
    </div>
  )
}