# LawGPT

LawGPT is a privacy-first legal document analysis application. Upload a contract,
NDA, or other legal filing, inspect its privacy report, and ask questions about
the document through a retrieval-augmented generation (RAG) workflow.

> LawGPT is an analysis aid, not a substitute for advice from a qualified
> attorney. Do not use it as the sole basis for legal decisions.

## Features

- React and Vite interface for document upload and legal Q&A
- PDF and UTF-8 text ingestion through the FastAPI backend
- PII masking for email addresses, SSNs, and payment-card-like numbers
- Encrypted original document storage in MongoDB
- Local ChromaDB vector storage with Hugging Face embeddings
- Gemini-powered responses using retrieved document context

## Architecture

The frontend runs on port `3000` and the FastAPI backend runs on port `8000`.
The backend masks sensitive values before embedding document text, stores the
encrypted original in MongoDB, and uses ChromaDB for retrieval.

```text
Browser -> React/Vite -> FastAPI
                         |-> MongoDB (encrypted originals)
                         |-> ChromaDB (masked text embeddings)
                         `-> Gemini (retrieved-context responses)
```

## Prerequisites

- Node.js 18 or newer
- Python 3.11 or newer
- MongoDB running locally or a reachable MongoDB deployment
- A Google Gemini API key

## Setup

1. Install frontend dependencies:

   ```powershell
   npm install
   ```

2. Create a `.env` file in the project root:

   ```env
   GEMINI_API_KEY=your_gemini_api_key
   MONGO_URI=mongodb://localhost:27017/
   ENCRYPTION_KEY=your_fernet_key
   VITE_API_URL=http://localhost:8000
   ```

   `GOOGLE_API_KEY` may be used instead of `GEMINI_API_KEY` by the backend.
   Set `VITE_API_URL` to the public backend URL when deploying the frontend.
   Generate a Fernet key with:

   ```powershell
   .\.venv\Scripts\python.exe -c "from cryptography.fernet import Fernet; print(Fernet.generate_key().decode())"
   ```

3. Create and activate a Python virtual environment, then install backend dependencies:

   ```powershell
   py -m venv .venv
   .\.venv\Scripts\Activate.ps1
   pip install -r backend\requirements.txt
   ```

4. Start the services separately:

   ```powershell
   # Terminal 1
   cd backend
   ..\.venv\Scripts\python.exe main.py

   # Terminal 2
   npm run dev
   ```

   Open <http://localhost:3000> in a browser. The API is available at
   <http://localhost:8000>.

## API

### `POST /api/upload`

Accepts a PDF or UTF-8 text file as `multipart/form-data` using the `file`
field. Returns the generated document ID, chunk count, and privacy report.

### `POST /api/chat`

Accepts JSON in the following shape:

```json
{
  "query": "What are the termination requirements?",
  "document_id": "optional-document-id"
}
```

## Development

```powershell
npm run dev       # Start the Vite development server
npm run build     # Create a production build
npm run lint      # Run the TypeScript checker
npm run preview   # Preview the production build
```

Generated files, local credentials, Python environments, and the ChromaDB data
directory are excluded from version control. Keep `.env` private and use a
production secret manager for deployed environments.
