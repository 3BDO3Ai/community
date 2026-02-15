"use client"

import * as React from "react"
import * as PopoverPrimitive from "@radix-ui/react-popover"
import { cn } from "@/lib/utils"
import { Button } from "./button"

interface PopConfirmProps {
  title: string
  className?: string
  description?: string
  onConfirm: () => void
  onCancel?: () => void
  confirmText?: string
  cancelText?: string
  loadingText?: string
  confirmLoading?: boolean
  children?: React.ReactNode
  open?: boolean
  onOpenChange?: (open: boolean) => void
  side?: "top" | "right" | "bottom" | "left"
  align?: "start" | "center" | "end"
  /** When true, renders as a centered overlay without a trigger */
  modal?: boolean
}

export function PopConfirm({
  className,
  title,
  description,
  onConfirm,
  onCancel,
  confirmText = "Delete",
  cancelText = "Cancel",
  loadingText = "Deleting...",
  confirmLoading = false,
  children,
  open,
  onOpenChange,
  side = "top",
  align = "center",
  modal = false
}: PopConfirmProps) {
  const [internalOpen, setInternalOpen] = React.useState(false)

  const isControlled = open !== undefined
  const isOpen = isControlled ? open : internalOpen

  const handleOpenChange = (newOpen: boolean) => {
    if (!isControlled) {
      setInternalOpen(newOpen)
    }
    onOpenChange?.(newOpen)
  }

  const handleCancel = () => {
    handleOpenChange(false)
    onCancel?.()
  }

  const handleConfirm = () => {
    onConfirm()
  }

  const content = (
    <div className="space-y-2">
      <p className="text-sm font-medium">{title}</p>
      {description && (
        <p className="text-sm text-muted-foreground">{description}</p>
      )}
      <div className="flex justify-end gap-2 pt-2">
        <Button
          variant="outline"
          size="sm"
          onClick={handleCancel}
          disabled={confirmLoading}
        >
          {cancelText}
        </Button>
        <Button
          // variant="destructive"
          size="sm"
          onClick={handleConfirm}
          disabled={confirmLoading}
        >
          {confirmLoading ? loadingText : confirmText}
        </Button>
      </div>
    </div>
  )

  // Modal mode - centered overlay without trigger
  if (modal) {
    if (!isOpen) return null

    return (
      <div className="fixed inset-0 z-[9999] flex items-center justify-center">
        <div className="fixed inset-0 bg-black/50" onClick={handleCancel} />
        <div
          className={cn(
            "relative z-[9999] w-72 rounded-md bg-popover p-4 text-popover-foreground shadow-md",
            "animate-in fade-in-0 zoom-in-95",
            className
          )}
        >
          {content}
        </div>
      </div>
    )
  }

  // Standard popover mode with trigger
  return (
    <PopoverPrimitive.Root open={isOpen} onOpenChange={handleOpenChange}>
      {children && (
        <PopoverPrimitive.Trigger asChild>{children}</PopoverPrimitive.Trigger>
      )}
      <PopoverPrimitive.Portal>
        <PopoverPrimitive.Content
          side={side}
          align={align}
          sideOffset={8}
          className={cn(
            "z-50 w-72 rounded-md border bg-popover p-4 text-popover-foreground shadow-md outline-none",
            "data-[state=open]:animate-in data-[state=closed]:animate-out",
            "data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0",
            "data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95",
            "data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2",
            "data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2"
          )}
        >
          {content}
        </PopoverPrimitive.Content>
      </PopoverPrimitive.Portal>
    </PopoverPrimitive.Root>
  )
}
