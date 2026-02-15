import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// Safely normalize optional image sources to avoid runtime errors.
// Returns undefined when the input is falsy so callers can render fallbacks.
export function safeImageSrc(src?: string) {
  if (!src || typeof src !== "string") return undefined
  return src
}
