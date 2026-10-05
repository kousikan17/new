export default function DataTable({ columns, data, renderActions, emptyMessage = "No records found." }) {
  if (!data || data.length === 0) {
    return <div className="admin-empty-state card p-10 text-center text-sm text-slate-400">{emptyMessage}</div>;
  }

  return (
    <div className="admin-table-card card overflow-hidden">
      <div className="overflow-x-auto scrollbar-thin">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead>
            <tr className="border-b border-white/8 bg-white/[0.03]">
              {columns.map((col) => (
                <th key={col.key} className="px-5 py-3 font-semibold text-slate-300 whitespace-nowrap">
                  {col.label}
                </th>
              ))}
              {renderActions && <th className="px-5 py-3 font-semibold text-slate-300 text-right">Actions</th>}
            </tr>
          </thead>
          <tbody>
            {data.map((row) => (
                <tr key={row.id} className="border-b border-white/5 last:border-0 hover:bg-red-500/[0.03] transition-colors">
                {columns.map((col) => (
                  <td key={col.key} className="px-5 py-3.5 text-slate-300 align-middle">
                    {col.render ? col.render(row) : row[col.key]}
                  </td>
                ))}
                {renderActions && <td className="px-5 py-3.5 text-right align-middle">{renderActions(row)}</td>}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
