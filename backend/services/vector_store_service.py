"""
Vector Store Service - RAG (Retrieval Augmented Generation) Implementation

This module provides vector storage and semantic search capabilities using FAISS.
It enables document-based Q&A by:
1. Chunking documents into manageable pieces
2. Generating embeddings for each chunk using OpenAI
3. Storing embeddings in a FAISS vector database
4. Retrieving relevant chunks based on semantic similarity

FAISS is used instead of ChromaDB for better Windows compatibility (no C++ build tools required).

Note: This module is optional. The system can work without it by using full document text.
"""

import os
import pickle
from typing import List, Dict, Optional

import numpy as np

# Try to import OpenAI clients
try:
    from openai import AzureOpenAI, OpenAI
    OPENAI_AVAILABLE = True
except ImportError:
    OPENAI_AVAILABLE = False
    print("⚠️ OpenAI not available. Install with: pip install openai")

# Try to import tiktoken for token-based chunking
try:
    import tiktoken
    TIKTOKEN_AVAILABLE = True
except ImportError:
    TIKTOKEN_AVAILABLE = False
    print("⚠️ tiktoken not available. Using character-based chunking.")

# Try to import FAISS
try:
    import faiss
    FAISS_AVAILABLE = True
except ImportError:
    FAISS_AVAILABLE = False
    print("⚠️ FAISS not available. RAG features disabled. Install with: pip install faiss-cpu")


# ============================================================================
# Configuration and Storage
# ============================================================================

# Directory for storing FAISS index and metadata
VECTOR_DB_PATH = "faiss_vector_db"
os.makedirs(VECTOR_DB_PATH, exist_ok=True)

# In-memory storage for chunk metadata
document_chunks = {}  # chunk_id -> {text, metadata}
document_index = None  # FAISS index for vector search
chunk_id_mapping = []  # Maps FAISS index positions to chunk IDs


# ============================================================================
# OpenAI Client Management
# ============================================================================

def get_openai_client():
    """
    Get appropriate OpenAI client based on environment variables.
    
    Priority:
    1. Azure OpenAI (if AZURE_OPENAI_API_KEY is set)
    2. OpenAI (if OPENAI_API_KEY is set)
    3. None (if no API keys configured)
    
    Returns:
        OpenAI client instance or None
    """
    if not OPENAI_AVAILABLE:
        return None
    
    # Check for Azure OpenAI configuration
    if os.getenv("AZURE_OPENAI_API_KEY"):
        return AzureOpenAI(
            api_key=os.getenv("AZURE_OPENAI_API_KEY"),
            api_version=os.getenv("AZURE_OPENAI_API_VERSION", "2024-12-01-preview"),
            azure_endpoint=os.getenv("AZURE_OPENAI_ENDPOINT")
        )
    
    # Check for standard OpenAI configuration
    if os.getenv("OPENAI_API_KEY"):
        return OpenAI(api_key=os.getenv("OPENAI_API_KEY"))
    
    return None


# ============================================================================
# Text Chunking Functions
# ============================================================================

def chunk_text(text: str, chunk_size: int = 1000, chunk_overlap: int = 200) -> List[str]:
    """
    Split text into chunks with overlap for better context preservation.
    
    This function uses token-based chunking if tiktoken is available,
    falling back to character-based chunking otherwise.
    
    Args:
        text: Text to chunk
        chunk_size: Number of tokens per chunk (default: 1000)
        chunk_overlap: Number of tokens to overlap between chunks (default: 200)
        
    Returns:
        List of text chunks
    """
    if not TIKTOKEN_AVAILABLE:
        # Fallback to character-based chunking
        return chunk_text_by_chars(text, chunk_size * 4, chunk_overlap * 4)
    
    try:
        # Use tiktoken for token-accurate chunking
        encoding = tiktoken.get_encoding("cl100k_base")
        tokens = encoding.encode(text)
        
        chunks = []
        start = 0
        
        while start < len(tokens):
            end = start + chunk_size
            chunk_tokens = tokens[start:end]
            chunk_text = encoding.decode(chunk_tokens)
            chunks.append(chunk_text)
            
            # Move start position with overlap
            start = end - chunk_overlap
            if start >= len(tokens):
                break
        
        print(f"✂️ Created {len(chunks)} chunks (token-based)")
        return chunks
    
    except Exception as e:
        print(f"⚠️ Error in token-based chunking: {e}")
        # Fallback to character-based chunking
        return chunk_text_by_chars(text, chunk_size * 4, chunk_overlap * 4)


def chunk_text_by_chars(text: str, chunk_size: int = 4000, chunk_overlap: int = 800) -> List[str]:
    """
    Split text into chunks by character count with overlap.
    
    This is a fallback chunking method that doesn't require tiktoken.
    It attempts to break at natural boundaries (paragraphs, sentences, spaces).
    
    Args:
        text: Text to chunk
        chunk_size: Number of characters per chunk
        chunk_overlap: Number of characters to overlap between chunks
        
    Returns:
        List of text chunks
    """
    chunks = []
    start = 0
    
    while start < len(text):
        end = start + chunk_size
        
        # If not at the end, try to break at a natural boundary
        if end < len(text):
            # Try to break at paragraph
            break_point = text.rfind('\n\n', start, end)
            
            # Try to break at sentence
            if break_point == -1:
                break_point = text.rfind('. ', start, end)
            
            # Try to break at space
            if break_point == -1:
                break_point = text.rfind(' ', start, end)
            
            # Use the break point if found and valid
            if break_point != -1 and break_point > start:
                end = break_point + 1
        
        # Extract chunk and add to list
        chunk = text[start:end].strip()
        if chunk:
            chunks.append(chunk)
        
        # Move start position with overlap
        start = end - chunk_overlap
    
    print(f"✂️ Created {len(chunks)} chunks (character-based)")
    return chunks


# ============================================================================
# Embedding Generation
# ============================================================================

def generate_embedding(text: str) -> Optional[List[float]]:
    """
    Generate vector embedding for text using OpenAI's embedding model.
    
    This function uses text-embedding-ada-002, which produces 1536-dimensional
    embeddings suitable for semantic search.
    
    Args:
        text: Text to generate embedding for
        
    Returns:
        List of floats representing the embedding vector, or None if failed
    """
    try:
        client = get_openai_client()
        if not client:
            print("⚠️ No OpenAI API key configured")
            return None
        
        # Determine which embedding model to use
        if isinstance(client, AzureOpenAI):
            model = os.getenv("AZURE_OPENAI_EMBEDDING_DEPLOYMENT", "text-embedding-ada-002")
        else:
            model = "text-embedding-ada-002"
        
        # Generate embedding
        response = client.embeddings.create(model=model, input=text)
        return response.data[0].embedding
    
    except Exception as e:
        print(f"❌ Error generating embedding: {e}")
        return None


# ============================================================================
# FAISS Index Management
# ============================================================================

def initialize_faiss_index(dimension: int = 1536):
    """
    Initialize FAISS index for vector storage.
    
    Uses IndexFlatIP (Inner Product) with normalized vectors for cosine similarity search.
    
    Args:
        dimension: Embedding dimension (default: 1536 for OpenAI embeddings)
        
    Returns:
        FAISS index instance or None if FAISS not available
    """
    global document_index
    
    if not FAISS_AVAILABLE:
        print("⚠️ FAISS not available, RAG features disabled")
        return None
    
    # Create flat index with inner product (cosine similarity for normalized vectors)
    document_index = faiss.IndexFlatIP(dimension)
    print(f"✅ Initialized FAISS index (dimension: {dimension})")
    return document_index


# ============================================================================
# Document Storage and Retrieval
# ============================================================================

def store_document_chunks(
    document_id: str,
    filename: str,
    text: str,
    chunk_size: int = 1000,
    chunk_overlap: int = 200
) -> int:
    """
    Process document, generate embeddings, and store in FAISS index.
    
    This function:
    1. Chunks the document text
    2. Generates embeddings for each chunk
    3. Stores embeddings in FAISS
    4. Saves metadata for retrieval
    
    Args:
        document_id: Unique identifier for the document
        filename: Original filename
        text: Document text content
        chunk_size: Tokens per chunk
        chunk_overlap: Token overlap between chunks
        
    Returns:
        Number of chunks successfully stored
    """
    global document_index, chunk_id_mapping, document_chunks
    
    try:
        print(f"📝 Processing document: {filename}")
        print(f"   Document ID: {document_id}")
        print(f"   Text length: {len(text)} characters")
        
        # Remove existing chunks for this document
        delete_document_chunks(document_id)
        
        # Chunk the text
        chunks = chunk_text(text, chunk_size, chunk_overlap)
        if not chunks:
            print("⚠️ No chunks created")
            return 0
        
        # Check if OpenAI client is available
        client = get_openai_client()
        if not client:
            print("⚠️ No OpenAI client available, cannot generate embeddings")
            return 0
        
        # Generate embeddings for all chunks
        embeddings = []
        print(f"🔮 Generating embeddings for {len(chunks)} chunks...")
        
        for i, chunk in enumerate(chunks):
            embedding = generate_embedding(chunk)
            if embedding:
                embeddings.append(embedding)
            else:
                print(f"⚠️ Failed to generate embedding for chunk {i}")
                continue
            
            # Progress update every 10 chunks
            if (i + 1) % 10 == 0:
                print(f"   Progress: {i + 1}/{len(chunks)} embeddings generated")
        
        if not embeddings:
            print("❌ No embeddings generated")
            return 0
        
        # Initialize FAISS index if needed
        if document_index is None:
            initialize_faiss_index(dimension=len(embeddings[0]))
        
        # Convert embeddings to numpy array and normalize for cosine similarity
        embeddings_array = np.array(embeddings, dtype='float32')
        faiss.normalize_L2(embeddings_array)
        
        # Add embeddings to FAISS index
        document_index.add(embeddings_array)
        
        # Store chunk metadata
        for i, chunk in enumerate(chunks[:len(embeddings)]):
            chunk_id = f"{document_id}_chunk_{i}"
            chunk_id_mapping.append(chunk_id)
            document_chunks[chunk_id] = {
                "text": chunk,
                "metadata": {
                    "document_id": document_id,
                    "filename": filename,
                    "chunk_index": i,
                    "total_chunks": len(chunks),
                    "chunk_size": len(chunk)
                }
            }
        
        # Save index to disk
        save_index()
        
        print(f"✅ Stored {len(embeddings)} chunks in FAISS")
        return len(embeddings)
    
    except Exception as e:
        print(f"❌ Error storing document chunks: {e}")
        import traceback
        traceback.print_exc()
        return 0


def retrieve_relevant_chunks(
    query: str,
    document_id: Optional[str] = None,
    n_results: int = 5
) -> List[Dict]:
    """
    Retrieve most relevant chunks for a query using semantic search.
    
    This function:
    1. Generates embedding for the query
    2. Searches FAISS for similar chunks
    3. Filters by document_id if specified
    4. Returns top N results with relevance scores
    
    Args:
        query: User's question or search query
        document_id: Optional document ID to filter results
        n_results: Number of results to return
        
    Returns:
        List of chunks with metadata and relevance scores
    """
    global document_index, chunk_id_mapping, document_chunks
    
    try:
        print(f"🔍 Searching for relevant chunks...")
        print(f"   Query: {query}")
        print(f"   Document filter: {document_id if document_id else 'All documents'}")
        
        # Check if index has any vectors
        if document_index is None or document_index.ntotal == 0:
            print("⚠️ No documents in index")
            return []
        
        # Generate query embedding
        query_embedding = generate_embedding(query)
        if not query_embedding:
            print("⚠️ Could not generate query embedding")
            return []
        
        # Normalize query embedding for cosine similarity
        query_array = np.array([query_embedding], dtype='float32')
        faiss.normalize_L2(query_array)
        
        # Search FAISS (get extra results for filtering)
        k = min(n_results * 3, document_index.ntotal)
        distances, indices = document_index.search(query_array, k)
        
        # Format results with metadata
        chunks = []
        for distance, idx in zip(distances[0], indices[0]):
            # Validate index
            if idx >= len(chunk_id_mapping):
                continue
            
            chunk_id = chunk_id_mapping[idx]
            if chunk_id not in document_chunks:
                continue
            
            chunk_data = document_chunks[chunk_id]
            
            # Filter by document_id if specified
            if document_id and chunk_data["metadata"]["document_id"] != document_id:
                continue
            
            # Add chunk to results
            chunks.append({
                "text": chunk_data["text"],
                "metadata": chunk_data["metadata"],
                "relevance_score": float(distance)  # Cosine similarity score
            })
            
            # Stop if we have enough results
            if len(chunks) >= n_results:
                break
        
        print(f"✅ Found {len(chunks)} relevant chunks")
        
        # Show preview of top chunks
        for i, chunk in enumerate(chunks[:3]):
            print(f"   Chunk {i+1}: {chunk['text'][:100]}...")
        
        return chunks
    
    except Exception as e:
        print(f"❌ Error retrieving chunks: {e}")
        import traceback
        traceback.print_exc()
        return []


def delete_document_chunks(document_id: str):
    """
    Delete all chunks associated with a document.
    
    Note: This currently rebuilds the entire index, which is inefficient.
    For production, consider using IndexIDMap for efficient deletion.
    
    Args:
        document_id: Document ID to delete chunks for
    """
    global document_chunks, chunk_id_mapping, document_index
    
    try:
        # Find all chunks for this document
        chunks_to_delete = [
            chunk_id for chunk_id, data in document_chunks.items()
            if data["metadata"]["document_id"] == document_id
        ]
        
        if chunks_to_delete:
            # Remove from metadata
            for chunk_id in chunks_to_delete:
                del document_chunks[chunk_id]
            
            # Rebuild index (inefficient but simple)
            if document_index is not None and document_index.ntotal > 0:
                rebuild_index()
            
            print(f"🗑️ Deleted {len(chunks_to_delete)} chunks for document {document_id}")
    
    except Exception as e:
        print(f"❌ Error deleting document chunks: {e}")


def rebuild_index():
    """
    Rebuild FAISS index from current chunks.
    
    Note: This requires re-generating embeddings, which is not currently implemented.
    In production, store embeddings alongside metadata to enable efficient rebuilds.
    """
    global document_index, chunk_id_mapping
    
    if not document_chunks:
        document_index = None
        chunk_id_mapping = []
        print("✅ Index cleared (no documents remaining)")
        return
    
    print("⚠️ Index rebuild requires re-uploading documents (embeddings not stored)")
    # In production, store embeddings with metadata to enable rebuild without API calls


# ============================================================================
# Persistence Functions
# ============================================================================

def save_index():
    """
    Save FAISS index and metadata to disk for persistence across restarts.
    """
    try:
        if document_index is not None and FAISS_AVAILABLE:
            # Save FAISS index
            index_path = os.path.join(VECTOR_DB_PATH, "index.faiss")
            faiss.write_index(document_index, index_path)
        
        # Save metadata using pickle
        metadata_path = os.path.join(VECTOR_DB_PATH, "metadata.pkl")
        with open(metadata_path, 'wb') as f:
            pickle.dump({
                "chunk_id_mapping": chunk_id_mapping,
                "document_chunks": document_chunks
            }, f)
        
        print("💾 Saved FAISS index and metadata to disk")
    
    except Exception as e:
        print(f"❌ Error saving index: {e}")


def load_index():
    """
    Load FAISS index and metadata from disk.
    
    This is called automatically when the module is imported to restore
    previous state across server restarts.
    """
    global document_index, chunk_id_mapping, document_chunks
    
    try:
        index_path = os.path.join(VECTOR_DB_PATH, "index.faiss")
        metadata_path = os.path.join(VECTOR_DB_PATH, "metadata.pkl")
        
        # Load FAISS index if available
        if os.path.exists(index_path) and FAISS_AVAILABLE:
            document_index = faiss.read_index(index_path)
            print(f"✅ Loaded FAISS index with {document_index.ntotal} vectors")
        
        # Load metadata if available
        if os.path.exists(metadata_path):
            with open(metadata_path, 'rb') as f:
                data = pickle.load(f)
                chunk_id_mapping = data["chunk_id_mapping"]
                document_chunks = data["document_chunks"]
            print(f"✅ Loaded metadata for {len(document_chunks)} chunks")
    
    except Exception as e:
        print(f"⚠️ Error loading index: {e}")


# ============================================================================
# Utility Functions
# ============================================================================

def get_collection_stats() -> Dict:
    """
    Get statistics about the vector store.
    
    Returns:
        Dictionary with vector store statistics
    """
    return {
        "total_chunks": len(document_chunks),
        "index_size": document_index.ntotal if document_index else 0,
        "storage_backend": "FAISS",
        "faiss_available": FAISS_AVAILABLE,
        "openai_available": OPENAI_AVAILABLE
    }


def format_context_from_chunks(chunks: List[Dict]) -> str:
    """
    Format retrieved chunks into context string for AI prompts.
    
    This creates a structured context string that can be included in
    AI prompts to provide relevant document sections.
    
    Args:
        chunks: List of chunks with text and metadata
        
    Returns:
        Formatted context string
    """
    if not chunks:
        return ""
    
    context_parts = []
    context_parts.append("=== RELEVANT DOCUMENT SECTIONS ===\n")
    
    for i, chunk in enumerate(chunks):
        metadata = chunk.get("metadata", {})
        filename = metadata.get("filename", "Unknown")
        chunk_index = metadata.get("chunk_index", 0)
        
        context_parts.append(f"\n[Source: {filename}, Section {chunk_index + 1}]")
        context_parts.append(chunk["text"])
        context_parts.append("")
    
    context_parts.append("\n=== END OF RELEVANT SECTIONS ===")
    
    return "\n".join(context_parts)


# ============================================================================
# Module Initialization
# ============================================================================

# Automatically load existing index when module is imported
load_index()
