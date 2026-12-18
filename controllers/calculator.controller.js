const { validateRoadTripInput } = require('../lib/validate');
const { calculateRoadTrip } = require('../lib/calculator');

function calculatorPage(req, res) {
  if (Object.keys(req.query).length === 0) {
    return res.render('calculator', {
      title: 'Road-Trip Calculator',
      values: { distance: '', consumption: '', fuelPrice: '', passengers: '1', tollCosts: '0' },
      errors: null,
      result: null
    });
  }
  const validation = validateRoadTripInput(req.query);
  if (!validation.ok) {
    return res.status(400).render('calculator', { title: 'Road-Trip Calculator', values: req.query, errors: validation.errors, result: null });
  }
  res.render('calculator', { title: 'Road-Trip Calculator', values: req.query, errors: null, result: calculateRoadTrip(validation.values) });
}

function calculateApi(req, res, next) {
  const validation = validateRoadTripInput(req.query);
  if (!validation.ok) {
    const err = new Error('Invalid calculator input');
    err.status = 400;
    err.name = 'ValidationError';
    err.details = validation.errors;
    return next(err);
  }
  res.json(calculateRoadTrip(validation.values));
}

module.exports = { calculatorPage, calculateApi };