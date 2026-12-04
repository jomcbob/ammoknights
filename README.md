# Ammoknights Website

| Folder | What it is | Dev command |
| --- | --- | --- |
| `frontend/` | Public team website | `npm run dev` |
| `admin-frontend/` | Admin panel (password protected) | `npm run dev` |
| `backend/` | Express + Prisma API | `npm run dev` |

## Setup

In each folder, copy `.env.example` to `.env`, fill it in, then run `npm install`.

For the backend, also run `npx prisma migrate deploy` and `npx prisma generate`.

## Admin password

The admin password is `ADMIN_PASSWORD` in `backend/.env`. To change it, edit the file and restart the backend.
Changing `JWT_SECRET` logs everyone out of the admin panel.
