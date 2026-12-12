import { Plus } from "lucide-react";
import type { Technology as Tool } from "../../lib/interface";
import styles from "./About.module.css";

export function Technology({ tools }: { tools: Tool[] }) {
  if (!tools.length) return null;

  return (
    <details className={`${styles.tools} group`}>
      <summary className="flex cursor-pointer list-none items-center justify-between py-5 text-lg font-medium">
        Tools &amp; technologies
        <Plus className="transition-transform group-open:rotate-45" size={20} aria-hidden />
      </summary>
      <ul className="grid grid-cols-2 gap-x-4 gap-y-3 pb-6 sm:grid-cols-3">
        {tools.map(({ _id, name, link }, index) => (
          <li key={_id} style={{ animationDelay: `${Math.min(index * 18, 200)}ms` }}>
            {link
              ? <a className="underline decoration-white/45 underline-offset-4 hover:decoration-white" href={link} target="_blank" rel="noopener noreferrer">{name}</a>
              : name}
          </li>
        ))}
      </ul>
    </details>
  );
}
