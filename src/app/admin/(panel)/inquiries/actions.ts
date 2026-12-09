"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/server/auth/session";
import { db } from "@/server/db";
import { inquiries } from "@/server/db/schema";

type Status = "new" | "read" | "archived";

export async function setInquiryStatus(id: number, status: Status): Promise<void> {
  await requireAdmin();
  if (!["new", "read", "archived"].includes(status)) return;
  await db.update(inquiries).set({ status }).where(eq(inquiries.id, id));
  revalidatePath("/admin", "layout");
}

/** Opening an inquiry marks it read, unless it was archived. */
export async function markInquiryRead(id: number): Promise<void> {
  await requireAdmin();
  const row = await db.query.inquiries.findFirst({ where: eq(inquiries.id, id), columns: { status: true } });
  if (row?.status === "new") {
    await db.update(inquiries).set({ status: "read" }).where(eq(inquiries.id, id));
    revalidatePath("/admin", "layout");
  }
}

export async function deleteInquiry(id: number): Promise<void> {
  await requireAdmin();
  await db.delete(inquiries).where(eq(inquiries.id, id));
  revalidatePath("/admin", "layout");
  redirect("/admin/inquiries");
}
