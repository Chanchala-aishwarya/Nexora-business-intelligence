import React, { useState, useEffect, useRef } from 'react';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import {
  Sparkles,
  Send,
  Trash2,
  HelpCircle,
  ShieldCheck,
  Bot,
  User,
  CheckCircle2,
  TrendingUp,
  AlertCircle
} from 'lucide-react';

export function AskNexora() {
  const { business, isDemo, showToast } = useAuth();
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const suggestedQuestions = [
    'What is my best-selling product?',
    'Which products are slow-moving?',
    'Which products are low in stock?',
    'What was my estimated profit this month?',
    'How are my sales trending?',
    'Which products should I review for promotion?',
    'Which products generated the most revenue?',
  ];

  const loadHistory = async () => {
    try {
      const res = await api.ai.history();
      setMessages(res.messages || []);
    } catch (err) {
      console.error('Failed to load chat history:', err);
    }
  };

  useEffect(() => {
    loadHistory();
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const handleSend = async (questionText = input) => {
    const q = questionText.trim();
    if (!q) return;

    // Optimistic user message
    const tempUserMsg = { id: Date.now(), role: 'user', content: q, tags: [] };
    setMessages(prev => [...prev, tempUserMsg]);
    setInput('');
    setLoading(true);

    try {
      const res = await api.ai.query(q);
      const botMsg = {
        id: Date.now() + 1,
        role: 'assistant',
        content: res.answer,
        tags: res.tags || []
      };
      setMessages(prev => [...prev, botMsg]);
    } catch (err) {
      showToast(err.message || 'Failed to get answer', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleClear = async () => {
    if (!window.confirm('Clear your conversation history?')) return;
    try {
      await api.ai.clearHistory();
      setMessages([]);
      showToast('Conversation history cleared');
    } catch (err) {
      showToast('Failed to clear history', 'error');
    }
  };

  // Helper to highlight tags in assistant message
  const renderMessageContent = (content) => {
    const lines = content.split('\n');
    return lines.map((line, idx) => {
      // Highlight section badges
      if (line.includes('**[Recorded Data]**')) {
        return (
          <div key={idx} className="my-1.5 inline-block">
            <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-blue-100 text-blue-800 uppercase tracking-wider mr-2">
              Recorded Data
            </span>
          </div>
        );
      }
      if (line.includes('**[Calculated Metric]**')) {
        return (
          <div key={idx} className="my-1.5 inline-block">
            <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-purple-100 text-purple-800 uppercase tracking-wider mr-2">
              Calculated Metric
            </span>
          </div>
        );
      }
      if (line.includes('**[Decision Support]**')) {
        return (
          <div key={idx} className="my-1.5 inline-block">
            <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-emerald-100 text-emerald-800 uppercase tracking-wider mr-2">
              Decision Support
            </span>
          </div>
        );
      }
      if (line.includes('**[Recommendation]**')) {
        return (
          <div key={idx} className="my-1.5 inline-block">
            <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-amber-100 text-amber-800 uppercase tracking-wider mr-2">
              Recommendation
            </span>
          </div>
        );
      }

      // Format bold markdown
      const parts = line.split(/(\*\*.*?\*\*)/g);
      return (
        <p key={idx} className="min-h-[1.2em]">
          {parts.map((p, i) => {
            if (p.startsWith('**') && p.endsWith('**')) {
              return <strong key={i} className="font-semibold text-slate-900">{p.slice(2, -2)}</strong>;
            }
            return p;
          })}
        </p>
      );
    });
  };

  return (
    <div className="space-y-4 max-w-4xl mx-auto pb-12 flex flex-col h-[calc(100vh-8.5rem)]">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Ask Nexora</h1>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-100 text-indigo-700 uppercase tracking-wider">
              AI Assistant
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Ask questions about your business data. Strictly grounded in your actual records.
          </p>
        </div>

        {messages.length > 0 && (
          <button
            onClick={handleClear}
            className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-slate-700 p-2 rounded-lg hover:bg-slate-100 transition"
            title="Clear Chat"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Clear History</span>
          </button>
        )}
      </div>

      {/* Suggested Questions Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 shrink-0">
        <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider whitespace-nowrap">
          Suggested:
        </span>
        {suggestedQuestions.map((q, idx) => (
          <button
            key={idx}
            onClick={() => handleSend(q)}
            disabled={loading}
            className="px-3 py-1.5 rounded-full bg-white hover:bg-indigo-50 border border-slate-200 hover:border-indigo-200 text-xs text-slate-700 whitespace-nowrap shadow-2xs transition disabled:opacity-50"
          >
            {q}
          </button>
        ))}
      </div>

      {/* Conversation Thread */}
      <div className="flex-1 overflow-y-auto p-4 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-4">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <Sparkles className="w-6 h-6" />
            </div>
            <div className="max-w-md">
              <h3 className="font-bold text-slate-900 text-base">Ask questions about your business</h3>
              <p className="text-xs text-slate-500 mt-1">
                Nexora queries your actual recorded sales, product costs, and inventory status. Click any suggestion above or type your question below.
              </p>
            </div>
          </div>
        ) : (
          messages.map((m) => {
            const isUser = m.role === 'user';
            return (
              <div
                key={m.id}
                className={`flex gap-3 ${isUser ? 'justify-end' : 'justify-start'}`}
              >
                {!isUser && (
                  <div className="w-8 h-8 rounded-xl bg-indigo-600 text-white flex items-center justify-center shrink-0 text-xs font-bold shadow-xs">
                    N
                  </div>
                )}

                <div
                  className={`max-w-xl rounded-2xl p-4 text-xs leading-relaxed ${
                    isUser
                      ? 'bg-indigo-600 text-white shadow-xs rounded-tr-xs'
                      : 'bg-slate-50 text-slate-800 border border-slate-200/80 rounded-tl-xs space-y-2'
                  }`}
                >
                  {isUser ? m.content : renderMessageContent(m.content)}
                </div>

                {isUser && (
                  <div className="w-8 h-8 rounded-xl bg-slate-200 text-slate-700 flex items-center justify-center shrink-0 text-xs font-bold">
                    <User className="w-4 h-4" />
                  </div>
                )}
              </div>
            );
          })
        )}

        {loading && (
          <div className="flex gap-3 justify-start items-center">
            <div className="w-8 h-8 rounded-xl bg-indigo-600 text-white flex items-center justify-center shrink-0 text-xs font-bold">
              N
            </div>
            <div className="px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-500 flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-indigo-600 animate-ping" />
              <span>Analyzing your recorded business data...</span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Form */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSend();
        }}
        className="shrink-0 flex items-center gap-2 bg-white p-2 rounded-2xl border border-slate-200 shadow-xs"
      >
        <input
          type="text"
          placeholder="Ask a question about your products, sales, inventory or margins..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          disabled={loading}
          className="flex-1 px-4 py-2.5 rounded-xl text-xs focus:outline-none bg-transparent"
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-xs transition disabled:opacity-50 flex items-center gap-1.5"
        >
          <span>Ask</span>
          <Send className="w-3.5 h-3.5" />
        </button>
      </form>

      {/* Strict Anti-Hallucination Disclaimer */}
      <div className="flex items-center justify-between text-[11px] text-slate-400 px-2 shrink-0">
        <span className="flex items-center gap-1">
          <ShieldCheck className="w-3 h-3 text-emerald-600" />
          Strictly grounded in your SQLite records. Zero fabricated metrics.
        </span>
        <span>Decision support only</span>
      </div>
    </div>
  );
}
