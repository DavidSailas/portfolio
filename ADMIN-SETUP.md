# Portfolio admin (MySQL + Laravel Herd) — setup

You manage your **gallery, projects and testimonials** at `/admin`. Admin accounts are stored in a
MySQL table (`admin_users`), so you can change your password and add or remove admins from the page itself.
You can see every table in **AdminerEvo**.

## 1. Install the MySQL package
In the VS Code terminal (in `C:\Projects\portfolio`):
```powershell
npm install mysql2
```

## 2. Database
Create an empty database named `portfolio` in AdminerEvo (**Create database**, collation `utf8mb4_unicode_ci`).
You do **not** create tables: they appear by themselves the first time you open `/admin`:
`admin_users`, `projects`, `gallery_photos`, `testimonials`, `images`.

Put the MySQL login you use in AdminerEvo into `.env.local` (`DB_USER`, `DB_PASSWORD`, `DB_PORT`).
Test it:
```powershell
node -e "require('mysql2/promise').createConnection({host:'127.0.0.1',port:3306,user:'root',password:'YOUR-DB-PASSWORD',database:'portfolio'}).then(c=>{console.log('DB connection OK');return c.end()}).catch(e=>console.log('FAILED:',e.message))"
```

## 3. First admin account
`.env.local` needs these three lines:
```
ADMIN_EMAIL=you@example.com
ADMIN_PASSWORD_HASH=...        (from: node scripts/hash-password.mjs "your long password")
SESSION_SECRET=...             (printed by the same command)
```
The first time `/admin` is opened and the `admin_users` table is empty, your first account is created from
`ADMIN_EMAIL` + `ADMIN_PASSWORD_HASH`. After that, the table is the source of truth:
- sign in with that email and the password you hashed,
- use **Account** to change your password or add/remove admins,
- you may delete `ADMIN_PASSWORD_HASH` from `.env.local` afterwards. Keep `SESSION_SECRET`.

Check the spelling of `ADMIN_EMAIL` before the first sign-in: it is copied into the table exactly as written.
(If it is wrong, add the correct email under **Account → Add an admin**, sign in with it, then delete the wrong one.)

## 4. Run it
```powershell
npm run dev
```
Open http://localhost:3000/admin and sign in. Then:
1. **Projects → Import current projects** (do this first, so your existing projects stay on the site).
2. **Gallery → Import current photos**, then upload more.

## 5. Putting it online
The local database lives only on your computer, so the live site needs its own MySQL:
- **Site on cPanel (Node.js App):** create a database + user in cPanel -> MySQL(R) Databases (ALL PRIVILEGES) and use `DB_HOST=localhost`.
- **Site on Vercel or another host:** use a hosted MySQL service, set `DB_HOST` to its address and `DB_SSL=true`.

Add the same variables to the hosting environment settings and redeploy. To copy your data online:
AdminerEvo -> `portfolio` database -> **Export** (SQL), then **Import** it into the online database
(this includes your admin accounts and photos). Use a new, stronger password and a new `SESSION_SECRET` for the live site.

## Safety notes
- Passwords are never stored, only salted scrypt hashes in the `admin_users` table.
- The login cookie is signed, `HttpOnly` and `SameSite=Strict`. Changing a password signs out the old sessions,
  and deleting an admin removes their access immediately. Five wrong attempts lock that visitor out for 15 minutes.
- Uploads are checked by their real file type (JPG, PNG, WebP only, max 4 MB) and stored inside MySQL.
- `/admin` is hidden from search engines and not linked anywhere on the site.
- If the database is off, the public site shows the built-in data, so it never breaks.
- Back up the database now and then (AdminerEvo -> Export), because your uploaded photos live in it.
