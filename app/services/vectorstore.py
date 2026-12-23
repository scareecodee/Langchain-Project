from langchain_community.vectorstores import FAISS
from app.services.embeddings import get_embedding_model

_vectorstore = None

def build_vectorstore(chunks):
    global _vectorstore
    _vectorstore = FAISS.from_documents(chunks, get_embedding_model())
    return _vectorstore

def get_retriever():
    if _vectorstore is None:
        return None
    return _vectorstore.as_retriever(search_kwargs={"k": 2})