import * as React from "react"
import axios from "axios"

import type { GardenProject } from "@/data/garden"
import type { PortfolioProfileData } from "@/lib/portfolio-repo"
import type { DailySong } from "@/lib/songs-repo"
import type { ResumeMeta } from "@/lib/resume-repo"
import type {
  ChangePasscodeValues,
  DailySongFormValues,
  ProfileFormValues,
  ProjectFormValues,
  ResumeExternalUrlValues,
} from "@/lib/schemas"
import type { YtMusicMetadata } from "@/lib/yt-music"

export const apiClient = axios.create({
  baseURL: "/api",
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
})

const SESSION_EXPIRED_EVENT = "admin-session-expired"

apiClient.interceptors.response.use(undefined, (error) => {
  // A wrong passcode has a different message, so only dead sessions match
  if (
    error.response?.status === 401 &&
    error.response.data?.error === "Unauthorized"
  ) {
    window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT))
  }
  return Promise.reject(error)
})

export function useSessionExpired(onExpired: () => void) {
  const handler = React.useEffectEvent(onExpired)
  React.useEffect(() => {
    const listener = () => handler()
    window.addEventListener(SESSION_EXPIRED_EVENT, listener)
    return () => window.removeEventListener(SESSION_EXPIRED_EVENT, listener)
  }, [])
}

export function getApiErrorMessage(
  error: unknown,
  fallback = "Something went wrong."
): string {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as { error?: unknown } | undefined
    if (typeof data?.error === "string" && data.error.trim()) {
      return data.error
    }
    if (error.message) {
      return error.message
    }
  }
  if (error instanceof Error && error.message.trim()) {
    return error.message
  }
  return fallback
}

export const adminQueryKeys = {
  auth: ["admin", "auth"] as const,
  profile: ["admin", "profile"] as const,
  projects: ["admin", "projects"] as const,
  songs: ["admin", "songs"] as const,
  resume: ["admin", "resume"] as const,
}

export interface AdminAuthStatus {
  configured: boolean
  authenticated: boolean
  managedByEnv: boolean
}

export async function fetchAdminStatus(): Promise<AdminAuthStatus> {
  const { data } = await apiClient.get<AdminAuthStatus>("/admin/auth")
  return data
}

export async function loginAdmin(passcode: string): Promise<void> {
  await apiClient.post("/admin/auth", { action: "login", passcode })
}

export async function setupAdmin(passcode: string): Promise<void> {
  await apiClient.post("/admin/auth", { action: "setup", passcode })
}

export async function logoutAdmin(): Promise<void> {
  await apiClient.post("/admin/auth", { action: "logout" })
}

export async function changeAdminPasscodeApi(
  payload: ChangePasscodeValues
): Promise<void> {
  await apiClient.post("/admin/auth", {
    action: "change-passcode",
    ...payload,
  })
}

export async function fetchAdminProfile(): Promise<PortfolioProfileData> {
  const { data } = await apiClient.get<{ profile: PortfolioProfileData }>(
    "/admin/profile"
  )
  return data.profile
}

export async function saveAdminProfile(
  profile: ProfileFormValues
): Promise<PortfolioProfileData> {
  const { data } = await apiClient.put<{ profile: PortfolioProfileData }>(
    "/admin/profile",
    profile
  )
  return data.profile
}

export async function fetchAdminProjects(): Promise<GardenProject[]> {
  const { data } = await apiClient.get<{ projects: GardenProject[] }>(
    "/admin/projects"
  )
  return data.projects
}

export async function saveAdminProject(payload: {
  project: ProjectFormValues
  originalSlug?: string
}): Promise<GardenProject[]> {
  const { data } = await apiClient.post<{ projects: GardenProject[] }>(
    "/admin/projects",
    payload
  )
  return data.projects
}

export async function deleteAdminProject(
  slug: string
): Promise<GardenProject[]> {
  const { data } = await apiClient.delete<{ projects: GardenProject[] }>(
    `/admin/projects`,
    { params: { slug } }
  )
  return data.projects
}

export async function toggleAdminProjectPin(payload: {
  slug: string
  highlight: boolean
}): Promise<GardenProject[]> {
  const { data } = await apiClient.post<{ projects: GardenProject[] }>(
    "/admin/projects",
    { togglePin: payload }
  )
  return data.projects
}

export async function reorderAdminProjects(
  reorderSlugs: string[]
): Promise<GardenProject[]> {
  const { data } = await apiClient.post<{ projects: GardenProject[] }>(
    "/admin/projects",
    { reorderSlugs }
  )
  return data.projects
}

export async function reorderAdminPinnedProjects(
  reorderPinnedSlugs: string[]
): Promise<GardenProject[]> {
  const { data } = await apiClient.post<{ projects: GardenProject[] }>(
    "/admin/projects",
    { reorderPinnedSlugs }
  )
  return data.projects
}

export async function fetchAdminSongs(): Promise<DailySong[]> {
  const { data } = await apiClient.get<{ songs: DailySong[] }>("/admin/songs")
  return data.songs
}

export async function lookupYtMusicSong(url: string): Promise<YtMusicMetadata> {
  const { data } = await apiClient.post<{ metadata: YtMusicMetadata }>(
    "/admin/songs",
    { action: "lookup", url }
  )
  return data.metadata
}

export async function saveAdminSong(
  song: DailySongFormValues
): Promise<DailySong[]> {
  const { data } = await apiClient.post<{ songs: DailySong[] }>(
    "/admin/songs",
    { song }
  )
  return data.songs
}

export async function deleteAdminSong(id: number): Promise<DailySong[]> {
  const { data } = await apiClient.delete<{ songs: DailySong[] }>(
    "/admin/songs",
    { params: { id } }
  )
  return data.songs
}

export async function fetchAdminResume(): Promise<ResumeMeta | null> {
  const { data } = await apiClient.get<{ resume: ResumeMeta | null }>(
    "/admin/resume"
  )
  return data.resume
}

export async function uploadAdminResume(file: File): Promise<ResumeMeta> {
  const formData = new FormData()
  formData.append("file", file)
  const { data } = await apiClient.post<{ resume: ResumeMeta }>(
    "/admin/resume",
    formData,
    {
      headers: {
        "Content-Type": undefined,
      },
    }
  )
  return data.resume
}

export async function saveAdminResumeLink(
  payload: ResumeExternalUrlValues
): Promise<ResumeMeta> {
  const { data } = await apiClient.post<{ resume: ResumeMeta }>(
    "/admin/resume",
    payload
  )
  return data.resume
}

export async function deleteAdminResume(): Promise<void> {
  await apiClient.delete("/admin/resume")
}
