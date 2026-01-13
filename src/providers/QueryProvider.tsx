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

const queryClient = new QueryClient()

export default function QueryProvider({ children }: { children: ReactNode }) {
  return (
    <QueryClientProvider client={queryClient}>
      {children}
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  )
}
