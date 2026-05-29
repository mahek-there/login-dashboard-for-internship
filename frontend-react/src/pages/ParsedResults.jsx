import { FileWarning } from 'lucide-react'

export default function ParsedResults({ activeDoc }) {
  
  if (!activeDoc) {
    return (
      <div className="p-8 max-w-2xl mx-auto space-y-6 flex flex-col items-center justify-center min-h-[60vh] text-center">
        <div className="w-16 h-16 rounded-full flex items-center justify-center text-[#C4922A] bg-amber-50 border border-amber-200 shadow-md">
          <FileWarning size={28} />
        </div>
        <div className="space-y-2">
          <h2 className="text-lg font-bold text-[#3D2B1F]">No data extracted yet</h2>
          <p className="text-sm text-[#7A5C44] max-w-sm">
            Upload and analyze a financial document first to see the extracted SAP structural fields here.
          </p>
        </div>
      </div>
    )
  }

  // Map fields dynamically from pii_mapping and parsed_data
  const rows = []
  const { pii_mapping, parsed_data } = activeDoc

  if (pii_mapping) {
    Object.entries(pii_mapping).forEach(([token, info]) => {
      rows.push({
        field: `${info.type || 'PII'} Token`,
        original: info.text || 'N/A',
        masked: `[${token}]`,
        type: info.type || 'PII',
        confidence: info.confidence ? `${Math.round(info.confidence * 100)}%` : '100%'
      })
    })
  }

  // If no PII fields, map keys from parsed_data
  if (rows.length === 0 && parsed_data) {
    Object.entries(parsed_data).forEach(([key, val]) => {
      if (val && typeof val === 'object') {
        Object.entries(val).forEach(([subKey, subVal]) => {
          if (typeof subVal !== 'object') {
            rows.push({
              field: `${key} - ${subKey}`,
              original: String(subVal),
              masked: String(subVal),
              type: 'SAP FIELD',
              confidence: '100%'
            })
          }
        })
      } else if (val) {
        rows.push({
          field: key,
          original: String(val),
          masked: String(val),
          type: 'SAP FIELD',
          confidence: '100%'
        })
      }
    })
  }

  return (
    <div className="p-8 max-w-4xl mx-auto space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-[#3D2B1F]">Extracted Data</h1>
          <p className="text-sm text-[#7A5C44] mt-1">{rows.length} fields extracted from your document.</p>
        </div>
        <button 
          onClick={() => {
            // Export CSV
            const csvContent = "data:text/csv;charset=utf-8," 
              + ["Field,Original Value,Masked Token,Type,Confidence"].join(",") + "\n"
              + rows.map(r => `"${r.field}","${r.original}","${r.masked}","${r.type}","${r.confidence}"`).join("\n")
            const encodedUri = encodeURI(csvContent)
            const link = document.createElement("a")
            link.setAttribute("href", encodedUri)
            link.setAttribute("download", `extracted-fields-${activeDoc.document_id}.csv`)
            document.body.appendChild(link)
            link.click()
            document.body.removeChild(link)
          }}
          className="px-4 py-2 rounded-xl text-sm border border-[#E8DDD0] text-[#7A5C44] hover:border-[#C4922A] hover:text-[#C4922A] transition-colors"
        >
          Export CSV
        </button>
      </div>

      <div className="rounded-2xl border border-[#E8DDD0] overflow-hidden" style={{ background:'#FFFDF9' }}>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr style={{ background:'#F5EFE6' }}>
                {['Field', 'Original Value', 'Masked / Token', 'Type', 'Confidence'].map(h => (
                  <th key={h} className="text-left px-5 py-3 text-xs font-semibold text-[#7A5C44] border-b border-[#E8DDD0]">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r, i) => (
                <tr key={i} className="border-b border-[#E8DDD0] hover:bg-[#FAF7F2] transition-colors">
                  <td className="px-5 py-3.5 font-medium text-[#3D2B1F]">{r.field}</td>
                  <td className="px-5 py-3.5 text-[#7A5C44] break-all">{r.original}</td>
                  <td className="px-5 py-3.5 font-mono text-xs text-[#C4922A] break-all">{r.masked}</td>
                  <td className="px-5 py-3.5">
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#E8DDD0] text-[#7A5C44] font-semibold">{r.type}</span>
                  </td>
                  <td className="px-5 py-3.5 text-xs text-emerald-600 font-semibold">{r.confidence}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
