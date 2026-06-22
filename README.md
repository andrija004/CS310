# Film Night Organizer

MERN fullstack aplikacija za organizovanje filmskih veceri — projektni rad za predmet IT354.

## Stack

- **Frontend:** React 19, TypeScript, Vite, Zustand, React Router
- **Backend:** Node.js, Express, MongoDB (Mongoose), JWT autentifikacija, bcrypt, Joi validacija

## Pokretanje

### Backend

```
cd server
npm install
cp .env.example .env   # popuniti MONGODB_URI i JWT_SECRET
npm run dev
```

### Frontend

```
npm install
cp .env.example .env
npm run dev
```

### Postavljanje administratora

```
cd server
npm run set-admin -- <email registrovanog korisnika>
```
