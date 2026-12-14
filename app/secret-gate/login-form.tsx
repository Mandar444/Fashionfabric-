"use client"

import { useState } from "react"
import { signIn } from "next-auth/react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { toast } from "sonner"

export default function AdminLoginForm({ bypassEnabled }: { bypassEnabled: boolean }) {
  const router = useRouter()
  const [email, setEmail] = useState(bypassEnabled ? "admin@fashionfabric.in" : "")
  const [password, setPassword] = useState("")
  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      const result = await signIn("credentials", {
        email: email || "admin@fashionfabric.in",
        password: password || (bypassEnabled ? "dev-bypass" : ""),
        redirect: false,
      })

      if (result?.error) {
        if (result.error === "ACCOUNT_LOCKED") {
          toast.error("Account locked due to too many failed attempts. Try again in 1 hour.")
        } else {
          toast.error("Invalid email or password")
        }
      } else {
        toast.success("Login successful!")
        router.push("/admin")
        router.refresh()
      }
    } catch (error) {
      toast.error("An error occurred during login")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="flex items-center justify-center min-h-screen bg-neutral-100 p-4">
      <Card className="w-full max-w-md shadow-xl border-t-4 border-t-[#00712C]">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl font-bold text-neutral-900">
            Admin Sign In
          </CardTitle>
          <CardDescription>
            Enter your admin email and password to continue.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {bypassEnabled && (
            <div className="mb-4 rounded-md border border-amber-300 bg-amber-50 p-3 text-xs text-amber-950">
              <p className="font-semibold">Temporary Dev Auth Bypass Active</p>
              <p className="mt-1">
                Database verification is bypassed locally. Enter any credentials and click Sign in, or jump straight to the dashboard.
              </p>
              <Button asChild variant="outline" size="sm" className="mt-2 w-full border-amber-400 bg-white hover:bg-amber-100">
                <Link href="/admin">Continue Directly to Admin Panel</Link>
              </Button>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                autoComplete="username"
                placeholder="admin@fashionfabric.in"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required={!bypassEnabled}
                disabled={isLoading}
                className="h-11"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                autoComplete="current-password"
                placeholder={bypassEnabled ? "Any password (bypass active)" : ""}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required={!bypassEnabled}
                disabled={isLoading}
                className="h-11"
              />
            </div>

            <Button
              type="submit"
              className="w-full h-11 text-lg bg-[#00712C] hover:bg-[#00712C]/90 font-semibold"
              disabled={isLoading}
            >
              {isLoading ? "Signing in..." : "Sign in"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}

