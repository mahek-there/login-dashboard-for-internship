import { useState } from 'react'
import { DISPATCH_LOGS } from '../data/mockData'

const STATUS_STYLE = {
  Success: 'text-[#4A7A4E]',
  Pending: 'text-[#9D7320]',
  Failed:  'text-[#B85C4A]',
}

export default function SAPConfig({ showToast }) {
  const [form, setForm] = useState({
    host: 'https://sap.company.local:8443',
    client: 'SAP_CLIENT_001',
    systemId: 'DEV',
  })
  const [testing, setTesting] = useState(false)
  const [testOk,  setTestOk]  = useState(null)
  const [logs,    setLogs]    = useState(DISPATCH_LOGS)

  const testConn = async () => {
    setTesting(true); setTestOk(null)
    await new Promise(r => setTimeout(r, 1500))
    setTesting(false); setTestOk(true)
    showToast('Connection verified')
  }

  const save = () => showToast('Configuration saved')

  return (
    <div className="p-8 max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-xl font-bold text-[#3D2B1F]">Integrations</h1>
        <p className="text-sm text-[#7A5C44] mt-1">Configure your SAP connection.</p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">

        {/* Config */}
        <div className="rounded-2xl border border-[#E8DDD0] overflow-hidden" style={{ background:'#FFFDF9' }}>
          <div className="px-5 py-4 border-b border-[#E8DDD0]" style={{ background:'#F5EFE6' }}>
            <div className="text-sm font-semibold text-[#3D2B1F]">SAP Connection</div>
          </div>
          <div className="p-5 space-y-4">
            {[
              { key:'host',     label:'Host URL'   },
              { key:'client',   label:'Client ID'  },
              { key:'systemId', label:'System ID'  },
            ].map(f => (
              <div key={f.key}>
                <label className="block text-xs text-[#7A5C44] mb-1">{f.label}</label>
                <input value={form[f.key]}
                  onChange={e => setForm(fr => ({ ...fr, [f.key]: e.target.value }))}
                  aria-label={f.label}
                  className="w-full px-3 py-2.5 rounded-xl border border-[#E8DDD0] text-sm text-[#3D2B1F] outline-none focus:border-[#C4922A] transition-colors"
                  style={{ background:'#FAF7F2' }}
                />
              </div>
            ))}
            <div className="flex gap-3 pt-1">
              <button onClick={testConn} disabled={testing}
                className="flex-1 py-2.5 rounded-xl text-sm border border-[#E8DDD0] text-[#7A5C44] hover:border-[#C4922A] hover:text-[#C4922A] transition-colors disabled:opacity-50">
                {testing ? 'Testing…' : testOk ? '✓ Connected' : 'Test Connection'}
              </button>
              <button onClick={save}
                className="flex-1 py-2.5 rounded-xl text-white text-sm font-semibold"
                style={{ background:'#C4922A' }}>
                Save
              </button>
            </div>
          </div>
        </div>

        {/* Dispatch log */}
        <div className="rounded-2xl border border-[#E8DDD0] overflow-hidden" style={{ background:'#FFFDF9' }}>
          <div className="px-5 py-4 border-b border-[#E8DDD0] flex items-center justify-between" style={{ background:'#F5EFE6' }}>
            <div className="text-sm font-semibold text-[#3D2B1F]">Sent Documents</div>
            {logs.length > 0 && (
              <button onClick={() => setLogs([])}
                className="text-xs text-[#7A5C44] hover:text-[#C4922A] transition-colors">
                Clear
              </button>
            )}
          </div>
          <div className="divide-y divide-[#E8DDD0]">
            {logs.length === 0 ? (
              <div className="p-8 text-center text-sm text-[#7A5C44]">No documents sent yet.</div>
            ) : logs.map((l, i) => (
              <div key={i} className="flex items-center justify-between px-5 py-3">
                <div>
                  <div className="text-sm font-medium text-[#3D2B1F]">{l.docId}</div>
                  <div className="text-xs text-[#7A5C44] mt-0.5">{l.ts}</div>
                </div>
                <span className={`text-xs font-medium ${STATUS_STYLE[l.status]}`}>{l.status}</span>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  )
}
