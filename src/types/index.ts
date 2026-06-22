export interface IUser {
  uid: string;
  email?: string;
  name?: string;
  username?: string;
  avatar?: string;
  role?: "user" | "admin";
  createdAt?: number;
}

export interface IEventParticipant {
  uid: string;
  name?: string;
  email?: string;
  joinedAt: number;
}

export interface IFilmNightEvent {
  id: string;
  hostId: string;
  title: string;
  description: string;
  movieTitle: string;
  genre: string;
  eventDate: string; // YYYY-MM-DD
  eventTime: string; // HH:mm
  location: string;
  maxGuests: number;
  imageUrl?: string;
  participants?: IEventParticipant[];
  createdAt: number;
  updatedAt?: number;
}

export interface IEventFilters {
  search: string;
  genre: string;
  dateFrom: string;
  dateTo: string;
  onlyAvailable: boolean;
}
