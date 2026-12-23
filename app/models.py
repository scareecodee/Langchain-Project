from pydantic import BaseModel

class QueryRequest(BaseModel):
    question: str

class SourceDoc(BaseModel):
    page: int
    content: str

class QueryResponse(BaseModel):
    answer: str
    sources: list[SourceDoc]