"use client"

import type { Session } from "next-auth"
import { SessionProvider } from "next-auth/react"

export default function AuthProvider({
  children,
  session,
  disableRefetch = false,
}: {
  children: React.ReactNode
  session?: Session | null
  disableRefetch?: boolean
}) {
  return (
    <SessionProvider
      session={session}
      refetchInterval={0}
      refetchOnWindowFocus={!disableRefetch}
    >
      {children}
    </SessionProvider>
  )
}
