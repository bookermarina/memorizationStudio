"use client"

import { usePathname } from "next/navigation"
import { SidebarTrigger } from "@/components/ui/sidebar"

const titles: { [key: string]: string } = {
  "/app": "Dashboard",
  "/app/memorize": "Memorization Session",
  "/app/progress": "My Progress",
  "/app/settings": "Settings",
}

export function Header() {
  const pathname = usePathname()

  return (
    <header className="sticky top-0 z-10 flex h-16 items-center gap-4 border-b bg-background/80 px-4 backdrop-blur-sm sm:px-6">
      <div className="md:hidden">
        <SidebarTrigger />
      </div>
      <h1 className="text-xl font-semibold font-headline">
        {titles[pathname] || "VerseMind"}
      </h1>
      <div className="ml-auto">
        {/* Placeholder for future actions like a profile button */}
      </div>
    </header>
  )
}
