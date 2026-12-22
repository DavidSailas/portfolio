# David Villondo — Portfolio

Personal portfolio of David Villondo, Developer & IT Support at JMS One IT (Cebu, Philippines).
It shows projects, experience, skills, education, certificates and a photo gallery, and includes a private
admin page for updating the content without touching code.

## Features
- Projects with status labels (Live, Completed, In progress, Archived), filters, and a full detail page for each one
- Animated, responsive design with a dark theme
- Private admin at `/admin`: projects, gallery, testimonials, and admin accounts
- Content and uploaded images stored in MySQL, with built-in fallback data if the database is offline

## Tech stack
Next.js (App Router), React, TypeScript, Tailwind CSS, Framer Motion, MySQL (`mysql2`)

## Getting started
```bash
npm install
cp .env.example .env.local   # then fill in the values
npm run dev
```
Open http://localhost:3000. The admin is at http://localhost:3000/admin.

The database tables are created automatically the first time you open the admin.
Full setup steps (MySQL, admin login, going online) are in [ADMIN-SETUP.md](ADMIN-SETUP.md).

## Project structure
```
app/
  page.tsx            Home page
  projects/           Projects list and [slug] detail pages
  admin/              Admin interface (client)
  api/                API routes (admin, images)
  components/         Reusable sections and cards
  data/               Built-in fallback content
  lib/                Database, auth, and content helpers
public/               Images and résumé
database/             Reference SQL schema
scripts/              hash-password.mjs (creates the admin password hash)
```

## Scripts
| Command         | What it does               |
| --------------- | -------------------------- |
| `npm run dev`   | Start the development site |
| `npm run build` | Build for production       |
| `npm run start` | Run the production build   |
| `npm run lint`  | Check the code             |
