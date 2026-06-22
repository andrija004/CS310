import { Link } from "react-router-dom";
import { useMemo } from "react";
import { useEventsStore } from "../../stores/eventsStore";
import { useFiltersStore } from "../../stores/filtersStore";

type EventItem = {
  id?: string;
  title: string;
  movieTitle: string;
  genre: string;
  eventDate: string;
  eventTime: string;
  maxGuests: number;
  participants?: Array<{ uid: string }>;
};

const TITLE_POSTERS: Record<string, string> = {
  "the hangover": "https://image.tmdb.org/t/p/w500/uluhlXubGu1VxU63X9VHCLWDAYP.jpg",
  "avengers: endgame": "https://image.tmdb.org/t/p/w500/or06FN3Dka5tukK1e9sl16pB3iy.jpg",
  "the conjuring": "https://image.tmdb.org/t/p/w500/wVYREutTvI2tmxr6ujrHT704wGF.jpg",
  interstellar: "https://image.tmdb.org/t/p/w500/gEU2QniE6E77NI6lCU6MxlNBvIx.jpg",
  inception: "https://image.tmdb.org/t/p/w500/9gk7adHYeDvHkCSEqAvQNLV5Uge.jpg",
  joker: "https://image.tmdb.org/t/p/w500/udDclJoHjfjb8Ekgsd4FDteOkCU.jpg",
};

const GENRE_POSTERS: Record<string, string> = {
  akcija: "https://image.tmdb.org/t/p/w500/9gk7adHYeDvHkCSEqAvQNLV5Uge.jpg",
  komedija: "https://image.tmdb.org/t/p/w500/uluhlXubGu1VxU63X9VHCLWDAYP.jpg",
  drama: "https://image.tmdb.org/t/p/w500/udDclJoHjfjb8Ekgsd4FDteOkCU.jpg",
  horor: "https://image.tmdb.org/t/p/w500/wVYREutTvI2tmxr6ujrHT704wGF.jpg",
  "naucna fantastika": "https://image.tmdb.org/t/p/w500/gEU2QniE6E77NI6lCU6MxlNBvIx.jpg",
  animirani: "https://image.tmdb.org/t/p/w500/q719jXXEzOoYaps6babgKnONONX.jpg",
};

const FALLBACK_POSTER =
  "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=600&q=80";

const getPosterUrl = (event: EventItem) => {
  const titleKey = event.movieTitle.trim().toLowerCase();
  const genreKey = event.genre.trim().toLowerCase();

  return TITLE_POSTERS[titleKey] || GENRE_POSTERS[genreKey] || FALLBACK_POSTER;
};

const UpcomingEvents = () => {
  const { events, loading } = useEventsStore();
  const { filters } = useFiltersStore();

  const filteredEvents = useMemo(() => {
    return events.filter((event) => {
      const matchesSearch =
        filters.search.trim() === "" ||
        event.movieTitle.toLowerCase().includes(filters.search.toLowerCase()) ||
        event.title.toLowerCase().includes(filters.search.toLowerCase());

      const matchesGenre = filters.genre === "" || event.genre === filters.genre;
      const matchesDateFrom = filters.dateFrom === "" || event.eventDate >= filters.dateFrom;
      const matchesDateTo = filters.dateTo === "" || event.eventDate <= filters.dateTo;

      const seatsLeft = event.maxGuests - (event.participants?.length ?? 0);
      const matchesAvailable = !filters.onlyAvailable || seatsLeft > 0;

      return matchesSearch && matchesGenre && matchesDateFrom && matchesDateTo && matchesAvailable;
    });
  }, [events, filters]);

  if (loading) return <p className="empty-state">Ucitavanje veceri...</p>;
  if (filteredEvents.length === 0) return <p className="empty-state">Trenutno nema veceri po izabranim filterima.</p>;

  return (
    <div className="events-grid">
      {filteredEvents.map((event) => {
        const participantsCount = event.participants?.length ?? 0;
        const seatsLeft = event.maxGuests - participantsCount;
        const posterUrl = getPosterUrl(event as EventItem);

        return (
          <article key={event.id} className="event-card">
            <div className="event-top">
              <div className="poster">
                <img
                  src={posterUrl}
                  alt={event.movieTitle}
                  className="poster-image"
                  loading="lazy"
                  onError={(e) => {
                    (e.currentTarget as HTMLImageElement).src = FALLBACK_POSTER;
                  }}
                />
                <div className="poster-overlay">{event.genre}</div>
              </div>

              <div>
                <h3>{event.title}</h3>
                <p className="meta-line">
                  <strong>Film:</strong> {event.movieTitle}
                </p>
                <p className="meta-line">
                  <strong>Zanr:</strong> {event.genre}
                </p>
                <p className="meta-line">
                  <strong>Termin:</strong> {event.eventDate} u {event.eventTime}
                </p>

                <div className="event-foot">
                  <span className="seat-pill">Slobodna mesta: {Math.max(seatsLeft, 0)}</span>
                  <Link to={`/vecer/${event.id}`} className="details-btn">
                    Detalji
                  </Link>
                </div>
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
};

export default UpcomingEvents;
