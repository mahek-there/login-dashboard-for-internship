import { useState, useRef } from 'react'
import { X, Upload, FileText, AlertCircle, CheckCircle2 } from 'lucide-react'

export default function UploadModal({ isOpen, onClose, onUploadSuccess }) {
  const [dragging, setDragging] = useState(false)
  const [file, setFile] = useState(null)
  const [progress, setProgress] = useState(0)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(false)
  const fileInputRef = useRef(null)

  if (!isOpen) return null

  const handleDrag = (e) => {
    e.preventDefault()
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragging(true)
    } else if (e.type === "dragleave") {
      setDragging(false)
    }
  }

  const validateFile = (file) => {
    const allowedTypes = ['.pdf', '.docx', '.txt', '.csv']
    const ext = file.name.substring(file.name.lastIndexOf('.')).toLowerCase()
    if (!allowedTypes.includes(ext)) {
      return "Unsupported file type. Accepted: PDF, DOCX, TXT, CSV."
    }
    const maxSize = 10 * 1024 * 1024 // 10MB
    if (file.size > maxSize) {
      return "File is too large. Maximum size is 10MB."
    }
    return null
  }

  const handleDrop = (e) => {
    e.preventDefault()
    setDragging(false)
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const selectedFile = e.dataTransfer.files[0]
      const err = validateFile(selectedFile)
      if (err) {
        setError(err)
        setFile(null)
      } else {
        setError(null)
        setFile(selectedFile)
        startUpload(selectedFile)
      }
    }
  }

  const handleFileSelect = (e) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0]
      const err = validateFile(selectedFile)
      if (err) {
        setError(err)
        setFile(null)
      } else {
        setError(null)
        setFile(selectedFile)
        startUpload(selectedFile)
      }
    }
  }

  const startUpload = async (selectedFile) => {
    setUploading(true)
    setProgress(10)
    setError(null)

    // Simulate upload progress
    const timer = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 90) {
          clearInterval(timer)
          return 90
        }
        return prev + 15
      })
    }, 200)

    try {
      const formData = new FormData()
      formData.append('file', selectedFile)
      formData.append('file_type', selectedFile.name.split('.').pop().toLowerCase())
      
      const token = localStorage.getItem('token')
      const headers = {}
      if (token) {
        headers['Authorization'] = `Bearer ${token}`
      }

      const res = await fetch('/api/process', {
        method: 'POST',
        headers,
        body: formData
      })
      
      clearInterval(timer)
      setProgress(100)

      const data = await res.json()
      if (data.success) {
        setSuccess(true)
        setTimeout(() => {
          onUploadSuccess(data)
          onClose()
          // reset states
          setFile(null)
          setProgress(0)
          setUploading(false)
          setSuccess(false)
        }, 1000)
      } else {
        setError(data.error || "Upload failed. Please try again.")
        setUploading(false)
      }
    } catch (err) {
      clearInterval(timer)
      setError("Server connection failed.")
      setUploading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45 backdrop-blur-sm">
      <div className="w-full max-w-lg bg-[#FFFDF9] border border-[#E8DDD0] rounded-2xl shadow-2xl flex flex-col overflow-hidden">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#E8DDD0] bg-[#F5EFE6]">
          <h2 className="text-base font-bold text-[#3D2B1F]">Upload Document</h2>
          <button onClick={onClose} aria-label="Close" className="p-1 rounded-lg hover:bg-[#E8DDD0] text-[#7A5C44] transition-colors">
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-4">
          <div 
            onDragEnter={handleDrag}
            onDragOver={handleDrag}
            onDragLeave={handleDrag}
            onDrop={handleDrop}
            className={`border-2 border-dashed rounded-xl p-8 flex flex-col items-center justify-center transition-colors cursor-pointer
              ${dragging ? 'border-[#C4922A] bg-amber-50/30' : 'border-[#E8DDD0] hover:border-[#C4922A] bg-amber-50/10'}`}
            onClick={() => !uploading && fileInputRef.current.click()}
          >
            <input 
              ref={fileInputRef}
              type="file" 
              className="hidden" 
              accept=".pdf,.docx,.txt,.csv"
              onChange={handleFileSelect}
              disabled={uploading}
            />
            
            <Upload size={40} className="text-[#C4922A] mb-4 opacity-75" />
            <p className="text-sm font-medium text-[#3D2B1F]">
              {file ? file.name : 'Drag & drop your document here, or click to browse'}
            </p>
            <p className="text-xs text-[#7A5C44] mt-2">
              Supports PDF, DOCX, TXT, CSV (Max 10MB)
            </p>
          </div>

          {/* Progress / Success / Error */}
          {uploading && (
            <div className="space-y-2">
              <div className="flex justify-between text-xs text-[#7A5C44]">
                <span className="flex items-center gap-1.5 font-medium">
                  <FileText size={14} className="animate-pulse" />
                  Uploading & analyzing document...
                </span>
                <span>{progress}%</span>
              </div>
              <div className="h-2 rounded-full bg-[#E8DDD0] overflow-hidden">
                <div 
                  className="h-full rounded-full transition-all duration-300" 
                  style={{ width: `${progress}%`, background: '#C4922A' }} 
                />
              </div>
            </div>
          )}

          {success && (
            <div className="flex items-center gap-2 text-[#4A7A4E] bg-[#4A7A4E]/10 px-4 py-3 rounded-xl border border-[#4A7A4E]/20 text-sm">
              <CheckCircle2 size={16} />
              <span>Document uploaded and analyzed successfully! Redirecting...</span>
            </div>
          )}

          {error && (
            <div className="flex items-center gap-2 text-[#B85C4A] bg-[#B85C4A]/10 px-4 py-3 rounded-xl border border-[#B85C4A]/20 text-sm">
              <AlertCircle size={16} />
              <span>{error}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
