import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "../services/firebase";
import { useAuthStore } from "../stores/authStore";
import { api } from "../services/firebase_api";
import type { IUser } from "../types";

const LoginPage = () => {
  const navigate = useNavigate();
  const { setUser, setToken } = useAuthStore();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const result = await signInWithEmailAndPassword(auth, email, password);
      const token = await result.user.getIdToken();

      const profile = await api.get<IUser>(`users/${result.user.uid}`);

      const userData: IUser = {
        uid: result.user.uid,
        email: result.user.email ?? undefined,
        name: profile?.name ?? result.user.displayName ?? undefined,
        username: profile?.username ?? result.user.email?.split("@")[0],
        avatar: profile?.avatar ?? result.user.photoURL ?? undefined,
      };

      setUser(userData);
      setToken(token);
      navigate("/");
    } catch {
      setError("Neuspesna prijava. Proveri email i sifru.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="page auth-wrap">
      <div className="auth-shell">
        <aside className="auth-side">
          <h2>Dobrodosao nazad</h2>
          <p>Prijavi se i nastavi planiranje filmskih veceri, gostiju i rezervacija mesta.</p>
        </aside>

        <div className="auth-card">
          <h1 style={{ marginTop: 0, marginBottom: 12 }}>Prijava</h1>

          <form onSubmit={handleLogin} className="form-grid">
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" required />
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Sifra" required />

            {error && <p className="error-text">{error}</p>}

            <button type="submit" disabled={loading}>
              {loading ? "Prijava..." : "Prijavi se"}
            </button>
          </form>

          <div className="auth-links">
            <p>
              Nemas nalog? <Link to="/registracija">Registruj se</Link>
            </p>
            <p>
              Zaboravljena sifra? <Link to="/reset-sifre">Resetuj sifru</Link>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default LoginPage;
