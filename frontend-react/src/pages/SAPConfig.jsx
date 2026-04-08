import { useState } from 'react'
import { DISPATCH_LOGS, ABAP_CODE } from '../data/mockData'

const STATUS_STYLE = {
  Success: 'bg-[#7A9E7E]/20 text-[#4A7A4E]',
  Pending: 'bg-[#C4922A]/20 text-[#9D7320]',
  Failed:  'bg-[#B85C4A]/15 text-[#B85C4A]',
}

export default function SAPConfig({ showToast }) {
  const [form, setForm] = useState({
    host: 'https://sap.company.local:8443', client: 'SAP_CLIENT_001',
    systemId: 'DEV', instance: '00', rfc: 'Z_FINTECH_IMPORT_DOCUMENT',
    transport: 'ZFT', charset: 'UTF-8',
  })
  const [testing,  setTesting]  = useState(false)
  const [testOk,   setTestOk]   = useState(null)
  const [logs,     setLogs]     = useState(DISPATCH_LOGS)
  const [abapCopy, setAbapCopy] = useState(false)

  const testConn = async () => {
    setTesting(true); setTestOk(null)
    await new Promise(r => setTimeout(r, 1500))
    setTesting(false); setTestOk(true)
    showToast('✅ SAP connection test successful')
  }

  const save = () => showToast('✅ Configuration saved')
  const clearLog = () => setLogs([])

  const copyAbap = () => {
    navigator.clipboard.writeText(ABAP_CODE)
    setAbapCopy(true); setTimeout(() => setAbapCopy(false), 2000)
    showToast('ABAP code copied!')
  }

  return (
    <div className="p-6 space-y-5">
      <div>
        <h1 className="text-xl font-bold text-[#3D2B1F]">SAP / ABAP Configuration</h1>
        <p className="text-sm text-[#7A5C44] mt-1">Configure SAP endpoint and manage dispatch logs.</p>
      </div>

      {/* Top row: config + logs */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">

        {/* Config form */}
        <div className="rounded-2xl border border-[#E8DDD0] card-shadow overflow-hidden" style={{ background:'#FFFDF9' }}>
          <div className="px-5 py-3 border-b border-[#E8DDD0] text-sm font-bold text-[#3D2B1F]" style={{ background:'#F5EFE6' }}>
            Endpoint Configuration
          </div>
          <div className="p-5 space-y-4">
            {[
              { key:'host',      label:'SAP Host URL',      type:'text' },
              { key:'client',    label:'Client ID',         type:'text' },
              { key:'systemId',  label:'System ID',         type:'text' },
              { key:'instance',  label:'Instance Number',   type:'text' },
              { key:'rfc',       label:'RFC Destination',   type:'text' },
              { key:'transport', label:'Transport Layer',   type:'text' },
            ].map(f => (
              <div key={f.key}>
                <label className="block text-xs font-semibold text-[#7A5C44] mb-1">{f.label}</label>
                <input type={f.type} value={form[f.key]}
                  onChange={e => setForm(fr => ({ ...fr, [f.key]: e.target.value }))}
                  aria-label={f.label}
                  className="w-full px-3 py-2 rounded-xl border border-[#E8DDD0] text-sm text-[#3D2B1F] outline-none focus:border-[#C4922A] transition-colors"
                  style={{ background:'#FAF7F2' }}
                />
              </div>
            ))}
            <div>
              <label className="block text-xs font-semibold text-[#7A5C44] mb-1">Character Set</label>
              <select value={form.charset} onChange={e => setForm(f => ({ ...f, charset:e.target.value }))}
                aria-label="Character Set"
                className="w-full px-3 py-2 rounded-xl border border-[#E8DDD0] text-sm text-[#3D2B1F] outline-none focus:border-[#C4922A] transition-colors"
                style={{ background:'#FAF7F2' }}>
                <option>UTF-8</option><option>ISO-8859-1</option><option>UTF-16</option>
              </select>
            </div>
            <div className="flex gap-3 pt-2">
              <button onClick={testConn} disabled={testing}
                className="flex-1 py-2 rounded-xl text-sm font-medium border border-[#C4922A] text-[#C4922A] hover:bg-[#FDF6EC] transition-colors disabled:opacity-60 flex items-center justify-center gap-2">
                {testing ? '⏳ Testing…' : '🔌 Test Connection'}
                {testOk===true && !testing && <span className="text-[#7A9E7E]">✓ OK</span>}
              </button>
              <button onClick={save}
                className="flex-1 py-2 rounded-xl text-white text-sm font-semibold transition-opacity"
                style={{ background:'#C4922A' }}>
                💾 Save Config
              </button>
            </div>
          </div>
        </div>

        {/* Dispatch log */}
        <div className="rounded-2xl border border-[#E8DDD0] card-shadow overflow-hidden" style={{ background:'#FFFDF9' }}>
          <div className="flex items-center justify-between px-5 py-3 border-b border-[#E8DDD0]" style={{ background:'#F5EFE6' }}>
            <div className="text-sm font-bold text-[#3D2B1F]">Dispatch Log</div>
            <div className="flex gap-2">
              <button onClick={clearLog}
                className="px-3 py-1 text-xs rounded-lg border border-[#E8DDD0] text-[#7A5C44] hover:bg-[#E8DDD0] transition-colors">
                Clear
              </button>
              <button className="px-3 py-1 text-xs rounded-lg border border-[#C4922A] text-[#C4922A] hover:bg-[#FDF6EC] transition-colors">
                Export
              </button>
            </div>
          </div>
          <div className="overflow-x-auto">
            {logs.length === 0 ? (
              <div className="p-8 text-center text-sm text-[#7A5C44]">No dispatch logs.</div>
            ) : (
              <table className="w-full text-xs">
                <thead>
                  <tr style={{ background:'#FAF7F2' }}>
                    {['Timestamp','Document ID','Status','Records','Duration'].map(h=>(
                      <th key={h} className="text-left px-3 py-2.5 font-semibold text-[#7A5C44] border-b border-[#E8DDD0] whitespace-nowrap">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {logs.map((l,i) => (
                    <tr key={i} className="border-b border-[#E8DDD0] hover:bg-[#FAF7F2] transition-colors">
                      <td className="px-3 py-2.5 font-mono text-[#7A5C44]">{l.ts}</td>
                      <td className="px-3 py-2.5 font-semibold text-[#3D2B1F]">{l.docId}</td>
                      <td className="px-3 py-2.5">
                        <span className={`px-2 py-0.5 rounded-full font-medium ${STATUS_STYLE[l.status]}`}>{l.status}</span>
                      </td>
                      <td className="px-3 py-2.5 text-[#3D2B1F]">{l.records}</td>
                      <td className="px-3 py-2.5 font-mono text-[#7A5C44]">{l.dur}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>

      {/* ABAP Code Preview */}
      <div className="rounded-2xl border border-[#E8DDD0] card-shadow overflow-hidden" style={{ background:'#FFFDF9' }}>
        <div className="flex items-center justify-between px-5 py-3 border-b border-[#E8DDD0]" style={{ background:'#F5EFE6' }}>
          <div>
            <div className="text-sm font-bold text-[#3D2B1F]">ABAP Code Preview</div>
            <div className="text-xs text-[#7A5C44]">Program Z_FINTECH_IMPORT_DOCUMENT · Integration points marked &lt;&lt;AP&gt;&gt;</div>
          </div>
          <button onClick={copyAbap}
            className="px-3 py-1.5 text-xs rounded-xl border border-[#C4922A] text-[#C4922A] hover:bg-[#FDF6EC] transition-colors flex items-center gap-1">
            {abapCopy ? '✅ Copied!' : '📋 Copy ABAP'}
          </button>
        </div>
        <div className="overflow-y-auto p-5" style={{ maxHeight:'360px' }}>
          <pre className="text-xs font-mono leading-relaxed whitespace-pre-wrap"
            dangerouslySetInnerHTML={{ __html: ABAP_CODE
              .replace(/\*[^\n]*/g, s => `<span style="color:#7A9E7E">${s}</span>`)
              .replace(/\b(REPORT|TYPES|BEGIN|END|DATA|OF|TABLE|CALL|FUNCTION|EXPORTING|IMPORTING|TABLES|EXCEPTIONS|IF|ENDIF|RAISE|EVENT)\b/g,
                '<span style="color:#C4922A;font-weight:600">$1</span>')
              .replace(/&lt;&lt;AP\d&gt;&gt;[^\n]*/g,
                s => `<span style="color:#9D7320;font-weight:700;background:rgba(196,146,42,0.1);padding:0 4px;border-radius:3px">${s}</span>`)
            }} />
        </div>
      </div>
    </div>
  )
}
