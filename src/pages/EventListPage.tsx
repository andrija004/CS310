import { useEffect } from "react";
import FiltersPanel from "../components/homepage/FiltersPanel";
import UpcomingEvents from "../components/homepage/UpcomingEvents";
import { useEventsStore } from "../stores/eventsStore";

const EventListPage = () => {
  const { fetchEvents, page, totalPages } = useEventsStore();

  useEffect(() => {
    void fetchEvents(1);
  }, [fetchEvents]);

  return (
    <section className="page">
      <h1>Sve filmske veceri</h1>
      <p className="page-subtitle">Pregled svih dostupnih dogadjaja i prijava na dogadjaj.</p>

      <div className="surface">
        <FiltersPanel />
      </div>

      <UpcomingEvents />

      {totalPages > 1 && (
        <div className="action-row" style={{ justifyContent: "center", marginTop: 16 }}>
          <button className="ghost-btn" disabled={page <= 1} onClick={() => fetchEvents(page - 1)}>
            Prethodna
          </button>
          <span className="meta-line">
            Strana {page} od {totalPages}
          </span>
          <button className="ghost-btn" disabled={page >= totalPages} onClick={() => fetchEvents(page + 1)}>
            Sledeca
          </button>
        </div>
      )}
    </section>
  );
};

export default EventListPage;
