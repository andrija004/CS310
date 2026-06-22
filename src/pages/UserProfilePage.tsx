import { useEffect, useState } from "react";
import { updateProfile } from "firebase/auth";
import { auth } from "../services/firebase";
import { api } from "../services/firebase_api";
import { useAuthStore } from "../stores/authStore";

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
    if (!user || !auth.currentUser) return;

    setSaving(true);
    try {
      await updateProfile(auth.currentUser, {
        displayName: name,
        photoURL: user.avatar || null,
      });

      const updated = {
        ...user,
        name,
        username,
      };

      await api.set(`users/${user.uid}`, updated);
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
