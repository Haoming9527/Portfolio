"use client";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

export function ChatMarkdown({ content }: { content: string }) {
  return (
    <div
      className="prose prose-sm dark:prose-invert max-w-none
        prose-p:leading-relaxed prose-p:my-1
        prose-ul:my-1 prose-li:my-0
        prose-pre:my-2 prose-pre:bg-slate-950 prose-pre:text-slate-100
        prose-code:text-primary dark:prose-code:text-indigo-100 prose-code:bg-white dark:prose-code:bg-white/10 prose-code:px-1 prose-code:rounded
        prose-strong:text-inherit"
    >
      <ReactMarkdown remarkPlugins={[remarkGfm]}>{content}</ReactMarkdown>
    </div>
  );
}
