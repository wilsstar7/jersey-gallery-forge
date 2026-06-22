const PAY: Record<string, { label: string; cls: string }> = {
  pending: { label: "Menunggu Pembayaran", cls: "bg-amber-100 text-amber-800" },
  awaiting_verification: { label: "Verifikasi Bukti", cls: "bg-blue-100 text-blue-800" },
  paid: { label: "Lunas", cls: "bg-emerald-100 text-emerald-800" },
  failed: { label: "Gagal", cls: "bg-red-100 text-red-800" },
  cancelled: { label: "Dibatalkan", cls: "bg-neutral-200 text-neutral-700" },
  refunded: { label: "Direfund", cls: "bg-neutral-200 text-neutral-700" },
};
const FUL: Record<string, { label: string; cls: string }> = {
  pending: { label: "Menunggu", cls: "bg-neutral-200 text-neutral-700" },
  processing: { label: "Diproses", cls: "bg-blue-100 text-blue-800" },
  shipped: { label: "Dikirim", cls: "bg-indigo-100 text-indigo-800" },
  delivered: { label: "Selesai", cls: "bg-emerald-100 text-emerald-800" },
  cancelled: { label: "Dibatalkan", cls: "bg-neutral-200 text-neutral-700" },
};

export function PaymentBadge({ status }: { status: string }) {
  const m = PAY[status] ?? { label: status, cls: "bg-neutral-200 text-neutral-700" };
  return <span className={`inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium ${m.cls}`}>{m.label}</span>;
}
export function FulfillmentBadge({ status }: { status: string }) {
  const m = FUL[status] ?? { label: status, cls: "bg-neutral-200 text-neutral-700" };
  return <span className={`inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium ${m.cls}`}>{m.label}</span>;
}
