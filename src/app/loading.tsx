export default function Loading() {
  return (
    <div className="mx-auto w-full max-w-feed px-4 py-5 sm:px-5">
      <div className="mb-5 flex items-center justify-between">
        <div className="skeleton h-7 w-36 rounded-lg" />
        <div className="skeleton h-7 w-20 rounded-full" />
      </div>
      <div className="no-scrollbar mb-5 flex gap-2 overflow-hidden">
        {[72, 64, 72, 64, 72, 72, 72, 64].map((width, index) => (
          <div
            key={index}
            className="skeleton h-9 shrink-0 rounded-full"
            style={{ width }}
          />
        ))}
      </div>
      <div className="space-y-3">
        {[0, 1, 2].map((index) => (
          <div
            key={index}
            className="rounded-[22px] border border-black/[0.05] bg-white p-4"
          >
            <div className="flex items-center gap-3">
              <div className="flex-1 space-y-2">
                <div className="skeleton h-3.5 w-28 rounded" />
                <div className="skeleton h-2.5 w-20 rounded" />
              </div>
            </div>
            <div className="mt-4 space-y-2">
              <div className="skeleton h-3.5 w-full rounded" />
              <div className="skeleton h-3.5 w-4/5 rounded" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
