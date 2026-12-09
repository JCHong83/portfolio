import { count, eq } from "drizzle-orm";
import { requireAdmin } from "@/server/auth/session";
import { db } from "@/server/db";
import { inquiries } from "@/server/db/schema";
import { AdminNav } from "@/components/admin/AdminNav";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  const [{ n: newInquiries }] = await db.select({ n: count() }).from(inquiries).where(eq(inquiries.status, "new"));

  return (
    <div className="md:flex">
      <AdminNav newInquiries={newInquiries} />
      <main className="min-w-0 flex-1 px-4 py-8 md:px-10 md:py-10">
        <div className="mx-auto max-w-4xl">{children}</div>
      </main>
    </div>
  );
}
