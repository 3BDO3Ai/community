'use client'

import ReduxProvider from './ReduxProvider'
import QueryProvider from './QueryProvider'

export default function AppProviders({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <QueryProvider>
      <ReduxProvider>{children}</ReduxProvider>
    </QueryProvider>
  )
}