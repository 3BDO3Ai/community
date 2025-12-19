'use client'

import { ReactNode } from 'react'
import { FullPageLoader } from './FullPageLoader'
import { FullPageError } from './FullPageError'

interface PageStateProps {
  isLoading: boolean
  isError?: boolean
  errorMessage?: string
  children: ReactNode
}

export default function PageState({
  isLoading,
  isError,
  errorMessage,
  children,
}: PageStateProps) {
  if (isLoading) {
    return <FullPageLoader />
  }

  if (isError) {
    return <FullPageError message={errorMessage} />
  }

  return <>{children}</>
}
