# Stayora

**Discover places. Plan better trips.**

Stayora is a travel-guide and trip-planning web application. Travelers can explore places, compare practical visit information, read community reviews, and estimate trip costs before they go.

## Features

- **Explore places:** Search and filter travel guides by destination, category, and estimated daily cost.
- **Useful visitor information:** View photos, location maps, travel tips, visit details, estimated costs, and last-verified dates.
- **Plan a trip:** Build a day-by-day place plan based on destination, budget, trip length, and group size.
- **Share and review:** Authenticated users can add places with up to five JPG or PNG photos and leave one review per place. Reviews support ratings and an optional amount spent.
- **Manage your account:** Use the dashboard to manage your places and reviews. Settings support password changes and account deletion.
- **Admin tools:** Review reports, verify place information, and manage places, reviews, and users.
- **Suggestions:** Signed-in users can submit rated feedback for admin approval.
- **Trip links:** Place pages provide Google Maps directions, nearby service searches, and emergency guidance.
- **Printable plans:** The trip planner can print a clean plan.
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

**Optional**

- `PORT`
- `NODE_ENV`

Set `NODE_ENV` to `production` when deploying over HTTPS so production session cookies use the secure flag.

## Tests

Run the integration suite with:

```sh
npm test
```

The tests use an in-memory MongoDB instance and cover authentication, permissions, reviews, uploads, feedback, privacy and terms pages, city filtering, and trip planning.

## Project structure

```text
controllers/   Request handlers and application logic
models/        Mongoose models
routes/        Express routes
views/         EJS pages and shared layouts
public/        Stylesheets, scripts, and static assets
tests/         Jest and Supertest integration tests
```
