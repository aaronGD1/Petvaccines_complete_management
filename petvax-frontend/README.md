# PetVax Frontend — Stage 1

Stage 1 is a responsive React + Vite dashboard prototype. It currently uses sample data and local UI state; it is not connected to the FastAPI backend yet.

## Requirements
- Node.js 18+ (Node.js 20 LTS recommended)
- npm

## Run locally
```bash
npm install
npm run dev
```
Open the local URL printed by Vite (normally http://localhost:5173).

## Build check
```bash
npm run build
```

## What's included
- Responsive sidebar navigation
- Dashboard overview with sample pet, vaccination, reminder and appointment data
- Pet summary cards and upcoming schedule
- Health snapshot and Google Calendar connection placeholder
- Placeholder screens for the remaining sections
- No backend connection or real Google OAuth yet

## Next stage
Agree on the FastAPI API contracts, then replace sample data with API responses and connect authentication.
