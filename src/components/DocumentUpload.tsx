import React, { useState, useRef } from 'react';
import { Upload, FileText, X, Loader2 } from 'lucide-react';
import { LegalDocument } from '../types';
import { cn } from '../lib/utils';
import { motion } from 'motion/react';

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

interface DocumentUploadProps {
  onUpload: (doc: LegalDocument) => void;
}

export const DocumentUpload: React.FC<DocumentUploadProps> = ({ onUpload }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const processFile = async (file: File) => {
    setIsProcessing(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const response = await fetch(`${API_URL}/api/upload`, {
        method: 'POST',
        body: formData,
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || 'Document upload failed.');

      const doc: LegalDocument = {
        id: data.doc_id,
        name: data.filename || file.name,
        content: '',
        type: file.type,
        size: file.size,
        uploadDate: Date.now(),
        privacyReport: {
          piiFound: data.pii_protected || 0,
          types: data.pii_types || [],
          anonymizedContent: '',
          embeddingStatus: 'ready',
        },
      };

      onUpload(doc);
    } catch (error) {
      console.error('Document upload error:', error);
      window.alert(error instanceof Error ? error.message : 'Document upload failed.');
    } finally {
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
            <p className="text-sm text-legal-navy/60 mt-2 font-medium">Scanning document structure...</p>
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
  );
};
