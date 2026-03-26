import { cn } from "@/lib/utils";

export function SectionCard({
  children,
  className
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return <section className={cn("rounded-xl2 border border-line bg-white p-6 shadow-panel", className)}>{children}</section>;
}
