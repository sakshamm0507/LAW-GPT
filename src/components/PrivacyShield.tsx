import React from 'react';
import { Shield, Lock, EyeOff, CheckCircle2, AlertCircle } from 'lucide-react';
import { motion } from 'motion/react';
import { PrivacyReport } from '../types';
import { cn } from '../lib/utils';

interface PrivacyShieldProps {
  report: PrivacyReport | null;
  isProcessing: boolean;
}

export const PrivacyShield: React.FC<PrivacyShieldProps> = ({ report, isProcessing }) => {
  return (
    <div className="glass-panel p-6 rounded-2xl privacy-glow relative overflow-hidden">
      <div className="absolute top-0 right-0 w-32 h-32 bg-legal-gold/10 rounded-full blur-2xl -mr-10 -mt-10 pointer-events-none" />
      
      <div className="flex items-center gap-3 mb-5 relative z-10">
        <motion.div 
          animate={isProcessing ? { rotateY: 360 } : {}} 
          transition={{ repeat: Infinity, duration: 2, ease: "linear" }}
          className="w-10 h-10 bg-legal-navy rounded-xl flex items-center justify-center shadow-md"
        >
          <Shield className="w-5 h-5 text-legal-gold" />
        </motion.div>
        <div>
          <h3 className="text-lg font-serif font-bold text-legal-navy">Privacy Shield Layer</h3>
          <p className="text-[10px] uppercase tracking-widest text-legal-navy/50 font-bold">Zero-Knowledge Protocol</p>
        </div>
      </div>

      {isProcessing ? (
        <div className="space-y-4 relative z-10">
          <div className="h-2 bg-legal-navy/5 rounded-full overflow-hidden">
            <motion.div 
              className="h-full bg-legal-gold"
              initial={{ width: "0%" }}
              animate={{ width: "100%" }}
              transition={{ duration: 2, ease: "easeInOut", repeat: Infinity }}
            />
          </div>
          <div className="space-y-3">
            <div className="h-4 bg-legal-navy/5 rounded w-3/4 animate-pulse" />
            <div className="h-4 bg-legal-navy/5 rounded w-1/2 animate-pulse" />
          </div>
        </div>
      ) : report ? (
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-5 relative z-10"
        >
          <div className="flex items-start gap-3 p-4 bg-green-50/80 backdrop-blur-sm border border-green-200/50 rounded-xl shadow-sm">
            <CheckCircle2 className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
            <div>
              <p className="text-sm font-bold text-green-800">
                {report.piiFound > 0 
                  ? `${report.piiFound} Sensitive Data Points Protected`
                  : "No Sensitive PII Detected"}
              </p>
              <p className="text-xs text-green-700/80 mt-1 font-medium leading-relaxed">
                {report.piiFound > 0 
                  ? "All sensitive data has been replaced with secure embeddings for LLM analysis."
                  : "Document is safe for direct analysis."}
              </p>
            </div>
          </div>

          {report.types.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {report.types.map((type, i) => (
                <motion.span 
                  key={type} 
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: i * 0.1 }}
                  className="px-2.5 py-1 bg-legal-navy text-white rounded-md text-[10px] uppercase tracking-wider font-mono font-bold shadow-sm flex items-center gap-1.5"
                >
                  <Lock className="w-3 h-3 text-legal-gold" />
                  {type} REDACTED
                </motion.span>
              ))}
            </div>
          )}

          <div className="p-4 bg-gradient-to-br from-legal-gold/10 to-transparent border border-legal-gold/20 rounded-xl">
            <p className="text-[10px] font-bold text-legal-gold uppercase tracking-widest mb-1.5">Embedding Logic</p>
            <p className="text-xs text-legal-navy/80 leading-relaxed font-medium">
              Sensitive data is converted into high-dimensional vector embeddings. 
              LawGPT analyzes the <span className="font-bold italic text-legal-navy">semantic relationship</span> of these vectors to the legal context without ever "seeing" the raw plaintext.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 mt-4">
            <div className="p-3 bg-white/50 backdrop-blur-sm rounded-xl border border-legal-navy/10 shadow-sm flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-legal-navy/5 flex items-center justify-center">
                <Lock className="w-4 h-4 text-legal-slate" />
              </div>
              <div>
                <p className="text-[9px] uppercase text-legal-slate font-bold tracking-wider">Encryption</p>
                <p className="text-xs font-bold text-legal-navy">AES-256</p>
              </div>
            </div>
            <div className="p-3 bg-white/50 backdrop-blur-sm rounded-xl border border-legal-navy/10 shadow-sm flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-legal-navy/5 flex items-center justify-center">
                <EyeOff className="w-4 h-4 text-legal-slate" />
              </div>
              <div>
                <p className="text-[9px] uppercase text-legal-slate font-bold tracking-wider">Visibility</p>
                <p className="text-xs font-bold text-legal-navy">Zero-Knowledge</p>
              </div>
            </div>
          </div>
        </motion.div>
      ) : (
        <div className="flex flex-col items-center justify-center py-10 text-center relative z-10">
          <div className="w-16 h-16 rounded-full bg-legal-navy/5 flex items-center justify-center mb-4">
            <AlertCircle className="w-8 h-8 text-legal-navy/20" />
          </div>
          <p className="text-sm text-legal-navy/50 font-medium">Upload a document to activate privacy shielding</p>
        </div>
      )}
    </div>
  );
};
