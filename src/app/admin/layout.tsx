import type { Metadata, Viewport } from "next";
import { NavAdmin } from "@/components/admin/NavAdmin";
import { EnregistrerServiceWorker } from "@/components/admin/EnregistrerServiceWorker";

export const metadata: Metadata = {
  title: { default: "Admin", template: "%s · Admin SISTERCOOK" },
  robots: { index: false, follow: false },
  manifest: "/admin.webmanifest",
  appleWebApp: { capable: true, title: "SISTERCOOK", statusBarStyle: "default" },
};

export const viewport: Viewport = { themeColor: "#fdfbf8" };

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-full bg-ivoire pb-20 sm:pb-10">
      <NavAdmin />
      <EnregistrerServiceWorker />
      <main className="mx-auto max-w-5xl px-4 pt-6">{children}</main>
    </div>
  );
}
