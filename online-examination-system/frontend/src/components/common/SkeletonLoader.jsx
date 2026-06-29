export default function SkeletonLoader({ count = 3, className = '', type = 'card' }) {
  const cardSkeleton = (i) => (
    <div key={i} className="card p-6 overflow-hidden relative">
      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 dark:via-white/5 to-transparent animate-shimmer bg-[length:200%_100%]" />
      <div className="flex items-start gap-4 relative">
        <div className="w-12 h-12 skeleton rounded-xl" />
        <div className="flex-1 space-y-3">
          <div className="h-4 skeleton rounded w-3/4" />
          <div className="h-3 skeleton rounded w-1/2" />
          <div className="flex gap-2 mt-2">
            <div className="h-6 skeleton rounded-full w-16" />
            <div className="h-6 skeleton rounded-full w-20" />
          </div>
        </div>
      </div>
    </div>
  );

  const tableSkeleton = (i) => (
    <div key={i} className="flex items-center gap-4 p-4 border-b border-border">
      <div className="flex-1 space-y-2">
        <div className="h-3 skeleton rounded w-1/3" />
        <div className="h-3 skeleton rounded w-1/4" />
      </div>
      <div className="h-3 skeleton rounded w-16" />
      <div className="h-6 skeleton rounded-full w-20" />
    </div>
  );

  return (
    <div className={`space-y-4 ${className}`}>
      {Array.from({ length: count }).map((_, i) =>
        type === 'table' ? tableSkeleton(i) : cardSkeleton(i)
      )}
    </div>
  );
}
