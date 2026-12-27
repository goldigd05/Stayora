# 🧭 Stayora

**Discover places. Plan trips within your budget.**

🔗 **Live demo:** https://stayora-djkg.onrender.com
*(Free hosting: the first load may take a little while.)*

Stayora is a travel guide and budget planner. Explore places, check ticket and daily costs, read reviews and get a day-wise trip plan.

## 🌱 The story

Stayora began as **Wanderlust**, a property listing project I was building while learning from Shradha Ma’am at Apna College. I wanted to make it my own, so I turned it into a travel discovery and planning app, then added security, roles and tests.

## ✨ Features

**Explore**
- Search and filter by city, category and daily budget
- Photo gallery, map, visit details and last-verified date
- Google Maps directions and nearby services

**Plan**
- Day-wise plan based on city, budget, days and group size
- Download as PDF, print or share on WhatsApp

**Share**
- Add places with up to 5 photos
- One review per place, with an optional amount spent
- Wishlist, profile and personal dashboard
- Report wrong or outdated information

**Admin**
- Handle reports and feedback, verify places
- Manage users, places and reviews

## 🔐 Security

- Email verification and single-use, expiring password reset links
- Owner and admin checks on the server
- Origin-based CSRF protection, Content Security Policy and rate limiting
- Secure session cookies and input validation

Found a security problem? Please contact me privately instead of opening a public issue.

## 🛠️ Tech stack

Node.js · Express · MongoDB (Mongoose) · EJS · Bootstrap · Passport · Cloudinary · Mapbox · Brevo · PDFKit · Jest · Supertest

## 🚀 Run locally

You need Node.js 26.14.0, a MongoDB database, and Cloudinary and Mapbox accounts.

```bash
git clone <your-repo-url>
cd <repo-folder>
npm install
cp .env.example .env    # Windows: copy .env.example .env
node app.js
```

Open http://localhost:3000

| Variable | Purpose |
|---|---|
| `MONGO_URL` | Database connection |
| `SECRET` | Long random session secret |
| `CLOUD_NAME`, `CLOUD_API_KEY`, `CLOUD_API_SECRET` | Photo uploads |
| `MAP_TOKEN` | Mapbox public token |
| `BREVO_API_KEY`, `EMAIL_FROM` | Account emails |
| `APP_URL` | Public URL used in email links |
| `PORT`, `NODE_ENV` | Optional locally; use `production` when deployed |

Without `BREVO_API_KEY` in development, email links are printed in the console.

> ⚠️ `init/index.js` replaces all lis# 🧭 Stayora

**Discover places. Plan trips within your budget.**

🔗 **Live demo:** https://stayora-djkg.onrender.com
*(Free hosting: the first load may take a little while.)*

Stayora is a travel guide and budget planner. Explore places, check ticket and daily costs, read reviews and get a day-wise trip plan.

## 🌱 The story

Stayora began as **Wanderlust**, a property listing project I was building while learning from Shradha Ma’am at Apna College. I wanted to make it my own, so I turned it into a travel discovery and planning app, then added security, roles and tests.

## ✨ Features

**Explore**
- Search and filter by city, category and daily budget
- Photo gallery, map, visit details and last-verified date
- Google Maps directions and nearby services

**Plan**
- Day-wise plan based on city, budget, days and group size
- Download as PDF, print or share on WhatsApp

**Share**
- Add places with up to 5 photos
- One review per place, with an optional amount spent
- Wishlist, profile and personal dashboard
- Report wrong or outdated information

**Admin**
- Handle reports and feedback, verify places
- Manage users, places and reviews

## 🔐 Security

- Email verification and single-use, expiring password reset links
- Owner and admin checks on the server
- Origin-based CSRF protection, Content Security Policy and rate limiting
- Secure session cookies and input validation

Found a security problem? Please contact me privately instead of opening a public issue.

## 🛠️ Tech stack

Node.js · Express · MongoDB (Mongoose) · EJS · Bootstrap · Passport · Cloudinary · Mapbox · Brevo · PDFKit · Jest · Supertest

## 🚀 Run locally

You need Node.js 26.14.0, a MongoDB database, and Cloudinary and Mapbox accounts.

```bash
git clone <your-repo-url>
cd <repo-folder>
npm install
cp .env.example .env    # Windows: copy .env.example .env
node app.js
```

Open http://localhost:3000

| Variable | Purpose |
|---|---|
| `MONGO_URL` | Database connection |
| `SECRET` | Long random session secret |
| `CLOUD_NAME`, `CLOUD_API_KEY`, `CLOUD_API_SECRET` | Photo uploads |
| `MAP_TOKEN` | Mapbox public token |
| `BREVO_API_KEY`, `EMAIL_FROM` | Account emails |
| `APP_URL` | Public URL used in email links |
| `PORT`, `NODE_ENV` | Optional locally; use `production` when deployed |

Without `BREVO_API_KEY` in development, email links are printed in the console.

> ⚠️ `init/index.js` deletes all places. Never run it on a live database. It runs only with `--delete-all`: `node init/index.js your_username --delete-all`

## ✅ Tests

```bash
npm test
```

Integration tests use an in-memory MongoDB and cover authentication, permissions, uploads, reviews, wishlist, planner and admin actions.

## 📁 Structure

```text
controllers/  Request logic
models/       Mongoose models
routes/       Express routes
views/        EJS pages
public/       CSS and scripts
tests/        Jest tests
```

## 🔮 Ideas for later

Nearby places by location, route-aware planning and review photos.

## 👩‍💻 Author

Built by **Goldi** · [LinkedIn](https://www.linkedin.com/in/goldi-k-35a019316/) · [GitHub](https://github.com/goldigd05)
## Documentation
See [DOCUMENTATION.md](DOCUMENTATION.md) for architecture, database, routes, security and setup.tings. Never run it on a live database.

## ✅ Tests

```bash
npm test
```

Integration tests use an in-memory MongoDB and cover authentication, permissions, uploads, reviews, wishlist, planner and admin actions.

## 📁 Structure

```text
controllers/  Request logic
models/       Mongoose models
routes/       Express routes
views/        EJS pages
public/       CSS and scripts
tests/        Jest tests
```

## 🔮 Ideas for later

Nearby places by location, route-aware planning and review photos.

## 👩‍💻 Author

Built by **Goldi** · [LinkedIn](https://www.linkedin.com/in/goldi-k-35a019316/) · [GitHub](https://github.com/goldigd05)
## Documentation
See [DOCUMENTATION.md](DOCUMENTATION.md) for architecture, database, routes, security and setup.
