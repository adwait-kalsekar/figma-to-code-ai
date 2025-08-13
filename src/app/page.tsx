import FigmaComponentsTable from "@/components/components-table";

export default async function HomePage() {
  return (
    <main className="space-y-6">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold text-white/90">
            All Components
          </h2>
          <p className="text-sm text-slate-400">
            All components saved from Figma
          </p>
        </div>
      </div>

      <div className="card-glass rounded-2xl p-6">
        <FigmaComponentsTable />
      </div>
    </main>
  );
}
