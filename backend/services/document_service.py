"""
Document Service - Handles text extraction from various document formats

This module provides text extraction functionality for multiple document types:
- Plain text files (.txt)
- PDF documents (.pdf)
- Word documents (.docx)
- Legacy Word documents (.doc)

The module gracefully handles missing dependencies and provides helpful
installation instructions when optional libraries are not available.
"""

import os


# ============================================================================
# Main Text Extraction Function
# ============================================================================

def extract_text_from_document(file_path: str, mimetype: str) -> str:
    """
    Extract text content from various document formats.
    
    This function routes to the appropriate extraction method based on file type.
    It handles missing dependencies gracefully and provides installation instructions.
    
    Supported formats:
    - TXT: Plain text (built-in support)
    - PDF: Requires PyPDF2 or pdfplumber
    - DOCX: Requires python-docx
    - DOC: Requires textract (with system dependencies)
    
    Args:
        file_path: Path to the document file
        mimetype: MIME type of the document (e.g., "application/pdf")
        
    Returns:
        Extracted text content as string
        
    Raises:
        Exception: If file reading fails
    """
    try:
        # Plain text files - built-in support
        if mimetype == "text/plain" or file_path.endswith(".txt"):
            return extract_text_from_txt(file_path)
        
        # PDF files
        if mimetype == "application/pdf" or file_path.endswith(".pdf"):
            return extract_text_from_pdf(file_path)
        
        # Word 2007+ documents (.docx)
        if (mimetype == "application/vnd.openxmlformats-officedocument.wordprocessingml.document" 
            or file_path.endswith(".docx")):
            return extract_text_from_docx(file_path)
        
        # Legacy Word documents (.doc)
        if mimetype == "application/msword" or file_path.endswith(".doc"):
            return extract_text_from_doc(file_path)
        
        # Unsupported format
        return f"[Unsupported format: {mimetype}]"
    
    except Exception as e:
        print(f"❌ Error extracting text from document: {e}")
        raise


# ============================================================================
# Format-Specific Extraction Functions
# ============================================================================

def extract_text_from_txt(file_path: str) -> str:
    """
    Extract text from plain text files.
    
    Args:
        file_path: Path to the .txt file
        
    Returns:
        Text content of the file
    """
    with open(file_path, 'r', encoding='utf-8', errors='ignore') as f:
        return f.read()


def extract_text_from_pdf(file_path: str) -> str:
    """
    Extract text from PDF files using PyPDF2.
    
    This function attempts to use PyPDF2 for PDF text extraction.
    If the library is not installed, it returns helpful installation instructions.
    
    For better PDF extraction quality, consider using pdfplumber instead:
    pip install pdfplumber
    
    Args:
        file_path: Path to the .pdf file
        
    Returns:
        Extracted text or installation instructions
    """
    try:
        import PyPDF2
        
        text = ""
        with open(file_path, 'rb') as f:
            pdf_reader = PyPDF2.PdfReader(f)
            
            # Extract text from each page
            for page in pdf_reader.pages:
                page_text = page.extract_text()
                if page_text:
                    text += page_text + "\n"
        
        return text if text.strip() else "[PDF contains no extractable text]"
    
    except ImportError:
        # PyPDF2 not installed - provide installation instructions
        filename = os.path.basename(file_path)
        return f"""[PDF Document: {filename}]

This is a PDF document. For full text extraction, please install PyPDF2:

```bash
pip install PyPDF2
```

Or for better PDF extraction quality:

```bash
pip install pdfplumber
```

Then restart the server to enable PDF text extraction."""


def extract_text_from_docx(file_path: str) -> str:
    """
    Extract text from Word 2007+ documents (.docx).
    
    This function uses python-docx to extract text from modern Word documents.
    If the library is not installed, it returns helpful installation instructions.
    
    Args:
        file_path: Path to the .docx file
        
    Returns:
        Extracted text or installation instructions
    """
    try:
        import docx
        
        # Open document and extract text from all paragraphs
        doc = docx.Document(file_path)
        text = ""
        
        for paragraph in doc.paragraphs:
            text += paragraph.text + "\n"
        
        return text if text.strip() else "[DOCX contains no extractable text]"
    
    except ImportError:
        # python-docx not installed - provide installation instructions
        filename = os.path.basename(file_path)
        return f"""[DOCX Document: {filename}]

This is a DOCX document. For full text extraction, please install python-docx:

```bash
pip install python-docx
```

Then restart the server to enable DOCX text extraction."""


def extract_text_from_doc(file_path: str) -> str:
    """
    Extract text from legacy Word documents (.doc).
    
    This function uses textract to extract text from older Word documents.
    Note: textract requires system-level dependencies and may be complex to set up.
    
    Args:
        file_path: Path to the .doc file
        
    Returns:
        Extracted text or installation instructions
    """
    try:
        import textract
        
        # Extract text using textract
        text = textract.process(file_path).decode('utf-8')
        return text if text.strip() else "[DOC contains no extractable text]"
    
    except ImportError:
        # textract not installed - provide installation instructions
        filename = os.path.basename(file_path)
        return f"""[DOC Document: {filename}]

This is a DOC document. For full text extraction, please install textract:

```bash
pip install textract
```

**Note:** textract requires additional system dependencies:

**Windows:**
- Install Visual C++ Build Tools
- May require additional packages

**Linux (Ubuntu/Debian):**
```bash
sudo apt-get install python-dev libxml2-dev libxslt1-dev antiword unrtf poppler-utils pstotext tesseract-ocr
```

**macOS:**
```bash
brew install libxml2 libxslt antiword unrtf poppler tesseract
```

Then restart the server to enable DOC text extraction."""


# ============================================================================
# Alternative PDF Extraction Methods
# ============================================================================

def extract_pdf_with_pdfplumber(file_path: str) -> str:
    """
    Extract text from PDF using pdfplumber (better for complex PDFs).
    
    pdfplumber provides better text extraction for PDFs with tables, columns,
    and complex layouts compared to PyPDF2.
    
    Installation:
    pip install pdfplumber
    
    Args:
        file_path: Path to the .pdf file
        
    Returns:
        Extracted text
        
    Raises:
        ImportError: If pdfplumber is not installed
    """
    try:
        import pdfplumber
        
        text = ""
        with pdfplumber.open(file_path) as pdf:
            for page in pdf.pages:
                page_text = page.extract_text()
                if page_text:
                    text += page_text + "\n"
        
        return text if text.strip() else "[PDF contains no extractable text]"
    
    except ImportError:
        raise ImportError("pdfplumber not installed. Run: pip install pdfplumber")
    except Exception as e:
        print(f"❌ Error extracting PDF with pdfplumber: {e}")
        raise


def extract_pdf_with_ocr(file_path: str) -> str:
    """
    Extract text from scanned PDFs using OCR (Optical Character Recognition).
    
    This function is useful for PDFs that are scanned images rather than text-based.
    It converts PDF pages to images and uses Tesseract OCR to extract text.
    
    Installation:
    pip install pdf2image pytesseract
    
    System requirements:
    - Tesseract OCR must be installed on the system
    - Poppler utilities (for pdf2image)
    
    Args:
        file_path: Path to the .pdf file
        
    Returns:
        Extracted text from OCR
        
    Raises:
        ImportError: If required libraries are not installed
    """
    try:
        from pdf2image import convert_from_path
        import pytesseract
        
        # Convert PDF pages to images
        images = convert_from_path(file_path)
        
        text = ""
        for i, image in enumerate(images):
            # Run OCR on each page image
            page_text = pytesseract.image_to_string(image)
            if page_text:
                text += f"--- Page {i + 1} ---\n{page_text}\n\n"
        
        return text if text.strip() else "[PDF contains no extractable text]"
    
    except ImportError:
        raise ImportError("OCR libraries not installed. Run: pip install pdf2image pytesseract")
    except Exception as e:
        print(f"❌ Error extracting PDF with OCR: {e}")
        raise


# ============================================================================
# Utility Functions
# ============================================================================

def get_supported_formats() -> dict:
    """
    Get information about supported document formats and their status.
    
    Returns:
        Dictionary with format information and availability status
    """
    formats = {
        "txt": {
            "name": "Plain Text",
            "extension": ".txt",
            "available": True,
            "library": "Built-in"
        },
        "pdf": {
            "name": "PDF",
            "extension": ".pdf",
            "available": False,
            "library": "PyPDF2"
        },
        "docx": {
            "name": "Word 2007+",
            "extension": ".docx",
            "available": False,
            "library": "python-docx"
        },
        "doc": {
            "name": "Word 97-2003",
            "extension": ".doc",
            "available": False,
            "library": "textract"
        }
    }
    
    # Check which libraries are installed
    try:
        import PyPDF2
        formats["pdf"]["available"] = True
    except ImportError:
        pass
    
    try:
        import docx
        formats["docx"]["available"] = True
    except ImportError:
        pass
    
    try:
        import textract
        formats["doc"]["available"] = True
    except ImportError:
        pass
    
    return formats


def validate_document_format(file_path: str) -> bool:
    """
    Validate if a document format is supported.
    
    Args:
        file_path: Path to the document
        
    Returns:
        True if format is supported, False otherwise
    """
    supported_extensions = {".txt", ".pdf", ".doc", ".docx"}
    file_extension = os.path.splitext(file_path)[1].lower()
    return file_extension in supported_extensions
