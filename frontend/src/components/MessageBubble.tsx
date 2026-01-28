import { useState, useCallback, useMemo, useEffect } from "react"
import { motion } from "framer-motion"
import ReactMarkdown from "react-markdown"
import remarkGfm from "remark-gfm"
import remarkBreaks from "remark-breaks"
import { Avatar, AvatarFallback } from "./ui/avatar"
import { Button } from "./ui/button"
import { User, Copy, Check, Clock, Sparkles, ThumbsUp, ThumbsDown, Brain, Zap } from "lucide-react"

interface MessageBubbleProps {
  isUser: boolean
  message: string
  timestamp?: Date
  isLoading?: boolean
  messageId?: string
  isNewMessage?: boolean
}

export default function MessageBubble({
  isUser,
  message,
  timestamp,
  isLoading = false,
  messageId,
  isNewMessage = true,
}: MessageBubbleProps) {
  const [copied, setCopied] = useState(false)
  const [showTimestamp, setShowTimestamp] = useState(false)
  const [isThumbsUpSelected, setIsThumbsUpSelected] = useState(false)
  const [isThumbsDownSelected, setIsThumbsDownSelected] = useState(false)
  const [displayedText, setDisplayedText] = useState("")
  const [isTyping, setIsTyping] = useState(false)

  const messageDisplayId = messageId || "unknown"

  const animationProps = useMemo(() => {
    return isUser
      ? {
          initial: { opacity: 0, x: 20 },
          animate: { opacity: 1, x: 0 },
          transition: { duration: 0.4, ease: "easeOut" },
        }
      : {
          initial: { opacity: 0, x: -20 },
          animate: { opacity: 1, x: 0 },
          transition: { duration: 0.4, ease: "easeOut" },
        }
  }, [isUser])

  const handleCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(message)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (error) {
      console.error("Failed to copy message")
    }
  }, [message])

  const handleThumbsUp = useCallback(() => {
    setIsThumbsUpSelected((prev) => !prev)
    if (isThumbsDownSelected) {
      setIsThumbsDownSelected(false)
    }
  }, [isThumbsDownSelected])

  const handleThumbsDown = useCallback(() => {
    setIsThumbsDownSelected((prev) => !prev)
    if (isThumbsUpSelected) {
      setIsThumbsUpSelected(false)
    }
  }, [isThumbsUpSelected])

  const formatTimestamp = (date: Date) => {
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
  }

  // Typing effect for AI messages
  useEffect(() => {
    if (!isUser && !isLoading && message) {
      if (message.length > 5000 || !isNewMessage) {
        setDisplayedText(message)
        setIsTyping(false)
        return
      }

      setDisplayedText("")
      setIsTyping(true)

      const messageLength = message.length
      const maxTypingTime = 3000
      const minDelay = 5
      let delay = 10
      let stepSize = 1

      if (messageLength > 1000) {
        delay = Math.max(minDelay, Math.min(20, maxTypingTime / messageLength))
        if (delay <= minDelay) {
          stepSize = Math.ceil(messageLength / (maxTypingTime / minDelay))
          delay = minDelay
        }
      }

      let currentIndex = 0
      const timeouts: number[] = []

      const typeText = () => {
        if (currentIndex < messageLength) {
          const nextIndex = Math.min(currentIndex + stepSize, messageLength)
          setDisplayedText(message.slice(0, nextIndex))
          currentIndex = nextIndex

          const timeoutId = window.setTimeout(typeText, delay)
          timeouts.push(timeoutId)
        } else {
          setIsTyping(false)
        }
      }

      const initialTimeoutId = window.setTimeout(typeText, 50)
      timeouts.push(initialTimeoutId)

      return () => {
        timeouts.forEach((id) => clearTimeout(id))
      }
    } else if (isUser) {
      setDisplayedText(message)
      setIsTyping(false)
    }
  }, [message, isUser, isLoading, isNewMessage])

  if (isUser) {
    return (
      <motion.div
        {...animationProps}
        className="flex justify-end group mb-6"
        data-testid={`message-user-${messageDisplayId}`}
      >
        <div className="flex items-end space-x-4 max-w-2xl">
          <div className="relative">
            <motion.div className="bg-zinc-900 text-white rounded-2xl rounded-br-md px-5 py-4 relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent" />
              <p className="text-white relative z-10 font-medium leading-relaxed">{message}</p>
            </motion.div>

            {timestamp && showTimestamp && (
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.2 }}
                className="absolute -bottom-8 right-0 text-xs text-zinc-400 bg-zinc-900/80 backdrop-blur px-3 py-1 rounded-full border border-zinc-700/50 flex items-center space-x-1"
              >
                <Clock className="w-3 h-3" />
                <span>{formatTimestamp(timestamp)}</span>
              </motion.div>
            )}
          </div>

          <motion.div
            whileHover={{ scale: 1.15, rotate: [0, -10, 10, 0] }}
            onHoverStart={() => setShowTimestamp(true)}
            onHoverEnd={() => setShowTimestamp(false)}
            className="relative focus-visible"
          >
            <motion.div
              animate={{
                boxShadow: [
                  "0 0 15px rgba(99, 102, 241, 0.2)",
                  "0 0 25px rgba(99, 102, 241, 0.4)",
                  "0 0 15px rgba(99, 102, 241, 0.2)",
                ],
              }}
              transition={{
                duration: 3,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              className="absolute inset-0 rounded-full"
            />
            <Avatar className="w-9 h-9 bg-black relative z-10">
              <AvatarFallback className="bg-black">
                <User className="w-4 h-4 text-[#FF5A48]" />
              </AvatarFallback>
            </Avatar>
          </motion.div>
        </div>
      </motion.div>
    )
  }

  return (
    <motion.div
      {...animationProps}
      className="flex justify-start group mb-6"
      data-testid={`message-ai-${messageDisplayId}`}
    >
      <div className="flex items-start space-x-3 max-w-4xl">
        <motion.div
          whileHover={{ scale: 1.1, rotate: [0, -5, 5, 0] }}
          onHoverStart={() => setShowTimestamp(true)}
          onHoverEnd={() => setShowTimestamp(false)}
          className="relative focus-visible"
        >
          <motion.div
            animate={{
              boxShadow: [
                "0 0 20px rgba(255, 90, 72, 0.3)",
                "0 0 30px rgba(255, 90, 72, 0.5)",
                "0 0 20px rgba(255, 90, 72, 0.3)",
              ],
            }}
            transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
            className="absolute inset-0 rounded-full"
          />
          <Avatar className="w-10 h-10 bg-black relative z-10">
            <AvatarFallback className="bg-black">
              <Brain className="w-5 h-5 text-[#FF5A48]" />
            </AvatarFallback>
          </Avatar>
        </motion.div>

        <div className="flex-1">
          <motion.div className="bg-zinc-900/70 backdrop-blur-xl border border-zinc-700/60 rounded-2xl rounded-tl-md px-6 py-4 shadow-2xl relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-zinc-800/20 via-zinc-900/40 to-zinc-950/60" />

            <div className="relative z-10">
              {isLoading ? (
                <div className="flex items-center space-x-3 py-2">
                  <div className="flex space-x-2">
                    <motion.div
                      className="w-3 h-3 bg-gradient-to-r from-[#FF5A48] to-[#FF7A5A] rounded-full"
                      animate={{ scale: [1, 1.4, 1], opacity: [1, 0.5, 1] }}
                      transition={{ duration: 0.8, repeat: Infinity, delay: 0 }}
                    />
                    <motion.div
                      className="w-3 h-3 bg-gradient-to-r from-[#FF5A48] to-[#FF7A5A] rounded-full"
                      animate={{ scale: [1, 1.4, 1], opacity: [1, 0.5, 1] }}
                      transition={{ duration: 0.8, repeat: Infinity, delay: 0.2 }}
                    />
                    <motion.div
                      className="w-3 h-3 bg-gradient-to-r from-[#FF5A48] to-[#FF7A5A] rounded-full"
                      animate={{ scale: [1, 1.4, 1], opacity: [1, 0.5, 1] }}
                      transition={{ duration: 0.8, repeat: Infinity, delay: 0.4 }}
                    />
                  </div>
                  <span className="text-zinc-300 font-medium">AskTrack is thinking...</span>
                </div>
              ) : (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3 }}
                  className="relative"
                >
                  <div className="prose prose-lg max-w-none prose-invert prose-headings:text-zinc-100 prose-p:text-zinc-200 prose-strong:text-[#FF5A48] prose-code:text-[#FF7A5A] prose-code:bg-zinc-800/50 prose-a:text-[#FF5A48]">
                    <ReactMarkdown
                      remarkPlugins={[remarkGfm, remarkBreaks]}
                      components={{
                        h1: ({ children }) => (
                          <h1 className="text-xl font-bold mb-3 text-zinc-100 flex items-center gap-2">
                            <Sparkles className="w-5 h-5 text-[#FF5A48]" />
                            {children}
                          </h1>
                        ),
                        h2: ({ children }) => (
                          <h2 className="text-lg font-semibold mb-2 text-zinc-100 flex items-center gap-2">
                            <Zap className="w-4 h-4 text-[#FF5A48]" />
                            {children}
                          </h2>
                        ),
                        p: ({ children }) => (
                          <p className="mb-3 text-zinc-200 leading-7">{children}</p>
                        ),
                        li: ({ children }) => (
                          <li className="flex items-start gap-2">
                            <span className="text-[#FF5A48] mt-1">•</span>
                            <span className="flex-1">{children}</span>
                          </li>
                        ),
                        strong: ({ children }) => (
                          <strong className="text-[#FF5A48] font-bold">{children}</strong>
                        ),
                      }}
                    >
                      {displayedText}
                    </ReactMarkdown>
                    {isTyping && (
                      <span className="inline-block w-0.5 h-5 bg-[#FF5A48] ml-1 animate-pulse">
                        |
                      </span>
                    )}
                  </div>
                </motion.div>
              )}
            </div>

            {timestamp && showTimestamp && (
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.2 }}
                className="absolute -bottom-8 left-4 text-xs text-zinc-400 flex items-center space-x-2 bg-zinc-900/80 backdrop-blur px-3 py-1 rounded-full border border-zinc-700/50"
              >
                <Clock className="w-3 h-3" />
                <span>{formatTimestamp(timestamp)}</span>
              </motion.div>
            )}
          </motion.div>

          {!isLoading && !isUser && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="flex items-center justify-between mt-4 opacity-0 group-hover:opacity-100 transition-all duration-300"
            >
              <div className="flex items-center space-x-2">
                <motion.button
                  onClick={handleThumbsUp}
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                  className={`${
                    isThumbsUpSelected
                      ? "text-[#FF5A48] bg-black/30"
                      : "text-zinc-400 hover:text-zinc-300 hover:bg-black"
                  } px-3 rounded-md transition-all duration-300`}
                >
                  <ThumbsUp className="w-4 h-4" />
                </motion.button>

                <motion.button
                  onClick={handleThumbsDown}
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                  className={`${
                    isThumbsDownSelected
                      ? "text-blue-400 bg-black/30"
                      : "text-zinc-400 hover:text-zinc-300 hover:bg-black"
                  } px-3 rounded-md transition-all duration-300`}
                >
                  <ThumbsDown className="w-4 h-4" />
                </motion.button>
              </div>

              <div className="flex items-center space-x-2">
                <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                  <Button
                    onClick={handleCopy}
                    variant="ghost"
                    size="sm"
                    className="text-zinc-400 hover:text-zinc-300 hover:bg-black px-3 transition-all duration-300"
                  >
                    {copied ? (
                      <>
                        <Check className="w-3 h-3 mr-2 text-green-400" />
                        <span className="text-green-400">Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3 mr-2" />
                        Copy
                      </>
                    )}
                  </Button>
                </motion.div>
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </motion.div>
  )
}
