import { useEffect, useState } from "react";
import { api } from "../services/api";
import { useAuthStore } from "../stores/authStore";
import type { IUser } from "../types";

const UserProfilePage = () => {
  const { user, setUser } = useAuthStore();
  const [name, setName] = useState(user?.name ?? "");
  const [username, setUsername] = useState(user?.username ?? "");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setName(user?.name ?? "");
    setUsername(user?.username ?? "");
  }, [user]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setSaving(true);
    try {
      const updated = await api.put<IUser>("/users/me", { name, username });
      setUser(updated);

      alert("Profil je sacuvan.");
    } finally {
      setSaving(false);
    }
  };

  if (!user) return <p className="empty-state">Niste prijavljeni.</p>;

  return (
    <section className="page">
      <h1>Moj profil</h1>

      <form onSubmit={handleSave} className="form-card form-grid">
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Ime i prezime" />
        <input value={username} onChange={(e) => setUsername(e.target.value)} placeholder="Korisnicko ime" />

        <button type="submit" disabled={saving}>
          {saving ? "Cuvanje..." : "Sacuvaj profil"}
        </button>
      </form>
    </section>
  );
};

export default UserProfilePage;
