import type { Metadata } from "next";
import { AdminDashboardClient } from "@/components/admin/AdminDashboardClient";

export const metadata: Metadata = {
  title: "Admin Console",
  description:
    "StudentKit Admin Console for monitoring tool catalog, local telemetry, saved storage, and global Cloudflare analytics.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <AdminDashboardClient />
    </div>
  );
}
