"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"

import { useAppForm } from "@/components/form/app-form"
import { FieldGroup } from "@/components/ui/field"
import { Spinner } from "@/components/ui/spinner"
import {
  adminQueryKeys,
  changeAdminPasscodeApi,
  fetchAdminProfile,
  fetchAdminProjects,
  fetchAdminResume,
  fetchAdminSongs,
  fetchAdminStatus,
  getApiErrorMessage,
  logoutAdmin,
  useSessionExpired,
} from "@/lib/api-client"
import { changePasscodeSchema } from "@/lib/schemas"
import { AdminAuthGate } from "./AdminAuthGate"
import { AdminSidebar, type AdminTab } from "./AdminSidebar"
import { ProfileEditorTab } from "./ProfileEditorTab"
import { ProjectsEditorTab } from "./ProjectsEditorTab"
import { ResumeEditorTab } from "./ResumeEditorTab"
import { SongsEditorTab } from "./SongsEditorTab"

interface AdminWorkspaceProps {
  initialConfigured: boolean
  initialManagedByEnv: boolean
}

function SecurityForm() {
  const toastIdRef = React.useRef<string | number | undefined>(undefined)

  const passcodeMutation = useMutation({
    mutationFn: changeAdminPasscodeApi,
    onMutate: () => {
      toastIdRef.current = toast.loading("Updating passcode...")
    },
    onSuccess: () => {
      toast.success("Admin passcode updated.", { id: toastIdRef.current })
    },
    onError: (err) => {
      toast.error(getApiErrorMessage(err, "Failed to update passcode."), {
        id: toastIdRef.current,
      })
    },
  })

  const form = useAppForm({
    defaultValues: { currentPasscode: "", nextPasscode: "" },
    validators: { onSubmit: changePasscodeSchema },
    onSubmit: async ({ value }) => {
      try {
        await passcodeMutation.mutateAsync(value)
        form.reset()
      } catch {
        // Error toast handled in mutation onError
      }
    },
  })

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault()
        e.stopPropagation()
        void form.handleSubmit()
      }}
    >
      <FieldGroup>
        <form.AppField name="currentPasscode">
          {(field) => (
            <field.TextField
              label="Current Passcode"
              type="password"
              required
            />
          )}
        </form.AppField>

        <form.AppField name="nextPasscode">
          {(field) => (
            <field.TextField
              label="New Passcode (min 4 chars)"
              type="password"
              required
            />
          )}
        </form.AppField>

        <form.AppForm>
          <form.SubmitButton
            loadingLabel="Updating..."
            disabled={passcodeMutation.isPending}
          >
            Update Passcode
          </form.SubmitButton>
        </form.AppForm>
      </FieldGroup>
    </form>
  )
}

export function AdminWorkspace({
  initialConfigured,
  initialManagedByEnv,
}: AdminWorkspaceProps) {
  const router = useRouter()
  const queryClient = useQueryClient()
  const [configured, setConfigured] = React.useState(initialConfigured)
  const [authenticated, setAuthenticated] = React.useState(false)
  const [managedByEnv, setManagedByEnv] = React.useState(initialManagedByEnv)
  const [activeTab, setActiveTab] = React.useState<AdminTab>("about")

  // Shown over the workspace so unsaved edits survive signing in again
  const [expired, setExpired] = React.useState(false)
  useSessionExpired(() => {
    if (authenticated) setExpired(true)
  })

  // Always clear any lingering session cookie on fresh mount of /admin
  React.useEffect(() => {
    void logoutAdmin()
    queryClient.removeQueries({ queryKey: adminQueryKeys.profile })
    queryClient.removeQueries({ queryKey: adminQueryKeys.projects })
    queryClient.removeQueries({ queryKey: adminQueryKeys.songs })
    queryClient.removeQueries({ queryKey: adminQueryKeys.resume })
  }, [queryClient])

  const profileQuery = useQuery({
    queryKey: adminQueryKeys.profile,
    queryFn: fetchAdminProfile,
    enabled: authenticated,
  })

  const projectsQuery = useQuery({
    queryKey: adminQueryKeys.projects,
    queryFn: fetchAdminProjects,
    enabled: authenticated,
  })

  const songsQuery = useQuery({
    queryKey: adminQueryKeys.songs,
    queryFn: fetchAdminSongs,
    enabled: authenticated,
  })

  const resumeQuery = useQuery({
    queryKey: adminQueryKeys.resume,
    queryFn: fetchAdminResume,
    enabled: authenticated,
  })

  const todayKey = React.useMemo(
    () =>
      new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Kolkata",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
      }).format(new Date()),
    []
  )

  const handleAuthenticated = React.useCallback(async () => {
    const status = await fetchAdminStatus()
    setConfigured(status.configured)
    setManagedByEnv(status.managedByEnv)
    setAuthenticated(status.authenticated)
    if (status.authenticated) {
      await Promise.all([
        queryClient.fetchQuery({
          queryKey: adminQueryKeys.profile,
          queryFn: fetchAdminProfile,
        }),
        queryClient.fetchQuery({
          queryKey: adminQueryKeys.projects,
          queryFn: fetchAdminProjects,
        }),
        queryClient.fetchQuery({
          queryKey: adminQueryKeys.songs,
          queryFn: fetchAdminSongs,
        }),
        queryClient.fetchQuery({
          queryKey: adminQueryKeys.resume,
          queryFn: fetchAdminResume,
        }),
      ])
      router.refresh()
    }
  }, [queryClient, router])

  const logoutMutation = useMutation({
    mutationFn: logoutAdmin,
    onSuccess: () => {
      setAuthenticated(false)
      queryClient.removeQueries({ queryKey: adminQueryKeys.profile })
      queryClient.removeQueries({ queryKey: adminQueryKeys.projects })
      queryClient.removeQueries({ queryKey: adminQueryKeys.songs })
      queryClient.removeQueries({ queryKey: adminQueryKeys.resume })
      toast.success("Signed out.")
    },
  })

  if (!authenticated) {
    return (
      <main className="mx-auto flex min-h-screen w-full max-w-[1020px] items-center justify-center px-6 py-8">
        <div className="w-full">
          <AdminAuthGate
            configured={configured}
            managedByEnv={managedByEnv}
            onAuthenticated={handleAuthenticated}
          />
        </div>
      </main>
    )
  }

  const profile = profileQuery.data
  const projects = projectsQuery.data
  const songs = songsQuery.data ?? []

  if (!profile || !projects) {
    return (
      <main className="flex min-h-screen items-center justify-center">
        <Spinner className="size-6 text-tg-accent" />
      </main>
    )
  }

  return (
    <div
      data-native-cursor
      className="min-[1020px]:grid min-[1020px]:grid-cols-[260px_1fr]"
    >
      {expired && (
        <div className="fixed inset-0 z-[100] overflow-y-auto bg-tg-bg/95 px-6">
          <AdminAuthGate
            configured
            managedByEnv={managedByEnv}
            onAuthenticated={() => setExpired(false)}
          />
        </div>
      )}
      <AdminSidebar
        siteName={profile.siteName}
        activeTab={activeTab}
        experienceCount={profile.experienceTimeline.length}
        projectsCount={projects.length}
        songsCount={songs.length}
        onSelectTab={setActiveTab}
        onLogout={() => logoutMutation.mutate()}
      />

      <main
        className={`w-full px-4 py-5 pb-[max(2rem,env(safe-area-inset-bottom))] sm:px-8 sm:py-8 ${
          activeTab === "projects" ? "max-w-none" : "mx-auto max-w-[1260px]"
        }`}
      >
        <div className="space-y-6">
          {/* Editors stay mounted (hidden) so unsaved edits are kept */}
          <div
            hidden={
              activeTab !== "about" &&
              activeTab !== "experience" &&
              activeTab !== "education-skills"
            }
          >
            <ProfileEditorTab
              section={
                activeTab === "experience" || activeTab === "education-skills"
                  ? activeTab
                  : "about"
              }
              initialProfile={profile}
              onSaved={() => {
                router.refresh()
              }}
            />
          </div>

          <div hidden={activeTab !== "resume"}>
            <ResumeEditorTab
              resume={
                resumeQuery.isFetched
                  ? (resumeQuery.data ?? null)
                  : (profile.resume ?? null)
              }
              onResumeUpdated={() => {
                router.refresh()
              }}
            />
          </div>

          <div hidden={activeTab !== "projects"}>
            <ProjectsEditorTab
              projects={projects}
              githubUrlFallback={profile.githubUrl}
              onProjectsUpdated={() => {
                router.refresh()
              }}
            />
          </div>

          <div hidden={activeTab !== "songs"}>
            {songsQuery.data && (
              <SongsEditorTab
                songs={songs}
                todayKey={todayKey}
                onSongsUpdated={() => {
                  router.refresh()
                }}
              />
            )}
          </div>

          {activeTab === "security" && (
            <div className="space-y-6">
              <div className="border-b border-tg-border pb-4">
                <h1 className="font-heading text-2xl font-bold tracking-tight text-tg-strong">
                  Security &amp; Passcode
                </h1>
                <p className="mt-1 text-xs text-tg-muted">
                  Manage admin authentication credentials for your portfolio.
                </p>
              </div>

              <section className="tg-card max-w-lg space-y-4 p-5">
                <div>
                  <h2 className="font-heading text-lg font-bold text-tg-strong">
                    Admin Passcode
                  </h2>
                  <p className="mt-1 text-xs text-tg-muted">
                    Update the hashed passcode stored in{" "}
                    <code className="font-mono">admin_config</code>.
                  </p>
                </div>

                {managedByEnv ? (
                  <p className="rounded-lg border border-tg-border bg-tg-bg/60 p-3 font-mono text-xs text-tg-muted">
                    Authentication is currently overridden by{" "}
                    <code className="text-tg-accent">ADMIN_PASSWORD</code> in
                    your environment.
                  </p>
                ) : (
                  <SecurityForm />
                )}
              </section>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
