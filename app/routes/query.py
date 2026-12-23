import shutil
from pathlib import Path
from fastapi import APIRouter, UploadFile, File, HTTPException

from app.config import UPLOAD_DIR
from app.models import QueryRequest, QueryResponse, SourceDoc
from app.services.loader import load_pdf
from app.services.splitter import split_documents
from app.services.vectorstore import build_vectorstore, get_retriever
from app.services.chain import build_chain

query_router = APIRouter()

@query_router.post("/query", response_model=QueryResponse)
async def query_pdf(req: QueryRequest):
    retriever = get_retriever()
    if retriever is None:
        raise HTTPException(400, "No PDF uploaded yet")

    chain = build_chain(retriever)
    result = chain.invoke({"query": req.question})

    sources = [
        SourceDoc(page=doc.metadata.get("page", 0) + 1, content=doc.page_content[:300])
        for doc in result.get("source_documents", [])
    ]
    return QueryResponse(answer=result["result"], sources=sources)