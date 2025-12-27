"use client"
import Footer from "@/components/Landing/Footer"
import ProfileForm from "@/components/Landing/forms/ProfileForm"
import Header from "@/components/Landing/Header"
import PageState from "@/components/shared/layout/PageState"
import { useProfile } from "@/hooks/auth/useProfile"
import React from "react"

export default function page() {
  const { data, isLoading, isError } = useProfile()
  if (data) {
    console.log(data)
  }
  return (
    <PageState
      isLoading={isLoading}
      isError={isError}
      errorMessage="Unable to load home page data"
    >
      <main className="min-h-screen flex flex-col">
        <Header />

        <div className="flex-1 flex items-center justify-center px-4">
          <ProfileForm user={data?.data} />
        </div>

        <Footer />
      </main>
    </PageState>
  )
}
