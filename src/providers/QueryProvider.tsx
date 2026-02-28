// "use client"
// import { QueryClient, QueryClientProvider } from "@tanstack/react-query"

// const queryClient = new QueryClient()

// export default function QueryProvider({
//   children
// }: {
//   children: React.ReactNode
// }) {
//   return (
//     <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
//   )
// }
"use client"

import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { ReactQueryDevtools } from "@tanstack/react-query-devtools"
import { ReactNode } from "react"

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,
      gcTime: 30 * 60 * 1000,
      retry: 2,
      refetchOnWindowFocus: true,
      refetchOnReconnect: true,
      refetchOnMount: true,
    },
  },
})

export default function QueryProvider({ children }: { children: ReactNode }) {
  return (
    <QueryClientProvider client={queryClient}>
      {children}
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  )
}
