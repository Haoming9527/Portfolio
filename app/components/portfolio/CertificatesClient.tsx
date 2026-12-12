"use client";

import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft, Award, Check, ChevronRight, Expand, Folder, Link2, Search,
} from "lucide-react";
import {
  Dialog, DialogContent, DialogDescription, DialogTitle,
} from "@/components/ui/dialog";
import type { Certificate } from "../../lib/interface";
import { ShowMoreList } from "./ShowMoreList";

const tagOrder = [
  "Programming", "Design", "IT", "Cybersecurity", "AI",
  "FinTech", "Hackathon", "Leadership", "Others",
];

function getTopics(certificates: Certificate[]) {
  const tags = new Set(certificates.flatMap((cert) => cert.tags ?? []));
  const known = tagOrder.filter((tag) => tags.has(tag));
  const other = Array.from(tags).filter((tag) => !tagOrder.includes(tag)).sort();
  return ["All", ...known, ...other];
}

// The query already returns certificates in display order. Keep each folder
// at the position of its first matching certificate.
function groupByIssuer(certificates: Certificate[]) {
  const groups = new Map<string, Certificate[]>();
  for (const cert of certificates) {
    const company = cert.company?.trim();
    const key = company ? `issuer-${company}` : `item-${cert._id}`;
    const group = groups.get(key);
    if (group) group.push(cert);
    else groups.set(key, [cert]);
  }
  return Array.from(groups.values());
}

function setCertificateId(id: string | null) {
  const url = new URL(window.location.href);
  if (id) url.searchParams.set("id", id);
  else url.searchParams.delete("id");
  window.history.replaceState(null, "", url);
}

export default function CertificatesClient({ certificates }: { certificates: Certificate[] }) {
  const [topic, setTopic] = useState("All");
  const [search, setSearch] = useState("");
  const [issuer, setIssuer] = useState<string | null>(null);
  const [rootLimit, setRootLimit] = useState(0);
  const backButton = useRef<HTMLButtonElement>(null);
  const folderTriggerId = useRef("");
  const previewTrigger = useRef<HTMLButtonElement | null>(null);
  const query = useDeferredValue(search.trim().toLowerCase());

  const previewId = useSearchParams()?.get("id");
  const preview = certificates.find((cert) => cert._id === previewId);
  const topics = useMemo(() => getTopics(certificates), [certificates]);
  const filtered = useMemo(() => certificates.filter((cert) => {
    if (topic !== "All" && !cert.tags?.includes(topic)) return false;
    if (issuer && cert.company !== issuer) return false;
    return !query || [cert.title, cert.company, cert.description].some((field) =>
      field?.toLowerCase().includes(query)
    );
  }), [certificates, topic, issuer, query]);
  const groups = issuer ? filtered.map((cert) => [cert]) : groupByIssuer(filtered);

  useEffect(() => {
    if (issuer) {
      backButton.current?.focus({ preventScroll: true });
      backButton.current?.scrollIntoView({ block: "start" });
    }
  }, [issuer]);

  function selectTopic(value: string) {
    if (value !== topic) setRootLimit(0);
    setTopic(value);
    setIssuer(null);
  }

  function leaveFolder() {
    setIssuer(null);
    requestAnimationFrame(() => document.getElementById(folderTriggerId.current)?.focus());
  }

  return (
    <>
      <div className="flex flex-wrap items-center gap-3">
        <label className="relative flex min-w-0 flex-1 items-center sm:max-w-sm">
          <Search className="pointer-events-none absolute left-4 size-[18px] text-muted-foreground" aria-hidden="true" />
          <input
            type="search"
            aria-label="Search certificates"
            placeholder="Search certificates"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setRootLimit(0);
              setIssuer(null);
            }}
            className="h-12 w-full min-w-0 rounded-[12px] border bg-card pr-4 pl-11 text-base placeholder:text-muted-foreground focus:border-primary"
          />
        </label>
        <select
          aria-label="Filter by topic"
          value={topic}
          onChange={(event) => selectTopic(event.target.value)}
          className="h-12 max-w-[40%] rounded-[12px] border bg-card px-3 text-sm font-medium md:hidden"
        >
          {topics.map((tag) => (
            <option key={tag} value={tag}>{tag === "All" ? "All topics" : tag}</option>
          ))}
        </select>
        <p role="status" className="w-full text-sm text-muted-foreground sm:ml-auto sm:w-auto">
          {filtered.length} {filtered.length === 1 ? "certificate" : "certificates"}
        </p>
      </div>

      <div role="group" aria-label="Filter by topic" className="mt-5 hidden flex-wrap gap-1.5 md:flex">
        {topics.map((tag) => (
          <button
            key={tag}
            aria-pressed={topic === tag}
            onClick={() => selectTopic(tag)}
            className="min-h-10 cursor-pointer rounded-lg px-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground aria-pressed:bg-foreground aria-pressed:text-background"
          >
            {tag}
          </button>
        ))}
      </div>

      {issuer && (
        <div className="mt-6">
          <button
            ref={backButton}
            onClick={leaveFolder}
            className="flex min-h-11 scroll-mt-24 cursor-pointer items-center gap-2 text-sm font-medium text-primary hover:underline"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            Back to all certificates
          </button>
          <h2 className="mt-2 text-3xl font-semibold">{issuer}</h2>
        </div>
      )}

      {groups.length ? (
        <ShowMoreList
          key={issuer ?? ""}
          limitState={issuer ? undefined : [rootLimit, setRootLimit]}
          className="mt-7 grid grid-cols-1 gap-x-7 gap-y-10 md:grid-cols-2 lg:grid-cols-4"
        >
          {groups.map((group, index) => {
            const cert = group[0];
            const folder = group.length > 1;
            return (
              <li key={folder ? `issuer-${cert.company}` : cert._id}>
                <button
                  id={folder ? `issuer-${cert._id}` : undefined}
                  onClick={(event) => {
                    if (folder && cert.company) {
                      folderTriggerId.current = event.currentTarget.id;
                      setIssuer(cert.company);
                    } else {
                      previewTrigger.current = event.currentTarget;
                      setCertificateId(cert._id);
                    }
                  }}
                  aria-label={folder ? `Open ${cert.company} folder, ${group.length} certificates` : `View ${cert.title}`}
                  aria-haspopup={folder ? undefined : "dialog"}
                  className="group block w-full scroll-mt-24 cursor-pointer rounded-[12px] text-left"
                >
                  <CertificatePreview group={group} eager={index === 0} />
                </button>
              </li>
            );
          })}
        </ShowMoreList>
      ) : (
        <div className="mt-8 border-t py-14">
          <h2 className="text-2xl font-semibold">
            {certificates.length ? "No matching certificates" : "No certificates published yet"}
          </h2>
          {!!certificates.length && (
            <button
              onClick={() => {
                setSearch("");
                setRootLimit(0);
                selectTopic("All");
              }}
              className="mt-3 min-h-11 cursor-pointer font-medium text-primary hover:underline"
            >
              Clear search and filters
            </button>
          )}
        </div>
      )}

      <Dialog open={!!preview} onOpenChange={(open) => { if (!open) setCertificateId(null); }}>
        {preview && (
          <DialogContent
            onCloseAutoFocus={(event) => {
              if (previewTrigger.current?.isConnected) {
                event.preventDefault();
                previewTrigger.current.focus();
              }
            }}
            className="max-h-[90dvh] gap-0 overflow-y-auto rounded-[12px] bg-card p-0 sm:max-w-[min(94vw,70rem)] lg:grid-cols-[minmax(19rem,1fr)_minmax(0,2fr)]"
          >
            {preview.imageUrl && (
              <div className="relative mt-14 h-[42dvh] bg-muted lg:order-2 lg:mt-0 lg:h-[74dvh]">
                <Image
                  src={preview.imageUrl}
                  alt={preview.title}
                  fill
                  sizes="(min-width: 1024px) 720px, 94vw"
                  className="object-contain p-4 lg:px-6 lg:py-14"
                  priority
                />
              </div>
            )}
            <div className={`flex flex-col items-start justify-center p-6 sm:p-9 ${preview.imageUrl ? "lg:col-start-1 lg:row-start-1" : "mt-8 lg:col-span-2"}`}>
              {preview.company && <p className="mb-2 font-medium text-primary">{preview.company}</p>}
              <DialogTitle className="text-2xl leading-tight tracking-tight sm:text-3xl">
                {preview.title}
              </DialogTitle>
              <DialogDescription className="mt-4 text-base leading-relaxed">
                {preview.description}
              </DialogDescription>
              <ShareButton />
            </div>
          </DialogContent>
        )}
      </Dialog>
    </>
  );
}

function CertificatePreview({ group, eager }: { group: Certificate[]; eager: boolean }) {
  const first = group[0];
  const folder = group.length > 1;
  const tags = Array.from(new Set(group.flatMap((cert) => cert.tags ?? [])));
  const preview = folder ? group.find((cert) => cert.imageUrl) : first;

  return (
    <>
      <span className="relative mb-4 grid aspect-[16/10] place-items-center overflow-hidden rounded-[12px] border bg-muted transition-colors group-hover:border-primary/60">
        {preview?.imageUrl ? (
          <span className="relative flex size-[78%] items-center justify-center">
            {folder && (
              <span aria-hidden="true" className="absolute inset-0 rotate-6 border bg-white shadow-sm motion-safe:transition-transform motion-safe:group-hover:rotate-9" />
            )}
            <Image
              src={preview.imageUrl}
              alt=""
              loading={eager ? "eager" : "lazy"}
              width={preview.dimensions?.width || 960}
              height={preview.dimensions?.height || 720}
              sizes="(min-width: 1280px) 224px, (min-width: 1024px) 19vw, (min-width: 768px) 38vw, 75vw"
              className={`relative h-auto max-h-full w-auto max-w-full object-contain shadow-md ${folder ? "-rotate-3 bg-white motion-safe:transition-transform motion-safe:group-hover:-rotate-5" : ""}`}
            />
          </span>
        ) : (
          <Award className="size-10 text-muted-foreground" aria-hidden="true" />
        )}
      </span>
      <span className="flex items-start justify-between gap-3 text-xl leading-tight font-semibold tracking-tight group-hover:text-primary">
        {folder ? (
          <span className="flex items-center gap-2">
            <Folder className="size-5 text-primary" aria-hidden="true" />
            {first.company}
          </span>
        ) : first.title}
        {folder
          ? <ChevronRight className="mt-1 size-[18px] shrink-0" aria-hidden="true" />
          : <Expand className="mt-1 size-4 shrink-0 text-muted-foreground" aria-hidden="true" />}
      </span>
      <span className="mt-2 block text-sm font-medium text-primary">
        {folder ? `${group.length} certificates` : first.company}
        {(folder || first.company) && tags.length ? " / " : ""}
        {tags.join(", ")}
      </span>
      {!folder && first.description && (
        <span className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
          {first.description}
        </span>
      )}
    </>
  );
}

function ShareButton() {
  const [status, setStatus] = useState<"ready" | "copied" | "error">("ready");

  useEffect(() => {
    if (status !== "copied") return;
    const timeout = window.setTimeout(() => setStatus("ready"), 2200);
    return () => window.clearTimeout(timeout);
  }, [status]);

  return (
    <>
      <button
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(window.location.href);
            setStatus("copied");
          } catch {
            setStatus("error");
          }
        }}
        className="mt-6 inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border px-4 text-sm font-medium hover:bg-muted"
      >
        {status === "copied" ? <Check size={16} aria-hidden="true" /> : <Link2 size={16} aria-hidden="true" />}
        <span aria-live="polite">{status === "copied" ? "Link copied" : "Copy link"}</span>
      </button>
      {status === "error" && (
        <p role="alert" className="mt-3 text-sm text-muted-foreground">
          Copy the link from your browser’s address bar.
        </p>
      )}
    </>
  );
}
