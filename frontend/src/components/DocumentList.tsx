import { motion, AnimatePresence } from "framer-motion"
import { FileText, Trash2, Eye, Download, Loader2 } from "lucide-react"
import { Button } from "./ui/button"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { documentApi, type UploadedDocument } from "../lib/api"
import { toast } from "react-toastify"

interface DocumentListProps {
  documents: UploadedDocument[]
  onDocumentSelect?: (document: UploadedDocument) => void
  selectedDocumentId?: string
}

export default function DocumentList({
  documents,
  onDocumentSelect,
  selectedDocumentId,
}: DocumentListProps) {
  const queryClient = useQueryClient()

  const deleteMutation = useMutation({
    mutationFn: documentApi.deleteDocument,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["documents"] })
      toast.success(
        <div>
          <div className="font-semibold text-base mb-1">Document Deleted</div>
          <div className="text-sm text-zinc-400">
            Document has been removed successfully.
          </div>
        </div>,
        {
          position: "bottom-right",
          autoClose: 3000,
        }
      )
    },
    onError: () => {
      toast.error(
        <div>
          <div className="font-semibold text-base mb-1">Delete Failed</div>
          <div className="text-sm text-zinc-400">Failed to delete document.</div>
        </div>,
        {
          position: "bottom-right",
          autoClose: 3000,
        }
      )
    },
  })

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return "0 Bytes"
    const k = 1024
    const sizes = ["Bytes", "KB", "MB"]
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + " " + sizes[i]
  }

  const getFileIcon = (filename: string) => {
    const ext = filename.split(".").pop()?.toLowerCase()
    return <FileText className="h-5 w-5" />
  }

  if (documents.length === 0) {
    return (
      <div className="text-center py-8 px-4">
        <div className="relative mb-4">
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-16 h-16 bg-gradient-to-r from-[#FF5A48] to-blue-500 rounded-full opacity-20 blur-xl" />
          </div>
          <FileText className="relative h-12 w-12 mx-auto text-zinc-500" />
        </div>
        <p className="text-sm text-white font-semibold mb-1">No Documents Yet</p>
        <p className="text-xs text-zinc-400 mb-3">
          Upload documents to unlock intelligent Q&A
        </p>
        <div className="text-xs text-zinc-500 bg-zinc-900/50 rounded-lg p-3 border border-zinc-800">
          <div className="flex items-center space-x-2 mb-1">
            <div className="w-1 h-1 bg-[#FF5A48] rounded-full" />
            <span>Ask questions about your documents</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-1 h-1 bg-blue-500 rounded-full" />
            <span>Get instant, contextual answers</span>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {/* Instruction Banner */}
      {!selectedDocumentId && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-r from-[#FF5A48]/10 to-blue-500/10 border border-[#FF5A48]/30 rounded-lg p-3 mb-3"
        >
          <div className="flex items-start space-x-2">
            <div className="flex-shrink-0 mt-0.5">
              <div className="w-5 h-5 bg-[#FF5A48]/20 rounded-full flex items-center justify-center">
                <span className="text-[#FF5A48] text-xs font-bold">!</span>
              </div>
            </div>
            <div>
              <p className="text-xs font-semibold text-white mb-1">Select a Document First</p>
              <p className="text-[10px] text-zinc-400 leading-relaxed">
                Click on any document below to activate Q&A mode, then ask questions about it in the chat.
              </p>
            </div>
          </div>
        </motion.div>
      )}
      
      <div className="text-xs text-zinc-500 uppercase tracking-wider px-1 mb-2">
        {selectedDocumentId ? "Active Document" : "Available Documents"} ({documents.length})
      </div>
      <AnimatePresence>
        {documents.map((doc) => (
          <motion.div
            key={doc.id}
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, x: -100 }}
            transition={{ duration: 0.2 }}
            onClick={() => {
              console.log("🟢 Document clicked:", doc)
              onDocumentSelect?.(doc)
            }}
            className={`group relative p-4 rounded-xl border-2 cursor-pointer transition-all duration-300 ${
              selectedDocumentId === doc.id
                ? "bg-gradient-to-r from-[#FF5A48]/15 to-blue-500/10 border-[#FF5A48] shadow-lg shadow-[#FF5A48]/20"
                : "bg-zinc-900/50 border-zinc-800 hover:border-[#FF5A48]/50 hover:bg-zinc-900 hover:shadow-md"
            }`}
          >
            <div className="flex items-start space-x-3 pr-10">
              <div className="relative">
                {selectedDocumentId === doc.id && (
                  <div className="absolute inset-0 bg-[#FF5A48] rounded-lg blur-md opacity-30 animate-pulse" />
                )}
                <div
                  className={`relative flex items-center justify-center w-10 h-10 rounded-lg transition-all ${
                    selectedDocumentId === doc.id
                      ? "bg-gradient-to-br from-[#FF5A48] to-[#FF8A48] text-white"
                      : "bg-zinc-800 text-zinc-400 group-hover:bg-zinc-700 group-hover:text-[#FF5A48]"
                  }`}
                >
                  {getFileIcon(doc.filename)}
                </div>
              </div>
              
              <div className="flex-1 min-w-0">
                <div
                  className={`font-semibold text-sm truncate mb-1 ${
                    selectedDocumentId === doc.id ? "text-white" : "text-zinc-300"
                  }`}
                >
                  {doc.filename}
                </div>
                <div className="flex items-center space-x-2 text-xs text-zinc-500 mb-2">
                  <span>{formatFileSize(doc.size)}</span>
                  <span>•</span>
                  <span>{new Date(doc.uploadedAt).toLocaleDateString()}</span>
                </div>
              </div>
            </div>
            
            {/* Delete button - visible on hover with proper background */}
            {selectedDocumentId !== doc.id && (
              <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-all duration-200 z-10">
                <Button
                  onClick={(e) => {
                    e.stopPropagation()
                    deleteMutation.mutate(doc.id)
                  }}
                  variant="ghost"
                  size="sm"
                  className="h-8 w-8 p-0 bg-zinc-800/90 hover:bg-red-500/20 hover:text-red-400 text-zinc-400 rounded-lg border border-zinc-700 hover:border-red-500/50 shadow-lg backdrop-blur-sm transition-all duration-200"
                  disabled={deleteMutation.isPending}
                >
                  {deleteMutation.isPending ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Trash2 className="h-4 w-4" />
                  )}
                </Button>
              </div>
            )}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}

