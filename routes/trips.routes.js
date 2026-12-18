const express = require('express');
const router = express.Router();
const tripsController = require('../controllers/trips.controller');
const loadTrip = require('../middlewares/load-trip');
const validate = require('../middlewares/validate');
const { ALLOWED_STATUSES } = require('../services/trips.service');

const tripSchema = {
  title: { type: 'string', required: true, min: 2, max: 120 },
  destination: { type: 'string', required: true, min: 2, max: 120 },
  startDate: { type: 'date', required: true },
  endDate: { type: 'date', required: true },
  budget: { type: 'number', required: true, min: 0, max: 100000000 },
  status: { type: 'enum', required: true, values: ALLOWED_STATUSES },
  notes: { type: 'string', required: false, max: 1000 }
};

router.get('/', tripsController.listPage);
router.get('/new', tripsController.newFormPage);
router.post('/', validate(tripSchema), tripsController.createPage);
router.get('/:id', loadTrip, tripsController.showPage);
router.get('/:id/edit', loadTrip, tripsController.editFormPage);
router.post('/:id', loadTrip, validate(tripSchema), tripsController.updatePage);
router.post('/:id/delete', loadTrip, tripsController.deletePage);
module.exports = router;