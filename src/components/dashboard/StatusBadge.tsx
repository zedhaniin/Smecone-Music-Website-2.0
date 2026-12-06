export function StatusBadge({
  status,
}: {
  status: "pending" | "approved" | "rejected" | "returned";
}) {
  switch (status) {
    case "approved":
      return (
        <span className="inline-flex items-center rounded-full border-2 border-stage-950 bg-emerald-100 px-3 py-0.5 text-[11px] font-extrabold text-emerald-900">
          Disetujui
        </span>
      );
    case "returned":
      return (
        <span className="inline-flex items-center rounded-full border-2 border-stage-950 bg-sky-100 px-3 py-0.5 text-[11px] font-extrabold text-sky-900">
          Dikembalikan
        </span>
      );
    case "rejected":
      return (
        <span className="inline-flex items-center rounded-full border-2 border-stage-950 bg-rose-100 px-3 py-0.5 text-[11px] font-extrabold text-rose-900">
          Ditolak
        </span>
      );
    default:
      return (
        <span className="inline-flex items-center rounded-full border-2 border-stage-950 bg-amber-100 px-3 py-0.5 text-[11px] font-extrabold text-amber-900">
          Menunggu
        </span>
      );
  }
}
