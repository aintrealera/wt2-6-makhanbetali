const crypto = require('node:crypto');
const repo = require('../models/trips.repository');

const ALLOWED_STATUSES = ['planned', 'completed', 'cancelled'];
const ALLOWED_SORT_FIELDS = ['startDate', 'budget', 'title', 'createdAt'];
const ALLOWED_ORDERS = ['asc', 'desc'];

function createHttpError(status, name, message, details = null) {
  const err = new Error(message);
  err.status = status;
  err.name = name;
  if (details) err.details = details;
  return err;
}

function assertDateRange(startDate, endDate) {
  if (new Date(endDate) < new Date(startDate)) {
    throw createHttpError(400, 'ValidationError', 'End date must be on or after start date', {
      endDate: 'End date must be on or after start date'
    });
  }
}

async function listTrips(query = {}) {
  const q = typeof query.q === 'string' ? query.q.trim().toLowerCase() : '';
  const status = typeof query.status === 'string' ? query.status.trim() : '';
  const sort = typeof query.sort === 'string' && query.sort.trim() !== '' ? query.sort.trim() : 'createdAt';
  const order = typeof query.order === 'string' && query.order.trim() !== '' ? query.order.trim() : 'desc';

  if (status && !ALLOWED_STATUSES.includes(status)) {
    throw createHttpError(400, 'ValidationError', `Invalid status filter. Allowed: ${ALLOWED_STATUSES.join(', ')}`);
  }
  if (!ALLOWED_SORT_FIELDS.includes(sort)) {
    throw createHttpError(400, 'ValidationError', `Invalid sort field. Allowed: ${ALLOWED_SORT_FIELDS.join(', ')}`);
  }
  if (!ALLOWED_ORDERS.includes(order)) {
    throw createHttpError(400, 'ValidationError', `Invalid order. Allowed: ${ALLOWED_ORDERS.join(', ')}`);
  }

  let items = await repo.findAll();

  if (q) {
    items = items.filter((item) =>
      [item.title, item.destination, item.notes || ''].some((val) =>
        val.toLowerCase().includes(q)
      )
    );
  }
  if (status) {
    items = items.filter((item) => item.status === status);
  }

  const direction = order === 'asc' ? 1 : -1;
  items.sort((a, b) => {
    const valA = a[sort];
    const valB = b[sort];
    if (sort === 'budget') return (Number(valA) - Number(valB)) * direction;
    return String(valA).localeCompare(String(valB)) * direction;
  });

  return items;
}

async function getTripById(id) { return repo.findById(id); }

async function createTrip(data) {
  assertDateRange(data.startDate, data.endDate);
  const now = new Date().toISOString();
  const trip = {
    id: crypto.randomUUID(),
    title: data.title,
    destination: data.destination,
    startDate: data.startDate,
    endDate: data.endDate,
    budget: data.budget,
    status: data.status,
    notes: data.notes || '',
    createdAt: now,
    updatedAt: now
  };
  return repo.create(trip);
}

async function updateTrip(id, existing, data) {
  assertDateRange(data.startDate, data.endDate);
  const updated = {
    ...existing,
    title: data.title,
    destination: data.destination,
    startDate: data.startDate,
    endDate: data.endDate,
    budget: data.budget,
    status: data.status,
    notes: data.notes || '',
    updatedAt: new Date().toISOString()
  };
  return repo.update(id, updated);
}

async function deleteTrip(id) { return repo.remove(id); }

module.exports = {
  ALLOWED_STATUSES,
  ALLOWED_SORT_FIELDS,
  ALLOWED_ORDERS,
  listTrips,
  getTripById,
  createTrip,
  updateTrip,
  deleteTrip
};