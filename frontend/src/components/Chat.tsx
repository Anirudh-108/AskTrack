import { useState, useRef, useEffect } from "react"
import { useMutation, useQuery } from "@tanstack/react-query"
import { motion, AnimatePresence } from "framer-motion"
import { ArrowDown, FileText, X, Upload } from "lucide-react"
import { toast } from "react-toastify"
import { chatApi, documentApi, type ChatMessage, type UploadedDocument } from "../lib/api"
import MessageBubble from "./MessageBubble"
import TypingIndicator from "./TypingIndicator"
import ChatInput from "./ChatInput"
import ChatSidebar from "./ChatSidebar"
import ChatNavbar from "./ChatNavbar"
import Typewriter from "typewriter-effect"
import { Button } from "./ui/button"
import { Modal } from "./ui/modal"
import DocumentUpload from "./DocumentUpload"

export default function Chat() {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [inputMessage, setInputMessage] = useState("")
  const [conversationId, setConversationId] = useState<string | null>(null)
  const [isAtBottom, setIsAtBottom] = useState(true)
  const [isTyping, setIsTyping] = useState(false)
  const [selectedDocument, setSelectedDocument] = useState<UploadedDocument | null>(null)
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false)

  // Fetch documents to check if any are available
  const { data: documents = [] } = useQuery({
    queryKey: ["documents"],
    queryFn: documentApi.getDocuments,
    refetchInterval: 5000,
  })

  // Debug logging for document selection
  useEffect(() => {
    console.log("📄 Selected document changed:", selectedDocument)
  }, [selectedDocument])
  const [isSidebarOpen, setIsSidebarOpen] = useState(() => {
    // Show sidebar by default on larger screens, hide on mobile
    if (typeof window !== "undefined") {
      return window.innerWidth >= 768
    }
    return true
  })

  const messagesEndRef = useRef<HTMLDivElement>(null)
  const chatContainerRef = useRef<HTMLDivElement>(null)

  // Send message mutation
  const sendMessageMutation = useMutation({
    mutationFn: chatApi.sendMessage,
    onMutate: (variables) => {
      // Add user message immediately
      const tempMessage: ChatMessage = {
        id: `temp-${Date.now()}`,
        message: variables.message,
        response: "",
        createdAt: new Date().toISOString(),
      }
      setMessages((prev) => [...prev, tempMessage])
      setIsTyping(true)
      setTimeout(scrollToBottom, 100)
    },
    onSuccess: (data, variables) => {
      // Replace temp message with actual response
      setMessages((prev) => {
        const filtered = prev.filter((msg) => msg.message !== variables.message || !msg.id.startsWith('temp-'))
        return [...filtered, data.message]
      })
      setConversationId(data.conversationId)
      setIsTyping(false)
      setTimeout(scrollToBottom, 100)
    },
    onError: (error: any, variables) => {
      console.error("Failed to send message:", error)
      setIsTyping(false)
      
      // Determine error message based on error type
      let errorResponse = "Sorry, I encountered an error. Please try again."
      
      if (error.code === "ERR_NETWORK" || error.message?.includes("Network Error")) {
        errorResponse = "⚠️ **Backend Connection Error**\n\nCannot connect to the backend server. Please ensure:\n\n1. The backend server is running on port 3001\n2. Run `npm run dev` in the `backend` folder\n3. Check if port 3001 is available\n\n**Command to start backend:**\n```\ncd backend\nnpm run dev\n```"
      } else if (error.response?.status === 500) {
        errorResponse = "The server encountered an error. Please try again or check the backend logs."
      } else if (error.response?.status === 400) {
        errorResponse = "Invalid message format. Please try again."
      }
      
      // Update the temp message with error response
      setMessages((prev) => 
        prev.map((msg) => 
          msg.message === variables.message && msg.id.startsWith('temp-')
            ? { ...msg, response: errorResponse, id: Date.now().toString() }
            : msg
        )
      )
      
      // Show toast notification
      toast.error(
        <div>
          <div className="font-semibold text-base mb-1">Connection Error</div>
          <div className="text-sm text-zinc-400">
            {error.code === "ERR_NETWORK" 
              ? "Backend server is not running. Check console for details."
              : "Failed to send message. Please try again."}
          </div>
        </div>,
        {
          position: "bottom-right",
          autoClose: 5000,
        }
      )
    },
  })

  const handleSendMessage = () => {
    if (!inputMessage.trim() || sendMessageMutation.isPending) return

    const userMessage = inputMessage.trim()
    setInputMessage("")

    // Reset textarea height
    const textarea = document.querySelector("textarea")
    if (textarea) {
      textarea.style.height = "auto"
    }

    // Debug logging
    console.log("🔵 Sending message with document:", {
      message: userMessage,
      selectedDocument: selectedDocument,
      documentId: selectedDocument?.id,
    })

    sendMessageMutation.mutate({
      message: userMessage,
      conversationId: conversationId || undefined,
      documentId: selectedDocument?.id,
    })
  }

  const handleStartNewChat = () => {
    // Check if user is already in a new chat (no messages)
    if (messages.length === 0) {
      toast.info(
        <div>
          <div className="font-semibold text-base mb-1">Already in New Chat</div>
          <div className="text-sm text-zinc-400">
            You're currently in a fresh chat session. Start typing to begin your conversation.
          </div>
        </div>,
        {
          position: "bottom-right",
          autoClose: 3000,
        }
      )
      return
    }

    // Start new chat
    setMessages([])
    setConversationId(null)
    setInputMessage("")

    toast.success(
      <div>
        <div className="font-semibold text-base mb-1">New Chat Started</div>
        <div className="text-sm text-zinc-400">
          Your new conversation is ready. How can I assist you today?
        </div>
      </div>,
      {
        position: "bottom-right",
        autoClose: 3000,
      }
    )
  }

  const handleClearChat = () => {
    setMessages([])
    setInputMessage("")
    toast.success(
      <div>
        <div className="font-semibold text-base mb-1">Chat Cleared</div>
        <div className="text-sm text-zinc-400">
          Your conversation has been cleared successfully.
        </div>
      </div>,
      {
        position: "bottom-right",
        autoClose: 3000,
      }
    )
  }

  const handleDiscover = () => {
    toast.info(
      <div>
        <div className="font-semibold text-base mb-1">Discover - Coming Soon!</div>
        <div className="text-sm text-zinc-400">
          Explore featured conversations, templates, and examples. This feature is currently under
          development.
        </div>
      </div>,
      {
        position: "bottom-right",
        autoClose: 4000,
      }
    )
  }

  const handleLabs = () => {
    toast.info(
      <div>
        <div className="font-semibold text-base mb-1">Labs - Coming Soon!</div>
        <div className="text-sm text-zinc-400">
          Access experimental features and beta testing options. Stay tuned for exciting new
          capabilities!
        </div>
      </div>,
      {
        position: "bottom-right",
        autoClose: 4000,
      }
    )
  }

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  const handleScroll = () => {
    if (!chatContainerRef.current) return

    const { scrollTop, scrollHeight, clientHeight } = chatContainerRef.current
    const atBottom = scrollHeight - scrollTop - clientHeight < 100
    setIsAtBottom(atBottom)
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  // Display messages for rendering
  const displayMessages = messages.flatMap((msg) => {
    const userMessage = {
      id: `user-${msg.id}`,
      isUser: true,
      message: msg.message,
      timestamp: new Date(msg.createdAt),
    }
    
    // Only show AI message if response is not empty
    if (msg.response) {
      return [
        userMessage,
        {
          id: `ai-${msg.id}`,
          isUser: false,
          message: msg.response,
          timestamp: new Date(msg.createdAt),
        },
      ]
    }
    
    // If response is empty (temp message), only show user message
    return [userMessage]
  })

  return (
    <div className="min-h-screen bg-black">
      {/* Chat Sidebar */}
      <ChatSidebar
        isOpen={isSidebarOpen}
        onToggle={() => setIsSidebarOpen(!isSidebarOpen)}
        onCreateNewChat={handleStartNewChat}
        onClearChat={handleClearChat}
        onDiscover={handleDiscover}
        onLabs={handleLabs}
        hasActiveSession={messages.length > 0}
        isLoading={sendMessageMutation.isPending}
        messageCount={messages.length}
        selectedDocumentId={selectedDocument?.id}
        onDocumentSelect={setSelectedDocument}
      />

      {/* Main Chat Area - Positioned next to sidebar */}
      <div className={`transition-all duration-300 ${isSidebarOpen ? "ml-80" : "ml-0"}`}>
        <div className="h-screen flex flex-col overflow-hidden">
          {/* Top Navbar */}
          <ChatNavbar
            onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
            isSidebarOpen={isSidebarOpen}
          />

          <div
            ref={chatContainerRef}
            onScroll={handleScroll}
            className="flex-1 overflow-y-auto bg-black relative"
            data-testid="chat-container"
          >
            {/* Background Pattern */}
            <div className="absolute inset-0 opacity-5">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(255,90,72,0.1),transparent_50%)]" />
              <div
                className="absolute inset-0 bg-[linear-gradient(0deg,transparent_24%,rgba(255,90,72,0.03)_25%,rgba(255,90,72,0.03)_26%,transparent_27%,transparent_74%,rgba(255,90,72,0.03)_75%,rgba(255,90,72,0.03)_76%,transparent_77%,transparent)]"
                style={{ backgroundSize: "50px 50px" }}
              />
            </div>

            <div className="relative z-10 px-4 sm:px-6 lg:px-8 py-8 space-y-6 max-w-6xl mx-auto">
              {displayMessages.length === 0 && !isTyping && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6 }}
                  className="flex flex-col items-center justify-center h-full text-center space-y-8 py-12"
                >
                  <div className="w-28 h-28 mb-2">
                    <img
                      src="/chatbot.png"
                      alt="AskTrack Chatbot"
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <h2 className="font-outfit text-3xl sm:text-4xl lg:text-5xl tracking-tight text-foreground">
                    Welcome to AskTrack, Your
                    <span className="text-[#FF5A48] block">
                      <Typewriter
                        options={{
                          strings: [
                            "Document Q&A Expert",
                            "Intelligent Assistant",
                            "Knowledge Navigator",
                            "Research Companion",
                          ],
                          autoStart: true,
                          loop: true,
                          deleteSpeed: 20,
                          delay: 100,
                          cursor: " >",
                        }}
                      />
                    </span>
                  </h2>

                  {/* Feature Cards - Document Upload and Question Asking */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8 w-full max-w-5xl">
                    {/* Document Upload Card - Featured */}
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.3 }}
                      className="relative group"
                    >
                      <div className="absolute inset-0 bg-gradient-to-r from-[#FF5A48] to-[#FF8A48] rounded-2xl opacity-20 blur-xl group-hover:opacity-30 transition-opacity" />
                      <div className="relative bg-zinc-900/80 backdrop-blur-sm border-2 border-[#FF5A48]/50 rounded-2xl p-6 hover:border-[#FF5A48] transition-all duration-300 flex flex-col">
                        <div className="flex items-center justify-center w-14 h-14 rounded-xl bg-gradient-to-br from-[#FF5A48] to-[#FF8A48] mb-4 mx-auto">
                          <Upload className="h-7 w-7 text-white" />
                        </div>
                        <h3 className="text-xl font-bold text-white mb-2">Upload Documents</h3>
                        <p className="text-sm text-zinc-400 mb-4">
                          Upload PDFs, Word docs, or text files to get instant answers from your documents
                        </p>
                        <div className="space-y-2 mb-4 flex-1">
                          <div className="flex items-start space-x-2 text-xs text-zinc-300">
                            <span className="text-[#FF5A48] mt-0.5">✓</span>
                            <span>PDF, DOCX, TXT formats supported</span>
                          </div>
                          <div className="flex items-start space-x-2 text-xs text-zinc-300">
                            <span className="text-[#FF5A48] mt-0.5">✓</span>
                            <span>AI-powered document analysis</span>
                          </div>
                          <div className="flex items-start space-x-2 text-xs text-zinc-300">
                            <span className="text-[#FF5A48] mt-0.5">✓</span>
                            <span>Instant search across all documents</span>
                          </div>
                        </div>
                        <Button
                          onClick={() => setIsUploadModalOpen(true)}
                          className="w-full bg-gradient-to-r from-[#FF5A48] to-[#FF8A48] hover:from-[#FF6A58] hover:to-[#FF9A58] text-white font-semibold"
                        >
                          <Upload className="h-4 w-4 mr-2" />
                          Upload Your First Document
                        </Button>
                      </div>
                    </motion.div>

                    {/* Ask Questions Card - Featured */}
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.4 }}
                      className="relative group"
                    >
                      <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-purple-500 rounded-2xl opacity-20 blur-xl group-hover:opacity-30 transition-opacity" />
                      <div className="relative bg-zinc-900/80 backdrop-blur-sm border-2 border-blue-500/50 rounded-2xl p-6 hover:border-blue-500 transition-all duration-300">
                        <div className="flex items-center justify-center w-14 h-14 rounded-xl bg-gradient-to-br from-blue-500 to-purple-500 mb-4 mx-auto">
                          <FileText className="h-7 w-7 text-white" />
                        </div>
                        <h3 className="text-xl font-bold text-white mb-2">Ask Questions</h3>
                        <p className="text-sm text-zinc-400 mb-4">
                          Get intelligent answers from your uploaded documents with context-aware AI
                        </p>
                        <div className="space-y-2">
                          {["Summarize this document", "Find key insights", "Extract main points"].map(
                            (suggestion, idx) => (
                              <button
                                key={idx}
                                onClick={() => {
                                  setInputMessage(suggestion)
                                  setTimeout(() => {
                                    const textarea = document.querySelector("textarea")
                                    textarea?.focus()
                                  }, 100)
                                }}
                                className="w-full text-left px-3 py-2 bg-zinc-800/50 hover:bg-zinc-800 border border-zinc-700 hover:border-blue-500/50 rounded-lg text-zinc-300 text-xs transition-all duration-200"
                              >
                                {suggestion}
                              </button>
                            )
                          )}
                        </div>
                      </div>
                    </motion.div>
                  </div>

                  {/* Or use basic chat */}
                  <div className="w-full max-w-5xl mt-8">
                    <div className="flex items-center space-x-4 mb-4">
                      <div className="flex-1 h-px bg-zinc-800" />
                      <span className="text-sm text-zinc-500 uppercase tracking-wider">
                        Or start a basic conversation
                      </span>
                      <div className="flex-1 h-px bg-zinc-800" />
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                      {[
                        "What can you do?",
                        "How does this work?",
                        "Tell me your features",
                        "Get started guide",
                    ].map((suggestion, index) => (
                      <motion.button
                        key={index}
                          initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.6 + index * 0.05 }}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => {
                          setInputMessage(suggestion)
                          setTimeout(() => {
                            const textarea = document.querySelector("textarea")
                            textarea?.focus()
                          }, 100)
                        }}
                          className="px-3 py-2 bg-zinc-900/30 hover:bg-zinc-900/50 border border-zinc-800/50 hover:border-zinc-700 rounded-lg text-zinc-400 hover:text-zinc-300 text-xs transition-all duration-300"
                      >
                        {suggestion}
                      </motion.button>
                    ))}
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Helper Banner when documents exist but none is selected */}
              {messages.length > 0 && documents.length > 0 && !selectedDocument && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="max-w-3xl mx-auto mb-6 px-4"
                >
                  <div className="bg-gradient-to-r from-[#FF5A48]/15 to-blue-500/10 border-2 border-[#FF5A48]/40 rounded-xl p-4 backdrop-blur-sm">
                    <div className="flex items-start space-x-3">
                      <div className="flex-shrink-0">
                        <div className="w-10 h-10 bg-[#FF5A48]/20 rounded-full flex items-center justify-center border border-[#FF5A48]/30">
                          <FileText className="w-5 h-5 text-[#FF5A48]" />
                        </div>
                      </div>
                      <div className="flex-1">
                        <h4 className="text-sm font-semibold text-white mb-1">
                          💡 Want to ask questions about your documents?
                        </h4>
                        <p className="text-xs text-zinc-300 mb-3">
                          You have {documents.length} document{documents.length > 1 ? 's' : ''} uploaded. Select one from the sidebar to start Document Q&A mode.
                        </p>
                        <Button
                          onClick={() => {
                            setIsSidebarOpen(true)
                            const docsTab = document.querySelector('[data-tab="documents"]') as HTMLElement
                            docsTab?.click()
                          }}
                          size="sm"
                          className="bg-gradient-to-r from-[#FF5A48] to-[#FF8A48] hover:from-[#FF6A58] hover:to-[#FF9A58] text-white text-xs h-8"
                        >
                          <FileText className="w-3 h-3 mr-1" />
                          Select a Document
                        </Button>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {displayMessages.map((msg) => (
                <MessageBubble
                  key={msg.id}
                  isUser={msg.isUser}
                  message={msg.message}
                  timestamp={msg.timestamp}
                  messageId={msg.id}
                  isNewMessage={false}
                />
              ))}

              {isTyping && <TypingIndicator isVisible={isTyping} />}

              <div ref={messagesEndRef} />
            </div>
          </div>

          {/* Scroll to Bottom Button - Positioned above chat input */}
          <AnimatePresence>
            {!isAtBottom && displayMessages.length > 0 && (
              <motion.div
                initial={{ opacity: 0, scale: 0.8, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.8, y: 20 }}
                transition={{ duration: 0.3, ease: "easeInOut" }}
                className="absolute z-[999999] left-1/2 transform -translate-x-1/2 bottom-24"
              >
                <button
                  onClick={scrollToBottom}
                  className="mb-[18px] h-10 w-10 rounded-full border border-zinc-700 bg-zinc-800 hover:bg-zinc-700 shadow-lg backdrop-blur-sm transition-all duration-300 group flex items-center justify-center text-white"
                  data-testid="scroll-to-bottom"
                >
                  <ArrowDown className="h-5 w-5 text-white group-hover:scale-110 transition-transform" />
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Chat Input - Sticky at bottom */}
          <div className="shrink-0 sticky bottom-0 z-50">
            <div className="relative bg-black/95 backdrop-blur-sm">
              <ChatInput
                value={inputMessage}
                onChange={setInputMessage}
                onSubmit={handleSendMessage}
                isLoading={sendMessageMutation.isPending}
                disabled={false}
                isDocumentMode={!!selectedDocument}
                documentName={selectedDocument?.filename}
                onExitDocumentMode={() => {
                  console.log("❌ Exit document mode from ChatInput")
                  setSelectedDocument(null)
                }}
              />
            </div>
          </div>
        </div>
      </div>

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
          <DocumentUpload
            onDocumentUploaded={() => {
              setIsUploadModalOpen(false)
              toast.success(
                <div>
                  <div className="font-semibold text-base mb-1">Document Uploaded!</div>
                  <div className="text-sm text-zinc-400">
                    Your document is ready for Q&A. Select it from the sidebar to start asking questions.
                  </div>
                </div>,
                {
                  position: "bottom-right",
                  autoClose: 4000,
                }
              )
            }}
          />
        </div>
      </Modal>
    </div>
  )
}
