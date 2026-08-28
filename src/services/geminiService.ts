const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

export const GeminiService = {
  async chat(query: string, documentId?: string) {
    try {
      const response = await fetch(`${API_URL}/api/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query, document_id: documentId }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || "The assistant could not process the request.");
      return data.answer || "I'm sorry, I couldn't process that request.";
    } catch (error: any) {
      console.error("LawGPT API Error:", error);
      return `An error occurred while connecting to LawGPT: ${error?.message || error}`;
    }
  },

};
