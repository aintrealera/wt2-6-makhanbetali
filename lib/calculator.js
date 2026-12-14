function roundTo(num, decimals = 2) {
  const factor = 10 ** decimals;
  return Math.round(num * factor) / factor;
}

function getBudgetCategory(totalCost) {
  if (totalCost <= 15000) {
    return 'budget';
  }
  if (totalCost <= 50000) {
    return 'moderate';
  }
  return 'expensive';
}

function calculateRoadTrip({ distance, consumption, fuelPrice, passengers, tollCosts }) {
  const rawFuelNeeded = (distance / 100) * consumption;
  const rawFuelCost = rawFuelNeeded * fuelPrice;
  const rawTotalCost = rawFuelCost + tollCosts;
  const rawCostPerPassenger = rawTotalCost / passengers;
  const rawRoundTripCost = rawTotalCost * 2;

  const totalCost = roundTo(rawTotalCost, 2);

  return {
    fuelNeeded: roundTo(rawFuelNeeded, 2),
    fuelCost: roundTo(rawFuelCost, 2),
    totalCost,
    costPerPassenger: roundTo(rawCostPerPassenger, 2),
    roundTripCost: roundTo(rawRoundTripCost, 2),
    category: getBudgetCategory(totalCost),
  };
}

module.exports = {
  calculateRoadTrip,
};