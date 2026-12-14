const test = require('node:test');
const assert = require('node:assert/strict');
const { calculateRoadTrip } = require('../lib/calculator');

test('1. Typical short trip (budget category)', () => {

  const res = calculateRoadTrip({
    distance: 200,
    consumption: 8,
    fuelPrice: 250,
    passengers: 2,
    tollCosts: 1000,
  });

  assert.deepEqual(res, {
    fuelNeeded: 16,
    fuelCost: 4000,
    totalCost: 5000,
    costPerPassenger: 2500,
    roundTripCost: 10000,
    category: 'budget',
  });
});

test('2. Typical intercity trip (moderate category)', () => {

  const res = calculateRoadTrip({
    distance: 1200,
    consumption: 9.5,
    fuelPrice: 245,
    passengers: 3,
    tollCosts: 2070,
  });

  assert.deepEqual(res, {
    fuelNeeded: 114,
    fuelCost: 27930,
    totalCost: 30000,
    costPerPassenger: 10000,
    roundTripCost: 60000,
    category: 'moderate',
  });
});

test('3. Long trip with high fuel consumption (expensive category)', () => {

  const res = calculateRoadTrip({
    distance: 2500,
    consumption: 12,
    fuelPrice: 300,
    passengers: 4,
    tollCosts: 5000,
  });

  assert.equal(res.totalCost, 95000);
  assert.equal(res.costPerPassenger, 23750);
  assert.equal(res.roundTripCost, 190000);
  assert.equal(res.category, 'expensive');
});

test('4. Boundary: totalCost exactly 15000 KZT stays budget', () => {

  const res = calculateRoadTrip({
    distance: 500,
    consumption: 10,
    fuelPrice: 300,
    passengers: 1,
    tollCosts: 0,
  });

  assert.equal(res.totalCost, 15000);
  assert.equal(res.category, 'budget');
});

test('5. Boundary: totalCost exactly 50000 KZT stays moderate', () => {
  const res = calculateRoadTrip({
    distance: 1000,
    consumption: 10,
    fuelPrice: 500,
    passengers: 5,
    tollCosts: 0,
  });

  assert.equal(res.totalCost, 50000);
  assert.equal(res.category, 'moderate');
});

test('6. Boundary: totalCost just above 50000 KZT becomes expensive', () => {

  const res = calculateRoadTrip({
    distance: 1000,
    consumption: 10,
    fuelPrice: 500,
    passengers: 2,
    tollCosts: 1,
  });

  assert.equal(res.totalCost, 50001);
  assert.equal(res.category, 'expensive');
});

test('7. Decimal rounding check without intermediate rounding', () => {

  const res = calculateRoadTrip({
    distance: 333,
    consumption: 7.3,
    fuelPrice: 245.5,
    passengers: 3,
    tollCosts: 0,
  });

  assert.equal(res.fuelNeeded, 24.31);
  assert.equal(res.fuelCost, 5967.86);
  assert.equal(res.totalCost, 5967.86);
  assert.equal(res.costPerPassenger, 1989.29);
});