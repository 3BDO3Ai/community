"use client"

import { useState } from "react"
import { useTranslations } from "next-intl"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Eye, EyeOff } from "lucide-react"
import type { ChangePasswordForm } from "@/types/InstructorProfile"

interface ChangePasswordSectionProps {
  onSubmit: (data: ChangePasswordForm) => Promise<void>
}

export function ChangePasswordSection({
  onSubmit
}: ChangePasswordSectionProps) {
  const t = useTranslations('common')
  const [formData, setFormData] = useState<ChangePasswordForm>({
    current_password: "",
    new_password: "",
    new_password_confirmation: ""
  })
  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false
  })
  const [isLoading, setIsLoading] = useState(false)

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const togglePasswordVisibility = (field: "current" | "new" | "confirm") => {
    setShowPasswords((prev) => ({ ...prev, [field]: !prev[field] }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    try {
      await onSubmit(formData)
      // Reset form on success
      setFormData({
        current_password: "",
        new_password: "",
        new_password_confirmation: ""
      })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <h2 className="text-2xl font-semibold text-[#0d0d0d] leading-[1.5]" style={{ fontFamily: 'Montserrat, sans-serif' }}>
        {t('changePassword')}
      </h2>

      <div className="space-y-4 max-w-[386px]">
        {/* Current Password */}
        <div className="space-y-1">
          <Label
            htmlFor="current_password"
            className="text-xs font-semibold text-[#0a1929] leading-[1.25]"
            style={{ fontFamily: 'Montserrat, sans-serif' }}
          >
            {t('currentPassword')}
          </Label>
          <div className="relative">
            <Input
              id="current_password"
              name="current_password"
              type={showPasswords.current ? "text" : "password"}
              value={formData.current_password}
              onChange={handleInputChange}
              placeholder="••••••••"
              className="h-9 pr-10"
              required
            />
            <button
              type="button"
              onClick={() => togglePasswordVisibility("current")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
            >
              {showPasswords.current ? (
                <EyeOff className="w-4 h-4" />
              ) : (
                <Eye className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>

        {/* New Password */}
        <div className="space-y-1">
          <Label
            htmlFor="new_password"
            className="text-xs font-semibold text-[#0a1929] leading-[1.25]"
            style={{ fontFamily: 'Montserrat, sans-serif' }}
          >
            {t('newPassword')}
          </Label>
          <div className="relative">
            <Input
              id="new_password"
              name="new_password"
              type={showPasswords.new ? "text" : "password"}
              value={formData.new_password}
              onChange={handleInputChange}
              placeholder="••••••••"
              className="h-9 pr-10"
              required
            />
            <button
              type="button"
              onClick={() => togglePasswordVisibility("new")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
            >
              {showPasswords.new ? (
                <EyeOff className="w-4 h-4" />
              ) : (
                <Eye className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>

        {/* Confirm Password */}
        <div className="space-y-1">
          <Label
            htmlFor="new_password_confirmation"
            className="text-xs font-semibold text-[#0a1929] leading-[1.25]"
            style={{ fontFamily: 'Montserrat, sans-serif' }}
          >
            {t('confirmPassword')}
          </Label>
          <div className="relative">
            <Input
              id="new_password_confirmation"
              name="new_password_confirmation"
              type={showPasswords.confirm ? "text" : "password"}
              value={formData.new_password_confirmation}
              onChange={handleInputChange}
              placeholder="••••••••"
              className="h-9 pr-10"
              required
            />
            <button
              type="button"
              onClick={() => togglePasswordVisibility("confirm")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
            >
              {showPasswords.confirm ? (
                <EyeOff className="w-4 h-4" />
              ) : (
                <Eye className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>

        {/* Save Button */}
        <Button
          type="submit"
          disabled={isLoading}
          className="bg-[#ff6636] hover:bg-[#ff6636]/90 text-white px-6 h-12 text-base font-semibold capitalize leading-[48px] tracking-[-0.128px]"
          style={{ fontFamily: 'Montserrat, sans-serif' }}
        >
          {isLoading ? `${t('changing')}...` : t('changePassword')}
        </Button>
      </div>
    </form>
  )
}
