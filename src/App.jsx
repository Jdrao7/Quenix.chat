"use client"

import { useState, useEffect, useRef } from "react"

// --- UI Libraries ---
import { AnimatePresence, motion } from "framer-motion"
import Textarea from "react-textarea-autosize"

// --- Icons ---
import {
  ArrowUp,
  Loader2,
  Upload,
  Server,
  Trash2,
  FileText,
  Table2,
  AlertTriangle,
  CheckCircle,
  ChevronDown,
  User,
  Plus,
  Bot,
  Info,
  X,
  Menu,
  Sparkles,
} from "lucide-react"

// --- API Base URL ---
const API_BASE_URL = "https://quinx-chat-backend.onrender.com"

const SourceItem = ({ source, index }) => {
  const [isExpanded, setIsExpanded] = useState(false)
  let displayName = `Source ${index + 1}`
  let Icon = FileText

  const metadata = source.metadata || {}
  const fileName = metadata.file_name || metadata.source || source.filename

  if (fileName) {
    displayName = fileName.split(/[\\/]/).pop()
    if (displayName.endsWith(".xlsx") || displayName.endsWith(".xls")) {
      Icon = Table2
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white border border-slate-200 rounded-lg hover:border-slate-300 hover:shadow-sm transition-all"
    >
      <button
        className="w-full flex justify-between items-center p-3 hover:bg-slate-50 transition-colors"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="flex items-center space-x-2 overflow-hidden">
          <div className="p-1.5 bg-slate-100 rounded-md">
            <Icon className="w-4 h-4 text-slate-600" />
          </div>
          <span className="text-sm font-medium text-slate-900 truncate">{displayName}</span>
        </div>
        <ChevronDown
          className={`w-4 h-4 text-slate-400 transition-transform flex-shrink-0 ${isExpanded ? "rotate-180" : ""}`}
        />
      </button>

      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden border-t border-slate-200"
          >
            <div className="p-3 bg-slate-50">
              <pre className="text-xs text-slate-700 bg-white p-2 rounded border border-slate-200 overflow-x-auto whitespace-pre-wrap break-words font-mono">
                {JSON.stringify(source, null, 2)}
              </pre>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

const ChatMessage = ({ message }) => {
  const isUser = message.role === "user"
  const isError = message.isError

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className={`flex ${isUser ? "justify-end" : "justify-start"} w-full`}
    >
      <div className={`flex space-x-3 w-full max-w-3xl ${isUser ? "flex-row-reverse" : "flex-row"}`}>
        <div
          className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-semibold ${
            isUser ? "bg-slate-900" : isError ? "bg-red-500" : "bg-slate-600"
          }`}
        >
          {isUser ? (
            <User className="w-4 h-4" />
          ) : isError ? (
            <AlertTriangle className="w-4 h-4" />
          ) : (
            <Bot className="w-4 h-4" />
          )}
        </div>
        <div className="w-full">
          <div
            className={`rounded-lg px-4 py-3 ${
              isUser ? "bg-slate-100 text-slate-900" : isError ? "bg-red-50 text-red-900" : "bg-white text-slate-900"
            } ${!isUser && !isError ? "border border-slate-200" : ""}`}
          >
            <div className="text-sm leading-relaxed whitespace-pre-wrap">{message.content}</div>
          </div>

          {!isUser && !isError && message.sources && message.sources.length > 0 && (
            <div className="mt-4 pt-4 border-t border-slate-200">
              <p className="text-xs font-semibold text-slate-500 mb-3 uppercase tracking-wide">Sources</p>
              <div className="space-y-2">
                {message.sources.map((source, index) => (
                  <SourceItem key={index} source={source} index={index} />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  )
}

const Sidebar = ({ isLoading, onUpload, onReset, onStats, onNewChat, mobileOpen, setMobileOpen }) => {
  const [selectedFiles, setSelectedFiles] = useState(null)

  const handleFileChange = (e) => {
    setSelectedFiles(e.target.files)
  }

  const handleUploadClick = () => {
    if (selectedFiles) {
      onUpload(selectedFiles)
      setSelectedFiles(null)
      const fileInput = document.getElementById("file-input")
      if (fileInput) fileInput.value = null
    }
  }

  const SidebarContent = () => (
    <div className="flex flex-col h-full bg-white border-r border-slate-200">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-slate-200">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 bg-gradient-to-br from-slate-900 to-slate-700 rounded-lg flex items-center justify-center">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <h2 className="text-sm font-bold text-slate-900">Quinx Chat</h2>
        </div>
        <button onClick={() => setMobileOpen(false)} className="md:hidden p-1 text-slate-400 hover:text-slate-600">
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* New Chat Button */}
      <div className="p-4">
        <button
          onClick={() => {
            onNewChat()
            setMobileOpen(false)
          }}
          className="w-full flex items-center justify-center space-x-2 px-3 py-2 bg-slate-900 text-white rounded-lg
                     hover:bg-slate-800 transition-colors font-medium text-sm"
        >
          <Plus className="w-4 h-4" />
          <span>New Chat</span>
        </button>
      </div>

      {/* Main Content */}
      <div className="flex-grow p-4 space-y-5 overflow-y-auto">
        {/* Upload Section */}
        <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
          <h3 className="text-sm font-semibold text-slate-900 mb-3">Upload Documents</h3>
          <input
            id="file-input"
            type="file"
            multiple
            onChange={handleFileChange}
            accept=".pdf,.xls,.xlsx"
            className="block w-full text-xs text-slate-600 mb-3
              file:mr-3 file:py-2 file:px-3
              file:rounded-md file:border-0
              file:text-xs file:font-medium
              file:bg-slate-900 file:text-white
              hover:file:bg-slate-800 cursor-pointer"
          />
          <button
            onClick={handleUploadClick}
            disabled={isLoading || !selectedFiles}
            className="w-full flex justify-center items-center space-x-2
                       bg-slate-900 text-white py-2 px-3 rounded-lg font-medium text-sm
                       hover:bg-slate-800 disabled:bg-slate-300 disabled:cursor-not-allowed
                       transition duration-200"
          >
            {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
            <span>{isLoading ? "Uploading..." : "Upload"}</span>
          </button>
        </div>

        {/* Admin Tools */}
        <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
          <h3 className="text-sm font-semibold text-slate-900 mb-3">Admin Tools</h3>
          <div className="space-y-2">
            <button
              onClick={onStats}
              disabled={isLoading}
              className="w-full flex items-center space-x-2 px-3 py-2 bg-white rounded-lg border border-slate-200
                         hover:bg-slate-50 disabled:bg-slate-100 disabled:text-slate-400 transition-colors text-sm"
            >
              <Server className="w-4 h-4" />
              <span>Get Stats</span>
            </button>
            <button
              onClick={onReset}
              disabled={isLoading}
              className="w-full flex items-center space-x-2 px-3 py-2 bg-red-50 rounded-lg border border-red-200
                         hover:bg-red-100 disabled:bg-slate-100 disabled:text-slate-400 transition-colors text-sm text-red-700"
            >
              <Trash2 className="w-4 h-4" />
              <span>Reset Database</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  )

  return (
    <>
      {/* Mobile Sidebar */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 bg-black/30 z-40 md:hidden"
            />
            <motion.div
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              className="fixed top-0 left-0 w-72 h-full z-50"
            >
              <SidebarContent />
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Desktop Sidebar */}
      <div className="hidden md:block w-64 flex-shrink-0 border-r border-slate-200">
        <SidebarContent />
      </div>
    </>
  )
}

const WelcomeScreen = ({ onExampleClick }) => (
  <div className="flex flex-col items-center justify-center h-full text-center p-4">
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: 0.1, duration: 0.3 }}
      className="mb-8"
    >
      <h1 className="text-4xl font-bold text-slate-900 mb-2">Quinx Chat</h1>
      <p className="text-base text-slate-600">Chat with your uploaded PDF and Excel documents</p>
    </motion.div>
    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 w-full max-w-2xl">
      <motion.button
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        onClick={() => onExampleClick("Summarize the main points of all documents.")}
        className="p-4 bg-white border border-slate-200 rounded-lg
                   hover:border-slate-300 hover:shadow-sm transition-all text-left"
      >
        <h3 className="font-semibold text-slate-900 mb-1 text-sm">Get a summary</h3>
        <p className="text-xs text-slate-600">Summarize the main points of all documents.</p>
      </motion.button>
      <motion.button
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.25 }}
        onClick={() => onExampleClick("What were the total sales in the last quarter?")}
        className="p-4 bg-white border border-slate-200 rounded-lg
                   hover:border-slate-300 hover:shadow-sm transition-all text-left"
      >
        <h3 className="font-semibold text-slate-900 mb-1 text-sm">Query data</h3>
        <p className="text-xs text-slate-600">What were the total sales in the last quarter?</p>
      </motion.button>
      <motion.button
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        onClick={() => onExampleClick('Compare the findings of "report.pdf" and "analysis.xlsx".')}
        className="p-4 bg-white border border-slate-200 rounded-lg
                   hover:border-slate-300 hover:shadow-sm transition-all text-left"
      >
        <h3 className="font-semibold text-slate-900 mb-1 text-sm">Compare documents</h3>
        <p className="text-xs text-slate-600">Compare the findings of "report.pdf" and "analysis.xlsx".</p>
      </motion.button>
      <motion.button
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.35 }}
        onClick={() => onExampleClick("What are the key risks mentioned?")}
        className="p-4 bg-white border border-slate-200 rounded-lg
                   hover:border-slate-300 hover:shadow-sm transition-all text-left"
      >
        <h3 className="font-semibold text-slate-900 mb-1 text-sm">Find key risks</h3>
        <p className="text-xs text-slate-600">What are the key risks mentioned?</p>
      </motion.button>
    </div>
  </div>
)

// ####################
// ### MAIN APP COMPONENT ###
// ####################
function App() {
  const [chatHistory, setChatHistory] = useState([])
  const [query, setQuery] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [statusMessage, setStatusMessage] = useState(null)
  const [mobileOpen, setMobileOpen] = useState(false)

  const chatEndRef = useRef(null)

  // --- Auto-scroll to bottom ---
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [chatHistory])

  const handleQuerySubmit = async (e) => {
    e.preventDefault()
    const userQuery = query.trim()
    if (!userQuery) return

    setQuery("")
    setChatHistory((prev) => [...prev, { role: "user", content: userQuery }])
    setIsLoading(true)
    setStatusMessage(null)

    try {
      const response = await fetch(`${API_BASE_URL}/query`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: userQuery, top_k: 5 }),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.detail || "Query failed")

      setChatHistory((prev) => [...prev, { role: "model", content: data.answer, sources: data.sources }])
    } catch (error) {
      setChatHistory((prev) => [
        ...prev,
        { role: "model", content: `Error: ${error.message}`, sources: [], isError: true },
      ])
    } finally {
      setIsLoading(false)
    }
  }

  const handleUpload = async (files) => {
    if (!files || files.length === 0) {
      setStatusMessage({ type: "error", text: "Please select files to upload." })
      return
    }
    setIsLoading(true)
    setStatusMessage({ type: "info", text: "Uploading and ingesting files..." })

    const formData = new FormData()
    Array.from(files).forEach((file) => {
      formData.append("files", file)
    })

    try {
      const response = await fetch(`${API_BASE_URL}/upload-multiple`, {
        method: "POST",
        body: formData,
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.detail || "Upload failed")

      const resultsMessage = data.results.map((res) => `[${res.status}] ${res.filename}: ${res.message}`).join("\n")
      setStatusMessage({ type: "success", text: `Upload complete:\n${resultsMessage}` })
    } catch (error) {
      setStatusMessage({ type: "error", text: `Error: ${error.message}` })
    } finally {
      setIsLoading(false)
    }
  }

  const handleGetStats = async () => {
    setIsLoading(true)
    setStatusMessage({ type: "info", text: "Getting stats..." })
    try {
      const response = await fetch(`${API_BASE_URL}/stats`)
      const data = await response.json()
      if (!response.ok) throw new Error(data.detail || "Failed to get stats")

      const statsMessage = `
        Total Documents: ${data.total_documents}
        Collection Name: ${data.collection_name}
        Embedding Model: ${data.embedding_model}
        LLM Model: ${data.llm_model}
      `
      setStatusMessage({ type: "info", text: statsMessage.trim() })
    } catch (error) {
      setStatusMessage({ type: "error", text: `Error: ${error.message}` })
    } finally {
      setIsLoading(false)
    }
  }

  const handleReset = async () => {
    if (!window.confirm("Are you sure you want to reset the entire database? This action cannot be undone.")) {
      return
    }
    setIsLoading(true)
    setStatusMessage({ type: "info", text: "Resetting database..." })
    try {
      const response = await fetch(`${API_BASE_URL}/reset`, { method: "DELETE" })
      const data = await response.json()
      if (!response.ok) throw new Error(data.detail || "Failed to reset database")
      setStatusMessage({ type: "success", text: data.message })
    } catch (error) {
      setStatusMessage({ type: "error", text: `Error: ${error.message}` })
    } finally {
      setIsLoading(false)
    }
  }

  const handleNewChat = () => {
    setChatHistory([])
    setStatusMessage(null)
  }

  const handleExampleClick = (exampleQuery) => {
    setQuery(exampleQuery)
  }

  // --- Render ---
  return (
    <div className="flex h-screen w-screen bg-white">
      {/* Sidebar */}
      <Sidebar
        isLoading={isLoading}
        onUpload={handleUpload}
        onReset={handleReset}
        onStats={handleGetStats}
        onNewChat={handleNewChat}
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
      />

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col h-full relative">
        {/* Mobile Header */}
        <div className="md:hidden flex items-center justify-between p-4 bg-white border-b border-slate-200">
          <button onClick={() => setMobileOpen(true)} className="p-1 text-slate-600 hover:text-slate-900">
            <Menu className="w-5 h-5" />
          </button>
          <div className="flex items-center space-x-2">
            <div className="w-6 h-6 bg-gradient-to-br from-slate-900 to-slate-700 rounded-md flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <h1 className="text-sm font-bold text-slate-900">Quinx Chat</h1>
          </div>
          <button onClick={handleNewChat} className="p-1 text-slate-600">
            <Plus className="w-5 h-5" />
          </button>
        </div>

        {/* Chat Feed */}
        <div className="flex-1 overflow-y-auto p-4 md:p-8 space-y-6 bg-white">
          <AnimatePresence>
            {chatHistory.length === 0 && !statusMessage && <WelcomeScreen onExampleClick={handleExampleClick} />}
          </AnimatePresence>

          <AnimatePresence>
            {chatHistory.map((msg, index) => (
              <ChatMessage key={index} message={msg} />
            ))}
          </AnimatePresence>

          <AnimatePresence>
            {statusMessage && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                className="w-full max-w-3xl mx-auto"
              >
                <div
                  className={`p-4 rounded-lg border ${
                    statusMessage.type === "error"
                      ? "bg-red-50 border-red-200"
                      : statusMessage.type === "success"
                        ? "bg-green-50 border-green-200"
                        : "bg-slate-50 border-slate-200"
                  }`}
                >
                  <div className="flex items-start space-x-3">
                    {statusMessage.type === "error" ? (
                      <AlertTriangle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                    ) : statusMessage.type === "success" ? (
                      <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                    ) : (
                      <Info className="w-5 h-5 text-slate-600 flex-shrink-0 mt-0.5" />
                    )}
                    <div>
                      <h3
                        className={`font-semibold text-sm ${
                          statusMessage.type === "error"
                            ? "text-red-900"
                            : statusMessage.type === "success"
                              ? "text-green-900"
                              : "text-slate-900"
                        }`}
                      >
                        {statusMessage.type.charAt(0).toUpperCase() + statusMessage.type.slice(1)}
                      </h3>
                      <pre
                        className="mt-2 bg-white p-2 rounded text-xs text-slate-700
                                  overflow-x-auto whitespace-pre-wrap break-words font-mono border border-slate-200"
                      >
                        {statusMessage.text}
                      </pre>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div ref={chatEndRef} />
        </div>

        <div className="p-4 md:p-6 bg-white border-t border-slate-200">
          <form onSubmit={handleQuerySubmit} className="max-w-3xl mx-auto">
            <div
              className="relative flex items-end p-1 border border-slate-300 rounded-xl shadow-sm
                          focus-within:ring-2 focus-within:ring-slate-900 focus-within:border-slate-900 bg-white transition-all"
            >
              <Textarea
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Ask anything about your documents..."
                className="flex-1 p-4 pr-12 bg-transparent border-none
                           focus:ring-0 focus:outline-none resize-none text-sm"
                maxRows={5}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault()
                    handleQuerySubmit(e)
                  }
                }}
              />
              <button
                type="submit"
                disabled={isLoading || !query.trim()}
                className="absolute right-3 bottom-3 p-2 rounded-lg
                           bg-slate-900 text-white
                           hover:bg-slate-800 disabled:bg-slate-300
                           transition-all duration-200"
              >
                {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <ArrowUp className="w-4 h-4" />}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

export default App
