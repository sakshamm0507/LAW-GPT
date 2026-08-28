from fastapi import FastAPI, UploadFile, File, HTTPException, Form
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
import uuid
import io
from pathlib import Path
from dotenv import load_dotenv
from pypdf import PdfReader

# Load workspace-level .env when running from backend/.
load_dotenv(Path(__file__).resolve().parent.parent / ".env")

# Import our custom modules
from security import SecurityLayer
from database import documents_collection
from rag import RAGPipeline

app = FastAPI(title="LawGPT API", description="RAG-based Legal Analysis Agent")

# CORS for React Frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class ChatRequest(BaseModel):
    query: str
    document_id: Optional[str] = None

@app.post("/api/upload")
async def upload_document(file: UploadFile = File(...)):
    """
    1. Receives document (handles large PDFs up to 300+ pages)
    2. Sanitizes/Masks PII
    3. Encrypts original data and stores in MongoDB
    4. Chunks and embeds masked text into ChromaDB
    """
    try:
        content = await file.read()
        text_content = ""
        
        # Handle different file types, especially large PDFs
        if file.filename.lower().endswith('.pdf'):
            try:
                pdf = PdfReader(io.BytesIO(content))
                for page in pdf.pages:
                    extracted = page.extract_text()
                    if extracted:
                        text_content += extracted + "\n"
                
                if not text_content.strip():
                    raise ValueError("Could not extract text from PDF. It might be scanned or image-based.")
            except Exception as e:
                raise HTTPException(status_code=400, detail=f"Failed to parse PDF document: {str(e)}")
        else:
            try:
                text_content = content.decode('utf-8')
            except UnicodeDecodeError:
                raise HTTPException(status_code=400, detail="Unsupported file format. Please upload a valid PDF or UTF-8 text file.")

        if len(text_content) < 10:
            raise HTTPException(status_code=400, detail="Document is empty or contains insufficient text for analysis.")

        # Step 1: Security & Data Protection Layer
        masked_text, pii_map = SecurityLayer.sanitize_document(text_content)
        
        # Step 2: Encrypt original text and PII map for secure storage
        encrypted_original = SecurityLayer.encrypt_data(text_content)
        
        # Step 3: Store encrypted data in MongoDB
        doc_id = str(uuid.uuid4())
        documents_collection.insert_one({
            "doc_id": doc_id,
            "filename": file.filename,
            "encrypted_content": encrypted_original,
            "pii_map": pii_map, # In production, encrypt this map too
            "status": "processed"
        })
        
        # Step 4: Document Processing & Vector Storage (RAG)
        # We only embed the MASKED text to ensure the LLM never sees raw PII
        num_chunks = RAGPipeline.process_and_store_document(masked_text, doc_id, file.filename)
        
        return {
            "message": "Document processed securely.",
            "doc_id": doc_id,
            "filename": file.filename,
            "chunks_created": num_chunks,
            "pii_protected": len(pii_map),
            "pii_types": sorted({key.rsplit("_", 1)[0].strip("[]").lower() for key in pii_map}),
        }
        
    except HTTPException:
        raise
    except Exception as e:
        print(f"Server Error during upload: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Internal server error during document processing: {str(e)}")

@app.post("/api/chat")
async def chat_agent(request: ChatRequest):
    """
    1. Takes user query
    2. Retrieves relevant chunks from ChromaDB
    3. LLM generates reasoning and response
    """
    if not request.query.strip():
        raise HTTPException(status_code=400, detail="Query cannot be empty.")
        
    try:
        # Step 5 & 6: Retrieval-Augmented Generation & AI Agent Reasoning
        answer = RAGPipeline.query_agent(request.query, request.document_id)
        
        # Step 7: Response Generation
        return {
            "answer": answer,
            "document_id": request.document_id
        }
    except Exception as e:
        print(f"Server Error during chat: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Failed to generate response: {str(e)}")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
