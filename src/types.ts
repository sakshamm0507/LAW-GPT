export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
  privacyStatus?: 'processed' | 'original';
}

export interface LegalDocument {
  id: string;
  name: string;
  content: string;
  type: string;
  size: number;
  uploadDate: number;
  privacyReport?: PrivacyReport;
}

export interface PrivacyReport {
  piiFound: number;
  types: string[];
  anonymizedContent: string;
  embeddingStatus: 'ready' | 'pending';
}
