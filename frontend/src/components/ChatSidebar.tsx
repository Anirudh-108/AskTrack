/**
 * Chat Sidebar Component
 * Sidebar for chat history and navigation
 */
import { motion, AnimatePresence } from "framer-motion"
import {
  History,
  Brain,
  Eraser,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Compass,
  FlaskConical,
  SquarePen,
  FileText,
  Upload,
} from "lucide-react"
import { Button } from "./ui/button"
import { Input } from "./ui/input"
import { Modal } from "./ui/modal"
import { useState } from "react"
import Typewriter from "typewriter-effect"
import {
  Tooltip,
  TooltipTrigger,
  FuturisticTooltipContent,
  TooltipProvider,
} from "./ui/futuristic-tooltip"
import DocumentUpload from "./DocumentUpload"
import DocumentList from "./DocumentList"
import { useQuery } from "@tanstack/react-query"
import { documentApi, type UploadedDocument } from "../lib/api"

interface ChatSidebarProps {
  isOpen: boolean
  onToggle: () => void
  onCreateNewChat: () => void
  onClearChat: () => void
  onDiscover?: () => void
  onLabs?: () => void
  hasActiveSession?: boolean
  isLoading?: boolean
  messageCount?: number
  selectedDocumentId?: string
  onDocumentSelect?: (document: UploadedDocument | null) => void
}

export default function ChatSidebar({
  isOpen,
  onToggle,
  onCreateNewChat,
  onClearChat,
  onDiscover,
  onLabs,
  hasActiveSession = false,
  isLoading = false,
  messageCount = 0,
  selectedDocumentId,
  onDocumentSelect,
}: ChatSidebarProps) {
  const [searchQuery, setSearchQuery] = useState("")
  const [activeTab, setActiveTab] = useState<"chat" | "documents">("documents")
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false)

  // Fetch documents
  const { data: documents = [], refetch: refetchDocuments } = useQuery({
    queryKey: ["documents"],
    queryFn: documentApi.getDocuments,
    refetchInterval: 5000, // Refetch every 5 seconds
  })

  const handleDocumentUploaded = () => {
    refetchDocuments()
    setIsUploadModalOpen(false)
  }

  return (
    <TooltipProvider>
      {/* Collapsed Sidebar - Only visible when closed */}
      <AnimatePresence>
        {!isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-y-0 left-0 z-[100] flex flex-col items-center justify-between space-y-2 sm:space-y-4 bg-zinc-950 rounded-lg p-3 pb-8 border border-zinc-800/50"
          >
            {/* Top Content */}
            <div className="flex flex-col items-center space-y-2 sm:space-y-4 pt-4">
              {/* AskTrack Logo */}
              <motion.div
                initial={{ y: -10, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.1, duration: 0.3 }}
                className="mb-4 flex flex-col items-center space-y-2"
              >
                <img src="/chatbot.png" alt="AskTrack Logo" className="w-7 h-7 object-contain" />
              </motion.div>

              {/* Action Buttons */}
              <motion.div
                initial={{ y: 10, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.25, duration: 0.3 }}
                className="flex flex-col space-y-2"
              >
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      onClick={onToggle}
                      className="bg-zinc-950 text-zinc-300 hover:text-white hover:scale-105 hover:bg-inherit transition-all duration-300 shadow-lg hover:shadow-xl"
                      size="sm"
                      variant="ghost"
                    >
                      <PanelLeftOpen className="!h-5 !w-5" />
                    </Button>
                  </TooltipTrigger>
                  <FuturisticTooltipContent side="right" glowColor="#FF5A48" showIcon={false}>
                    Open Chat Sidebar
                  </FuturisticTooltipContent>
                </Tooltip>

                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      onClick={onCreateNewChat}
                      className="bg-zinc-950 text-zinc-300 hover:text-white hover:scale-105 hover:bg-inherit transition-all duration-300 shadow-lg hover:shadow-xl"
                      size="sm"
                    >
                      <SquarePen className="!h-5 !w-5" />
                    </Button>
                  </TooltipTrigger>
                  <FuturisticTooltipContent side="right" glowColor="#FF5A48" showIcon={false}>
                    Start a new chat conversation
                  </FuturisticTooltipContent>
                </Tooltip>

                {hasActiveSession && (
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        onClick={onClearChat}
                        disabled={isLoading}
                        className="bg-zinc-950 text-zinc-300 hover:text-white hover:scale-105 hover:bg-inherit transition-all duration-300 shadow-lg hover:shadow-xl"
                        size="sm"
                      >
                        <Eraser className="!h-5 !w-5" />
                      </Button>
                    </TooltipTrigger>
                    <FuturisticTooltipContent side="right" glowColor="#ef4444" showIcon={false}>
                      Clear current chat history
                    </FuturisticTooltipContent>
                  </Tooltip>
                )}

                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      onClick={onToggle}
                      className="bg-zinc-950 text-zinc-300 hover:text-white hover:scale-105 hover:bg-inherit transition-all duration-300 shadow-lg hover:shadow-xl"
                      size="sm"
                    >
                      <History className="!h-5 !w-5" />
                    </Button>
                  </TooltipTrigger>
                  <FuturisticTooltipContent side="right" glowColor="#3b82f6" showIcon={false}>
                    Chat History
                  </FuturisticTooltipContent>
                </Tooltip>

                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      onClick={onDiscover}
                      className="bg-zinc-950 text-zinc-300 hover:text-white hover:scale-105 hover:bg-inherit transition-all duration-300 shadow-lg hover:shadow-xl"
                      size="sm"
                    >
                      <Compass className="!h-5 !w-5" />
                    </Button>
                  </TooltipTrigger>
                  <FuturisticTooltipContent side="right" glowColor="#10b981" showIcon={false}>
                    Discover
                  </FuturisticTooltipContent>
                </Tooltip>

                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      onClick={onLabs}
                      className="bg-zinc-950 text-zinc-300 hover:text-white hover:scale-105 hover:bg-inherit transition-all duration-300 shadow-lg hover:shadow-xl"
                      size="sm"
                    >
                      <FlaskConical className="!h-5 !w-5" />
                    </Button>
                  </TooltipTrigger>
                  <FuturisticTooltipContent side="right" glowColor="#8b5cf6" showIcon={false}>
                    Labs
                  </FuturisticTooltipContent>
                </Tooltip>
              </motion.div>
            </div>

            {/* Powered by Info at Bottom */}
            <motion.div
              initial={{ y: 10, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.45, duration: 0.3 }}
              className="flex flex-col items-center space-y-1 text-zinc-500 mb-4"
            >
              <div className="flex items-center space-x-1">
                <div className="w-2 h-2 bg-[#FF5A48] rounded-full animate-pulse"></div>
                <span className="text-xs">AskTrack</span>
              </div>
              <div className="text-xs">Ready to</div>
              <span className="text-xs">Assist</span>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Expanded Sidebar */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ x: "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: "-100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="fixed left-0 top-0 h-full w-80 bg-zinc-950 border-r border-zinc-800/50 z-40 flex flex-col"
          >
            {/* Header Section */}
            <div className="p-4 border-b border-zinc-800/50">
              <div className="mb-5">
                <div className="flex items-center space-x-1 flex-wrap">
                  <Brain className="h-4 w-4 text-[#FF5A48] mr-1" />
                  <h1 className="text-xl font-semibold text-[#FF5A48]">AskTrack</h1>
                </div>
                <div className="text-white text-xl flex items-center">
                  <span className="text-white text-xl">Your&nbsp;</span>
                  <Typewriter
                    options={{
                      strings: [
                        "AI Assistant",
                        "Smart Companion",
                        "Digital Helper",
                        "Intelligent Advisor",
                      ],
                      autoStart: true,
                      loop: true,
                      deleteSpeed: 20,
                      delay: 100,
                      cursor: " >",
                    }}
                  />
                </div>
                <p className="text-sm text-zinc-400">Powered by AI • Real-time insights</p>
              </div>

              <div className="mb-4">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center space-x-2 flex-1">
                    {/* Tabs - Docs first, then Chats */}
                    <button
                      onClick={() => setActiveTab("documents")}
                      data-tab="documents"
                      className={`flex items-center space-x-1 px-3 py-1.5 rounded-lg transition-all duration-300 ${
                        activeTab === "documents"
                          ? "bg-[#FF5A48]/10 text-white"
                          : "text-zinc-400 hover:text-white hover:bg-zinc-800/50"
                      }`}
                    >
                      <FileText className="w-4 h-4" />
                      <span className="text-sm font-medium">Docs</span>
                      {documents.length > 0 && (
                        <span className="ml-1 px-1.5 py-0.5 text-xs bg-[#FF5A48] text-white rounded-full">
                          {documents.length}
                        </span>
                      )}
                    </button>
                    <button
                      onClick={() => setActiveTab("chat")}
                      className={`flex items-center space-x-1 px-3 py-1.5 rounded-lg transition-all duration-300 ${
                        activeTab === "chat"
                          ? "bg-[#FF5A48]/10 text-white"
                          : "text-zinc-400 hover:text-white hover:bg-zinc-800/50"
                      }`}
                    >
                      <History className="w-4 h-4" />
                      <span className="text-sm font-medium">Chats</span>
                    </button>
                  </div>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        onClick={onToggle}
                        variant="ghost"
                        className="bg-zinc-950 text-zinc-300 hover:text-white hover:bg-inherit transition-all duration-300 shadow-lg hover:shadow-xl p-2"
                        aria-label="Close sidebar"
                      >
                        <PanelLeftClose className="h-6 w-6" />
                      </Button>
                    </TooltipTrigger>
                    <FuturisticTooltipContent side="bottom" glowColor="#ef4444" showIcon={false}>
                      Close Chat Sidebar
                    </FuturisticTooltipContent>
                  </Tooltip>
                </div>
              </div>

              {/* Search Input */}
              <div className="mb-4">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-zinc-400" />
                  <Input
                    type="text"
                    placeholder={activeTab === "documents" ? "Search documents..." : "Search conversations..."}
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10 bg-zinc-900/50 border-zinc-700/50 text-zinc-200 placeholder:text-zinc-500"
                  />
                </div>
              </div>

              {/* Action Buttons */}
              {activeTab === "chat" ? (
                <div className="space-y-3">
                  <div className="flex space-x-2">
                    <Button
                      onClick={onCreateNewChat}
                      className="flex-1 bg-zinc-950 hover:text-white hover:bg-zinc-800/50 border border-zinc-700/50 hover:border-[#FF5A48]/50 transition-all duration-300"
                      size="sm"
                    >
                      New Chat
                    </Button>
                    {hasActiveSession && (
                      <Button
                        onClick={onClearChat}
                        disabled={isLoading}
                        variant="ghost"
                        size="sm"
                        className="hover:text-white hover:bg-zinc-800/50 border border-zinc-700/50 hover:border-[#FF5A48]/50 transition-all duration-300"
                      >
                        Clear
                      </Button>
                    )}
                  </div>
                </div>
              ) : (
                <div className="relative">
                  <div className="absolute inset-0 bg-gradient-to-r from-[#FF5A48] to-[#FF8A48] rounded-lg blur-md opacity-30" />
                  <Button
                    onClick={() => setIsUploadModalOpen(true)}
                    className="relative w-full bg-gradient-to-r from-[#FF5A48] to-[#FF8A48] hover:from-[#FF6A58] hover:to-[#FF9A58] border-none transition-all duration-300 shadow-lg font-semibold"
                    size="sm"
                  >
                    <Upload className="h-4 w-4 mr-2" />
                    Upload for Q&A
                  </Button>
                </div>
              )}
            </div>

            {/* Content Section - Tabs */}
            <div className="flex-1 overflow-y-auto p-4">
              <AnimatePresence mode="wait">
                {activeTab === "chat" ? (
                  <motion.div
                    key="chat"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    transition={{ duration: 0.2 }}
                    className="text-center text-zinc-400 py-8"
                  >
                    <History className="h-12 w-12 mx-auto mb-4 opacity-50 text-zinc-400" />
                    <p className="text-sm text-zinc-400">
                      {messageCount > 0
                        ? `${messageCount} messages in current chat`
                        : "No conversations yet"}
                    </p>
                    <p className="text-xs mt-1 text-zinc-500">Start chatting to see your history</p>
                  </motion.div>
                ) : (
                  <motion.div
                    key="documents"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.2 }}
                  >
                    <DocumentList
                      documents={documents}
                      onDocumentSelect={(doc) => {
                        console.log("🟡 Sidebar passing document to Chat:", doc)
                        onDocumentSelect?.(doc)
                      }}
                      selectedDocumentId={selectedDocumentId}
                    />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Bottom Info Section - Developer Info */}
            <div className="p-4 border-t border-zinc-800/50 bg-zinc-900/20">
              <div className="space-y-3">
                {/* Status Indicator */}
                <div className="flex items-center justify-between text-xs text-zinc-400">
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-[#FF5A48] rounded-full animate-pulse"></div>
                    <span>Built for clarity and trust</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <div className="w-1 h-1 bg-green-500 rounded-full"></div>
                    <span>Online</span>
                  </div>
                </div>
                
                {/* Developer Info Card */}
                <div className="bg-gradient-to-r from-zinc-800/50 to-zinc-900/50 border border-zinc-700/50 rounded-lg p-3">
                  <div className="flex items-center space-x-2 mb-2">
                    <div className="w-8 h-8 rounded-full flex items-center justify-center p-1">
                      <img src="/chatbot.png" alt="AskTrack Logo" className="w-full h-full object-contain" />
                    </div>
                    <div>
                      <div className="text-xs font-semibold text-white">AskTrack</div>
                      <div className="text-[10px] text-zinc-500">AI Document Assistant</div>
                    </div>
                  </div>
                  
                  <div className="border-t border-zinc-700/50 pt-2 mt-2 space-y-1">
                    <div className="text-[10px] text-zinc-400">
                      <span className="text-zinc-500">Developed by:</span>
                      <span className="text-white font-medium ml-1">Anirudh Suryawanshi</span>
                    </div>
                    <div className="text-[10px] text-zinc-400">
                      <span className="text-zinc-500">Version:</span>
                      <span className="text-zinc-300 ml-1">1.0.0</span>
                    </div>
                    <div className="text-[10px] text-zinc-400">
                      <span className="text-zinc-500">Tech Stack:</span>
                      <span className="text-zinc-300 ml-1">React + FastAPI</span>
                    </div>
                  </div>
                  
                  <div className="text-[10px] text-zinc-600 text-center mt-2 pt-2 border-t border-zinc-700/50">
                    © 2026 AskTrack • All rights reserved
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Document Upload Modal */}
      <Modal
        isOpen={isUploadModalOpen}
        onClose={() => setIsUploadModalOpen(false)}
        title="Upload Document"
        maxWidth="max-w-2xl"
      >
        <div className="space-y-4">
          <p className="text-zinc-400 text-sm">
            Upload documents to ask questions about them. Supported formats: PDF, TXT, DOC, DOCX.
          </p>
          <DocumentUpload onDocumentUploaded={handleDocumentUploaded} />
        </div>
      </Modal>
    </TooltipProvider>
  )
}
