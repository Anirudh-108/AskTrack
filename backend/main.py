"""
AskTrack Backend - Main Application Entry Point

This module initializes and configures the FastAPI application for the AskTrack backend.
It sets up middleware, static file serving, and routes for the API.

Key responsibilities:
- Initialize FastAPI application with metadata
- Configure CORS middleware for cross-origin requests
- Set up static file serving for uploaded documents
- Register API routers for chat and document endpoints
- Provide health check and root endpoints
"""

import os
from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from routes import chat, documents

# Load environment variables from .env file
load_dotenv()

# Initialize FastAPI application with metadata for auto-generated documentation
app = FastAPI(
    title="AskTrack API",
    description="AI-powered chatbot with document analysis capabilities",
    version="1.0.0",
    docs_url="/docs",  # Swagger UI documentation
    redoc_url="/redoc"  # ReDoc documentation
)

# Configure CORS (Cross-Origin Resource Sharing) middleware
# This allows the frontend to make requests to the backend from a different origin
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # WARNING: In production, replace with specific frontend URL
    allow_credentials=True,
    allow_methods=["*"],  # Allow all HTTP methods (GET, POST, DELETE, etc.)
    allow_headers=["*"],  # Allow all headers
)

# Ensure the uploads directory exists for storing uploaded documents
UPLOAD_DIR = "uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)

# Mount the uploads directory as a static file endpoint
# This allows uploaded files to be accessed via URL (e.g., /uploads/filename.pdf)
app.mount("/uploads", StaticFiles(directory=UPLOAD_DIR), name="uploads")

# Register API routers with their respective prefixes and tags
app.include_router(chat.router, prefix="/api/chat", tags=["Chat"])
app.include_router(documents.router, prefix="/api/documents", tags=["Documents"])


@app.get("/api/health")
async def health_check():
    """
    Health check endpoint to verify the API is running.
    
    Returns:
        dict: Status message indicating the API is operational
    """
    return {
        "status": "ok",
        "message": "AskTrack API is running"
    }


@app.get("/")
async def root():
    """
    Root endpoint providing basic API information.
    
    Returns:
        dict: API name, version, and link to documentation
    """
    return {
        "message": "AskTrack API",
        "version": "1.0.0",
        "docs": "/docs",
        "redoc": "/redoc"
    }


# Main entry point when running the script directly
if __name__ == "__main__":
    import uvicorn
    
    # Get port from environment variable, default to 3001
    port = int(os.getenv("PORT", 3001))
    
    # Run the application with Uvicorn ASGI server
    uvicorn.run(
        "main:app",
        host="0.0.0.0",  # Listen on all network interfaces
        port=port,
        reload=True  # Enable auto-reload for development (disable in production)
    )
