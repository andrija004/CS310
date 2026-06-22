import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuthStore } from "../stores/authStore";

const RegisterPage = () => {
  const navigate = useNavigate();
  const { register } = useAuthStore();

  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await register(name, username, email, password);
      navigate("/prijava");
    } catch (error: any) {
      setError(error?.message || "Registracija nije uspela.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="page auth-wrap">
      <div className="auth-shell">
        <aside className="auth-side">
          <h2>Napravi nalog</h2>
          <p>Kreiraj profil i pokreni svoje cinematic druzenje uz filmove i prijatelje.</p>
        </aside>

        <div className="auth-card">
          <h1 style={{ marginTop: 0, marginBottom: 12 }}>Registracija</h1>

          <form onSubmit={handleRegister} className="form-grid">
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Ime i prezime" required />
            <input value={username} onChange={(e) => setUsername(e.target.value)} placeholder="Korisnicko ime" />
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" required />
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Sifra (min 6 karaktera)"
              minLength={6}
              required
            />

            {error && <p className="error-text">{error}</p>}

            <button type="submit" disabled={loading}>
              {loading ? "Registracija..." : "Registruj se"}
            </button>
          </form>

          <div className="auth-links">
            <p>
              Vec imas nalog? <Link to="/prijava">Prijavi se</Link>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default RegisterPage;
