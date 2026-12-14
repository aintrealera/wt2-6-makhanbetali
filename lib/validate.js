function parseNumberField(raw, { required = true, min, max, integer = false, label }) {
  if (raw === undefined || raw === null || String(raw).trim() === '') {
    return required ? { error: `${label} is required` } : { value: 0 };
  }

  const str = String(raw).trim();
  const num = Number(str);

  if (!Number.isFinite(num)) {
    return { error: `${label} must be a valid number` };
  }

  if (integer && !Number.isInteger(num)) {
    return { error: `${label} must be a whole number` };
  }

  if (min !== undefined && num < min) {
    return { error: `${label} must be at least ${min}` };
  }

  if (max !== undefined && num > max) {
    return { error: `${label} must be at most ${max}` };
  }

  return { value: num };
}

function validateRoadTripInput(rawInput = {}) {
  const errors = {};
  const values = {};

  const rules = {
    distance: { min: 1, max: 20000, integer: false, label: 'Distance (km)' },
    consumption: { min: 1, max: 50, integer: false, label: 'Fuel consumption (L/100 km)' },
    fuelPrice: { min: 1, max: 5000, integer: false, label: 'Fuel price (KZT/L)' },
    passengers: { min: 1, max: 50, integer: true, label: 'Passengers' },
    tollCosts: { min: 0, max: 500000, integer: false, label: 'Toll costs (KZT)' },
  };

  for (const [field, rule] of Object.entries(rules)) {
    const res = parseNumberField(rawInput[field], { ...rule, required: true });
    if (res.error) {
      errors[field] = res.error;
    } else {
      values[field] = res.value;
    }
  }

  return {
    ok: Object.keys(errors).length === 0,
    values,
    errors,
  };
}

module.exports = {
  validateRoadTripInput,
};