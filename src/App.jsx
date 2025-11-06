import React, { useState, useEffect, useRef } from 'react';

// --- UI Libraries ---
import { AnimatePresence, motion } from 'framer-motion';
import Textarea from 'react-textarea-autosize';

// --- Icons ---
import {
  ArrowUp,
  Loader2,
  Database,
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
  Sidebar as SidebarIcon,
  Menu,
} from 'lucide-react';

// --- API Base URL ---
const API_BASE_URL = 'http://localhost:8000';

// == [Sub-component] Source Item ==
const SourceItem = ({ source, index }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  let displayName = `Source ${index + 1}`;
  let Icon = FileText;
  
  const metadata = source.metadata || {};
  const fileName = metadata.file_name || metadata.source || source.filename;

  if (fileName) {
    displayName = fileName.split(/[\\/]/).pop();
    if (displayName.endsWith('.xlsx') || displayName.endsWith('.xls')) {
      Icon = Table2;
    }
  }

  return (
    <div className="border border-gray-200 rounded-lg overflow-hidden">
      <button
        className="w-full flex justify-between items-center p-3 bg-gray-50 hover:bg-gray-100 transition-colors"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="flex items-center space-x-2 overflow-hidden">
          <Icon className="w-4 h-4 text-indigo-600 flex-shrink-0" />
          <span className="text-sm font-medium text-gray-800 truncate">{displayName}</span>
        </div>
        <ChevronDown className={`w-5 h-5 text-gray-500 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
      </button>
      
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="p-4 bg-white border-t border-gray-200">
              <pre className="text-xs text-gray-700 bg-gray-50 p-3 rounded-md overflow-x-auto whitespace-pre-wrap break-words font-mono">
                {JSON.stringify(source, null, 2)}
              </pre>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

// == [Sub-component] Chat Message ==
const ChatMessage = ({ message }) => {
  const isUser = message.role === 'user';
  const isError = message.isError;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className={`flex ${isUser ? 'justify-end' : 'justify-start'} w-full`}
    >
      <div className={`flex space-x-3 w-full max-w-2xl ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
        <div className={`flex-shrink-0 p-2 rounded-lg ${isUser ? 'bg-indigo-600' : (isError ? 'bg-red-500' : 'bg-gray-700')} text-white`}>
          {isUser ? <User className="w-5 h-5" /> : (isError ? <AlertTriangle className="w-5 h-5" /> : <Bot className="w-5 h-5" />)}
        </div>
        <div className={`w-full p-4 rounded-lg ${
            isUser ? 'bg-indigo-600 text-white' : (isError ? 'bg-red-50 border border-red-200 text-red-800' : 'bg-white shadow-md')
          }`}>
          <div className="prose prose-sm max-w-none whitespace-pre-wrap">
            {message.content}
          </div>
          
          {!isUser && !isError && message.sources && message.sources.length > 0 && (
            <div className="mt-6">
              <h3 className="text-sm font-semibold text-gray-800 mb-3 border-t pt-3">Sources</h3>
              <div className="space-y-3">
                {message.sources.map((source, index) => (
                  <SourceItem key={index} source={source} index={index} />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
};

// == [Sub-component] Sidebar for Data Management ==
const Sidebar = ({ isLoading, onUpload, onReset, onStats, onNewChat, mobileOpen, setMobileOpen }) => {
  const [selectedFiles, setSelectedFiles] = useState(null);

  const handleFileChange = (e) => {
    setSelectedFiles(e.target.files);
  };

  const handleUploadClick = () => {
    if (selectedFiles) {
      onUpload(selectedFiles);
      setSelectedFiles(null);
      // Clear the file input
      const fileInput = document.getElementById('file-input');
      if(fileInput) fileInput.value = null;
    }
  };

  const SidebarContent = () => (
    <div className="flex flex-col h-full bg-gray-800 text-gray-200">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-700">
        <div className="flex items-center space-x-2">
          <Database className="w-6 h-6 text-indigo-400" />
          <h2 className="text-xl font-bold text-white">Quinx.Chat</h2>
        </div>
        <button onClick={() => setMobileOpen(false)} className="md:hidden p-1 text-gray-400 hover:text-white">
          <X className="w-6 h-6" />
        </button>
      </div>

      {/* New Chat Button */}
      <div className="p-4">
        <button
          onClick={() => {
            onNewChat();
            setMobileOpen(false);
          }}
          className="w-full flex items-center justify-center space-x-2 p-2 bg-indigo-600 text-white rounded-lg
                     hover:bg-indigo-700 transition-colors font-semibold"
        >
          <Plus className="w-5 h-5" />
          <span>New Chat</span>
        </button>
      </div>

      {/* Main Content */}
      <div className="flex-grow p-4 space-y-6 overflow-y-auto">
        {/* Upload Section */}
        <div className="p-4 bg-gray-700 rounded-lg">
          <h3 className="text-lg font-semibold text-white mb-4">Upload Documents</h3>
          <input
            id="file-input"
            type="file"
            multiple
            onChange={handleFileChange}
            accept=".pdf,.xls,.xlsx"
            className="block w-full text-sm text-gray-300 mb-4
              file:mr-4 file:py-2 file:px-4
              file:rounded-full file:border-0
              file:text-sm file:font-semibold
              file:bg-indigo-500 file:text-white
              hover:file:bg-indigo-600 cursor-pointer"
          />
          <button
            onClick={handleUploadClick}
            disabled={isLoading || !selectedFiles}
            className="w-full flex justify-center items-center space-x-2
                       bg-indigo-500 text-white py-2 px-4 rounded-md font-semibold
                       hover:bg-indigo-600 disabled:bg-indigo-300 disabled:cursor-not-allowed
                       transition duration-200"
          >
            {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Upload className="w-5 h-5" />}
            <span>{isLoading ? 'Uploading...' : 'Upload'}</span>
          </button>
        </div>

        {/* Admin Tools */}
        <div className="p-4 bg-gray-700 rounded-lg">
          <h3 className="text-lg font-semibold text-white mb-4">Admin Tools</h3>
          <div className="space-y-3">
            <button
              onClick={onStats}
              disabled={isLoading}
              className="w-full flex items-center space-x-2 p-2 bg-gray-600 rounded-lg
                         hover:bg-gray-500 disabled:bg-gray-400 transition-colors"
            >
              <Server className="w-5 h-5 text-indigo-300" />
              <span>Get Stats</span>
            </button>
            <button
              onClick={onReset}
              disabled={isLoading}
              className="w-full flex items-center space-x-2 p-2 bg-red-800 rounded-lg
                         hover:bg-red-700 disabled:bg-red-500 transition-colors"
            >
              <Trash2 className="w-5 h-5 text-red-300" />
              <span>Reset Database</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile Sidebar */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 bg-black/50 z-40 md:hidden"
            />
            {/* Panel */}
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              className="fixed top-0 left-0 w-72 h-full z-50"
            >
              <SidebarContent />
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Desktop Sidebar */}
      <div className="hidden md:block w-72 flex-shrink-0">
        <SidebarContent />
      </div>
    </>
  );
};


// == [Sub-component] Welcome Screen ==
const WelcomeScreen = ({ onExampleClick }) => (
  <div className="flex flex-col items-center justify-center h-full text-center p-4">
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: 0.1, duration: 0.3 }}
      className="flex items-center space-x-3 mb-6"
    >
      <Database className="w-12 h-12 text-indigo-600" />
      <h1 className="text-5xl font-bold text-gray-800">Quinx.Chat</h1>
    </motion.div>
    <p className="text-lg text-gray-600 mb-10">
      Chat with your uploaded PDF and Excel documents.
    </p>
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full max-w-lg">
      <button
        onClick={() => onExampleClick('Summarize the main points of all documents.')}
        className="p-4 bg-white border border-gray-200 rounded-lg
                   hover:bg-gray-50 hover:shadow-md transition-all text-left"
      >
        <h3 className="font-semibold text-gray-800 mb-1">Get a summary</h3>
        <p className="text-sm text-gray-600">Summarize the main points of all documents.</p>
      </button>
      <button
        onClick={() => onExampleClick('What were the total sales in the last quarter?')}
        className="p-4 bg-white border border-gray-200 rounded-lg
                   hover:bg-gray-50 hover:shadow-md transition-all text-left"
      >
        <h3 className="font-semibold text-gray-800 mb-1">Query data</h3>
        <p className="text-sm text-gray-600">What were the total sales in the last quarter?</p>
      </button>
      <button
        onClick={() => onExampleClick('Compare the findings of "report.pdf" and "analysis.xlsx".')}
        className="p-4 bg-white border border-gray-200 rounded-lg
                   hover:bg-gray-50 hover:shadow-md transition-all text-left"
      >
        <h3 className="font-semibold text-gray-800 mb-1">Compare documents</h3>
        <p className="text-sm text-gray-600">Compare the findings of "report.pdf" and "analysis.xlsx".</p>
      </button>
      <button
        onClick={() => onExampleClick('What are the key risks mentioned?')}
        className="p-4 bg-white border border-gray-200 rounded-lg
                   hover:bg-gray-50 hover:shadow-md transition-all text-left"
      >
        <h3 className="font-semibold text-gray-800 mb-1">Find key risks</h3>
        <p className="text-sm text-gray-600">What are the key risks mentioned?</p>
      </button>
    </div>
  </div>
);


// ####################
// ### MAIN APP COMPONENT ###
// ####################
function App() {
  const [chatHistory, setChatHistory] = useState([]);
  const [query, setQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState(null); // For global status (upload, reset)
  const [mobileOpen, setMobileOpen] = useState(false);
  
  const chatEndRef = useRef(null);

  // --- Auto-scroll to bottom ---
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory]);

  // --- API Handlers (using new chat history model) ---

  const handleQuerySubmit = async (e) => {
    e.preventDefault();
    const userQuery = query.trim();
    if (!userQuery) return;

    setQuery('');
    setChatHistory(prev => [...prev, { role: 'user', content: userQuery }]);
    setIsLoading(true);
    setStatusMessage(null); // Clear global status on new query

    try {
      const response = await fetch(`${API_BASE_URL}/query`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: userQuery, top_k: 5 }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || 'Query failed');

      setChatHistory(prev => [...prev, { role: 'model', content: data.answer, sources: data.sources }]);
    } catch (error) {
      setChatHistory(prev => [...prev, { role: 'model', content: `Error: ${error.message}`, sources: [], isError: true }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpload = async (files) => {
    if (!files || files.length === 0) {
      setStatusMessage({ type: 'error', text: 'Please select files to upload.' });
      return;
    }
    setIsLoading(true);
    setStatusMessage({ type: 'info', text: 'Uploading and ingesting files...' });

    const formData = new FormData();
    Array.from(files).forEach(file => {
      formData.append('files', file);
    });

    try {
      const response = await fetch(`${API_BASE_URL}/upload-multiple`, {
        method: 'POST',
        body: formData,
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || 'Upload failed');

      const resultsMessage = data.results.map(res =>
        `[${res.status}] ${res.filename}: ${res.message}`
      ).join('\n');
      setStatusMessage({ type: 'success', text: `Upload complete:\n${resultsMessage}` });
    } catch (error) {
      setStatusMessage({ type: 'error', text: `Error: ${error.message}` });
    } finally {
      setIsLoading(false);
    }
  };

  const handleGetStats = async () => {
    setIsLoading(true);
    setStatusMessage({ type: 'info', text: 'Getting stats...' });
    try {
      const response = await fetch(`${API_BASE_URL}/stats`);
      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || 'Failed to get stats');

      const statsMessage = `
        Total Documents: ${data.total_documents}
        Collection Name: ${data.collection_name}
        Embedding Model: ${data.embedding_model}
        LLM Model: ${data.llm_model}
      `;
      setStatusMessage({ type: 'info', text: statsMessage.trim() });
    } catch (error) {
      setStatusMessage({ type: 'error', text: `Error: ${error.message}` });
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = async () => {
    if (!window.confirm('Are you sure you want to reset the entire database? This action cannot be undone.')) {
      return;
    }
    setIsLoading(true);
    setStatusMessage({ type: 'info', text: 'Resetting database...' });
    try {
      const response = await fetch(`${API_BASE_URL}/reset`, { method: 'DELETE' });
      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || 'Failed to reset database');
      setStatusMessage({ type: 'success', text: data.message });
    } catch (error) {
      setStatusMessage({ type: 'error', text: `Error: ${error.message}` });
    } finally {
      setIsLoading(false);
    }
  };

  const handleNewChat = () => {
    setChatHistory([]);
    setStatusMessage(null);
  };
  
  const handleExampleClick = (exampleQuery) => {
    setQuery(exampleQuery);
  };

  // --- Render ---
  return (
    <div className="flex h-screen w-screen bg-gray-100">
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
        <div className="md:hidden flex items-center justify-between p-4 bg-white border-b border-gray-200">
          <button onClick={() => setMobileOpen(true)} className="p-1 text-gray-700">
            <Menu className="w-6 h-6" />
          </button>
          <div className="flex items-center space-x-2">
            <Database className="w-5 h-5 text-indigo-600" />
            <h1 className="text-lg font-bold text-gray-800">Quinx.Chat</h1>
          </div>
          <button onClick={handleNewChat} className="p-1 text-gray-700">
            <Plus className="w-6 h-6" />
          </button>
        </div>

        {/* Chat Feed */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          <AnimatePresence>
            {chatHistory.length === 0 && !statusMessage && (
              <WelcomeScreen onExampleClick={handleExampleClick} />
            )}
          </AnimatePresence>

          <AnimatePresence>
            {chatHistory.map((msg, index) => (
              <ChatMessage key={index} message={msg} />
            ))}
          </AnimatePresence>

          {/* Global Status Message */}
          <AnimatePresence>
            {statusMessage && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
              >
                <div className={`p-4 rounded-lg shadow-md max-w-2xl mx-auto ${
                  statusMessage.type === 'error' ? 'bg-red-100 border border-red-200' :
                  statusMessage.type === 'success' ? 'bg-green-100 border border-green-200' :
                  'bg-blue-100 border border-blue-200'
                }`}>
                  <div className="flex items-center space-x-3">
                    {statusMessage.type === 'error' ? <AlertTriangle className="w-5 h-5 text-red-600" /> :
                     statusMessage.type === 'success' ? <CheckCircle className="w-5 h-5 text-green-600" /> :
                     <Info className="w-5 h-5 text-blue-600" />}
                    <h3 className="text-lg font-semibold text-gray-800">
                      {statusMessage.type.charAt(0).toUpperCase() + statusMessage.type.slice(1)}
                    </h3>
                  </div>
                  <pre className="mt-3 bg-white p-3 rounded-md text-sm text-gray-700
                                overflow-x-auto whitespace-pre-wrap break-words font-mono">
                    {statusMessage.text}
                  </pre>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
          
          <div ref={chatEndRef} />
        </div>

        {/* Input Area */}
        <div className="p-4 bg-white border-t border-gray-200">
          <form onSubmit={handleQuerySubmit} className="max-w-2xl mx-auto">
            <div className="relative flex items-end p-2 border border-gray-300 rounded-lg shadow-sm
                          focus-within:ring-2 focus-within:ring-indigo-500">
              <Textarea
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Send a message to Quinx.Chat..."
                className="flex-1 p-2 pr-12 bg-transparent border-none
                           focus:ring-0 focus:outline-none resize-none"
                maxRows={5}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleQuerySubmit(e);
                  }
                }}
              />
              <button
                type="submit"
                disabled={isLoading || !query.trim()}
                className="absolute right-3 bottom-3 p-2
                           bg-indigo-600 text-white rounded-lg
                           hover:bg-indigo-700 disabled:bg-indigo-300
                           transition-all duration-200"
              >
                {isLoading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <ArrowUp className="w-5 h-5" />
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default App;