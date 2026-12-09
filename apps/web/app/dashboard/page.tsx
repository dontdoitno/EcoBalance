"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AppShell } from "@/components/app-shell";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { NumberTicker } from "@/components/ui/number-ticker";
import { Skeleton } from "@/components/ui/skeleton";
import { dict } from "@/lib/dictionaries/ru";
import { api } from "@/lib/api-client";
import { formatDate, formatKgCo2 } from "@/lib/format";

export default function DashboardPage() {
  const router = useRouter();
  const queryClient = useQueryClient();

  const {
    data: calculations,
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ["calculations"],
    queryFn: async () => {
      const { data } = await api.GET("/calculations");
      return data ?? [];
    },
  });

  const createMutation = useMutation({
    mutationFn: async () => {
      const { data } = await api.POST("/calculations", { body: { name: "Новый расчёт" } });
      return data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["calculations"] });
      if (data) router.push(`/calculations/${data.id}`);
    },
  });

  const finalized = calculations?.filter((calc) => calc.status === "final") ?? [];
  const withPcf = finalized.filter((calc) => calc.pcf_full_kg_co2_per_unit != null);
  const averagePcf =
    withPcf.length > 0
      ? withPcf.reduce((sum, calc) => sum + (calc.pcf_full_kg_co2_per_unit ?? 0), 0) / withPcf.length
      : null;

  return (
    <AppShell>
      <div className="mb-6 flex flex-col gap-3 sm:mb-8 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-medium text-text">{dict.dashboard.title}</h1>
          <p className="mt-1 text-text-secondary">{dict.dashboard.subtitle}</p>
        </div>
        <Button onClick={() => createMutation.mutate()} disabled={createMutation.isPending}>
          {dict.dashboard.newCalculation}
        </Button>
      </div>

      {!isLoading && !isError && calculations && calculations.length > 0 && (
        <div className="mb-6 grid grid-cols-2 divide-border sm:mb-8 sm:grid-cols-3 sm:divide-x rounded-card border border-border">
          <StatTile label="Всего расчётов" value={calculations.length} />
          <StatTile className="border-l border-border sm:border-l-0" label="Финализировано" value={finalized.length} />
          <StatTile
            className="col-span-2 border-t border-border sm:col-span-1 sm:border-t-0"
            label="Средний углеродный след, кг CO₂-экв./ед."
            value={averagePcf != null ? Math.round(averagePcf * 100) / 100 : null}
          />
        </div>
      )}

      {isError ? (
        <Card className="py-12 text-center">
          <p className="font-medium text-text">Не удалось загрузить расчёты</p>
          <p className="mt-1 text-sm text-text-secondary">Проверьте соединение и попробуйте ещё раз.</p>
          <Button variant="secondary" className="mt-6" onClick={() => refetch()}>
            Повторить
          </Button>
        </Card>
      ) : isLoading ? (
        <div className="overflow-hidden rounded-card border border-border">
          <div className="divide-y divide-border bg-bg-raised">
            {[0, 1, 2].map((row) => (
              <div key={row} className="flex items-center gap-6 px-4 py-4">
                <Skeleton className="h-4 w-40" />
                <Skeleton className="h-5 w-20 rounded-full" />
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-4 w-24" />
              </div>
            ))}
          </div>
        </div>
      ) : !calculations?.length ? (
        <Card className="py-16 text-center">
          <p className="font-medium text-text">{dict.dashboard.empty}</p>
          <p className="mt-1 text-sm text-text-secondary">{dict.dashboard.emptyHint}</p>
          <Button className="mt-6" onClick={() => createMutation.mutate()}>
            {dict.dashboard.newCalculation}
          </Button>
        </Card>
      ) : (
        <div className="overflow-hidden rounded-card border border-border">
          <table className="w-full text-sm max-sm:block" role="table">
            <thead className="max-sm:sr-only bg-bg-sunken text-xs text-text-faint">
              <tr>
                <th className="px-4 py-3 text-left font-medium">{dict.dashboard.columnName}</th>
                <th className="px-4 py-3 text-left font-medium">{dict.dashboard.columnStatus}</th>
                <th className="px-4 py-3 text-left font-medium">{dict.dashboard.columnPcf}</th>
                <th className="px-4 py-3 text-left font-medium">{dict.dashboard.columnCreated}</th>
              </tr>
            </thead>
            <tbody role="rowgroup" className="max-sm:block divide-y divide-border bg-bg-raised">
              {calculations.map((calc) => (
                <tr key={calc.id} role="row" className="max-sm:grid max-sm:grid-cols-[minmax(0,1fr)_auto] max-sm:p-3 transition-colors duration-150 hover:bg-bg-sunken">
                  <td role="cell" className="min-w-0 px-4 py-3 max-sm:p-0">
                    <Link href={`/calculations/${calc.id}`} className="font-medium text-text [overflow-wrap:anywhere] hover:text-accent max-sm:flex max-sm:min-h-11 max-sm:items-center">
                      {calc.name}
                    </Link>
                  </td>
                  <td role="cell" className="px-4 py-3 max-sm:self-center max-sm:p-0 max-sm:pl-2">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded border border-border px-2.5 py-0.5 text-xs font-medium ${
                        calc.status === "final"
                          ? "bg-status-low-bg text-status-low-fg"
                          : "bg-bg-sunken text-text-secondary"
                      }`}
                    >
                      {calc.status === "final" ? dict.dashboard.statusFinal : dict.dashboard.statusDraft}
                    </span>
                  </td>
                  <td role="cell" className="px-4 py-3 max-sm:p-0 max-sm:pr-2 font-mono tabular-nums text-text">
                    {calc.pcf_full_kg_co2_per_unit != null ? formatKgCo2(calc.pcf_full_kg_co2_per_unit) : "Не рассчитан"}
                  </td>
                  <td role="cell" className="px-4 py-3 max-sm:p-0 text-text-faint">{formatDate(calc.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </AppShell>
  );
}

function StatTile({ label, value, className = "" }: { label: string; value: number | null; className?: string }) {
  return (
    <div className={`min-w-0 p-3 sm:p-6 ${className}`}>
      <p className="text-sm text-text-secondary">{label}</p>
      <p className="mt-2 font-mono text-2xl tabular-nums [overflow-wrap:anywhere] sm:text-3xl text-text">
        {value != null ? <NumberTicker value={value} /> : "—"}
      </p>
    </div>
  );
}

