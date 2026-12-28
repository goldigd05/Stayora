# Stayora documentation

Last updated: 27 December 2026 · Author: Goldi

## Overview

Stayora is a travel-guide and trip-budget planning web application. Travellers find places, check what a visit costs, read reviews and build a day-by-day plan before they go.

Live site: [stayora-djkg.onrender.com](https://stayora-djkg.onrender.com) · Source: [github.com/goldigd05/Stayora](https://github.com/goldigd05/Stayora)

| User | What they can do |
| --- | --- |
| Visitor (not logged in) | Browse, search and filter places, view maps and reviews, use the budget planner, download the plan |
| Registered user | Everything above, plus profile, dashboard and wishlist |
| Verified user (email confirmed) | Also add and edit places, review, report a place, send feedback |
| Admin | Manage users, places, reviews, reports and feedback; set a place’s last-verified date |

### Features

- **Place guides:** up to 5 photos, map, ticket, food and local travel cost, visit hours, best time, how to reach and safety tip.
- **Search and filters:** text, city or state, category and daily budget per person.
- **Budget planner:** plan for 1–15 days and 1–20 people, with PDF download, print and WhatsApp share.
- **Accounts:** signup with profile details and photo, email verification, forgot password, password change, account deletion.
- **Community:** one review per user per place, reports, and app feedback shown on the About page after admin approval.

## Architecture and technology

Stayora follows the MVC pattern: models hold data rules, controllers hold logic and EJS views build the pages.

```mermaid
flowchart LR
  B["Browser<br/>Bootstrap pages, Mapbox map"] <--> S["Express server on Render<br/>Security, sessions, validation<br/>Controllers, models, EJS views"]
  S <--> M[("MongoDB Atlas<br/>Data and sessions")]
  S <--> C["Cloudinary<br/>Photos"]
  S <--> X["Mapbox<br/>Location lookup"]
  S --> E["Brevo<br/>Account emails"]
```

| Area | Technology |
| --- | --- |
| Runtime and server | Node.js 26, Express 5 |
| Database | MongoDB Atlas, Mongoose 9 |
| Pages | EJS with ejs-mate, Bootstrap 5 |
| Login | Passport Local, express-session, connect-mongo |
| Validation and security | Joi, Helmet, express-rate-limit |
| Uploads and services | Multer, Cloudinary, Mapbox, Brevo, PDFKit |
| Testing and hosting | Jest, Supertest, mongodb-memory-server, Render |

### Folder structure

```text
app.js          server setup, security, sessions
schema.js       Joi validation rules
middleware.js   login, verification, owner and admin checks
models/         user, listing, review, report, feedback
controllers/    logic for each feature
routes/         URL to controller mapping
views/          EJS pages and layouts
public/         CSS and browser scripts
utils/          email sender and error helpers
tests/          integration tests
```

## Database and routes

There are five collections. A user owns many places and writes many reviews; a place keeps a list of its reviews.

| Model | Main fields | Rules |
| --- | --- | --- |
| User | username, email, profile details, photo, verification state, wishlist, isAdmin | Unique email and username; password stored as salted hash |
| Listing (place) | title, description, category, location, costs, photos, map point, owner, reviews | 8 categories; maximum 5 photos |
| Review | place, author, rating, comment, amount spent | Rating 1–5; one per user per place |
| Report | place, reporter, type, reason | One per user per place |
| Feedback | user, rating, message, approved | Hidden until an admin approves |

### Main routes

| Method and path | Purpose | Access |
| --- | --- | --- |
| GET / | Home with recent places | Public |
| GET /listings, GET /listings/:id | Search and view places | Public |
| POST /listings | Add a place | Verified |
| PUT, DELETE /listings/:id | Edit or delete a place | Owner (edit needs verification) |
| POST /listings/:id/reviews | Add a review | Verified |
| POST /listings/:id/report | Report a place | Verified |
| GET /planner, GET /planner/download | Plan a trip, download PDF | Public |
| POST /signup, /login, /logout | Account access | Public |
| GET /verify-email/:token | Confirm email | Link holder |
| POST /forgot-password, /reset-password/:token | Reset password | Public, link holder |
| GET /dashboard, /profile, /wishlist, /settings | Personal pages | Logged in |
| POST /feedback | Send app feedback | Verified |
| /admin | Moderation tools | Admin |

## How the main flows work

### A request from start to finish

1. The browser sends a request to a route.
2. Middleware checks security, login, verification, ownership and input.
3. The controller reads or changes data through Mongoose.
4. An EJS view builds the page, or the server redirects with a message.

### Signup and email verification

1. The user submits the form; Joi validates every field.
2. The password is hashed and the account is saved as unverified.
3. The server creates a random token, stores only its SHA-256 hash and emails the link.
4. Clicking the link within 24 hours verifies the account. The link works once.

### Forgot password

1. The user enters an email. The reply is the same whether or not an account exists.
2. A reset link valid for 30 minutes is emailed.
3. Saving the new password removes the token and logs out all old sessions.

### Budget planner

1. The user enters city, budget, days and people.
2. Each day gets food and local travel cost per person; if that alone exceeds the budget, the minimum needed is shown.
3. Places are added cheapest ticket first, while the day stays within 8 hours and the total within budget.
4. The result can be printed, downloaded as PDF or shared on WhatsApp. Hotel stay and travel to the city are not included.

### Adding a place

1. Photos are checked and held in memory; the form is validated.
2. Mapbox turns the location into map coordinates.
3. Photos are uploaded to Cloudinary and the place is saved. If a step fails, uploaded photos are removed.

## Security

| Risk | Protection used |
| --- | --- |
| Password theft from the database | Salted password hashing; tokens stored only as hashes |
| Cross-site scripting | EJS output escaping and a Content Security Policy with nonces |
| Cross-site request forgery | Origin check and SameSite=Lax cookies |
| Session theft | HttpOnly cookie, Secure in production; sessions end on password change or reset |
| Brute force and spam | Rate limits on login, signup, reset, resend, profile and content changes |
| Bad or unexpected input | Joi validation; unknown signup and profile fields rejected, so nobody can make themselves admin |
| Unsafe uploads | JPG/PNG only with size limits; profile photos also checked by file signature |
| Changing someone else’s content | Owner, author and admin checks on the server |
| Account takeover through an open session | Current password required to change email or delete the account |
| Personal data exposure | Phone and address are not shown on public pages |
| Secrets leaking | Keys kept in environment variables; .env is not committed |

> ℹ️ These controls were reviewed in code and covered in part by automated tests. No professional penetration test has been done.

## Setup, testing and deployment

### Run locally

1. Install Node.js 26 and clone the repository.
2. Run `npm install`.
3. Copy `.env.example` to `.env` and fill the values.
4. Run `node app.js` and open `http://localhost:3000`. Keep this terminal open, or the site stops.

| Variable | Purpose |
| --- | --- |
| MONGO\_URL | Database connection |
| SECRET | Session signing and encryption |
| CLOUD\_NAME, CLOUD\_API\_KEY, CLOUD\_API\_SECRET | Photo storage |
| MAP\_TOKEN | Maps and location lookup |
| BREVO\_API\_KEY, EMAIL\_FROM | Sending email |
| APP\_URL | Base address used in email links |
| NODE\_ENV | Set to production only on the server |

### Testing

Run `npm test`. The 27 integration tests use a temporary in-memory database and cover login, verification, password reset, permissions, uploads, wishlist, planner, PDF and admin actions. All 27 passed on 27 December 2026.

### Deployment

1. Push to the main branch on GitHub.
2. Render builds and starts the app (if auto-deploy is off, deploy manually).
3. Set all variables in Render, with APP\_URL as the live address.
4. After deploy, test signup, the verification email and password reset on the live site.

### Common problems

| Problem | Cause and fix |
| --- | --- |
| localhost refused to connect | Server is not running; start it with node app.js |
| Reset link invalid or expired | Older than 30 minutes or already used; request a new one |
| Brevo 401 Key not found | Wrong key type; use an API key (starts with xkeysib-) |
| Brevo unrecognised IP address | Turn off IP blocking for API keys in Brevo security settings |
| EMAIL\_FROM is not configured | Add the line to .env and restart the server |

> ⚠️ `node init/index.js <username> --delete-all` deletes all places before adding sample data. Do not run it against the live database.

## Limitations and future work

**Current limitations**

- Costs and timings are entered by users, so they are estimates.
- The planner orders by ticket price, not by distance between places.
- Verified users’ places appear immediately, without admin approval.
- Email is sent from a free mail address, so it may land in Spam.
- The Mapbox token is visible in the page source.

**Possible next steps**

- Route-aware planning using distance between places.
- Admin approval before a new place is published.
- A custom domain with authenticated email (SPF, DKIM, DMARC).
- Pagination for long lists and more tests for failure cases.# Stayora documentation

Last updated: 28 December 2026 · Author: Goldi

## Overview

Stayora is a travel-guide and trip-budget planning web application. Travellers find places, check what a visit costs, read reviews and build a day-by-day plan before they go.

Live site: [stayora-djkg.onrender.com](https://stayora-djkg.onrender.com) · Source: [github.com/goldigd05/Stayora](https://github.com/goldigd05/Stayora)

| User | What they can do |
| --- | --- |
| Visitor (not logged in) | Browse, search and filter places, view maps and reviews, use the budget planner, download the plan |
| Registered user | Everything above, plus profile, dashboard and wishlist |
| Verified user (email confirmed) | Also add and edit places, review, report a place, send feedback |
| Admin | Manage users, places, reviews, reports and feedback; set a place’s last-verified date |

### Features

- **Place guides:** up to 5 photos, map, ticket, food and local travel cost, visit hours, best time, how to reach and safety tip.
- **Search and filters:** text, city or state, category and daily budget per person.
- **Budget planner:** plan for 1–15 days and 1–20 people, with PDF download, print and WhatsApp share.
- **Accounts:** signup with profile details and photo, email verification, forgot password, password change, account deletion.
- **Language:** English / Hindi switch in the header.
- **Help assistant:** floating AI chat for website and travel questions.
- **Community:** one review per user per place, reports, and app feedback shown on the About page after admin approval.

## Architecture and technology

Stayora follows the MVC pattern: models hold data rules, controllers hold logic and EJS views build the pages.

```mermaid
flowchart LR
  B["Browser<br/>Bootstrap pages, Mapbox map"] <--> S["Express server on Render<br/>Security, sessions, validation<br/>Controllers, models, EJS views"]
  S <--> M[("MongoDB Atlas<br/>Data and sessions")]
  S <--> C["Cloudinary<br/>Photos"]
  S <--> X["Mapbox<br/>Location lookup"]
  S --> E["Brevo<br/>Account emails"]
  S <--> G["Google Gemini<br/>Chat replies"]
  S <--> T["Cloudflare Turnstile<br/>CAPTCHA check"]
```

| Area | Technology |
| --- | --- |
| Runtime and server | Node.js 24.9 or newer (below 27), Express 5 |
| Database | MongoDB Atlas, Mongoose 9 |
| Pages | EJS with ejs-mate, Bootstrap 5 |
| Login | Passport Local, express-session, connect-mongo |
| Validation and security | Joi, Helmet, express-rate-limit |
| Uploads and services | Multer, Cloudinary, Mapbox, Brevo, PDFKit, Gemini API, Cloudflare Turnstile |
| Testing and hosting | Jest, Supertest, mongodb-memory-server, Render |

### Folder structure

```text
app.js          server setup, security, sessions
schema.js       Joi validation rules
middleware.js   login, verification, owner and admin checks
models/         user, listing, review, report, feedback
controllers/    logic for each feature
routes/         URL to controller mapping
views/          EJS pages and layouts
public/         CSS and browser scripts (language switch, chat widget)
scripts/        one-time maintenance scripts
utils/          email, encryption, CAPTCHA and error helpers
tests/          integration tests
```

## Database and routes

There are five collections. A user owns many places and writes many reviews; a place keeps a list of its reviews.

| Model | Main fields | Rules |
| --- | --- | --- |
| User | username, email, profile details, photo, verification state, wishlist, isAdmin | Unique email and username; password stored as salted hash |
| Listing (place) | title, description, category, location, costs, photos, map point, owner, reviews | 8 categories; maximum 5 photos |
| Review | place, author, rating, comment, amount spent | Rating 1–5; one per user per place |
| Report | place, reporter, type, reason | One per user per place |
| Feedback | user, rating, message, approved | Hidden until an admin approves |

### Main routes

| Method and path | Purpose | Access |
| --- | --- | --- |
| GET / | Home with recent places | Public |
| GET /listings, GET /listings/:id | Search and view places | Public |
| POST /listings | Add a place | Verified |
| PUT, DELETE /listings/:id | Edit or delete a place | Owner (edit needs verification) |
| POST /listings/:id/reviews | Add a review | Verified |
| POST /listings/:id/report | Report a place | Verified |
| GET /planner, GET /planner/download | Plan a trip, download PDF | Public |
| POST /signup, /login, /logout | Account access | Public |
| GET /verify-email/:token | Confirm email | Link holder |
| POST /forgot-password, /reset-password/:token | Reset password | Public, link holder |
| GET /dashboard, /profile, /wishlist, /settings | Personal pages | Logged in |
| POST /feedback | Send app feedback | Verified |
| GET, POST /login/otp | Enter the emailed admin code | Admin during login |
| POST /chat | Ask the help assistant | Public, rate limited |
| /admin | Moderation tools | Admin |

## How the main flows work

### A request from start to finish

1. The browser sends a request to a route.
2. Middleware checks security, login, verification, ownership and input.
3. The controller reads or changes data through Mongoose.
4. An EJS view builds the page, or the server redirects with a message.

### Signup and email verification

1. The user submits the form; Joi validates every field.
2. The password is hashed and the account is saved as unverified.
3. The server creates a random token, stores only its SHA-256 hash and emails the link.
4. Clicking the link within 24 hours verifies the account. The link works once.

### Forgot password

1. The user enters an email. The reply is the same whether or not an account exists.
2. A reset link valid for 30 minutes is emailed.
3. Saving the new password removes the token and logs out all old sessions.

### Budget planner

1. The user enters city, budget, days and people.
2. Each day gets food and local travel cost per person; if that alone exceeds the budget, the minimum needed is shown.
3. Places are added cheapest ticket first, while the day stays within 8 hours and the total within budget.
4. The result can be printed, downloaded as PDF or shared on WhatsApp. Hotel stay and travel to the city are not included.

### Language switch

Pages are built in English. When Hindi is selected, `public/js/i18n.js` replaces the visible text using its own dictionary and remembers the choice in the browser. User-written content, PDFs and emails stay as they are. New English text needs a matching entry in the dictionary.

### Help chat

1. The browser sends the question and the last few chat messages to `POST /chat`.
2. The server adds instructions and public details of up to 40 recent places, then calls Gemini with its secret key.
3. The reply is shown as plain text. Chat history is not saved.

Limits: 500 characters per question, 15 messages per 15 minutes per network, 300 per day for the whole site by default.

### Adding a place

1. Photos are checked and held in memory; the form is validated.
2. Mapbox turns the location into map coordinates.
3. Photos are uploaded to Cloudinary and the place is saved. If a step fails, uploaded photos are removed.

## Security

| Risk | Protection used |
| --- | --- |
| Password theft from the database | Salted password hashing; tokens stored only as hashes |
| Cross-site scripting | EJS output escaping and a Content Security Policy with nonces |
| Cross-site request forgery | Origin check and SameSite=Lax cookies |
| Session theft | HttpOnly cookie, Secure in production; sessions end on password change or reset |
| Brute force and spam | Rate limits on login, signup, reset, resend, profile, content changes and chat; account lockout after repeated wrong passwords |
| Bot signups | Cloudflare Turnstile CAPTCHA (optional) |
| Stolen admin password | Emailed one-time code at admin login (optional) |
| Phone and address read from the database | AES-256-GCM encryption when DATA_KEY is set (optional) |
| Bad or unexpected input | Joi validation; unknown signup and profile fields rejected, so nobody can make themselves admin |
| Unsafe uploads | JPG/PNG only with size limits; profile photos also checked by file signature |
| Changing someone else’s content | Owner, author and admin checks on the server |
| Account takeover through an open session | Current password required to change email or delete the account |
| Personal data exposure | Phone and address are not shown on public pages |
| Secrets leaking | Keys kept in environment variables; .env is not committed |

> ℹ️ These controls were reviewed in code and covered in part by automated tests. No professional penetration test has been done.

## Setup, testing and deployment

### Run locally

1. Install Node.js 24.9 or newer (below 27) and clone the repository.
2. Run `npm install`.
3. Copy `.env.example` to `.env` and fill the values.
4. Run `node app.js` and open `http://localhost:3000`. Keep this terminal open, or the site stops.

| Variable | Purpose |
| --- | --- |
| MONGO\_URL | Database connection |
| SECRET | Session signing and encryption |
| CLOUD\_NAME, CLOUD\_API\_KEY, CLOUD\_API\_SECRET | Photo storage |
| MAP\_TOKEN | Maps and location lookup |
| BREVO\_API\_KEY, EMAIL\_FROM | Sending email |
| APP\_URL | Base address used in email links |
| GEMINI\_API\_KEY | Optional: enables the chat button |
| GEMINI\_MODEL, CHAT\_DAILY\_LIMIT | Optional: chat model and daily limit |
| TURNSTILE\_SITE\_KEY, TURNSTILE\_SECRET\_KEY | Optional: signup CAPTCHA (set both) |
| ADMIN\_OTP | Optional: `on` requires an emailed code for admins |
| DATA\_KEY | Optional: 64 hex characters; keep a backup, encrypted data cannot be read without it |
| NODE\_ENV | Set to production only on the server |

After setting DATA\_KEY for the first time, back up the database and run `node scripts/encrypt-existing.js` once to encrypt details saved earlier.

### Testing

Run `npm test`. The 39 integration tests use a temporary in-memory database and cover login, verification, password reset, permissions, uploads, wishlist, planner, PDF, admin actions, CAPTCHA, admin code, encryption and the chat endpoint (with a stand-in for Gemini). All 39 passed on 28 December 2026.

### Deployment

1. Push to the main branch on GitHub.
2. Render builds and starts the app (if auto-deploy is off, deploy manually).
3. Set all variables in Render, with APP\_URL as the live address.
4. After deploy, test signup, the verification email and password reset on the live site.

### Common problems

| Problem | Cause and fix |
| --- | --- |
| localhost refused to connect | Server is not running; start it with node app.js |
| Reset link invalid or expired | Older than 30 minutes or already used; request a new one |
| Brevo 401 Key not found | Wrong key type; use an API key (starts with xkeysib-) |
| Brevo unrecognised IP address | Turn off IP blocking for API keys in Brevo security settings |
| Chat button missing | GEMINI\_API\_KEY is not set; add it and restart |
| Chat cannot answer | Check the `Chat failed:` line in the server log |
| EMAIL\_FROM is not configured | Add the line to .env and restart the server |

> ⚠️ `node init/index.js <username> --delete-all` deletes all places before adding sample data. Do not run it against the live database.

## Limitations and future work

**Current limitations**

- Costs and timings are entered by users, so they are estimates.
- The planner orders by ticket price, not by distance between places.
- Verified users’ places appear immediately, without admin approval.
- Email is sent from a free mail address, so it may land in Spam.
- The Mapbox token is visible in the page source.
- Uploaded photos are not checked for inappropriate content.
- On the Gemini free tier, Google may use chat messages to improve its products.
- AI answers can be wrong.

**Possible next steps**

- Route-aware planning using distance between places.
- Admin approval before a new place is published.
- A custom domain with authenticated email (SPF, DKIM, DMARC).
- Automatic photo moderation and more tests for failure cases.