function validate(schema) {
  return (req, res, next) => {
    const errors = {};
    const cleaned = {};

    for (const [field, rules] of Object.entries(schema)) {
      const raw = req.body ? req.body[field] : undefined;
      const str = raw === undefined || raw === null ? '' : String(raw).trim();

      if (str === '') {
        if (rules.required) errors[field] = `${field} is required`;
        else cleaned[field] = '';
        continue;
      }

      if (rules.type === 'string') {
        if (rules.min !== undefined && str.length < rules.min) errors[field] = `${field} must be at least ${rules.min} characters`;
        else if (rules.max !== undefined && str.length > rules.max) errors[field] = `${field} must be at most ${rules.max} characters`;
        else cleaned[field] = str;
      } else if (rules.type === 'number' || rules.type === 'integer') {
        const num = Number(str);
        if (!Number.isFinite(num)) errors[field] = `${field} must be a valid number`;
        else if (rules.type === 'integer' && !Number.isInteger(num)) errors[field] = `${field} must be an integer`;
        else if (rules.min !== undefined && num < rules.min) errors[field] = `${field} must be at least ${rules.min}`;
        else if (rules.max !== undefined && num > rules.max) errors[field] = `${field} must be at most ${rules.max}`;
        else cleaned[field] = num;
      } else if (rules.type === 'date') {
        if (!/^\d{4}-\d{2}-\d{2}$/.test(str) || Number.isNaN(Date.parse(str))) errors[field] = `${field} must be a valid date (YYYY-MM-DD)`;
        else cleaned[field] = str;
      } else if (rules.type === 'enum') {
        if (!rules.values.includes(str)) errors[field] = `${field} must be one of: ${rules.values.join(', ')}`;
        else cleaned[field] = str;
      }
    }

    if (Object.keys(errors).length > 0) {
      const err = new Error('Validation failed');
      err.status = 400;
      err.name = 'ValidationError';
      err.details = errors;
      return next(err);
    }

    req.validatedBody = cleaned;
    next();
  };
}
module.exports = validate;