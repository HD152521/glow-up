export function Skeleton() {
  return (
    <main className="mx-auto max-w-lg px-4 pt-6" aria-busy="true" aria-label="불러오는 중">
      <div className="h-8 w-28 animate-pulse rounded-full bg-track" />
      <div className="mt-6 h-52 animate-pulse rounded-[28px] bg-track" />
      <div className="mt-4 h-24 animate-pulse rounded-[28px] bg-track" />
      <div className="mt-4 h-64 animate-pulse rounded-[28px] bg-track" />
    </main>
  );
}
