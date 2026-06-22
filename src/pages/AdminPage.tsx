import { useEffect, useState } from "react";
import { api } from "../services/api";
import { useAuthStore } from "../stores/authStore";
import type { IFilmNightEvent, IUser } from "../types";

type EditForm = Pick<IFilmNightEvent, "title" | "eventDate" | "eventTime" | "location" | "maxGuests">;

const AdminPage = () => {
  const { user: currentUser } = useAuthStore();
  const [users, setUsers] = useState<IUser[]>([]);
  const [events, setEvents] = useState<IFilmNightEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<EditForm | null>(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const [usersData, eventsData] = await Promise.all([
        api.get<IUser[]>("/admin/users"),
        api.get<IFilmNightEvent[]>("/admin/events"),
      ]);
      setUsers(usersData);
      setEvents(eventsData);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadData();
  }, []);

  const handleToggleRole = async (targetUser: IUser) => {
    const newRole = targetUser.role === "admin" ? "user" : "admin";
    await api.put(`/admin/users/${targetUser.uid}/role`, { role: newRole });
    await loadData();
  };

  const handleDeleteUser = async (targetUser: IUser) => {
    if (targetUser.uid === currentUser?.uid) return;
    const confirmed = window.confirm(`Obrisati korisnika ${targetUser.email}?`);
    if (!confirmed) return;
    await api.delete(`/admin/users/${targetUser.uid}`);
    await loadData();
  };

  const startEdit = (event: IFilmNightEvent) => {
    setEditingId(event.id);
    setEditForm({
      title: event.title,
      eventDate: event.eventDate,
      eventTime: event.eventTime,
      location: event.location,
      maxGuests: event.maxGuests,
    });
  };

  const handleSaveEdit = async (id: string) => {
    if (!editForm) return;
    await api.put(`/events/${id}`, editForm);
    setEditingId(null);
    setEditForm(null);
    await loadData();
  };

  const handleDeleteEvent = async (event: IFilmNightEvent) => {
    const confirmed = window.confirm(`Obrisati dogadjaj "${event.title}"?`);
    if (!confirmed) return;
    await api.delete(`/events/${event.id}`);
    await loadData();
  };

  if (loading) return <p className="empty-state">Ucitavanje admin panela...</p>;

  return (
    <section className="page">
      <h1>Administratorski panel</h1>
      <p className="page-subtitle">Upravljanje svim korisnicima i filmskim vecerima u sistemu.</p>

      <div className="list-card">
        <h3 style={{ marginTop: 0 }}>Korisnici ({users.length})</h3>
        <table className="admin-table">
          <thead>
            <tr>
              <th>Email</th>
              <th>Ime</th>
              <th>Rola</th>
              <th>Akcije</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.uid}>
                <td>{u.email}</td>
                <td>{u.name || "-"}</td>
                <td>{u.role}</td>
                <td>
                  <button className="ghost-btn" onClick={() => handleToggleRole(u)}>
                    {u.role === "admin" ? "Oduzmi admin" : "Postavi za admina"}
                  </button>{" "}
                  <button className="ghost-btn" disabled={u.uid === currentUser?.uid} onClick={() => handleDeleteUser(u)}>
                    Obrisi
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="list-card">
        <h3 style={{ marginTop: 0 }}>Filmske veceri ({events.length})</h3>
        <table className="admin-table">
          <thead>
            <tr>
              <th>Naziv</th>
              <th>Termin</th>
              <th>Lokacija</th>
              <th>Mesta</th>
              <th>Akcije</th>
            </tr>
          </thead>
          <tbody>
            {events.map((event) => (
              <tr key={event.id}>
                {editingId === event.id && editForm ? (
                  <>
                    <td>
                      <input
                        value={editForm.title}
                        onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
                      />
                    </td>
                    <td>
                      <input
                        type="date"
                        value={editForm.eventDate}
                        onChange={(e) => setEditForm({ ...editForm, eventDate: e.target.value })}
                      />
                      <input
                        type="time"
                        value={editForm.eventTime}
                        onChange={(e) => setEditForm({ ...editForm, eventTime: e.target.value })}
                      />
                    </td>
                    <td>
                      <input
                        value={editForm.location}
                        onChange={(e) => setEditForm({ ...editForm, location: e.target.value })}
                      />
                    </td>
                    <td>
                      <input
                        type="number"
                        min={1}
                        value={editForm.maxGuests}
                        onChange={(e) => setEditForm({ ...editForm, maxGuests: Number(e.target.value) })}
                      />
                    </td>
                    <td>
                      <button onClick={() => handleSaveEdit(event.id)}>Sacuvaj</button>{" "}
                      <button className="ghost-btn" onClick={() => setEditingId(null)}>
                        Otkazi
                      </button>
                    </td>
                  </>
                ) : (
                  <>
                    <td>{event.title}</td>
                    <td>
                      {event.eventDate} {event.eventTime}
                    </td>
                    <td>{event.location}</td>
                    <td>
                      {(event.participants?.length ?? 0)}/{event.maxGuests}
                    </td>
                    <td>
                      <button className="ghost-btn" onClick={() => startEdit(event)}>
                        Uredi
                      </button>{" "}
                      <button className="ghost-btn" onClick={() => handleDeleteEvent(event)}>
                        Obrisi
                      </button>
                    </td>
                  </>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
};

export default AdminPage;
