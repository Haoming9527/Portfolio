"use client";

import { ChevronDown } from "lucide-react";
import { useId, useRef, useState, useSyncExternalStore, type ReactNode } from "react";

const desktop = "(min-width: 48rem)";

function subscribe(onChange: () => void) {
  const media = window.matchMedia(desktop);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

function pageSize() {
  return window.matchMedia(desktop).matches ? 4 : 3;
}

type Props = {
  children: ReactNode[];
  className: string;
  // A parent can retain its position while a nested list is open.
  limitState?: [number, (limit: number) => void];
};

export function ShowMoreList({ children, className, limitState }: Props) {
  const id = useId();
  const list = useRef<HTMLUListElement>(null);
  const localLimit = useState(0);
  const [limit, setLimit] = limitState ?? localLimit;
  const batch = useSyncExternalStore(subscribe, pageSize, () => 4);
  const visible = limit || batch;

  function showMore() {
    setLimit(visible + batch);
    requestAnimationFrame(() => {
      const item = list.current?.children[visible] as HTMLLIElement | undefined;
      if (!item) return;
      // Continue keyboard navigation at the first new card, even on the last batch.
      const target = item.querySelector<HTMLElement>("button, a[href]") ?? item;
      target.focus({ preventScroll: true });
      item.scrollIntoView({ block: "nearest" });
    });
  }

  return (
    <>
      <ul
        ref={list}
        id={id}
        className={`${className} ${!limit ? "max-md:[&>li:nth-child(4)]:hidden" : ""}`}
      >
        {children.slice(0, visible)}
      </ul>
      {children.length > visible && (
        <div className="mt-9 flex items-center gap-5 before:h-px before:flex-1 before:bg-border after:h-px after:flex-1 after:bg-border">
          <button type="button" aria-controls={id} onClick={showMore} className="ink-button">
            Show More
            <ChevronDown size={17} aria-hidden="true" />
          </button>
        </div>
      )}
    </>
  );
}
