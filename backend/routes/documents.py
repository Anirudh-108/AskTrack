"""
Document Routes - API endpoints for document management

This module handles all document-related operations including:
- Uploading documents (PDF, TXT, DOC, DOCX)
- Retrieving document information
- Listing all documents
- Deleting documents

Documents are stored in the filesystem, and their metadata is kept in memory.
Text content is extracted using the document_service module.
"""

import os
import uuid
from datetime import datetime
from typing import Optional

from fastapi import APIRouter, UploadFile, File, HTTPException
from pydantic import BaseModel

from services.document_service import extract_text_from_document

# Initialize FastAPI router for document endpoints
router = APIRouter()

# In-memory storage for document metadata
# NOTE: In production, replace with database (PostgreSQL, MongoDB, etc.)
documents_store = {}

# Configuration constants
UPLOAD_DIR = "uploads"
ALLOWED_EXTENSIONS = {".pdf", ".txt", ".doc", ".docx"}
MAX_FILE_SIZE = 10 * 1024 * 1024  # 10MB maximum file size


# ============================================================================
# Pydantic Models - Define request/response schemas
# ============================================================================

class DocumentInfo(BaseModel):
    """Schema for document information"""
    id: str  # Unique document identifier
    filename: str  # Original filename
    size: int  # File size in bytes
    uploadedAt: str  # ISO timestamp of upload
    path: str  # File path on server


class UploadDocumentResponse(BaseModel):
    """Schema for document upload response"""
    document: DocumentInfo


# ============================================================================
# API Endpoints
# ============================================================================

@router.post("/upload", response_model=UploadDocumentResponse)
async def upload_document(document: UploadFile = File(...)):
    """
    Upload a document and extract its text content.
    
    This endpoint:
    1. Validates the file type and size
    2. Saves the file to the uploads directory with a unique filename
    3. Extracts text content from the document
    4. Stores document metadata in memory
    
    Args:
        document: Uploaded file from multipart/form-data request
        
    Returns:
        UploadDocumentResponse with document metadata
        
    Raises:
        HTTPException: If file validation fails or upload processing fails
    """
    try:
        # Validate that a file was provided
        if not document.filename:
            raise HTTPException(status_code=400, detail="No file uploaded")
        
        # Validate file extension
        file_extension = os.path.splitext(document.filename)[1].lower()
        if file_extension not in ALLOWED_EXTENSIONS:
            raise HTTPException(
                status_code=400,
                detail=f"Invalid file type. Allowed: {', '.join(ALLOWED_EXTENSIONS)}"
            )
        
        # Read file content and validate size
        file_content = await document.read()
        if len(file_content) > MAX_FILE_SIZE:
            raise HTTPException(
                status_code=400,
                detail=f"File too large. Maximum size: {MAX_FILE_SIZE / (1024*1024)}MB"
            )
        
        # Generate unique filename to avoid conflicts
        document_id = str(uuid.uuid4())
        unique_filename = f"{document_id}{file_extension}"
        file_path = os.path.join(UPLOAD_DIR, unique_filename)
        
        # Save file to disk
        with open(file_path, "wb") as f:
            f.write(file_content)
        
        # Extract text content from the document
        extracted_text = ""
        try:
            extracted_text = extract_text_from_document(file_path, document.content_type)
        except Exception as e:
            print(f"⚠️ Error extracting text: {e}")
            # Continue even if text extraction fails
        
        # Store document metadata
        doc_metadata = {
            "id": document_id,
            "filename": document.filename,
            "path": file_path,
            "size": len(file_content),
            "mimetype": document.content_type,
            "uploadedAt": datetime.utcnow().isoformat(),
            "extractedText": extracted_text
        }
        
        documents_store[document_id] = doc_metadata
        
        # Log successful upload
        print(f"✅ Document uploaded successfully:")
        print(f"   ID: {document_id}")
        print(f"   Filename: {document.filename}")
        print(f"   Size: {len(file_content)} bytes")
        print(f"   Extracted text: {len(extracted_text)} characters")
        print(f"   Total documents: {len(documents_store)}")
        
        return UploadDocumentResponse(
            document=DocumentInfo(
                id=document_id,
                filename=document.filename,
                size=len(file_content),
                uploadedAt=doc_metadata["uploadedAt"],
                path=file_path
            )
        )
    
    except HTTPException:
        # Re-raise HTTP exceptions as-is
        raise
    except Exception as e:
        # Log unexpected errors and return 500 status
        print(f"❌ Error uploading document: {e}")
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail="Failed to upload document")


@router.get("/")
async def get_documents():
    """
    Retrieve a list of all uploaded documents.
    
    Returns:
        List of document metadata (without extracted text)
        
    Raises:
        HTTPException: If retrieval fails
    """
    try:
        # Format all documents for response (exclude extracted text for efficiency)
        all_documents = [
            {
                "id": doc["id"],
                "filename": doc["filename"],
                "size": doc["size"],
                "uploadedAt": doc["uploadedAt"],
                "path": doc["path"]
            }
            for doc in documents_store.values()
        ]
        
        return all_documents
    
    except Exception as e:
        print(f"❌ Error fetching documents: {e}")
        raise HTTPException(status_code=500, detail="Failed to fetch documents")


@router.get("/{document_id}")
async def get_document(document_id: str):
    """
    Retrieve information about a specific document.
    
    Args:
        document_id: Unique identifier for the document
        
    Returns:
        Document metadata (without extracted text)
        
    Raises:
        HTTPException: If document not found or retrieval fails
    """
    try:
        # Find document in store
        document = documents_store.get(document_id)
        
        if not document:
            raise HTTPException(status_code=404, detail="Document not found")
        
        # Return document metadata (exclude extracted text)
        return {
            "id": document["id"],
            "filename": document["filename"],
            "size": document["size"],
            "uploadedAt": document["uploadedAt"],
            "path": document["path"]
        }
    
    except HTTPException:
        # Re-raise HTTP exceptions as-is
        raise
    except Exception as e:
        print(f"❌ Error fetching document: {e}")
        raise HTTPException(status_code=500, detail="Failed to fetch document")


@router.delete("/{document_id}")
async def delete_document(document_id: str):
    """
    Delete a document from storage.
    
    This endpoint:
    1. Removes the document file from the filesystem
    2. Removes document metadata from memory
    
    Args:
        document_id: Unique identifier for the document to delete
        
    Returns:
        Success status
        
    Raises:
        HTTPException: If document not found or deletion fails
    """
    try:
        # Find document in store
        document = documents_store.get(document_id)
        
        if not document:
            raise HTTPException(status_code=404, detail="Document not found")
        
        # Delete file from filesystem
        if os.path.exists(document["path"]):
            os.remove(document["path"])
            print(f"🗑️ Deleted file: {document['path']}")
        
        # Remove document metadata from store
        del documents_store[document_id]
        print(f"✅ Document deleted: {document_id}")
        
        return {"success": True}
    
    except HTTPException:
        # Re-raise HTTP exceptions as-is
        raise
    except Exception as e:
        print(f"❌ Error deleting document: {e}")
        raise HTTPException(status_code=500, detail="Failed to delete document")


# ============================================================================
# Helper Functions - For internal use by other modules
# ============================================================================

def get_document_text(document_id: str) -> Optional[str]:
    """
    Retrieve extracted text content from a document.
    
    This is an internal helper function used by other modules (e.g., chat routes)
    to access document content for context in AI responses.
    
    Args:
        document_id: Unique identifier for the document
        
    Returns:
        Extracted text content, or None if document not found
    """
    print(f"🔍 Fetching document text for: {document_id}")
    print(f"📚 Available documents: {list(documents_store.keys())}")
    
    # Find document in store
    document = documents_store.get(document_id)
    
    if document:
        text = document.get("extractedText", "")
        print(f"✅ Found document: {document.get('filename')}")
        print(f"📄 Text length: {len(text)} characters")
        
        if text:
            print(f"📝 Preview: {text[:100]}...")
        
        return text
    else:
        print(f"❌ Document not found: {document_id}")
        return None


def get_document_with_metadata(document_id: str) -> Optional[dict]:
    """
    Retrieve document with both metadata and text content.
    
    This helper function provides complete document information including
    filename, size, upload date, and extracted text content.
    
    Args:
        document_id: Unique identifier for the document
        
    Returns:
        Dictionary with document metadata and content, or None if not found
    """
    print(f"🔍 Fetching document with metadata: {document_id}")
    
    # Find document in store
    document = documents_store.get(document_id)
    
    if document:
        print(f"✅ Found document: {document.get('filename')}")
        
        # Calculate file size in human-readable format
        size_bytes = document.get("size", 0)
        size_mb = size_bytes / (1024 * 1024)
        size_formatted = f"{size_mb:.2f} MB" if size_mb >= 1 else f"{size_bytes / 1024:.2f} KB"
        
        # Get file extension
        filename = document.get("filename", "")
        file_extension = os.path.splitext(filename)[1].upper().replace(".", "")
        
        return {
            "id": document.get("id"),
            "filename": filename,
            "size": size_bytes,
            "size_formatted": size_formatted,
            "format": file_extension or "Unknown",
            "uploaded_at": document.get("uploadedAt"),
            "mimetype": document.get("mimetype"),
            "text_content": document.get("extractedText", ""),
            "text_length": len(document.get("extractedText", ""))
        }
    else:
        print(f"❌ Document not found: {document_id}")
        return None
