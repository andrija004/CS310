import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuthStore } from "../stores/authStore";
import { useEventsStore } from "../stores/eventsStore";

const CreateEventPage = () => {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { createEvent } = useEventsStore();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [movieTitle, setMovieTitle] = useState("");
  const [genre, setGenre] = useState("Komedija");
  const [eventDate, setEventDate] = useState("");
  const [eventTime, setEventTime] = useState("");
  const [location, setLocation] = useState("");
  const [maxGuests, setMaxGuests] = useState(5);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setSubmitting(true);
    try {
      const id = await createEvent({
        hostId: user.uid,
        title,
        description,
        movieTitle,
        genre,
        eventDate,
        eventTime,
        location,
        maxGuests: Number(maxGuests),
        imageUrl: "",
        participants: [],
      });

      navigate(`/vecer/${id}`);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="page">
      <h1>Kreiraj filmsku vece</h1>
      <p className="page-subtitle">Popuni podatke i objavi novu filmsku vece.</p>

      <form onSubmit={handleSubmit} className="form-card form-grid">
        <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Naziv dogadjaja" required />
        <textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Opis veceri" required />
        <input value={movieTitle} onChange={(e) => setMovieTitle(e.target.value)} placeholder="Naziv filma" required />

        <select value={genre} onChange={(e) => setGenre(e.target.value)}>
          <option value="Akcija">Akcija</option>
          <option value="Komedija">Komedija</option>
          <option value="Drama">Drama</option>
          <option value="Horor">Horor</option>
          <option value="Naucna fantastika">Naucna fantastika</option>
          <option value="Animirani">Animirani</option>
        </select>

        <input type="date" value={eventDate} onChange={(e) => setEventDate(e.target.value)} required />
        <input type="time" value={eventTime} onChange={(e) => setEventTime(e.target.value)} required />
        <input value={location} onChange={(e) => setLocation(e.target.value)} placeholder="Lokacija" required />
        <input
          type="number"
          min={1}
          max={30}
          value={maxGuests}
          onChange={(e) => setMaxGuests(Number(e.target.value))}
          required
        />
        <p className="field-help">Upload slike je trenutno iskljucen.</p>

        <button type="submit" disabled={submitting}>
          {submitting ? "Kreiranje..." : "Kreiraj vece"}
        </button>
      </form>
    </section>
  );
};

export default CreateEventPage;
