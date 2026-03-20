from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import os
import shutil
from dotenv import load_dotenv
from langchain_community.document_loaders import PyPDFLoader
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_groq import ChatGroq
from langchain_community.vectorstores import Chroma
from langchain_community.embeddings import HuggingFaceEmbeddings
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.output_parsers import StrOutputParser
from langchain_core.runnables import RunnablePassthrough

load_dotenv()

app = FastAPI(title="DocuMind API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*", "http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

UPLOAD_DIR = "uploads"
CHROMA_DIR = "chroma_db"
os.makedirs(UPLOAD_DIR, exist_ok=True)

embeddings = HuggingFaceEmbeddings(
    model_name="all-MiniLM-L6-v2"
)

vectorstore = None
document_text = ""

class QuestionRequest(BaseModel):
    question: str

@app.get("/")
def root():
    return {"message": "DocuMind API is running"}

@app.post("/upload")
async def upload_document(file: UploadFile = File(...)):
    global vectorstore, document_text

    if not file.filename.endswith(".pdf"):
        raise HTTPException(
            status_code=400,
            detail="Only PDF files are supported"
        )

    file_path = os.path.join(UPLOAD_DIR, file.filename)
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    loader = PyPDFLoader(file_path)
    documents = loader.load()

    splitter = RecursiveCharacterTextSplitter(
        chunk_size=1000,
        chunk_overlap=200
    )
    chunks = splitter.split_documents(documents)

    vectorstore = Chroma.from_documents(
        documents=chunks,
        embedding=embeddings,
        persist_directory=CHROMA_DIR
    )

    document_text = "\n\n".join(doc.page_content for doc in documents)

    return {
        "message": "Document uploaded successfully",
        "filename": file.filename,
        "pages": len(documents),
        "chunks": len(chunks)
    }

@app.post("/ask")
def ask_question(request: QuestionRequest):
    global vectorstore

    if vectorstore is None:
        raise HTTPException(
            status_code=400,
            detail="No document uploaded yet. Please upload a PDF first."
        )

    try:
        llm = ChatGroq(
            model="llama-3.1-8b-instant",
            temperature=0,
            groq_api_key=os.getenv("GROQ_API_KEY")
        )

        retriever = vectorstore.as_retriever(
            search_kwargs={"k": 3}
        )

        prompt = ChatPromptTemplate.from_template("""
        Answer the question based only on the following context:
        {context}

        Question: {question}

        Provide a clear and concise answer.
        If the answer is not in the context, say "I cannot find this information in the document."
        """)

        def format_docs(docs):
            return "\n\n".join(doc.page_content for doc in docs)

        chain = (
            {"context": retriever | format_docs, "question": RunnablePassthrough()}
            | prompt
            | llm
            | StrOutputParser()
        )

        answer = chain.invoke(request.question)

        relevant_docs = retriever.invoke(request.question)
        sources = []
        for doc in relevant_docs:
            sources.append({
                "page": doc.metadata.get("page", "unknown"),
                "content": doc.page_content[:200]
            })

        return {
            "question": request.question,
            "answer": answer,
            "sources": sources
        }
    except Exception as e:
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Backend Error: {str(e)}")

@app.get("/summary")
def get_summary():
    global document_text

    if not document_text:
        raise HTTPException(
            status_code=400,
            detail="No document uploaded yet. Please upload a PDF first."
        )

    try:
        llm = ChatGroq(
            model="llama-3.1-8b-instant",
            temperature=0,
            groq_api_key=os.getenv("GROQ_API_KEY")
        )

        prompt = ChatPromptTemplate.from_template("""
        Provide a comprehensive summary of the following document.
        
        Document:
        {text}
        
        Summary:
        """)
        chain = prompt | llm | StrOutputParser()
        
        answer = chain.invoke({"text": document_text[:15000]})
        return {"summary": answer}
    except Exception as e:
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Backend Error: {str(e)}")

@app.get("/conclusion")
def get_conclusion():
    global document_text

    if not document_text:
        raise HTTPException(
            status_code=400,
            detail="No document uploaded yet. Please upload a PDF first."
        )

    try:
        llm = ChatGroq(
            model="llama-3.1-8b-instant",
            temperature=0,
            groq_api_key=os.getenv("GROQ_API_KEY")
        )

        prompt = ChatPromptTemplate.from_template("""
        Based on the following document, what is the main conclusion or the final takeaway?
        
        Document:
        {text}
        
        Conclusion:
        """)
        chain = prompt | llm | StrOutputParser()
        
        text_to_use = document_text[-15000:] if len(document_text) > 15000 else document_text
        answer = chain.invoke({"text": text_to_use})
        return {"conclusion": answer}
    except Exception as e:
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Backend Error: {str(e)}")

@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "document_loaded": vectorstore is not None
    }