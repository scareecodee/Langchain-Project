import shutil
from pathlib import Path
from fastapi import APIRouter, UploadFile, File, HTTPException

from app.config import UPLOAD_DIR
from app.models import QueryRequest, QueryResponse, SourceDoc
from app.services.loader import load_pdf
from app.services.splitter import split_documents
from app.services.vectorstore import build_vectorstore, get_retriever
from app.services.chain import build_chain

upload_router = APIRouter()

@upload_router.post("/upload")
async def upload_pdf(file: UploadFile = File(...)):
    if not file.filename.lower().endswith(".pdf"):
        raise HTTPException(400, "Only PDF files are supported")

    file_path = Path(UPLOAD_DIR) / "current.pdf"
    with open(file_path, "wb") as f:
        shutil.copyfileobj(file.file, f)

    documents = load_pdf(str(file_path))
    chunks = split_documents(documents)
    build_vectorstore(chunks)

    return {"filename": file.filename, "num_chunks": len(chunks)}