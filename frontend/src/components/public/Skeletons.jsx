export function EventCardSkeleton() {
  return (
    <div className="nexus-card flex h-full min-h-[440px] flex-col overflow-hidden animate-pulse">
      <div className="h-56 w-full bg-[#F4D9A0]/35" />
      <div className="flex flex-1 flex-col gap-4 p-6">
        <div className="h-4 w-24 rounded-full bg-[#E8DCC8]" />
        <div className="h-7 w-4/5 rounded-lg bg-[#E8DCC8]" />
        <div className="h-4 w-full rounded bg-[#F4D9A0]/30" />
        <div className="h-4 w-2/3 rounded bg-[#F4D9A0]/30" />
        <div className="mt-auto flex items-center justify-between border-t border-[#E8DCC8] pt-4">
          <div className="h-4 w-24 rounded bg-[#E8DCC8]" />
          <div className="h-9 w-28 rounded-full bg-[#E8DCC8]" />
        </div>
      </div>
    </div>
  );
}

export function CardGridSkeleton({ count = 3 }) {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }).map((_, i) => (
        <EventCardSkeleton key={i} />
      ))}
    </div>
  );
}
