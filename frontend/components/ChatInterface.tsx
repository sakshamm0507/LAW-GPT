import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, ShieldCheck, FileText, Sparkles, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import Markdown from 'react-markdown';
import { Message, LegalDocument } from '../types';
import { cn } from '../lib/utils';
import { GeminiService } from '../services/geminiService';

interface ChatInterfaceProps {
  activeDoc: LegalDocument | null;
}

export const ChatInterface: React.FC<ChatInterfaceProps> = ({ activeDoc }) => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      role: 'assistant',
      content: "Hello, I am LawGPT. I can help you analyze legal documents with full privacy protection. Please upload a document to begin our analysis.",
      timestamp: Date.now()
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      timestamp: Date.now()
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      // Send query and document context to the RAG backend
      const response = await fetch('http://localhost:8000/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: input,
          document_id: activeDoc ? activeDoc.id : null
        })
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        throw new Error(errorData?.detail || `Chat request failed with status ${response.status}`);
      }

      const data = await response.json();

      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: data.answer || "I'm sorry, I couldn't process that request.",
        timestamp: Date.now()
      };

      setMessages(prev => [...prev, assistantMessage]);
    } catch (error: any) {
      console.error("Chat Error:", error);
      
      if (error instanceof TypeError && error.message.includes('Failed to fetch')) {
        const demoMessage: Message = {
          id: (Date.now() + 1).toString(),
          role: 'assistant',
          content: "⚠️ **Demo Mode Active:** The Python FastAPI backend is currently unreachable (it cannot run in this web preview). \n\nTo experience the full RAG pipeline, please export this project and run the Python backend locally. \n\n*Simulated response for your query:* I understand you are asking about the document. In a full deployment, I would retrieve the relevant clauses from ChromaDB and analyze them here.",
          timestamp: Date.now()
        };
        setMessages(prev => [...prev, demoMessage]);
      } else {
        const errorMessage: Message = {
          id: (Date.now() + 1).toString(),
          role: 'assistant',
          content: `**Error:** ${error.message || "Failed to generate a response from the AI agent."}`,
          timestamp: Date.now()
        };
        setMessages(prev => [...prev, errorMessage]);
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-[650px] glass-panel rounded-2xl overflow-hidden shadow-xl shadow-legal-navy/5">
      {/* Header */}
      <div className="p-5 border-b border-legal-navy/10 bg-white/60 backdrop-blur-md flex items-center justify-between z-10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-legal-navy to-slate-800 rounded-xl flex items-center justify-center shadow-md">
            <Bot className="w-5 h-5 text-legal-gold" />
          </div>
          <div>
            <h3 className="text-sm font-serif font-bold text-legal-navy">LawGPT Assistant</h3>
            <div className="flex items-center gap-1.5 mt-0.5">
              <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse shadow-[0_0_5px_rgba(34,197,94,0.5)]" />
              <p className="text-[10px] text-legal-navy/60 font-bold uppercase tracking-wider">Agentic Mode Active</p>
            </div>
          </div>
        </div>
        {activeDoc && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex items-center gap-2 px-3 py-1.5 bg-legal-gold/10 border border-legal-gold/20 rounded-full"
          >
            <FileText className="w-3.5 h-3.5 text-legal-gold" />
            <span className="text-[11px] font-bold text-legal-gold truncate max-w-[120px]">{activeDoc.name}</span>
          </motion.div>
        )}
      </div>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-6 bg-legal-cream/30 scroll-smooth">
        <AnimatePresence initial={false}>
          {messages.map((m) => (
            <motion.div
              key={m.id}
              initial={{ opacity: 0, y: 15, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.3, ease: "easeOut" }}
              className={cn(
                "flex gap-3 max-w-[85%]",
                m.role === 'user' ? "ml-auto flex-row-reverse" : "mr-auto"
              )}
            >
              <div className={cn(
                "w-8 h-8 rounded-xl flex-shrink-0 flex items-center justify-center shadow-sm mt-1",
                m.role === 'user' ? "bg-gradient-to-br from-legal-gold to-yellow-600" : "bg-gradient-to-br from-legal-navy to-slate-800"
              )}>
                {m.role === 'user' ? <User className="w-4 h-4 text-white" /> : <Bot className="w-4 h-4 text-legal-gold" />}
              </div>
              <div className={cn(
                "p-4 rounded-2xl text-sm shadow-sm",
                m.role === 'user' 
                  ? "bg-gradient-to-br from-legal-gold to-yellow-600 text-white rounded-tr-sm" 
                  : "bg-white/90 backdrop-blur-sm text-legal-navy border border-legal-navy/10 rounded-tl-sm"
              )}>
                <div className="markdown-body">
                  <Markdown>{m.content}</Markdown>
                </div>
                <p className={cn(
                  "text-[10px] mt-2 font-medium",
                  m.role === 'user' ? "text-right text-white/70" : "text-left text-legal-navy/40"
                )}>
                  {new Date(m.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </p>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
        
        {isLoading && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex gap-3 mr-auto max-w-[85%]"
          >
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-legal-navy to-slate-800 flex items-center justify-center shadow-sm mt-1">
              <Bot className="w-4 h-4 text-legal-gold" />
            </div>
            <div className="p-4 bg-white/90 backdrop-blur-sm border border-legal-navy/10 rounded-2xl rounded-tl-sm shadow-sm flex items-center gap-3">
              <div className="flex gap-1">
                <motion.div animate={{ y: [0, -5, 0] }} transition={{ repeat: Infinity, duration: 0.6, delay: 0 }} className="w-1.5 h-1.5 bg-legal-gold rounded-full" />
                <motion.div animate={{ y: [0, -5, 0] }} transition={{ repeat: Infinity, duration: 0.6, delay: 0.2 }} className="w-1.5 h-1.5 bg-legal-gold rounded-full" />
                <motion.div animate={{ y: [0, -5, 0] }} transition={{ repeat: Infinity, duration: 0.6, delay: 0.4 }} className="w-1.5 h-1.5 bg-legal-gold rounded-full" />
              </div>
              <span className="text-xs text-legal-navy/60 font-medium italic">Analyzing context...</span>
            </div>
          </motion.div>
        )}
      </div>

      {/* Input */}
      <div className="p-5 bg-white/80 backdrop-blur-md border-t border-legal-navy/10 z-10">
        <div className="relative group">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSend()}
            placeholder={activeDoc ? "Ask about the document..." : "Type a message..."}
            className="w-full pl-5 pr-14 py-4 bg-legal-navy/5 border border-legal-navy/10 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-legal-gold/50 focus:border-legal-gold focus:bg-white transition-all shadow-inner"
          />
          <button
            onClick={handleSend}
            disabled={!input.trim() || isLoading}
            className="absolute right-2 top-1/2 -translate-y-1/2 p-2.5 bg-legal-navy text-legal-gold rounded-xl hover:bg-legal-navy/90 disabled:opacity-50 disabled:hover:bg-legal-navy transition-all shadow-md group-focus-within:bg-legal-gold group-focus-within:text-white"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
        <div className="flex items-center justify-center gap-6 mt-4">
          <div className="flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-green-600" />
            <span className="text-[10px] font-bold text-legal-navy/50 uppercase tracking-wider">Privacy Shield Active</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-legal-gold" />
            <span className="text-[10px] font-bold text-legal-navy/50 uppercase tracking-wider">Agentic Workflow</span>
          </div>
        </div>
      </div>
    </div>
  );
};
