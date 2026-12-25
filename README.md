# Stayora

Stayora helps travelers discover places, plan trip budgets, and share reviews.

## Features

- Browse, search, filter, and map places; view estimated travel costs and last-verified dates.
- Register and sign in; manage your places and reviews from your dashboard.
- Add one review per place, including an optional amount spent; view rating summaries.
- Report place information and review reports from the admin page.
- Admins can manage users, places, reviews, and reports.
- Change your password or delete your account and associated content in Settings.
- Upload place photos to Cloudinary; protect forms with validation, access checks, and CSRF checks.

## Requirements

- Node.js 26.14.0
- MongoDB
- Cloudinary account for photo uploads
- Mapbox token for maps

## Setup

1. Install dependencies:

   ```sh
   npm install
   ```

2. Create a `.env` file in the project root and provide values for the environment variable names below.

3. Start the app:

   ```sh
   node app.js
   ```

   Open `http://localhost:3000`.

4. Run the automated tests:

   ```sh
   npm test
   ```

   Tests use an in-memory MongoDB instance and do not need a configured database.

## Environment variables

- `MONGO_URL`
- `SECRET`
- `CLOUD_NAME`
- `CLOUD_API_KEY`
- `CLOUD_API_SECRET`
- `MAP_TOKEN`
- `PORT` (optional)
- `NODE_ENV` (optional)
