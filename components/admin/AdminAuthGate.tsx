"use client"

import * as React from "react"
import Link from "next/link"
import { useMutation } from "@tanstack/react-query"
import { ArrowLeft, KeyRound, Lock, ShieldCheck } from "lucide-react"
import { toast } from "sonner"

import { useAppForm } from "@/components/form/app-form"
import { FieldGroup } from "@/components/ui/field"
import { getApiErrorMessage, loginAdmin, setupAdmin } from "@/lib/api-client"
import { adminLoginSchema, adminSetupSchema } from "@/lib/schemas"

interface AdminAuthGateProps {
  configured: boolean
  managedByEnv: boolean
  onAuthenticated: () => Promise<void> | void
}

function LoginForm({
  onAuthenticated,
}: {
  onAuthenticated: () => Promise<void> | void
}) {
  const [serverError, setServerError] = React.useState<string | null>(null)

  const loginMutation = useMutation({
    mutationFn: (passcode: string) => loginAdmin(passcode),
    onSuccess: async () => {
      toast.success("Signed in.")
      await onAuthenticated()
    },
    onError: (err) => {
      setServerError(getApiErrorMessage(err, "Authentication failed."))
    },
  })

  const form = useAppForm({
    defaultValues: { passcode: "" },
    validators: { onSubmit: adminLoginSchema },
    onSubmit: async ({ value }) => {
      setServerError(null)
      await loginMutation.mutateAsync(value.passcode).catch(() => {})
    },
  })

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        e.stopPropagation()
        void form.handleSubmit()
      }}
    >
      <FieldGroup>
        <form.AppField name="passcode">
          {(field) => (
            <field.InputGroupField
              label="Admin Passcode"
              type="password"
              autoFocus
              placeholder="Enter passcode"
              startAddon={<KeyRound className="size-4" />}
              required
            />
          )}
        </form.AppField>

        {serverError && (
          <div
            role="alert"
            className="rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive"
          >
            {serverError}
          </div>
        )}

        <form.AppForm>
          <form.SubmitButton
            size="lg"
            loadingLabel="Signing in..."
            disabled={loginMutation.isPending}
            className="w-full"
          >
            Sign in
          </form.SubmitButton>
        </form.AppForm>
      </FieldGroup>
    </form>
  )
}

function SetupForm({
  onAuthenticated,
}: {
  onAuthenticated: () => Promise<void> | void
}) {
  const [serverError, setServerError] = React.useState<string | null>(null)

  const setupMutation = useMutation({
    mutationFn: (passcode: string) => setupAdmin(passcode),
    onSuccess: async () => {
      toast.success("Passcode created.")
      await onAuthenticated()
    },
    onError: (err) => {
      setServerError(getApiErrorMessage(err, "Setup failed."))
    },
  })

  const form = useAppForm({
    defaultValues: { passcode: "", confirmPasscode: "" },
    validators: { onSubmit: adminSetupSchema },
    onSubmit: async ({ value }) => {
      setServerError(null)
      await setupMutation.mutateAsync(value.passcode).catch(() => {})
    },
  })

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        e.stopPropagation()
        void form.handleSubmit()
      }}
    >
      <FieldGroup>
        <form.AppField name="passcode">
          {(field) => (
            <field.InputGroupField
              label="New Passcode (min 4 chars)"
              type="password"
              autoFocus
              placeholder="Create passcode"
              startAddon={<KeyRound className="size-4" />}
              required
            />
          )}
        </form.AppField>

        <form.AppField name="confirmPasscode">
          {(field) => (
            <field.TextField
              label="Confirm Passcode"
              type="password"
              placeholder="Re-enter passcode"
              required
            />
          )}
        </form.AppField>

        {serverError && (
          <div
            role="alert"
            className="rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive"
          >
            {serverError}
          </div>
        )}

        <form.AppForm>
          <form.SubmitButton
            size="lg"
            loadingLabel="Creating..."
            disabled={setupMutation.isPending}
            className="w-full"
          >
            Create Passcode &amp; Enter
          </form.SubmitButton>
        </form.AppForm>
      </FieldGroup>
    </form>
  )
}

export function AdminAuthGate({
  configured,
  managedByEnv,
  onAuthenticated,
}: AdminAuthGateProps) {
  return (
    <div className="mx-auto max-w-md py-10 sm:py-16">
      <div className="mb-5">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 font-mono text-xs text-tg-muted transition-colors hover:text-tg-accent"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Portfolio</span>
        </Link>
      </div>

      <div className="tg-card p-6 sm:p-8">
        <div className="mb-5 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-tg-border bg-tg-bg text-tg-accent">
            {configured ? (
              <Lock className="h-5 w-5" />
            ) : (
              <ShieldCheck className="h-5 w-5" />
            )}
          </div>
          <div>
            <h1 className="font-heading text-xl font-bold text-tg-strong">
              {configured ? "Unlock Admin Panel" : "Set Admin Passcode"}
            </h1>
            <p className="text-xs text-tg-muted">
              {configured
                ? "Sign in to manage your portfolio content."
                : "First-time setup: create a passcode for your portfolio admin."}
            </p>
          </div>
        </div>

        {configured ? (
          <LoginForm onAuthenticated={onAuthenticated} />
        ) : (
          <SetupForm onAuthenticated={onAuthenticated} />
        )}

        {managedByEnv && configured && (
          <p className="mt-4 font-mono text-[11px] text-tg-muted">
            Using server <code className="text-tg-accent">ADMIN_PASSWORD</code>{" "}
            environment variable.
          </p>
        )}
      </div>
    </div>
  )
}
