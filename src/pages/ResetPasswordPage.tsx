import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { api } from "../services/api";

const ResetPasswordPage = () => {
  const { token } = useParams();
  const navigate = useNavigate();

  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await api.post(`/auth/reset-password/${token}`, { password });
      navigate("/prijava");
    } catch (err: any) {
      setError(err?.message || "Link za reset sifre je nevazeci ili je istekao.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="page auth-wrap">
      <div className="auth-shell">
        <aside className="auth-side">
          <h2>Nova sifra</h2>
          <p>Unesi novu sifru za svoj nalog.</p>
        </aside>

        <div className="auth-card">
          <h1 style={{ marginTop: 0, marginBottom: 12 }}>Nova sifra</h1>

          <form onSubmit={handleSubmit} className="form-grid">
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Nova sifra (min 6 karaktera)"
              minLength={6}
              required
            />

            {error && <p className="error-text">{error}</p>}

            <button type="submit" disabled={loading}>
              {loading ? "Cuvanje..." : "Sacuvaj novu sifru"}
            </button>
          </form>

          <div className="auth-links">
            <p>
              <Link to="/prijava">Nazad na prijavu</Link>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ResetPasswordPage;
