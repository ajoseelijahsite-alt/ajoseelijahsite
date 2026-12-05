"use client";

import { motion } from "motion/react";
import { FieldsEditor } from "./fields";
import { Panel } from "./AdminShell";
import type { Field } from "./schema-fields";

/** A page of panels, each editing a slice of the same object, with a jump list on wide screens. */
export function GroupedEditor({
  groups,
  value,
  onChange,
}: {
  groups: { title: string; description: string; fields: Field[] }[];
  value: Record<string, unknown>;
  onChange: (v: Record<string, unknown>) => void;
}) {
  const slug = (t: string) => t.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  return (
    <div className="grid gap-8 xl:grid-cols-[1fr_200px]">
      <div className="flex flex-col gap-5">
        {groups.map((g, i) => (
          <motion.div key={g.title} id={slug(g.title)} className="scroll-mt-6" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}>
            <Panel title={g.title} description={g.description}>
              <FieldsEditor fields={g.fields} value={value} onChange={onChange} />
            </Panel>
          </motion.div>
        ))}
      </div>
      <nav aria-label="Jump to" className="hidden xl:block">
        <ul className="sticky top-10 flex flex-col gap-1 border-l border-zinc-200 pl-4 text-sm">
          {groups.map((g) => (
            <li key={g.title}>
              <a href={`#${slug(g.title)}`} className="block py-1 text-zinc-500 hover:text-charcoal">
                {g.title}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
