import { useState } from "react";

const API_URL = "http://127.0.0.1:8000";

export default function AuthPage({ onAuthSuccess }) {
  const [mode, setMode] = useState("login"); // "login" or "register"
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setMessage(null);
    setLoading(true);

    try {
      if (mode === "register") {
        const res = await fetch(`${API_URL}/auth/register`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: email.trim(), password }),
        });
        const data = await res.json();
        if (!res.ok) {
          setMessage({ text: data.detail || "Registration failed", type: "error" });
          return;
        }
        setMessage({ text: "Account created! You can now sign in.", type: "success" });
        setMode("login");
      } else {
        const formData = new URLSearchParams();
        formData.append("username", email.trim());
        formData.append("password", password);

        const res = await fetch(`${API_URL}/auth/login`, {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          body: formData,
        });
        const data = await res.json();
        if (!res.ok) {
          setMessage({ text: data.detail || "Invalid email or password", type: "error" });
          return;
        }

        localStorage.setItem("access_token", data.access_token);
        onAuthSuccess(data.access_token);
      }
    } catch {
      setMessage({ text: "Cannot connect to backend. Is Uvicorn running?", type: "error" });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <h1 style={styles.title}>PetVax</h1>
        <p style={styles.subtitle}>Pet health, made simpler</p>

        <div style={styles.tabs}>
          <button
            type="button"
            onClick={() => { setMode("login"); setMessage(null); }}
            style={{ ...styles.tab, ...(mode === "login" ? styles.activeTab : {}) }}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => { setMode("register"); setMessage(null); }}
            style={{ ...styles.tab, ...(mode === "register" ? styles.activeTab : {}) }}
          >
            Register
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <label style={styles.label}>Email</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            required
            style={styles.input}
          />

          <label style={styles.label}>Password</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            required
            style={styles.input}
          />

          <button type="submit" disabled={loading} style={styles.submitBtn}>
            {loading ? "Please wait..." : mode === "login" ? "Sign In" : "Create Account"}
          </button>
        </form>

        {message && (
          <div
            style={{
              ...styles.message,
              ...(message.type === "error" ? styles.error : styles.success),
            }}
          >
            {message.text}
          </div>
        )}
      </div>
    </div>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background: "#f7f8f5",
    fontFamily: "'DM Sans', sans-serif",
  },
  card: {
    background: "#fff",
    width: "100%",
    maxWidth: "380px",
    padding: "2rem",
    borderRadius: "12px",
    boxShadow: "0 4px 20px rgba(0, 0, 0, 0.08)",
  },
  title: { fontSize: "1.5rem", margin: 0, color: "#0f766e", fontFamily: "'Manrope', sans-serif" },
  subtitle: { fontSize: "0.9rem", color: "#6b7280", margin: "0.25rem 0 1.5rem" },
  tabs: { display: "flex", gap: "0.5rem", marginBottom: "1.25rem" },
  tab: {
    flex: 1,
    padding: "0.55rem",
    border: "1px solid #d1d5db",
    background: "#f9fafb",
    borderRadius: "8px",
    cursor: "pointer",
    fontWeight: 600,
    color: "#4b5563",
  },
  activeTab: { background: "#0f766e", color: "#fff", borderColor: "#0f766e" },
  label: { display: "block", fontSize: "0.85rem", fontWeight: 600, marginBottom: "0.35rem" },
  input: {
    width: "100%",
    padding: "0.65rem 0.75rem",
    marginBottom: "1rem",
    border: "1px solid #d1d5db",
    borderRadius: "8px",
    fontSize: "0.95rem",
    boxSizing: "border-box",
  },
  submitBtn: {
    width: "100%",
    padding: "0.7rem",
    background: "#0f766e",
    color: "#fff",
    border: "none",
    borderRadius: "8px",
    fontSize: "1rem",
    fontWeight: 600,
    cursor: "pointer",
  },
  message: { marginTop: "1rem", fontSize: "0.875rem", padding: "0.6rem", borderRadius: "6px" },
  error: { background: "#fee2e2", color: "#991b1b" },
  success: { background: "#d1fae5", color: "#065f46" },
};