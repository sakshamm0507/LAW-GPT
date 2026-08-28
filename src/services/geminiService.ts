import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export const GeminiService = {
  async chat(messages: { role: 'user' | 'assistant', content: string }[], systemInstruction: string) {
    try {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: messages.map(m => ({
          role: m.role === 'assistant' ? 'model' : 'user',
          parts: [{ text: m.content }]
        })),
        config: {
          systemInstruction,
        }
      });
      return response.text || "I'm sorry, I couldn't process that request.";
    } catch (error: any) {
      console.error("Gemini Chat Error:", error);
      return `An error occurred while connecting to LawGPT: ${error?.message || error}`;
    }
  },

  async analyzeDocument(documentContent: string, privacyContext: string) {
    const prompt = `
      You are LawGPT, a legal expert AI. 
      Analyze the following legal document content. 
      Note: Some sensitive details have been replaced with [EMBEDDING_REF_...]. 
      You should treat these as contextual placeholders that represent the specific sensitive data (like SSNs or Credit Cards) which are handled by a secure privacy layer.
      
      Privacy Context: ${privacyContext}
      
      Document Content:
      ${documentContent}
      
      Please provide:
      1. A high-level summary.
      2. Key legal risks or points of interest.
      3. Suggested next steps.
    `;

    try {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt,
      });
      return response.text || "Analysis failed.";
    } catch (error) {
      console.error("Gemini Analysis Error:", error);
      return "Error analyzing document.";
    }
  }
};
