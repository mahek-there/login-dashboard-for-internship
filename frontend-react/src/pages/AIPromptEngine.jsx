export default function AIPromptEngine() {
  return (
    <div className="p-8 max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-xl font-bold text-[#3D2B1F]">AI Intelligence</h1>
        <p className="text-sm text-[#7A5C44] mt-1">
          Powered by a purpose-built model for financial document understanding.
        </p>
      </div>

      <div className="rounded-2xl border border-[#E8DDD0] divide-y divide-[#E8DDD0]" style={{ background:'#FFFDF9' }}>
        {[
          { title: 'Field Recognition',    desc: 'Identifies and extracts key fields from any financial document automatically.' },
          { title: 'Structure Mapping',    desc: 'Maps extracted data to your SAP schema — no manual configuration needed.' },
          { title: 'Validation',           desc: 'Cross-checks extracted fields against business rules before export.' },
          { title: 'Multi-format Support', desc: 'Works with invoices, PO orders, tax certificates, and more.' },
          { title: 'Secure Processing',    desc: 'Sensitive information is handled securely throughout the process.' },
        ].map((item, i) => (
          <div key={i} className="px-6 py-4">
            <div className="text-sm font-semibold text-[#3D2B1F] mb-0.5">{item.title}</div>
            <div className="text-xs text-[#7A5C44] leading-relaxed">{item.desc}</div>
          </div>
        ))}
      </div>

      <div className="flex items-center gap-2 px-4 py-3 rounded-xl border border-[#E8DDD0]" style={{ background:'#F5EFE6' }}>
        <span className="w-2 h-2 rounded-full bg-[#7A9E7E] animate-pulse flex-shrink-0" />
        <span className="text-sm text-[#4A7A4E]">AI engine is active and ready</span>
      </div>
    </div>
  )
}
