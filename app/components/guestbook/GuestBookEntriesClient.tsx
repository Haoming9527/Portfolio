"use client";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import { MessageActions } from "./MessageActions";
import { useAuth } from "../../lib/auth";

interface GuestBookEntry {
  id: string;
  message: string;
  createdAt: Date | string;
  userId: string;
  user: {
    username: string | null;
    profileimage: string | null;
  };
}

const dateFormat = new Intl.DateTimeFormat("en-SG", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "Asia/Singapore",
});

export function GuestBookEntriesClient({ entries: initialEntries }: {
  entries: GuestBookEntry[] | null;
}) {
  const [entries, setEntries] = useState(initialEntries ?? []);
  const [failed, setFailed] = useState(initialEntries === null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const { user, isLoading } = useAuth();

  const refreshData = useCallback(async () => {
    setIsRefreshing(true);
    try {
      const response = await fetch("/api/guestbook");
      if (response.ok) {
        setEntries(await response.json());
        setFailed(false);
      } else {
        setFailed(true);
      }
    } catch {
      setFailed(true);
    } finally {
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    let timer: number;
    function refreshOnReturn() {
      if (document.hidden || isLoading) return;
      window.clearTimeout(timer);
      timer = window.setTimeout(refreshData, 1000);
    }
    function refreshOnUpdate() {
      window.clearTimeout(timer);
      void refreshData();
    }

    window.addEventListener("focus", refreshOnReturn);
    document.addEventListener("visibilitychange", refreshOnReturn);
    window.addEventListener("guestbook-updated", refreshOnUpdate);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("focus", refreshOnReturn);
      document.removeEventListener("visibilitychange", refreshOnReturn);
      window.removeEventListener("guestbook-updated", refreshOnUpdate);
    };
  }, [refreshData, isLoading]);

  return (
    <>
      {failed && (
        <div role="status" className="flex flex-wrap items-center gap-x-4 py-4">
          <p className="text-muted-foreground">Couldn’t load the latest messages.</p>
          <button className="text-link text-primary" onClick={refreshData} disabled={isRefreshing}>
            {isRefreshing ? "Loading…" : "Try again"}
          </button>
        </div>
      )}
      {!failed && entries.length === 0 && (
        <p className="py-6 text-muted-foreground">No messages yet. Be the first to say hello.</p>
      )}
      <ol aria-busy={isRefreshing} className="divide-y divide-border">
        {entries.map((item) => {
          const createdAt = new Date(item.createdAt);
          return (
            <li key={item.id} className="flex items-start gap-3 py-6 sm:gap-5">
              <Image
                src={item.user?.profileimage || "/default.png"}
                alt=""
                width={48}
                height={48}
                className="size-10 shrink-0 rounded-full border object-cover sm:size-12"
              />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                  <h3 className="text-lg tracking-tight [overflow-wrap:anywhere]">
                    {item.user?.username || "Anonymous"}
                  </h3>
                  <time className="font-mono text-xs text-muted-foreground" dateTime={createdAt.toISOString()}>
                    {dateFormat.format(createdAt)}
                  </time>
                </div>
                <p className="mt-2 leading-relaxed whitespace-pre-wrap text-muted-foreground [overflow-wrap:anywhere]">
                  {item.message}
                </p>
                <MessageActions
                  messageId={item.id}
                  messageText={item.message}
                  userId={item.userId}
                  currentUserId={user?.id}
                />
              </div>
            </li>
          );
        })}
      </ol>
    </>
  );
}
