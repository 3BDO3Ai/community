"use client"
import Footer from "@/components/Landing/Footer"
import Header from "@/components/Landing/Header"
import SignupContainer from "@/components/signUp/SignupContainer"
import React from "react"

export default function page() {
  return (
    <main className="min-h-screen flex flex-col">
      <Header />

      <div className="flex-1 flex items-center justify-center px-4">
        <SignupContainer />
      </div>

      <Footer />
    </main>
  )
}
