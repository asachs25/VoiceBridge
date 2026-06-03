export default function DashboardLoading() {
  return (
    <div className="space-y-6 animate-pulse">
      {/* Header skeleton */}
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <div className="h-7 w-48 bg-muted rounded-md" />
          <div className="h-4 w-36 bg-muted rounded-md" />
        </div>
        <div className="h-7 w-28 bg-muted rounded-md" />
      </div>

      {/* Stats row skeleton */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="border rounded-lg p-6 space-y-3">
            <div className="flex justify-between items-center">
              <div className="h-3 w-24 bg-muted rounded" />
              <div className="h-4 w-4 bg-muted rounded" />
            </div>
            <div className="h-9 w-12 bg-muted rounded" />
            <div className="h-3 w-10 bg-muted rounded" />
          </div>
        ))}
      </div>

      {/* Call feed skeleton */}
      <div className="space-y-2">
        <div className="h-5 w-28 bg-muted rounded mb-3" />
        {[...Array(5)].map((_, i) => (
          <div key={i} className="h-14 rounded-lg bg-muted" />
        ))}
      </div>
    </div>
  )
}
