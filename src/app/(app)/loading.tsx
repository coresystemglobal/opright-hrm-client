/** Skeleton shown while a screen's data loads (shimmer per the design system). */
export default function Loading() {
  return (
    <div aria-busy="true" aria-label="Loading" className="mx-auto w-full max-w-7xl px-margin-mobile py-lg md:px-margin-desktop">
      <div className="skeleton mb-sm h-10 w-72 rounded-lg" />
      <div className="skeleton mb-lg h-5 w-96 max-w-full rounded-lg" />
      <div className="mb-lg grid grid-cols-1 gap-gutter sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className="skeleton h-28 rounded-xl" />
        ))}
      </div>
      <div className="grid grid-cols-1 gap-gutter lg:grid-cols-3">
        <div className="skeleton h-80 rounded-xl lg:col-span-2" />
        <div className="skeleton h-80 rounded-xl" />
      </div>
    </div>
  );
}
