"use client"

import { useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { useQueryClient } from "@tanstack/react-query"
import { BarChart3, CalendarDays, CheckSquare, Flame, LogOut, Timer } from "lucide-react"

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
import { createClient } from "@/lib/supabase/client"
import useUser from "@/app/hook/useUser"
import { SignOutDialog } from "./sign-out-dialog"

const items = [
  { title: "Tasks", href: "/tasks", icon: CheckSquare },
  { title: "Timer", href: "/timer", icon: Timer },
  { title: "Calendar", href: "/calendar", icon: CalendarDays },
  { title: "Streak", href: "/streak", icon: Flame },
  { title: "Analytics", href: "/analytics", icon: BarChart3 },
]

const focus =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lp-text"

export function AppSidebar() {
  const pathname = usePathname()
  const router = useRouter()
  const queryClient = useQueryClient()
  const { data: user } = useUser()
  const [confirming, setConfirming] = useState(false)
  const [signingOut, setSigningOut] = useState(false)

  async function signOut() {
    setSigningOut(true)
    await createClient().auth.signOut()
    queryClient.clear()
    router.push("/auth")
    router.refresh()
  }

  return (
    <>
    <Sidebar collapsible="icon">
      <SidebarHeader className="px-4 pb-4 pt-5">
        <Link
          href="/"
          className={`font-lp-display text-2xl font-semibold leading-none tracking-tight group-data-[collapsible=icon]:text-center ${focus}`}
        >
          <span className="group-data-[collapsible=icon]:hidden">Project A</span>
          <span className="hidden group-data-[collapsible=icon]:inline" aria-label="Project A">A</span>
        </Link>
      </SidebarHeader>

      <SidebarContent className="font-lp-mono">
        <SidebarGroup className="px-3">
          <SidebarGroupContent>
            <SidebarMenu className="gap-1">
              {items.map((item) => (
                <SidebarMenuItem key={item.href}>
                  <SidebarMenuButton
                    isActive={pathname.startsWith(item.href)}
                    tooltip={item.title}
                    render={<Link href={item.href} />}
                    className="h-11 rounded-none! text-[15px] data-[active=true]:bg-lp-action! data-[active=true]:font-medium data-[active=true]:text-lp-ink! not-data-[active=true]:hover:bg-white/10!"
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

      <SidebarFooter className="p-0 font-lp-mono">
        <div className="flex items-center gap-3 bg-lp-inset p-3 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:p-2">
          {user?.image_url ? (
            <Image
              src={user.image_url}
              alt={user.display_name ?? "Profile"}
              width={36}
              height={36}
              className="size-9 shrink-0"
            />
          ) : (
            <div
              aria-hidden="true"
              className="flex size-9 shrink-0 items-center justify-center bg-lp-surface font-lp-display text-lg"
            >
              {user?.display_name?.[0]?.toUpperCase() ?? "?"}
            </div>
          )}
          <span className="min-w-0 flex-1 truncate text-[15px] group-data-[collapsible=icon]:hidden">
            {user?.display_name}
          </span>
          <button
            type="button"
            onClick={() => setConfirming(true)}
            aria-label="Sign out"
            className={`flex size-9 shrink-0 items-center justify-center text-lp-text2 hover:bg-white/10 hover:text-lp-text group-data-[collapsible=icon]:hidden ${focus}`}
          >
            <LogOut className="size-4" />
          </button>
        </div>
      </SidebarFooter>
    </Sidebar>
    {/* Outside the sidebar so it still works when the mobile drawer closes */}
    <SignOutDialog open={confirming} onOpenChange={setConfirming} onConfirm={signOut} pending={signingOut} />
    </>
  )
}