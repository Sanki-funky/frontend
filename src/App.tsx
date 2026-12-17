import { AppSidebar } from "@/components/layout/app-sidebar"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"
import { DashboardPage } from "@/features/dashboard/dashboard-page"

export default function App() {
  return (
    <SidebarProvider>
      <AppSidebar variant="inset" />
      <SidebarInset>
        <DashboardPage />
      </SidebarInset>
    </SidebarProvider>
  )
}
