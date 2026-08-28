import { PrivacyReport } from '../types';

/**
 * Simulates a privacy layer that identifies PII and prepares embeddings.
 * In a real app, this would use specialized NLP models or regex.
 */
export const PrivacyService = {
  analyzeAndRedact: (text: string): PrivacyReport => {
    const piiPatterns = {
      creditCard: /\b(?:\d[ -]*?){13,16}\b/g,
      ssn: /\b\d{3}-\d{2}-\d{4}\b/g,
      email: /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/g,
      phone: /\b(?:\+?\d{1,3}[- ]?)?\(?\d{3}\)?[- ]?\d{3}[- ]?\d{4}\b/g,
    };

    let redacted = text;
    let count = 0;
    const foundTypes: string[] = [];

    Object.entries(piiPatterns).forEach(([type, pattern]) => {
      const matches = text.match(pattern);
      if (matches) {
        count += matches.length;
        foundTypes.push(type);
        redacted = redacted.replace(pattern, (match) => {
          // Simulate embedding conversion
          return `[EMBEDDING_REF_${type.toUpperCase()}_${Math.random().toString(36).substring(7)}]`;
        });
      }
    });

    return {
      piiFound: count,
      types: [...new Set(foundTypes)],
      anonymizedContent: redacted,
      embeddingStatus: 'ready',
    };
  },

  getPrivacyInsights: (report: PrivacyReport): string => {
    if (report.piiFound === 0) return "No sensitive PII detected. Document is safe for direct analysis.";
    return `Detected ${report.piiFound} sensitive items (${report.types.join(', ')}). These have been converted to secure embeddings. LawGPT will analyze the contextual meaning without accessing the raw values.`;
  }
};
