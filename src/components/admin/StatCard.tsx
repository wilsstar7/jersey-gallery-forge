import type { ReactNode } from "react";

export function StatCard({ label, value, sub, accent }: { label: string; value: ReactNode; sub?: string; accent?: string }) {
  return (
    <div className="bg-white border border-neutral-200 rounded-lg p-5">
      <div className="text-xs uppercase tracking-[0.18em] text-neutral-500">{label}</div>
      <div className="mt-2 font-display text-3xl text-neutral-900">{value}</div>
      {sub && <div className={`mt-1 text-xs ${accent ?? "text-neutral-500"}`}>{sub}</div>}
    </div>
  );
}
