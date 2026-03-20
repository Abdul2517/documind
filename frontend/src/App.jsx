import { useState } from "react";
const API_URL = "/api";
export default function App() {
  const [file, setFile] = useState(null);
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [sources, setSources] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [asking, setAsking] = useState(false);
  const [uploaded, setUploaded] = useState(false);
  const [uploadedName, setUploadedName] = useState("");
  const [error, setError] = useState("");
  const [summary, setSummary] = useState("");
  const [conclusion, setConclusion] = useState("");
  const [loadingSummary, setLoadingSummary] = useState(false);
  const [loadingConclusion, setLoadingConclusion] = useState(false);

  const handleUpload = async () => {
    if (!file) return;
    setUploading(true);
    setError("");
    const formData = new FormData();
    formData.append("file", file);
    try {
      const res = await fetch(`${API_URL}/upload`, {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (res.ok) {
        setUploaded(true);
        setUploadedName(file.name);
      } else {
        setError(data.detail || "Upload failed");
      }
    } catch (err) {
      setError("Could not connect to server");
    }
    setUploading(false);
  };

  const handleSummary = async () => {
    setLoadingSummary(true);
    setError("");
    setSummary("");
    try {
      const res = await fetch(`${API_URL}/summary`);
      const data = await res.json();
      if (res.ok) {
        setSummary(data.summary);
      } else {
        setError(data.detail || "Something went wrong");
      }
    } catch (err) {
      setError("Could not connect to server");
    }
    setLoadingSummary(false);
  };

  const handleConclusion = async () => {
    setLoadingConclusion(true);
    setError("");
    setConclusion("");
    try {
      const res = await fetch(`${API_URL}/conclusion`);
      const data = await res.json();
      if (res.ok) {
        setConclusion(data.conclusion);
      } else {
        setError(data.detail || "Something went wrong");
      }
    } catch (err) {
      setError("Could not connect to server");
    }
    setLoadingConclusion(false);
  };

  const handleAsk = async () => {
    if (!question.trim()) return;
    setAsking(true);
    setError("");
    setAnswer("");
    setSources([]);
    try {
      const res = await fetch(`${API_URL}/ask`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question }),
      });
      const data = await res.json();
      if (res.ok) {
        setAnswer(data.answer);
        setSources(data.sources);
      } else {
        setError(data.detail || "Something went wrong");
      }
    } catch (err) {
      setError("Could not connect to server");
    }
    setAsking(false);
  };

  return (
    <div style={{
      minHeight: "100vh",
      background: "linear-gradient(135deg, #0f0c29, #302b63, #24243e)",
      fontFamily: "'Segoe UI', sans-serif",
      color: "white",
      padding: "40px 20px"
    }}>
      <div style={{ maxWidth: "800px", margin: "0 auto" }}>

        <div style={{ textAlign: "center", marginBottom: "40px" }}>
          <h1 style={{
            fontSize: "48px",
            fontWeight: "800",
            background: "linear-gradient(90deg, #a78bfa, #60a5fa)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            marginBottom: "8px"
          }}>
            DocuMind
          </h1>
          <p style={{ color: "#a0aec0", fontSize: "18px" }}>
            Upload any PDF and ask questions — AI answers instantly
          </p>
        </div>

        <div style={{
          background: "rgba(255,255,255,0.05)",
          borderRadius: "16px",
          padding: "30px",
          marginBottom: "24px",
          border: "1px solid rgba(255,255,255,0.1)"
        }}>
          <h2 style={{ marginBottom: "16px", fontSize: "20px" }}>
            Upload Document
          </h2>
          <div style={{ display: "flex", gap: "12px", alignItems: "center", flexWrap: "wrap" }}>
            <input
              type="file"
              accept=".pdf"
              onChange={(e) => setFile(e.target.files[0])}
              style={{
                background: "rgba(255,255,255,0.1)",
                border: "1px solid rgba(255,255,255,0.2)",
                borderRadius: "8px",
                padding: "10px",
                color: "white",
                flex: 1
              }}
            />
            <button
              onClick={handleUpload}
              disabled={!file || uploading}
              style={{
                background: uploading ? "#4a5568" : "linear-gradient(90deg, #a78bfa, #60a5fa)",
                border: "none",
                borderRadius: "8px",
                padding: "12px 24px",
                color: "white",
                fontWeight: "700",
                cursor: uploading ? "not-allowed" : "pointer",
                fontSize: "16px"
              }}
            >
              {uploading ? "Uploading..." : "Upload"}
            </button>
          </div>
          {uploaded && (
            <div style={{
              marginTop: "12px",
              padding: "10px 16px",
              background: "rgba(72, 187, 120, 0.2)",
              borderRadius: "8px",
              color: "#68d391",
              fontSize: "14px"
            }}>
              Document uploaded successfully: {uploadedName}
            </div>
          )}
        </div>

        {uploaded && (
          <div style={{
            background: "rgba(255,255,255,0.05)",
            borderRadius: "16px",
            padding: "30px",
            marginBottom: "24px",
            border: "1px solid rgba(255,255,255,0.1)",
            display: "flex",
            gap: "16px",
            flexWrap: "wrap"
          }}>
            <button
              onClick={handleSummary}
              disabled={loadingSummary || !uploaded}
              style={{
                flex: 1,
                background: loadingSummary ? "#4a5568" : "linear-gradient(90deg, #4ade80, #3b82f6)",
                border: "none",
                borderRadius: "8px",
                padding: "12px 24px",
                color: "white",
                fontWeight: "700",
                cursor: loadingSummary ? "not-allowed" : "pointer",
                fontSize: "16px"
              }}
            >
              {loadingSummary ? "Summarizing..." : "Generate Summary"}
            </button>
            <button
              onClick={handleConclusion}
              disabled={loadingConclusion || !uploaded}
              style={{
                flex: 1,
                background: loadingConclusion ? "#4a5568" : "linear-gradient(90deg, #f59e0b, #ef4444)",
                border: "none",
                borderRadius: "8px",
                padding: "12px 24px",
                color: "white",
                fontWeight: "700",
                cursor: loadingConclusion ? "not-allowed" : "pointer",
                fontSize: "16px"
              }}
            >
              {loadingConclusion ? "Analyzing..." : "Get Conclusion"}
            </button>
          </div>
        )}

        {summary && (
          <div style={{
            background: "rgba(255,255,255,0.05)",
            borderRadius: "16px",
            padding: "30px",
            marginBottom: "24px",
            border: "1px solid rgba(74, 222, 128, 0.3)"
          }}>
            <h2 style={{ marginBottom: "16px", fontSize: "20px", color: "#4ade80" }}>
              Document Summary
            </h2>
            <p style={{ lineHeight: "1.8", fontSize: "16px", color: "#e2e8f0", whiteSpace: "pre-wrap" }}>
              {summary}
            </p>
          </div>
        )}

        {conclusion && (
          <div style={{
            background: "rgba(255,255,255,0.05)",
            borderRadius: "16px",
            padding: "30px",
            marginBottom: "24px",
            border: "1px solid rgba(245, 158, 11, 0.3)"
          }}>
            <h2 style={{ marginBottom: "16px", fontSize: "20px", color: "#f59e0b" }}>
              Main Conclusion
            </h2>
            <p style={{ lineHeight: "1.8", fontSize: "16px", color: "#e2e8f0", whiteSpace: "pre-wrap" }}>
              {conclusion}
            </p>
          </div>
        )}

        <div style={{
          background: "rgba(255,255,255,0.05)",
          borderRadius: "16px",
          padding: "30px",
          marginBottom: "24px",
          border: "1px solid rgba(255,255,255,0.1)"
        }}>
          <h2 style={{ marginBottom: "16px", fontSize: "20px" }}>
            Ask a Question
          </h2>
          <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
            <input
              type="text"
              placeholder="What is this document about?"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleAsk()}
              style={{
                flex: 1,
                background: "rgba(255,255,255,0.1)",
                border: "1px solid rgba(255,255,255,0.2)",
                borderRadius: "8px",
                padding: "12px 16px",
                color: "white",
                fontSize: "16px",
                outline: "none"
              }}
            />
            <button
              onClick={handleAsk}
              disabled={!question.trim() || asking || !uploaded}
              style={{
                background: asking ? "#4a5568" : "linear-gradient(90deg, #f093fb, #f5576c)",
                border: "none",
                borderRadius: "8px",
                padding: "12px 24px",
                color: "white",
                fontWeight: "700",
                cursor: asking ? "not-allowed" : "pointer",
                fontSize: "16px"
              }}
            >
              {asking ? "Thinking..." : "Ask AI"}
            </button>
          </div>
        </div>

        {error && (
          <div style={{
            padding: "16px",
            background: "rgba(245, 87, 108, 0.2)",
            borderRadius: "12px",
            color: "#fc8181",
            marginBottom: "24px"
          }}>
            {error}
          </div>
        )}

        {answer && (
          <div style={{
            background: "rgba(255,255,255,0.05)",
            borderRadius: "16px",
            padding: "30px",
            marginBottom: "24px",
            border: "1px solid rgba(167, 139, 250, 0.3)"
          }}>
            <h2 style={{ marginBottom: "16px", fontSize: "20px", color: "#a78bfa" }}>
              AI Answer
            </h2>
            <p style={{ lineHeight: "1.8", fontSize: "16px", color: "#e2e8f0" }}>
              {answer}
            </p>

            {sources.length > 0 && (
              <div style={{ marginTop: "24px" }}>
                <h3 style={{ fontSize: "14px", color: "#718096", marginBottom: "12px" }}>
                  Sources from document:
                </h3>
                {sources.map((source, index) => (
                  <div key={index} style={{
                    background: "rgba(255,255,255,0.05)",
                    borderRadius: "8px",
                    padding: "12px",
                    marginBottom: "8px",
                    fontSize: "13px",
                    color: "#a0aec0"
                  }}>
                    <span style={{ color: "#60a5fa" }}>Page {source.page + 1}:</span> {source.content}...
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

      </div>
    </div>
  );
}