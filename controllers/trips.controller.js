const tripsService = require('../services/trips.service');

const MESSAGES = {
  created: 'Trip created successfully.',
  updated: 'Trip updated successfully.',
  deleted: 'Trip deleted successfully.'
};

function getFormOptions() {
  return {
    statuses: tripsService.ALLOWED_STATUSES,
    sortFields: tripsService.ALLOWED_SORT_FIELDS,
    orders: tripsService.ALLOWED_ORDERS
  };
}

async function listPage(req, res) {
  const trips = await tripsService.listTrips(req.query);
  res.render('trips/list', {
    title: 'Trips',
    trips,
    filters: { q: req.query.q || '', status: req.query.status || '', sort: req.query.sort || 'createdAt', order: req.query.order || 'desc' },
    ...getFormOptions(),
    message: MESSAGES[req.query.msg] || null
  });
}

function newFormPage(req, res) {
  res.render('trips/form', { title: 'New Trip', trip: {}, errors: {}, isEdit: false, action: '/trips', statuses: tripsService.ALLOWED_STATUSES });
}

async function createPage(req, res) {
  const trip = await tripsService.createTrip(req.validatedBody);
  res.redirect(303, `/trips/${trip.id}?msg=created`);
}

function showPage(req, res) {
  res.render('trips/show', { title: req.trip.title, trip: req.trip, message: MESSAGES[req.query.msg] || null });
}

function editFormPage(req, res) {
  res.render('trips/form', { title: `Edit: ${req.trip.title}`, trip: req.trip, errors: {}, isEdit: true, action: `/trips/${req.trip.id}`, statuses: tripsService.ALLOWED_STATUSES });
}

async function updatePage(req, res) {
  const updated = await tripsService.updateTrip(req.trip.id, req.trip, req.validatedBody);
  res.redirect(303, `/trips/${updated.id}?msg=updated`);
}

async function deletePage(req, res) {
  await tripsService.deleteTrip(req.trip.id);
  res.redirect(303, '/trips?msg=deleted');
}

async function listApi(req, res) {
  const trips = await tripsService.listTrips(req.query);
  res.json(trips);
}

function showApi(req, res) { res.json(req.trip); }

module.exports = { listPage, newFormPage, createPage, showPage, editFormPage, updatePage, deletePage, listApi, showApi };