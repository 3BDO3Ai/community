import * as React from "react"
import { cn } from "@/lib/utils"

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        // Base
        "h-10 w-full min-w-0 rounded-md bg-white px-3 py-2 text-sm outline-none transition-[color,box-shadow,border-color]",
        "disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50",

        // Border + placeholder (base gray)
        "border border-secondary-foreground",
        "placeholder:text-secondary-foreground",

        // Focus (secondary)
        "focus-visible:border-secondary focus-visible:ring-2 focus-visible:ring-secondary/30 focus-visible:ring-offset-0",

        // Invalid
        "aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:ring-destructive/20",

        className
      )}
      {...props}
    />
  )
}

export { Input }
