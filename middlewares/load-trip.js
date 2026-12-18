const tripsService = require('../services/trips.service');

async function loadTrip(req, res, next) {
  const trip = await tripsService.getTripById(req.params.id);
  if (!trip) {
    const err = new Error('Trip not found');
    err.status = 404;
    err.name = 'NotFound';
    return next(err);
  }
  req.trip = trip;
  res.locals.trip = trip;
  next();
}

module.exports = loadTrip;