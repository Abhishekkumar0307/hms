/**
 * AIChatbot.js — Floating AI medical chatbot for patients
 * Appears as a floating button in the bottom-right corner
 */
import React, { useState, useRef, useEffect } from 'react';
import { MessageCircle, X, Send, Bot, User, AlertTriangle } from 'lucide-react';
import { aiAPI } from '../../api/axios';

const INITIAL_MSG = {
  role: 'assistant',
  content: "Hello! I'm MediCore's AI health assistant. I can help answer general health questions, explain medical terms, or guide you about your symptoms. How can I help you today?",
};

export default function AIChatbot() {
  const [open,     setOpen]     = useState(false);
  const [messages, setMessages] = useState([INITIAL_MSG]);
  const [input,    setInput]    = useState('');
  const [loading,  setLoading]  = useState(false);
  const bottomRef  = useRef(null);
  const inputRef   = useRef(null);

  // Auto-scroll to latest message
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, open]);

  // Focus input when opened
  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 100);
  }, [open]);

  const sendMessage = async () => {
    const text = input.trim();
    if (!text || loading) return;

    const userMsg = { role: 'user', content: text };
    const newHistory = [...messages, userMsg];
    setMessages(newHistory);
    setInput('');
    setLoading(true);

    try {
      const data = await aiAPI.chat({
        message: text,
        history: messages.slice(-6), // send last 6 messages as context
      });
      setMessages(prev => [...prev, { role: 'assistant', content: data.reply }]);
    } catch (err) {
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: err.error?.includes('not configured')
          ? '⚠️ AI service is not configured. Please ask your administrator to add the GEMINI_API_KEY.'
          : 'Sorry, I encountered an error. Please try again.',
      }]);
    } finally {
      setLoading(false);
    }
  };

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); }
  };

  const quickQuestions = [
    'What are common cold symptoms?',
    'How to manage high blood pressure?',
    'What is diabetes type 2?',
  ];

  return (
    <>
      {/* Chat Window */}
      {open && (
        <div className="fixed bottom-20 right-5 w-80 sm:w-96 bg-white rounded-2xl shadow-2xl border border-slate-200 flex flex-col z-50 overflow-hidden"
          style={{ height: 480 }}>
          {/* Header */}
          <div className="bg-gradient-to-r from-purple-600 to-purple-700 px-4 py-3 flex items-center justify-between flex-shrink-0">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center">
                <Bot size={16} className="text-white" />
              </div>
              <div>
                <div className="text-white font-bold text-sm">MediCore AI</div>
                <div className="text-purple-200 text-xs">Health Assistant</div>
              </div>
            </div>
            <button onClick={() => setOpen(false)} className="text-white/70 hover:text-white transition-colors">
              <X size={18} />
            </button>
          </div>

          {/* Disclaimer */}
          <div className="px-3 py-1.5 bg-amber-50 border-b border-amber-100 flex gap-1.5 items-start flex-shrink-0">
            <AlertTriangle size={12} className="text-amber-500 mt-0.5 flex-shrink-0" />
            <p className="text-[10px] text-amber-700">For informational purposes only. Not a substitute for medical advice.</p>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto px-3 py-3 space-y-3">
            {messages.map((msg, i) => (
              <div key={i} className={`flex gap-2 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                <div className={`w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5
                  ${msg.role === 'user' ? 'bg-purple-100' : 'bg-slate-100'}`}>
                  {msg.role === 'user'
                    ? <User size={13} className="text-purple-600" />
                    : <Bot size={13} className="text-slate-600" />
                  }
                </div>
                <div className={`max-w-[75%] rounded-2xl px-3 py-2 text-xs leading-relaxed
                  ${msg.role === 'user'
                    ? 'bg-purple-600 text-white rounded-tr-sm'
                    : 'bg-slate-100 text-slate-800 rounded-tl-sm'
                  }`}>
                  {msg.content}
                </div>
              </div>
            ))}

            {/* Typing indicator */}
            {loading && (
              <div className="flex gap-2">
                <div className="w-7 h-7 rounded-full bg-slate-100 flex items-center justify-center flex-shrink-0">
                  <Bot size={13} className="text-slate-600" />
                </div>
                <div className="bg-slate-100 rounded-2xl rounded-tl-sm px-3 py-2">
                  <div className="flex gap-1">
                    {[0, 1, 2].map(i => (
                      <div key={i} className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce"
                        style={{ animationDelay: `${i * 150}ms` }} />
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Quick questions (only show at start) */}
            {messages.length === 1 && (
              <div className="space-y-1.5 mt-2">
                <p className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider px-1">Quick Questions</p>
                {quickQuestions.map(q => (
                  <button key={q} onClick={() => { setInput(q); inputRef.current?.focus(); }}
                    className="w-full text-left text-xs bg-purple-50 hover:bg-purple-100 text-purple-700 rounded-lg px-3 py-1.5 transition-colors border border-purple-100">
                    {q}
                  </button>
                ))}
              </div>
            )}

            <div ref={bottomRef} />
          </div>

          {/* Input */}
          <div className="px-3 py-2.5 border-t border-slate-100 flex gap-2 flex-shrink-0">
            <textarea
              ref={inputRef}
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKey}
              placeholder="Type a health question..."
              rows={1}
              className="flex-1 resize-none text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 outline-none focus:border-purple-400 focus:ring-1 focus:ring-purple-100 transition-all"
            />
            <button
              onClick={sendMessage}
              disabled={loading || !input.trim()}
              className="w-8 h-8 bg-purple-600 hover:bg-purple-700 disabled:opacity-40 disabled:cursor-not-allowed text-white rounded-xl flex items-center justify-center transition-all flex-shrink-0 self-end"
            >
              <Send size={14} />
            </button>
          </div>
        </div>
      )}

      {/* Toggle Button */}
      <button
        onClick={() => setOpen(o => !o)}
        className="fixed bottom-5 right-5 w-13 h-13 bg-purple-600 hover:bg-purple-700 text-white rounded-full shadow-lg shadow-purple-300 flex items-center justify-center transition-all active:scale-95 z-50"
        style={{ width: 52, height: 52 }}
        title="AI Health Assistant"
      >
        {open ? <X size={22} /> : <MessageCircle size={22} />}
      </button>
    </>
  );
}
