"use client"

import Image from "next/image"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { useQueryClient } from "@tanstack/react-query"
import {
  BarChart3,
  CalendarDays,
  CheckSquare,
  Flame,
  LogOut,
  Timer,
} from "lucide-react"

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"
import { Button } from "@/components/ui/button"
import { createClient } from "@/lib/supabase/client"
import useUser from "@/app/hook/useUser"

const items = [
  { title: "Tasks", href: "/tasks", icon: CheckSquare },
  { title: "Timer", href: "/timer", icon: Timer },
  { title: "Calendar", href: "/calendar", icon: CalendarDays },
  { title: "Streak", href: "/streak", icon: Flame },
  { title: "Analytics", href: "/analytics", icon: BarChart3 },
]

export function AppSidebar() {
  const pathname = usePathname()
  const router = useRouter()
  const queryClient = useQueryClient()
  const { data: user } = useUser()

  async function signOut() {
    await createClient().auth.signOut()
    queryClient.clear()
    router.push("/auth")
    router.refresh()
  }

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <span className="px-2 py-1 text-lg font-bold group-data-[collapsible=icon]:hidden">
          Project A
        </span>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {items.map((item) => (
                <SidebarMenuItem key={item.href}>
                  <SidebarMenuButton
                    isActive={pathname.startsWith(item.href)}
                    tooltip={item.title}
                    render={<Link href={item.href} />}
                  >
                    <item.icon />
                    <span>{item.title}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter>
        <div className="flex items-center gap-2 p-2">
          {user?.image_url && (
            <Image
              src={user.image_url}
              alt={user.display_name ?? "Profile"}
              width={32}
              height={32}
              className="rounded-full"
            />
          )}
          <span className="flex-1 truncate text-sm group-data-[collapsible=icon]:hidden">
            {user?.display_name}
          </span>
          <Button
            variant="ghost"
            size="icon"
            onClick={signOut}
            aria-label="Sign out"
            className="group-data-[collapsible=icon]:hidden"
          >
            <LogOut />
          </Button>
        </div>
      </SidebarFooter>
    </Sidebar>
  )
}