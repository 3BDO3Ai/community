"use client"

import { useState } from "react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import type { SocialLinksForm } from "@/types/InstructorProfile"

interface SocialLinksSectionProps {
  initialData?: Partial<SocialLinksForm>
  onSubmit: (data: SocialLinksForm) => Promise<void>
}

export function SocialLinksSection({
  initialData,
  onSubmit
}: SocialLinksSectionProps) {
  const [formData, setFormData] = useState<SocialLinksForm>({
    facebook: initialData?.facebook || "",
    twitter: initialData?.twitter || "",
    linkedin: initialData?.linkedin || ""
  })
  const [isLoading, setIsLoading] = useState(false)

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    try {
      await onSubmit(formData)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="space-y-5">
        <div className="space-y-1.5">
          <Label
            htmlFor="linkedin"
            className="text-sm font-normal text-[#1d2026] leading-[22px] tracking-[-0.14px]"
            style={{ fontFamily: 'Montserrat, sans-serif' }}
          >
            LinkedIn
          </Label>
          <Input
            id="linkedin"
            name="linkedin"
            type="url"
            value={formData.linkedin}
            onChange={handleInputChange}
            placeholder="https://linkedin.com/in/profile"
            className="h-12"
          />
        </div>

        <Button
          type="submit"
          disabled={isLoading}
          className="bg-[#ff6636] hover:bg-[#ff6636]/90 text-white px-6 h-12 text-base font-semibold capitalize leading-[48px] tracking-[-0.128px]"
          style={{ fontFamily: 'Montserrat, sans-serif' }}
        >
          {isLoading ? "Saving..." : "Save Changes"}
        </Button>
      </div>
    </form>
  )
}
