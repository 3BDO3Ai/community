"use client"

import { useState } from "react"
import { useTranslations } from "next-intl"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Upload } from "lucide-react"
import Image from "next/image"
import type { AccountSettingsForm } from "@/types/InstructorProfile"

interface AccountSettingsSectionProps {
  initialData?: Partial<AccountSettingsForm>
  onSubmit: (data: AccountSettingsForm) => Promise<void>
}

export function AccountSettingsSection({
  initialData,
  onSubmit
}: AccountSettingsSectionProps) {
  const t = useTranslations('common')
  const [formData, setFormData] = useState<AccountSettingsForm>({
    full_name: initialData?.full_name || "",
    name: initialData?.name || "",
    email: initialData?.email || "",
    title: initialData?.title || "",
    bio: initialData?.bio || "",
    avatarUrl: initialData?.avatarUrl,
    avatarFile: null
  })
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setFormData((prev) => ({ ...prev, avatarFile: file }))
      const reader = new FileReader()
      reader.onloadend = () => {
        setAvatarPreview(reader.result as string)
      }
      reader.readAsDataURL(file)
    }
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
      <div className="flex items-start justify-between gap-6">
        <div className="flex-1 space-y-4">
          <h2 className="text-2xl font-semibold text-[#0d0d0d] leading-[1.5]" style={{ fontFamily: 'Montserrat, sans-serif' }}>
            {t('accountSettings')}
          </h2>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <Label
                htmlFor="full_name"
                className="text-xs font-semibold text-[#0a1929] leading-[1.25]"
                style={{ fontFamily: 'Montserrat, sans-serif' }}
              >
                {t("fullName")}
              </Label>
              <Input
                id="full_name"
                name="full_name"
                value={formData.full_name}
                onChange={handleInputChange}
                placeholder="John Doe"
                className="h-9"
              />
            </div>
            <div className="space-y-1">
              <Label
                htmlFor="name"
                className="text-xs font-semibold text-[#0a1929] leading-[1.25]"
                style={{ fontFamily: 'Montserrat, sans-serif' }}
              >
                {t('username')}
              </Label>
              <Input
                id="name"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                placeholder="johndoe"
                className="h-9"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <Label
                htmlFor="email"
                className="text-xs font-semibold text-[#0a1929] leading-[1.25]"
                style={{ fontFamily: 'Montserrat, sans-serif' }}
              >
                {t('email')}
              </Label>
              <Input
                id="email"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleInputChange}
                placeholder="john@example.com"
                className="h-9"
              />
            </div>
            <div className="space-y-1">
              <Label
                htmlFor="title"
                className="text-xs font-semibold text-[#0a1929] leading-[1.25]"
                style={{ fontFamily: 'Montserrat, sans-serif' }}
              >
                {t('title')}
              </Label>
              <Input
                id="title"
                name="title"
                value={formData.title}
                onChange={handleInputChange}
                placeholder="Senior Developer"
                className="h-9"
              />
            </div>
          </div>

          <div className="space-y-1">
            <Label
              htmlFor="bio"
              className="text-xs font-semibold text-[#0a1929] leading-[1.25]"
              style={{ fontFamily: 'Montserrat, sans-serif' }}
            >
              {t('bio')}
            </Label>
            <Textarea
              id="bio"
              name="bio"
              value={formData.bio}
              onChange={handleInputChange}
              placeholder="Tell us about yourself..."
              className="min-h-[36px] resize-none"
            />
          </div>

          <Button
            type="submit"
            disabled={isLoading}
            className="bg-[#ff6636] hover:bg-[#ff6636]/90 text-white px-6 h-12 text-base font-semibold capitalize leading-[48px] tracking-[-0.128px]"
            style={{ fontFamily: 'Montserrat, sans-serif' }}
          >
            {isLoading ? "Saving..." : t('saveChanges')}
          </Button>
        </div>

        <div className="w-[270px] bg-[#f5f7fa] rounded-lg p-4 flex flex-col items-center gap-4">
          <div className="relative w-full">
            <div className="w-full h-[200px] rounded bg-gray-200 overflow-hidden">
              {avatarPreview || initialData?.avatarUrl ? (
                <Image
                  src={avatarPreview || initialData?.avatarUrl || ""}
                  alt="Profile"
                  width={238}
                  height={200}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-gray-400">
                  No Image
                </div>
              )}
            </div>
            <label
              htmlFor="avatar-upload"
              className="absolute bottom-0 left-0 right-0 bg-white/50 backdrop-blur-sm flex items-center justify-center gap-2 h-10 rounded cursor-pointer hover:bg-white/60 transition-colors"
            >
              <Upload className="w-6 h-6 text-white" />
              <span className="text-sm font-medium text-white leading-5 tracking-[-0.14px]" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                {t('uploadPhoto')}
              </span>
              <input
                id="avatar-upload"
                type="file"
                accept="image/*"
                onChange={handleAvatarChange}
                className="hidden"
              />
            </label>
          </div>
          <p className="text-xs text-[#666] text-center font-normal leading-[1.25]" style={{ fontFamily: 'Montserrat, sans-serif' }}>
            {t('imageSizeHint')}
          </p>
        </div>
      </div>
    </form>
  )
}
