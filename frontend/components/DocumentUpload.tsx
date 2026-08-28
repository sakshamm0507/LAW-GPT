import React, { useState, useRef } from 'react';
import { Upload, FileText, X, Loader2, AlertCircle } from 'lucide-react';
import { LegalDocument } from '../types';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';

interface DocumentUploadProps {
  onUpload: (doc: LegalDocument) => void;
}

// Point this to your Python backend URL
const API_BASE_URL = 'http://localhost:8000';

export const DocumentUpload: React.FC<DocumentUploadProps> = ({ onUpload }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const processFile = async (file: File) => {
    setIsProcessing(true);
    setError(null);
    
    const formData = new FormData();
    formData.append('file', file);

    try {
      // Call the Python backend for security masking, MongoDB storage, and ChromaDB embedding
      const response = await fetch(`${API_BASE_URL}/api/upload`, {
        method: 'POST',
        body: formData,
      });
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        throw new Error(errorData?.detail || `Upload failed with status ${response.status}`);
      }

      const data = await response.json();
      
      const doc: LegalDocument = {
        id: data.doc_id,
        name: file.name,
        content: "Document securely processed and stored in vector database.",
        type: file.type,
        size: file.size,
        uploadDate: Date.now(),
        privacyReport: {
          piiFound: data.pii_protected,
          types: data.pii_protected > 0 ? ["SENSITIVE_DATA"] : []
        }
      };

      setIsProcessing(false);
      onUpload(doc);
    } catch (err: any) {
      console.error("Upload Error:", err);
      
      // Fallback for AI Studio Preview (where Python backend can't run)
      if (err instanceof TypeError && err.message.includes('Failed to fetch')) {
        console.warn("Backend unreachable. Falling back to Demo Mode.");
        setTimeout(() => {
          const doc: LegalDocument = {
            id: Math.random().toString(36).substring(7),
            name: file.name,
            content: "Document processed in DEMO MODE. (Python backend unreachable).",
            type: file.type,
            size: file.size,
            uploadDate: Date.now(),
            privacyReport: {
              piiFound: 3,
              types: ["SSN", "CREDIT_CARD", "EMAIL"]
            }
          };
          setIsProcessing(false);
          onUpload(doc);
        }, 1500);
        return;
      }
      
      setError(err.message || "An unexpected error occurred during upload.");
      setIsProcessing(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) processFile(file);
  };

  return (
    <div className="space-y-4">
      <motion.div 
        whileHover={!isProcessing ? { scale: 1.02 } : {}}
        whileTap={!isProcessing ? { scale: 0.98 } : {}}
        className={cn(
          "relative border-2 border-dashed rounded-xl p-8 transition-all duration-300 flex flex-col items-center justify-center text-center overflow-hidden cursor-pointer",
          isDragging ? "border-legal-gold bg-legal-gold/10 scale-105 shadow-lg" : "border-legal-navy/20 hover:border-legal-gold/50 bg-white/50",
          isProcessing && "pointer-events-none border-legal-gold/30 bg-legal-navy/5"
        )}
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
      >
        {isProcessing && (
          <div className="absolute inset-0 z-0 pointer-events-none">
            <div className="absolute left-0 right-0 h-1 bg-legal-gold/60 shadow-[0_0_20px_rgba(197,160,89,1)] animate-scan" />
            <div className="absolute inset-0 bg-gradient-to-b from-transparent via-legal-gold/5 to-transparent animate-scan" style={{ height: '200%' }} />
          </div>
        )}

        <input 
          type="file" 
          ref={fileInputRef} 
          className="hidden" 
          onChange={(e) => e.target.files?.[0] && processFile(e.target.files[0])}
        />

        <div className="relative z-10 flex flex-col items-center">
          {isProcessing ? (
            <>
              <motion.div 
                animate={{ rotate: 360 }}
                transition={{ repeat: Infinity, duration: 2, ease: "linear" }}
                className="mb-4"
              >
                <Loader2 className="w-10 h-10 text-legal-gold" />
              </motion.div>
              <h4 className="text-lg font-serif font-semibold text-legal-navy">Agentic Analysis</h4>
              <p className="text-sm text-legal-navy/60 mt-2 font-medium">Encrypting and embedding document...</p>
              <p className="text-xs text-legal-navy/40 mt-1 italic">Large documents may take a few moments.</p>
            </>
          ) : (
            <>
              <div className={cn(
                "w-14 h-14 rounded-full flex items-center justify-center mb-4 transition-colors duration-300",
                isDragging ? "bg-legal-gold text-white" : "bg-legal-navy/5 text-legal-navy/60 group-hover:bg-legal-gold/10 group-hover:text-legal-gold"
              )}>
                <Upload className="w-6 h-6" />
              </div>
              <h4 className="text-lg font-serif font-semibold text-legal-navy">Upload Legal Document</h4>
              <p className="text-sm text-legal-navy/60 mt-2">Drag and drop your contracts, NDAs, or legal filings here.</p>
              <p className="text-[10px] uppercase tracking-widest text-legal-navy/40 mt-4 font-bold">Supports PDF, DOCX, TXT</p>
            </>
          )}
        </div>
      </motion.div>

      <AnimatePresence>
        {error && (
          <motion.div 
            initial={{ opacity: 0, y: -10, height: 0 }}
            animate={{ opacity: 1, y: 0, height: 'auto' }}
            exit={{ opacity: 0, y: -10, height: 0 }}
            className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-start gap-3 overflow-hidden"
          >
            <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <h5 className="text-sm font-bold text-red-800">Upload Failed</h5>
              <p className="text-xs text-red-700/80 mt-1 font-medium">{error}</p>
            </div>
            <button 
              onClick={() => setError(null)}
              className="p-1 hover:bg-red-100 rounded-lg transition-colors"
            >
              <X className="w-4 h-4 text-red-500" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
