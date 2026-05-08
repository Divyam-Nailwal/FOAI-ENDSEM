import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageCircle, X, Send, Trash2, Bot, User } from 'lucide-react';
import useStore from '../store/useStore';
import { sendChatMessage } from '../api/aiApi';

function ChatMessage({ message }) {
  const isUser = message.role === 'user';

  return (
    <motion.div
      initial={{ opacity: 0, y: 10, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.2 }}
      className={`flex gap-2.5 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}
    >
      <div
        className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 ${
          isUser
            ? 'bg-gradient-to-br from-primary-500 to-purple-500'
            : 'bg-gradient-to-br from-cyan-500 to-primary-500'
        }`}
      >
        {isUser ? <User size={14} className="text-white" /> : <Bot size={14} className="text-white" />}
      </div>
      <div
        className={`max-w-[80%] px-4 py-2.5 text-sm leading-relaxed ${
          isUser ? 'chat-bubble-user' : 'chat-bubble-ai'
        }`}
      >
        {message.content}
      </div>
    </motion.div>
  );
}

function TypingIndicator() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex gap-2.5"
    >
      <div className="w-7 h-7 rounded-full bg-gradient-to-br from-cyan-500 to-primary-500 flex items-center justify-center shrink-0">
        <Bot size={14} className="text-white" />
      </div>
      <div className="chat-bubble-ai px-4 py-3">
        <div className="flex items-center gap-1">
          <span className="typing-dot" />
          <span className="typing-dot" />
          <span className="typing-dot" />
        </div>
      </div>
    </motion.div>
  );
}

export default function Chatbot() {
  const {
    chatMessages,
    chatOpen,
    chatLoading,
    addChatMessage,
    clearChat,
    setChatOpen,
    setChatLoading,
    issPosition,
    locationName,
    astronauts,
    articles,
    issSpeed,
  } = useStore();

  const [input, setInput] = useState('');
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [chatMessages, chatLoading]);

  useEffect(() => {
    if (chatOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [chatOpen]);

  const handleSend = async () => {
    const trimmed = input.trim();
    if (!trimmed || chatLoading) return;

    addChatMessage({ role: 'user', content: trimmed, timestamp: Date.now() });
    setInput('');
    setChatLoading(true);

    try {
      const dashboardData = {
        issPosition,
        locationName,
        astronauts,
        articles,
        issSpeed,
      };

      const response = await sendChatMessage(trimmed, dashboardData, chatMessages);
      addChatMessage({ role: 'assistant', content: response, timestamp: Date.now() });
    } catch (error) {
      addChatMessage({
        role: 'assistant',
        content: `Sorry, I encountered an error: ${error.message}`,
        timestamp: Date.now(),
      });
    } finally {
      setChatLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <>
      {/* Floating Button */}
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setChatOpen(!chatOpen)}
        className={`fixed bottom-6 right-6 z-50 w-14 h-14 rounded-2xl shadow-xl flex items-center justify-center transition-all duration-300 ${
          chatOpen
            ? 'bg-red-500/90 hover:bg-red-500'
            : 'bg-gradient-to-br from-primary-500 to-cyan-500 hover:shadow-primary-500/40 pulse-glow'
        }`}
        id="chatbot-toggle"
        aria-label="Toggle chat"
      >
        <AnimatePresence mode="wait">
          {chatOpen ? (
            <motion.div key="close" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }}>
              <X size={22} className="text-white" />
            </motion.div>
          ) : (
            <motion.div key="open" initial={{ rotate: 90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: -90, opacity: 0 }}>
              <MessageCircle size={22} className="text-white" />
            </motion.div>
          )}
        </AnimatePresence>
      </motion.button>

      {/* Chat Window */}
      <AnimatePresence>
        {chatOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.9 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="fixed bottom-24 right-6 z-50 w-[360px] max-w-[calc(100vw-2rem)] h-[520px] max-h-[calc(100vh-8rem)] glass-card rounded-2xl flex flex-col shadow-2xl border border-white/10 overflow-hidden"
            id="chatbot-window"
          >
            {/* Header */}
            <div className="px-4 py-3 border-b border-white/5 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-primary-500 to-cyan-500 flex items-center justify-center">
                  <Bot size={16} className="text-white" />
                </div>
                <div>
                  <h4 className="text-sm font-semibold">Orbital AI</h4>
                  <p className="text-[10px] text-gray-500">Dashboard assistant</p>
                </div>
              </div>
              <button
                onClick={clearChat}
                className="p-2 rounded-lg hover:bg-white/10 text-gray-400 hover:text-red-400 transition-all"
                aria-label="Clear chat"
                id="clear-chat"
              >
                <Trash2 size={16} />
              </button>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {chatMessages.length === 0 && !chatLoading && (
                <div className="h-full flex items-center justify-center">
                  <div className="text-center space-y-3">
                    <div className="w-14 h-14 mx-auto rounded-2xl bg-gradient-to-br from-primary-500/20 to-cyan-500/20 flex items-center justify-center">
                      <Bot size={28} className="text-primary-400" />
                    </div>
                    <div>
                      <p className="text-sm font-medium">Ask about the dashboard</p>
                      <p className="text-xs text-gray-500 mt-1">
                        ISS location, astronauts, or news
                      </p>
                    </div>
                    <div className="space-y-1.5">
                      {[
                        'Where is the ISS right now?',
                        'Who is in space?',
                        'Summarize the latest news',
                      ].map((suggestion) => (
                        <button
                          key={suggestion}
                          onClick={() => {
                            setInput(suggestion);
                            inputRef.current?.focus();
                          }}
                          className="block w-full text-xs px-3 py-2 rounded-xl bg-white/5 hover:bg-primary-500/10 text-gray-400 hover:text-primary-400 transition-all text-left"
                        >
                          {suggestion}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {chatMessages.map((msg, i) => (
                <ChatMessage key={i} message={msg} />
              ))}

              {chatLoading && <TypingIndicator />}

              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <div className="p-3 border-t border-white/5 shrink-0">
              <div className="flex items-center gap-2">
                <input
                  ref={inputRef}
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Ask about the dashboard..."
                  className="flex-1 px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 focus:border-primary-500/50 focus:outline-none text-sm placeholder:text-gray-500 transition-colors"
                  disabled={chatLoading}
                  id="chat-input"
                />
                <button
                  onClick={handleSend}
                  disabled={!input.trim() || chatLoading}
                  className="p-2.5 rounded-xl bg-primary-500 hover:bg-primary-600 disabled:opacity-40 disabled:cursor-not-allowed text-white transition-all"
                  id="chat-send"
                >
                  <Send size={16} />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
