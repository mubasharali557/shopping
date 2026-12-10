import type { Metadata } from "next";
import { getCurrentAdmin, getOrderFeed, getSiteContent } from "@/lib/data";
import AdminShell from "@/components/admin/AdminShell";

export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  // The backend checks the session against the database on every request (so sessions end
  // immediately after a password change); signed-out visitors are sent to the login page.
  const [admin, content, feed] = await Promise.all([getCurrentAdmin(), getSiteContent(), getOrderFeed()]);

  return (
    <AdminShell
      admin={{ displayName: admin.displayName, username: admin.username }}
      storeName={content.storeName}
      currency={content.commerce.currencySymbol}
      initialFeed={feed}
    >
      {children}
    </AdminShell>
  );
}
