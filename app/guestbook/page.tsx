import { Suspense } from "react";
import { Form } from "../components/guestbook/Form";
import { GuestBookEntriesClient } from "../components/guestbook/GuestBookEntriesClient";
import { PageHeading } from "../components/layout/PageHeading";
import { AuthProvider } from "../lib/auth";
import { prisma } from "@/app/lib/db";
import logger from "@/app/lib/logger";
import { Skeleton } from "@/components/ui/skeleton";
import { pageMeta } from "@/app/lib/seo";

export const dynamic = "force-dynamic";

export const metadata = pageMeta({
  title: "Guestbook",
  description: "Leave a note for Shen Haoming or read messages from other visitors.",
  path: "/guestbook",
});

async function getGuestBookEntries() {
  try {
    const data = await prisma.guestBookEntry.findMany({
      include: {
        user: {
          select: {
            username: true,
            profileimage: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
      take: 30,
    });

    logger.info("Guestbook entries fetched from page component", {
      count: data.length,
    });
    return data;
  } catch (error) {
    logger.error("Error fetching guestbook entries from page component", {
      error: error instanceof Error ? error.message : String(error),
    });
    return null;
  }
}

export default function GuestbookPage() {
  return (
    <AuthProvider>
      <div className="mx-auto max-w-7xl px-6 pt-16 lg:pt-20">
        <PageHeading
          title="Guestbook"
          description="Say hello, ask a question or tell me what you’re building."
        />
        <div className="grid items-start gap-12 lg:grid-cols-[2fr_3fr] lg:gap-16 xl:gap-24">
          <section className="min-w-0 rounded-xl border bg-card p-5 sm:p-7" aria-labelledby="guestbook-note">
            <h2 id="guestbook-note" className="mb-3 text-2xl tracking-tight sm:text-3xl">
              Leave a note
            </h2>
            <Form />
          </section>
          <section className="min-w-0" aria-labelledby="guestbook-messages">
            <h2 id="guestbook-messages" className="border-b pb-4 text-2xl tracking-tight sm:text-3xl">
              Recent messages
            </h2>
            <Suspense fallback={<LoadingMessages />}>
              <GuestBookEntriesWrapper />
            </Suspense>
          </section>
        </div>
      </div>
    </AuthProvider>
  );
}

function LoadingMessages() {
  return (
    <div role="status">
      <span className="sr-only">Loading messages…</span>
      {Array.from({ length: 3 }).map((_, i) => (
        <div key={i} className="flex items-start gap-4 border-b py-6">
          <Skeleton className="size-11 shrink-0 rounded-full" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-3 w-32" />
          </div>
        </div>
      ))}
    </div>
  );
}

async function GuestBookEntriesWrapper() {
  const data = await getGuestBookEntries();
  return <GuestBookEntriesClient entries={data} />;
}
