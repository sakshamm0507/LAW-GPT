import React, { useState } from 'react';
import { Scale, Shield, Zap, Lock, FileText, ChevronRight, Gavel, CheckCircle, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { ChatInterface } from './components/ChatInterface';
import { DocumentUpload } from './components/DocumentUpload';
import { PrivacyShield } from './components/PrivacyShield';
import { LegalDocument } from './types';
import { cn } from './lib/utils';

export default function App() {
  const [activeDoc, setActiveDoc] = useState<LegalDocument | null>(null);
  const [showApp, setShowApp] = useState(false);

  const handleUpload = (doc: LegalDocument) => {
    setActiveDoc(doc);
  };

  if (!showApp) {
    return (
      <div className="min-h-screen bg-mesh flex flex-col relative overflow-hidden">
        {/* Decorative background elements */}
        <div className="absolute top-20 left-10 w-64 h-64 bg-legal-gold/5 rounded-full blur-3xl animate-float pointer-events-none" />
        <div className="absolute bottom-20 right-10 w-80 h-80 bg-legal-navy/5 rounded-full blur-3xl animate-float-delayed pointer-events-none" />

        {/* Navigation */}
        <nav className="p-6 flex justify-between items-center max-w-7xl mx-auto w-full relative z-10">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-2"
          >
            <div className="w-10 h-10 bg-legal-navy rounded-xl flex items-center justify-center shadow-lg shadow-legal-navy/20">
              <Scale className="w-6 h-6 text-legal-gold" />
            </div>
            <span className="text-2xl font-serif font-bold tracking-tight">LawGPT</span>
          </motion.div>
          <motion.button 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            onClick={() => setShowApp(true)}
            className="group relative px-6 py-2.5 bg-white text-legal-navy border border-legal-navy/10 rounded-full font-semibold text-sm hover:shadow-md transition-all overflow-hidden"
          >
            <div className="absolute inset-0 bg-legal-navy translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-out" />
            <span className="relative z-10 group-hover:text-white transition-colors duration-300">Launch Assistant</span>
          </motion.button>
        </nav>

        {/* Hero Section */}
        <main className="flex-1 flex flex-col items-center justify-center px-6 text-center max-w-5xl mx-auto relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="relative"
          >
            <motion.div 
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.2, duration: 0.5 }}
              className="inline-flex items-center gap-2 px-4 py-1.5 bg-white/60 backdrop-blur-md border border-legal-gold/30 rounded-full mb-8 shadow-sm"
            >
              <Shield className="w-4 h-4 text-legal-gold" />
              <span className="text-xs font-bold text-legal-navy uppercase tracking-widest">Privacy-First Legal AI</span>
            </motion.div>
            
            <h1 className="text-6xl md:text-8xl font-serif font-bold text-legal-navy leading-[1.1] mb-6 tracking-tight">
              Legal Intelligence <br /> 
              <span className="relative inline-block">
                <span className="relative z-10 italic text-legal-gold">Without Compromise.</span>
                <motion.span 
                  initial={{ width: 0 }}
                  animate={{ width: '100%' }}
                  transition={{ delay: 0.8, duration: 0.8, ease: "easeInOut" }}
                  className="absolute bottom-2 left-0 h-3 bg-legal-gold/20 -z-10 rounded-full"
                />
              </span>
            </h1>
            
            <p className="text-lg md:text-xl text-legal-slate max-w-2xl mx-auto mb-10 leading-relaxed font-light">
              LawGPT uses advanced agentic workflows to analyze your legal documents. 
              Our proprietary <span className="font-semibold text-legal-navy">Privacy Shield</span> ensures sensitive data never reaches the LLM.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <motion.button 
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setShowApp(true)}
                className="group px-8 py-4 bg-legal-navy text-white rounded-2xl font-bold text-lg flex items-center gap-3 hover:bg-legal-navy/90 transition-all shadow-xl shadow-legal-navy/20"
              >
                <Sparkles className="w-5 h-5 text-legal-gold" />
                Start Analysis
                <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform text-legal-gold" />
              </motion.button>
              <motion.button 
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="px-8 py-4 bg-white/50 backdrop-blur-sm border border-legal-navy/10 text-legal-navy rounded-2xl font-bold text-lg hover:bg-white transition-all shadow-sm"
              >
                View Security Protocol
              </motion.button>
            </div>
          </motion.div>

          {/* Features Grid */}
          <div className="grid md:grid-cols-3 gap-6 mt-24 w-full">
            {[
              { icon: Zap, title: "Agentic Workflow", desc: "Multi-step reasoning agents scan, verify, and cross-reference legal clauses automatically.", color: "text-amber-500", bg: "bg-amber-500/10" },
              { icon: Lock, title: "Privacy Shield", desc: "PII is redacted and converted to embeddings before analysis, ensuring zero data leakage.", color: "text-legal-navy", bg: "bg-legal-navy/10" },
              { icon: CheckCircle, title: "Compliance Ready", desc: "Fully compliant with GDPR, CCPA, and SOC2 standards for sensitive document handling.", color: "text-green-600", bg: "bg-green-600/10" }
            ].map((feature, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 + (i * 0.1), duration: 0.5 }}
                className="text-left p-6 glass-panel rounded-2xl hover:-translate-y-1 transition-transform duration-300"
              >
                <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center mb-4", feature.bg)}>
                  <feature.icon className={cn("w-6 h-6", feature.color)} />
                </div>
                <h3 className="text-xl font-serif font-bold mb-2">{feature.title}</h3>
                <p className="text-sm text-legal-slate leading-relaxed">
                  {feature.desc}
                </p>
              </motion.div>
            ))}
          </div>
        </main>

        <footer className="p-8 mt-12 text-center relative z-10">
          <p className="text-xs text-legal-navy/40 font-medium uppercase tracking-widest">
            © 2026 LawGPT Intelligence Systems • Secure Legal Processing
          </p>
        </footer>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-mesh p-4 md:p-8 transition-colors duration-500">
      <motion.div 
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4 }}
        className="max-w-7xl mx-auto"
      >
        {/* App Header */}
        <header className="flex justify-between items-center mb-8 glass-panel px-6 py-4 rounded-2xl">
          <div className="flex items-center gap-3 cursor-pointer group" onClick={() => setShowApp(false)}>
            <div className="w-10 h-10 bg-legal-navy rounded-xl flex items-center justify-center shadow-md group-hover:scale-105 transition-transform">
              <Scale className="w-6 h-6 text-legal-gold" />
            </div>
            <span className="text-2xl font-serif font-bold tracking-tight">LawGPT</span>
          </div>
          <div className="flex items-center gap-4">
            <div className="hidden md:flex items-center gap-2 px-4 py-1.5 bg-green-50 border border-green-200 rounded-full shadow-sm">
              <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              <span className="text-[10px] font-bold text-green-700 uppercase tracking-wider">Secure Connection</span>
            </div>
            <button className="p-2 hover:bg-legal-navy/5 rounded-xl transition-colors">
              <Gavel className="w-5 h-5 text-legal-navy/60" />
            </button>
          </div>
        </header>

        <div className="grid lg:grid-cols-12 gap-6">
          {/* Left Column: Analysis & Privacy */}
          <div className="lg:col-span-4 space-y-6">
            <PrivacyShield 
              report={activeDoc?.privacyReport || null} 
              isProcessing={false} 
            />
            
            <div className="glass-panel p-6 rounded-2xl">
              <h3 className="text-lg font-serif font-semibold mb-4 flex items-center gap-2">
                <FileText className="w-5 h-5 text-legal-gold" />
                Document Management
              </h3>
              <DocumentUpload onUpload={handleUpload} />
              
              <AnimatePresence>
                {activeDoc && (
                  <motion.div 
                    initial={{ opacity: 0, height: 0, marginTop: 0 }}
                    animate={{ opacity: 1, height: 'auto', marginTop: 24 }}
                    exit={{ opacity: 0, height: 0, marginTop: 0 }}
                    className="overflow-hidden"
                  >
                    <div className="p-4 bg-gradient-to-br from-legal-navy to-slate-800 text-white rounded-xl shadow-lg relative overflow-hidden">
                      <div className="absolute top-0 right-0 w-32 h-32 bg-legal-gold/10 rounded-full blur-2xl -mr-10 -mt-10 pointer-events-none" />
                      <div className="flex justify-between items-start mb-2 relative z-10">
                        <p className="text-xs font-bold uppercase tracking-widest text-legal-gold">Active Document</p>
                        <button 
                          onClick={() => setActiveDoc(null)}
                          className="text-white/40 hover:text-white hover:bg-white/10 p-1 rounded-md transition-colors"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                      <h4 className="font-serif font-bold truncate text-lg relative z-10">{activeDoc.name}</h4>
                      <p className="text-[10px] text-white/60 mt-1 relative z-10">
                        {(activeDoc.size / 1024).toFixed(1)} KB • {new Date(activeDoc.uploadDate).toLocaleDateString()}
                      </p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <div className="p-5 glass-panel rounded-2xl border-t-4 border-t-legal-gold">
              <p className="text-[10px] font-bold text-legal-navy/50 uppercase tracking-widest mb-3">System Status</p>
              <div className="space-y-3">
                <StatusItem label="Agent Reasoning Engine" active />
                <StatusItem label="Vector Embedding Generation" active />
                <StatusItem label="PII Redaction Protocol" active />
              </div>
            </div>
          </div>

          {/* Right Column: Chat Interface */}
          <div className="lg:col-span-8">
            <ChatInterface activeDoc={activeDoc} />
          </div>
        </div>
      </motion.div>
    </div>
  );
}

function StatusItem({ label, active }: { label: string; active?: boolean }) {
  return (
    <div className="flex items-center justify-between group">
      <span className="text-xs text-legal-navy/70 font-medium group-hover:text-legal-navy transition-colors">{label}</span>
      <div className={cn(
        "w-2 h-2 rounded-full transition-all duration-500",
        active ? "bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.6)]" : "bg-legal-navy/20"
      )} />
    </div>
  );
}

function X({ className }: { className?: string }) {
  return (
    <svg 
      xmlns="http://www.w3.org/2000/svg" 
      width="24" 
      height="24" 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2" 
      strokeLinecap="round" 
      strokeLinejoin="round" 
      className={className}
    >
      <path d="M18 6 6 18"/><path d="m6 6 12 12"/>
    </svg>
  );
}

