import { formatKgCo2 } from "@/lib/format";

export function ScopeBreakdownList({ entries }: { entries: { name: string; value: number }[] }) {
  return (
    <dl className="mt-4 divide-y divide-border text-sm sm:hidden">
      {entries.map(({ name, value }) => (
        <div key={name} className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 py-2">
          <dt className="text-text-secondary">{name}</dt>
          <dd className="font-mono tabular-nums text-text">{formatKgCo2(value)}</dd>
        </div>
      ))}
    </dl>
  );
}
