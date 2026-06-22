import { useEffect } from "react";
import FiltersPanel from "../components/homepage/FiltersPanel";
import UpcomingEvents from "../components/homepage/UpcomingEvents";
import { useEventsStore } from "../stores/eventsStore";

const EventListPage = () => {
  const { fetchEvents } = useEventsStore();

  useEffect(() => {
    void fetchEvents();
  }, [fetchEvents]);

  return (
    <section className="page">
      <h1>Sve filmske veceri</h1>
      <p className="page-subtitle">Pregled svih dostupnih dogadjaja i prijava na dogadjaj.</p>

      <div className="surface">
        <FiltersPanel />
      </div>

      <UpcomingEvents />
    </section>
  );
};

export default EventListPage;
