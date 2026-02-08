import { Outlet } from "react-router-dom";
import { SidebarProvider } from "@/components/ui/sidebar";
import { HostSidebar } from "./HostSidebar";
import { HostHeader } from "./HostHeader";

export function HostLayout() {
  return (
    <SidebarProvider defaultOpen={true}>
      <div className="min-h-screen flex w-full bg-background">
        <HostSidebar />
        <div className="flex-1 flex flex-col min-h-screen">
          <HostHeader />
          <main className="flex-1 p-6 overflow-auto">
            <Outlet />
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}
