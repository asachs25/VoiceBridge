export default function AppointmentsLoading() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="space-y-2">
        <div className="h-7 w-40 bg-muted rounded-md" />
        <div className="h-4 w-64 bg-muted rounded-md" />
      </div>
      <div className="flex gap-2">
        <div className="h-9 w-28 bg-muted rounded-md" />
        <div className="h-9 w-16 bg-muted rounded-md" />
      </div>
      <div className="space-y-2">
        {[...Array(6)].map((_, i) => (
          <div key={i} className="h-16 rounded-lg bg-muted" />
        ))}
      </div>
    </div>
  )
}
