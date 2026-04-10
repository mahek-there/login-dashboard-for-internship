import { TDS_ROWS } from '../data/mockData'

export default function ParsedResults() {
  return (
    <div className="p-8 max-w-4xl mx-auto space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-[#3D2B1F]">Extracted Data</h1>
          <p className="text-sm text-[#7A5C44] mt-1">{TDS_ROWS.length} fields extracted from your document.</p>
        </div>
        <button className="px-4 py-2 rounded-xl text-sm border border-[#E8DDD0] text-[#7A5C44] hover:border-[#C4922A] hover:text-[#C4922A] transition-colors">
          Export CSV
        </button>
      </div>

      <div className="rounded-2xl border border-[#E8DDD0] overflow-hidden" style={{ background:'#FFFDF9' }}>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr style={{ background:'#F5EFE6' }}>
                {['Field', 'Value', 'Type'].map(h => (
                  <th key={h} className="text-left px-5 py-3 text-xs font-semibold text-[#7A5C44] border-b border-[#E8DDD0]">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {TDS_ROWS.map((r, i) => (
                <tr key={i} className="border-b border-[#E8DDD0] hover:bg-[#FAF7F2] transition-colors">
                  <td className="px-5 py-3 font-medium text-[#3D2B1F]">{r.field}</td>
                  <td className="px-5 py-3 text-[#7A5C44]">{r.original}</td>
                  <td className="px-5 py-3">
                    <span className="text-xs px-2 py-0.5 rounded-full bg-[#E8DDD0] text-[#7A5C44]">{r.type}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
