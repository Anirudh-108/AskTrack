import { useState, useRef, useCallback, useEffect } from "react"
import type { KeyboardEvent } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Button } from "./ui/button"
import {
  Tooltip,
  TooltipTrigger,
  FuturisticTooltipContent,
  TooltipProvider,
} from "./ui/futuristic-tooltip"
import {
  Loader2,
  Plus,
  X,
  Search,
  Brain,
  Globe,
  ArrowUp,
  Mic,
  MicOff,
  AlertCircle,
} from "lucide-react"

export type ChatMode = "deep-search" | "thinking-mode" | "web-search"

interface ChatModeOption {
  id: ChatMode
  label: string
  description: string
  icon: React.ComponentType<{ className?: string }>
}

const chatModeOptions: ChatModeOption[] = [
  {
    id: "deep-search",
    label: "Deep Search",
    description: "Comprehensive analysis with detailed insights",
    icon: Search,
  },
  {
    id: "thinking-mode",
    label: "Thinking Mode",
    description: "Step-by-step reasoning and explanations",
    icon: Brain,
  },
  {
    id: "web-search",
    label: "Web Search",
    description: "Real-time information from the web",
    icon: Globe,
  },
]

interface ChatInputProps {
  value: string
  onChange: (value: string) => void
  onSubmit: () => void
  isLoading?: boolean
  disabled?: boolean
  placeholder?: string
  isDocumentMode?: boolean
  documentName?: string
  onExitDocumentMode?: () => void
}

export default function ChatInput({
  value,
  onChange,
  onSubmit,
  isLoading = false,
  disabled = false,
  placeholder = "Ask me anything...",
  isDocumentMode = false,
  documentName,
  onExitDocumentMode,
}: ChatInputProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const dropdownRef1 = useRef<HTMLDivElement>(null)
  const dropdownRef2 = useRef<HTMLDivElement>(null)
  const [isFocused, setIsFocused] = useState(false)
  const [isDropdownOpen, setIsDropdownOpen] = useState(false)
  const [selectedMode, setSelectedMode] = useState<ChatMode | null>(null)
  const [isRecording, setIsRecording] = useState(false)
  const [voiceError] = useState<string | null>(null)

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (!isDropdownOpen) return

      const clickedOutsideDropdown1 =
        dropdownRef1.current && !dropdownRef1.current.contains(event.target as Node)
      const clickedOutsideDropdown2 =
        dropdownRef2.current && !dropdownRef2.current.contains(event.target as Node)

      // Close if clicked outside both dropdown containers
      if (
        (selectedMode === null && clickedOutsideDropdown1) ||
        (selectedMode !== null && clickedOutsideDropdown2)
      ) {
        setIsDropdownOpen(false)
      }
    }

    // Only add listener when dropdown is open for better performance
    if (isDropdownOpen) {
      document.addEventListener("mousedown", handleClickOutside)
      return () => {
        document.removeEventListener("mousedown", handleClickOutside)
      }
    }
  }, [isDropdownOpen, selectedMode])

  const adjustHeight = useCallback(() => {
    const textarea = textareaRef.current
    if (textarea) {
      textarea.style.height = "auto"
      const scrollHeight = textarea.scrollHeight
      textarea.style.height = `${Math.min(scrollHeight, 400)}px`
    }
  }, [])

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      onChange(e.target.value)
      adjustHeight()
    },
    [onChange, adjustHeight]
  )

  const handleKeyDown = useCallback(
    (e: KeyboardEvent<HTMLTextAreaElement>) => {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault()
        if (value.trim() && !isLoading) {
          onSubmit()
        }
      }
    },
    [value, isLoading, onSubmit]
  )

  const handleSubmit = useCallback(() => {
    if (value.trim() && !isLoading) {
      onSubmit()
    }
  }, [value, isLoading, onSubmit])

  const handleModeSelect = useCallback((mode: ChatMode) => {
    setSelectedMode(mode)
    setIsDropdownOpen(false)
  }, [])

  const handleModeRemove = useCallback(() => {
    setTimeout(() => {
      setSelectedMode(null)
    }, 50)
  }, [])

  const handleVoiceToggle = useCallback(() => {
    setIsRecording(!isRecording)
    // Voice recording functionality would be implemented here
  }, [isRecording])

  const selectedModeOption = selectedMode
    ? chatModeOptions.find((option) => option.id === selectedMode)
    : null

  return (
    <TooltipProvider>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
        className={`relative border-t p-4 sm:p-6 transition-all duration-300 ${
          isDocumentMode
            ? "border-[#FF5A48]/30 bg-gradient-to-r from-[#FF5A48]/5 via-transparent to-blue-500/5"
            : "border-zinc-800/50"
        }`}
        data-testid="enhanced-chat-input-container"
      >
        {/* Mode indicator label with Exit button */}
        {isDocumentMode && (
          <div className="max-w-4xl mx-auto w-full px-2 sm:px-0 mb-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2 text-xs">
                <div className="flex items-center space-x-1.5 px-3 py-1 bg-gradient-to-r from-[#FF5A48]/20 to-blue-500/20 border border-[#FF5A48]/30 rounded-full">
                  <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
                  <span className="text-white font-semibold">Document Q&A Mode</span>
                </div>
                <span className="text-zinc-500">•</span>
                <span className="text-zinc-400">Asking about: {documentName}</span>
              </div>
              {onExitDocumentMode && (
                <Button
                  onClick={onExitDocumentMode}
                  variant="ghost"
                  size="sm"
                  className="text-zinc-400 hover:text-white hover:bg-[#FF5A48]/20 rounded-lg border border-zinc-700/50 hover:border-[#FF5A48]/50 transition-all"
                >
                  <X className="h-4 w-4 mr-1" />
                  <span className="text-xs">Exit Q&A</span>
                </Button>
              )}
            </div>
          </div>
        )}
        
        <div className="relative max-w-4xl mx-auto w-full px-2 sm:px-0">
          <div
            className={`
              relative bg-black/80 backdrop-blur border bg-zinc-900 rounded-2xl transition-all duration-300 shadow-xl
              ${
                disabled
                  ? "border-zinc-800/30 bg-zinc-900/20"
                  : isDocumentMode
                    ? isFocused
                      ? "border-[#FF5A48] shadow-[0_0_20px_rgba(255,90,72,0.3)]"
                      : "border-[#FF5A48]/50 shadow-[0_0_10px_rgba(255,90,72,0.2)]"
                    : isFocused
                      ? "border-zinc-400"
                      : "border-zinc-700/50"
              }
            `}
          >
            <div className="flex items-end space-x-3 p-4">
              {/* Plus Icon Dropdown - Only show when no mode is selected */}
              {!selectedModeOption && (
                <div className="relative" ref={dropdownRef1}>
                  <Button
                    variant="ghost"
                    size="sm"
                    disabled={disabled}
                    onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                    className={`p-2 h-10 w-10 transition-all duration-300 rounded-full bg-zinc-700 ${
                      disabled
                        ? "text-zinc-700 cursor-not-allowed"
                        : isDropdownOpen
                          ? "text-[#FF5A48] bg-zinc-700 hover:bg-zinc-600"
                          : "text-zinc-500 hover:text-white hover:bg-zinc-600"
                    }`}
                    aria-label="Select chat mode"
                    data-testid="mode-selector-button"
                  >
                    <Plus
                      className={`w-5 h-5 text-white transition-transform duration-300 ease-in-out ${
                        isDropdownOpen ? "rotate-45" : "rotate-0"
                      }`}
                      style={{
                        transform: isDropdownOpen ? "rotate(45deg)" : "rotate(0deg)",
                        transition: "transform 0.2s ease-in-out",
                      }}
                    />
                  </Button>

                  {/* Dropdown Menu */}
                  <AnimatePresence>
                    {isDropdownOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: -10, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -10, scale: 0.95 }}
                        transition={{ duration: 0.2 }}
                        className="absolute bottom-full left-0 mb-2 w-72 bg-zinc-900 border border-zinc-700/50 rounded-xl shadow-2xl z-[99999] overflow-hidden"
                      >
                        <div className="p-2">
                          {chatModeOptions.map((option) => (
                            <button
                              key={option.id}
                              onClick={() => handleModeSelect(option.id)}
                              className="w-full flex items-center space-x-3 px-3 py-3 text-left hover:bg-zinc-800/50 rounded-lg transition-colors group"
                              disabled={disabled}
                            >
                              <div className="w-8 h-8 bg-zinc-800/50 group-hover:bg-[#FF5A48]/20 rounded-lg flex items-center justify-center transition-colors">
                                <option.icon className="w-4 h-4 text-zinc-400 group-hover:text-[#FF5A48] transition-colors" />
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="text-sm font-medium text-white group-hover:text-[#FF5A48] transition-colors">
                                  {option.label}
                                </div>
                                <div className="text-xs text-zinc-500 group-hover:text-zinc-400 transition-colors">
                                  {option.description}
                                </div>
                              </div>
                            </button>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              )}

              <div className="flex-1 relative flex items-end">
                <textarea
                  ref={textareaRef}
                  value={value}
                  onChange={handleChange}
                  onKeyDown={handleKeyDown}
                  onFocus={() => setIsFocused(true)}
                  onBlur={() => setIsFocused(false)}
                  placeholder={
                    isDocumentMode
                      ? `Ask a question about ${documentName || "this document"}...`
                      : placeholder
                  }
                  rows={1}
                  style={{
                    minHeight: "40px",
                    maxHeight: "400px",
                    resize: "none",
                    background: "transparent",
                    border: "none",
                    outline: "none",
                    color: "white",
                    fontSize: "16px",
                    paddingRight: "64px",
                    width: "100%",
                    zIndex: 10,
                    position: "relative",
                    lineHeight: "24px",
                    paddingTop: "10px",
                    paddingBottom: "10px",
                  }}
                  data-testid="enhanced-chat-input"
                />

                {/* Character count */}
                {/* {(isFocused || value.length > 0) && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="absolute bottom-2 right-2 flex items-center space-x-2 text-xs text-zinc-500"
                  >
                    <span className="text-zinc-400">
                      {value.length > 0 && `${value.length} chars`}
                    </span>
                  </motion.div>
                )} */}
              </div>

              <div className="flex items-end space-x-2 pb-1">
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      onClick={handleVoiceToggle}
                      disabled={disabled || isLoading}
                      className={`
                        h-10 w-10 p-0 rounded-full transition-all duration-300
                        ${
                          isRecording
                            ? "bg-red-500 hover:bg-red-600 text-white shadow-lg shadow-red-500/20 animate-pulse"
                            : voiceError
                              ? "bg-red-500/20 hover:bg-red-500/30 text-red-400 border border-red-500/30"
                              : "bg-zinc-700 hover:bg-zinc-600 text-zinc-300 hover:text-white"
                        }
                      `}
                      aria-label={isRecording ? "Stop recording" : "Start voice recording"}
                      data-testid="button-mic"
                    >
                      {isRecording ? (
                        <MicOff className="!w-5 !h-5" />
                      ) : voiceError ? (
                        <AlertCircle className="!w-5 !h-5" />
                      ) : (
                        <Mic className="!w-5 !h-5" />
                      )}
                    </Button>
                  </TooltipTrigger>
                  <FuturisticTooltipContent
                    side="top"
                    glowColor={isRecording ? "#ef4444" : "#FF5A48"}
                    showIcon={false}
                  >
                    {voiceError
                      ? voiceError
                      : isRecording
                        ? "Stop recording"
                        : "Start voice recording"}
                  </FuturisticTooltipContent>
                </Tooltip>
                <Button
                  onClick={handleSubmit}
                  disabled={!value.trim() || isLoading || disabled}
                  className={`
                    h-10 w-10 p-0 rounded-full transition-all duration-300
                    ${
                      value.trim() && !isLoading && !disabled
                        ? isDocumentMode
                          ? "bg-gradient-to-r from-[#FF5A48] to-[#FF8A48] hover:from-[#FF6A58] hover:to-[#FF9A58] text-white shadow-lg shadow-[#FF5A48]/30"
                          : "bg-zinc-100 text-black shadow-lg hover:bg-zinc-200"
                        : "bg-zinc-700 text-zinc-400 cursor-not-allowed"
                    }
                  `}
                  aria-label="Send message"
                  data-testid="button-send"
                >
                  {isLoading ? (
                    <Loader2 className="!w-5 !h-5 animate-spin" />
                  ) : (
                    <ArrowUp className="!w-5 !h-5" />
                  )}
                </Button>
              </div>
            </div>

            {/* Mode Tag Display - Second line below input */}
            <AnimatePresence mode="wait">
              {selectedModeOption && (
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{
                    opacity: 1,
                    y: 0,
                    scale: 1,
                    transition: {
                      duration: 0.15,
                      ease: "easeOut",
                      scale: { duration: 0.15, ease: "easeOut" },
                    },
                  }}
                  exit={{
                    opacity: 0,
                    y: -15,
                    scale: 0.7,
                    height: 0,
                    marginBottom: 0,
                    transition: {
                      duration: 0.25,
                      ease: "easeInOut",
                      opacity: { duration: 0.15, delay: 0.05 },
                      scale: { duration: 0.25, ease: "easeInOut" },
                      y: { duration: 0.25, ease: "easeInOut" },
                      height: { duration: 0.2, delay: 0.05, ease: "easeInOut" },
                      marginBottom: {
                        duration: 0.2,
                        delay: 0.05,
                        ease: "easeInOut",
                      },
                    },
                  }}
                  className="flex items-center px-4 pb-1 overflow-hidden"
                >
                  {/* Plus Button on the left */}
                  <motion.div
                    className="relative"
                    ref={dropdownRef2}
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.6, opacity: 0 }}
                    transition={{ duration: 0.12 }}
                  >
                    <Button
                      variant="ghost"
                      size="sm"
                      disabled={disabled}
                      onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                      className={`p-2 h-10 w-10 transition-all duration-300 rounded-full bg-zinc-700 ${
                        disabled
                          ? "text-zinc-700 cursor-not-allowed"
                          : isDropdownOpen
                            ? "text-[#FF5A48] bg-zinc-700 hover:bg-zinc-600"
                            : "text-zinc-500 hover:text-white hover:bg-zinc-600"
                      }`}
                      aria-label="Select chat mode"
                      data-testid="mode-selector-button"
                    >
                      <Plus
                        className={`w-5 h-5 text-white transition-transform duration-300 ease-in-out ${
                          isDropdownOpen ? "rotate-45" : "rotate-0"
                        }`}
                        style={{
                          transform: isDropdownOpen ? "rotate(45deg)" : "rotate(0deg)",
                          transition: "transform 0.3s ease-in-out",
                        }}
                      />
                    </Button>

                    {/* Dropdown Menu */}
                    <AnimatePresence>
                      {isDropdownOpen && (
                        <motion.div
                          initial={{ opacity: 0, y: -10, scale: 0.95 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: -10, scale: 0.95 }}
                          transition={{ duration: 0.2 }}
                          className="absolute bottom-full left-0 mb-2 w-72 bg-zinc-900 border border-zinc-700/50 rounded-xl shadow-2xl z-[99999] overflow-hidden"
                        >
                          <div className="p-2">
                            {chatModeOptions.map((option) => (
                              <button
                                key={option.id}
                                onClick={() => handleModeSelect(option.id)}
                                className="w-full flex items-center space-x-3 px-3 py-3 text-left hover:bg-zinc-800/50 rounded-lg transition-colors group"
                                disabled={disabled}
                              >
                                <div className="w-8 h-8 bg-zinc-800/50 group-hover:bg-[#FF5A48]/20 rounded-lg flex items-center justify-center transition-colors">
                                  <option.icon className="w-4 h-4 text-zinc-400 group-hover:text-[#FF5A48] transition-colors" />
                                </div>
                                <div className="flex-1 min-w-0">
                                  <div className="text-sm font-medium text-white group-hover:text-[#FF5A48] transition-colors">
                                    {option.label}
                                  </div>
                                  <div className="text-xs text-zinc-500 group-hover:text-zinc-400 transition-colors">
                                    {option.description}
                                  </div>
                                </div>
                              </button>
                            ))}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>

                  {/* Mode Tag to the right of plus button */}
                  <motion.div
                    className="ml-3 inline-flex items-center space-x-2 bg-[#FF5A48]/10 border border-[#FF5A48]/30 rounded-full px-3 py-1.5 backdrop-blur-sm"
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.6, opacity: 0 }}
                    transition={{ duration: 0.12, delay: 0.05 }}
                  >
                    <motion.div
                      initial={{ rotate: -180, scale: 0 }}
                      animate={{ rotate: 0, scale: 1 }}
                      exit={{ rotate: 180, scale: 0 }}
                      transition={{ duration: 0.2, delay: 0.05 }}
                    >
                      <selectedModeOption.icon className="w-4 h-4 text-[#FF5A48]" />
                    </motion.div>
                    <motion.span
                      className="text-sm font-medium text-[#FF5A48]"
                      initial={{ x: -10, opacity: 0 }}
                      animate={{ x: 0, opacity: 1 }}
                      exit={{ x: 10, opacity: 0 }}
                      transition={{ duration: 0.15, delay: 0.08 }}
                    >
                      {selectedModeOption.label}
                    </motion.span>
                    <motion.button
                      onClick={handleModeRemove}
                      className="ml-2 p-1 hover:bg-[#FF5A48]/20 rounded-full transition-all duration-150 hover:scale-110 active:scale-95"
                      aria-label="Remove mode"
                      initial={{ scale: 0, rotate: 180 }}
                      animate={{ scale: 1, rotate: 0 }}
                      exit={{ scale: 0, rotate: -180 }}
                      transition={{ duration: 0.15, delay: 0.1 }}
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      <X className="w-3 h-3 text-[#FF5A48] transition-colors duration-150" />
                    </motion.button>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Voice Recording Status Indicator */}
          <AnimatePresence>
            {(isRecording || voiceError) && (
              <motion.div
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -10, scale: 0.95 }}
                transition={{ duration: 0.2 }}
                className="mt-3 flex items-center justify-center"
              >
                <div
                  className={`
                    flex items-center space-x-2 px-4 py-2 rounded-full text-sm font-medium
                    ${
                      isRecording
                        ? "bg-red-500/10 border border-red-500/30 text-red-400"
                        : "bg-red-500/10 border border-red-500/30 text-red-400"
                    }
                  `}
                >
                  {isRecording ? (
                    <>
                      <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
                      <span>Recording... Please Speak now</span>
                    </>
                  ) : voiceError ? (
                    <>
                      <AlertCircle className="w-4 h-4" />
                      <span>{voiceError}</span>
                    </>
                  ) : null}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </TooltipProvider>
  )
}
