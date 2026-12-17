export function DashboardPage() {
  return (
    <div className="min-h-screen bg-slate-50 p-8">
      <div className="mx-auto max-w-7xl">
        <h1 className="text-2xl font-semibold text-slate-900">Dashboard</h1>

        <p className="mt-2 text-sm text-slate-500">Welcome to your administration panel.</p>

        <div className="mt-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm text-slate-500">Total Products</p>
          <p className="mt-2 text-3xl font-bold text-slate-900">570</p>
        </div>
      </div>
    </div>
  );
}
