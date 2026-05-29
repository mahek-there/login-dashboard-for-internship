import { useState, useEffect } from 'react'
import { Loader2 } from 'lucide-react'
import MetricsPanel from '../components/control-panel/MetricsPanel'
import ActiveSessions from '../components/control-panel/ActiveSessions'
import AuditLog from '../components/control-panel/AuditLog'

export default function ControlPanel() {
  const [metrics, setMetrics] = useState(null)
  const [auditLogs, setAuditLogs] = useState([])
  const [activeSessions, setActiveSessions] = useState([])
  const [loading, setLoading] = useState(true)

  const [actionFilter, setActionFilter] = useState('All')
  const [userSearch, setUserSearch] = useState('')

  const fetchData = async () => {
    try {
      const token = localStorage.getItem('token')
      const headers = { 'Authorization': `Bearer ${token}` }
      
      // Get Metrics
      const mRes = await fetch('/api/admin/metrics', { headers })
      const mData = await mRes.json()
      if (mData.success) {
        setMetrics(mData)
      }

      // Get Audit Logs & Sessions
      const queryParams = new URLSearchParams()
      if (actionFilter !== 'All') {
        queryParams.append('actionType', actionFilter)
      }
      
      const aRes = await fetch(`/api/admin/audit-log?${queryParams.toString()}`, { headers })
      const aData = await aRes.json()
      if (aData.success) {
        let filteredLogs = aData.audit_log
        if (userSearch.trim()) {
          filteredLogs = filteredLogs.filter(log => 
            log.userName.toLowerCase().includes(userSearch.toLowerCase())
          )
        }
        setAuditLogs(filteredLogs)
        setActiveSessions(aData.active_sessions)
      }
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
    // Poll every 10 seconds for LIVE actions feed updates
    const interval = setInterval(fetchData, 10000)
    return () => clearInterval(interval)
  }, [actionFilter, userSearch])

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-6">
      <div>
        <h1 className="text-xl font-bold text-[#3D2B1F]">System Control Panel</h1>
        <p className="text-sm text-[#7A5C44] mt-1">Audit administrative actions, active sessions, and global FinTech pipeline usage metrics.</p>
      </div>

      {loading && !metrics ? (
        <div className="flex items-center justify-center p-20 gap-2">
          <Loader2 className="animate-spin text-[#C4922A]" size={20} />
          <span className="text-sm text-[#7A5C44]">Loading Control Panel data...</span>
        </div>
      ) : (
        <div className="space-y-6">
          
          {/* Usage Metrics Row */}
          <MetricsPanel metrics={metrics} />

          {/* Sessions & Audit Logs split row */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Online Sessions Column */}
            <div className="lg:col-span-1">
              <ActiveSessions sessions={activeSessions} />
            </div>

            {/* Audit Log Column */}
            <div className="lg:col-span-2 flex flex-col">
              <AuditLog 
                logs={auditLogs} 
                actionFilter={actionFilter} 
                setActionFilter={setActionFilter}
                userSearch={userSearch}
                setUserSearch={setUserSearch}
              />
            </div>

          </div>

        </div>
      )}
    </div>
  )
}
