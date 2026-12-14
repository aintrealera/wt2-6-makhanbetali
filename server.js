const http = require('node:http');
const fs = require('node:fs/promises');
const path = require('node:path');

const { calculateRoadTrip } = require('./lib/calculator');
const { validateRoadTripInput } = require('./lib/validate');
const { readHistory, appendCalculation, clearHistory } = require('./lib/storage');
const { sendHtml, sendJson, readBody, parseQuery } = require('./lib/http-utils');

const PORT = Number(process.env.PORT) || 3000;
const PUBLIC_DIR = path.join(__dirname, 'public');

const STUDENT_NAME = 'Маханбетәлі Ерасыл Ерболұлы';
const STUDENT_ID = '253008';
const VARIANT_INFO = 'Variant 6 — Travel Planner (Road-Trip Cost Calculator)';

function escapeHtml(str) {
  return String(str ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function renderFooter() {
  return `
    <footer class="site-footer">
      <p>${escapeHtml(STUDENT_NAME)} &middot; Student ID: <strong>${escapeHtml(STUDENT_ID)}</strong></p>
      <p class="muted">${escapeHtml(VARIANT_INFO)}</p>
    </footer>
  `;
}

function renderFormPage({ values = {}, errors = {} } = {}) {
  const errorBanner =
    Object.keys(errors).length > 0
      ? `<div class="alert alert-error">
           <strong>Please fix the highlighted errors:</strong>
           <ul>
             ${Object.values(errors)
               .map((msg) => `<li>${escapeHtml(msg)}</li>`)
               .join('')}
           </ul>
         </div>`
      : '';

  const fieldError = (name) =>
    errors[name] ? `<span class="field-error">${escapeHtml(errors[name])}</span>` : '';

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Road-Trip Cost Calculator | Travel Planner</title>
  <link rel="stylesheet" href="/style.css" />
</head>
<body>
  <header class="site-header">
    <div class="container header-inner">
      <h1>Travel Planner</h1>
      <nav>
        <a href="/">Calculator</a>
        <a href="/about">About</a>
      </nav>
    </div>
  </header>

  <main class="container">
    <section class="card">
      <h2>Road-Trip Cost Calculator</h2>
      <p class="subtitle">Estimate fuel consumption, total expenses, cost per passenger, and round-trip budget.</p>
      ${errorBanner}
      <form method="POST" action="/calculate" class="calc-form">
        <div class="form-group">
          <label for="distance">Distance (km)</label>
          <input
            type="number"
            id="distance"
            name="distance"
            min="1"
            max="20000"
            step="0.1"
            required
            placeholder="e.g. 1200"
            value="${escapeHtml(values.distance ?? '')}"
          />
          ${fieldError('distance')}
        </div>

        <div class="form-group">
          <label for="consumption">Fuel consumption (L / 100 km)</label>
          <input
            type="number"
            id="consumption"
            name="consumption"
            min="1"
            max="50"
            step="0.1"
            required
            placeholder="e.g. 8.5"
            value="${escapeHtml(values.consumption ?? '')}"
          />
          ${fieldError('consumption')}
        </div>

        <div class="form-group">
          <label for="fuelPrice">Fuel price (KZT / L)</label>
          <input
            type="number"
            id="fuelPrice"
            name="fuelPrice"
            min="1"
            max="5000"
            step="0.1"
            required
            placeholder="e.g. 245"
            value="${escapeHtml(values.fuelPrice ?? '')}"
          />
          ${fieldError('fuelPrice')}
        </div>

        <div class="form-group">
          <label for="passengers">Passengers</label>
          <input
            type="number"
            id="passengers"
            name="passengers"
            min="1"
            max="50"
            step="1"
            required
            placeholder="e.g. 3"
            value="${escapeHtml(values.passengers ?? '')}"
          />
          ${fieldError('passengers')}
        </div>

        <div class="form-group">
          <label for="tollCosts">Toll costs (KZT, one-way)</label>
          <input
            type="number"
            id="tollCosts"
            name="tollCosts"
            min="0"
            max="500000"
            step="1"
            required
            placeholder="e.g. 1500"
            value="${escapeHtml(values.tollCosts ?? '0')}"
          />
          ${fieldError('tollCosts')}
        </div>

        <button type="submit" class="btn-primary">Calculate Trip Cost</button>
      </form>
    </section>
  </main>

  ${renderFooter()}
</body>
</html>`;
}

function renderResultPage(entry, recentHistory) {
  const { input, result } = entry;
  const categoryLabels = {
    budget: 'Budget Trip (≤ 15,000 KZT)',
    moderate: 'Moderate Trip (15,001 – 50,000 KZT)',
    expensive: 'Expensive Trip (> 50,000 KZT)',
  };

  const historyRows = recentHistory
    .slice(0, 10)
    .map(
      (item) => `
      <tr>
        <td>${escapeHtml(new Date(item.createdAt).toLocaleString())}</td>
        <td>${item.input.distance} km</td>
        <td>${item.result.fuelNeeded} L</td>
        <td><strong>${item.result.totalCost} KZT</strong></td>
        <td>${item.result.roundTripCost} KZT</td>
        <td><span class="badge badge-${escapeHtml(item.result.category)}">${escapeHtml(item.result.category)}</span></td>
      </tr>`
    )
    .join('');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Calculation Result | Travel Planner</title>
  <link rel="stylesheet" href="/style.css" />
</head>
<body>
  <header class="site-header">
    <div class="container header-inner">
      <h1>Travel Planner</h1>
      <nav>
        <a href="/">Calculator</a>
        <a href="/about">About</a>
      </nav>
    </div>
  </header>

  <main class="container">
    <section class="card">
      <div class="result-header">
        <h2>Road-Trip Summary</h2>
        <span class="badge badge-${escapeHtml(result.category)}">
          ${escapeHtml(categoryLabels[result.category] || result.category)}
        </span>
      </div>

      <div class="grid-two">
        <div class="box">
          <h3>Trip Parameters</h3>
          <ul class="detail-list">
            <li><span>Distance:</span> <strong>${input.distance} km</strong></li>
            <li><span>Consumption:</span> <strong>${input.consumption} L/100 km</strong></li>
            <li><span>Fuel price:</span> <strong>${input.fuelPrice} KZT/L</strong></li>
            <li><span>Passengers:</span> <strong>${input.passengers}</strong></li>
            <li><span>Toll costs:</span> <strong>${input.tollCosts} KZT</strong></li>
          </ul>
        </div>

        <div class="box highlight-box">
          <h3>Calculated Costs</h3>
          <ul class="detail-list">
            <li><span>Fuel needed:</span> <strong>${result.fuelNeeded} L</strong></li>
            <li><span>Fuel cost:</span> <strong>${result.fuelCost} KZT</strong></li>
            <li><span>Total (one-way):</span> <strong>${result.totalCost} KZT</strong></li>
            <li><span>Cost per passenger:</span> <strong>${result.costPerPassenger} KZT</strong></li>
            <li><span>Round-trip cost:</span> <strong>${result.roundTripCost} KZT</strong></li>
          </ul>
        </div>
      </div>

      <div class="actions">
        <a href="/" class="btn-primary">Calculate again</a>
        <a href="/api/history.csv" class="btn-secondary">Download CSV</a>
      </div>
    </section>

    <section class="card">
      <h3>Last 10 Calculations</h3>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Date</th>
              <th>Distance</th>
              <th>Fuel</th>
              <th>Total (1-way)</th>
              <th>Round-trip</th>
              <th>Category</th>
            </tr>
          </thead>
          <tbody>
            ${historyRows || '<tr><td colspan="6">No history yet.</td></tr>'}
          </tbody>
        </table>
      </div>
    </section>
  </main>

  ${renderFooter()}
</body>
</html>`;
}

function renderAboutPage() {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>About | Travel Planner</title>
  <link rel="stylesheet" href="/style.css" />
</head>
<body>
  <header class="site-header">
    <div class="container header-inner">
      <h1>Travel Planner</h1>
      <nav>
        <a href="/">Calculator</a>
        <a href="/about">About</a>
      </nav>
    </div>
  </header>

  <main class="container">
    <section class="card">
      <h2>About This Project</h2>
      <ul class="detail-list">
        <li><span>Student Name:</span> <strong>${escapeHtml(STUDENT_NAME)}</strong></li>
        <li><span>Student ID:</span> <strong>${escapeHtml(STUDENT_ID)}</strong></li>
        <li><span>Variant:</span> <strong>6 — Travel Planner</strong></li>
        <li><span>Calculator:</span> <strong>Road-Trip Cost Calculator (built with pure Node.js)</strong></li>
      </ul>
      <div class="actions">
        <a href="/" class="btn-primary">Back to Calculator</a>
      </div>
    </section>
  </main>

  ${renderFooter()}
</body>
</html>`;
}

function renderErrorPage(statusCode, title, message) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${statusCode} ${escapeHtml(title)}</title>
  <link rel="stylesheet" href="/style.css" />
</head>
<body>
  <header class="site-header">
    <div class="container header-inner">
      <h1>Travel Planner</h1>
      <nav>
        <a href="/">Calculator</a>
        <a href="/about">About</a>
      </nav>
    </div>
  </header>
  <main class="container">
    <section class="card">
      <h2>${statusCode} — ${escapeHtml(title)}</h2>
      <p>${escapeHtml(message)}</p>
      <div class="actions">
        <a href="/" class="btn-primary">Go Home</a>
      </div>
    </section>
  </main>
  ${renderFooter()}
</body>
</html>`;
}

// Таблица роутов (Bonus +0.5)
const routes = new Map([
  [
    'GET /',
    async (req, res) => {
      sendHtml(res, 200, renderFormPage());
    },
  ],
  [
    'GET /style.css',
    async (req, res) => {
      const css = await fs.readFile(path.join(PUBLIC_DIR, 'style.css'), 'utf8');
      res.writeHead(200, { 'Content-Type': 'text/css; charset=utf-8' });
      res.end(css);
    },
  ],
  [
    'POST /calculate',
    async (req, res) => {
      let rawBody;
      try {
        rawBody = await readBody(req);
      } catch (err) {
        if (err.statusCode === 413) {
          sendHtml(res, 413, renderErrorPage(413, 'Payload Too Large', 'Request body must not exceed 10 KB.'));
          return;
        }
        throw err;
      }

      const params = new URLSearchParams(rawBody);
      const rawInput = Object.fromEntries(params.entries());
      const validation = validateRoadTripInput(rawInput);

      if (!validation.ok) {
        sendHtml(res, 400, renderFormPage({ values: rawInput, errors: validation.errors }));
        return;
      }

      const result = calculateRoadTrip(validation.values);
      const entry = await appendCalculation(validation.values, result);
      const history = await readHistory();

      sendHtml(res, 200, renderResultPage(entry, history));
    },
  ],
  [
    'GET /api/calculate',
    async (req, res, urlObj) => {
      const rawInput = parseQuery(urlObj);
      const validation = validateRoadTripInput(rawInput);

      if (!validation.ok) {
        sendJson(res, 400, {
          error: 'ValidationError',
          details: validation.errors,
        });
        return;
      }

      const result = calculateRoadTrip(validation.values);
      const entry = await appendCalculation(validation.values, result);

      sendJson(res, 200, {
        input: entry.input,
        result: entry.result,
        calculatedAt: entry.createdAt,
      });
    },
  ],
  [
    'GET /api/history',
    async (req, res, urlObj) => {
      const limitParam = urlObj.searchParams.get('limit');
      let limit = 20;

      if (limitParam !== null) {
        const trimmed = limitParam.trim();
        const parsed = Number(trimmed);
        if (trimmed === '' || !Number.isInteger(parsed) || parsed < 1 || parsed > 100) {
          sendJson(res, 400, {
            error: 'ValidationError',
            details: { limit: 'Limit must be an integer between 1 and 100' },
          });
          return;
        }
        limit = parsed;
      }

      const history = await readHistory();
      sendJson(res, 200, history.slice(0, limit));
    },
  ],
  [
    'DELETE /api/history',
    async (req, res) => {
      await clearHistory();
      res.writeHead(204);
      res.end();
    },
  ],
  [
    'GET /api/history.csv',
    async (req, res) => {
      const history = await readHistory();
      const header = 'id,createdAt,distance,consumption,fuelPrice,passengers,tollCosts,fuelNeeded,fuelCost,totalCost,costPerPassenger,roundTripCost,category';
      const rows = history.map((item) =>
        [
          item.id,
          item.createdAt,
          item.input.distance,
          item.input.consumption,
          item.input.fuelPrice,
          item.input.passengers,
          item.input.tollCosts,
          item.result.fuelNeeded,
          item.result.fuelCost,
          item.result.totalCost,
          item.result.costPerPassenger,
          item.result.roundTripCost,
          item.result.category,
        ].join(',')
      );

      res.writeHead(200, {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': 'attachment; filename="history.csv"',
      });
      res.end([header, ...rows].join('\n'));
    },
  ],
  [
    'GET /about',
    async (req, res) => {
      sendHtml(res, 200, renderAboutPage());
    },
  ],
]);

// Собираем разрешённые методы для каждого пути (для корректного ответа 405 Allow)
const allowedMethodsByPath = new Map();
for (const key of routes.keys()) {
  const [method, routePath] = key.split(' ');
  if (!allowedMethodsByPath.has(routePath)) {
    allowedMethodsByPath.set(routePath, []);
  }
  allowedMethodsByPath.get(routePath).push(method);
}

const server = http.createServer(async (req, res) => {
  const startTime = process.hrtime.bigint();
  const urlObj = new URL(req.url, 'http://localhost');
  const pathname = urlObj.pathname;

  res.on('finish', () => {
    const durationMs = Number(process.hrtime.bigint() - startTime) / 1e6;
    console.log(`${new Date().toISOString()} ${req.method} ${pathname} ${res.statusCode} ${durationMs.toFixed(1)}ms`);
  });

  try {
    const routeKey = `${req.method} ${pathname}`;
    const handler = routes.get(routeKey);

    if (handler) {
      await handler(req, res, urlObj);
      return;
    }

    // Если путь существует, но метод не тот -> 405 Method Not Allowed
    if (allowedMethodsByPath.has(pathname)) {
      const allowed = allowedMethodsByPath.get(pathname).join(', ');
      res.setHeader('Allow', allowed);
      if (pathname.startsWith('/api/')) {
        sendJson(res, 405, { error: 'MethodNotAllowed', allowed });
      } else {
        sendHtml(res, 405, renderErrorPage(405, 'Method Not Allowed', `Allowed methods: ${allowed}`));
      }
      return;
    }

    // Неизвестный путь -> 404 Not Found
    if (pathname.startsWith('/api/')) {
      sendJson(res, 404, { error: 'NotFound', message: 'API endpoint not found' });
    } else {
      sendHtml(res, 404, renderErrorPage(404, 'Page Not Found', `The path ${pathname} does not exist.`));
    }
  } catch (err) {
    console.error('Internal Server Error:', err);
    if (!res.headersSent) {
      if (pathname.startsWith('/api/')) {
        sendJson(res, 500, { error: 'InternalServerError', message: 'Something went wrong on the server.' });
      } else {
        sendHtml(res, 500, renderErrorPage(500, 'Internal Server Error', 'An unexpected error occurred.'));
      }
    }
  }
});

server.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});