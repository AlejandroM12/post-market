import { BusinessSettingsProvider } from "@/components/business/business-settings-provider";
import { RoleGuard } from "@/components/auth/role-guard";
import { UserProfileProvider } from "@/components/auth/user-profile-provider";
import { AppSidebar } from "@/components/layout/app-sidebar";

type AppShellProps = {
  children: React.ReactNode;
};

export function AppShell({ children }: AppShellProps) {
  return (
    <UserProfileProvider>
      <BusinessSettingsProvider>
        <div className="flex h-svh overflow-hidden bg-background">
          <AppSidebar />
          <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
            <RoleGuard>{children}</RoleGuard>
          </div>
        </div>
      </BusinessSettingsProvider>
    </UserProfileProvider>
  );
}
