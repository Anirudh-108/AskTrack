"""
AI Service - Handles AI response generation

This module manages AI integration and response generation for the AskTrack backend.
It supports multiple AI providers:
- Azure OpenAI (priority if configured)
- OpenAI (fallback if Azure not configured)
- Demo mode (if no API keys are configured)

The service can generate responses with or without document context,
enabling both general chat and document-based Q&A.
"""

import os
from typing import List

from pydantic import BaseModel


# ============================================================================
# Pydantic Models
# ============================================================================

class Message(BaseModel):
    """Represents a single message in a conversation"""
    role: str  # "user" or "assistant"
    content: str  # Message text


# ============================================================================
# Main AI Response Generation
# ============================================================================

async def generate_ai_response(
    message: str,
    conversation_history: List[Message] = [],
    document_data: dict = None
) -> str:
    """
    Generate AI response based on message, conversation history, and optional document data.
    
    This function determines which AI provider to use based on environment variables:
    1. Azure OpenAI (if AZURE_OPENAI_API_KEY is set)
    2. OpenAI (if OPENAI_API_KEY is set)
    3. Demo mode (if no API keys configured)
    
    Args:
        message: User's message/question
        conversation_history: Previous messages in the conversation
        document_data: Optional dictionary with document metadata and content:
            - filename: Original filename
            - size_formatted: Human-readable file size
            - format: File format (PDF, TXT, etc.)
            - uploaded_at: Upload timestamp
            - text_content: Extracted text
            - text_length: Length of extracted text
        
    Returns:
        AI-generated response string
    """
    # Check for Azure OpenAI configuration (priority)
    azure_api_key = os.getenv("AZURE_OPENAI_API_KEY")
    if azure_api_key:
        return await generate_azure_openai_response(message, conversation_history, document_data)
    
    # Check for OpenAI configuration (fallback)
    openai_api_key = os.getenv("OPENAI_API_KEY")
    if openai_api_key:
        return await generate_openai_response(message, conversation_history, document_data)
    
    # No API keys configured - use demo mode
    return await generate_demo_response(message, document_data)


# ============================================================================
# Azure OpenAI Integration
# ============================================================================

async def generate_azure_openai_response(
    message: str,
    conversation_history: List[Message],
    document_data: dict = None
) -> str:
    """
    Generate response using Azure OpenAI API.
    
    Azure OpenAI provides enterprise-grade AI with data privacy and compliance features.
    This function constructs the appropriate system prompt based on whether document
    data is provided and sends the request to Azure OpenAI.
    
    Args:
        message: User's message/question
        conversation_history: Previous conversation messages
        document_data: Optional dictionary with document metadata and content
        
    Returns:
        AI-generated response string
    """
    try:
        from openai import AzureOpenAI
        
        # Initialize Azure OpenAI client with credentials from environment
        client = AzureOpenAI(
            api_key=os.getenv("AZURE_OPENAI_API_KEY"),
            api_version=os.getenv("AZURE_OPENAI_API_VERSION", "2024-12-01-preview"),
            azure_endpoint=os.getenv("AZURE_OPENAI_ENDPOINT")
        )
        
        # Build system prompt based on whether document data is provided
        if document_data:
            # Document-based Q&A mode: Include metadata and content in system prompt
            filename = document_data.get('filename', 'Unknown')
            file_format = document_data.get('format', 'Unknown')
            file_size = document_data.get('size_formatted', 'Unknown')
            uploaded_at = document_data.get('uploaded_at', 'Unknown')
            text_content = document_data.get('text_content', '')
            
            system_prompt = f"""You are AskTrack, a helpful AI assistant. The user has uploaded a document and is asking questions about it.

DOCUMENT INFORMATION:
- Filename: {filename}
- Format: {file_format}
- Size: {file_size}
- Uploaded: {uploaded_at}

DOCUMENT CONTENT:
{text_content}

INSTRUCTIONS:
- The user HAS uploaded a document called "{filename}" (details and content are provided above)
- Answer questions based on BOTH the document metadata and content
- When asked about the filename, format, size, or upload date, use the metadata provided
- When asked about content, use the document text provided
- Provide specific, detailed answers with quotes when helpful
- If information is not in the document, clearly state: "This information is not found in {filename}"
- You can reference the document by name: "According to {filename}, ..."
- For file-related questions (name, size, format, date), answer directly from the metadata"""
        else:
            # General chat mode: Standard assistant behavior
            system_prompt = "You are AskTrack, a helpful and knowledgeable AI assistant. Provide clear, accurate, and helpful responses to user questions."
        
        # Build message history for the API
        messages = [{"role": "system", "content": system_prompt}]
        
        # Add recent conversation history (last 10 messages to manage token usage)
        for msg in conversation_history[-10:]:
            messages.append({"role": msg.role, "content": msg.content})
        
        # Add current user message
        messages.append({"role": "user", "content": message})
        
        # Call Azure OpenAI API
        response = client.chat.completions.create(
            model=os.getenv("AZURE_OPENAI_DEPLOYMENT", "gpt-4.1"),
            messages=messages,
            temperature=0.7,  # Balance between creativity and consistency
            max_tokens=1000  # Limit response length
        )
        
        return response.choices[0].message.content
    
    except Exception as e:
        # Log error and return user-friendly message
        print(f"❌ Azure OpenAI API error: {e}")
        import traceback
        traceback.print_exc()
        return f"Sorry, I encountered an error with the Azure OpenAI service: {str(e)}. Please check your configuration and try again."


# ============================================================================
# OpenAI Integration
# ============================================================================

async def generate_openai_response(
    message: str,
    conversation_history: List[Message],
    document_data: dict = None
) -> str:
    """
    Generate response using OpenAI API.
    
    This function uses the standard OpenAI API (platform.openai.com) to generate
    responses. It's configured to use GPT-3.5-turbo by default for cost efficiency,
    but can be changed to GPT-4 for better quality.
    
    Args:
        message: User's message/question
        conversation_history: Previous conversation messages
        document_data: Optional dictionary with document metadata and content
        
    Returns:
        AI-generated response string
    """
    try:
        from openai import OpenAI
        
        # Initialize OpenAI client with API key from environment
        client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))
        
        # Build system prompt based on whether document data is provided
        if document_data:
            # Document-based Q&A mode: Include metadata and content (truncated if too long)
            filename = document_data.get('filename', 'Unknown')
            file_format = document_data.get('format', 'Unknown')
            file_size = document_data.get('size_formatted', 'Unknown')
            uploaded_at = document_data.get('uploaded_at', 'Unknown')
            text_content = document_data.get('text_content', '')
            
            system_prompt = f"""You are AskTrack, a helpful AI assistant. The user has uploaded a document.

DOCUMENT INFORMATION:
- Filename: {filename}
- Format: {file_format}
- Size: {file_size}
- Uploaded: {uploaded_at}

DOCUMENT CONTENT:
{text_content[:3000]}...

INSTRUCTIONS:
- Answer questions about BOTH document metadata and content
- When asked about filename, format, size, or date, use the metadata above
- For content questions, use the document text above
- Reference the document by name: "According to {filename}, ..."
- If information is not found, say: "This information is not in {filename}" """
        else:
            # General chat mode: Standard assistant behavior
            system_prompt = "You are AskTrack, a helpful and knowledgeable AI assistant. Provide clear, accurate, and helpful responses to user questions."
        
        # Build message history for the API
        messages = [{"role": "system", "content": system_prompt}]
        
        # Add recent conversation history (last 10 messages to manage token usage)
        for msg in conversation_history[-10:]:
            messages.append({"role": msg.role, "content": msg.content})
        
        # Add current user message
        messages.append({"role": "user", "content": message})
        
        # Call OpenAI API
        # NOTE: Change to "gpt-4" or "gpt-4-turbo" for better quality (higher cost)
        response = client.chat.completions.create(
            model="gpt-3.5-turbo",  # Fast and affordable
            messages=messages,
            temperature=0.7,  # Balance between creativity and consistency
            max_tokens=1000  # Limit response length
        )
        
        return response.choices[0].message.content
    
    except Exception as e:
        # Log error and return user-friendly message
        print(f"❌ OpenAI API error: {e}")
        import traceback
        traceback.print_exc()
        return f"Sorry, I encountered an error with the AI service: {str(e)}. Please check your API key and try again."


# ============================================================================
# Demo Mode (No API Key)
# ============================================================================

async def generate_demo_response(message: str, document_data: dict = None) -> str:
    """
    Generate demo responses when no AI API is configured.
    
    This function provides helpful responses in demo mode, guiding users
    on how to set up the AI integration. It can detect keywords and provide
    context-appropriate responses.
    
    Args:
        message: User's message/question
        document_data: Optional dictionary with document metadata and content
        
    Returns:
        Demo response string
    """
    import asyncio
    
    # Simulate processing delay for realistic feel
    await asyncio.sleep(1)
    
    # If document data is provided, use document-based demo response
    if document_data:
        return generate_document_demo_response(message, document_data)
    
    # General demo responses based on keywords
    lower_message = message.lower()
    
    # Greeting responses
    if "hello" in lower_message or "hi" in lower_message:
        return "Hello! I'm AskTrack, your AI assistant. How can I help you today?"
    
    # Help/capabilities query
    if "help" in lower_message or "what can you do" in lower_message:
        return """I'm AskTrack, and I can help you with various tasks:

**Core Features:**
- **Answer questions** about a wide range of topics
- **Analyze documents** - Upload PDF, TXT, DOC, or DOCX files
- **Provide information** and explanations
- **Help with problem-solving** and brainstorming
- **Assist with research** and learning
- **Offer suggestions** and recommendations

**Document Analysis:**
- Upload documents and ask questions about them
- Get summaries and key points
- Extract specific information
- Multi-format support (PDF, TXT, DOC, DOCX)

What would you like to know more about?"""
    
    # Features query
    if "features" in lower_message or "capabilities" in lower_message:
        return """Here are my key features:

**1. Natural Language Understanding**
   - I can understand context and nuance in your questions
   
**2. Document Analysis**
   - Upload and analyze documents (PDF, TXT, DOC, DOCX)
   - Ask questions about document content
   - Get intelligent summaries and insights
   
**3. Conversational Memory**
   - I remember our conversation history
   - Context-aware follow-up responses
   
**4. Multi-format Support**
   - Text extraction from various formats
   - Intelligent document processing
   
**5. Real-time Responses**
   - Fast, responsive interactions
   - Typing indicators and smooth UI

Feel free to ask me anything or upload a document to get started!"""
    
    # Getting started query
    if "started" in lower_message or "begin" in lower_message:
        return """Getting started with AskTrack is easy!

**For General Chat:**
1. Type your question in the input box below
2. Press Enter or click send
3. I'll respond to your questions

**For Document Analysis:**
1. Click the sidebar (if closed)
2. Go to the "Docs" tab
3. Click "Upload Document"
4. Select your file (PDF, TXT, DOC, or DOCX)
5. Click on the uploaded document
6. Ask questions about its content

**Tips for Best Results:**
- Be specific with your questions
- Provide context when needed
- Use Shift + Enter for multi-line messages
- Upload text-based documents for best results

What would you like to do first?"""
    
    # Default demo response with setup instructions
    return f"""Thank you for your message! I understand you're asking about: "{message}"

**Current Mode:** Demo Mode

While I'm running in demo mode, in a production environment I would be powered by advanced AI models like GPT-4 or Claude to provide intelligent, contextual responses to your questions.

**To Enable Full AI Capabilities:**
1. Add your API key to the `.env` file:
   ```
   OPENAI_API_KEY=your_api_key_here
   ```
2. Restart the backend server
3. I'll use advanced AI to provide intelligent answers

**What I Can Do Now:**
- Answer basic questions
- Analyze uploaded documents
- Provide information about AskTrack
- Help you get started

**Try These:**
- Upload a document and ask questions about it
- Ask "What are your features?"
- Ask "How do I get started?"

Is there anything else you'd like to know about AskTrack?"""


def generate_document_demo_response(message: str, document_data: dict) -> str:
    """
    Generate demo response for document-based queries.
    
    This function provides document-aware demo responses, showing document
    metadata and content previews, plus guiding users on AI setup.
    
    Args:
        message: User's message/question
        document_data: Dictionary with document metadata and content
        
    Returns:
        Document-based demo response string
    """
    lower_message = message.lower()
    
    # Extract document information
    filename = document_data.get('filename', 'Unknown')
    file_format = document_data.get('format', 'Unknown')
    file_size = document_data.get('size_formatted', 'Unknown')
    uploaded_at = document_data.get('uploaded_at', 'Unknown')
    text_content = document_data.get('text_content', '')
    
    # Create document preview (first 500 characters)
    doc_preview = text_content[:500] + "..." if len(text_content) > 500 else text_content
    word_count = len(text_content.split())
    
    # Check for file metadata questions first
    if any(keyword in lower_message for keyword in ["name", "filename", "called", "title"]):
        return f"""**Document Name:** {filename}

**File Information:**
- Format: {file_format}
- Size: {file_size}
- Uploaded: {uploaded_at}
- Word count: {word_count}

This document is currently loaded and ready for analysis. With AI enabled, I can answer detailed questions about its content!"""
    
    # Summary request
    if "summary" in lower_message or "summarize" in lower_message:
        return f"""**Document Summary for "{filename}"**

{doc_preview}

**Document Information:**
- Filename: {filename}
- Format: {file_format}
- Size: {file_size}
- Words: {word_count}
- Uploaded: {uploaded_at}

**Note:** In production mode with AI enabled, I would provide an intelligent summary of the entire document using advanced language models that understand context, extract key points, and present information clearly.

**For Intelligent Summaries:**
- Configure OpenAI or Azure OpenAI API
- System will analyze full document
- Extract main themes and key points
- Provide structured summaries"""
    
    # Key points request
    if "key points" in lower_message or "main points" in lower_message:
        return f"""**Key Points from "{filename}"**

**Content Overview:**
{doc_preview}

**Document Information:**
- Filename: {filename}
- Format: {file_format}
- Size: {file_size}
- Words: {word_count}
- Uploaded: {uploaded_at}

**Note:** In production mode, I would:
✓ Extract actual key points intelligently
✓ Identify main themes and arguments
✓ Highlight important information
✓ Provide structured bullet points

**Enable AI for intelligent extraction:**
1. Set up OpenAI or Azure OpenAI API key
2. System will automatically analyze documents
3. Get intelligent insights and key points

What specific information are you looking for in this document?"""
    
    # Default document-based response
    return f"""I'm analyzing your question about **"{filename}"**: **"{message}"**

**Document Information:**
- Filename: {filename}
- Format: {file_format}
- Size: {file_size}
- Uploaded: {uploaded_at}
- Words: {word_count}

**Content Preview:**
{doc_preview}

**Current Capabilities (Demo Mode):**
- Document upload and storage ✓
- Text extraction ✓
- Document metadata retrieval ✓
- File information queries ✓

**Production Features (with AI API):**
- Semantic search across document
- Intelligent Q&A with citations
- Context-aware responses
- Multi-document analysis
- Summary generation
- Key point extraction

**To enable these features:**
```bash
# Add to .env file
OPENAI_API_KEY=your_key_here
```

Then I can provide intelligent, context-aware answers based on deep understanding of your documents!

Would you like to ask something specific about the document content?"""
