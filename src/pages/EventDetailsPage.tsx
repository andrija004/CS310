import { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { useEventsStore } from "../stores/eventsStore";
import { useAuthStore } from "../stores/authStore";
import { api } from "../services/firebase_api";

type EventItem = {
  id?: string;
  title: string;
  movieTitle: string;
  genre: string;
  eventDate: string;
  eventTime: string;
  location: string;
  description: string;
  maxGuests: number;
  hostId: string;
  participants?: Array<{ uid: string; name?: string; email?: string; joinedAt?: number }>;
};

const TITLE_POSTERS: Record<string, string> = {
  "the hangover": "https://image.tmdb.org/t/p/w780/uluhlXubGu1VxU63X9VHCLWDAYP.jpg",
  "avengers: endgame": "https://image.tmdb.org/t/p/w780/or06FN3Dka5tukK1e9sl16pB3iy.jpg",
  "the conjuring": "https://image.tmdb.org/t/p/w780/wVYREutTvI2tmxr6ujrHT704wGF.jpg",
  interstellar: "https://image.tmdb.org/t/p/w780/gEU2QniE6E77NI6lCU6MxlNBvIx.jpg",
  inception: "https://image.tmdb.org/t/p/w780/9gk7adHYeDvHkCSEqAvQNLV5Uge.jpg",
  joker: "https://image.tmdb.org/t/p/w780/udDclJoHjfjb8Ekgsd4FDteOkCU.jpg",
};

const GENRE_POSTERS: Record<string, string> = {
  akcija: "https://image.tmdb.org/t/p/w780/9gk7adHYeDvHkCSEqAvQNLV5Uge.jpg",
  komedija: "https://image.tmdb.org/t/p/w780/uluhlXubGu1VxU63X9VHCLWDAYP.jpg",
  drama: "https://image.tmdb.org/t/p/w780/udDclJoHjfjb8Ekgsd4FDteOkCU.jpg",
  horor: "https://image.tmdb.org/t/p/w780/wVYREutTvI2tmxr6ujrHT704wGF.jpg",
  "naucna fantastika": "https://image.tmdb.org/t/p/w780/gEU2QniE6E77NI6lCU6MxlNBvIx.jpg",
  animirani: "https://image.tmdb.org/t/p/w780/q719jXXEzOoYaps6babgKnONONX.jpg",
};

const FALLBACK_POSTER =
  "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=1200&q=80";

const getPosterUrl = (event: EventItem) => {
  const titleKey = event.movieTitle.trim().toLowerCase();
  const genreKey = event.genre.trim().toLowerCase();

  return TITLE_POSTERS[titleKey] || GENRE_POSTERS[genreKey] || FALLBACK_POSTER;
};

const EventDetailsPage = () => {
  const { id } = useParams();
  const { user } = useAuthStore();
  const { selectedEvent, fetchEventById, updateEvent, loading } = useEventsStore();
  const [joining, setJoining] = useState(false);

  useEffect(() => {
    if (id) void fetchEventById(id);
  }, [id, fetchEventById]);

  const participants = useMemo(() => selectedEvent?.participants ?? [], [selectedEvent]);
  const isParticipant = useMemo(
    () => !!user && participants.some((p) => p.uid === user.uid),
    [participants, user]
  );
  const seatsLeft = useMemo(
    () => (selectedEvent ? selectedEvent.maxGuests - participants.length : 0),
    [selectedEvent, participants.length]
  );

  const posterUrl = useMemo(
    () => (selectedEvent ? getPosterUrl(selectedEvent as EventItem) : FALLBACK_POSTER),
    [selectedEvent]
  );

  const handleJoin = async () => {
    if (!selectedEvent || !id || !user || isParticipant || seatsLeft <= 0) return;
    setJoining(true);
    try {
      const updatedParticipants = [
        ...participants,
        {
          uid: user.uid,
          name: user.name,
          email: user.email,
          joinedAt: Date.now(),
        },
      ];
      await updateEvent(id, { participants: updatedParticipants });
      await fetchEventById(id);
    } catch (error: any) {
      alert(error?.message || "Greska pri prijavi na dogadjaj.");
    } finally {
      setJoining(false);
    }
  };

  const handleLeave = async () => {
    if (!selectedEvent || !id || !user || !isParticipant) return;
    setJoining(true);
    try {
      const updatedParticipants = participants.filter((p) => p.uid !== user.uid);
      await updateEvent(id, { participants: updatedParticipants });
      await fetchEventById(id);
    } catch (error: any) {
      alert(error?.message || "Greska pri odjavi sa dogadjaja.");
    } finally {
      setJoining(false);
    }
  };

  const handleDelete = async () => {
    if (!selectedEvent || !id || !user) return;
    if (selectedEvent.hostId !== user.uid) return;
    const confirmed = window.confirm("Da li sigurno zelis da obrises ovu filmsku vece?");
    if (!confirmed) return;

    await api.remove(`events/${id}`);
    window.location.href = "/moje-veceri";
  };

  if (loading || !selectedEvent) return <p className="empty-state">Ucitavanje detalja...</p>;

  return (
    <section className="page">
      <div
        className="detail-banner"
        style={{
          backgroundImage: `linear-gradient(100deg, rgba(10,11,16,0.92) 0%, rgba(10,11,16,0.75) 45%, rgba(10,11,16,0.3) 100%), url(${posterUrl})`,
        }}
      >
        <span className="detail-badge">{selectedEvent.genre}</span>
        <h1>{selectedEvent.title}</h1>
        <p className="page-subtitle">{selectedEvent.description}</p>

        <p className="meta-line">
          <strong>Film:</strong> {selectedEvent.movieTitle}
        </p>
        <p className="meta-line">
          <strong>Termin:</strong> {selectedEvent.eventDate} u {selectedEvent.eventTime}
        </p>
        <p className="meta-line">
          <strong>Lokacija:</strong> {selectedEvent.location}
        </p>
        <p className="meta-line">
          <strong>Mesta:</strong> {participants.length}/{selectedEvent.maxGuests} (slobodno: {Math.max(seatsLeft, 0)})
        </p>

        <div className="action-row">
          {user && selectedEvent.hostId !== user.uid && !isParticipant && seatsLeft > 0 && (
            <button onClick={handleJoin} disabled={joining}>
              {joining ? "Prijavljivanje..." : "Prijavi me"}
            </button>
          )}

          {user && isParticipant && (
            <button className="ghost-btn" onClick={handleLeave} disabled={joining}>
              {joining ? "Obrada..." : "Odustani"}
            </button>
          )}

          {user && selectedEvent.hostId === user.uid && (
            <button onClick={handleDelete}>Obrisi dogadjaj</button>
          )}
        </div>
      </div>

      <div className="list-card">
        <h3 style={{ marginTop: 0 }}>Ucesnici</h3>
        {participants.length === 0 ? (
          <p className="empty-state">Jos nema prijavljenih ucesnika.</p>
        ) : (
          <ul>
            {participants.map((p) => (
              <li key={p.uid}>{p.name || p.email || p.uid}</li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
};

export default EventDetailsPage;
