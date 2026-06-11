# Registration Module (React)

A simple registration form built with React, TypeScript, and Vite. Users can register with their personal details and one or more addresses, and view a saved registration by ID.

## Overview

This is the frontend for a registration module that talks to a .NET backend API ([`RegisterationForm-CleanArchitecture`](../RegisterationForm-CleanArchitecture)).

**Personal information**

- First name, middle name (optional), last name — letters (English/Arabic), spaces, hyphens, and apostrophes only, max 50 characters
- Birth date — picked via a calendar, must be in the past, and the registrant must be at least 20 years old
- Mobile number — international format (E.164, e.g. `+201234567890`)
- Email address

**Addresses**

- One to five addresses per registration
- Each address has a governorate and city (loaded from the backend lookups), street, building number, and flat number
- Exactly one address must be marked as primary (and the single address is automatically primary if only one is provided)

**Validation & UX**

- All fields are validated with Zod as the user types/blurs, with inline error messages
- Required fields are marked with a red asterisk
- The submit button is disabled until the whole form is valid
- Inputs enforce max length so users can't type past the limit
- Backend (server-side) validation errors are mapped back onto the corresponding form fields

**Pages**

- `/register` — fill out and submit a new registration
- `/view/:id` — view a previously submitted registration by its ID

## Tech stack

- **React 18** + **TypeScript** + **Vite** — app shell and build tooling
- **React Router v6** — routing (`/register`, `/view/:id`)
- **React Hook Form** + **Zod** (`@hookform/resolvers`) — form state and schema validation
- **Tailwind CSS** — styling
- **Headless UI** (`@headlessui/react`) — accessible Listbox/dropdown components
- **react-day-picker** — date picker for the birth date field
- **Vitest** + **React Testing Library** + **jsdom** — unit and component tests

## Prerequisites

- **Node.js** 18+ (LTS recommended) and npm
- The backend API running locally — see [`RegisterationForm-CleanArchitecture`](../RegisterationForm-CleanArchitecture)

## Getting started

1. Install dependencies:

   ```bash
   npm install
   ```

2. Configure environment variables. Copy `.env.example` to `.env` and set the API base URL to match your running backend:

   ```bash
   cp .env.example .env
   ```

   ```
   VITE_API_BASE_URL=https://localhost:7014
   ```

3. Start the dev server:

   ```bash
   npm run dev
   ```

   The app will be available at `http://localhost:5173`.

## Running with Docker

The app can also be built and served as a static site via Docker (Nginx).

**Using Docker Compose (recommended):**

```bash
docker compose up --build
```

The app will be available at `http://localhost:8080`.

By default it points to `https://localhost:7014`. To use a different backend URL, set `VITE_API_BASE_URL` in a `.env` file (read by Compose) or as an environment variable before running:

```bash
VITE_API_BASE_URL=https://localhost:7014 docker compose up --build
```

**Using Docker directly:**

```bash
docker build -t registration-frontend --build-arg VITE_API_BASE_URL=https://localhost:7014 .
docker run -p 8080:80 registration-frontend
```

> Note: `VITE_API_BASE_URL` is baked into the static build at image-build time (Vite env vars are resolved at build time, not runtime), so the image must be rebuilt if the backend URL changes.

## Available scripts

| Script            | Description                                  |
| ----------------- | --------------------------------------------- |
| `npm run dev`     | Start the Vite dev server with HMR             |
| `npm run build`   | Type-check and build for production            |
| `npm run preview` | Preview the production build locally           |
| `npm run lint`    | Run ESLint                                      |
| `npm run test`    | Run the unit/component test suite with Vitest  |

## Project structure

```
src/
  api/                  API client, types, and endpoints (lookups, registrations)
  components/           Reusable UI components (TextInput, SelectInput, DateInput, Button, ...)
  features/registration/
    RegisterPage.tsx        /register page
    ViewRegistrationPage.tsx /view/:id page
    RegistrationForm.tsx    Main form (personal info + addresses)
    AddressFields.tsx       Repeatable address fields
    schema.ts               Zod validation schema
    apiErrorMapper.ts        Maps backend validation errors to form fields
  index.css             Tailwind entry + global style overrides
  main.tsx              App entry point
```

## Routes

- `/register` — registration form
- `/view/:id` — view a saved registration by ID

## Testing

Unit tests cover form validation rules (`schema.ts`), API error mapping, and key UI components/behaviors (required-field indicators, max-length enforcement, submit button disabled while the form is invalid).

```bash
npm run test
```
