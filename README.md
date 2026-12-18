# Travel Planner — Assignment 2 (Express 5 & MVC)

**Student:** Erassyl Makhanbetali (Student ID: 253008)  
**Variant:** 6 — Travel Planner  
**Course:** Web Technologies 2 (Back End)

## How to Run

1. Install dependencies:
   ```bash
   npm install
   ```
2. Start the server:
   ```bash
   npm start
   ```
   Or in watch mode:
   ```bash
   npm run dev
   ```
3. Run A1 calculator tests:
   ```bash
   npm test
   ```
4. Open `http://localhost:3000` in your browser.

## Project Structure (MVC)

| Path | Responsibility |
| :--- | :--- |
| `app.js` | Configures Express 5, view engine (EJS), middleware chain, and routes |
| `server.js` | Entry point that imports `app` and calls `listen(process.env.PORT \|\| 3000)` |
| `routes/` | `pages.routes.js`, `trips.routes.js`, `calculator.routes.js`, `api.routes.js` |
| `controllers/` | `trips.controller.js`, `calculator.controller.js` |
| `services/` | `trips.service.js` — search, filter, sort, and business rules |
| `models/` | `trips.repository.js` — async JSON storage (`data/trips.json`) via `fs/promises` |
| `middlewares/` | `logger.js`, `validate.js`, `load-trip.js`, `not-found.js`, `error-handler.js` |
| `views/` | EJS templates with `header`/`footer` partials and escaped `<%= %>` output |
| `lib/` | A1 Road-Trip Cost Calculator (unchanged, tests still pass) |

## Pages (Server-Rendered with EJS)

| Method | Path | Purpose | Success | Errors |
| :--- | :--- | :--- | :--- | :--- |
| GET | `/` | Home page with links | 200 | — |
| GET | `/trips` | List trips with search, filter, and sort | 200 | 400 |
| GET | `/trips/new` | Empty create form | 200 | — |
| POST | `/trips` | Create a new trip (PRG) | 303 | 400 |
| GET | `/trips/:id` | Trip details | 200 | 404 |
| GET | `/trips/:id/edit` | Filled edit form | 200 | 404 |
| POST | `/trips/:id` | Update trip (PRG) | 303 | 400, 404 |
| POST | `/trips/:id/delete` | Delete trip with confirmation | 303 | 404 |
| GET | `/calculator` | A1 Road-Trip Cost Calculator | 200 | 400 |
| GET | `/about` | Student name, ID, variant, and domain | 200 | — |

## Read-Only JSON API

| Method | Path | Purpose | Success | Errors |
| :--- | :--- | :--- | :--- | :--- |
| GET | `/api/trips` | List trips (`q`, `status`, `sort`, `order`) | 200 | 400 |
| GET | `/api/trips/:id` | Get a single trip by ID | 200 | 404 |
| GET | `/api/calculate` | A1 Road-Trip Cost Calculator JSON | 200 | 400 |

## Business Rule

In `services/trips.service.js`, **`endDate` must be on or after `startDate`** (`endDate >= startDate`).  
If a user submits an end date earlier than the start date, the service throws a `400 ValidationError` with a field-level message (`End date must be on or after start date`) for both HTML forms and JSON API requests.

## Screenshots

### 1. Trips List with Filters
![Trips list with filters](screenshots/list-filters.png)

### 2. Form with Validation Errors (400)
![Form validation errors](screenshots/form-errors.png)

### 3. Trip Details
![Trip details](screenshots/trip-details.png)

### 4. 404 Not Found Page
![404 page](screenshots/404.png)

### 5. XSS Escaping Test (`<script>alert(1)</script>`)
![XSS test](screenshots/xss-test.png)