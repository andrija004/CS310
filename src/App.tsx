import { useEffect } from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { onAuthStateChanged, type User as FirebaseUser } from "firebase/auth";

import Layout from "./components/layout/Layout";
import ProtectedRoute from "./components/ProtectedRoute";
import PublicRoute from "./components/PublicRoute";

import Homepage from "./pages/Homepage";
import EventListPage from "./pages/EventListPage";
import EventDetailsPage from "./pages/EventDetailsPage";
import CreateEventPage from "./pages/CreateEventPage";
import MyEventsPage from "./pages/MyEventsPage";
import UserProfilePage from "./pages/UserProfilePage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import PasswordResetPage from "./pages/PasswordResetPage";

import { auth } from "./services/firebase";
import { api } from "./services/firebase_api";
import { useAuthStore } from "./stores/authStore";
import type { IUser } from "./types";

const mapAuthUser = (user: FirebaseUser | null): IUser | null =>
  user
    ? {
        uid: user.uid,
        email: user.email ?? undefined,
        name: user.displayName ?? undefined,
        username: user.email ? user.email.split("@")[0] : undefined,
        avatar: user.photoURL ?? undefined,
      }
    : null;

const App = () => {
  const { setUser, setToken, setLoading } = useAuthStore();

  useEffect(() => {
    let unsubscribe = () => {};

    try {
      unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
        setLoading(true);
        try {
          if (currentUser) {
            const token = await currentUser.getIdToken();
            const baseUser = mapAuthUser(currentUser);
            const profile = await api.get<IUser>(`users/${currentUser.uid}`);

            setUser(baseUser ? { ...baseUser, ...(profile ?? {}) } : profile);
            setToken(token);
          } else {
            setUser(null);
            setToken(null);
          }
        } catch {
          setUser(null);
          setToken(null);
        } finally {
          setLoading(false);
        }
      });
    } catch {
      setUser(null);
      setToken(null);
      setLoading(false);
    }

    return () => unsubscribe();
  }, [setUser, setToken, setLoading]);

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Homepage />} />
          <Route path="veceri" element={<EventListPage />} />
          <Route path="vecer/:id" element={<EventDetailsPage />} />

          <Route element={<PublicRoute />}>
            <Route path="prijava" element={<LoginPage />} />
            <Route path="registracija" element={<RegisterPage />} />
            <Route path="reset-sifre" element={<PasswordResetPage />} />
          </Route>

          <Route element={<ProtectedRoute />}>
            <Route path="kreiraj-vecer" element={<CreateEventPage />} />
            <Route path="moje-veceri" element={<MyEventsPage />} />
            <Route path="profil" element={<UserProfilePage />} />
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  );
};

export default App;
