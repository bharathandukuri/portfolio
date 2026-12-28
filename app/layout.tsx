import type { Metadata, Viewport } from "next"
import "@fontsource-variable/outfit"
import "@fontsource-variable/google-sans-flex/slnt.css"
import "@fontsource-variable/google-sans-code"
import "@fontsource-variable/google-sans-code/wght-italic.css"
import "lenis/dist/lenis.css"
import "../styles/typeset.css"
import "../styles/bharath-ui.css"

import "./globals.css"
import { PortfolioShell } from "@/components/portfolio/PortfolioShell"
import { PwaRegister } from "@/components/providers/pwa-register"
import { QueryProvider } from "@/components/providers/query-provider"
import { ThemeProvider } from "@/components/theme-provider"
import { getPortfolioProfile, getPortfolioSnapshot } from "@/lib/portfolio-repo"
import { getCurrentDailySong } from "@/lib/songs-repo"

export const dynamic = "force-dynamic"

export async function generateMetadata(): Promise<Metadata> {
  const profile = await getPortfolioProfile()
  return {
    title: `${profile.fullName} — Software Engineering Portfolio`,
    description: profile.bioSummary || profile.tagline,
    appleWebApp: {
      capable: true,
      title: profile.siteName,
      statusBarStyle: "black-translucent",
    },
    icons: {
      icon: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='6' fill='%230e1013'/%3E%3Crect x='7' y='6' width='18' height='20' rx='2' fill='%23e5a95c'/%3E%3Crect x='11' y='6' width='10' height='7' fill='%230e1013'/%3E%3Crect x='10' y='17' width='12' height='7' fill='%230e1013'/%3E%3C/svg%3E",
      apple: "/icons/icon-192.png",
    },
  }
}

export const viewport: Viewport = {
  themeColor: "#0e1013",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  interactiveWidget: "resizes-content",
}

const ACCENT_BOOT_SCRIPT = `(function(){try{var v=["yellow","green","pink","lavender","blue"];var s=localStorage.getItem("garden-accent-color");if(s&&v.indexOf(s)!==-1){document.documentElement.setAttribute("data-accent",s);}}catch(e){}})();`

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const [snapshot, currentSong] = await Promise.all([
    getPortfolioSnapshot(),
    getCurrentDailySong(),
  ])

  return (
    <html
      lang="en"
      data-accent="yellow"
      suppressHydrationWarning
      className="antialiased"
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: ACCENT_BOOT_SCRIPT }} />
      </head>
      <body>
        <QueryProvider>
          <ThemeProvider
            defaultTheme="dark"
            storageKey="garden-theme"
            enableSystem={false}
          >
            <PortfolioShell
              profile={snapshot.profile}
              currentSong={currentSong}
              projects={snapshot.projects}
              articles={snapshot.articles}
            >
              {children}
            </PortfolioShell>
            <PwaRegister />
          </ThemeProvider>
        </QueryProvider>
      </body>
    </html>
  )
}
