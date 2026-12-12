export function Flash({ ok, error }: { ok?: string; error?: string }) {
  if (error) return <p role="alert" className="alert-error mb-4">{error}</p>;
  if (ok) return <p role="status" className="alert-ok mb-4">{ok === '1' ? 'Saved.' : ok}</p>;
  return null;
}
export function Stat({ label, value, warn = false }: { label: string; value: React.ReactNode; warn?: boolean }) {
  return <div className={`card p-4 ${warn ? 'border-coral' : ''}`}><p className="text-sm font-bold">{label}</p><p className="mt-1 text-2xl font-extrabold">{value}</p></div>;
}
export function Table({ head, children }: { head: string[]; children: React.ReactNode }) {
  return (
    <div className="card overflow-x-auto"><table className="w-full min-w-[640px] text-left text-sm">
      <thead className="border-b border-line bg-cream"><tr>{head.map((h) => <th key={h} scope="col" className="px-3 py-2.5 font-bold">{h}</th>)}</tr></thead>
      <tbody className="divide-y divide-line">{children}</tbody></table></div>
  );
}
