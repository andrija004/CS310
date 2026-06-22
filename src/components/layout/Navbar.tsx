import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuthStore } from "../../stores/authStore";

const Navbar = () => {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <header className="topbar">
      <div className="topbar-inner">
        <Link to="/" className="brand">
          FILM NIGHT
        </Link>

        <nav className="nav-group">
          <NavLink to="/" className={({ isActive }) => (isActive ? "nav-link is-active" : "nav-link")}>
            Pocetna
          </NavLink>
          <NavLink to="/veceri" className={({ isActive }) => (isActive ? "nav-link is-active" : "nav-link")}>
            Filmske veceri
          </NavLink>

          {user ? (
            <>
              <NavLink
                to="/kreiraj-vecer"
                className={({ isActive }) => (isActive ? "nav-link is-active" : "nav-link")}
              >
                Kreiraj
              </NavLink>
              <NavLink
                to="/moje-veceri"
                className={({ isActive }) => (isActive ? "nav-link is-active" : "nav-link")}
              >
                Moje veceri
              </NavLink>
              <NavLink to="/profil" className={({ isActive }) => (isActive ? "nav-link is-active" : "nav-link")}>
                Profil
              </NavLink>
              {user.role === "admin" && (
                <NavLink to="/admin" className={({ isActive }) => (isActive ? "nav-link is-active" : "nav-link")}>
                  Admin
                </NavLink>
              )}
              <span className="user-pill">{user.name || user.email || "Korisnik"}</span>
              <button className="ghost-btn" onClick={handleLogout}>
                Odjava
              </button>
            </>
          ) : (
            <>
              <NavLink to="/prijava" className={({ isActive }) => (isActive ? "nav-link is-active" : "nav-link")}>
                Prijava
              </NavLink>
              <NavLink
                to="/registracija"
                className={({ isActive }) => (isActive ? "nav-link is-active" : "nav-link")}
              >
                Registracija
              </NavLink>
            </>
          )}
        </nav>
      </div>
    </header>
  );
};

export default Navbar;
