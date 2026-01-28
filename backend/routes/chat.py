"""
Chat Routes - API endpoints for chat functionality

This module handles all chat-related operations including:
- Sending messages and receiving AI responses
- Managing conversation history
- Integrating document context for document-based Q&A

The routes interact with the AI service for response generation and the
document service for retrieving document context when needed.
"""

import uuid
from datetime import datetime
from typing import Optional, List

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from services.ai_service import generate_ai_response
from routes.documents import get_document_text, get_document_with_metadata

# Initialize FastAPI router for chat endpoints
router = APIRouter()

# In-memory storage for conversations
# NOTE: In production, replace with database (PostgreSQL, MongoDB, etc.)
conversations = {}


# ============================================================================
# Pydantic Models - Define request/response schemas
# ============================================================================

class Message(BaseModel):
    """Represents a single message in a conversation"""
    role: str  # "user" or "assistant"
    content: str  # Message text


class SendMessageRequest(BaseModel):
    """Schema for incoming chat message requests"""
    message: str  # User's message
    conversationId: Optional[str] = None  # Optional: continue existing conversation
    documentId: Optional[str] = None  # Optional: reference specific document
    documentIds: Optional[List[str]] = None  # Optional: reference multiple documents


class ChatMessage(BaseModel):
    """Schema for a complete chat exchange (user message + AI response)"""
    id: str  # Unique message identifier
    message: str  # User's message
    response: str  # AI's response
    createdAt: str  # ISO timestamp


class SendMessageResponse(BaseModel):
    """Schema for chat message response"""
    message: ChatMessage  # The message exchange
    conversationId: str  # ID for continuing the conversation


# ============================================================================
# API Endpoints
# ============================================================================

@router.post("/", response_model=SendMessageResponse)
async def send_message(request: SendMessageRequest):
    """
    Send a chat message and receive AI response.
    
    This endpoint:
    1. Validates the incoming message
    2. Retrieves or creates a conversation
    3. Optionally fetches document context if documentId is provided
    4. Generates an AI response using the AI service
    5. Updates conversation history
    6. Returns the message exchange
    
    Args:
        request: SendMessageRequest containing message and optional context
        
    Returns:
        SendMessageResponse with the AI's response and conversation ID
        
    Raises:
        HTTPException: If message is empty or processing fails
    """
    try:
        # Validate that message is not empty
        if not request.message or not request.message.strip():
            raise HTTPException(status_code=400, detail="Message is required")
        
        # Log request for debugging
        print(f"📨 Received chat request:")
        print(f"   Message: {request.message[:100]}...")
        print(f"   Document ID: {request.documentId}")
        
        # Generate or use existing conversation ID
        conversation_id = request.conversationId or str(uuid.uuid4())
        
        # Retrieve existing conversation history or create new list
        conversation_history = conversations.get(conversation_id, [])
        
        # Fetch document context with metadata if a document ID is provided
        document_data = None
        if request.documentId:
            print(f"📄 Fetching document: {request.documentId}")
            document_data = get_document_with_metadata(request.documentId)
            
            if document_data:
                print(f"✅ Retrieved document: {document_data['filename']}")
                print(f"   Size: {document_data['size_formatted']}")
                print(f"   Format: {document_data['format']}")
                print(f"   Text: {document_data['text_length']} characters")
            else:
                print(f"⚠️ Document not found: {request.documentId}")
        
        # Generate AI response using the AI service with document metadata
        ai_response = await generate_ai_response(
            message=request.message,
            conversation_history=conversation_history,
            document_data=document_data
        )
        
        # Create message object with unique ID and timestamp
        chat_message = ChatMessage(
            id=str(uuid.uuid4()),
            message=request.message,
            response=ai_response,
            createdAt=datetime.utcnow().isoformat()
        )
        
        # Update conversation history with user message and AI response
        conversation_history.append(Message(role="user", content=request.message))
        conversation_history.append(Message(role="assistant", content=ai_response))
        conversations[conversation_id] = conversation_history
        
        print(f"✅ Message processed successfully")
        
        return SendMessageResponse(
            message=chat_message,
            conversationId=conversation_id
        )
    
    except HTTPException:
        # Re-raise HTTP exceptions as-is
        raise
    except Exception as e:
        # Log unexpected errors and return 500 status
        print(f"❌ Error processing message: {e}")
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail="Failed to process message")


@router.get("/history/{conversation_id}")
async def get_conversation_history(conversation_id: str):
    """
    Retrieve conversation history for a specific conversation.
    
    This endpoint fetches all messages in a conversation and formats them
    as user-assistant message pairs.
    
    Args:
        conversation_id: Unique identifier for the conversation
        
    Returns:
        List of chat messages (user message + AI response pairs)
        
    Raises:
        HTTPException: If fetching history fails
    """
    try:
        # Retrieve conversation history (empty list if not found)
        history = conversations.get(conversation_id, [])
        
        # Transform history into chat message pairs
        messages = []
        for i in range(0, len(history), 2):
            if i + 1 < len(history):
                # Each pair consists of user message (even index) and AI response (odd index)
                messages.append({
                    "id": str(uuid.uuid4()),
                    "message": history[i].content,
                    "response": history[i + 1].content,
                    "createdAt": datetime.utcnow().isoformat()
                })
        
        return messages
    
    except Exception as e:
        print(f"❌ Error fetching conversation history: {e}")
        raise HTTPException(status_code=500, detail="Failed to fetch history")


@router.delete("/{conversation_id}")
async def clear_conversation(conversation_id: str):
    """
    Clear/delete a conversation and its history.
    
    This endpoint removes all messages associated with a conversation.
    
    Args:
        conversation_id: Unique identifier for the conversation to delete
        
    Returns:
        Success status
        
    Raises:
        HTTPException: If deletion fails
    """
    try:
        # Remove conversation if it exists (no error if it doesn't exist)
        if conversation_id in conversations:
            del conversations[conversation_id]
            print(f"🗑️ Deleted conversation: {conversation_id}")
        
        return {"success": True}
    
    except Exception as e:
        print(f"❌ Error deleting conversation: {e}")
        raise HTTPException(status_code=500, detail="Failed to clear conversation")
