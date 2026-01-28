import { motion } from "framer-motion"
import { Avatar, AvatarFallback } from "./ui/avatar"
import { Sparkles } from "lucide-react"

interface TypingIndicatorProps {
  isVisible: boolean
}

export default function TypingIndicator({ isVisible }: TypingIndicatorProps) {
  if (!isVisible) return null

  return (
    <motion.div
      initial={{ opacity: 0, x: -20, scale: 0.9 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      exit={{ opacity: 0, x: -20, scale: 0.9 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className="flex justify-start mb-6"
      data-testid="typing-indicator"
    >
      <div className="flex items-start space-x-3 max-w-4xl">
        <motion.div
          animate={{
            scale: [1, 1.1, 1],
            rotate: [0, 5, -5, 0],
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        >
          <Avatar className="w-8 h-8 bg-gradient-to-br from-[#FF5A48] to-[#FF7A5A]">
            <AvatarFallback className="bg-black">
              <Sparkles className="w-4 h-4 text-[#FF5A48]" />
            </AvatarFallback>
          </Avatar>
        </motion.div>

        <div className="relative">
          <motion.div
            animate={{
              opacity: [0.7, 1, 0.7],
            }}
            transition={{
              duration: 1.5,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            className="bg-zinc-900/60 backdrop-blur border border-zinc-700/50 rounded-2xl rounded-tl-md px-6 py-4 shadow-lg relative overflow-hidden min-w-[120px]"
          >
            <div className="flex items-center space-x-2 relative z-10">
              <div className="flex space-x-1">
                <motion.div
                  animate={{
                    y: [0, -8, 0],
                    scale: [1, 1.2, 1],
                  }}
                  transition={{
                    duration: 0.8,
                    repeat: Infinity,
                    ease: "easeInOut",
                    delay: 0,
                  }}
                  className="w-2 h-2 bg-[#FF5A48] rounded-full"
                />
                <motion.div
                  animate={{
                    y: [0, -8, 0],
                    scale: [1, 1.2, 1],
                  }}
                  transition={{
                    duration: 0.8,
                    repeat: Infinity,
                    ease: "easeInOut",
                    delay: 0.2,
                  }}
                  className="w-2 h-2 bg-[#FF5A48] rounded-full"
                />
                <motion.div
                  animate={{
                    y: [0, -8, 0],
                    scale: [1, 1.2, 1],
                  }}
                  transition={{
                    duration: 0.8,
                    repeat: Infinity,
                    ease: "easeInOut",
                    delay: 0.4,
                  }}
                  className="w-2 h-2 bg-[#FF5A48] rounded-full"
                />
              </div>

              <motion.span
                animate={{
                  opacity: [0.5, 1, 0.5],
                }}
                transition={{
                  duration: 1.2,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
                className="text-zinc-400 text-sm font-medium"
              >
                AskTrack is thinking...
              </motion.span>
            </div>
          </motion.div>

          {/* Subtle glow effect */}
          <motion.div
            animate={{
              scale: [1, 1.05, 1],
              opacity: [0.3, 0.6, 0.3],
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            className="absolute inset-0 bg-[#FF5A48]/10 rounded-2xl blur-xl -z-10"
          />
        </div>
      </div>
    </motion.div>
  )
}
