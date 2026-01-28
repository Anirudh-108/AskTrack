import axios from "axios"

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:3001/api"

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
})

export interface ChatMessage {
  id: string
  message: string
  response: string
  createdAt: string
}

export interface SendMessageRequest {
  message: string
  conversationId?: string
  documentId?: string
  documentIds?: string[]  // Support multiple documents
}

export interface SendMessageResponse {
  message: ChatMessage
  conversationId: string
}

export interface UploadedDocument {
  id: string
  filename: string
  size: number
  uploadedAt: string
  path: string
}

export interface UploadDocumentResponse {
  document: UploadedDocument
}

export const chatApi = {
  sendMessage: async (data: SendMessageRequest): Promise<SendMessageResponse> => {
    const response = await api.post<SendMessageResponse>("/chat", data)
    return response.data
  },
}

export const documentApi = {
  uploadDocument: async (file: File): Promise<UploadDocumentResponse> => {
    const formData = new FormData()
    formData.append("document", file)
    const response = await api.post<UploadDocumentResponse>("/documents/upload", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    })
    return response.data
  },
  
  getDocuments: async (): Promise<UploadedDocument[]> => {
    const response = await api.get<UploadedDocument[]>("/documents")
    return response.data
  },
  
  deleteDocument: async (documentId: string): Promise<void> => {
    await api.delete(`/documents/${documentId}`)
  },
  
  getDocument: async (documentId: string): Promise<UploadedDocument> => {
    const response = await api.get<UploadedDocument>(`/documents/${documentId}`)
    return response.data
  },
}
