import { useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import { useEventsStore } from "../stores/eventsStore";
import { useAuthStore } from "../stores/authStore";

const MyEventsPage = () => {
  const { user } = useAuthStore();
  const { events, fetchAllEvents, loading } = useEventsStore();

  useEffect(() => {
    void fetchAllEvents();
  }, [fetchAllEvents]);

  const myHostedEvents = useMemo(() => {
    if (!user) return [];
    return events.filter((event) => event.hostId === user.uid);
  }, [events, user]);

  const myJoinedEvents = useMemo(() => {
    if (!user) return [];
    return events.filter((event) => (event.participants ?? []).some((p) => p.uid === user.uid));
  }, [events, user]);

  if (loading) return <p className="empty-state">Ucitavanje...</p>;

  return (
    <section className="page">
      <h1>Moje filmske veceri</h1>

      <div className="grid-2">
        <article className="surface">
          <h2 style={{ marginTop: 0 }}>Organizujem</h2>
          {myHostedEvents.length === 0 ? (
            <p className="empty-state">Nemas kreiranih veceri.</p>
          ) : (
            <ul>
              {myHostedEvents.map((event) => (
                <li key={event.id}>
                  <Link to={`/vecer/${event.id}`}>{event.title}</Link> - {event.eventDate} {event.eventTime}
                </li>
              ))}
            </ul>
          )}
        </article>

        <article className="surface">
          <h2 style={{ marginTop: 0 }}>Prijavljen/a sam</h2>
          {myJoinedEvents.length === 0 ? (
            <p className="empty-state">Nisi prijavljen/a ni na jednu vece.</p>
          ) : (
            <ul>
              {myJoinedEvents.map((event) => (
                <li key={event.id}>
                  <Link to={`/vecer/${event.id}`}>{event.title}</Link> - {event.eventDate} {event.eventTime}
                </li>
              ))}
            </ul>
          )}
        </article>
      </div>
    </section>
  );
};

export default MyEventsPage;
