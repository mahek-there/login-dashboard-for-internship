import { TDS_ROWS, TCS_ROWS } from '../data/mockData'

const TYPE_COLORS = {
  PAN:'bg-[#C4922A]/20 text-[#9D7320]', TAN:'bg-[#C4922A]/20 text-[#9D7320]',
  PERSON:'bg-[#7A5C44]/15 text-[#7A5C44]', ORG:'bg-[#7A5C44]/15 text-[#7A5C44]',
  PHONE:'bg-[#B85C4A]/15 text-[#B85C4A]', ADDRESS:'bg-[#7A9E7E]/20 text-[#4A7A4E]',
  INVOICE:'bg-[#3D2B1F]/10 text-[#3D2B1F]', DATE:'bg-[#3D2B1F]/10 text-[#3D2B1F]',
  BANK:'bg-[#B85C4A]/15 text-[#B85C4A]', GSTIN:'bg-[#C4922A]/20 text-[#9D7320]',
}
const STATUS_COLORS = {
  Masked:'bg-[#C4922A]/20 text-[#9D7320]',
  Verified:'bg-[#7A9E7E]/20 text-[#4A7A4E]',
  Restored:'bg-[#7A5C44]/15 text-[#7A5C44]',
}

export default function ParsedResults() {
  const piiCount = TDS_ROWS.length
  const coverage = 100

  return (
    <div className="p-6 space-y-5">
      <div>
        <h1 className="text-xl font-bold text-[#3D2B1F]">Parsed Results</h1>
        <p className="text-sm text-[#7A5C44] mt-1">Structured TDS/TCS extraction with PII token mapping.</p>
      </div>

      {/* Summary bar */}
      <div className="rounded-2xl p-4 border border-[#E8DDD0] card-shadow flex flex-wrap gap-6" style={{ background:'#FFFDF9' }}>
        <div className="text-center">
          <div className="text-2xl font-bold text-[#3D2B1F]">{TDS_ROWS.length}</div>
          <div className="text-xs text-[#7A5C44]">Total Fields</div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-bold text-[#C4922A]">{piiCount}</div>
          <div className="text-xs text-[#7A5C44]">PII Fields Detected</div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-bold text-[#7A9E7E]">{coverage}%</div>
          <div className="text-xs text-[#7A5C44]">Masking Coverage</div>
        </div>
        <div className="ml-auto">
          <span className="px-3 py-1.5 rounded-full text-xs font-semibold bg-[#7A9E7E]/20 text-[#4A7A4E] border border-[#7A9E7E]/30">
            ✓ All PII Tokens Active
          </span>
        </div>
      </div>

      {/* Tables */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">

        {/* TDS Table */}
        <div className="rounded-2xl border border-[#E8DDD0] card-shadow overflow-hidden" style={{ background:'#FFFDF9' }}>
          <div className="flex items-center justify-between px-4 py-3 border-b border-[#E8DDD0]" style={{ background:'#F5EFE6' }}>
            <div>
              <div className="text-sm font-bold text-[#3D2B1F]">TDS Table</div>
              <div className="text-xs text-[#7A5C44]">Transaction Data Structure · ZTDS_ITEM</div>
            </div>
            <button className="px-3 py-1 text-xs rounded-lg border border-[#C4922A] text-[#C4922A] hover:bg-[#FDF6EC] transition-colors">
              📥 Export CSV
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr style={{ background:'#FAF7F2' }}>
                  {['Field','Original Value','Masked Token','Type','Conf.'].map(h=>(
                    <th key={h} className="text-left px-3 py-2.5 font-semibold text-[#7A5C44] border-b border-[#E8DDD0] whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {TDS_ROWS.map((r,i) => (
                  <tr key={i} className="border-b border-[#E8DDD0] hover:bg-[#FAF7F2] transition-colors">
                    <td className="px-3 py-2.5 font-medium text-[#3D2B1F]">{r.field}</td>
                    <td className="px-3 py-2.5 text-[#7A5C44] max-w-[120px] truncate" title={r.original}>{r.original}</td>
                    <td className="px-3 py-2.5">
                      <span className="px-2 py-0.5 rounded-full font-mono font-semibold bg-[#C4922A]/20 text-[#9D7320]">
                        {r.token}
                      </span>
                    </td>
                    <td className="px-3 py-2.5">
                      <span className={`px-2 py-0.5 rounded-full font-medium ${TYPE_COLORS[r.type]||'bg-[#E8DDD0] text-[#7A5C44]'}`}>
                        {r.type}
                      </span>
                    </td>
                    <td className="px-3 py-2.5">
                      <div className="flex items-center gap-2">
                        <div className="flex-1 h-1.5 rounded-full bg-[#E8DDD0] overflow-hidden w-12">
                          <div className="h-full rounded-full"
                            style={{ width:`${r.conf}%`, background: r.conf>=98?'#7A9E7E':'#C4922A' }} />
                        </div>
                        <span className="text-[#7A5C44]">{r.conf}%</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* TCS Table */}
        <div className="rounded-2xl border border-[#E8DDD0] card-shadow overflow-hidden" style={{ background:'#FFFDF9' }}>
          <div className="flex items-center justify-between px-4 py-3 border-b border-[#E8DDD0]" style={{ background:'#F5EFE6' }}>
            <div>
              <div className="text-sm font-bold text-[#3D2B1F]">TCS Table</div>
              <div className="text-xs text-[#7A5C44]">Token Correspondence Sheet · ZTCS_ITEM</div>
            </div>
            <button className="px-3 py-1 text-xs rounded-lg border border-[#C4922A] text-[#C4922A] hover:bg-[#FDF6EC] transition-colors">
              📥 Export CSV
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr style={{ background:'#FAF7F2' }}>
                  {['Token ID','Token Type','Masked Value','Status'].map(h=>(
                    <th key={h} className="text-left px-3 py-2.5 font-semibold text-[#7A5C44] border-b border-[#E8DDD0] whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {TCS_ROWS.map((r,i) => (
                  <tr key={i} className="border-b border-[#E8DDD0] hover:bg-[#FAF7F2] transition-colors">
                    <td className="px-3 py-2.5 font-mono font-semibold text-[#C4922A]">{r.tokenId}</td>
                    <td className="px-3 py-2.5">
                      <span className={`px-2 py-0.5 rounded-full font-medium ${TYPE_COLORS[r.type]||'bg-[#E8DDD0] text-[#7A5C44]'}`}>
                        {r.type}
                      </span>
                    </td>
                    <td className="px-3 py-2.5 font-mono text-[#9D7320]">{r.masked}</td>
                    <td className="px-3 py-2.5">
                      <span className={`px-2 py-0.5 rounded-full font-medium ${STATUS_COLORS[r.status]}`}>
                        {r.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}
