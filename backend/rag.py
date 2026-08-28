import os
from langchain.text_splitter import RecursiveCharacterTextSplitter
from langchain_community.embeddings import HuggingFaceEmbeddings
from langchain_community.vectorstores import Chroma
from langchain_google_genai import ChatGoogleGenerativeAI
from langchain.chains import create_retrieval_chain
from langchain.chains.combine_documents import create_stuff_documents_chain
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.documents import Document

# 1. Free Embedding Model (HuggingFace)
# This converts text chunks into vector embeddings locally without API costs
embeddings = HuggingFaceEmbeddings(model_name="all-MiniLM-L6-v2")

# 2. Vector Storage (ChromaDB)
# Persists embeddings to disk
CHROMA_PERSIST_DIR = "./chroma_db"
vectorstore = Chroma(persist_directory=CHROMA_PERSIST_DIR, embedding_function=embeddings)

# 3. LLM (Gemini via LangChain)
# Accept either GOOGLE_API_KEY (LangChain default) or GEMINI_API_KEY (project env).
google_api_key = os.getenv("GOOGLE_API_KEY") or os.getenv("GEMINI_API_KEY")
llm = ChatGoogleGenerativeAI(
    model="gemini-3-flash-preview",
    temperature=0.2,
    google_api_key=google_api_key,
    convert_system_message_to_human=True
)

class RAGPipeline:
    @staticmethod
    def process_and_store_document(text: str, document_id: str, filename: str):
        """
        Chunks the sanitized document and stores embeddings in ChromaDB.
        """
        # Chunking the text into smaller sections
        text_splitter = RecursiveCharacterTextSplitter(
            chunk_size=1000,
            chunk_overlap=200,
            length_function=len,
        )
        chunks = text_splitter.split_text(text)
        
        # Convert to LangChain Document objects with metadata
        documents = [
            Document(page_content=chunk, metadata={"source": filename, "doc_id": document_id})
            for chunk in chunks
        ]
        
        # Store in ChromaDB in batches to handle large documents (200-300+ pages)
        BATCH_SIZE = 500
        for i in range(0, len(documents), BATCH_SIZE):
            batch = documents[i:i + BATCH_SIZE]
            vectorstore.add_documents(batch)
            
        vectorstore.persist()
        
        return len(chunks)

    @staticmethod
    def query_agent(question: str, document_id: str = None) -> str:
        """
        Retrieves relevant context from ChromaDB and generates a response using the LLM.
        """
        # Create a retriever. If doc_id is provided, we could filter by it.
        # For simplicity, we search the whole vector store here.
        retriever = vectorstore.as_retriever(search_kwargs={"k": 5})
        
        # Define the AI Agent Prompt
        system_prompt = (
            "You are LawGPT, an expert AI legal analysis agent. "
            "Use the following pieces of retrieved legal context to answer the user's question. "
            "You perform legal clause explanation, risk detection, and contract summarization. "
            "If you don't know the answer, say that you don't know. "
            "Note: Sensitive data has been masked with placeholders like [FINANCIAL_DATA_1]. "
            "Treat these as the actual sensitive data in your reasoning.\n\n"
            "Context:\n{context}"
        )
        
        prompt = ChatPromptTemplate.from_messages([
            ("system", system_prompt),
            ("human", "{input}"),
        ])
        
        # Create the RAG chain
        question_answer_chain = create_stuff_documents_chain(llm, prompt)
        rag_chain = create_retrieval_chain(retriever, question_answer_chain)
        
        # Execute the chain
        response = rag_chain.invoke({"input": question})
        
        return response["answer"]
