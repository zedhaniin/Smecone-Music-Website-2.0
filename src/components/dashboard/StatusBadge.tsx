export function StatusBadge({
  status,
}: {
  status: "pending" | "approved" | "rejected" | "returned";
}) {
  switch (status) {
    case "approved":
      return (
        <span className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-extrabold text-emerald-700">
          Disetujui
        </span>
      );
    case "returned":
      return (
        <span className="inline-flex items-center rounded-full border border-blue-200 bg-blue-50 px-2.5 py-0.5 text-[11px] font-extrabold text-blue-700">
          Dikembalikan
        </span>
      );
    case "rejected":
      return (
        <span className="inline-flex items-center rounded-full border border-rose-200 bg-rose-50 px-2.5 py-0.5 text-[11px] font-extrabold text-rose-700">
          Ditolak
        </span>
      );
    default:
      return (
        <span className="inline-flex items-center rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[11px] font-extrabold text-amber-700">
          Menunggu
        </span>
      );
  }
}
