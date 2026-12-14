import { isAdminBypassEnabled } from "@/lib/auth"
import AdminLoginForm from "./login-form"

export const dynamic = "force-dynamic"

export default function AdminLoginPage() {
  const bypassEnabled = isAdminBypassEnabled()
  return <AdminLoginForm bypassEnabled={bypassEnabled} />
}
