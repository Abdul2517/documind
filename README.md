# 🧠 DocuMind

**DocuMind** is an AI-powered PDF assistant. Upload any PDF and instantly get:
- 💬 **Q&A** — Ask any question about the document
- 📝 **Summary** — Get a comprehensive summary of the document
- 🔍 **Conclusion** — Extract the main conclusion or final takeaway

Built with **FastAPI**, **LangChain**, **Groq (LLaMA 3)**, **ChromaDB**, and **React (Vite)**.

---

## 🚀 Getting Started

### Prerequisites
- Python 3.10+
- Node.js 18+
- A free [Groq API Key](https://console.groq.com/)

---

### 🔧 Backend Setup

```bash
cd backend

# Create and activate virtual environment
python -m venv venv
.\venv\Scripts\Activate   # Windows
# source venv/bin/activate  # macOS/Linux

# Install dependencies
pip install fastapi uvicorn python-dotenv langchain langchain-community langchain-groq langchain-text-splitters chromadb pypdf sentence-transformers

# Create your .env file
echo GROQ_API_KEY=your_api_key_here > .env

# Run the backend
python -m uvicorn main:app --reload
```

Backend will be available at: `http://127.0.0.1:8000`

---

### 🎨 Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Run the frontend
npm run dev
```

Frontend will be available at: `http://localhost:5173`

---

## 🗂️ Project Structure

```
documind/
├── backend/
│   ├── main.py          # FastAPI app
│   └── .env             # Your API keys (not committed)
├── frontend/
│   └── src/
│       └── App.jsx      # React UI
├── .gitignore
└── README.md
```

---

## 🔑 Environment Variables

Create a `.env` file inside the `backend/` directory:

```
GROQ_API_KEY=your_groq_api_key_here
```

---

## 🛠️ Tech Stack

| Layer     | Technology                  |
|-----------|-----------------------------|
| Frontend  | React + Vite                |
| Backend   | FastAPI + Python            |
| AI Model  | LLaMA 3 via Groq            |
| Embeddings| HuggingFace (MiniLM-L6-v2)  |
| Vector DB | ChromaDB                    |
| PDF Parse | LangChain PyPDFLoader       |

---

## 📄 License

MIT License
