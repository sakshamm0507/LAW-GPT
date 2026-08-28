// When deployed separately, point this to your Python backend URL (e.g., http://localhost:8000)
// You can set this via environment variables in Vite: import.meta.env.VITE_API_URL
const API_BASE_URL = 'http://localhost:8000';

export const GeminiService = {
  async chat(messages: { role: 'user' | 'assistant', content: string }[], systemInstruction: string) {
    try {
      const response = await fetch(`${API_BASE_URL}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: messages.map(m => ({
            role: m.role,
            content: m.content
          })),
          systemInstruction
        })
      });
      const data = await response.json();
      return data.text || "I'm sorry, I couldn't process that request.";
    } catch (error) {
      console.error("Gemini Chat Error:", error);
      return "An error occurred while connecting to the LawGPT Python backend. Make sure the FastAPI server is running on port 8000.";
    }
  },

  async analyzeDocument(documentContent: string, privacyContext: string) {
    try {
      const response = await fetch(`${API_BASE_URL}/api/analyze`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ documentContent, privacyContext })
      });
      const data = await response.json();
      return data.text || "Analysis failed.";
    } catch (error) {
      console.error("Gemini Analysis Error:", error);
      return "Error analyzing document. Make sure the FastAPI server is running on port 8000.";
    }
  }
};
