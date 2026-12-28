import type { Metadata } from "next"

import { AdminWorkspace } from "@/components/admin/AdminWorkspace"
import { getAdminSessionStatus } from "@/lib/admin-auth"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Admin Studio — Portfolio CMS",
  description: "Edit profile, experience, education, skills, and projects.",
  robots: { index: false, follow: false },
}

export default async function AdminPage() {
  const session = await getAdminSessionStatus()

  return (
    <AdminWorkspace
      initialConfigured={session.configured}
      initialManagedByEnv={session.managedByEnv}
    />
  )
}
