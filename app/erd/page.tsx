import ERD from '@/components/ERD';

export default function ERDPage() {
  return (
    <main className="w-full min-h-screen py-6 px-4 bg-slate-50">
      <div className="max-w-7xl mx-auto space-y-4">
        <h1 className="text-3xl font-bold text-slate-900">ERD</h1>
        <div className="w-full overflow-x-auto">
          <ERD />
        </div>
      </div>
    </main>
  );
}