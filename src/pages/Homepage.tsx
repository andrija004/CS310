import { useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import FiltersPanel from "../components/homepage/FiltersPanel";
import UpcomingEvents from "../components/homepage/UpcomingEvents";
import { useEventsStore } from "../stores/eventsStore";

const Homepage = () => {
  const { events, fetchAllEvents } = useEventsStore();

  useEffect(() => {
    void fetchAllEvents();
  }, [fetchAllEvents]);

  const stats = useMemo(() => {
    const totalEvents = events.length;
    const totalSeats = events.reduce((acc, e) => acc + e.maxGuests, 0);
    const totalTaken = events.reduce((acc, e) => acc + (e.participants?.length ?? 0), 0);
    const freeSeats = Math.max(totalSeats - totalTaken, 0);

    return { totalEvents, totalSeats, totalTaken, freeSeats };
  }, [events]);

  return (
    <section className="page">
      <div className="hero">
        <span className="badge">Cinematic Weekend Planner</span>
        <h1>Organizuj filmske veceri kao mini bioskop kod kuce</h1>
        <p>Prijava, pregled, filteri i organizacija u jednom mracnom cinematic interfejsu inspirisanom streaming platformama.</p>
        <div className="hero-actions">
          <Link to="/veceri">
            <button type="button">Pogledaj veceri</button>
          </Link>
          <Link to="/kreiraj-vecer">
            <button type="button" className="ghost-btn">Kreiraj dogadjaj</button>
          </Link>
        </div>
      </div>

      <div className="kpi-grid">
        <article className="kpi-card">
          <p className="kpi-title">Ukupno veceri</p>
          <p className="kpi-value">{stats.totalEvents}</p>
        </article>
        <article className="kpi-card">
          <p className="kpi-title">Ukupno mesta</p>
          <p className="kpi-value">{stats.totalSeats}</p>
        </article>
        <article className="kpi-card">
          <p className="kpi-title">Rezervisano</p>
          <p className="kpi-value">{stats.totalTaken}</p>
        </article>
        <article className="kpi-card">
          <p className="kpi-title">Slobodno</p>
          <p className="kpi-value">{stats.freeSeats}</p>
        </article>
      </div>

      <div className="surface">
        <FiltersPanel />
      </div>

      <UpcomingEvents />
    </section>
  );
};

export default Homepage;
