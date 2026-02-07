"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { BookOpen, LayoutDashboard, BrainCircuit, BarChart3, Settings } from "lucide-react"
import {
  SidebarHeader,
  SidebarContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarFooter,
} from "@/components/ui/sidebar"
import { useProfile } from "@/hooks/use-profile"
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar"

export function SidebarNav() {
  const pathname = usePathname()
  const { profile } = useProfile()

  const menuItems = [
    { href: "/app", label: "Dashboard", icon: LayoutDashboard },
    { href: "/app/memorize", label: "Memorize", icon: BrainCircuit },
    { href: "/app/progress", label: "Progress", icon: BarChart3 },
    { href: "/app/settings", label: "Settings", icon: Settings },
  ]

  return (
    <>
      <SidebarHeader>
        <div className="flex items-center gap-3">
          <BookOpen className="size-8 text-primary" />
          <div className="flex flex-col">
            <h2 className="text-lg font-headline font-semibold">VerseMind</h2>
          </div>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarMenu>
          {menuItems.map((item) => (
            <SidebarMenuItem key={item.href}>
              <Link href={item.href} legacyBehavior passHref>
                <SidebarMenuButton
                  isActive={pathname === item.href}
                  tooltip={{ children: item.label }}
                >
                  <item.icon />
                  <span>{item.label}</span>
                </SidebarMenuButton>
              </Link>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarContent>
      <SidebarFooter>
         {profile && (
            <div className="flex items-center gap-3 p-2">
                <Avatar className="h-9 w-9">
                    <AvatarImage src={`https://api.dicebear.com/8.x/initials/svg?seed=${profile.name}`} alt={profile.name} />
                    <AvatarFallback>{profile.name.charAt(0)}</AvatarFallback>
                </Avatar>
                <div className="flex flex-col">
                    <span className="text-sm font-medium">{profile.name}</span>
                </div>
            </div>
        )}
      </SidebarFooter>
    </>
  )
}
