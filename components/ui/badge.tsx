import { cn } from "@/lib/utils";

export function Badge({
  children,
  tone = "default"
}: {
  children: React.ReactNode;
  tone?: "default" | "brand" | "warn" | "danger";
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-3 py-1 text-xs font-medium",
        tone === "default" && "bg-slate-100 text-slate-700",
        tone === "brand" && "bg-brand/10 text-brand",
        tone === "warn" && "bg-amber-100 text-amber-700",
        tone === "danger" && "bg-rose-100 text-rose-700"
      )}
    >
      {children}
    </span>
  );
}
