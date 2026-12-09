export default function AppLoading() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <div className="h-3.5 w-24 rounded-full bg-[#06B6D4]/25" />
          <div className="h-8 w-56 rounded-xl bg-black/10 dark:bg-white/10" />
        </div>
        <div className="h-10 w-44 rounded-full bg-black/10 dark:bg-white/10" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[1, 2, 3, 4].map((k) => (
          <div key={k} className="card-modern h-28 rounded-2xl p-5" />
        ))}
      </div>
      <div className="card-modern h-64 rounded-3xl p-6" />
    </div>
  );
}
