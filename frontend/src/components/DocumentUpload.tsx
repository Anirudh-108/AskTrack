import { useState, useRef } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Upload, File, X, FileText, CheckCircle, Loader2, AlertCircle } from "lucide-react"
import { Button } from "./ui/button"
import { useMutation } from "@tanstack/react-query"
import { documentApi, type UploadedDocument } from "../lib/api"
import { toast } from "react-toastify"

interface DocumentUploadProps {
  onDocumentUploaded?: (document: UploadedDocument) => void
}

export default function DocumentUpload({ onDocumentUploaded }: DocumentUploadProps) {
  const [dragActive, setDragActive] = useState(false)
  const [uploadingFiles, setUploadingFiles] = useState<File[]>([])
  const fileInputRef = useRef<HTMLInputElement>(null)

  const uploadMutation = useMutation({
    mutationFn: documentApi.uploadDocument,
    onSuccess: (data) => {
      toast.success(
        <div>
          <div className="font-semibold text-base mb-1">Document Uploaded</div>
          <div className="text-sm text-zinc-400">
            {data.document.filename} is ready for questions.
          </div>
        </div>,
        {
          position: "bottom-right",
          autoClose: 3000,
        }
      )
      onDocumentUploaded?.(data.document)
      setUploadingFiles([])
    },
    onError: (error: any) => {
      toast.error(
        <div>
          <div className="font-semibold text-base mb-1">Upload Failed</div>
          <div className="text-sm text-zinc-400">
            {error.response?.data?.error || "Failed to upload document"}
          </div>
        </div>,
        {
          position: "bottom-right",
          autoClose: 5000,
        }
      )
      setUploadingFiles([])
    },
  })

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true)
    } else if (e.type === "dragleave") {
      setDragActive(false)
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFiles(e.dataTransfer.files)
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault()
    if (e.target.files && e.target.files[0]) {
      handleFiles(e.target.files)
    }
  }

  const handleFiles = (files: FileList) => {
    const file = files[0]
    const validTypes = [
      "application/pdf",
      "text/plain",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ]

    if (!validTypes.includes(file.type)) {
      toast.error(
        <div>
          <div className="font-semibold text-base mb-1">Invalid File Type</div>
          <div className="text-sm text-zinc-400">
            Please upload PDF, TXT, DOC, or DOCX files only.
          </div>
        </div>,
        {
          position: "bottom-right",
          autoClose: 4000,
        }
      )
      return
    }

    if (file.size > 10 * 1024 * 1024) {
      // 10MB limit
      toast.error(
        <div>
          <div className="font-semibold text-base mb-1">File Too Large</div>
          <div className="text-sm text-zinc-400">Maximum file size is 10MB.</div>
        </div>,
        {
          position: "bottom-right",
          autoClose: 4000,
        }
      )
      return
    }

    setUploadingFiles([file])
    uploadMutation.mutate(file)
  }

  const onButtonClick = () => {
    fileInputRef.current?.click()
  }

  return (
    <div className="w-full">
      <input
        ref={fileInputRef}
        type="file"
        accept=".pdf,.txt,.doc,.docx"
        onChange={handleChange}
        className="hidden"
      />

      <motion.div
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        className={`relative border-2 border-dashed rounded-2xl p-10 text-center transition-all duration-300 overflow-hidden ${
          dragActive
            ? "border-[#FF5A48] bg-[#FF5A48]/10 scale-[1.02]"
            : "border-zinc-700 hover:border-[#FF5A48]/50 bg-zinc-900/30 hover:bg-zinc-900/50"
        }`}
      >
        {/* Background gradient effect */}
        <div className="absolute inset-0 bg-gradient-to-br from-[#FF5A48]/5 via-transparent to-blue-500/5 opacity-0 hover:opacity-100 transition-opacity duration-300" />
        
        <AnimatePresence mode="wait">
          {uploadMutation.isPending ? (
            <motion.div
              key="uploading"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="relative flex flex-col items-center space-y-4"
            >
              <div className="relative">
                <div className="absolute inset-0 bg-[#FF5A48] rounded-full blur-xl opacity-30 animate-pulse" />
                <Loader2 className="relative h-16 w-16 text-[#FF5A48] animate-spin" />
              </div>
              <div>
                <p className="text-white font-semibold text-lg">Processing document...</p>
                <p className="text-sm text-zinc-400 mt-2">
                  {uploadingFiles[0]?.name}
                </p>
                <p className="text-xs text-zinc-500 mt-1">
                  Preparing for intelligent Q&A
                </p>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="upload"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="relative flex flex-col items-center space-y-4"
            >
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-r from-[#FF5A48] to-blue-500 rounded-full blur-2xl opacity-20" />
                <div className="relative w-20 h-20 rounded-2xl bg-gradient-to-br from-[#FF5A48] to-[#FF8A48] flex items-center justify-center shadow-lg">
                  <Upload className="h-10 w-10 text-white" />
                </div>
              </div>
              <div>
                <p className="text-white font-bold text-lg mb-2">
                  Upload Document for Q&A
                </p>
                <p className="text-sm text-zinc-300 mb-3">
                  Drop your document here or{" "}
                  <button
                    onClick={onButtonClick}
                    className="text-[#FF5A48] hover:text-[#FF5A48]/80 underline font-semibold"
                  >
                    browse files
                  </button>
                </p>
                <div className="inline-flex items-center space-x-2 px-4 py-2 bg-zinc-800/50 rounded-lg border border-zinc-700">
                  <FileText className="h-4 w-4 text-zinc-400" />
                  <span className="text-xs text-zinc-400">
                    PDF, TXT, DOC, DOCX • Max 10MB
                  </span>
                </div>
              </div>
              
              {/* Feature highlights */}
              <div className="grid grid-cols-2 gap-3 mt-4 w-full max-w-md">
                <div className="flex items-center space-x-2 text-xs text-zinc-400 bg-zinc-900/50 rounded-lg px-3 py-2">
                  <CheckCircle className="h-3 w-3 text-green-500" />
                  <span>Instant answers</span>
                </div>
                <div className="flex items-center space-x-2 text-xs text-zinc-400 bg-zinc-900/50 rounded-lg px-3 py-2">
                  <CheckCircle className="h-3 w-3 text-green-500" />
                  <span>Context-aware</span>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  )
}

