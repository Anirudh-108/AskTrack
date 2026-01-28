import { useState, useEffect, useRef } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
  ChevronDown,
  Share2,
  Settings,
  Menu,
  Sparkles,
  Zap,
  Brain,
  User,
  LogOut,
  UserCircle,
  Copy,
  Mail,
  Bell,
  Lock,
  Palette,
  Info,
} from "lucide-react"
import { Button } from "./ui/button"
import { Modal } from "./ui/modal"
import { Input } from "./ui/input"
import {
  Tooltip,
  TooltipTrigger,
  FuturisticTooltipContent,
  TooltipProvider,
} from "./ui/futuristic-tooltip"
import { toast } from "react-toastify"

interface ChatNavbarProps {
  onToggleSidebar?: () => void
  isSidebarOpen?: boolean
}

type ModelType = "standard" | "advanced" | "expert"

interface Model {
  id: ModelType
  name: string
  description: string
  icon: React.ReactNode
}

const models: Model[] = [
  {
    id: "standard",
    name: "GPT-4o",
    description: "Our most advanced model for complex tasks",
    icon: <Sparkles className="h-4 w-4" />,
  },
  {
    id: "advanced",
    name: "GPT-4o Mini",
    description: "Faster responses for everyday queries",
    icon: <Zap className="h-4 w-4" />,
  },
  {
    id: "expert",
    name: "Claude 3.5 Sonnet",
    description: "Anthropic's most intelligent model",
    icon: <Brain className="h-4 w-4" />,
  },
]

export default function ChatNavbar({ onToggleSidebar, isSidebarOpen }: ChatNavbarProps) {
  const [selectedModel, setSelectedModel] = useState<ModelType>("standard")
  const [isModelDropdownOpen, setIsModelDropdownOpen] = useState(false)
  const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false)
  const [isShareModalOpen, setIsShareModalOpen] = useState(false)
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false)
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false)
  const [isAboutModalOpen, setIsAboutModalOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)
  const profileDropdownRef = useRef<HTMLDivElement>(null)

  const currentModel = models.find((m) => m.id === selectedModel) || models[0]

  // Handle click outside to close model dropdown
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsModelDropdownOpen(false)
      }
    }

    if (isModelDropdownOpen) {
      document.addEventListener("mousedown", handleClickOutside)
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside)
    }
  }, [isModelDropdownOpen])

  // Handle click outside to close profile dropdown
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        profileDropdownRef.current &&
        !profileDropdownRef.current.contains(event.target as Node)
      ) {
        setIsProfileDropdownOpen(false)
      }
    }

    if (isProfileDropdownOpen) {
      document.addEventListener("mousedown", handleClickOutside)
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside)
    }
  }, [isProfileDropdownOpen])

  const handleShare = () => {
    setIsShareModalOpen(true)
  }

  const handleCopyShareLink = () => {
    const shareLink = `${window.location.origin}/chat/shared/abc123`
    navigator.clipboard.writeText(shareLink)
    toast.success(
      <div>
        <div className="font-semibold text-base mb-1">Link Copied!</div>
        <div className="text-sm text-zinc-400">Share link has been copied to clipboard.</div>
      </div>,
      {
        position: "bottom-right",
        autoClose: 3000,
      }
    )
  }

  return (
    <TooltipProvider>
      <div className="sticky top-0 z-50 border-b border-zinc-800/50 bg-black/80 backdrop-blur-xl">
        <div className="flex items-center justify-between h-14 px-4">
          {/* Left Section - Model Selector and Menu Button */}
          <div
            className={`flex items-center space-x-3 transition-all duration-300 ${
              isSidebarOpen ? "ml-[-10px]" : "ml-16"
            }`}
          >
            {!isSidebarOpen && (
              <Button
                onClick={onToggleSidebar}
                variant="ghost"
                size="sm"
                className="lg:hidden text-zinc-400 hover:text-white hover:bg-zinc-800"
              >
                <Menu className="h-5 w-5" />
              </Button>
            )}

            {/* Model Selector */}
            <div className="relative" ref={dropdownRef}>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    onClick={() => setIsModelDropdownOpen(!isModelDropdownOpen)}
                    className="flex items-center space-x-2 px-4 py-2 bg-zinc-900/50 hover:bg-zinc-800 border border-zinc-700/50 hover:border-zinc-600 rounded-xl text-zinc-300 hover:text-white transition-all duration-300"
                  >
                    <span className="flex items-center space-x-2">
                      {currentModel.icon}
                      <span className="font-medium text-sm">{currentModel.name}</span>
                    </span>
                    <motion.div
                      animate={{ rotate: isModelDropdownOpen ? 180 : 0 }}
                      transition={{ duration: 0.2 }}
                    >
                      <ChevronDown className="h-4 w-4" />
                    </motion.div>
                  </Button>
                </TooltipTrigger>
                <FuturisticTooltipContent side="bottom" glowColor="#3b82f6" showIcon={false}>
                  {currentModel.description}
                </FuturisticTooltipContent>
              </Tooltip>

              {/* Model Dropdown Menu */}
              <AnimatePresence>
                {isModelDropdownOpen && (
                  <>
                    {/* Backdrop - Click outside to close */}
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.1 }}
                      className="fixed inset-0 z-[60]"
                      onClick={() => setIsModelDropdownOpen(false)}
                    />

                    {/* Dropdown */}
                    <motion.div
                      initial={{ opacity: 0, y: -10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -10, scale: 0.95 }}
                      transition={{ duration: 0.15 }}
                      className="absolute top-full mt-2 left-0 w-80 z-[70] bg-zinc-900 border border-zinc-700/50 rounded-xl shadow-2xl shadow-black/50 overflow-hidden"
                    >
                      <div className="p-2">
                        {models.map((model) => (
                          <motion.button
                            key={model.id}
                            onClick={() => {
                              setSelectedModel(model.id)
                              setIsModelDropdownOpen(false)
                            }}
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            className={`w-full flex items-start space-x-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                              selectedModel === model.id
                                ? "bg-[#FF5A48]/10 border border-[#FF5A48]/30"
                                : "hover:bg-zinc-800 border border-transparent"
                            }`}
                          >
                            <div
                              className={`mt-0.5 ${
                                selectedModel === model.id ? "text-[#FF5A48]" : "text-zinc-400"
                              }`}
                            >
                              {model.icon}
                            </div>
                            <div className="flex-1 text-left">
                              <div
                                className={`font-medium text-sm ${
                                  selectedModel === model.id ? "text-white" : "text-zinc-300"
                                }`}
                              >
                                {model.name}
                              </div>
                              <div className="text-xs text-zinc-500 mt-1">{model.description}</div>
                            </div>
                            {selectedModel === model.id && (
                              <motion.div
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                className="w-2 h-2 rounded-full bg-[#FF5A48] mt-2"
                              />
                            )}
                          </motion.button>
                        ))}
                      </div>
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Center Section - Empty for now */}
          <div className="flex-1"></div>

          {/* Right Section - Action Buttons */}
          <div className="flex items-center space-x-2">
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  onClick={handleShare}
                  variant="ghost"
                  size="sm"
                  className="text-zinc-400 hover:text-white hover:bg-zinc-800 rounded-full p-2"
                >
                  <Share2 className="h-5 w-5" />
                </Button>
              </TooltipTrigger>
              <FuturisticTooltipContent side="bottom" glowColor="#10b981" showIcon={false}>
                Share conversation
              </FuturisticTooltipContent>
            </Tooltip>

            {/* <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  onClick={handleSettings}
                  variant="ghost"
                  size="sm"
                  className="text-zinc-400 hover:text-white hover:bg-zinc-800 rounded-full p-2"
                >
                  <Settings className="h-5 w-5" />
                </Button>
              </TooltipTrigger>
              <FuturisticTooltipContent
                side="bottom"
                glowColor="#8b5cf6"
                showIcon={false}
              >
                Settings
              </FuturisticTooltipContent>
            </Tooltip> */}

            {/* Profile Dropdown */}
            <div className="relative" ref={profileDropdownRef}>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    onClick={() => setIsProfileDropdownOpen(!isProfileDropdownOpen)}
                    variant="ghost"
                    size="sm"
                    className="text-zinc-400 hover:text-white hover:bg-zinc-800 rounded-full p-2"
                  >
                    <UserCircle className="h-6 w-6" />
                  </Button>
                </TooltipTrigger>
                <FuturisticTooltipContent side="bottom" glowColor="#FF5A48" showIcon={false}>
                  Profile
                </FuturisticTooltipContent>
              </Tooltip>

              {/* Profile Dropdown Menu */}
              <AnimatePresence>
                {isProfileDropdownOpen && (
                  <>
                    {/* Backdrop */}
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.1 }}
                      className="fixed inset-0 z-[60]"
                      onClick={() => setIsProfileDropdownOpen(false)}
                    />

                    {/* Dropdown */}
                    <motion.div
                      initial={{ opacity: 0, y: -10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -10, scale: 0.95 }}
                      transition={{ duration: 0.15 }}
                      className="absolute top-full mt-2 right-0 w-72 z-[70] bg-zinc-900 border border-zinc-700/50 rounded-xl shadow-2xl shadow-black/50 overflow-hidden"
                    >
                      {/* User Info Section */}
                      <div className="p-4 border-b border-zinc-800">
                        <div className="flex items-center space-x-3">
                          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#FF5A48] to-[#FF8A48] flex items-center justify-center">
                            <User className="h-6 w-6 text-white" />
                          </div>
                          <div className="flex-1">
                            <div className="font-semibold text-white text-sm">John Doe</div>
                            <div className="text-xs text-zinc-400">john.doe@example.com</div>
                          </div>
                        </div>
                      </div>

                      {/* Menu Items */}
                      <div className="p-2">
                        <motion.button
                          // whileHover={{ scale: 1.02 }}
                          // whileTap={{ scale: 0.98 }}
                          transition={{ duration: 0.2, ease: "easeInOut" }}
                          onClick={() => {
                            setIsProfileModalOpen(true)
                            setIsProfileDropdownOpen(false)
                          }}
                          className="group w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-300 ease-in-out text-left hover:bg-zinc-800/60"
                        >
                          <UserCircle className="h-4 w-4 text-zinc-400 transition-colors duration-300 ease-in-out group-hover:text-white" />
                          <span className="text-sm text-zinc-300 transition-colors duration-300 ease-in-out group-hover:text-white">View Profile</span>
                        </motion.button>

                        <motion.button
                          // whileHover={{ scale: 1.02 }}
                          // whileTap={{ scale: 0.98 }}
                          transition={{ duration: 0.2, ease: "easeInOut" }}
                          onClick={() => {
                            setIsSettingsModalOpen(true)
                            setIsProfileDropdownOpen(false)
                          }}
                          className="group w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-300 ease-in-out text-left hover:bg-zinc-800/60"
                        >
                          <Settings className="h-4 w-4 text-zinc-400 transition-colors duration-300 ease-in-out group-hover:text-white" />
                          <span className="text-sm text-zinc-300 transition-colors duration-300 ease-in-out group-hover:text-white">Settings</span>
                        </motion.button>

                        <motion.button
                          transition={{ duration: 0.2, ease: "easeInOut" }}
                          onClick={() => {
                            setIsAboutModalOpen(true)
                            setIsProfileDropdownOpen(false)
                          }}
                          className="group w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-300 ease-in-out text-left hover:bg-zinc-800/60"
                        >
                          <Info className="h-4 w-4 text-zinc-400 transition-colors duration-300 ease-in-out group-hover:text-white" />
                          <span className="text-sm text-zinc-300 transition-colors duration-300 ease-in-out group-hover:text-white">About</span>
                        </motion.button>

                        <div className="h-px bg-zinc-800 my-2"></div>

                        <motion.button
                          // whileHover={{ scale: 1.02 }}
                          // whileTap={{ scale: 0.98 }}
                          transition={{ duration: 0.2, ease: "easeInOut" }}
                          onClick={() => {
                            console.log("Logout clicked")
                            setIsProfileDropdownOpen(false)
                          }}
                          className="group w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-300 ease-in-out text-left hover:bg-red-500/10"
                        >
                          <LogOut className="h-4 w-4 text-red-500 transition-colors duration-300 ease-in-out group-hover:text-red-400" />
                          <span className="text-sm text-red-500 transition-colors duration-300 ease-in-out group-hover:text-red-400">Logout</span>
                        </motion.button>
                      </div>
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>

      {/* Share Modal */}
      <Modal
        isOpen={isShareModalOpen}
        onClose={() => setIsShareModalOpen(false)}
        title="Share Conversation"
      >
        <div className="space-y-6">
          <p className="text-zinc-400 text-sm">
            Share this conversation with others using the link below. Anyone with the link will be
            able to view this conversation.
          </p>

          <div className="flex items-center space-x-2">
            <Input
              readOnly
              value={`${window.location.origin}/chat/shared/abc123`}
              className="flex-1 bg-zinc-800 border-zinc-700 text-zinc-300"
            />
            <Button
              onClick={handleCopyShareLink}
              className="bg-[#FF5A48] hover:bg-[#FF5A48]/90 text-white"
            >
              <Copy className="h-4 w-4 mr-2" />
              Copy
            </Button>
          </div>

          <div className="pt-4 border-t border-zinc-800">
            <h3 className="text-sm font-semibold text-white mb-3">Share via</h3>
            <div className="grid grid-cols-2 gap-3">
              <Button
                variant="outline"
                className="border-zinc-700 hover:bg-zinc-800 text-zinc-300"
                onClick={() => {
                  window.open(
                    `mailto:?subject=Check out this conversation&body=${window.location.origin}/chat/shared/abc123`,
                    "_blank"
                  )
                }}
              >
                <Mail className="h-4 w-4 mr-2" />
                Email
              </Button>
              <Button
                variant="outline"
                className="border-zinc-700 hover:bg-zinc-800 text-zinc-300"
                onClick={() => {
                  toast.info(
                    <div>
                      <div className="font-semibold text-base mb-1">Coming Soon!</div>
                      <div className="text-sm text-zinc-400">
                        More sharing options will be available soon.
                      </div>
                    </div>,
                    {
                      position: "bottom-right",
                      autoClose: 3000,
                    }
                  )
                }}
              >
                <Share2 className="h-4 w-4 mr-2" />
                More
              </Button>
            </div>
          </div>
        </div>
      </Modal>

      {/* Settings Modal */}
      <Modal
        isOpen={isSettingsModalOpen}
        onClose={() => setIsSettingsModalOpen(false)}
        title="Settings"
        maxWidth="max-w-3xl"
      >
        <div className="space-y-6">
          {/* General Settings */}
          <div>
            <h3 className="text-sm font-semibold text-white mb-4 flex items-center">
              <Settings className="h-4 w-4 mr-2" />
              General
            </h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-zinc-800/50 rounded-lg">
                <div>
                  <div className="text-sm font-medium text-white">Language</div>
                  <div className="text-xs text-zinc-400 mt-1">Choose your preferred language</div>
                </div>
                <select className="bg-zinc-700 border border-zinc-600 text-zinc-300 rounded-lg px-3 py-2 text-sm">
                  <option>English</option>
                  <option>Spanish</option>
                  <option>French</option>
                </select>
              </div>

              <div className="flex items-center justify-between p-4 bg-zinc-800/50 rounded-lg">
                <div>
                  <div className="text-sm font-medium text-white">Theme</div>
                  <div className="text-xs text-zinc-400 mt-1">
                    Customize your interface appearance
                  </div>
                </div>
                <Button
                  variant="outline"
                  className="border-zinc-700 hover:bg-zinc-800 text-zinc-300"
                >
                  <Palette className="h-4 w-4 mr-2" />
                  Dark
                </Button>
              </div>
            </div>
          </div>

          {/* Notifications */}
          <div className="pt-6 border-t border-zinc-800">
            <h3 className="text-sm font-semibold text-white mb-4 flex items-center">
              <Bell className="h-4 w-4 mr-2" />
              Notifications
            </h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-zinc-800/50 rounded-lg">
                <div>
                  <div className="text-sm font-medium text-white">Email Notifications</div>
                  <div className="text-xs text-zinc-400 mt-1">Receive updates via email</div>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input type="checkbox" className="sr-only peer" defaultChecked />
                  <div className="w-11 h-6 bg-zinc-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#FF5A48]"></div>
                </label>
              </div>

              <div className="flex items-center justify-between p-4 bg-zinc-800/50 rounded-lg">
                <div>
                  <div className="text-sm font-medium text-white">Push Notifications</div>
                  <div className="text-xs text-zinc-400 mt-1">
                    Get notified about important updates
                  </div>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input type="checkbox" className="sr-only peer" />
                  <div className="w-11 h-6 bg-zinc-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#FF5A48]"></div>
                </label>
              </div>
            </div>
          </div>

          {/* Privacy */}
          <div className="pt-6 border-t border-zinc-800">
            <h3 className="text-sm font-semibold text-white mb-4 flex items-center">
              <Lock className="h-4 w-4 mr-2" />
              Privacy & Security
            </h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-zinc-800/50 rounded-lg">
                <div>
                  <div className="text-sm font-medium text-white">Chat History</div>
                  <div className="text-xs text-zinc-400 mt-1">Save conversation history</div>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input type="checkbox" className="sr-only peer" defaultChecked />
                  <div className="w-11 h-6 bg-zinc-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#FF5A48]"></div>
                </label>
              </div>
            </div>
          </div>

          <div className="flex justify-end space-x-3 pt-4">
            <Button
              variant="outline"
              onClick={() => setIsSettingsModalOpen(false)}
              className="border-zinc-700 hover:bg-zinc-800 text-zinc-300"
            >
              Cancel
            </Button>
            <Button
              onClick={() => {
                toast.success(
                  <div>
                    <div className="font-semibold text-base mb-1">Settings Saved</div>
                    <div className="text-sm text-zinc-400">
                      Your preferences have been updated successfully.
                    </div>
                  </div>,
                  {
                    position: "bottom-right",
                    autoClose: 3000,
                  }
                )
                setIsSettingsModalOpen(false)
              }}
              className="bg-[#FF5A48] hover:bg-[#FF5A48]/90 text-white"
            >
              Save Changes
            </Button>
          </div>
        </div>
      </Modal>

      {/* Profile Modal */}
      <Modal
        isOpen={isProfileModalOpen}
        onClose={() => setIsProfileModalOpen(false)}
        title="Profile"
      >
        <div className="space-y-6">
          {/* Profile Picture */}
          <div className="flex items-center space-x-4">
            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-[#FF5A48] to-[#FF8A48] flex items-center justify-center">
              <User className="h-10 w-10 text-white" />
            </div>
            <div>
              <Button variant="outline" className="border-zinc-700 hover:bg-zinc-800 text-zinc-300">
                Change Photo
              </Button>
            </div>
          </div>

          {/* Profile Information */}
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-zinc-300 mb-2">Full Name</label>
              <Input
                defaultValue="John Doe"
                className="bg-zinc-800 border-zinc-700 text-zinc-300"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-zinc-300 mb-2">Email</label>
              <Input
                defaultValue="john.doe@example.com"
                type="email"
                className="bg-zinc-800 border-zinc-700 text-zinc-300"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-zinc-300 mb-2">Bio</label>
              <textarea
                defaultValue="AI enthusiast and tech explorer"
                rows={3}
                className="w-full bg-zinc-800 border border-zinc-700 text-zinc-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#FF5A48]"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-zinc-300 mb-2">Location</label>
              <Input
                defaultValue="San Francisco, CA"
                className="bg-zinc-800 border-zinc-700 text-zinc-300"
              />
            </div>
          </div>

          <div className="flex justify-end space-x-3 pt-4 border-t border-zinc-800">
            <Button
              variant="outline"
              onClick={() => setIsProfileModalOpen(false)}
              className="border-zinc-700 hover:bg-zinc-800 text-zinc-300"
            >
              Cancel
            </Button>
            <Button
              onClick={() => {
                toast.success(
                  <div>
                    <div className="font-semibold text-base mb-1">Profile Updated</div>
                    <div className="text-sm text-zinc-400">
                      Your profile information has been saved successfully.
                    </div>
                  </div>,
                  {
                    position: "bottom-right",
                    autoClose: 3000,
                  }
                )
                setIsProfileModalOpen(false)
              }}
              className="bg-[#FF5A48] hover:bg-[#FF5A48]/90 text-white"
            >
              Save Changes
            </Button>
          </div>
        </div>
      </Modal>

      {/* About Modal - Developer Info */}
      <Modal
        isOpen={isAboutModalOpen}
        onClose={() => setIsAboutModalOpen(false)}
        title="About AskTrack"
        maxWidth="max-w-2xl"
      >
        <div className="space-y-6">
          {/* App Info */}
          <div className="flex items-center space-x-4">
            <div className="w-20 h-20 rounded-2xl flex items-center justify-center p-3">
              <img src="/chatbot.png" alt="AskTrack Logo" className="w-full h-full object-contain" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-white">AskTrack</h2>
              <p className="text-sm text-zinc-400">AI-Powered Document Assistant</p>
              <p className="text-xs text-zinc-500 mt-1">Version 1.0.0</p>
            </div>
          </div>

          {/* Description */}
          <div className="bg-gradient-to-r from-zinc-800/50 to-zinc-900/50 border border-zinc-700/50 rounded-xl p-4">
            <p className="text-sm text-zinc-300 leading-relaxed">
              AskTrack is an intelligent document Q&A platform that leverages advanced AI and RAG (Retrieval-Augmented Generation) technology to help you interact with your documents in natural language. Upload your documents and get instant, accurate answers to your questions.
            </p>
          </div>

          {/* Developer Section */}
          <div className="border-t border-zinc-800 pt-6">
            <h3 className="text-sm font-semibold text-white mb-4 flex items-center">
              <User className="h-4 w-4 mr-2 text-[#FF5A48]" />
              Developer Information
            </h3>
            
            <div className="bg-gradient-to-r from-zinc-800/50 to-zinc-900/50 border border-zinc-700/50 rounded-xl p-6 space-y-4">
              <div className="flex items-start space-x-3">
                <div className="w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0 p-2">
                  <img src="/chatbot.png" alt="Developer" className="w-full h-full object-contain" />
                </div>
                <div className="flex-1">
                  <div className="text-base font-semibold text-white">Anirudh Suryawanshi</div>
                  <div className="text-sm text-zinc-400 mt-1">Full Stack Developer</div>
                  <div className="text-xs text-zinc-500 mt-2">
                    Passionate about AI, machine learning, and building innovative solutions.
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 pt-4 border-t border-zinc-700/50">
                <div>
                  <div className="text-xs text-zinc-500 mb-1">Frontend</div>
                  <div className="text-sm text-zinc-300">React + TypeScript</div>
                </div>
                <div>
                  <div className="text-xs text-zinc-500 mb-1">Backend</div>
                  <div className="text-sm text-zinc-300">FastAPI + Python</div>
                </div>
                <div>
                  <div className="text-xs text-zinc-500 mb-1">Database</div>
                  <div className="text-sm text-zinc-300">PostgreSQL</div>
                </div>
                <div>
                  <div className="text-xs text-zinc-500 mb-1">AI/ML</div>
                  <div className="text-sm text-zinc-300">OpenAI + LangChain</div>
                </div>
              </div>
            </div>
          </div>

          {/* Features */}
          <div className="border-t border-zinc-800 pt-6">
            <h3 className="text-sm font-semibold text-white mb-3">Key Features</h3>
            <div className="grid grid-cols-2 gap-3">
              <div className="flex items-start space-x-2 bg-zinc-800/50 rounded-lg p-3">
                <div className="w-6 h-6 bg-[#FF5A48]/20 rounded-lg flex items-center justify-center flex-shrink-0">
                  <span className="text-[#FF5A48] text-xs">✓</span>
                </div>
                <div>
                  <div className="text-xs font-medium text-white">Document Upload</div>
                  <div className="text-[10px] text-zinc-500 mt-0.5">PDF, DOCX, TXT support</div>
                </div>
              </div>
              <div className="flex items-start space-x-2 bg-zinc-800/50 rounded-lg p-3">
                <div className="w-6 h-6 bg-[#FF5A48]/20 rounded-lg flex items-center justify-center flex-shrink-0">
                  <span className="text-[#FF5A48] text-xs">✓</span>
                </div>
                <div>
                  <div className="text-xs font-medium text-white">Smart Q&A</div>
                  <div className="text-[10px] text-zinc-500 mt-0.5">Context-aware answers</div>
                </div>
              </div>
              <div className="flex items-start space-x-2 bg-zinc-800/50 rounded-lg p-3">
                <div className="w-6 h-6 bg-[#FF5A48]/20 rounded-lg flex items-center justify-center flex-shrink-0">
                  <span className="text-[#FF5A48] text-xs">✓</span>
                </div>
                <div>
                  <div className="text-xs font-medium text-white">RAG Technology</div>
                  <div className="text-[10px] text-zinc-500 mt-0.5">Advanced retrieval</div>
                </div>
              </div>
              <div className="flex items-start space-x-2 bg-zinc-800/50 rounded-lg p-3">
                <div className="w-6 h-6 bg-[#FF5A48]/20 rounded-lg flex items-center justify-center flex-shrink-0">
                  <span className="text-[#FF5A48] text-xs">✓</span>
                </div>
                <div>
                  <div className="text-xs font-medium text-white">Real-time Chat</div>
                  <div className="text-[10px] text-zinc-500 mt-0.5">Instant responses</div>
                </div>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="text-center text-xs text-zinc-600 pt-4 border-t border-zinc-800">
            © 2026 AskTrack • All rights reserved
            <div className="mt-1 text-[10px]">Built with ❤️ using React, FastAPI, and AI</div>
          </div>
        </div>
      </Modal>
    </TooltipProvider>
  )
}
