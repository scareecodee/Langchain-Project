from langchain_groq import ChatGroq
from langchain_core.prompts import PromptTemplate
from langchain_classic.chains import RetrievalQA
from app.config import GROQ_API_KEY

PROMPT = PromptTemplate(
    input_variables=["context", "question"],
    template="""You are a helpful assistant answering questions about the provided document.
Use ONLY the following retrieved context to answer the question.
If the answer is not in the context, say clearly: "I couldn't find that information in the document."
Do not make up or infer information that is not present in the context.
When possible, cite the page number shown in the context.

Context:
{context}

Question: {question}

Answer:
Answer in plain text only. Do not use Markdown, tables, bold, or bullet symbols.
Use short paragraphs
"""

)

def get_llm():
    return ChatGroq(
        model="openai/gpt-oss-120b",
        temperature=0,
        api_key=GROQ_API_KEY,
    )

def build_chain(retriever):
    return RetrievalQA.from_chain_type(
        llm=get_llm(),
        retriever=retriever,
        chain_type="stuff",
        chain_type_kwargs={"prompt": PROMPT},
        return_source_documents=True,
    )