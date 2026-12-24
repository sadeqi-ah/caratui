import { Bell, Settings, Wallet } from "@/components/example-icons"
import {
  Sidebar,
  SidebarContent,
  SidebarExpanded,
  SidebarGroup,
  SidebarHeader,
  SidebarItem,
  SidebarLayout,
  SidebarTrigger,
} from "@/registry/carat/ui/sidebar"
import { TooltipProvider } from "@/registry/carat/ui/tooltip"

export default function SidebarExample() {
  return (
    <TooltipProvider>
      <SidebarLayout>
        <Sidebar>
          <SidebarHeader>
            <SidebarExpanded className="text-xl/7 font-extrabold">
              Carat
            </SidebarExpanded>
            <SidebarTrigger />
          </SidebarHeader>
          <SidebarContent>
            <SidebarGroup>
              <SidebarItem href="#wallet" icon={<Wallet />} active>
                Wallet
              </SidebarItem>
              <SidebarItem href="#activity" icon={<Bell />} badge={3}>
                Activity
              </SidebarItem>
            </SidebarGroup>
            <SidebarGroup label="Account">
              <SidebarItem href="#settings" icon={<Settings />}>
                Settings
              </SidebarItem>
            </SidebarGroup>
          </SidebarContent>
        </Sidebar>
        <main className="flex-1 p-6">
          <SidebarTrigger className="md:hidden" />
          <h1 className="text-2xl font-extrabold">Wallet</h1>
        </main>
      </SidebarLayout>
    </TooltipProvider>
  )
}
