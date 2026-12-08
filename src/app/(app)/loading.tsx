export default function AppLoading() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="flex items-center justify-between">
        <div className="h-7 w-48 rounded-lg bg-slate-200" />
        <div className="h-9 w-40 rounded-xl bg-slate-200" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[1, 2, 3, 4].map((k) => (
          <div
            key={k}
            className="h-28 rounded-2xl border border-slate-200 bg-white p-5"
          />
        ))}
      </div>
      <div className="h-64 rounded-2xl border border-slate-200 bg-white p-6" />
    </div>
  );
}
