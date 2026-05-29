import { useState, useEffect } from 'react'
import { Search, Shield, ShieldAlert, UserCheck, UserX, Trash2, X, FileText, Loader2, Calendar } from 'lucide-react'

// Relative time helper
function getRelativeTime(timestamp) {
  if (!timestamp) return 'Never'
  const parsed = new Date(timestamp)
  const now = new Date()
  const diffMs = now - parsed
  const diffSec = Math.floor(diffMs / 1000)
  const diffMin = Math.floor(diffSec / 60)
  const diffHr = Math.floor(diffMin / 60)
  const diffDay = Math.floor(diffHr / 24)

  if (diffSec < 60) return 'Just now'
  if (diffMin < 60) return `${diffMin}m ago`
  if (diffHr < 24) return `${diffHr}h ago`
  if (diffDay < 30) return `${diffDay}d ago`
  
  return parsed.toLocaleDateString()
}

export default function AdminPanel() {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState('All')
  const [statusFilter, setStatusFilter] = useState('All')
  const [selectedUser, setSelectedUser] = useState(null)
  const [userActivity, setUserActivity] = useState([])
  const [loadingActivity, setLoadingActivity] = useState(false)
  const [deleteConfirm, setDeleteConfirm] = useState(null)

  const fetchUsers = async () => {
    setLoading(true)
    try {
      const token = localStorage.getItem('token')
      const headers = { 'Authorization': `Bearer ${token}` }
      const res = await fetch('/api/admin/users', { headers })
      const data = await res.json()
      if (data.success) {
        setUsers(data.users)
      }
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchUsers()
  }, [])

  const handleRoleToggle = async (uid, currentRole) => {
    const nextRole = currentRole === 'admin' ? 'user' : 'admin'
    try {
      const token = localStorage.getItem('token')
      const headers = { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' }
      const res = await fetch(`/api/admin/users/${uid}/role`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ role: nextRole })
      })
      const data = await res.json()
      if (data.success) {
        setUsers(us => us.map(u => u.id === uid ? { ...u, role: nextRole } : u))
        if (selectedUser && selectedUser.id === uid) {
          setSelectedUser(s => ({ ...s, role: nextRole }))
        }
      }
    } catch (err) {
      console.error(err)
    }
  }

  const handleStatusToggle = async (uid, currentStatus) => {
    const nextStatus = currentStatus === 'Active' ? 'Inactive' : 'Active'
    try {
      const token = localStorage.getItem('token')
      const headers = { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' }
      const res = await fetch(`/api/admin/users/${uid}/status`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ status: nextStatus })
      })
      const data = await res.json()
      if (data.success) {
        setUsers(us => us.map(u => u.id === uid ? { ...u, status: nextStatus } : u))
        if (selectedUser && selectedUser.id === uid) {
          setSelectedUser(s => ({ ...s, status: nextStatus }))
        }
      }
    } catch (err) {
      console.error(err)
    }
  }

  const handleDeleteUser = async (uid) => {
    try {
      const token = localStorage.getItem('token')
      const headers = { 'Authorization': `Bearer ${token}` }
      const res = await fetch(`/api/admin/users/${uid}`, {
        method: 'DELETE',
        headers
      })
      const data = await res.json()
      if (data.success) {
        setUsers(us => us.filter(u => u.id !== uid))
        if (selectedUser && selectedUser.id === uid) {
          setSelectedUser(null)
        }
        setDeleteConfirm(null)
      }
    } catch (err) {
      console.error(err)
    }
  }

  const handleRowClick = async (user) => {
    setSelectedUser(user)
    setLoadingActivity(true)
    try {
      const token = localStorage.getItem('token')
      const headers = { 'Authorization': `Bearer ${token}` }
      const res = await fetch(`/api/admin/users/${user.id}/activity`, { headers })
      const data = await res.json()
      if (data.success) {
        setUserActivity(data.activity)
      }
    } catch (err) {
      console.error(err)
    } finally {
      setLoadingActivity(false)
    }
  }

  const filteredUsers = users.filter(u => {
    const matchesSearch = u.name.toLowerCase().includes(search.toLowerCase()) || 
                          u.email.toLowerCase().includes(search.toLowerCase())
    const matchesRole = roleFilter === 'All' || u.role === roleFilter.toLowerCase()
    const matchesStatus = statusFilter === 'All' || u.status === statusFilter
    
    return matchesSearch && matchesRole && matchesStatus
  })

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-6 relative">
      <div>
        <h1 className="text-xl font-bold text-[#3D2B1F]">User Management</h1>
        <p className="text-sm text-[#7A5C44] mt-1">Review activity, deactivate, promote, or remove enterprise user accounts.</p>
      </div>

      {/* Filters bar */}
      <div className="flex flex-wrap gap-4 items-center justify-between p-4 rounded-xl border border-[#E8DDD0]" style={{ background: '#FFFDF9' }}>
        <div className="relative flex-1 min-w-[240px]">
          <Search size={16} className="absolute left-3 text-[#C4922A]" />
          <input 
            type="text"
            placeholder="Search by name or email..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-lg border border-[#E8DDD0] text-sm text-[#3D2B1F] outline-none focus:border-[#C4922A] transition-colors"
            style={{ background: '#FAF7F2' }}
          />
        </div>

        <div className="flex gap-3">
          <select 
            value={roleFilter} 
            onChange={e => setRoleFilter(e.target.value)}
            className="px-3 py-2 rounded-lg border border-[#E8DDD0] text-sm text-[#3D2B1F] bg-[#FAF7F2] outline-none"
          >
            <option value="All">All Roles</option>
            <option value="Admin">Admin</option>
            <option value="User">User</option>
          </select>

          <select 
            value={statusFilter} 
            onChange={e => setStatusFilter(e.target.value)}
            className="px-3 py-2 rounded-lg border border-[#E8DDD0] text-sm text-[#3D2B1F] bg-[#FAF7F2] outline-none"
          >
            <option value="All">All Statuses</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>
        </div>
      </div>

      {/* Main Table */}
      <div className="rounded-2xl border border-[#E8DDD0] overflow-hidden shadow-sm" style={{ background: '#FFFDF9' }}>
        {loading ? (
          <div className="flex items-center justify-center p-20 gap-2">
            <Loader2 className="animate-spin text-[#C4922A]" size={20} />
            <span className="text-sm text-[#7A5C44]">Loading users...</span>
          </div>
        ) : filteredUsers.length === 0 ? (
          <div className="p-20 text-center text-sm text-[#7A5C44]">No users found matching the filter criteria.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr style={{ background: '#F5EFE6' }}>
                  {['Name', 'Email', 'Role', 'Status', 'Last Login', 'Actions'].map(h => (
                    <th key={h} className="text-left px-5 py-3 text-xs font-semibold text-[#7A5C44] border-b border-[#E8DDD0]">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E8DDD0]">
                {filteredUsers.map(u => (
                  <tr 
                    key={u.id} 
                    className="hover:bg-[#FAF7F2] cursor-pointer transition-colors"
                    onClick={() => handleRowClick(u)}
                  >
                    <td className="px-5 py-3.5 font-medium text-[#3D2B1F]">{u.name}</td>
                    <td className="px-5 py-3.5 text-[#7A5C44]">{u.email}</td>
                    <td className="px-5 py-3.5 capitalize">
                      <span className={`inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full font-medium
                        ${u.role === 'admin' ? 'bg-amber-100 text-amber-800' : 'bg-gray-100 text-gray-800'}`}>
                        {u.role === 'admin' && <Shield size={10} />}
                        {u.role}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className={`inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full font-medium
                        ${u.status === 'Active' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'}`}>
                        {u.status}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-[#7A5C44] relative group">
                      <span className="cursor-help border-b border-dashed border-[#7A5C44]/40">
                        {getRelativeTime(u.last_login)}
                      </span>
                      {u.last_login && (
                        <span className="pointer-events-none absolute bottom-8 left-1/2 -translate-x-1/2 z-10 scale-0 transition-all rounded bg-gray-900 px-2 py-1 text-[10px] text-white group-hover:scale-100 whitespace-nowrap shadow-md">
                          {new Date(u.last_login).toLocaleString()}
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-3.5 flex gap-2" onClick={e => e.stopPropagation()}>
                      <button 
                        onClick={() => handleRoleToggle(u.id, u.role)}
                        title={u.role === 'admin' ? 'Demote to User' : 'Promote to Admin'}
                        className="p-1.5 rounded-lg border border-[#E8DDD0] hover:border-amber-500 hover:text-amber-600 transition-colors"
                      >
                        {u.role === 'admin' ? <ShieldAlert size={14} /> : <Shield size={14} />}
                      </button>
                      <button 
                        onClick={() => handleStatusToggle(u.id, u.status)}
                        title={u.status === 'Active' ? 'Deactivate Account' : 'Reactivate Account'}
                        className="p-1.5 rounded-lg border border-[#E8DDD0] hover:border-amber-500 hover:text-amber-600 transition-colors"
                      >
                        {u.status === 'Active' ? <UserX size={14} /> : <UserCheck size={14} />}
                      </button>
                      <button 
                        onClick={() => setDeleteConfirm(u)}
                        title="Delete User"
                        className="p-1.5 rounded-lg border border-[#E8DDD0] hover:border-rose-500 hover:text-rose-600 transition-colors text-rose-500/80"
                      >
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Side Panel slideout for Selected User activity logs */}
      {selectedUser && (
        <div className="fixed inset-y-0 right-0 z-40 w-96 shadow-2xl border-l border-[#E8DDD0] flex flex-col transform transition-transform animate-slideIn" 
             style={{ background: '#FFFDF9' }}>
          
          <div className="px-6 py-4 border-b border-[#E8DDD0] flex items-center justify-between bg-[#F5EFE6]">
            <div>
              <h3 className="text-sm font-bold text-[#3D2B1F]">{selectedUser.name}</h3>
              <p className="text-[11px] text-[#7A5C44]">{selectedUser.email}</p>
            </div>
            <button onClick={() => setSelectedUser(null)} className="p-1 rounded-lg hover:bg-[#E8DDD0] text-[#7A5C44] transition-colors">
              <X size={16} />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-6 space-y-5">
            {/* Short info card */}
            <div className="p-4 rounded-xl border border-[#E8DDD0] bg-[#FAF7F2] space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-[#7A5C44]">Role:</span>
                <span className="font-semibold text-[#3D2B1F] capitalize">{selectedUser.role}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#7A5C44]">Account Status:</span>
                <span className="font-semibold text-[#3D2B1F]">{selectedUser.status}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#7A5C44]">Joined:</span>
                <span className="font-semibold text-[#3D2B1F]">{new Date(selectedUser.createdAt).toLocaleDateString()}</span>
              </div>
            </div>

            {/* Activity Logs feed */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold text-[#3D2B1F] uppercase tracking-wider">User Action History</h4>
              
              {loadingActivity ? (
                <div className="flex items-center gap-2 py-4">
                  <Loader2 className="animate-spin text-[#C4922A]" size={14} />
                  <span className="text-xs text-[#7A5C44]">Retrieving action history...</span>
                </div>
              ) : userActivity.length === 0 ? (
                <div className="text-xs text-[#7A5C44] py-4 text-center">No action history recorded yet.</div>
              ) : (
                <div className="relative pl-4 border-l border-[#E8DDD0] space-y-4">
                  {userActivity.map(a => (
                    <div key={a.id} className="relative text-xs">
                      {/* marker dot */}
                      <span className="absolute -left-[20.5px] top-1 w-2.5 h-2.5 rounded-full border border-amber-200 bg-amber-500" />
                      <div className="font-medium text-[#3D2B1F]">{a.label}</div>
                      <div className="text-[10px] text-[#7A5C44] mt-0.5 flex items-center gap-1">
                        <Calendar size={8} /> {new Date(a.createdAt).toLocaleString()}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
          <div className="rounded-2xl p-6 border border-[#E8DDD0] w-full max-w-sm shadow-2xl bg-[#FFFDF9]">
            <h2 className="text-base font-bold text-[#3D2B1F] mb-2">Delete User Account?</h2>
            <p className="text-sm text-[#7A5C44] mb-6">
              Are you sure you want to permanently delete <span className="font-semibold">{deleteConfirm.name}</span>? This action is irreversible.
            </p>
            <div className="flex gap-3">
              <button 
                onClick={() => setDeleteConfirm(null)}
                className="flex-1 py-2.5 rounded-xl border border-[#E8DDD0] text-sm text-[#7A5C44] hover:bg-[#F5EFE6] transition-colors"
              >
                Cancel
              </button>
              <button 
                onClick={() => handleDeleteUser(deleteConfirm.id)}
                className="flex-1 py-2.5 rounded-xl text-white text-sm font-semibold bg-rose-500 hover:bg-rose-600 transition-colors"
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
