"use client"
import PageState from "@/components/shared/layout/PageState"
import React from "react"

export default function page() {
  return (
    <PageState
      isLoading={false}
      isError={false}
      errorMessage="Unable to load home page data"
    >
      <div>dashboard</div>
    </PageState>
  )
}
