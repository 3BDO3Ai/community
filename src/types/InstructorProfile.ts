export interface AccountSettingsForm {
  full_name: string
  name: string
  email: string
  title: string
  bio: string
  avatarUrl?: string
  avatarFile?: File | null
}

export interface ChangePasswordForm {
  current_password: string
  new_password: string
  new_password_confirmation: string
}

export interface SocialLinksForm {
  facebook: string
  twitter: string
  linkedin: string
}
