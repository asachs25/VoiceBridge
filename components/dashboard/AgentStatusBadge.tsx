import { Badge } from '@/components/ui/badge'

interface Props {
  isActive: boolean | null | undefined
}

export function AgentStatusBadge({ isActive }: Props) {
  if (isActive === null || isActive === undefined) {
    return <Badge variant="secondary">Unknown</Badge>
  }

  return isActive ? (
    <Badge className="bg-green-500 hover:bg-green-500 text-white gap-1.5">
      <span className="relative flex h-2 w-2">
        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75" />
        <span className="relative inline-flex rounded-full h-2 w-2 bg-white" />
      </span>
      Live
    </Badge>
  ) : (
    <Badge variant="destructive" className="gap-1.5">
      <span className="h-2 w-2 rounded-full bg-white/70 inline-block" />
      Paused
    </Badge>
  )
}
