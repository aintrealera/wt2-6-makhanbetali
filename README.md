# Travel Planner — Road-Trip Cost Calculator (Assignment 1)

- **Student:** Маханбетәлі Ерасыл Ерболұлы
- **Student ID:** 253008
- **Course:** Web Technologies 2 (Back End) — WT (B) 1208
- **Variant:** 6 — Travel Planner (Road-Trip Cost Calculator)

## How to Install and Run

1. Clone the repository and open the project folder:

    git clone https://github.com/aintrealera/wt2-6-makhanbetali
    cd wt2-6-makhanbetali

2. Install dependencies (none required, uses built-in Node.js modules only):

    npm install

3. Run unit tests:

    npm test

4. Start the server:

    npm start

   For development with auto-reload:

    npm run dev

5. Open http://localhost:3000 in your browser.

## Environment Variables

See `.env.example`:
- `PORT` — HTTP server port (default: `3000`).

## Endpoints

| Method | Path | Input | Success | Errors |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/` | — | `200` HTML calculation form | — |
| `GET` | `/style.css` | — | `200` CSS stylesheet | — |
| `POST` | `/calculate` | Form body (`application/x-www-form-urlencoded`) | `200` HTML result + last 10 history | `400` HTML with errors & kept values; `413` if body > 10 KB |
| `GET` | `/api/calculate` | Query params: `distance`, `consumption`, `fuelPrice`, `passengers`, `tollCosts` | `200` JSON result object | `400` JSON `ValidationError` |
| `GET` | `/api/history` | Optional `?limit=1..100` (default `20`) | `200` JSON array (newest first) | `400` JSON if `limit` is invalid |
| `DELETE` | `/api/history` | — | `204` Empty body | — |
| `GET` | `/api/history.csv` | — | `200` CSV file download (`history.csv`) | — |
| `GET` | `/about` | — | `200` HTML student & variant info | — |

## Design Decisions

1. **Pure Calculation Module (`lib/calculator.js`):** All math and category classification logic are isolated from HTTP and file I/O, rounding only final output values to avoid precision drift and keep unit testing straightforward with `node:test`.
2. **Map-Based Route Dispatch (`server.js`):** Instead of nested `if/else` blocks, routes are stored in a `Map` keyed by `"METHOD /path"`, which centralizes `404 Not Found` and `405 Method Not Allowed` (with the `Allow` header) handling.
3. **Async Storage with Write Queue (`lib/storage.js`):** History persistence relies strictly on `fs/promises` chained through an in-memory promise queue (`writeQueue`) so concurrent requests cannot overwrite each other's updates in `data/history.json`.
4. **Streamed Body Parsing (`lib/http-utils.js`):** Incoming request chunks are counted on the fly and immediately aborted with `413 Payload Too Large` if the payload exceeds 10 KB.

## Screenshots

### 1. Calculation Form (`GET /`)
![Form](screenshots/form.png)

### 2. Result Page (`POST /calculate`)
![Result](screenshots/result.png)

### 3. Validation Error Page (`400 Bad Request`)
![Validation Error](screenshots/error-400.png)

### 4. JSON API Response (`GET /api/calculate`)
![API Response](screenshots/api-postman.png)