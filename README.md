# Stayora

**Discover places. Plan better trips.**

Stayora is a travel-guide and trip-planning web application. Travelers can explore places, compare practical visit information, read community reviews, and estimate trip costs before they go.

## Features

- **Explore places:** Search and filter travel guides by destination, category, and estimated daily cost.
- **Useful visitor information:** View photos, location maps, travel tips, visit details, estimated costs, and last-verified dates.
- **Plan a trip:** Build a day-by-day place plan based on destination, budget, trip length, and group size.
- **Share and review:** Verified users can add places with up to five JPG or PNG photos and leave one review per place. Reviews support ratings and an optional amount spent.
- **Manage your account:** Edit your profile, manage places and reviews, and save places to a wishlist. Change your password or delete your account in Settings.
- **Email security:** Verify email addresses and reset passwords using single-use, expiring links sent through the Brevo HTTP API.
- **Admin tools:** Review reports, verify place information, search users, and manage places, reviews, and users.
- **Suggestions:** Signed-in users can submit rated feedback for admin approval.
- **Trip links:** Place pages provide Google Maps directions, nearby service searches, and emergency guidance.
- **Planner exports:** Download a PDF plan, print it, or share a short summary to WhatsApp.
- **Responsive interface:** Use the site on desktop or mobile, with light and dark themes.

## Technology

- Node.js and Express
- MongoDB and Mongoose
- EJS templates
- Passport local authentication and sessions
- Cloudinary for place photos
- Mapbox for maps and location lookup
- Bootstrap
- Jest, Supertest, and MongoDB Memory Server for tests

## Requirements

- Node.js **26.14.0**
- A reachable MongoDB database
- Cloudinary credentials for photo uploads
- A Mapbox access token for location lookup and maps
- A Brevo API key and verified sender address for production account emails

## Setup

1. Install the dependencies:

   ```sh
   npm install
   ```

2. Configure the environment variables listed below. For local development, the application loads them from a root `.env` file; deployments can use their environment-variable settings. Do not commit credentials.

3. Start MongoDB, then start Stayora:

   ```sh
   node app.js
   ```

4. Open `http://localhost:3000`. Set `PORT` if the application should listen on another port.

## Environment variables

Configure these names; do not put secret values in source control.

**Application**

- `MONGO_URL`
- `SECRET`
- `MAP_TOKEN`

**Cloudinary photo uploads**

- `CLOUD_NAME`
- `CLOUD_API_KEY`
- `CLOUD_API_SECRET`

**Email and canonical URL**

- `BREVO_API_KEY`
- `EMAIL_FROM` (for example `Stayora <no-reply@example.com>`)
- `APP_URL` (public canonical URL, such as `https://stayora.example`; links never use the request Host header)

**Optional**

- `PORT`
- `NODE_ENV`

In non-production, leaving `BREVO_API_KEY` unset prints verification and reset links to the server console. Production requires the Brevo API key and `APP_URL`.

Set `NODE_ENV` to `production` when deploying over HTTPS so production session cookies use the secure flag.

## Tests

Run the integration suite with:

```sh
npm test
```

The tests use an in-memory MongoDB instance and cover authentication, email verification and reset, permissions, reviews, uploads, feedback, wishlists, planner PDF export, privacy and terms pages, city filtering, and trip planning.

## Project structure

```text
controllers/   Request handlers and application logic
models/        Mongoose models
routes/        Express routes
views/         EJS pages and shared layouts
public/        Stylesheets, scripts, and static assets
tests/         Jest and Supertest integration tests
```
