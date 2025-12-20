"use client"

import { useTranslations } from "next-intl"
import LocaleSwitcher from "@/components/shared/LocaleSwitcher"
import { Button } from "@/components/ui/button"
import Header from "@/components/Landing/Header"
import Footer from "@/components/Landing/Footer"
import LoginForm from "@/components/Landing/forms/LoginForm"

export default function LoginPage() {
  const t = useTranslations("login")

  return (
    <main className="min-h-screen flex flex-col">
      <Header />

      <div className="flex-1 flex items-center justify-center px-4">
        <LoginForm />
      </div>

      <Footer />
    </main>
  )
}
