"use client"

import { useEffect, useState } from "react"
import { AccountSettingsSection } from "./AccountSettingsSection"
import { SocialLinksSection } from "./SocialLinksSection"
import { ChangePasswordSection } from "./ChangePasswordSection"
import {
  getInstructorProfile,
  updateInstructorProfile,
  changePassword,
  updateSocialLinks,
  type InstructorProfile as IInstructorProfile
} from "@/services/instructor/profile.api"
import { uploadImage } from "@/services/instructor/upload.api"
import type {
  AccountSettingsForm,
  ChangePasswordForm,
  SocialLinksForm
} from "@/types/InstructorProfile"
import { toast } from "sonner"

export function InstructorProfile() {
  const [profile, setProfile] = useState<IInstructorProfile | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    loadProfile()
  }, [])

  const loadProfile = async () => {
    try {
      const data = await getInstructorProfile()
      setProfile(data)
    } catch (error) {
      toast.error("Failed to load profile data")
    } finally {
      setIsLoading(false)
    }
  }

  const handleAccountSettingsSubmit = async (data: AccountSettingsForm) => {
    try {
      let avatarUrl = profile?.avatar

      // Upload avatar if a new one was selected
      if (data.avatarFile) {
        avatarUrl = await uploadImage(data.avatarFile, "profiles")
      }

      const updateData = {
        full_name: data.full_name,
        name: data.name,
        email: data.email,
        title: data.title,
        bio: data.bio,
        avatar: avatarUrl
      }

      const updatedProfile = await updateInstructorProfile(updateData)
      setProfile(updatedProfile)
      toast.success("Profile updated successfully!")
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to update profile")
    }
  }

  const handleSocialLinksSubmit = async (data: SocialLinksForm) => {
    try {
      const updatedProfile = await updateSocialLinks(data)
      setProfile(updatedProfile)
      toast.success("Social links updated successfully!")
    } catch (error: any) {
      toast.error(
        error.response?.data?.message || "Failed to update social links"
      )
    }
  }

  const handleChangePasswordSubmit = async (data: ChangePasswordForm) => {
    try {
      // Validate passwords match
      if (data.new_password !== data.new_password_confirmation) {
        toast.error("New passwords do not match")
        return
      }

      await changePassword(data)
      toast.success("Password changed successfully!")
    } catch (error: any) {
      toast.error(
        error.response?.data?.message || "Failed to change password"
      )
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading profile...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-2xl p-4 space-y-6">
      {/* Account Settings */}
      <AccountSettingsSection
        initialData={
          profile
            ? {
                full_name: profile.full_name,
                name: profile.name,
                email: profile.email,
                title: profile.title,
                bio: profile.bio,
                avatarUrl: profile.avatar
              }
            : undefined
        }
        onSubmit={handleAccountSettingsSubmit}
      />

      {/* Divider */}
      <div className="border-t border-gray-200" />

      {/* Social Profile */}
      <SocialLinksSection
        initialData={
          profile
            ? {
                facebook: profile.facebook,
                twitter: profile.twitter,
                linkedin: profile.linkedin
              }
            : undefined
        }
        onSubmit={handleSocialLinksSubmit}
      />

      {/* Divider */}
      <div className="border-t border-gray-200" />

      {/* Change Password */}
      <ChangePasswordSection onSubmit={handleChangePasswordSubmit} />
    </div>
  )
}
