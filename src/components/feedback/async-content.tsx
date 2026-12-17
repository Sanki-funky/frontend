import type { ReactNode } from "react"
import { Alert02Icon, Refresh01Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react"

import { Button } from "@/components/ui/button"

export interface EmptyState {
  icon: IconSvgElement
  title: string
  description: string
}

interface AsyncContentProps<T> {
  /** undefined while loading. */
  data: T | undefined
  error: Error | null
  onRetry: () => void
  /** Shown while loading; shaped like the content to avoid layout shift. */
  skeleton: ReactNode
  empty?: EmptyState
  isEmpty?: (data: T) => boolean
  children: (data: T) => ReactNode
}

/** Renders loaded data, or its loading, error or empty state. */
export function AsyncContent<T>({
  data,
  error,
  onRetry,
  skeleton,
  empty,
  isEmpty,
  children,
}: AsyncContentProps<T>) {
  if (error && data === undefined) return <ErrorState error={error} onRetry={onRetry} />
  if (data === undefined) return skeleton
  if (empty && isEmpty?.(data)) return <Empty {...empty} />
  return children(data)
}

function ErrorState({ error, onRetry }: { error: Error; onRetry: () => void }) {
  return (
    <StateLayout
      icon={<HugeiconsIcon icon={Alert02Icon} strokeWidth={2} className="size-4" />}
      iconClassName="bg-destructive/10 text-destructive"
      title="Couldn't load this"
      description={error.message}
    >
      <Button variant="outline" size="sm" onClick={onRetry}>
        <HugeiconsIcon icon={Refresh01Icon} strokeWidth={2} data-icon="inline-start" />
        Try again
      </Button>
    </StateLayout>
  )
}

function Empty({ icon, title, description }: EmptyState) {
  return (
    <StateLayout
      icon={<HugeiconsIcon icon={icon} strokeWidth={2} className="size-4" />}
      iconClassName="bg-accent text-accent-foreground"
      title={title}
      description={description}
    />
  )
}

interface StateLayoutProps {
  icon: ReactNode
  iconClassName: string
  title: string
  description: string
  children?: ReactNode
}

function StateLayout({ icon, iconClassName, title, description, children }: StateLayoutProps) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-xl bg-muted/50 px-4 py-8 text-center">
      <div className={`flex size-9 items-center justify-center rounded-full ${iconClassName}`}>
        {icon}
      </div>
      <div className="space-y-1">
        <p className="text-sm font-medium">{title}</p>
        <p className="max-w-xs text-xs text-muted-foreground">{description}</p>
      </div>
      {children}
    </div>
  )
}
