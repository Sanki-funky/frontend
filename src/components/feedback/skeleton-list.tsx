import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"

/** A column of placeholder rows, for lists and tables that are loading. */
export function SkeletonList({ rows, className }: { rows: number; className?: string }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: rows }, (_, i) => (
        <Skeleton key={i} className={cn("h-10 w-full", className)} />
      ))}
    </div>
  )
}
