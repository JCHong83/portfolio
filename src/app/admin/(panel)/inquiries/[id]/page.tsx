import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/server/db";
import { inquiries } from "@/server/db/schema";
import it from "@/i18n/dictionaries/it";
import { Badge, Card, PageHeader, formatDateTime } from "@/components/admin/ui";
import { ConfirmButton } from "@/components/admin/ConfirmButton";
import { deleteInquiry, setInquiryStatus } from "../actions";
import { MarkRead } from "./MarkRead";

export const metadata: Metadata = { title: "Inquiry" };

export default async function InquiryPage({ params }: PageProps<"/admin/inquiries/[id]">) {
  const id = Number((await params).id);
  if (!Number.isInteger(id)) notFound();
  const q = await db.query.inquiries.findFirst({ where: eq(inquiries.id, id) });
  if (!q) notFound();

  const service = it.services[q.service as keyof typeof it.services] ?? q.service;
  const subject = encodeURIComponent(q.locale === "it" ? "Re: la tua richiesta a JC&Co." : "Re: your inquiry to JC&Co.");
  const archived = q.status === "archived";

  return (
    <>
      <MarkRead id={q.id} />
      <Link href="/admin/inquiries" className="mb-4 inline-block text-sm text-zinc-500 hover:text-zinc-900">
        ← Inquiries
      </Link>
      <PageHeader
        title={q.name}
        description={
          <>
            {formatDateTime(q.createdAt)} · <Badge value={q.status} />
          </>
        }
        actions={
          <>
            <a href={`mailto:${q.email}?subject=${subject}`} className="admin-btn admin-btn-primary">
              Reply by email
            </a>
            <form action={setInquiryStatus.bind(null, q.id, archived ? "read" : "archived")}>
              <button type="submit" className="admin-btn admin-btn-secondary">
                {archived ? "Move to inbox" : "Archive"}
              </button>
            </form>
            {!archived && (
              <form action={setInquiryStatus.bind(null, q.id, "new")}>
                <button type="submit" className="admin-btn admin-btn-secondary">
                  Mark unread
                </button>
              </form>
            )}
          </>
        }
      />
      <Card className="p-5 md:p-6">
        <dl className="mb-6 grid gap-x-6 gap-y-3 text-sm sm:grid-cols-[8rem_1fr]">
          <dt className="text-zinc-500">Email</dt>
          <dd>
            <a href={`mailto:${q.email}`} className="underline">
              {q.email}
            </a>
          </dd>
          {q.phone && (
            <>
              <dt className="text-zinc-500">Phone</dt>
              <dd>
                <a href={`tel:${q.phone}`} className="underline">
                  {q.phone}
                </a>
              </dd>
            </>
          )}
          <dt className="text-zinc-500">Service</dt>
          <dd>{service}</dd>
          <dt className="text-zinc-500">Language</dt>
          <dd>{q.locale === "it" ? "Italian" : "English"}</dd>
          <dt className="text-zinc-500">Email notification</dt>
          <dd>{q.emailSent ? "Sent" : <span className="text-red-600">Not sent (check Resend settings)</span>}</dd>
        </dl>
        <p className="whitespace-pre-wrap border-t border-zinc-100 pt-6 text-[15px] leading-relaxed">{q.message}</p>
      </Card>
      <div className="mt-8">
        <ConfirmButton action={deleteInquiry.bind(null, q.id)} confirmText={`Delete the inquiry from ${q.name}? This can't be undone.`}>
          Delete
        </ConfirmButton>
      </div>
    </>
  );
}
