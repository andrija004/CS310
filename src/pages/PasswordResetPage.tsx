import { useState } from "react";
import { api } from "../services/api";

const PasswordResetPage = () => {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage("");
    setError("");
    setLoading(true);

    try {
      await api.post("/auth/forgot-password", { email });
      setMessage("Ako nalog postoji, link za reset sifre je generisan i ispisan u konzoli servera (razvojno okruzenje).");
    } catch {
      setError("Neuspesan zahtev za reset sifre.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="page auth-wrap">
      <div className="auth-shell">
        <aside className="auth-side">
          <h2>Reset lozinke</h2>
          <p>Unesi email i dobices link za promenu sifre na registrovanu adresu.</p>
        </aside>

        <div className="auth-card">
          <h1 style={{ marginTop: 0, marginBottom: 12 }}>Reset sifre</h1>

          <form onSubmit={handleReset} className="form-grid">
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Unesi email" required />

            {message && <p className="ok-text">{message}</p>}
            {error && <p className="error-text">{error}</p>}

            <button type="submit" disabled={loading}>
              {loading ? "Slanje..." : "Posalji reset link"}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
};

export default PasswordResetPage;
